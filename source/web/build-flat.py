#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build the flat 3-file PWA (index.html with everything inlined + sw.js + manifest).

Usage:  python3 build_flat.py            -> /downloads/hesabat-web-flat/
        python3 build_flat.py --selftest -> also writes the test page to /tmp/flat-test/
"""
import base64, json, os, shutil, sys

SRC = "/downloads/hesabat-source-1.7"
APP = os.path.join(SRC, "app/assets")
WEB = os.path.join(SRC, "web")
OUT = "/downloads/hesabat-web-flat"
TEST = "/tmp/flat-test"
VERSION = "2.18"


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def b64(p):
    with open(p, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


css = read(os.path.join(APP, "app.css"))
js = {
    "native-web.js": read(os.path.join(WEB, "native-web.js")),
    "pdf-web.js": read(os.path.join(WEB, "pdf-web.js")),
    "xlsx.js": read(os.path.join(APP, "xlsx.js")),
    "core.js": read(os.path.join(APP, "core.js")),
    "views.js": read(os.path.join(APP, "views.js")),
    "actions.js": read(os.path.join(APP, "actions.js")),
    "reports.js": read(os.path.join(APP, "reports.js")),
}
ORDER = ["pdf-web.js", "native-web.js", "xlsx.js", "core.js", "views.js", "actions.js", "reports.js"]

icons = {
    "32": "data:image/png;base64," + b64(os.path.join(WEB, "icons/icon-32.png")),
    "180": "data:image/png;base64," + b64(os.path.join(WEB, "icons/icon-180.png")),
    "192": "data:image/png;base64," + b64(os.path.join(WEB, "icons/icon-192.png")),
    "512": "data:image/png;base64," + b64(os.path.join(WEB, "icons/icon-512.png")),
    "maskable": "data:image/png;base64," + b64(os.path.join(WEB, "icons/icon-maskable-512.png")),
}

manifest = {
    "name": "سجل الحسابات — دفتر ديون وصندوق",
    "short_name": "سجل الحسابات",
    "description": "دفتر ديون وصندوق شخصي يعمل بدون إنترنت. البيانات على جهازك فقط.",
    "lang": "ar",
    "dir": "rtl",
    "id": "./",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "orientation": "portrait",
    "background_color": "#f4f7fc",
    "theme_color": "#1a73e8",
    "categories": ["finance", "productivity"],
    "icons": [
        {"src": icons["192"], "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": icons["512"], "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": icons["maskable"], "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}
manifest_txt = json.dumps(manifest, ensure_ascii=False, indent=2)

sw = """/* Hesabat Personal - flat build service worker.
   Everything lives in index.html, so the shell is one file. Bump CACHE when the page changes. */
var CACHE = 'hesabat-flat-%s-1';
var FILES = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') { return; }
  var same = true;
  try { same = new URL(req.url).origin === self.location.origin; } catch (err) { same = false; }
  if (!same) { return; }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) { return hit; }
    return fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () { return caches.match('./index.html'); });
  }));
});
""" % VERSION


def build_html(extra=""):
    parts = []
    parts.append("""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#1a73e8">
<title>سجل الحسابات</title>
<meta name="description" content="دفتر ديون وصندوق شخصي يعمل بدون إنترنت. البيانات على جهازك فقط.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="%s">
<link rel="icon" type="image/png" sizes="32x32" href="%s">
<link rel="icon" type="image/png" sizes="192x192" href="%s">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="سجل الحسابات">
<meta name="format-detection" content="telephone=no">
<style>
""" % (icons["180"], icons["32"], icons["192"]))
    parts.append(css)
    parts.append("""
</style>
</head>
<body>
<div id="app"></div>
<div id="sheet-root"></div>
<div id="toast-root"></div>
""")
    for name in ORDER:
        parts.append("<script>\n/* ---- %s ---- */\n" % name)
        parts.append(js[name])
        parts.append("\n</script>\n")
    parts.append("""<script>
/* offline cache: only over http(s); file:// has no service workers */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
  });
}
</script>
""")
    if extra:
        parts.append(extra)
    parts.append("</body>\n</html>\n")
    return "".join(parts)


SELFTEST = """
<style>#app,#sheet-root,#toast-root{display:none !important}</style>
<pre id="out" style="white-space:pre-wrap;font-family:Consolas,monospace;font-size:12px;direction:ltr;text-align:left;background:#fff;padding:10px">running…</pre>
<script>
var log = [];
function ok(n, c) { log.push((c ? 'OK   ' : 'FAIL ') + n); }
function flush() { document.getElementById('out').textContent = log.join('\\n'); }
var printed = [], downloaded = [], bridges = [], opened = [];
var realCreate = URL.createObjectURL;
URL.createObjectURL = function (b) { downloaded.push(b); return realCreate.call(URL, b); };
var realClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () {};
var realOpen = window.open;
window.open = function () {
  var doc = { _h: '', open: function () {}, close: function () {}, write: function (h) { doc._h += h; }, title: '' };
  var w = { document: doc, focus: function () {}, print: function () { printed.push(doc._h); } };
  opened.push(w); return w;
};
window.onBridge = function (k, p) { bridges.push(k + ':' + p); };

window.addEventListener('load', function () {
  setTimeout(function () {
    try {
      ok('sha256("abc") is correct', Native._sha256('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
      ok('sha256("") is correct', Native._sha256('') === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
      try { localStorage.clear(); } catch (e) {}
      ok('empty storage loads nothing', Native.loadData() === '');
      Native.saveData('{"a":1}');
      ok('saveData then loadData round-trips', Native.loadData() === '{"a":1}');
      Native.saveData('{"a":2}');
      ok('second save keeps the previous copy', Native.hasPrev() === '1');
      ok('restorePrev brings the previous payload back', Native.restorePrev() === 'ok' && Native.loadData() === '{"a":1}');
      ok('data is under the same shape as the app json', (function () { try { return JSON.parse(Native.loadData()).a === 1; } catch (e) { return false; } })());
      ok('no pin at first', Native.hasPin() === '0');
      ok('setPin stores a hash', Native.setPin('1234') === 'ok' && Native.hasPin() === '1');
      ok('the pin itself is not stored in clear', (localStorage.getItem('hesabat.pin') || '').indexOf('1234') < 0);
      ok('verifyPin accepts the right pin', Native.verifyPin('1234') === '1');
      ok('verifyPin rejects a wrong pin', Native.verifyPin('9999') === '0');
      ok('clearPin needs the right pin', Native.clearPin('0000') === 'err');
      ok('clearPin removes the lock', Native.clearPin('1234') === 'ok' && Native.hasPin() === '0');
      downloaded = [];
      var r1 = Native.backup('{"app":"hesabat-personal"}', 'hesabat-backup.json');
      ok('backup starts a download', r1 === 'started' && downloaded.length === 1);
      ok('backup file is json and keeps the name', downloaded[0] && downloaded[0].type.indexOf('json') >= 0);
      bridges = [];
      Native.restore();
      var inp = document.querySelector('input[type=file]');
      ok('restore opens a file input', !!inp);
      if (inp) {
        var dt = new DataTransfer();
        dt.items.add(new File(['{"app":"hesabat-personal","data":{"parties":[],"entries":[]}}'], 'b.json', { type: 'application/json' }));
        inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      setTimeout(function () {
        ok('restore reads the file', Native.takeRestore().indexOf('hesabat-personal') >= 0);
        ok('restore reports success to the app', bridges.indexOf('restore:ok') >= 0);
        printed = []; opened = [];
        var r2 = Native.exportPdf(JSON.stringify(K.specCash()), 'cash.pdf');
        ok('exportPdf starts the print flow', r2 === 'started' && opened.length === 1);
        setTimeout(function () {
          ok('printed document is the report html', printed.length === 1 && printed[0].indexOf(K.t('pdfCash')) >= 0);
          ok('printed document carries the A4 page rule', printed.length === 1 && printed[0].indexOf('@page') >= 0);
          downloaded = [];
          var bytes = window.KXlsx.build([{ name: 'S1', rows: [['a', 1]] }]);
          var r3 = Native.saveFile(window.KXlsx.toBase64(bytes), 'hesabat.xlsx',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          ok('saveFile downloads the workbook', r3 === 'started' && downloaded.length === 1);
          ok('workbook has the xlsx mime type', downloaded[0] && downloaded[0].type.indexOf('spreadsheetml') >= 0);
          try { localStorage.clear(); } catch (e) {}
          K.S.data = K.normalize({
            settings: { lang: 'ar', cur: 'EGP', store: 'محل اختبار' },
            parties: [
              { id: 'w1', kind: 'customer', name: 'عميل ويب', cur: 'EGP', created: '2026-12-01' },
              { id: 'w2', kind: 'supplier', name: 'مورد ويب', cur: 'EGP', created: '2026-12-01' }
            ],
            entries: [
              { id: 'we1', pid: 'w1', type: 'debt', amount: 500, date: '2026-12-02', ts: 1 },
              { id: 'we2', pid: 'w1', type: 'payment', amount: 120, date: '2026-12-03', ts: 2 },
              { id: 'we3', pid: 'w2', type: 'debt', amount: 300, date: '2026-12-04', ts: 3 }
            ],
            cash: [
              { id: 'wc1', type: 'sale', amount: 900, date: '2026-12-02', cur: 'EGP', note: 'دخل', ts: 4 },
              { id: 'wc2', type: 'expense', amount: 150, date: '2026-12-03', cur: 'EGP', note: 'كهرباء', ts: 5 },
              { id: 'wc3', type: 'sale', amount: 70, date: '2026-12-03', cur: 'USD', note: 'دولار', ts: 6 }
            ],
            closings: []
          });
          K.persist();
          K.go('debts'); K.render();
          var txt = document.getElementById('app').textContent;
          ok('app renders the debts book on the adapter', txt.indexOf('عميل ويب') >= 0);
          ok('app shows the customer balance (380)', txt.indexOf('380.00') >= 0);
          ok('data written through the adapter', Native.loadData().indexOf('عميل ويب') >= 0);
          K.S.tab = 'supplier'; K.render();
          ok('supplier list is separate', document.getElementById('app').textContent.indexOf('مورد ويب') >= 0);
          K.S.tab = 'customer'; K.go('cash');
          ok('cash book renders with its totals', document.getElementById('app').textContent.indexOf('900.00') >= 0);
          ok('cash net is shown (750)', document.getElementById('app').textContent.indexOf('750.00') >= 0);
          K.openReport(K.specCash(), 'x.pdf');
          ok('report preview iframe is created', !!document.getElementById('report-frame'));
          K.closeReport();

          /* ---- flat build: everything inline, only 3 files on the server ---- */
          ok('no external script or stylesheet', document.querySelectorAll('script[src], link[rel=stylesheet]').length === 0);
          ok('apple-touch-icon is a data uri', (document.querySelector('link[rel=apple-touch-icon]') || {}).href.indexOf('data:image/png') >= 0);
          ok('favicon is a data uri', (document.querySelector('link[rel=icon]') || {}).href.indexOf('data:image/png') >= 0);
          ok('the only external link is the manifest', (function () {
            /* the page carries the manifest plus the inlined icons (apple-touch + two favicons,
               and more may be added): what matters is that exactly one link leaves the page,
               that it is the manifest, and that every other link is an inline PNG */
            var ls = Array.prototype.slice.call(document.querySelectorAll('link[href]'));
            var ext = ls.filter(function (l) { return l.getAttribute('href').indexOf('data:') !== 0; });
            var inline = ls.filter(function (l) { return l.getAttribute('href').indexOf('data:') === 0; });
            return ext.length === 1 && ext[0].getAttribute('href') === 'manifest.webmanifest' &&
              inline.length >= 2 && inline.every(function (l) { return l.getAttribute('href').indexOf('data:image/png') === 0; });
          })());
          ok('the app css is inline', document.querySelectorAll('style').length >= 1 &&
            document.querySelector('style').textContent.indexOf('.actionbar') >= 0);
          ok('apple-mobile-web-app-capable is set',
            (document.querySelector('meta[name=apple-mobile-web-app-capable]') || {}).content === 'yes');
          ok('theme colour meta is set', !!document.querySelector('meta[name=theme-color]'));
          ok('browser exposes the service worker API', 'serviceWorker' in navigator);
          fetch('manifest.webmanifest').then(function (r) { return r.json(); }).then(function (m) {
            ok('manifest has name, start_url and icons', !!m.name && m.start_url === './' && m.icons.length >= 3 && m.display === 'standalone');
            ok('manifest icons are data uris', m.icons.every(function (i) { return i.src.indexOf('data:image/png') === 0; }));
            return fetch('sw.js').then(function (r) {
              ok('sw.js is served as javascript', (r.headers.get('content-type') || '').indexOf('javascript') >= 0);
              return r.text();
            });
          }).then(function (swtxt) {
            var files = (swtxt.match(/'(\\.\\/[^']*)'/g) || []).map(function (s) { return s.slice(1, -1); });
            ok('sw cache list is the flat shell (' + files.join(',') + ')', files.length <= 4 && files.indexOf('./index.html') >= 0);
            return Promise.all(files.map(function (f) {
              return fetch(f).then(function (r) { return r.status; }).catch(function () { return 0; });
            })).then(function (codes) {
              ok('every file in the offline cache exists (' + files.length + ')', codes.every(function (c) { return c === 200; }));
            });
          }).catch(function (e) { ok('fetch checks ran (' + e.message + ')', false); }).then(function () {
            HTMLAnchorElement.prototype.click = realClick;
            window.open = realOpen;
            flush();
          });
        }, 700);
      }, 400);
    } catch (err) {
      log.push('FAIL threw: ' + err.message);
      flush();
    }
  }, 250);
});
</script>
"""

if os.path.isdir(OUT):
    shutil.rmtree(OUT)
os.makedirs(OUT)
html = build_html()
with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)
with open(os.path.join(OUT, "sw.js"), "w", encoding="utf-8") as f:
    f.write(sw)
with open(os.path.join(OUT, "manifest.webmanifest"), "w", encoding="utf-8") as f:
    f.write(manifest_txt)
print("flat build:", OUT)
for n in sorted(os.listdir(OUT)):
    print("  %-24s %8d bytes" % (n, os.path.getsize(os.path.join(OUT, n))))

if "--selftest" in sys.argv:
    if os.path.isdir(TEST):
        shutil.rmtree(TEST)
    os.makedirs(TEST)
    for n in ("sw.js", "manifest.webmanifest"):
        shutil.copy(os.path.join(OUT, n), os.path.join(TEST, n))
    with open(os.path.join(TEST, "index.html"), "w", encoding="utf-8") as f:
        f.write(build_html(SELFTEST))
    # a page that seeds demo data then opens the app (proves persistence across loads)
    seed = {
        "v": 3,
        "settings": {"lang": "ar", "cur": "EGP", "store": "محل ماجد"},
        "parties": [
            {"id": "p1", "kind": "customer", "name": "أحمد محمد السيد", "phone": "01001234567", "cur": "EGP", "created": "2026-12-01"},
            {"id": "p2", "kind": "customer", "name": "خالد يوسف", "cur": "ILS", "created": "2026-11-30"},
            {"id": "p4", "kind": "customer", "name": "شركة النور للتجارة", "cur": "USD", "created": "2026-11-28"},
            {"id": "p5", "kind": "customer", "name": "محمود عبد الرحمن", "cur": "EGP", "created": "2026-12-02"},
            {"id": "s1", "kind": "supplier", "name": "شركة النور للتجارة", "cur": "EGP", "created": "2026-11-20"},
            {"id": "s2", "kind": "supplier", "name": "مورد الخضار - عم صابر", "cur": "EGP", "created": "2026-11-25"}
        ],
        "entries": [
            {"id": "e1", "pid": "p1", "type": "debt", "amount": 2500, "date": "2026-11-02", "note": "فاتورة بضاعة", "ts": 1},
            {"id": "e2", "pid": "p1", "type": "payment", "amount": 1000, "date": "2026-11-15", "note": "دفعة نقدية", "ts": 2},
            {"id": "e3", "pid": "p1", "type": "debt", "amount": 750.5, "date": "2026-12-03", "note": "فاكهة", "ts": 3},
            {"id": "e4", "pid": "p2", "type": "debt", "amount": 1500, "date": "2026-11-29", "note": "", "ts": 4},
            {"id": "e5", "pid": "p4", "type": "debt", "amount": 600, "date": "2026-11-28", "note": "", "ts": 5},
            {"id": "e6", "pid": "p5", "type": "debt", "amount": 620, "date": "2026-12-05", "note": "", "ts": 6},
            {"id": "e7", "pid": "s1", "type": "debt", "amount": 5600, "date": "2026-11-21", "note": "بضاعة", "ts": 7},
            {"id": "e8", "pid": "s2", "type": "debt", "amount": 1200, "date": "2026-11-24", "note": "خضار", "ts": 8}
        ],
        "cash": [
            {"id": "c1", "type": "sale", "amount": 2400, "date": "2026-12-10", "cur": "EGP", "note": "مبيعات اليوم", "ts": 11},
            {"id": "c2", "type": "expense", "amount": 150, "date": "2026-12-10", "cur": "EGP", "note": "مواصلات", "ts": 12},
            {"id": "c3", "type": "sale", "amount": 1850, "date": "2026-12-09", "cur": "EGP", "note": "مبيعات اليوم", "ts": 13},
            {"id": "c4", "type": "expense", "amount": 320, "date": "2026-12-09", "cur": "EGP", "note": "كهرباء", "ts": 14},
            {"id": "c5", "type": "sale", "amount": 600, "date": "2026-12-11", "cur": "USD", "note": "عميل أجنبي", "ts": 15},
            {"id": "c6", "type": "sale", "amount": 900, "date": "2026-12-11", "cur": "ILS", "note": "", "ts": 16}
        ],
        "closings": [{
            "id": "cl2", "from": "2026-10-01", "to": "2026-10-31", "closedAt": 1764800000000,
            "count": 4, "cur": "EGP", "in": 300, "out": 90,
            "byCur": {"USD": {"in": 700, "out": 120}, "ILS": {"in": 1400, "out": 250}, "EGP": {"in": 300, "out": 90}}
        }]
    }
    with open(os.path.join(TEST, "seed.html"), "w", encoding="utf-8") as f:
        f.write("<!DOCTYPE html><html><head><meta charset='utf-8'><title>seed</title></head><body>"
                "<script>localStorage.setItem('hesabat.data', %s);"
                "location.replace('index.html');</script></body></html>"
                % json.dumps(json.dumps(seed, ensure_ascii=False), ensure_ascii=False))
    print("test build:", TEST)
