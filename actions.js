/* Hesabat Personal - actions, forms, bridge callbacks */
(function () {
  'use strict';
  var K = window.K, S = K.S;
  var A = K.actions = {};
  var pendingClose = null;

  /* 2.49: the button under the statement draws the next 50 rows */
  A['party-more'] = function () { K.moreParty(); };

  /* ---------------- clear the search (2.12) ---------------- */
  K.actions['clear-search'] = function () {
    S.q = '';
    K.uiSync({ scroll: false });
    K.render();
    var inp = document.querySelector('input[data-act=search]');
    if (inp) { inp.focus(); }
  };
  K.actions['clear-search-party'] = function () {
    S.pq = '';
    K.uiSync({ scroll: false });
    S.pqLimit = K.STEP;
    K.render();
    var inp = document.querySelector('input[data-act=search-party]');
    if (inp) { inp.focus(); }
  };
  K.actions['clear-search-cash'] = function () {
    S.cq = '';
    K.uiSync({ scroll: false });
    K.render();
    var inp = document.querySelector('input[data-act=search-cash]');
    if (inp) { inp.focus(); }
  };

  /* 2.19: the answers to "تلغي التعديل؟" */
  A['discard-yes'] = function () { K.closeDiscard(); K.closeSheet(); K.render(); };
  A['discard-no'] = function () { K.closeDiscard(); };
  A['discard-bg'] = function (el, ev) { if (ev && ev.target === el) { K.closeDiscard(); } };

  function num(v) { return K.parseNum(v); }
  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value : '';
  }
  /* the currency chosen in the form that is open right now. The hidden #f-cur input is what
     the form submits, but a WebView can restore that input from its value attribute (the
     default currency) while the button still shows the currency the user tapped — that is
     how a JOD account used to be saved as EGP. The visible button and this variable are the
     source of truth. */
  var formCcy = '';
  function formCurrency() {
    /* The visible button is the truth: it is what the user sees and taps. A hidden input is
       restored by the WebView from its HTML value (the default currency) and can then disagree
       with the button — that is how a JOD account used to be saved as EGP. `pick-form-ccy`
       writes both, so the button always carries the latest choice. */
    var btn = document.getElementById('f-cur-btn');
    var shown = btn ? (btn.getAttribute('data-cur') || '') : '';
    if (shown) { return shown; }
    var inp = document.getElementById('f-cur');
    if (inp && inp.value) { return String(inp.value); }
    return formCcy || S.data.settings.cur || 'EGP';
  }
  /* white in-app currency dropdown for the add/edit forms */
  function ccyField(sel, kind) {
    var cur = sel || S.data.settings.cur || 'EGP';
    formCcy = cur;
    var list = K.curList(kind || 'debts');
    if (list.indexOf(cur) < 0) { list = [cur].concat(list); }
    var items = list.map(function (c) {
      return '<button type="button" class="dditem' + (c === cur ? ' on' : '') + '" data-act="pick-form-ccy" data-v="' + c + '">' +
        '<span class="cs">' + K.esc(K.curSym(c)) + '</span>' +
        '<span class="cn">' + K.esc(K.curName(c)) + '</span>' +
        (c === cur ? '<span class="ck">' + K.ic('check', 16) + '</span>' : '') + '</button>';
    }).join('');
    return '<div class="field"><label>' + K.t('currency') + '</label>' +
      '<div class="dd">' +
      '<input type="hidden" id="f-cur" value="' + K.esc(cur) + '">' +
      '<button type="button" class="ddbtn" id="f-cur-btn" data-act="toggle-ccy-dd" data-cur="' + K.esc(cur) + '">' +
      '<span class="cs">' + K.esc(K.curSym(cur)) + '</span>' +
      '<span class="nm">' + K.esc(K.curName(cur)) + '</span>' +
      K.ic('chev', 16) + '</button>' +
      '<div class="ddmenu" id="f-cur-menu" hidden>' + items + '</div>' +
      '</div></div>';
  }
  function curOptions(sel) {
    return K.CUR.map(function (c) {
      return '<option value="' + c.code + '"' + (c.code === sel ? ' selected' : '') + '>' +
        K.esc(S.lang === 'ar' ? c.ar : c.en) + '</option>';
    }).join('');
  }
  function saveAndRender(msg) {
    K.persist();
    K.closeSheet();
    K.render();
    if (msg) { K.toast(msg); }
  }
  function refreshList() {
    var el = document.getElementById(S.view === 'cash' ? 'cash-body' : 'list-body');
    if (el) { el.innerHTML = S.view === 'cash' ? K.cashRows() : K.listBody(); }
  }

  /* one shared confirmation sheet: the dangerous buttons all go through it */
  var pendingConfirm = null;
  function confirmSheet(title, text, yesLabel, onYes) {
    pendingConfirm = onYes;
    K.sheet('<h2>' + K.esc(title) + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 12px;line-height:1.6">' + K.esc(text) + '</p>' +
      '<button class="btn danger" data-act="confirm-yes">' + K.esc(yesLabel) + '</button>' +
      '<button class="btn ghost" data-act="confirm-no">' + K.t('cancel') + '</button>');
  }
  A['confirm-yes'] = function () {
    var fn = pendingConfirm;
    pendingConfirm = null;
    K.closeSheet();
    if (fn) { fn(); }
  };
  A['confirm-no'] = function () {
    pendingConfirm = null;
    K.closeSheet();
  };

  A['sheet-close'] = function () { K.closeSheet(); };

  A['sheet-bg'] = function (el, ev) {
    if (ev && ev.target !== el) { return; }
    K.closeSheet();
  };
  A['nav'] = function (el) {
    var to = el.getAttribute('data-view');
    /* 2.69: settings remembers the page it was opened from - its parent is "wherever I was" */
    if (to === 'settings') { S.settingsFrom = S.view; }
    K.closeSheet();
    /* 2.72: the searches belong to their pages now - leaving one is not a reason to wipe it
       2.73: and the tap opens the page at its first row, with no scroll restore behind it */
    S.select = false; S.picked = {};
    K.go(to, { top: true });
  };
  /* every back chevron steps the history back instead of pushing a new screen */
  /* 2.69: one back step for the whole app - close what is open, then the page's logical
     parent. No screen change here goes through the browser history. */
  A['back'] = function () {
    /* 2.72: the search and the scroll of the page being left are kept, not cleared */
    K.uiSync();
    if (document.getElementById('discard-layer')) { K.closeDiscard(); return; }
    if (S.select) { S.select = false; S.picked = {}; K.render(); return; }
    var root = document.getElementById('sheet-root');
    if (root && root.innerHTML !== '') {
      if (K.sheetIsEdit()) { K.confirmDiscard(); } else { K.closeSheet(); }
      return;
    }
    K.back();
  };
  A['back-settings'] = function () { K.back(); };
  /* 2.62 (item 3): the report button opens the account's own totals page */
  A['open-report'] = function (el) {
    var id = el.getAttribute('data-pid') || el.getAttribute('data-id') || S.partyId;
    K.uiSync();
    S.reportPid = id;
    K.go('report', { partyId: id });
  };
  A['back-report'] = function () { K.back(); };
  A['sort-report'] = function () {
    S.rsort = (S.rsort === 'old') ? 'new' : 'old';
    K.uiSync({ durable: true });
    K.render();
  };
  A['clear-search-report'] = function () {
    S.rq = '';
    K.uiSync({ scroll: false });
    K.render();
    var inp = document.querySelector('input[data-act=search-report]');
    if (inp) { inp.focus(); }
  };
  A['back-party'] = function () { K.back(); };
  A['back-archive'] = function () { K.back(); };
  A['back-closing'] = function () { K.back(); };

  A['tab'] = function (el) {
    /* 2.23: changing the tab drops the selection - nothing is archived or deleted by it */
    if (S.select) { S.select = false; S.picked = {}; }
    /* 2.72: the two lists are two elements - each has its own sort, filter, search and place
       2.73: and the swipe takes this same path */
    K.tabTo(el.getAttribute('data-v'));
  };
  A['open-summary'] = function () {
    /* 2.72: the totals page comes back with its own search and date filter */
    K.uiSync();
    K.go('summary');
  };
  A['back-summary'] = function () { K.back(); };
  A['pdf-summary'] = function () {
    K.openReport(K.specSummary(S.tab),
      K.fileName(K.t(S.tab === 'customer' ? 'summaryMain' : 'summarySub'), '.pdf'));
  };
  /* 2.68: the x has to leave the page in the same state typing then deleting does. It used to
     redraw #sum-body from an older copy of the list (K.sumBody, removed in 2.69) that knew nothing
     about the summary's month filter and whose rows carried no action, and it never touched the
     card above it (#sum-totals) or the counter on the section row (#sum-sec). All three now come
     from the same functions the typing path uses, and the list keeps the place it was scrolled to. */
  A['clear-search-summary'] = function () {
    S.sq = '';
    K.uiSync({ scroll: false });
    var box = document.getElementById('sum-body');
    var keep = box ? box.scrollTop : 0;
    var sbox = document.getElementById('sum-totals');
    if (sbox && K.sumTotals) { sbox.innerHTML = K.sumTotals(); }
    if (box && K.sumList) { box.innerHTML = K.sumList(); box.scrollTop = keep; }
    var ss = document.getElementById('sum-sec');
    if (ss && K.sumSec) { ss.innerHTML = K.sumSec(); }
    var b = document.querySelector('[data-act=clear-search-summary]');
    if (b) { b.classList.add('hide'); }
    var inp = document.querySelector('input[data-act=search-summary]');
    if (inp) { inp.value = ''; inp.focus(); }
    if (K.pinnedHeights) { K.pinnedHeights(); }
  };
  /* 2.23 (web only): drop the old cache, take the new build */
  A['reload-page'] = function () {
    if (!K.APP.web) { return; }
    K.toast(K.t('opening'));
    var go = function () { window.location.reload(); };
    try {
      var jobs = [];
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return caches.delete(k); }));
        }));
      }
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { return r.unregister(); }));
        }));
      }
      Promise.all(jobs).then(go).catch(go);
      setTimeout(go, 1500);
    } catch (e) { go(); }
  };
  A['toggle-hide'] = function () {
    S.hide = !S.hide;
    K.render();
    K.toast(K.t(S.hide ? 'hideAmounts' : 'showAmounts'));
  };
  A['open-sort'] = function () {
    var opts = [['balance', 'sortBalance'], ['currency', 'sortCur'], ['name', 'sortName'], ['newest', 'sortDate']];
    K.sheet('<h2>' + K.t('sortBy') + '</h2>' + opts.map(function (o) {
      return '<div class="setrow" data-act="set-sort" data-v="' + o[0] + '">' +
        '<span class="ic">' + K.ic(o[0] === 'newest' ? 'cal' : (o[0] === 'name' ? 'userplus' : (o[0] === 'currency' ? 'wallet' : 'coins')), 18) + '</span>' +
        '<div class="t"><div class="n">' + K.t(o[1]) + '</div></div>' +
        (S.sort === o[0] ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
    }).join(''));
  };
  A['set-sort'] = function (el) {
    S.sort = el.getAttribute('data-v') || 'balance';
    K.uiSync({ durable: true });
    K.closeSheet();
    K.render();
  };

  /* ---------- currency + month pickers ---------- */
  A['open-ccy'] = function () {
    var kind = S.view === 'cash' ? 'cash' : 'debts';
    var list = K.ccyList(kind);
    var act = K.ccyActive(kind);
    var html = '<h2>' + K.t('ccyPick') + '</h2>' + list.map(function (c) {
      return '<div class="setrow" data-act="set-ccy" data-v="' + c + '">' +
        '<span class="ic">' + K.esc(K.curSym(c)) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(K.curName(c)) + '</div><div class="d">' + c + '</div></div>' +
        (c === act ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
    }).join('');
    K.sheet(html);
  };
  A['toggle-ccy-dd'] = function () {
    var m = document.getElementById('f-cur-menu');
    if (m) { m.hidden = !m.hidden; }
  };
  A['pick-form-ccy'] = function (el) {
    var v = el.getAttribute('data-v');
    formCcy = v;
    var inp = document.getElementById('f-cur');
    if (inp) { inp.value = v; }
    var btn = document.getElementById('f-cur-btn');
    if (btn) {
      btn.setAttribute('data-cur', v);
      var cs = btn.querySelector('.cs'), nm = btn.querySelector('.nm');
      if (cs) { cs.textContent = K.curSym(v); }
      if (nm) { nm.textContent = K.curName(v); }
    }
    var amtEl = document.getElementById('f-amount');
    if (amtEl) { amtEl.setAttribute('placeholder', K.amtPh(v)); }
    var m = document.getElementById('f-cur-menu');
    if (m) {
      m.hidden = true;
      Array.prototype.forEach.call(m.querySelectorAll('.dditem'), function (b) {
        var on = b.getAttribute('data-v') === v;
        if (on) { b.classList.add('on'); } else { b.classList.remove('on'); }
        var ck = b.querySelector('.ck');
        if (on && !ck) { b.insertAdjacentHTML('beforeend', '<span class="ck">' + K.ic('check', 16) + '</span>'); }
        if (!on && ck) { ck.parentNode.removeChild(ck); }
      });
    }
  };
  A['set-ccy'] = function (el) {
    S.ccy = el.getAttribute('data-v');
    S.select = false; S.picked = {};
    K.closeSheet();
    K.render();
  };
  function monthKey(offset) {
    var d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + (offset || 0));
    var m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m);
  }
  /* 2.47: the same month sheet serves two pages - the accounts list and the totals page -
     each with its own state, so moving one never moves the other */
  var monthTarget = 'list';
  function monthState() {
    if (monthTarget === 'sum') { return { m: S.smonth, f: S.sfrom, t: S.sto }; }
    if (monthTarget === 'party') { return { m: S.pmonth, f: S.pfrom, t: S.pto }; }
    return { m: S.month, f: S.from, t: S.to };
  }
  function monthSet(m, f, t) {
    if (monthTarget === 'sum') {
      S.smonth = m; S.sfrom = f || ''; S.sto = t || '';
      K.uiSync({ durable: true });
      return;
    }
    if (monthTarget === 'party') {
      S.pmonth = m; S.pfrom = f || ''; S.pto = t || '';
      S.pqLimit = K.STEP;
      K.uiSync({ durable: true });
      return;
    }
    S.month = m; S.from = f || ''; S.to = t || '';
    S.select = false; S.picked = {};
    /* 2.72: the date filter is this element's own, and it is kept after a restart */
    K.uiSync({ durable: true });
  }
  function monthSheet(target) {
    monthTarget = target || 'list';
    var now = monthState();
    var cur = monthKey(0), prev = monthKey(-1);
    function row(key, label, on) {
      return '<div class="setrow" data-act="set-month" data-v="' + key + '">' +
        '<span class="ic">' + K.ic('cal', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(label) + '</div></div>' +
        (on ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
    }
    /* 2.62: two months only - this one and the one before it. The older months are gone, and
       the sheet no longer prints «الشهر» a second time over them. */
    var html = '<h2>' + K.t('month') + '</h2>' +
      row('all', K.t('allMonths'), !now.m || now.m === 'all') +
      row(cur, K.t('thisMonth') + ' \u00B7 ' + K.monthLabel(cur), now.m === cur) +
      row(prev, K.t('lastMonth') + ' \u00B7 ' + K.monthLabel(prev), now.m === prev) +
      '<div class="sec"><h2>' + K.t('pickRange') + '</h2></div>' +
      '<div>' +
      '<div class="field"><label>' + K.t('rangeFrom') + '</label>' +
      K.dateBox('r-from', now.m === 'range' ? (now.f || '') : '', 'date-pick') + '</div>' +
      '<div class="field"><label>' + K.t('rangeTo') + '</label>' +
      K.dateBox('r-to', now.m === 'range' ? (now.t || '') : '', 'date-pick') + '</div></div>' +
      '<button class="btn primary" data-act="apply-range">' + K.t('rangeApply') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>';
    K.sheet(html);
  }
  A['open-month'] = function () { monthSheet('list'); };
  A['open-sum-month'] = function () { monthSheet('sum'); };
  A['open-party-month'] = function () { monthSheet('party'); };
  A['set-month'] = function (el) {
    monthSet(el.getAttribute('data-v') || 'all', '', '');
    K.closeSheet();
    K.render();
  };
  A['apply-range'] = function () {
    var rawF = String(val('r-from') || '').trim(), rawT = String(val('r-to') || '').trim();
    var f = K.parseDMY(rawF), t = K.parseDMY(rawT);
    if ((rawF && !f) || (rawT && !t)) { K.toast(K.t('badDate'), true); return; }
    if (!f && !t) {
      monthSet('all', '', '');
    } else {
      if (f && t && f > t) { var x = f; f = t; t = x; }
      monthSet('range', f, t);
    }
    K.closeSheet();
    K.render();
  };

  /* 2.49: the clock shape - 24-hour or AM/PM, saved with the rest of the settings. Until the man
     picks one, the app follows the phone's own clock. */
  A['open-time-fmt'] = function () {
    function row(v, title, hint) {
      var on = K.timeFmt() === v;
      return '<div class="setrow" data-act="set-time-fmt" data-v="' + v + '">' +
        '<span class="ic">' + K.ic('clock', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(title) + '</div><div class="d">' + K.esc(hint) + '</div></div>' +
        (on ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
    }
    K.sheet('<h2>' + K.t('timeTitle') + '</h2>' +
      row('h24', K.t('time24'), '14:26') +
      row('h12', K.t('time12'), '2:26 ' + K.t('timePm')) +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['set-time-fmt'] = function (el) {
    S.data.settings.timeFmt = el.getAttribute('data-v') === 'h12' ? 'h12' : 'h24';
    K.persist();
    K.closeSheet();
    K.render();
  };

  /* 2.47: what the totals page's calendar moves - the list only (default), or the card too */
  A['open-sum-card'] = function () {
    function row(v, title, hint) {
      var on = (K.sumCardFollows() ? 'card' : 'list') === v;
      return '<div class="setrow" data-act="set-sum-card" data-v="' + v + '">' +
        '<span class="ic">' + K.ic('cal', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(title) + '</div><div class="d">' + K.esc(hint) + '</div></div>' +
        (on ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
    }
    K.sheet('<h2>' + K.t('sumFilterPick') + '</h2>' +
      row('list', K.t('sumOnlyList'), K.t('sumOnlyListHint')) +
      row('card', K.t('sumCardToo'), K.t('sumCardTooHint')) +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['set-sum-card'] = function (el) {
    S.data.settings.sumCard = el.getAttribute('data-v') === 'card' ? 'card' : 'list';
    K.persist();
    K.closeSheet();
    K.render();
  };

  /* ---------- 2.38: the period report filters ---------- */
  A['open-period'] = function () {
    var r = K.repDefaults();
    if (!r.from || !r.to) {
      var q = K.repQuickRange(r.quick === 'custom' ? 'month' : r.quick);
      if (q) { r.from = q[0]; r.to = q[1]; }
    }
    K.go('period');
  };
  A['rep-quick'] = function (el) {
    var r = K.repDefaults();
    var q = el.getAttribute('data-v') || 'month';
    r.quick = q;
    if (q !== 'custom') {
      var range = K.repQuickRange(q);
      if (range) { r.from = range[0]; r.to = range[1]; }
    }
    K.render();
  };
  /* 2.50: the range is chosen from the phone's calendar, so there is nothing to apply - the action
     stays for the older callers and re-draws with the range that is already in force */
  A['rep-apply'] = function () {
    var r = K.repDefaults();
    var fb = document.getElementById('rep-from'), tb = document.getElementById('rep-to');
    if (fb && tb) {
      var f = K.parseDMY(fb.value), t = K.parseDMY(tb.value);
      if (f && t) {
        if (f > t) { var x = f; f = t; t = x; }
        r.from = f; r.to = t; r.quick = 'custom';
      }
    }
    K.render();
  };
  /* the phone's own picker, opened from the button and written back in our format */
  A['rep-unit'] = function (el) {
    K.repDefaults().unit = el.getAttribute('data-v') || '';
    K.render();
  };
  /* 2.50: the phone's own calendar writes the date it was given.
     In 2.49 a transparent <input type="date"> sat over the calendar button, so on a touch screen the
     tap landed on that input and never on the button - and the write-back was attached inside the
     button's own action, which therefore never ran. The chosen date went into an invisible field and
     neither the box nor the state ever heard of it, which is why its being there and its not being
     there looked the same. The write-back now hangs on the document once, for every .datenative:
     whoever opened the picker - the button, or the input under the finger - the value lands in the
     box, in the label beside the icon, and in the page's own state. */
  function nativeDate(id, iso) {
    if (!id || !iso) { return false; }
    var shown = K.fmtDate(iso);
    if (!shown) { return false; }
    var box = document.getElementById(id);
    if (box) { box.value = shown; }
    var lbl = document.querySelector('.datepick[data-for="' + id + '"] .val');
    if (lbl) { lbl.textContent = shown; }
    if (id === 'rep-from' || id === 'rep-to') {
      var r = K.repDefaults();
      var v = K.parseDMY(shown);
      if (!v) { return false; }
      if (id === 'rep-from') { r.from = v; } else { r.to = v; }
      if (r.from && r.to && r.from > r.to) { var x = r.from; r.from = r.to; r.to = x; }
      r.quick = 'custom';
      K.render();
    }
    return true;
  }
  K.nativeDate = nativeDate;
  (function () {
    var last = { k: '', t: 0 };
    function onPicked(ev) {
      var el = ev.target;
      if (!el || !el.classList || !el.classList.contains('datenative')) { return; }
      var id = String(el.id || '').replace(/-native$/, '');
      if (!el.value) { return; }
      /* the phone sends input and then change for one choice - do the work once */
      var k = id + '|' + el.value, now = Date.now();
      if (k === last.k && now - last.t < 400) { return; }
      last.k = k; last.t = now;
      nativeDate(id, el.value);
    }
    document.addEventListener('change', onPicked, true);
    document.addEventListener('input', onPicked, true);
  })();
  function openPicker(id) {
    var native = document.getElementById(id + '-native');
    if (!native) { return; }
    var box = document.getElementById(id);
    if (box) { native.value = K.parseDMY(box.value) || native.value || ''; }
    /* 2.52: the calendar takes over from the keyboard - whatever was being typed is let go
       first, so the keys are down before the picker is on screen */
    var act = document.activeElement;
    if (act && act !== native && act.blur) { act.blur(); }
    /* 2.52: while the phone's own date picker is open the keypad steps aside, so the two
       never sit on top of each other; it comes back as soon as a date is picked or the
       picker is closed. Set K.dateHidesPad to false to keep the keypad on screen. */
    var sh = document.querySelector('.sheet');
    if (sh && K.dateHidesPad !== false) { sh.classList.add('padhid'); }
    var back = function () {
      if (sh) { sh.classList.remove('padhid'); }
      native.removeEventListener('change', back);
      native.removeEventListener('blur', back);
      window.removeEventListener('focus', back);
    };
    native.addEventListener('change', back);
    native.addEventListener('blur', back);
    setTimeout(function () { window.addEventListener('focus', back); }, 0);
    try {
      if (native.showPicker) { native.showPicker(); } else { native.focus(); native.click(); }
    } catch (e) { native.focus(); }
  }
  A['date-pick'] = function (el) { openPicker(el.getAttribute('data-for') || 'f-date'); };
  A['rep-pick'] = function (el) { openPicker(el.getAttribute('data-for') || 'rep-from'); };
  A['rep-acct'] = function (el) {
    K.repDefaults().acct = el.getAttribute('data-v') || 'all';
    K.render();
  };
  A['rep-type'] = function (el) {
    K.repDefaults().type = el.getAttribute('data-v') || 'all';
    K.render();
  };

  /* ---------- selection + archiving ---------- */
  A['start-select'] = function () {
    S.select = true; S.picked = {};
    K.render();
  };
  /* 2.62: the same button starts the selection, then picks every row on screen, then clears it.
     "Every row" is what the filter shows right now - the list the count in the section row names. */
  A['sel-toggle'] = function () {
    if (!S.select) { S.select = true; S.picked = {}; K.render(); return; }
    /* 2.64: the statement page selects its own movements, the books select their rows */
    var ids;
    if (S.view === 'cash') { ids = K.visibleCashIds(); }
    else if (S.view === 'party') { ids = K.visibleEntryIds(); }
    else { ids = K.visiblePartyIds(); }
    var all = ids.length > 0 && ids.every(function (id) { return !!S.picked[id]; });
    S.picked = {};
    if (!all) { ids.forEach(function (id) { S.picked[id] = 1; }); }
    K.render();
  };
  A['cancel-select'] = function () {
    S.select = false; S.picked = {};
    K.render();
  };
  function refreshSelBar() {
    var n = Object.keys(S.picked).length;
    Array.prototype.forEach.call(document.querySelectorAll('.selbar [data-act]'), function (b) {
      var act = b.getAttribute('data-act') || '';
      var icon = act.indexOf('archive') === 0 ? 'archive' : (act.indexOf('delete') === 0 ? 'trash' : '');
      if (!icon) { return; }
      b.innerHTML = K.ic(icon, 17) +
        (icon === 'archive' ? K.t('archiveSelected') : K.t('deleteSelected')) + ' (' + n + ')';
    });
  }
  A['select-all'] = function () {
    if (S.view === 'archive') { return; }
    S.select = true;
    var ids = S.view === 'cash' ? K.visibleCashIds() : K.visiblePartyIds();
    S.picked = {};
    ids.forEach(function (id) { S.picked[id] = 1; });
    K.render();
  };
  A['unselect-all'] = function () {
    S.picked = {};
    K.render();
  };
  A['pick-party'] = function (el) {
    var id = el.getAttribute('data-id');
    if (S.picked[id]) { delete S.picked[id]; } else { S.picked[id] = 1; }
    if (el.classList) { el.classList.toggle('picked', !!S.picked[id]); }
    var mark = el.querySelector ? el.querySelector('.pick') : null;
    if (mark) {
      mark.classList.toggle('on', !!S.picked[id]);
      mark.innerHTML = S.picked[id] ? K.ic('check', 13) : '';
    }
    refreshSelBar();
  };
  A['pick-entry'] = function (el) {
    var id = el.getAttribute('data-id');
    if (S.picked[id]) { delete S.picked[id]; } else { S.picked[id] = 1; }
    /* update in place: no full re-render, so the list keeps its scroll position */
    if (el.classList) { el.classList.toggle('picked', !!S.picked[id]); }
    var mark = el.querySelector ? el.querySelector('.pick') : null;
    if (mark) {
      mark.classList.toggle('on', !!S.picked[id]);
      mark.innerHTML = S.picked[id] ? K.ic('check', 13) : '';
    }
    var btn = document.querySelector('[data-act=archive-selected-cash],[data-act=archive-selected-entries]');
    if (btn) {
      btn.innerHTML = K.ic('archive', 17) + K.t('archiveSelected') + ' (' + Object.keys(S.picked).length + ')';
    }
    var del = document.querySelector('[data-act=delete-selected-folders]');
    if (del) {
      del.innerHTML = K.ic('trash', 17) + K.t('deleteSelected') + ' (' + Object.keys(S.picked).length + ')';
    }
  };
  A['pick-cash'] = A['pick-entry'];

  A['archive-selected-parties'] = function () {
    var n = 0;
    Object.keys(S.picked).forEach(function (id) {
      var p = K.party(id);
      if (p) { p.archived = true; n++; }
    });
    if (!n) { K.toast(K.t('nothingSelected'), true); return; }
    S.select = false; S.picked = {};
    K.persist(); K.render();
    K.toast(K.t('archiveAccountsDone') + ' (' + n + ')');
  };
  A['unarchive-party'] = function (el) {
    var p = K.party(el.getAttribute('data-id'));
    if (!p) { return; }
    delete p.archived;
    K.persist(); K.render();
    K.toast(K.t('accountRestored'));
  };
  A['delete-selected-parties'] = function () {
    var ids = Object.keys(S.picked);
    if (!ids.length) { K.toast(K.t('nothingSelected'), true); return; }
    var ents = 0;
    ids.forEach(function (id) { ents += K.entriesOf(id).length; });
    /* 2.21: an account that has movements is refused - archive it, or delete its movements
       first. Only an account with nothing on it can be deleted. */
    if (ents > 0) {
      K.sheet('<h2>' + K.t('confirmDelete') + '</h2>' +
        '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px;line-height:1.6">' + K.t('accountHasTxs') + '</p>' +
        '<div class="kv"><span class="k">' + K.t('accountsN') + '</span><span class="v">' + ids.length + '</span></div>' +
        '<div class="kv"><span class="k">' + K.t('entriesN') + '</span><span class="v">' + ents + '</span></div>' +
        '<div style="height:12px"></div>' +
        '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
      return;
    }
    K.sheet('<h2>' + K.t('confirmDelete') + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px">' + K.t('deleteAccountsText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('accountsN') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div class="kv"><span class="k">' + K.t('entriesN') + '</span><span class="v">' + ents + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-parties">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-parties'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
    /* 2.62: nothing is thrown away here - the account and its movements go to the trash */
    S.data.trash = S.data.trash || [];
    S.data.parties.slice().forEach(function (p) {
      if (ids.indexOf(p.id) < 0) { return; }
      S.data.trash.push({ id: K.trashId(), kind: 'party', at: Date.now(), item: p,
        entries: S.data.entries.filter(function (e) { return e.pid === p.id; }) });
    });
    S.data.parties = S.data.parties.filter(function (p) {
      if (ids.indexOf(p.id) < 0) { return true; }
      n++;
      return false;
    });
    S.data.entries = S.data.entries.filter(function (e) { return ids.indexOf(e.pid) < 0; });
    S.select = false; S.picked = {};
    K.persist(); K.closeSheet(); K.render();
    K.toast(K.t('accountsDeleted') + ' (' + n + ')');
  };

  /* ---------- 2.19: delete the selected movements inside an account ---------- */
  A['delete-selected-entries'] = function () {
    var ids = Object.keys(S.picked);
    if (!ids.length) { K.toast(K.t('nothingSelected'), true); return; }
    K.sheet('<h2>' + K.t('confirmDelete') + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px">' + K.t('deleteEntriesText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('txs') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-entries">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-entries'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
    S.data.trash = S.data.trash || [];
    S.data.entries.slice().forEach(function (e) {
      if (ids.indexOf(e.id) < 0) { return; }
      S.data.trash.push({ id: K.trashId(), kind: 'entry', at: Date.now(), item: e });
    });
    S.data.entries = S.data.entries.filter(function (e) {
      if (ids.indexOf(e.id) < 0) { return true; }
      n++;
      return false;
    });
    S.select = false; S.picked = {};
    K.persist(); K.closeSheet(); K.render();
    K.toast(K.t('entriesDeleted') + ' (' + n + ')');
  };

  /* ---------- cash: delete the selected movements ---------- */
  A['delete-selected-cash'] = function () {
    var ids = Object.keys(S.picked);
    if (!ids.length) { K.toast(K.t('nothingSelected'), true); return; }
    K.sheet('<h2>' + K.t('confirmDelete') + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px">' + K.t('deleteCashText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('txs') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-cash">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-cash'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
    S.data.trash = S.data.trash || [];
    S.data.cash.slice().forEach(function (c) {
      if (ids.indexOf(c.id) < 0) { return; }
      S.data.trash.push({ id: K.trashId(), kind: 'cash', at: Date.now(), item: c });
    });
    S.data.cash = S.data.cash.filter(function (c) {
      if (ids.indexOf(c.id) < 0) { return true; }
      n++;
      return false;
    });
    S.select = false; S.picked = {};
    K.persist(); K.closeSheet(); K.render();
    K.toast(K.t('cashDeleted') + ' (' + n + ')');
  };

  /* ---------- closed folders: select + delete ---------- */
  A['pick-folder'] = function (el) {
    var id = el.getAttribute('data-id');
    if (S.picked[id]) { delete S.picked[id]; } else { S.picked[id] = 1; }
    if (el.classList) { el.classList.toggle('picked', !!S.picked[id]); }
    var mark = el.querySelector ? el.querySelector('.pick') : null;
    if (mark) {
      mark.classList.toggle('on', !!S.picked[id]);
      mark.innerHTML = S.picked[id] ? K.ic('check', 13) : '';
    }
    var del = document.querySelector('[data-act=delete-selected-folders]');
    if (del) {
      del.innerHTML = K.ic('trash', 17) + K.t('deleteSelected') + ' (' + Object.keys(S.picked).length + ')';
    }
  };
  A['delete-selected-folders'] = function () {
    var ids = Object.keys(S.picked);
    if (!ids.length) { K.toast(K.t('nothingSelected'), true); return; }
    var txs = 0;
    ids.forEach(function (id) {
      S.data.cash.forEach(function (c) { if (c.closingId === id) { txs++; } });
    });
    K.sheet('<h2>' + K.t('confirmDelete') + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px">' + K.t('deleteFoldersText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('closings') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div class="kv"><span class="k">' + K.t('txs') + '</span><span class="v">' + txs + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-folders">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-folders'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
    S.data.trash = S.data.trash || [];
    (S.data.closings || []).forEach(function (cl) {
      if (ids.indexOf(cl.id) < 0) { return; }
      S.data.trash.push({ id: K.trashId(), kind: 'folder', at: Date.now(), item: cl,
        cash: S.data.cash.filter(function (c) { return c.closingId === cl.id; }) });
    });
    S.data.closings = (S.data.closings || []).filter(function (cl) {
      if (ids.indexOf(cl.id) < 0) { return true; }
      n++;
      return false;
    });
    S.data.cash = S.data.cash.filter(function (c) { return ids.indexOf(c.closingId) < 0; });
    if (ids.indexOf(S.closingId) >= 0) { S.closingId = null; }
    S.select = false; S.picked = {};
    K.persist(); K.closeSheet(); K.render();
    K.toast(K.t('foldersDeleted') + ' (' + n + ')');
  };
  /* ---------------- 2.62: the trash ---------------- */
  A['open-trash'] = function () { K.go('trash'); };
  /* 2.65: the two preview pages - a cash movement, and something sitting in the trash */
  A['open-cashview'] = function (el) {
    /* 2.69: the page remembers which of its three homes opened it - the cash book, the
       archive, or a closed folder inside the archive */
    S.cashFrom = S.view;
    S.cashId = el.getAttribute('data-id');
    K.go('cashview');
  };
  A['back-cashview'] = function () { K.back(); };
  A['open-trashitem'] = function (el) {
    S.trashId = el.getAttribute('data-id');
    K.go('trashview');
  };
  A['back-trashview'] = function () { K.back(); };
  A['back-trash'] = function () { K.back(); };
  /* the restore puts back exactly what was deleted: an account with its movements, a movement
     in its own book, or a closed folder with the movements it was holding */
  A['trash-restore'] = function (el) {
    var id = el.getAttribute('data-id');
    var list = S.data.trash || [];
    var i = -1;
    for (var k = 0; k < list.length; k++) { if (list[k].id === id) { i = k; break; } }
    if (i < 0) { return; }
    var t = list[i];
    if (t.kind === 'party') {
      var p = t.item || {};
      if (K.party(p.id)) { K.toast(K.t('trashBad'), true); return; }
      S.data.parties.push(p);
      (t.entries || []).forEach(function (e) { S.data.entries.push(e); });
    } else if (t.kind === 'folder') {
      S.data.closings.push(t.item);
      (t.cash || []).forEach(function (c) { S.data.cash.push(c); });
    } else if (t.kind === 'cash') {
      S.data.cash.push(t.item);
    } else {
      S.data.entries.push(t.item);
    }
    list.splice(i, 1);
    K.persist(); K.render();
    K.toast(K.t('trashDone'));
  };

  A['archive-selected-entries'] = function () {
    var n = 0;
    Object.keys(S.picked).forEach(function (id) {
      var e = K.entry(id);
      if (e) { e.archived = true; n++; }
    });
    if (!n) { K.toast(K.t('nothingSelected'), true); return; }
    S.select = false; S.picked = {};
    K.persist(); K.render();
    K.toast(K.t('archivedDone') + ' (' + n + ')');
  };
  A['archive-selected-cash'] = function () {
    var n = 0;
    Object.keys(S.picked).forEach(function (id) {
      var c = K.cashItem(id);
      if (c) { c.archived = true; n++; }
    });
    if (!n) { K.toast(K.t('nothingSelected'), true); return; }
    S.select = false; S.picked = {};
    K.persist(); K.render();
    K.toast(K.t('archivedDone') + ' (' + n + ')');
  };
  A['archive-entry'] = function (el) {
    var e = K.entry(el.getAttribute('data-id'));
    if (!e) { return; }
    e.archived = true;
    var pid = e.pid;
    K.persist(); K.closeSheet();
    K.go('party', { partyId: pid });
    K.toast(K.t('archivedDone'));
  };
  A['unarchive-entry'] = function (el) {
    var e = K.entry(el.getAttribute('data-id'));
    if (!e) { return; }
    delete e.archived;
    var pid = e.pid;
    K.persist(); K.closeSheet();
    K.go('party', { partyId: pid });
    K.toast(K.t('unarchivedDone'));
  };

  /* ---------- close transactions (cash book) ---------- */
  A['close-txs'] = function () {
    var open = S.data.cash.filter(function (c) { return !K.isArchived(c) && !c.closingId; });
    if (!open.length) { K.toast(K.t('closeTxsEmpty'), true); return; }
    var byCur = {}, from = null, to = null;
    open.forEach(function (c) {
      var cur = c.cur || 'EGP';
      byCur[cur] = byCur[cur] || { in: 0, out: 0 };
      var amt = Number(c.amount) || 0;
      if (c.type === 'expense') { byCur[cur].out += amt; } else { byCur[cur].in += amt; }
      if (!from || c.date < from) { from = c.date; }
      if (!to || c.date > to) { to = c.date; }
    });
    pendingClose = { ids: open.map(function (c) { return c.id; }), from: from, to: to, byCur: byCur, count: open.length };
    var lines = Object.keys(byCur).map(function (cur) {
      return '<div class="kv"><span class="k">' + K.esc(K.curName(cur)) + '</span>' +
        '<span class="v"><span class="green">' + K.money(byCur[cur].in, cur) + '</span> · ' +
        '<span class="red">' + K.money(byCur[cur].out, cur) + '</span></span></div>';
    }).join('');
    K.sheet('<h2>' + K.t('closeConfirm') + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px">' + K.t('closeTxsDesc') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('closingCount') + '</span><span class="v">' + open.length + '</span></div>' +
      '<div class="kv"><span class="k">' + K.t('closingFrom') + '</span><span class="v">' + K.fmtDate(from) + '</span></div>' +
      '<div class="kv"><span class="k">' + K.t('closingTo') + '</span><span class="v">' + K.fmtDate(to) + '</span></div>' +
      lines +
      '<div style="height:12px"></div>' +
      '<button class="btn primary" data-act="confirm-close">' + K.t('closeTxs') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-close'] = function () {
    if (!pendingClose) { return; }
    var id = K.uid();
    var main = Object.keys(pendingClose.byCur)[0] || (S.data.settings.cur || 'EGP');
    S.data.closings = S.data.closings || [];
    S.data.closings.push({
      id: id, from: pendingClose.from, to: pendingClose.to, closedAt: Date.now(),
      count: pendingClose.count, cur: main,
      in: pendingClose.byCur[main].in, out: pendingClose.byCur[main].out,
      byCur: pendingClose.byCur
    });
    pendingClose.ids.forEach(function (cid) {
      var c = K.cashItem(cid);
      if (c) { c.closingId = id; }
    });
    pendingClose = null;
    K.persist(); K.closeSheet(); K.render();
    K.toast(K.t('closeDone'));
  };
  A['open-closing'] = function (el) {
    S.closingId = el.getAttribute('data-id');
    S.archKind = 'cash';
    K.go('closing');
  };

  /* ---------- archive navigation ---------- */
  A['open-archive'] = function (el) {
    S.archKind = el.getAttribute('data-kind') || 'debts';
    K.go('archive');
  };
  A['archive-tab'] = function (el) {
    var v = el.getAttribute('data-v') || 'debts';
    if (v === S.archKind) { return; }
    /* 2.32: the underline slides to the tab first, then the page comes in with a short slide */
    var order = ['debts', 'cash'];
    S.slide = order.indexOf(v) > order.indexOf(S.archKind) ? 'fromright' : 'fromleft';
    var t = el.parentElement, ind = t && t.querySelector ? t.querySelector('.tabind') : null;
    if (ind) {
      var r = el.getBoundingClientRect(), tr = t.getBoundingClientRect();
      ind.style.width = r.width + 'px';
      ind.style.left = (r.left - tr.left) + 'px';
    }
    /* 2.73: the archive's two lists keep their own memory too */
    K.uiSync();
    S.archKind = v;
    K.uiApply();
    if (S._archBusy) { return; }
    S._archBusy = true;
    setTimeout(function () { S._archBusy = false; K.render(); K.uiRestoreScroll(); }, ind ? 180 : 0);
  };
  A['open-party-detail'] = function (el) {
    /* 2.72: the account's own search, sort, date filter and place come back with it - the
       2.49 rule that wiped them on every open is gone */
    /* 2.73: but the statement still starts from its first 50 rows every time it is opened -
       the search and the month are the element's, the page window is not */
    S.pqLimit = K.STEP;
    K.uiSync();
    K.closeSheet();
    S.select = false; S.picked = {};
    /* 2.69: recorded before the screen changes, so back knows which page to return to */
    S.partyFrom = S.view;
    K.go('party', { partyId: el.getAttribute('data-id') });
  };
  A['open-entry-detail'] = function (el) {
    var e = K.entry(el.getAttribute('data-id'));
    if (!e) { return; }
    K.closeSheet();
    /* 2.69: the preview is opened from the account, the summary and the archive - the one
       that opened it is the one back returns to */
    S.entryFrom = S.view;
    S.entryPid = e.pid;
    K.go('entry', { partyId: e.pid, entryId: e.id });
  };
  /* the lock keypad had no handler at all: its buttons were dead */
  A['bio-unlock'] = function () { K.bioUnlock(); };
  A['bio-toggle'] = function () {
    /* 2.42: a phone that cannot do it keeps the row on screen but the switch does not move */
    if (!K.bioAvailable()) { K.toast(K.bioReason(K.bioStatus()), true); return; }
    S.data.settings.bio = !S.data.settings.bio;
    K.persist();
    K.render();
  };
  A['idle-cycle'] = function () {
    var now = Number(S.data.settings.idleMin) || 0;
    S.data.settings.idleMin = now === 2 ? 5 : (now === 5 ? 0 : 2);
    K.persist();
    K.idleReset();
    K.render();
  };
  A['pin-key'] = function (el) { K.pinKey(el.getAttribute('data-k')); };
  A['call'] = function (el) {
    var phone = el.getAttribute('data-phone') || '';
    if (!phone) { K.toast(K.t('noResults'), true); return; }
    if (K.N && K.N.dial) { K.N.dial(phone); }
  };

  /* ---------- store name ---------- */
  A['edit-store'] = function () {
    K.sheet('<h2>' + K.t('storeName') + '</h2>' +
      '<form data-act="save-store">' +
      '<div class="field"><label>' + K.t('storeName') + '</label>' +
      '<input id="f-store" type="text" value="' + K.esc(K.storeName()) + '" placeholder="' + K.esc(K.t('storeDefault')) + '"></div>' +
      '<button class="btn primary" type="submit">' + K.t('save') + '</button>' +
      '<button class="btn ghost" type="button" data-act="sheet-bg">' + K.t('cancel') + '</button></form>');
  };
  A['save-store'] = function () {
    S.data.settings.store = String(val('f-store') || '').trim();
    saveAndRender(K.t('saved'));
  };

  /* ---------- party form ---------- */
  /* 2.62: the + asks first - a new account, or an account read out of a PDF. Importing onto an
     account that already exists keeps its own sheet, untouched. */
  A['open-party'] = function (el) {
    var id = el.getAttribute('data-id');
    var kind0 = el.getAttribute('data-kind') || S.tab;
    if (!id) {
      K.sheet('<h2>' + K.t('addTitle') + '</h2>' +
        '<div class="formbody">' +
        '<button class="btn primary addchoice" data-act="open-party-new" data-kind="' + kind0 + '">' +
          K.ic('plus', 19) + ' ' + K.t('importNewAccount') + '</button>' +
        '<button class="btn ghost addchoice" data-act="import-open" data-kind="account">' +
          K.ic('doc', 19) + ' ' + K.t('importTitle') + '</button>' +
        '</div>');
      return;
    }
    openPartyForm(el);
  };
  A['open-party-new'] = function (el) {
    var k = el.getAttribute('data-kind');
    openPartyForm({ getAttribute: function (n) { return n === 'data-kind' ? k : null; } });
  };
  function openPartyForm(el) {
    var id = el.getAttribute('data-id');
    var p = id ? K.party(id) : null;
    var kind = p ? p.kind : (el.getAttribute('data-kind') || S.tab);
    var html = '<h2>' + (p ? K.t('editCustomer') : K.t(kind === 'customer' ? 'newCustomer' : 'newSupplier')) + '</h2>' +
      '<form data-act="save-party" class="partyform" data-kind="' + kind + '"' + (p ? ' data-id="' + K.esc(p.id) + '"' : '') + '>' +
      '<div class="formbody">' +
      '<div class="field"><label>' + K.t('name') + '</label>' +
      '<input id="f-name" type="text" value="' + K.esc(p ? p.name : '') + '" placeholder="' + K.esc(K.t('name_ph')) + '" required></div>' +
      '<div class="field"><label>' + K.t('phone') + '</label>' +
      '<input id="f-phone" type="tel" inputmode="tel" value="' + K.esc(p ? (p.phone || '') : '') + '" placeholder="' + K.esc(K.t('phone_ph')) + '"></div>' +
      ccyField(p ? (p.cur || 'EGP') : S.data.settings.cur) +
      (p ? '' :
        '<div class="field"><label>' + K.t('opening') + '</label>' +
        '<input id="f-amount" type="text" inputmode="none" dir="ltr" autocomplete="off" placeholder="' +
        K.amtPh(p ? (p.cur || 'EGP') : S.data.settings.cur) + '" readonly></div>') +
      /* 2.41: the hint stays glued to the opening amount, not to the date box under it */
      (p ? '' : '<div class="hint span2" style="margin:-8px 0 10px">' + K.t('openingHint') + '</div>') +
      '<div class="field"><label>' + K.t('note') + '</label>' +
      '<textarea id="f-note" placeholder="' + K.esc(K.t('note_ph')) + '">' + K.esc(p ? (p.note || '') : '') + '</textarea></div>' +
      (p ? '' :
        '<div class="field span2"><label>' + K.t('date') + '</label>' +
        K.dateBox('f-date', K.today(), 'date-pick') + '</div>') +
      /* 2.52: the three buttons of an edit are one row - save on the right, delete in the middle,
         cancel on the left - and the row rides on top of the keyboard when it is open */
      '</div>' + (p ? '<div class="editfoot">' +
        '<button class="btn primary" type="submit">' + K.t('save') + '</button>' +
        '<button class="btn danger" type="button" data-act="del-party" data-id="' + K.esc(p.id) + '">' +
        K.ic('trash', 16) + K.t('deleteAccount') + '</button>' +
        '<button class="btn ghost footcancel" type="button" data-act="sheet-bg">' + K.t('cancel') + '</button>' +
        '</div>' : '') +
      (p ? '' : K.padHtml(true) + K.footHtml()) +
      '</form>';
    K.sheet(html);
    /* 2.52: a new account opens on its name with the keyboard up - the opening amount is
       written on the keypad afterwards, and tapping it takes the keyboard down */
    K.focusName();
  };

  var pendingParty = null;
  function savePartyNow(o) {
    if (o.id) {
      var p0 = K.party(o.id);
      if (p0) {
        var cur0 = o.cur;
        if (p0.cur !== cur0 && K.entriesOf(p0.id).length) {
          cur0 = p0.cur;
          K.toast(K.t('currencyLocked'), true);
        }
        p0.name = o.name; p0.phone = o.phone; p0.cur = cur0; p0.note = o.note;
      }
      saveAndRender(K.t('saved'));
      return;
    }
    var np = { id: K.uid(), kind: o.kind, name: o.name, phone: o.phone, note: o.note, cur: o.cur, created: K.today(), ts: Date.now() };
    S.data.parties.push(np);
    var amt = K.amountOf(o.amount);
    if (amt > 0) {
      S.data.entries.push({
        id: K.uid(), pid: np.id, type: 'debt', amount: amt,
        date: o.date || K.today(), note: K.t('opening'), ts: Date.now()
      });
    }
    S.partyId = np.id;
    K.persist(); K.closeSheet();
    K.go('party', { partyId: np.id });
    K.toast(K.t('saved'));
  }
  A['save-party-dup'] = function () {
    var o = pendingParty;
    pendingParty = null;
    K.closeSheet();
    if (o) { savePartyNow(o); }
  };
  A['save-party'] = function (form) {
    var name = String(val('f-name') || '').trim();
    if (!name) { K.toast(K.t('required'), true); return; }
    /* 2.43: the date box only exists on the new-account form. Editing an account read an
       input that is not in that form, got an empty string, and refused the save with
       «badDate» - so no account could ever be edited. */
    var dateEl = document.getElementById('f-date');
    if (dateEl && !K.parseDMY(dateEl.value)) { K.toast(K.t('badDate'), true); return; }
    var id = form.getAttribute('data-id');
    var kind = form.getAttribute('data-kind');
    var phone = String(val('f-phone') || '').trim();
    var cur = formCurrency();
    var note = String(val('f-note') || '').trim();
    /* a second account with the same name in the same list is easy to mix up later */
    var dup = S.data.parties.some(function (p) {
      return p.id !== id && !p.archived && p.kind === kind && K.norm(p.name) === K.norm(name);
    });
    if (dup) {
      pendingParty = { id: id, kind: kind, name: name, phone: phone, cur: cur, note: note,
        amount: val('f-amount'), date: K.parseDMY(val('f-date')) };
      K.sheet('<h2>' + K.t('duplicateName') + '</h2>' +
        '<p class="muted" style="font-size:var(--fs-2);margin:0 0 12px;line-height:1.6">' + K.t('duplicateText') + '</p>' +
        '<button class="btn primary" data-act="save-party-dup">' + K.t('continueAnyway') + '</button>' +
        '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
      return;
    }
    savePartyNow({ id: id, kind: kind, name: name, phone: phone, cur: cur, note: note,
      amount: val('f-amount'), date: K.parseDMY(val('f-date')) });
  };
  A['del-party'] = function (el) {
    var id = el.getAttribute('data-id');
    var p = K.party(id);
    if (!p) { return; }
    var n = K.entriesOf(id).length;
    K.sheet('<h2>' + K.t('deleteAccount') + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px">' + K.esc(p.name) + ' — ' + K.t('deleteAccountDesc') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('operations') + '</span><span class="v">' + n + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="del-party-yes" data-id="' + K.esc(id) + '">' + K.t('delete') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['del-party-yes'] = function (el) {
    var id = el.getAttribute('data-id');
    S.data.parties = S.data.parties.filter(function (p) { return p.id !== id; });
    S.data.entries = S.data.entries.filter(function (e) { return e.pid !== id; });
    K.persist(); K.closeSheet();
    K.go('debts');
    K.toast(K.t('deleted'));
  };

  /* ---------- entry form ---------- */
  function entrySheet(pid, type, e) {
    var p = K.party(pid);
    if (!p) { return; }
    var cur = p.cur || 'EGP';
    var isPay = type === 'payment';
    var title = e ? K.t('editEntry') : (isPay ? K.t('giveAmount') : K.t('takeAmount'));
    var html = '<h2>' + title + '</h2>' +
      '<form data-act="save-entry" data-pid="' + K.esc(pid) + '" data-type="' + type + '"' +
      (e ? ' data-id="' + K.esc(e.id) + '"' : '') + '>' +
      '<div class="formbody">' +
      '<div class="field"><label>' + K.esc(K.amtLabel(cur)) + '</label>' +
      '<input id="f-amount" type="text" inputmode="none" dir="ltr" autocomplete="off" value="' + (e ? e.amount : '') +
      '" placeholder="' + K.amtPh(cur) + '" readonly></div>' +
      '<div class="field"><label>' + K.t('note') + '</label>' +
      '<input id="f-note" type="text" value="' + K.esc(e ? (e.note || '') : '') + '" placeholder="' + K.esc(K.t('note_ph')) + '"></div>' +
      '<div class="field"><label>' + K.t('date') + '</label>' +
      K.dateBox('f-date', e ? e.date : K.today(), 'date-pick') + '</div>' +
      (e ? '<div class="btn-row">' +
        '<button class="btn" type="button" data-act="' + (K.isArchived(e) ? 'unarchive-entry' : 'archive-entry') +
        '" data-id="' + K.esc(e.id) + '">' + K.ic('archive', 16) + K.t(K.isArchived(e) ? 'unarchive' : 'archiveOne') + '</button>' +
        '<button class="btn danger" type="button" data-act="del-entry" data-id="' + K.esc(e.id) + '">' + K.t('delete') + '</button>' +
        '</div>' : '') +
      '</div>' + K.padHtml(true) + K.footHtml() +
      '</form>';
    K.sheet(html);
    K.focusAmount();
  }

  A['pad'] = function (el) {
    K.padKey(el.getAttribute('data-k'));
  };

  A['open-entry-new'] = function (el) {
    entrySheet(el.getAttribute('data-pid'), el.getAttribute('data-type') || 'debt', null);
  };
  A['open-entry'] = function (el) {
    var id = el.getAttribute('data-id');
    var e = K.entry(id);
    if (!e) { return; }
    entrySheet(e.pid, e.type, e);
  };
  A['save-entry'] = function (form) {
    var pid = form.getAttribute('data-pid');
    var id = form.getAttribute('data-id');
    var amt = K.amountOf(val('f-amount'));
    if (!(amt > 0)) { K.toast(K.t('requiredAmount'), true); return; }
    var date = K.parseDMY(val('f-date'));
    if (!date) { K.toast(K.t('badDate'), true); return; }
    var note = String(val('f-note') || '').trim();
    if (id) {
      var e = K.entry(id);
      if (e) { e.amount = amt; e.date = date; e.note = note; }
    } else {
      S.data.entries.push({
        id: K.uid(), pid: pid, type: form.getAttribute('data-type') || 'debt',
        amount: amt, date: date, note: note, ts: Date.now()
      });
    }
    K.persist();
    /* editing from the entry screen goes back to the party screen: it replaces the entry
       screen in the history instead of stacking on top of it */
    if (S.view === 'entry') { K.backToParty(pid); }
    else { K.closeSheet(); K.render(); }
    K.toast(K.t('saved'));
  };
  A['del-entry'] = function (el) {
    var id = el.getAttribute('data-id');
    var e = K.entry(id);
    if (!e) { return; }
    K.sheet('<h2>' + K.t('confirmDelete') + '</h2>' +
      '<p class="muted">' + K.t('confirmDeleteText') + '</p>' +
      '<button class="btn danger" data-act="del-entry-yes" data-id="' + K.esc(id) + '">' + K.t('delete') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['del-entry-yes'] = function (el) {
    var id = el.getAttribute('data-id');
    var e = K.entry(id);
    var pid = e ? e.pid : null;
    S.data.entries = S.data.entries.filter(function (x) { return x.id !== id; });
    K.persist();
    if (S.view === 'entry' && pid) { K.backToParty(pid); }
    else {
      K.closeSheet();
      if (pid) { K.go('party', { partyId: pid }); } else { K.render(); }
    }
    K.toast(K.t('deleted'));
  };

  /* ---------- cash form ---------- */
  function cashSheet(type, c) {
    var exp = type === 'expense';
    var html = '<h2>' + (c ? K.t('editEntry') : K.t(exp ? 'newExpense' : 'newIncome')) + '</h2>' +
      '<form data-act="save-cash" data-type="' + type + '"' + (c ? ' data-id="' + K.esc(c.id) + '"' : '') + '>' +
      '<div class="formbody">' +
      /* 2.19: a new movement opens on the currency of the tab strip, not the default */
      ccyField(c ? (c.cur || 'EGP') : K.ccyActive('cash'), 'cash') +
      '<div class="field"><label>' + K.t('amount') + '</label>' +
      '<input id="f-amount" type="text" inputmode="none" dir="ltr" autocomplete="off" value="' + (c ? c.amount : '') +
      '" placeholder="' + K.amtPh(c ? (c.cur || 'EGP') : K.ccyActive('cash')) + '" readonly></div>' +
      '<div class="field"><label>' + K.t('note') + '</label>' +
      '<input id="f-note" type="text" value="' + K.esc(c ? (c.note || '') : '') + '" placeholder="' + K.esc(K.t('note_ph')) + '"></div>' +
      '<div class="field"><label>' + K.t('date') + '</label>' +
      K.dateBox('f-date', c ? c.date : K.today(), 'date-pick') + '</div>' +
      (c ? '<div class="btn-row">' +
        '<button class="btn" type="button" data-act="' + (K.isArchived(c) ? 'unarchive-cash' : 'archive-cash') +
        '" data-id="' + K.esc(c.id) + '">' + K.ic('archive', 16) + K.t(K.isArchived(c) ? 'unarchive' : 'archiveOne') + '</button>' +
        '<button class="btn danger" type="button" data-act="del-cash" data-id="' + K.esc(c.id) + '">' + K.t('delete') + '</button>' +
        '</div>' : '') +
      '</div>' + K.padHtml(true) + K.footHtml() +
      '</form>';
    K.sheet(html);
    K.focusAmount();
  }
  A['open-cash-new'] = function (el) {
    cashSheet(el.getAttribute('data-type') || 'sale', null);
  };
  A['open-cash'] = function (el) {
    var c = K.cashItem(el.getAttribute('data-id'));
    if (!c) { return; }
    cashSheet(c.type, c);
  };
  A['save-cash'] = function (form) {
    var id = form.getAttribute('data-id');
    var amt = K.amountOf(val('f-amount'));
    if (!(amt > 0)) { K.toast(K.t('requiredAmount'), true); return; }
    var date = K.parseDMY(val('f-date'));
    if (!date) { K.toast(K.t('badDate'), true); return; }
    var cur = formCurrency();
    var note = String(val('f-note') || '').trim();
    if (id) {
      var c = K.cashItem(id);
      if (c) { c.amount = amt; c.date = date; c.cur = cur; c.note = note; }
    } else {
      S.data.cash.push({
        id: K.uid(), type: form.getAttribute('data-type') || 'sale',
        amount: amt, date: date, cur: cur, note: note, ts: Date.now()
      });
    }
    saveAndRender(K.t('saved'));
  };
  A['archive-cash'] = function (el) {
    var c = K.cashItem(el.getAttribute('data-id'));
    if (!c) { return; }
    c.archived = true;
    K.persist(); K.closeSheet(); K.render();
    K.toast(K.t('archivedDone'));
  };
  A['unarchive-cash'] = function (el) {
    var c = K.cashItem(el.getAttribute('data-id'));
    if (!c) { return; }
    delete c.archived;
    K.persist(); K.closeSheet(); K.render();
    K.toast(K.t('unarchivedDone'));
  };
  A['del-cash'] = function (el) {
    var id = el.getAttribute('data-id');
    var c = K.cashItem(id);
    if (!c) { return; }
    var cur = c.cur || 'EGP';
    confirmSheet(K.t('cashDeleteTitle'),
      K.t('confirmDeleteText') + ' · ' + K.money(c.amount, cur),
      K.t('delete'), function () {
        S.data.cash = S.data.cash.filter(function (x) { return x.id !== id; });
        K.persist(); K.render();
        K.toast(K.t('deleted'));
      });
  };

  /* ---------- settings ---------- */
  /* 2.70: a settings row shows the value; the choice itself lives in a sheet, the shape the time
     format and the totals filter already used. One helper builds every row of those sheets. */
  function pickRow(act, v, title, hint, on, icon) {
    return '<div class="setrow" data-act="' + act + '" data-v="' + v + '">' +
      '<span class="ic">' + K.ic(icon || 'check', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.esc(title) + '</div>' +
      (hint ? '<div class="d">' + K.esc(hint) + '</div>' : '') + '</div>' +
      (on ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
  }
  function pickSheet(title, rows) {
    K.sheet('<h2>' + K.esc(title) + '</h2>' + rows.join('') +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  }
  A['open-theme'] = function () {
    var now = S.data.settings.theme || 'auto';
    pickSheet(K.t('theme'), ['auto', 'light', 'dark'].map(function (v) {
      return pickRow('set-theme', v, K.t('theme' + v.charAt(0).toUpperCase() + v.slice(1)), '', now === v, 'eye');
    }));
  };
  A['open-lang'] = function () {
    pickSheet(K.t('language'), [
      pickRow('set-lang', 'ar', K.t('arabic'), '', S.lang === 'ar', 'file'),
      pickRow('set-lang', 'en', K.t('english'), '', S.lang === 'en', 'file')
    ]);
  };
  A['open-cur'] = function () {
    var now = S.data.settings.cur || 'EGP';
    pickSheet(K.t('defCurrency'), K.CUR.map(function (c) {
      return pickRow('set-cur', c.code, S.lang === 'ar' ? c.ar : c.en, '', now === c.code, 'bank');
    }));
  };
  A['open-idle'] = function () {
    var now = Number(S.data.settings.idleMin) || 0;
    pickSheet(K.t('idleLock'), [
      pickRow('set-idle', '2', K.minsText(2), '', now === 2, 'clock'),
      pickRow('set-idle', '5', K.minsText(5), '', now === 5, 'clock'),
      pickRow('set-idle', '0', K.t('idleOff'), '', now === 0, 'clock')
    ]);
  };
  A['set-idle'] = function (el) {
    S.data.settings.idleMin = Number(el.getAttribute('data-v')) || 0;
    K.persist();
    K.idleReset();
    K.closeSheet();
    K.render();
  };
  /* 2.70: the totals filter is a switch on the page - on means the balances card follows the
     search, off means it stays on everything */
  A['sum-switch'] = function () {
    S.data.settings.sumCard = K.sumCardFollows() ? 'list' : 'card';
    K.persist();
    K.render();
  };

  A['set-lang'] = function (el) {
    S.lang = el.getAttribute('data-v');
    S.data.settings.lang = S.lang;
    K.persist(); K.closeSheet(); K.render();
  };
  A['set-theme'] = function (el) {
    var v = el.getAttribute('data-v') || 'auto';
    S.data.settings.theme = v;
    K.persist(); K.closeSheet(); K.render();
  };
  A['set-cur'] = function (el) {
    S.data.settings.cur = el.getAttribute('data-v');
    S.ccy = S.data.settings.cur;
    K.persist(); K.closeSheet(); K.render();
  };

  A['pin-set'] = function () {
    K.sheet('<h2>' + K.t('setPin') + '</h2>' +
      '<form data-act="save-pin">' +
      '<div class="field"><label>' + K.t('pinNew') + '</label>' +
      '<input id="f-pin1" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off"></div>' +
      '<div class="field"><label>' + K.t('pinConfirm') + '</label>' +
      '<input id="f-pin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off"></div>' +
      '<div class="hint" style="margin-bottom:10px">' + K.t('pinLen') + '</div>' +
      '<button class="btn primary" type="submit">' + K.t('save') + '</button>' +
      '<button class="btn ghost" type="button" data-act="sheet-bg">' + K.t('cancel') + '</button></form>');
  };
  A['save-pin'] = function () {
    var p1 = String(val('f-pin1') || ''), p2 = String(val('f-pin2') || '');
    if (!/^\d{4,8}$/.test(p1)) { K.toast(K.t('pinLen'), true); return; }
    if (p1 !== p2) { K.toast(K.t('pinMismatch'), true); return; }
    if (!K.N) { K.toast('no native', true); return; }
    K.N.setPin(p1);
    S.data.settings.pinLen = p1.length;
    K.persist();
    K.closeSheet(); K.render();
    K.toast(K.t('pinSaved'));
  };
  A['pin-remove'] = function () {
    K.sheet('<h2>' + K.t('removePin') + '</h2>' +
      '<form data-act="do-remove-pin">' +
      '<div class="field"><label>' + K.t('enterPin') + '</label>' +
      '<input id="f-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off"></div>' +
      '<button class="btn danger" type="submit">' + K.t('removePin') + '</button>' +
      '<button class="btn ghost" type="button" data-act="sheet-bg">' + K.t('cancel') + '</button></form>');
  };
  A['do-remove-pin'] = function () {
    var pin = String(val('f-pin') || '');
    if (!K.N) { return; }
    if (K.N.clearPin(pin) === 'ok') {
      delete S.data.settings.pinLen;
      K.persist();
      K.closeSheet(); K.render();
      K.toast(K.t('pinRemoved'));
    } else {
      K.toast(K.t('pinWrong'), true);
    }
  };

  /* ---------- backup / restore ---------- */
  K.envelope = function () {
    return JSON.stringify({ app: 'hesabat-personal', v: 3, exported: new Date().toISOString(), data: S.data });
  };
  A['backup'] = function () {
    if (!K.N) { K.toast('no native', true); return; }
    /* 2.19: the hour in the name, so two backups on the same day never collide */
    var res = K.N.backup(K.envelope(), K.fileName('', '.json', true));
    if (res !== 'started') { K.logErr('backup', res); K.toast(K.t('exportFailed'), true); }
  };
  /* 2.41: pick the file first, look at what is inside it, and only then replace */
  A['restore'] = function () {
    if (!K.N) { return; }
    var res = K.N.restore();
    if (res !== 'started') { K.logErr('restore', res); K.toast(K.t('restoreFailed'), true); }
  };
  var pendingRestore = null;
  function restorePreview(data, parsed) {
    var c = counts(data);
    if (!c.p && !c.e) {
      K.sheet('<h2>' + K.t('prevTitle') + '</h2><p class="muted">' + K.t('prevEmpty') + '</p>' +
        '<button class="btn ghost" data-act="sheet-bg">' + K.t('prevCancel') + '</button>');
      return;
    }
    pendingRestore = data;
    var built = (parsed && (parsed.exported || parsed.builtAt)) || '';
    var when = '';
    if (built) {
      var d = new Date(built);
      if (!isNaN(d.getTime())) {
        var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
        when = K.fmtDate(d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())) +
          ' · ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
      }
    }
    K.sheet('<h2>' + K.t('prevTitle') + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 10px">' + K.t('prevHint') + '</p>' +
      '<div class="card prevcard">' +
      '<div class="prevrow"><span class="k">' + K.t('prevAccounts') + '</span><span class="v">' + K.int(c.p) + '</span></div>' +
      '<div class="prevrow"><span class="k">' + K.t('prevEntries') + '</span><span class="v">' + K.int(c.e) + '</span></div>' +
      '<div class="prevrow"><span class="k">' + K.t('prevCash') + '</span><span class="v">' + K.int(c.c) + '</span></div>' +
      (when ? '<div class="prevrow"><span class="k">' + K.t('prevBuilt') + '</span><span class="v">' + K.esc(when) + '</span></div>' : '') +
      '</div>' +
      '<p class="muted" style="font-size:var(--fs-1);margin:0 0 12px">' + K.t('prevSafety') + '</p>' +
      '<button class="btn primary" data-act="restore-apply">' + K.t('prevApply') + '</button>' +
      '<button class="btn ghost" data-act="restore-cancel">' + K.t('prevCancel') + '</button>');
  }
  A['restore-cancel'] = function () { pendingRestore = null; K.closeSheet(); };
  A['restore-apply'] = function () {
    var data = pendingRestore;
    pendingRestore = null;
    if (!data) { K.closeSheet(); return; }
    var safety = 'no';
    try { if (K.N && K.N.saveData) { safety = K.N.saveData(JSON.stringify(S.data)); } } catch (e) { safety = 'err'; }
    K.closeSheet();
    var wasSame = sameData(data, S.data);
    var back = K.normalize(data);
    S.data = back;
    S.lang = S.data.settings.lang || 'ar';
    K.persist();
    var onDisk = null;
    try { onDisk = K.N && K.N.loadData ? K.N.loadData() : null; } catch (e5) { onDisk = null; }
    var wrote = !onDisk || sameData(JSON.parse(onDisk), back);
    K.render();
    if (!wrote) { K.toast(K.t('restoreFailed') + ' (write)', true); return; }
    if (safety !== 'ok' && safety !== 'no') { K.logErr('restore', 'safety:' + safety); }
    restoreReport(back, wasSame);
  };
  /* 2.13: what a restore actually brings back, said plainly */
  function counts(d) {
    d = d || {};
    return {
      p: (d.parties || []).length,
      e: (d.entries || []).length,
      c: (d.cash || []).length
    };
  }
  function sameData(a, b) {
    try { return JSON.stringify(K.normalize(a)) === JSON.stringify(K.normalize(b)); } catch (e) { return false; }
  }
  function snapDate(name, ts) {
    var m = /hesabat-snap-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/.exec(name || '');
    if (m) { return K.fmtDate(m[1] + '-' + m[2] + '-' + m[3]) + ' · ' + m[4] + ':' + m[5] + ':' + m[6]; }
    if (ts) {
      var d = new Date(Number(ts));
      var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      return K.fmtDate(d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())) +
        ' · ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
    }
    return K.t('prevLabel');
  }
  function restoreReport(data, wasSame) {
    if (wasSame) { K.toast(K.t('restoreSame')); return; }
    var c = counts(data);
    K.toast(K.t('restoreDoneN', { p: c.p, e: c.e }));
  }

  /* the text of one snapshot, parsed, or null */
  function snapData(name) {
    var raw = '';
    try { raw = K.N.readSnap(name); } catch (e) { raw = ''; }
    var parsed = null;
    try { parsed = JSON.parse(raw); } catch (e2) { parsed = null; }
    var data = (parsed && parsed.data) ? parsed.data : parsed;
    if (!data || !data.parties) { return null; }
    return data;
  }

  /* 2.15: pick the snapshot, do not assume the newest one */
  A['restore-prev'] = function () {
    if (!K.N || !K.N.snaps) { return; }
    var list = [];
    try { list = JSON.parse(K.N.snaps() || '[]'); } catch (e) { list = []; }
    if (!list.length) { K.toast(K.t('noPrev'), true); return; }
    var rows = [];
    list.forEach(function (s) {
      var data = snapData(s.n);
      if (!data) { return; }
      rows.push({ n: s.n, t: s.t, when: snapDate(s.n, s.t), c: counts(data) });
    });
    if (!rows.length) { K.toast(K.t('restoreFailed'), true); return; }
    K.sheet(
      '<h2>' + K.esc(K.t('snapPickTitle')) + '</h2>' +
      '<p class="muted" style="font-size:var(--fs-1);margin:0 0 10px;line-height:1.6">' +
      K.esc(K.t('snapPickHint')) + '</p>' +
      '<div class="list">' + rows.map(function (r) {
        return '<div class="row" data-act="pick-snap" data-n="' + K.esc(r.n) + '">' +
          '<div class="main"><div class="nm">' + K.esc(r.when) + '</div>' +
          '<div class="mt">' + K.esc(K.t('accountsN')) + ': ' + r.c.p + ' · ' +
          K.esc(K.t('entriesN')) + ': ' + r.c.e + '</div></div>' +
          '<span class="v">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 16) + '</span></div>';
      }).join('') + '</div>' +
      '<button class="btn ghost" data-act="sheet-close">' + K.t('cancel') + '</button>');
  };

  A['pick-snap'] = function (el) {
    var name = el.getAttribute('data-n') || '';
    var data = snapData(name);
    if (!data) { K.toast(K.t('restoreFailed'), true); return; }
    var c = counts(data);
    var list = [];
    try { list = JSON.parse(K.N.snaps() || '[]'); } catch (e) { list = []; }
    var ts = 0;
    list.forEach(function (s) { if (s.n === name) { ts = s.t; } });
    confirmSheet(K.t('restorePrevTitle'),
      K.t('restorePrevText', { d: snapDate(name, ts), p: c.p, e: c.e }),
      K.t('snapRestore'), function () {
        var res = '';
        try { res = K.N.restoreSnap(name); } catch (e2) { res = 'err:' + (e2 && e2.message); }
        if (res !== 'ok') {
          K.logErr('restoreSnap', res);
          K.toast(K.t('restoreFailed'), true);
          return;
        }
        var wasSame = sameData(data, S.data);
        S.data = K.load();
        S.lang = S.data.settings.lang || 'ar';
        K.render();
        restoreReport(data, wasSame);
      });
  };

  K.onBridge = function (kind, payload) {
    if (kind === 'pdf' || kind === 'file') { S.exporting = false; }
    if (kind === 'backup') {
      /* 2.70: the settings page says when the last copy was taken, so the moment the phone says
         the file is saved is the moment that date is written down */
      if (payload === 'ok') {
        S.data.settings.lastBackup = Date.now();
        K.persist();
        K.toast(K.t('backupDone'));
        K.render();
      }
      else if (payload === 'cancel') { K.toast(K.t('backupCancel')); }
      else { K.logErr('backup', payload); K.toast(K.t('exportFailed'), true); }
    } else if (kind === 'restore') {
      if (payload !== 'ok') {
        if (payload === 'cancel') { K.toast(K.t('backupCancel')); return; }
        /* 2.13: the native reason is passed through, so a picker failure is not "invalid file" */
        K.logErr('restore', payload);
        K.toast(K.t('restoreFailed'), true);
        return;
      }
      var raw = '';
      try { raw = K.N.takeRestore(); } catch (e) { raw = ''; }
      var parsed = null;
      try { parsed = JSON.parse(raw); } catch (e2) { parsed = null; }
      var data = null;
      if (parsed && parsed.app === 'hesabat-personal' && parsed.data) { data = parsed.data; }
      else if (parsed && parsed.parties && parsed.entries) { data = parsed; }
      if (!data) { K.toast(K.t('restoreFailed'), true); return; }
      restorePreview(data, parsed);
    } else if (kind === 'pdf') {
      if (payload === 'ok') { K.toast(K.t('backupDone')); }
      else if (payload === 'cancel') { K.toast(K.t('backupCancel')); }
      else { K.logErr('pdf', payload); K.toast(K.t('exportFailed'), true); }
    } else if (kind === 'file') {
      if (payload === 'ok') { K.toast(K.t('backupDone')); }
      else if (payload === 'cancel') { K.toast(K.t('backupCancel')); }
      else { K.logErr('file', payload); K.toast(K.t('exportFailed'), true); }
    }
  };

  /* ---------------- 2.55: import an account out of a picture ----------------
     The button sits on the accounts pages and on the cash book. On the accounts pages it asks
     first whether the movements go onto a new account or onto one that already exists; the cash
     book has nowhere else to put them. The picture is read on the phone (no network, no cost) and
     the result is a review page: every field editable, every doubtful one marked. */
  var importTarget = null, importParsed = null;

  function importAsk(kind) {
    if (kind === 'cash') { importPick({ kind: 'cash', partyId: '' }); return; }
    var parties = (S.data.parties || []).filter(function (p2) { return !p2.archived && p2.kind === S.tab; });
    var html = '<h2>' + K.esc(K.t('importTitle')) + '</h2>' +
      '<div class="formbody"><button class="btn primary" type="button" data-act="import-new">' +
      K.esc(K.t('importNewAccount')) + '</button>' +
      (parties.length ? '<div class="impask"><div class="lbl">' + K.esc(K.t('importOnto')) + '</div>' +
        parties.map(function (p2) {
          return '<button class="btn ghost imponto" type="button" data-act="import-onto" data-id="' + K.esc(p2.id) + '">' +
            '<span class="nm">' + K.esc(p2.name) + '</span>' +
            '<span class="amt">' + K.esc(K.money(K.partyBalance(p2), p2.cur)) + '</span></button>';
        }).join('') + '</div>' : '') + '</div>';
    K.sheet(html);
  }

  A['import-open'] = function (el) {
    importAsk(el && el.getAttribute ? (el.getAttribute('data-kind') || 'account') : 'account');
  };
  A['import-new'] = function () { importPick({ kind: 'account', partyId: '' }); };
  A['import-onto'] = function (el) { importPick({ kind: 'account', partyId: el.getAttribute('data-id') }); };

  function importPick(target) {
    importTarget = target;
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf';
    input.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
    document.body.appendChild(input);
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (input.parentNode) { input.parentNode.removeChild(input); }
      if (!f) { return; }
      /* 2.59: a PDF is the only thing the import reads now - the picture path is gone */
      var isPdf = /pdf/i.test(f.type || '') || /\.pdf$/i.test(f.name || '');
      if (!isPdf) { importFailSheet(K.t('importPdfBad'), '', ''); return; }
      var fr = new FileReader();
      fr.onload = function () { importReadPdf(fr.result, target); };
      fr.readAsArrayBuffer(f);
      fr.onerror = function () { K.toast(K.t('importFail'), true); };
    });
    input.click();
  }

  /* 2.58: a PDF the other app exports carries real text, so the numbers are read as characters.
     pdf.js only lays the glyphs out; K.pdfReport turns them into rows. */
  function pdfLoad() {
    return new Promise(function (resolve, reject) {
      if (window.pdfjsLib) { resolve(window.pdfjsLib); return; }
      var sc = document.createElement('script');
      sc.src = 'pdf/pdf.min.js';
      sc.onload = function () {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf/pdf.worker.min.js';
          resolve(window.pdfjsLib);
        } catch (e) { reject({ step: 'pdf', message: String(e && e.message || e) }); }
      };
      sc.onerror = function () { reject({ step: 'pdf', message: 'pdf/pdf.min.js' }); };
      document.head.appendChild(sc);
    });
  }

  function pdfItems(buf) {
    return pdfLoad().then(function (lib) {
      return lib.getDocument({ data: new Uint8Array(buf) }).promise;
    }).then(function (doc) {
      var items = [], page = 1;
      function next() {
        if (page > doc.numPages) { return Promise.resolve(items); }
        var n = page++;
        return doc.getPage(n).then(function (pg) { return pg.getTextContent(); }).then(function (tc) {
          var base = (doc.numPages - n + 1) * 10000;
          (tc.items || []).forEach(function (it) {
            if (!it || typeof it.str !== 'string' || !it.str) { return; }
            items.push({ x: it.transform[4], y: base + it.transform[5], s: it.str, p: n });
          });
          return next();
        });
      }
      return next();
    });
  }

  /* one sheet for every "I could not read this", with the text that was read when there is any */
  function importFailSheet(title, detail, raw) {
    K.closeSheet();
    var body = '<h2>' + K.esc(title) + '</h2><div class="formbody"><p class="hint" id="imp-err">' +
      K.esc(detail || '') + '</p>';
    if (raw) {
      body += '<p class="hint">' + K.esc(K.t('importRaw')) + '</p>' +
        '<pre class="impraw" id="imp-raw">' + K.esc(String(raw).slice(0, 500)) + '</pre>';
    }
    body += '</div><div class="sheetfoot"><button class="btn primary" type="button" data-act="sheet-bg">' +
      K.esc(K.t('close')) + '</button></div>';
    K.sheet(body);
  }

  function importReadPdf(buf, target) {
    K.sheet('<h2>' + K.esc(K.t('importReading')) + '</h2>' +
      '<div class="formbody"><div class="impbar"><div class="fill" id="imp-fill"></div></div>' +
      '<p class="hint" id="imp-pct">0%</p></div>');
    var fill = document.getElementById('imp-fill'), pct = document.getElementById('imp-pct');
    if (fill) { fill.style.width = '35%'; }
    pdfItems(buf).then(function (items) {
      if (fill) { fill.style.width = '80%'; }
      var rep = K.pdfReport(items);
      var raw = K.pdfLines ? K.pdfLines(items).join('\n') : '';
      if (!rep.ok) {
        importFailSheet(K.t('importPdfBad'), rep.why === 'nocols'
          ? (rep.cols || []).join(' / ') : '', raw);
        return;
      }
      if (!rep.rows.length) {
        /* no table at all: either a scanned PDF (no text layer) or another layout */
        importFailSheet(raw.replace(/\s/g, '').length < 40 ? K.t('importPdfScan') : K.t('importPdfBad'), '', raw);
        return;
      }
      importParsed = rep;
      importParsed.currency = (K.S && K.S.data && K.S.data.settings ? K.S.data.settings.cur : 'EGP');
      importTarget = target;
      importReview(rep, target);
    }, function (e) {
      K.logErr('import', 'pdf: ' + (e && (e.message || e.step)));
      importFailSheet(K.t('importPdfBad'), (e && (e.step ? e.step + ': ' : '') + (e.message || '')), '');
    });
  }

  function importReview(parsed, target) {
    var isCash = target.kind === 'cash';
    function dirLabel(dir) {
      if (!dir) { return K.t('importPickDir'); }
      return isCash ? (dir === 'in' ? K.t('income') : K.t('expense'))
                    : (dir === 'in' ? K.t('took') : K.t('gave'));
    }
    var rows = parsed.rows.map(function (r, i) {
      var label = dirLabel(r.dir);
      /* 2.60: data-i is what the save reads to find this row's direction. Without it every row
         fell back to index 0 and the whole import was saved with the first row's type. */
      return '<div class="improw' + (r.low.length ? ' low' : '') + '" data-i="' + i + '">' +
        '<button class="btn impdir ' + (r.dir === 'in' ? 'in' : (r.dir === 'out' ? 'out' : 'unset')) +
        '" type="button" data-act="import-dir" data-i="' + i + '">' +
        K.esc(label) + '</button>' +
        '<input class="impnote" data-i="' + i + '" type="text" value="' + K.esc(r.note || '') + '" placeholder="' +
        K.esc(K.t('note_ph')) + '">' +
        '<div class="impdatebox">' + K.dateBox('imp-date-' + i, r.date, 'date-pick') + '</div>' +
        '<input class="impamt" data-i="' + i + '" type="text" inputmode="decimal" value="' +
        K.esc(r.amount == null ? '' : String(r.amount)) + '">' +
        (r.low.length ? '<span class="implow" aria-label="' + K.esc(K.t('importLow')) + '">' +
          K.ic('alert', 14) + '</span>' : '') +
        '</div>';
    }).join('');
    var anyDerived = parsed.rows.some(function (r) { return r.derived; });
    var sumBanner = '';
    if (parsed.kind === 'pdf' && parsed.sums) {
      sumBanner = '<div class="impbanner' + (parsed.verified ? ' ok' : '') + '">' + K.ic(parsed.verified ? 'check' : 'alert', 16) +
        '<span>' + K.esc(parsed.verified ? K.t('importSumOk') : K.t('importSumBad')) + ': ' +
        K.esc(K.pdfSumText(parsed)) +
        (parsed.broken > 0 ? ' · ' + K.esc(parsed.broken + ' ' + K.t('importChainNote')) : '') + '</span></div>';
    }
    var nameField = isCash ? '' :
      '<div class="field' + (parsed.nameLow || !parsed.name ? ' low' : '') + '">' +
      '<label>' + K.esc(K.t('importName')) + '</label>' +
      '<input id="imp-name" type="text" value="' + K.esc(parsed.party || '') + '" placeholder="' +
      K.esc(K.t('importNamePh')) + '"></div>';
    var banner = anyDerived ? '<div class="impbanner">' + K.ic('alert', 16) +
      '<span>' + K.esc(K.t('importDerivedBanner')) + '</span></div>' : '';
    K.sheet('<h2>' + K.esc(K.t('importReview')) + ' (' + parsed.rows.length + ')</h2>' +
      '<div class="formbody">' + nameField + sumBanner + banner + '<div class="improws">' + rows + '</div></div>' +
      '<div class="sheetfoot">' +
      '<button class="btn primary" type="button" data-act="import-save">' + K.esc(K.t('save')) + '</button>' +
      '<button class="btn ghost" type="button" data-act="sheet-bg">' + K.esc(K.t('cancel')) + '</button>' +
      '</div>', function () {
        /* the date boxes open the calendar, so the review sheet keeps the keypad away */
        var sheet = document.querySelector('.sheet');
        if (sheet) { sheet.classList.add('padhid'); }
      });
  }

  /* the review page can be opened straight from a picture, which is how the tests and the
     screenshots reach it without a real file dialog */
  /* read a PDF buffer straight into the review page (the same call the picker makes) */
  K.importPdf = function (buf, target) { importReadPdf(buf, target || { kind: 'account', partyId: '' }); };

  /* the same review page, opened with a report the PDF reader already built */
  K.importPreviewReport = function (rep, target) {
    importTarget = target || { kind: 'account', partyId: '' };
    importParsed = rep;
    if (!importParsed.currency) { importParsed.currency = S.data.settings.cur; }
    importReview(importParsed, importTarget);
  };

  A['import-dir'] = function (el) {
    var i = +el.getAttribute('data-i');
    var row = importParsed && importParsed.rows[i];
    if (!row) { return; }
    /* undecided -> in -> out -> in ... : a row the reader could not place asks for a tap first */
    row.dir = row.dir === '' ? 'in' : (row.dir === 'in' ? 'out' : 'in');
    var isCash = importTarget && importTarget.kind === 'cash';
    el.textContent = isCash ? (row.dir === 'in' ? K.t('income') : K.t('expense'))
                            : (row.dir === 'in' ? K.t('took') : K.t('gave'));
    el.classList.toggle('in', row.dir === 'in');
    el.classList.toggle('out', row.dir === 'out');
    el.classList.toggle('unset', false);
    var wrap = el.parentNode;
    if (wrap && row.dir) { wrap.classList.remove('nodir'); }
  };

  A['import-save'] = function () {
    if (!importParsed || !importTarget) { return; }
    var rows = [], missingDir = false, missingDate = false;
    Array.prototype.forEach.call(document.querySelectorAll('.improw'), function (el) {
      var i = +el.getAttribute('data-i');
      var src = importParsed.rows[i] || {};
      var amtEl = el.querySelector('.impamt');
      var noteEl = el.querySelector('.impnote');
      var dateEl = el.querySelector('.impdatebox input');
      var amount = K.amountOf ? K.amountOf(amtEl ? amtEl.value : '') : parseFloat(String(amtEl ? amtEl.value : '').replace(/,/g, ''));
      var date = dateEl && K.parseDMY ? K.parseDMY(dateEl.value) : '';
      if (!(amount > 0)) { return; }
      /* 2.61: a movement whose date the report did not print is marked, never dropped in silence */
      if (!date) { missingDate = true; el.classList.add('nodir'); return; }
      if (!src.dir) { missingDir = true; el.classList.add('nodir'); return; }
      rows.push({ dir: src.dir, amount: amount, date: date,
        note: String(noteEl ? noteEl.value : '').trim() });
    });
    if (missingDir) { K.toast(K.t('importNeedDir'), true); return; }
    if (missingDate) { K.toast(K.t('importNeedDate'), true); return; }
    if (!rows.length) { K.toast(K.t('requiredAmount'), true); return; }
    var cur = importParsed.currency || S.data.settings.cur;
    if (importTarget.kind === 'cash') {
      rows.forEach(function (r) {
        S.data.cash.push({ id: K.uid(), type: r.dir === 'in' ? 'income' : 'expense',
          amount: r.amount, date: r.date, note: r.note, ts: Date.now(), cur: cur });
      });
    } else {
      var pid = importTarget.partyId;
      if (!pid) {
        var nameEl = document.getElementById('imp-name');
        var nm = String(nameEl ? nameEl.value : '').trim();
        /* 2.61: an account needs a name the user chose - the report's header is the business owner,
           so it is never used, and the import does not invent one either */
        if (!nm) {
          if (nameEl && nameEl.parentNode) { nameEl.parentNode.classList.add('low'); }
          K.toast(K.t('importNameNeed'), true);
          if (nameEl) { try { nameEl.focus(); } catch (e) { } }
          return;
        }
        pid = K.uid();
        S.data.parties.push({ id: pid, kind: S.tab, name: nm, phone: '', note: '', cur: cur, created: K.today() });
      }
      rows.forEach(function (r) {
        S.data.entries.push({ id: K.uid(), pid: pid, type: r.dir === 'in' ? 'debt' : 'payment',
          amount: r.amount, date: r.date, note: r.note, ts: Date.now(), cur: cur });
      });
    }
    K.persist();
    K.closeSheet();
    if (importTarget.kind === 'account') { S.partyId = importTarget.partyId || pid; }
    K.render();
    K.toast(K.t('importDone'));
  };
})();
