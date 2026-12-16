/* Hesabat Personal - 2.46: the long screenshot.
 *
 * The camera button in the toolbar turns the open page into one tall PNG: everything under the
 * top bar (the balances card, the search row, the section row with its counter and every row of
 * the list, including the rows that are below the screen) and nothing that is nailed down (the
 * top bar, the tabs, the + button, the bottom nav).
 *
 * It is not a screen grab: the page's own DOM is cloned, laid out at the full height and drawn
 * into an <svg><foreignObject>, which the engine rasterises with the app's own stylesheet and its
 * embedded font (both baked into shot-css.js at build time, so nothing is fetched). The result is
 * handed to the bridge: the gallery + share sheet on the phone, a download on the web.
 */
(function () {
  'use strict';
  var K = window.K, S = K.S;
  var XHTML = 'http://www.w3.org/1999/xhtml';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var MAX_PIXELS = 12000;
  var busy = false;

  K.shotReady = function () {
    /* 2.48: the statement page too - the image there starts at its header */
    /* 2.62: every page that carries the camera button - the two books, the totals page, the
       statement and the account report */
    return S.view === 'debts' || S.view === 'cash' || S.view === 'summary' ||
      S.view === 'party' || S.view === 'report';
  };
  K.shotName = function () {
    if (S.view === 'report') { return 'account-report'; }
    if (S.view === 'party') { return 'statement'; }
    if (S.view === 'summary') { return S.tab === 'customer' ? 'summary-main' : 'summary-sub'; }
    if (S.view === 'cash') { return 'cash'; }
    return S.tab === 'customer' ? 'accounts-main' : 'accounts-sub';
  };

  K.shotHtml = function () {
    var content = document.querySelector('.content');
    if (!content) { return null; }
    var c = content.cloneNode(true);
    c.className = 'content';
    var drop = ['.tabs', '.fab', '.actionbar', '.nav'];
    for (var i = 0; i < drop.length; i++) {
      var el = c.querySelector(drop[i]);
      if (el && el.parentNode) { el.parentNode.removeChild(el); }
    }
    var sc = c.querySelector('.shell-scroll');
    if (sc) { sc.classList.remove('scrolled'); sc.removeAttribute('style'); }
    /* 2.49: the image always holds the whole statement, not the 50 rows drawn on screen */
    if (S.view === 'party') {
      var pb = c.querySelector('#party-body');
      if (pb && K.partyRows) {
        var full = K.partyRows(K.party(S.partyId), true);
        if (full && full.html) { pb.innerHTML = full.html; }
      }
    }
    var out = document.createDocumentFragment();
    /* 2.62: the image starts at the page's own header on every page, whatever the scroll
       position is - the store name and the page title, then the card, the search row and the
       list down to its last row. The header's buttons stay out of the picture. */
    {
      var tb = document.querySelector('.topbar');
      if (tb) {
        var head = tb.cloneNode(true);
        head.classList.add('shot-head');
        var acts = head.querySelectorAll('button, .circle, .addtop');
        for (var j = 0; j < acts.length; j++) {
          if (acts[j].parentNode) { acts[j].parentNode.removeChild(acts[j]); }
        }
        out.appendChild(head);
      }
    }
    out.appendChild(c);
    return out;
  };

  K.shotSvg = function (width) {
    var c = K.shotHtml();
    if (!c) { return null; }
    /* the measuring has to happen under the same stylesheet the drawing will use, or the
       captured page would be measured with the screen's padding and end up with a gap */
    var measureCss = document.createElement('style');
    measureCss.textContent = window.K_CSS || '';
    document.head.appendChild(measureCss);
    var host = document.createElement('div');
    host.setAttribute('style', 'position:fixed;left:-30000px;top:0;width:' + width + 'px;');
    var doc = document.createElement('div');
    doc.className = 'shot-doc';
    var theme = document.documentElement.getAttribute('data-theme');
    if (theme) { doc.setAttribute('data-theme', theme); }
    /* the page's own direction and language, carried on the wrapper: the drawing is a standalone
       SVG document, which is left-to-right by default, so without this the whole page comes out
       mirrored - the card's columns swap, the avatar moves to the wrong side and an amount reads
       "17,200.0" before its currency */
    var dir = '';
    try { dir = getComputedStyle(document.body).direction || ''; } catch (e) { dir = ''; }
    if (!dir) { dir = document.documentElement.getAttribute('dir') || 'rtl'; }
    doc.setAttribute('dir', dir);
    doc.style.direction = dir;
    var lang = document.documentElement.getAttribute('lang');
    if (lang) { doc.setAttribute('lang', lang); }
    doc.appendChild(c);
    host.appendChild(doc);
    document.body.appendChild(host);
    var box = doc.getBoundingClientRect();
    var W = Math.max(1, Math.ceil(box.width));
    var H = Math.max(1, Math.ceil(box.height));
    /* how much background is left under the last thing on the page - the image should end there */
    var tail = 0;
    var kids = doc.querySelectorAll('.content > *');
    if (kids.length) {
      tail = Math.max(0, Math.round(box.bottom - kids[kids.length - 1].getBoundingClientRect().bottom));
    }
    /* where a few known pieces sit across the page, so a test can hold the drawing against the
       screen: same numbers means the image is laid out the way the screen is */
    var probes = [];
    var PROBE = ['.avatar', '.amt', '.tag', '.mark', '.val', '.sec', '.totals .sumsec'];
    for (var pi = 0; pi < PROBE.length; pi++) {
      var el = doc.querySelector(PROBE[pi]);
      if (!el) { continue; }
      var r = el.getBoundingClientRect();
      probes.push({ sel: PROBE[pi], cx: Math.round(r.left - box.left + r.width / 2), w: Math.round(r.width) });
    }
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('xmlns', SVGNS);
    svg.setAttribute('width', String(W));
    svg.setAttribute('height', String(H));
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var fo = document.createElementNS(SVGNS, 'foreignObject');
    fo.setAttribute('x', '0');
    fo.setAttribute('y', '0');
    fo.setAttribute('width', String(W));
    fo.setAttribute('height', String(H));
    var style = document.createElementNS(XHTML, 'style');
    style.textContent = window.K_CSS || '';
    fo.appendChild(style);
    fo.appendChild(document.importNode(doc, true));
    svg.appendChild(fo);
    var out = new XMLSerializer().serializeToString(svg);
    document.body.removeChild(host);
    if (measureCss.parentNode) { measureCss.parentNode.removeChild(measureCss); }
    return { svg: out, width: W, height: H, tail: tail, dir: dir, probes: probes };
  };

  /* 2.49: one rasteriser for both shots - the page and the report */
  function rasterise(svg, W, H) {
    var scale = 2;
    if (H * scale > MAX_PIXELS) { scale = Math.max(0.6, MAX_PIXELS / H); }
    /* a data: URL, not a blob: one - a blob on file:// is an opaque origin and drawing it
       taints the canvas, and a tainted canvas cannot be exported */
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () {
        try {
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(W * scale));
          cv.height = Math.max(1, Math.round(H * scale));
          var ctx = cv.getContext('2d');
          var bg = getComputedStyle(document.body).backgroundColor || '#ffffff';
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          res({ data: cv.toDataURL('image/png'), width: cv.width, height: cv.height });
        } catch (e) { rej(e); }
      };
      img.onerror = function () { rej(new Error('svg')); };
      img.src = url;
    });
  }

  K.shotPng = function () {
    var content = document.querySelector('.content');
    if (!content) { return Promise.reject(new Error('nothing to draw')); }
    var box = K.shotSvg(content.clientWidth || window.innerWidth);
    if (!box) { return Promise.reject(new Error('nothing to draw')); }
    return rasterise(box.svg, box.width, box.height);
  };

  K.shotFileName = function () {
    return 'hesabat-' + K.shotName() + '-' + K.today() + '.png';
  };

  /* 2.49: the camera in the report preview. The report is a standalone page with its own
     stylesheet, so it is parsed and laid out on its own instead of being taken off the app's
     screen - the image is the same document the PDF is made from, one tall PNG.
     Two things it has to carry for itself, the same way the page shot does:
       - the direction: the drawing is a standalone SVG document, left-to-right by default, so
         without it the whole report comes out mirrored;
       - the font: the report's @font-face points at files next to the page, which cannot be
         fetched from inside the drawing, so the embedded faces the app already bakes in are
         used instead - the image must not fall back to a different typeface.
     A geometry guard refuses to save a report that measured to nothing, came out too narrow,
     or has a block hanging past the drawing: a blank or cut image is worse than a clear error. */
  function reportCss(css) {
    var faces = '';
    var m = String(window.K_CSS || '').match(/@font-face\{[^}]*\}/g);
    if (m) { faces = m.join(''); }
    var own = String(css || '').replace(/@font-face\{[^}]*\}/g, '');
    /* the report's body rules move onto the wrapper: the drawing has no <body> of its own */
    own = own.replace(/(^|\})body\{/g, '$1.rp-doc{');
    return faces + own;
  }

  K.shotReportSvg = function (spec) {
    if (!spec || !K.specHtml) { throw new Error('no report'); }
    var doc = new DOMParser().parseFromString(K.specHtml(spec), 'text/html');
    var body = doc.body;
    if (!body || !body.children.length) { throw new Error('empty report'); }
    var css = '';
    var st = doc.querySelectorAll('style');
    for (var i = 0; i < st.length; i++) { css += st[i].textContent; }
    var fr = document.getElementById('report-frame');
    var width = Math.max(240, Math.round((fr && fr.clientWidth) || (window.innerWidth - 24)));
    var dir = doc.documentElement.getAttribute('dir') || 'rtl';
    var lang = doc.documentElement.getAttribute('lang') || 'ar';
    var host = document.createElement('div');
    host.setAttribute('style', 'position:fixed;left:-30000px;top:0;width:' + width + 'px;');
    var wrap = document.createElement('div');
    wrap.className = 'rp-doc';
    wrap.setAttribute('dir', dir);
    wrap.style.direction = dir;
    wrap.setAttribute('lang', lang);
    var style = document.createElement('style');
    style.textContent = reportCss(css);
    wrap.appendChild(style);
    var kids = [];
    for (var k = 0; k < body.children.length; k++) { kids.push(body.children[k].cloneNode(true)); }
    for (var j = 0; j < kids.length; j++) { wrap.appendChild(kids[j]); }
    host.appendChild(wrap);
    document.body.appendChild(host);
    var box = wrap.getBoundingClientRect();
    var W = Math.max(1, Math.ceil(box.width));
    var H = Math.max(1, Math.ceil(box.height));
    var last = kids.length ? kids[kids.length - 1].getBoundingClientRect() : null;
    var overflow = last ? Math.round(last.bottom - box.bottom) : 0;
    var guard = { ok: true, why: '', width: W, height: H, overflow: overflow, blocks: kids.length, dir: dir };
    if (kids.length < 2) { guard.ok = false; guard.why = 'blocks'; }
    else if (W < 200) { guard.ok = false; guard.why = 'width'; }
    else if (H < 80) { guard.ok = false; guard.why = 'height'; }
    else if (overflow > 2) { guard.ok = false; guard.why = 'overflow'; }
    if (!guard.ok) {
      document.body.removeChild(host);
      var err = new Error('geometry:' + guard.why);
      err.guard = guard;
      throw err;
    }
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('xmlns', SVGNS);
    svg.setAttribute('width', String(W));
    svg.setAttribute('height', String(H));
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var fo = document.createElementNS(SVGNS, 'foreignObject');
    fo.setAttribute('x', '0');
    fo.setAttribute('y', '0');
    fo.setAttribute('width', String(W));
    fo.setAttribute('height', String(H));
    var xstyle = document.createElementNS(XHTML, 'style');
    xstyle.textContent = reportCss(css);
    fo.appendChild(xstyle);
    fo.appendChild(document.importNode(wrap, true));
    svg.appendChild(fo);
    var out = new XMLSerializer().serializeToString(svg);
    document.body.removeChild(host);
    return { svg: out, width: W, height: H, dir: dir, guard: guard };
  };

  K.shotReport = function (spec, filename) {
    var box;
    try { box = K.shotReportSvg(spec); } catch (e) { return Promise.reject(e); }
    return rasterise(box.svg, box.width, box.height).then(function (img) {
      img.guard = box.guard;
      img.filename = String(filename || 'report.pdf').replace(/\.pdf$/i, '') + '-' + K.today() + '.png';
      return img;
    });
  };

  K.actions['shot'] = function () {
    if (busy || !K.shotReady()) { return; }
    busy = true;
    K.toast(K.t('shotWorking'));
    K.shotPng().then(function (out) {
      busy = false;
      var b64 = String(out.data).split(',')[1] || '';
      var name = K.shotFileName();
      if (!b64) { K.toast(K.t('shotFailed'), true); return; }
      if (K.N && K.N.saveImage) {
        var res = '';
        try { res = K.N.saveImage(b64, name); } catch (e) { res = 'err:' + (e && e.message); }
        if (res === 'started' || res === 'ok') { K.toast(K.t('shotSaved')); }
        else { K.toast(K.t('shotFailed'), true); K.logErr('shot', res); }
        return;
      }
      var a = document.createElement('a');
      a.href = out.data;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      K.toast(K.t('shotSaved'));
    }, function (err) {
      busy = false;
      K.logErr('shot', err && err.message);
      K.toast(K.t('shotFailed'), true);
    });
  };
})();
