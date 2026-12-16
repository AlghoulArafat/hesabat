/* Hesabat Personal - reading a PDF report (2.58)
 *
 * The other app exports its reports as a PDF that carries real text, so the numbers are read as
 * characters instead of guessed from pixels. There is no library in here: it takes the text items
 * that pdf.js hands over (each with its position) and turns them into a table of rows.
 *
 * Two reports come out of that app so far, and both are read here:
 *   - the cash book:  # | التاريخ | التفاصيل | دخل | مصروف | الرصيد
 *   - a supplier account: # | التاريخ | ملاحظة | أعطيت | أخذت | الرصيد التراكمي
 * so the columns are found by the words in the header, never by their order, and the type of a
 * movement comes from the column that carries the number (دخل/أخذت = money in, مصروف/أعطيت = out).
 *
 * Two things about the text itself decide the rest:
 *   - the Arabic arrives as presentation forms (U+FE70..U+FEFF), one glyph per item, laid out right
 *     to left. NFKC turns a form back into its base letter, and reading the glyphs from the highest
 *     x down rebuilds the word ("مصروف" instead of "مصرفو").
 *   - the numbers may use a comma for the decimal point (66536,00) and the dates may be either
 *     dd/mm/yyyy with a time or a plain yyyy-mm-dd.
 */
(function () {
  var K = window.K = window.K || {};

  var BIDI = /[\u202A-\u202E\u200E\u200F\u2066-\u2069\u200B-\u200D\uFEFF]/g;
  var TOL = 0.011;

  function norm(s) {
    var t = String(s == null ? '' : s).replace(BIDI, '');
    try { t = t.normalize('NFKC'); } catch (e) { }
    return t;
  }
  function tidy(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  /* a run of glyph items, printed left to right -> the text as it reads. Reversing the items is the
     whole bidi this needs: a digit item ("01:10") and a ligature item ("وف") each keep their own
     order, which is right for both. */
  function readItems(items) {
    var out = [];
    for (var i = items.length - 1; i >= 0; i--) { out.push(norm(items[i].s)); }
    return tidy(out.join(''));
  }

  function linesOf(items, tol) {
    tol = tol || 2.5;
    var sorted = (items || []).filter(function (it) { return it && typeof it.x === 'number' && typeof it.y === 'number'; })
      .slice().sort(function (a, b) { return b.y - a.y || a.x - b.x; });
    var lines = [];
    for (var i = 0; i < sorted.length; i++) {
      var it = sorted[i], line = null;
      for (var j = lines.length - 1; j >= 0 && j >= lines.length - 60; j--) {
        if (Math.abs(lines[j].y - it.y) <= tol) { line = lines[j]; break; }
      }
      if (!line) { line = { y: it.y, items: [] }; lines.push(line); }
      line.items.push(it);
    }
    lines.forEach(function (l) { l.items.sort(function (a, b) { return a.x - b.x; }); });
    lines.sort(function (a, b) { return b.y - a.y; });
    return lines;
  }

  function lineText(line) { return readItems(line.items); }

  /* which page a line belongs to: the page most of its glyphs came from */
  function pageOf(line) {
    var counts = {}, best = null, bn = 0;
    line.items.forEach(function (it) { if (it.p != null) { counts[it.p] = (counts[it.p] || 0) + 1; } });
    Object.keys(counts).forEach(function (k) { if (counts[k] > bn) { bn = counts[k]; best = +k; } });
    return best;
  }

  /* the words that name a column, in both reports */
  var HEADS = [
    ['idx', /^#|^م$|رقم|مسلسل/],
    ['date', /تاريخ/],
    ['note', /تفاصيل|بيان|وصف|ملاحظة|ملاحظات/],
    ['in', /دخل|وارد|أخذت|اخذت|مدين/],
    ['out', /مصروف|صادر|أعطيت|اعطيت|أعطت|دائن/],
    ['balance', /رصيد/]
  ];

  function wordsOf(line) {
    var groups = [], cur = null;
    line.items.forEach(function (it) {
      if (!tidy(norm(it.s))) { return; }
      if (cur && Math.abs(it.x - cur.x1) < 20) { cur.items.push(it); cur.x1 = it.x; }
      else { cur = { items: [it], x0: it.x, x1: it.x }; groups.push(cur); }
    });
    return groups.map(function (g) { return { text: readItems(g.items), x: (g.x0 + g.x1) / 2 }; });
  }

  function findHeader(lines) {
    var best = null, bestScore = 0;
    lines.forEach(function (l) {
      var score = 0;
      wordsOf(l).forEach(function (w) {
        HEADS.forEach(function (h) { if (h[1].test(w.text)) { score++; } });
      });
      if (score > bestScore) { bestScore = score; best = l; }
    });
    return bestScore >= 3 ? best : null;
  }

  function columnMap(headerLine) {
    var cols = [];
    wordsOf(headerLine).forEach(function (w) {
      for (var k = 0; k < HEADS.length; k++) {
        if (HEADS[k][1].test(w.text)) {
          for (var d = 0; d < cols.length; d++) { if (cols[d].role === HEADS[k][0]) { return; } }
          cols.push({ role: HEADS[k][0], x: w.x, word: w.text });
          return;
        }
      }
    });
    cols.sort(function (a, b) { return a.x - b.x; });
    /* the row number sits to the right of the last column and has no word of its own */
    if (cols.length && !cols.some(function (c) { return c.role === 'idx'; })) {
      cols.push({ role: 'idx', x: cols[cols.length - 1].x + 34, word: '#' });
    }
    return cols;
  }

  /* a cell is a run of glyphs with no wide gap inside it, so the runs are found first and each one
     is given to the nearest column. A column whose header word is short ("ملاحظة") is wider than
     its word, and this is what keeps the end of a long note in the note. */
  function cellsOf(line, cols) {
    var buckets = {};
    cols.forEach(function (c) { buckets[c.role] = []; });
    var runs = [], cur = null;
    line.items.forEach(function (it) {
      if (cur && it.x - cur.x1 <= 28) { cur.items.push(it); cur.x1 = it.x; }
      else { cur = { items: [it], x0: it.x, x1: it.x }; runs.push(cur); }
    });
    runs.forEach(function (run) {
      var mid = (run.x0 + run.x1) / 2, best = null, bd = 1e9;
      for (var i = 0; i < cols.length; i++) {
        var d = Math.abs(mid - cols[i].x);
        if (d < bd) { bd = d; best = cols[i]; }
      }
      if (best) { best = best.role; buckets[best] = buckets[best].concat(run.items); }
    });
    Object.keys(buckets).forEach(function (r) {
      buckets[r].sort(function (a, b) { return a.x - b.x; });
    });
    var cells = {};
    Object.keys(buckets).forEach(function (r) { cells[r] = readItems(buckets[r]); });
    return cells;
  }

  /* a number as either report prints it: 1200.0, 66536,00, 1.234,56 or 1,234.56 */
  function num(s) {
    var m = String(s || '').match(/\d[\d.,\u0660-\u0669]*/);
    if (!m) { return null; }
    var t = m[0].replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    var hasDot = t.indexOf('.') >= 0, hasComma = t.indexOf(',') >= 0;
    if (hasDot && hasComma) {
      /* whichever comes last is the decimal point, the other one groups thousands */
      if (t.lastIndexOf(',') > t.lastIndexOf('.')) { t = t.replace(/\./g, '').replace(',', '.'); }
      else { t = t.replace(/,/g, ''); }
    } else if (hasComma) {
      var tail = t.slice(t.lastIndexOf(',') + 1);
      /* one comma with one or two digits after it is a decimal comma, anything else is grouping */
      if (/^\d{1,2}$/.test(tail)) { t = t.replace(/,/g, '.'); }
      else { t = t.replace(/,/g, ''); }
    }
    var v = parseFloat(t);
    return isNaN(v) ? null : v;
  }

  function afterLabel(text, re) {
    var m = String(text || '').match(re);
    if (!m) { return null; }
    return num(String(text).slice(m.index + m[0].length));
  }

  /* dd/mm/yyyy with an optional time, or a plain yyyy-mm-dd */
  function dateOf(cell) {
    var s = String(cell || '');
    var iso = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    var dmy = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    var t = s.match(/(\d{1,2}):(\d{2})/);
    var ap = /ص/.test(s) ? 'am' : (/م/.test(s) ? 'pm' : '');
    var yy, mm, dd;
    if (iso) { yy = +iso[1]; mm = +iso[2]; dd = +iso[3]; }
    else if (dmy) { dd = +dmy[1]; mm = +dmy[2]; yy = +dmy[3]; }
    else { return { date: '', time: '' }; }
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) { return { date: '', time: '' }; }
    var date = yy + '-' + (mm < 10 ? '0' : '') + mm + '-' + (dd < 10 ? '0' : '') + dd;
    var hh = t ? +t[1] : null, mi = t ? +t[2] : null;
    if (hh != null && ap === 'pm' && hh < 12) { hh += 12; }
    if (hh != null && ap === 'am' && hh === 12) { hh = 0; }
    var time = hh == null ? '' : ((hh < 10 ? '0' : '') + hh + ':' + (mi < 10 ? '0' : '') + mi);
    return { date: date, time: time };
  }

  /* walk the rows in one order, following the running balance; returns how many links broke */
  function chainWalk(rows, opening) {
    var breaks = 0, running = opening == null ? null : opening;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.amount == null || !r.dir || r.balance == null) { continue; }
      if (running == null) { running = r.balance; continue; }
      var want = running + (r.dir === 'in' ? r.amount : -r.amount);
      if (Math.abs(want - r.balance) <= TOL) { running = r.balance; }
      else if (Math.abs(want + r.balance) <= TOL) {
        /* the report printed the balance without its minus sign (it happens when an account
           crosses zero), so the value is right but the sign is not: keep the computed one */
        running = want;
      } else { breaks++; running = r.balance; }
    }
    return breaks;
  }

  /* items of every page (in reading order, page by page) -> the report */
  K.pdfReport = function (items) {
    var lines = linesOf(items || []);
    lines.forEach(function (l) { l.page = pageOf(l); });
    /* every page of these reports lays its table out at its own x, so each page is measured on
       its own header; a page that repeats no header keeps the columns of the page before it */
    var byPage = {}, order = [];
    lines.forEach(function (l) {
      var k = l.page == null ? 0 : l.page;
      if (!byPage[k]) { byPage[k] = []; order.push(k); }
      byPage[k].push(l);
    });
    order.sort(function (a, b) { return a - b; });
    var colsOfPage = {}, first = null, prevCols = null;
    order.forEach(function (k) {
      var h = findHeader(byPage[k]);
      if (h) {
        var c = columnMap(h);
        colsOfPage[k] = { header: h, cols: c };
        prevCols = colsOfPage[k];
        if (!first) { first = { page: k, header: h, cols: c }; }
      } else if (prevCols) {
        colsOfPage[k] = { header: null, cols: prevCols.cols };
      }
    });
    if (!first) { return { ok: false, why: 'noheader', rows: [] }; }
    var cols = first.cols;
    var roles = cols.map(function (c) { return c.role; });
    if (roles.indexOf('balance') < 0 || (roles.indexOf('in') < 0 && roles.indexOf('out') < 0)) {
      return { ok: false, why: 'nocols', rows: [], cols: roles };
    }
    var headerY = first.header.y;

    var head = { name: '', party: '', phone: '', from: '', to: '', title: '',
                 income: null, expense: null, balance: null, count: null, opening: null };
    lines.forEach(function (l) {
      if (l.y <= headerY + 1) { return; }
      var t = lineText(l), m;
      if (!head.phone && (m = t.match(/(\+?\d{9,15})/))) { head.phone = m[1]; }
      if (!head.title && /تقرير|كشف|سجل/.test(t) && !/تم إنشاء/.test(t)) { head.title = t; }
      if (!head.party && (m = t.match(/(?:مورد|عميل|حساب)\s*[:：]\s*([^:：]{1,40})/))) {
        /* the name runs from the colon to the next label on the card, and may be Arabic, Latin or
           digits ("USD Bank", "حكيم") - it is the account, unlike the owner's name at the top */
        head.party = tidy(m[1]
          .replace(/(رصيد|عدد|الدخل|المصروف|أخذت|اخذت|أعطيت|اعطيت|الرصيد|الانطلاقة).*$/, '')
          .replace(/[\s:：]+$/, ''));
      }
      if (!head.name && /^[A-Za-z\u0621-\u064A][A-Za-z\u0621-\u064A\s.]{1,40}$/.test(t) &&
          !/تقرير|تم إنشاء|الصفحة|خدمة|للتواصل|سجل|مورد|عميل/.test(t)) { head.name = t; }
      if (!head.from && (m = t.match(/من\s*(\d{1,2})\s*([\u0621-\u064A]+)\s*(\d{4})\s*(?:الى|إلى|to)\s*(\d{1,2})\s*([\u0621-\u064A]+)\s*(\d{4})/))) {
        head.from = m[1] + ' ' + m[2] + ' ' + m[3];
        head.to = m[4] + ' ' + m[5] + ' ' + m[6];
      }
      if (head.opening == null && /الانطلاقة|الافتتاحي|الافتتاحية|opening/i.test(t)) {
        head.opening = afterLabel(t, /الانطلاقة|الافتتاحي|الافتتاحية|opening/i);
      }
      if (head.income == null && (m = afterLabel(t, /الدخل|الإيراد|الايراد|أخذت|اخذت/)) != null) { head.income = m; }
      if (head.expense == null && (m = afterLabel(t, /المصروف|المصروفات|أعطيت|اعطيت/)) != null) { head.expense = m; }
      if (head.balance == null && (m = afterLabel(t, /الرصيد/)) != null) { head.balance = m; }
      if (head.count == null && (m = afterLabel(t, /عدد\s*المعام/)) != null) { head.count = m; }
    });

    /* the table: a line with a date is a movement; a total line has no date and is dropped */
    var rows = [], skipped = 0;
    lines.forEach(function (l) {
      var k = l.page == null ? 0 : l.page;
      var info = colsOfPage[k];
      if (!info) { return; }
      var top = info.header ? info.header.y : headerY;
      if (l.y >= top - 1) { return; }
      var c = cellsOf(l, info.cols);
      var d = dateOf(c.date);
      if (/إجمالي|اجمالي|المجموع|مجموع|total/i.test(c.note || '')) { skipped++; return; }
      var aIn = num(c.in), aOut = num(c.out);
      var idx = num(c.idx);
      var hasMoney = aIn != null || aOut != null;
      /* a line with no date is a total, a summary or a footer - unless it carries an amount and its
         own row number, which is a movement whose date the report simply does not print. That one is
         kept with an empty date and marked: a blank the user fills beats a movement that vanishes. */
      if (!d.date && (!hasMoney || idx == null)) { skipped++; return; }
      rows.push({
        idx: idx, date: d.date, time: d.time, note: tidy(c.note || ''),
        dir: aIn != null ? 'in' : (aOut != null ? 'out' : ''),
        amount: aIn != null ? aIn : aOut, balance: num(c.balance), low: d.date ? [] : ['date']
      });
    });

    /* which way the report runs: the cash book prints the newest movement first, the supplier
       account prints the oldest first, so both orders are tried and the one that adds up wins */
    var asRead = chainWalk(rows, head.opening);
    var reversed = chainWalk(rows.slice().reverse(), head.opening);
    var oldestFirst = asRead <= reversed;
    var broken = Math.min(asRead, reversed);
    var order = oldestFirst ? 'asc' : 'desc';
    /* the app keeps the newest movement first, whatever order the report printed */
    var chronological = oldestFirst ? rows.slice().reverse() : rows.slice();

    var sumIn = 0, sumOut = 0, untyped = 0;
    rows.forEach(function (r) {
      if (r.dir === 'in') { sumIn += r.amount || 0; }
      if (r.dir === 'out') { sumOut += r.amount || 0; }
      if (!r.dir) { untyped++; r.low.push('dir'); }
    });
    sumIn = Math.round(sumIn * 100) / 100;
    sumOut = Math.round(sumOut * 100) / 100;

    var checks = [
      { what: 'count', ok: head.count == null || head.count === rows.length, want: head.count, got: rows.length },
      { what: 'income', ok: head.income == null || Math.abs(head.income - sumIn) <= TOL, want: head.income, got: sumIn },
      { what: 'expense', ok: head.expense == null || Math.abs(head.expense - sumOut) <= TOL, want: head.expense, got: sumOut },
      { what: 'chain', ok: rows.length < 2 || broken === 0, want: 0, got: broken }
    ];
    /* what makes a reading trustworthy is the report's own totals - the count, the money in and the
       money out. The balance chain is a second, finer check: a single row that does not chain is
       reported (the report itself sometimes prints a balance that does not follow) but it does not
       condemn a reading whose totals are exact. */
    var totalsOk = rows.length > 0 && untyped === 0 && checks.every(function (c) { return c.what === 'chain' || c.ok; });
    var verified = totalsOk;

    return {
      /* the name at the top of the report is the owner of the business, not an account, so the
         account name comes only from a counterparty the report names (مورد: حكيم) */
      ok: true, kind: 'pdf', name: head.name, party: head.party, nameLow: !head.party,
      phone: head.phone, title: head.title, from: head.from, to: head.to,
      order: order, opening: head.opening, checks: checks, verified: verified, broken: broken,
      skipped: skipped, untyped: untyped,
      sums: { income: head.income, expense: head.expense, balance: head.balance, count: head.count,
              sumIn: sumIn, sumOut: sumOut, rows: rows.length },
      rows: chronological
    };
  };

  /* the line the review page prints above the rows: what the rows add up to */
  K.pdfSumText = function (rep) {
    if (!rep || !rep.sums) { return ''; }
    var s = rep.sums;
    function f(v) { return v == null ? '-' : String(Math.round(v * 100) / 100); }
    return f(s.sumIn) + ' / ' + f(s.sumOut) + ' / ' + f(s.balance);
  };

  K.pdfLines = function (items) { return linesOf(items).map(lineText); };
})();
