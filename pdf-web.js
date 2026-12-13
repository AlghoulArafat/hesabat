/* Hesabat Personal — a real PDF for the browser build (2.15).
 *
 * The report the preview shows and this file draws come from the same spec
 * (K.specTx / K.specBalances / K.specCash / K.specStatement), so the PDF carries the
 * same content. Each page is drawn on a canvas with the browser's own Arabic shaping
 * and then wrapped into a minimal PDF (one JPEG per page), so there is no external
 * library, no print dialog and nothing to fetch at run time.
 */
(function () {
  'use strict';

  var DPI = 150;
  var PAGE_W = Math.round(8.27 * DPI);      /* A4 at 150dpi */
  var PAGE_H = Math.round(11.69 * DPI);
  var M = Math.round(0.45 * DPI);
  var BLUE = '#1a73e8';
  var BLUE_DARK = '#155fc0';
  var DARK = '#152238';
  var MUTED = '#5b6f8c';
  var LINE = '#dbe7fa';
  var SOFT = '#eef3fb';
  var GREEN = '#2e9e4f';
  var RED = '#e5484d';

  var FONT = '"Noto Naskh Arabic","Noto Sans Arabic",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

  function f(size, weight) { return (weight || 400) + ' ' + size + 'px ' + FONT; }

  function wrap(ctx, text, maxW) {
    var words = String(text == null ? '' : text).split(/\s+/);
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width <= maxW || !cur) { cur = t; }
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) { lines.push(cur); }
    return lines.length ? lines : [''];
  }

  function K() { return window.K || {}; }
  function isRTL() { return !window.K || !window.K.S || window.K.S.lang !== 'en'; }

  /* ---------------- one page canvas ---------------- */
  function Page() {
    var c = document.createElement('canvas');
    c.width = PAGE_W; c.height = PAGE_H;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.direction = isRTL() ? 'rtl' : 'ltr';
    ctx.textBaseline = 'alphabetic';
    this.c = c; this.ctx = ctx; this.y = M;
  }
  Page.prototype.text = function (text, x, y, size, weight, color, align) {
    var ctx = this.ctx;
    ctx.font = f(size, weight);
    ctx.fillStyle = color || DARK;
    ctx.textAlign = align || (isRTL() ? 'right' : 'left');
    ctx.fillText(String(text == null ? '' : text), x, y);
  };
  Page.prototype.lines = function (text, x, y, maxW, size, weight, color, lh, align) {
    var ctx = this.ctx;
    ctx.font = f(size, weight);
    var ls = wrap(ctx, text, maxW);
    for (var i = 0; i < ls.length; i++) {
      this.text(ls[i], x, y + i * lh, size, weight, color, align);
    }
    return ls.length;
  };

  /* ---------------- header ---------------- */
  function header(p, spec, first) {
    var x0 = M, x1 = PAGE_W - M, w = x1 - x0;
    p.text(spec.title || '', isRTL() ? x1 : x0, p.y + 26, 30, 800, DARK);
    p.y += 40;
    p.text(spec.brand || '', isRTL() ? x1 : x0, p.y + 14, 15, 700, BLUE);
    p.text(spec.meta || '', isRTL() ? x0 : x1, p.y + 14, 13, 400, MUTED, isRTL() ? 'left' : 'right');
    p.y += 26;
    p.ctx.fillStyle = BLUE;
    p.ctx.fillRect(x0, p.y, w, 3);
    p.y += 18;
  }

  /* ---------------- blocks ---------------- */
  function section(p, b) {
    if (p.y + 54 > PAGE_H - M) { return false; }
    var x0 = M, x1 = PAGE_W - M;
    p.ctx.fillStyle = BLUE;
    if (isRTL()) { p.ctx.fillRect(x1 - 6, p.y + 6, 6, 24); } else { p.ctx.fillRect(x0, p.y + 6, 6, 24); }
    p.text(b.title || '', isRTL() ? x1 - 14 : x0 + 14, p.y + 26, 20, 800, BLUE_DARK);
    p.y += 40;
    return true;
  }

  function note(p, b) {
    var x0 = M, w = PAGE_W - 2 * M;
    p.ctx.font = f(14, 400);
    var ls = wrap(p.ctx, b.text || '', w);
    if (p.y + ls.length * 20 > PAGE_H - M) { return false; }
    p.lines(b.text || '', isRTL() ? x0 + w : x0, p.y + 14, w, 14, 400, MUTED, 20);
    p.y += ls.length * 20 + 8;
    return true;
  }

  function boxes(p, b) {
    var items = b.items || [];
    if (!items.length) { return true; }
    var x0 = M, w = PAGE_W - 2 * M;
    var per = Math.min(items.length, 3);
    var gap = 12;
    var bw = (w - gap * (per - 1)) / per;
    var bh = 86;
    var rows = Math.ceil(items.length / per);
    if (p.y + rows * (bh + gap) > PAGE_H - M) { return false; }
    for (var r = 0; r < rows; r++) {
      for (var i = 0; i < per; i++) {
        var it = items[r * per + i];
        if (!it) { continue; }
        var idx = isRTL() ? (per - 1 - i) : i;
        var bx = x0 + idx * (bw + gap);
        p.ctx.fillStyle = SOFT;
        p.ctx.strokeStyle = LINE;
        p.ctx.lineWidth = 1;
        roundRect(p.ctx, bx, p.y, bw, bh, 12);
        p.ctx.fill(); p.ctx.stroke();
        p.text(it.label || '', bx + bw - 14, p.y + 30, 13, 700, MUTED, 'right');
        var col = it.color === 'green' ? GREEN : (it.color === 'red' ? RED : DARK);
        p.text(it.value || '', bx + bw - 14, p.y + 66, 24, 800, col, 'right');
      }
      p.y += bh + gap;
    }
    p.y += 4;
    return true;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function colWidths(cols, total) {
    var sum = 0;
    cols.forEach(function (c) { sum += (c.w || 1); });
    return cols.map(function (c) { return Math.max(40, Math.round((c.w || 1) / sum * total)); });
  }

  function drawRow(p, cols, widths, cells, opts) {
    var ctx = p.ctx;
    var x0 = M;
    var pad = 8;
    var size = opts.head ? 13 : 13.5;
    var weight = opts.head ? 800 : (opts.foot ? 800 : 400);
    ctx.font = f(size, weight);
    var lines = cells.map(function (c, i) { return wrap(ctx, c == null ? '' : c, widths[i] - pad * 2); });
    var n = 1;
    lines.forEach(function (l) { if (l.length > n) { n = l.length; } });
    var lh = size + 6;
    var h = Math.max(34, n * lh + 14);
    if (p.y + h > PAGE_H - M) { return -1; }
    if (opts.head) { ctx.fillStyle = BLUE; ctx.fillRect(x0, p.y, PAGE_W - 2 * M, h); }
    else if (opts.foot) { ctx.fillStyle = SOFT; ctx.fillRect(x0, p.y, PAGE_W - 2 * M, h); }
    else if (opts.alt) { ctx.fillStyle = '#f7fafc'; ctx.fillRect(x0, p.y, PAGE_W - 2 * M, h); }
    ctx.strokeStyle = LINE; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, p.y + h); ctx.lineTo(PAGE_W - M, p.y + h); ctx.stroke();

    var x = x0;
    var order = cols.map(function (c, i) { return i; });
    for (var k = 0; k < cols.length; k++) {
      var i = isRTL() ? (cols.length - 1 - k) : k;
      var cw = widths[i];
      var col = opts.head ? '#ffffff' : DARK;
      var align = 'right';
      for (var li = 0; li < lines[i].length; li++) {
        p.text(lines[i][li], x + cw - pad, p.y + 12 + (li + 1) * lh - 6, size, weight, col, align);
      }
      x += cw;
    }
    p.y += h;
    return h;
  }

  function table(p, b) {
    var cols = b.cols || [];
    var rows = b.rows || [];
    var widths = colWidths(cols, PAGE_W - 2 * M);
    var heads = cols.map(function (c) { return c.title; });
    var h = drawRow(p, cols, widths, heads, { head: true });
    if (h < 0) { return false; }
    for (var i = 0; i < rows.length; i++) {
      h = drawRow(p, cols, widths, rows[i], { alt: i % 2 === 1 });
      if (h < 0) {
        return 'break';
      }
    }
    if (b.footer) { drawRow(p, cols, widths, b.footer, { foot: true }); }
    p.y += 14;
    return true;
  }

  /* ---------------- the whole document ---------------- */
  function render(spec) {
    var pages = [], p = new Page();
    pages.push(p);
    header(p, spec, true);
    var blocks = spec.blocks || [];
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var done = true;
      if (b.type === 'section') { done = section(p, b); }
      else if (b.type === 'note') { done = note(p, b); }
      else if (b.type === 'boxes') { done = boxes(p, b); }
      else if (b.type === 'table') { done = table(p, b); }
      if (done === false) {
        p = new Page(); pages.push(p);
        header(p, spec, false);
        i--;                                  /* try the same block on the fresh page */
        continue;
      }
      if (done === 'break') {
        p = new Page(); pages.push(p);
        header(p, spec, false);
      }
    }
    /* page numbers */
    for (var n = 0; n < pages.length; n++) {
      pages[n].text((n + 1) + ' / ' + pages.length, PAGE_W / 2, PAGE_H - 18, 12, 700, MUTED, 'center');
    }
    return pages;
  }

  /* ---------------- minimal PDF writer ---------------- */
  function dataUrlToBytes(url) {
    var b64 = String(url).split(',')[1] || '';
    var bin = window.atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { out[i] = bin.charCodeAt(i); }
    return out;
  }

  function buildPdf(pages, quality) {
    var enc = new TextEncoder();
    var imgs = [];
    for (var i = 0; i < pages.length; i++) {
      imgs.push(dataUrlToBytes(pages[i].c.toDataURL('image/jpeg', quality || 0.9)));
    }
    var kids = [];
    for (var k = 0; k < pages.length; k++) { kids.push((3 + k * 3) + ' 0 R'); }
    var parts = [], pos = 0, offsets = [];
    function addStr(s) { var u = enc.encode(s); parts.push(u); pos += u.length; }
    function addBytes(u) { parts.push(u); pos += u.length; }
    function begin(num) { offsets[num] = pos; addStr(num + ' 0 obj\n'); }
    function endObj() { addStr('\nendobj\n'); }

    addStr('%PDF-1.4\n');
    begin(1);
    addStr('<< /Type /Catalog /Pages 2 0 R >>');
    endObj();
    begin(2);
    addStr('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pages.length + ' >>');
    endObj();
    for (var p = 0; p < pages.length; p++) {
      var pageNum = 3 + p * 3, contentNum = pageNum + 1, imgNum = pageNum + 2;
      begin(pageNum);
      addStr('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PAGE_W + ' ' + PAGE_H + '] ' +
        '/Resources << /XObject << /Im0 ' + imgNum + ' 0 R >> /ProcSet [/PDF /ImageC] >> ' +
        '/Contents ' + contentNum + ' 0 R >>');
      endObj();
      var content = 'q ' + PAGE_W + ' 0 0 ' + PAGE_H + ' 0 0 cm /Im0 Do Q';
      begin(contentNum);
      addStr('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
      endObj();
      begin(imgNum);
      addStr('<< /Type /XObject /Subtype /Image /Width ' + PAGE_W + ' /Height ' + PAGE_H +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + imgs[p].length + ' >>\nstream\n');
      addBytes(imgs[p]);
      addStr('\nendstream');
      endObj();
    }
    var total = 2 + pages.length * 3;
    var xrefAt = pos;
    var x = 'xref\n0 ' + (total + 1) + '\n0000000000 65535 f \n';
    for (var o = 1; o <= total; o++) {
      x += ('0000000000' + offsets[o]).slice(-10) + ' 00000 n \n';
    }
    x += 'trailer\n<< /Size ' + (total + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefAt + '\n%%EOF\n';
    addStr(x);
    return new Blob(parts, { type: 'application/pdf' });
  }

  window.KWebPdf = {
    /* the same spec the preview draws -> a downloadable PDF blob */
    blob: function (spec, quality) {
      var pages = render(spec || {});
      return Promise.resolve(buildPdf(pages, quality));
    },
    pageCount: function (spec) { return render(spec || {}).length; }
  };
})();
