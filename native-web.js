/* Hesabat Personal — browser adapter (PWA build).
 *
 * The app talks to Android through window.Native (see MainActivity.java). This file
 * implements the same surface in the browser so the exact same UI and logic run on
 * iOS Safari / any modern browser:
 *
 *   storage      localStorage (IndexedDB as the overflow fallback), same data.json shape
 *   backup       downloads a JSON file          restore   reads a JSON file the user picks
 *   PDF          prints the report (A4 CSS)     Excel     downloads the xlsx blob
 *   PIN          SHA-256 + random salt in localStorage
 *
 * No keys, passwords or secrets live in this file.
 */
(function () {
  'use strict';

  /* the UI asks K.APP.web: the browser build must not talk about Drive or "this phone" */
  window.__HESABAT_WEB = true;

  var KEY = {
    data: 'hesabat.data',
    prev: 'hesabat.data.prev',
    pin: 'hesabat.pin',
    idb: 'hesabat.idb',
    prevAt: 'hesabat.prev.at',
    recovered: 'hesabat.recovered'
  };

  /* ---------------- SHA-256 (sync, ASCII input) ---------------- */
  function sha256(str) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var maxWord = Math.pow(2, 32);
    var words = [], asciiBitLength = str.length * 8;
    var hash = [], k = [], primeCounter = 0, i, j;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) { isComposite[i] = candidate; }
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    str += '\x80';
    while (str.length % 64 - 56) { str += '\x00'; }
    for (i = 0; i < str.length; i++) {
      j = str.charCodeAt(i);
      if (j >> 8) { return ''; }
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oldHash = hash.slice(0);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) +
          ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) +
            w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) { hash[i] = (hash[i] + oldHash[i]) | 0; }
    }
    var out = '';
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        out += ((b < 16) ? '0' : '') + b.toString(16);
      }
    }
    return out;
  }

  function randHex(n) {
    var s = '';
    var buf = new Uint8Array(n);
    if (window.crypto && window.crypto.getRandomValues) { window.crypto.getRandomValues(buf); }
    else { for (var i = 0; i < n; i++) { buf[i] = Math.floor(Math.random() * 256); } }
    for (var j = 0; j < buf.length; j++) { s += ('0' + buf[j].toString(16)).slice(-2); }
    return s;
  }

  /* ---------------- storage ---------------- */
  function lsGet(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  }
  function lsSet(k, v) {
    try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; }
  }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }

  function idbOpen() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no idb')); return; }
      var req = window.indexedDB.open('hesabat', 1);
      req.onupgradeneeded = function () {
        try { req.result.createObjectStore('kv'); } catch (e) {}
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function idbPut(key, val) {
    idbOpen().then(function (db) {
      var tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
      tx.oncomplete = function () { try { db.close(); } catch (e) {} };
    }).catch(function () {});
  }
  function idbGet(key) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction('kv', 'readonly');
        var req = tx.objectStore('kv').get(key);
        req.onsuccess = function () { try { db.close(); } catch (e) {} resolve(req.result || ''); };
        req.onerror = function () { resolve(''); };
      });
    }).catch(function () { return ''; });
  }

  /* ---------------- dated snapshots (2.14, the same store the APK keeps) ---------------- */
  var SNAP_MAX = 10;
  var SNAP_BYTES = 2 * 1024 * 1024;
  var SNAP_PREFIX = 'hesabat.snap.';
  var SNAP_INDEX = 'hesabat.snaps';

  function snapIndex() {
    try {
      var a = JSON.parse(lsGet(SNAP_INDEX) || '[]');
      return Object.prototype.toString.call(a) === '[object Array]' ? a : [];
    } catch (e) { return []; }
  }
  function snapIndexSave(list) { lsSet(SNAP_INDEX, JSON.stringify(list)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function stampNow() {
    var d = new Date();
    return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' +
      pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
  }
  function snapName(key) { return 'hesabat-snap-' + key + '.json'; }
  function stampOf(name) {
    var m = /^hesabat-snap-(\d{8}-\d{6}(?:-\d+)?)\.json$/.exec(String(name || ''));
    return m ? m[1] : '';
  }
  /* 2.16: a second save inside the same second gets its own key (…-2, …-3) */
  function uniqueKey(list) {
    var base = stampNow();
    if (list.indexOf(base) < 0) { return base; }
    for (var n = 2; n < 100; n++) {
      if (list.indexOf(base + '-' + n) < 0) { return base + '-' + n; }
    }
    return base + '-' + Date.now();
  }
  function snapSize(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) { total += (lsGet(SNAP_PREFIX + list[i]) || '').length; }
    return total;
  }
  function writeSnapshot(text) {
    if (!text || text.length < 3) { return; }
    var list = snapIndex();
    if (list.length && lsGet(SNAP_PREFIX + list[list.length - 1]) === text) { return; }
    var stamp = uniqueKey(list);
    if (!lsSet(SNAP_PREFIX + stamp, text)) { return; }        /* out of room: keep what we have */
    list.push(stamp);
    var total = snapSize(list);
    while (list.length > SNAP_MAX || (total > SNAP_BYTES && list.length > 1)) {
      var drop = list.shift();
      total -= (lsGet(SNAP_PREFIX + drop) || '').length;
      lsDel(SNAP_PREFIX + drop);
    }
    snapIndexSave(list);
  }

  /* ---------------- downloads ---------------- */
  function download(blob, name) {
    var url = window.URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name || 'hesabat';
    a.rel = 'noopener';
    a.style.position = 'fixed';
    a.style.left = '-9999px';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { window.URL.revokeObjectURL(url); } catch (e) {}
      if (a.parentNode) { a.parentNode.removeChild(a); }
    }, 4000);
  }
  function b64ToBlob(b64, mime) {
    var bin = window.atob(String(b64 || ''));
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) { bytes[i] = bin.charCodeAt(i); }
    return new Blob([bytes], { type: mime || 'application/octet-stream' });
  }

  /* ---------------- file picker (restore) ---------------- */
  var pendingRestore = '';
  function pickTextFile(accept, cb) {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept || '.json,application/json';
    inp.style.position = 'fixed';
    inp.style.left = '-9999px';
    document.body.appendChild(inp);
    var done = false;
    function cleanup() {
      setTimeout(function () { if (inp.parentNode) { inp.parentNode.removeChild(inp); } }, 200);
    }
    inp.addEventListener('change', function () {
      done = true;
      var f = inp.files && inp.files[0];
      if (!f) { cleanup(); cb('cancel', ''); return; }
      var r = new FileReader();
      r.onload = function () { cleanup(); cb('ok', String(r.result || '')); };
      r.onerror = function () { cleanup(); cb('err', ''); };
      r.readAsText(f);
    });
    /* iOS Safari fires no event when the picker is dismissed: watch focus return */
    window.addEventListener('focus', function once() {
      window.removeEventListener('focus', once);
      setTimeout(function () { if (!done) { cleanup(); cb('cancel', ''); } }, 900);
    });
    inp.click();
  }

  /* ---------------- printing ---------------- */
  var PRINT_CSS = '@page{size:A4;margin:12mm}' +
    'html,body{background:#fff !important;margin:0 !important;padding:0 !important}' +
    'body{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.rp-head{page-break-inside:avoid}.rp-sec{page-break-after:avoid}' +
    'table{page-break-inside:auto}tr{page-break-inside:avoid}';

  function printHtml(html, title) {
    var doc = String(html || '');
    doc = doc.indexOf('</head>') >= 0
      ? doc.replace('</head>', '<style>' + PRINT_CSS + '</style></head>')
      : '<style>' + PRINT_CSS + '</style>' + doc;
    var w = null;
    try { w = window.open('', '_blank'); } catch (e) { w = null; }
    if (w && w.document) {
      w.document.open();
      w.document.write(doc);
      w.document.close();
      try { w.document.title = title || 'Hesabat'; } catch (e) {}
      setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 400);
      return true;
    }
    var f = document.getElementById('report-frame');
    if (f && f.contentWindow) {
      try {
        var d = f.contentDocument;
        if (d && d.head) {
          var s = d.createElement('style');
          s.textContent = PRINT_CSS;
          d.head.appendChild(s);
        }
        f.contentWindow.focus();
        f.contentWindow.print();
        return true;
      } catch (e) { }
    }
    return false;
  }

  /* ---------------- bridge ---------------- */
  function bridge(kind, payload) {
    setTimeout(function () {
      try { if (typeof window.onBridge === 'function') { window.onBridge(kind, payload); } } catch (e) {}
    }, 60);
  }

  /* a Latin file name with the date: hesabat-<report>-<yyyy-mm-dd>.pdf */
  function latinPdfName(spec) {
    var ar = (window.K && window.K.T && window.K.T.ar) || {};
    var en = (window.K && window.K.T && window.K.T.en) || {};
    var title = String((spec && spec.title) || '');
    var word = '';
    for (var k in ar) { if (ar[k] === title && en[k]) { word = en[k]; break; } }
    word = String(word || 'report').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    var d = new Date();
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var date = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    return 'hesabat-' + (word || 'report') + '-' + date + '.pdf';
  }

  var Native = {
    isWeb: true,

    loadData: function () {
      return lsGet(KEY.data) || '';
    },

    saveData: function (json) {
      var prev = lsGet(KEY.data);
      var ok = lsSet(KEY.data, json);
      if (prev) { lsSet(KEY.prev, prev); lsSet(KEY.prevAt, String(Date.now())); writeSnapshot(prev); }
      if (ok) {
        lsSet(KEY.idb, '0');
      } else {
        /* localStorage refused (quota): keep the payload in IndexedDB and say so */
        lsSet(KEY.idb, '1');
        idbPut(KEY.data, json);
        try {
          if (window.K && window.K.toast) {
            window.K.toast('المساحة المحلية ممتلئة — حُفظت البيانات في قاعدة بيانات المتصفح. خذ نسخة احتياطية.', true);
          }
        } catch (e) {}
      }
      return 'ok';
    },

    /* ---- PIN ---- */
    hasPin: function () {
      var raw = lsGet(KEY.pin);
      if (!raw) { return '0'; }
      try { var o = JSON.parse(raw); return (o && o.hash) ? '1' : '0'; } catch (e) { return '0'; }
    },
    setPin: function (pin) {
      var salt = randHex(8);
      var hash = sha256(salt + ':' + String(pin));
      if (!hash) { return 'err'; }
      return lsSet(KEY.pin, JSON.stringify({ salt: salt, hash: hash })) ? 'ok' : 'err';
    },
    verifyPin: function (pin) {
      var raw = lsGet(KEY.pin);
      if (!raw) { return '0'; }
      try {
        var o = JSON.parse(raw);
        if (!o || !o.salt || !o.hash) { return '0'; }
        return sha256(o.salt + ':' + String(pin)) === o.hash ? '1' : '0';
      } catch (e) { return '0'; }
    },
    clearPin: function (pin) {
      if (Native.verifyPin(pin) !== '1') { return 'err'; }
      lsDel(KEY.pin);
      return 'ok';
    },

    /* ---- 2.41: the browser's fingerprint/face unlock (WebAuthn, local only) ---- */
    bioAvailable: function () {
      return (window.PublicKeyCredential && navigator.credentials &&
        navigator.credentials.create && navigator.credentials.get) ? '1' : '0';
    },
    bioPrompt: function () {
      if (!(window.PublicKeyCredential && navigator.credentials)) { return 'err:none'; }
      function back(ok) { try { window.onBioResult && window.onBioResult(ok ? '1' : '0'); } catch (e) {} }
      function bufToB64(buf) {
        var b = new Uint8Array(buf), s = '';
        for (var i = 0; i < b.length; i++) { s += String.fromCharCode(b[i]); }
        return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      }
      function b64ToBuf(s) {
        var t = String(s).replace(/-/g, '+').replace(/_/g, '/');
        var raw = atob(t + '==='.slice((t.length + 3) % 4));
        var b = new Uint8Array(raw.length);
        for (var i = 0; i < raw.length; i++) { b[i] = raw.charCodeAt(i); }
        return b;
      }
      var challenge = new Uint8Array(32);
      try { crypto.getRandomValues(challenge); } catch (e) { return 'err:rand'; }
      var saved = lsGet('hesabat.bio.id');
      try {
        if (saved) {
          navigator.credentials.get({ publicKey: {
            challenge: challenge,
            allowCredentials: [{ id: b64ToBuf(saved), type: 'public-key' }],
            userVerification: 'required', timeout: 30000
          } }).then(function (c) { back(!!c); }, function () { back(false); });
        } else {
          navigator.credentials.create({ publicKey: {
            challenge: challenge,
            rp: { name: '\u0633\u062c\u0644 \u0627\u0644\u062d\u0633\u0627\u0628\u0627\u062a' },
            user: { id: new Uint8Array(16), name: 'local', displayName: 'local' },
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
            timeout: 30000
          } }).then(function (c) {
            if (c && c.rawId) { lsSet('hesabat.bio.id', bufToB64(c.rawId)); }
            back(!!c);
          }, function () { back(false); });
        }
      } catch (e) { return 'err:' + e.message; }
      return 'started';
    },

    /* ---- backup / restore ---- */
    backup: function (json, name) {
      download(new Blob([String(json || '')], { type: 'application/json' }),
        name || ('hesabat-backup.json'));
      bridge('backup', 'ok');
      return 'started';
    },
    restore: function () {
      pickTextFile('.json,application/json', function (status, text) {
        if (status === 'ok') {
          pendingRestore = text;
          bridge('restore', 'ok');
        } else {
          bridge('restore', status === 'cancel' ? 'cancel' : 'err');
        }
      });
      return 'started';
    },
    takeRestore: function () {
      var t = pendingRestore;
      pendingRestore = '';
      return t;
    },
    /* 2.14: the snapshot surface the UI expects, same shape as MainActivity.java */
    snaps: function () {
      var list = snapIndex(), out = [];
      for (var i = list.length - 1; i >= 0; i--) {
        var text = lsGet(SNAP_PREFIX + list[i]) || '';
        if (!text) { continue; }
        out.push({ n: snapName(list[i]), t: 0, z: text.length });
      }
      var pv = lsGet(KEY.prev);
      /* the legacy one-step file carries its own write time, so the sheet can date it */
      if (pv) { out.push({ n: 'hesabat-data.prev.json', t: Number(lsGet(KEY.prevAt)) || 0, z: pv.length }); }
      return JSON.stringify(out);
    },
    readSnap: function (name) {
      if (name === 'hesabat-data.prev.json') { return lsGet(KEY.prev) || ''; }
      var stamp = stampOf(name);
      return stamp ? (lsGet(SNAP_PREFIX + stamp) || '') : '';
    },
    restoreSnap: function (name) {
      var text = Native.readSnap(name);
      if (!text) { return 'err:not found'; }
      try { JSON.parse(text); } catch (e) { return 'err:bad json'; }
      var cur = lsGet(KEY.data) || '';
      if (cur) { lsSet(KEY.prev, cur); }
      if (!lsSet(KEY.data, text)) { return 'err:quota'; }
      if ((lsGet(KEY.data) || '') !== text) { return 'err:verify'; }
      return 'ok';
    },

    hasPrev: function () { return lsGet(KEY.prev) ? '1' : '0'; },
    restorePrev: function () {
      var p = lsGet(KEY.prev);
      if (!p) { return 'err'; }
      lsSet(KEY.data, p);
      return 'ok';
    },

    /* ---- export ---- */
    /* 2.15: a real PDF file, drawn from the same spec the preview shows, no print dialog */
    exportPdf: function (specJson, name) {
      var spec = null;
      try { spec = JSON.parse(String(specJson || '{}')); } catch (e) { spec = null; }
      if (!spec) { bridge('pdf', 'err:spec'); return 'started'; }
      if (window.KWebPdf && window.KWebPdf.blob) {
        /* 2.16: the same name the app gives every export (سجل الحسابات + التاريخ); the Latin
           one is only a fallback for an empty name */
        var out = String(name || '').trim() || latinPdfName(spec);
        if (!/\.pdf$/i.test(out)) { out += '.pdf'; }
        try {
          window.KWebPdf.blob(spec).then(function (blob) {
            download(blob, out);
            bridge('pdf', 'ok');
          }, function () { bridge('pdf', 'err:render'); });
          return 'started';
        } catch (e) { /* fall back to printing */ }
      }
      var ok = false;
      try {
        var html = (window.K && window.K.specHtml) ? window.K.specHtml(spec) : '';
        ok = html ? printHtml(html, name) : false;
      } catch (e2) { ok = false; }
      bridge('pdf', ok ? 'ok' : 'err:print');
      return 'started';
    },
    /* 2.46: the long screenshot. A browser cannot write to a gallery, so the same PNG is
       offered to the share sheet when the browser supports sharing files, and downloaded
       otherwise - one of the two always happens. */
    saveImage: function (base64, name) {
      var blob = b64ToBlob(base64, 'image/png');
      var file = null;
      try { file = new File([blob], name || 'hesabat.png', { type: 'image/png' }); } catch (e) { file = null; }
      var canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share);
      if (canShare) {
        try {
          navigator.share({ files: [file] }).then(function () { bridge('image', 'ok'); },
            function () { download(blob, name); bridge('image', 'ok'); });
          return 'started';
        } catch (e) { }
      }
      download(blob, name);
      bridge('image', 'ok');
      return 'ok';
    },
    saveFile: function (base64, name, mime) {
      download(b64ToBlob(base64, mime), name || 'hesabat.bin');
      bridge('file', 'ok');
      return 'started';
    },

    dial: function (phone) {
      var p = String(phone || '').replace(/[^\d+]/g, '');
      if (!p) { return 'err'; }
      try { window.location.href = 'tel:' + p; } catch (e) {}
      return 'started';
    },

    toast: function (msg) {
      try { if (window.console && console.log) { console.log('[hesabat]', msg); } } catch (e) {}
    },

    /* used by the self-test page only */
    _sha256: sha256
  };

  /* ---------------- 2.16: the same lock the APK does on resume ----------------
   * The page lifecycle replaces onPause/onResume: leaving the tab or the app records the time,
   * coming back after LOCK_MS asks for the PIN. Nothing happens for a short trip, while a field
   * has the focus, or while a sheet is open. A reload after a long absence counts too. */
  var LOCK_MS = 30000;
  var LOCK_KEY = 'hesabat.hide.at';

  function busy() {
    var a = document.activeElement;
    var tag = a && a.tagName ? String(a.tagName).toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') { return true; }
    var sr = document.getElementById('sheet-root');
    return !!(sr && String(sr.innerHTML || '').trim());
  }
  function lockReady() {
    return !!(window.K && window.K.N && window.K.N.hasPin && window.K.N.hasPin() === '1' && window.onAppLock);
  }
  function markHidden() {
    lsSet(LOCK_KEY, String(Date.now()));
  }
  function checkResume() {
    var at = Number(lsGet(LOCK_KEY) || 0);
    if (!at) { return false; }
    lsDel(LOCK_KEY);
    if (Date.now() - at < LOCK_MS) { return false; }
    if (busy()) { return false; }
    if (!lockReady()) { return false; }
    try { window.onAppLock(); } catch (e) { return false; }
    return true;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { markHidden(); }
    else { checkResume(); }
  });
  window.addEventListener('pagehide', markHidden);
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) { checkResume(); } });
  window.addEventListener('load', function () { setTimeout(checkResume, 60); });
  Native.checkResume = checkResume;      /* the tests drive it directly */

  window.Native = Native;

  /* If localStorage lost the payload (quota) recover it from IndexedDB once. */
  if (!lsGet(KEY.data) && lsGet(KEY.idb) === '1' && !lsGet(KEY.recovered)) {
    idbGet(KEY.data).then(function (val) {
      if (!val) { return; }
      if (lsSet(KEY.data, val)) {
        lsSet(KEY.recovered, '1');
        try { window.location.reload(); } catch (e) {}
      }
    });
  }
})();
