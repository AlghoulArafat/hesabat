/* Hesabat Personal - report specs, preview, PDF and Excel export */
(function () {
  'use strict';
  var K = window.K, S = K.S;

  function head(title) {
    return {
      title: title,
      brand: K.storeName() + ' · ' + K.t('appName'),
      meta: K.t('generatedOn') + ': ' + K.fmtDate(K.today()),
      dir: S.lang === 'ar' ? 'rtl' : 'ltr',
      blocks: []
    };
  }
  function sortedEntries() {
    return S.data.entries.slice().sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
  }

  /* ---------------- transactions log ---------------- */
  K.specTx = function (pid) {
    var spec = head(K.t('pdfTx'));
    /* archived movements are out of the reports, and so is anything outside the
       period that is on screen */
    var entries = sortedEntries().filter(function (e) { return !K.isArchived(e); });
    if (pid) { entries = entries.filter(function (e) { return e.pid === pid; }); }
    if (K.filtering()) { entries = entries.filter(function (e) { return K.monthMatches(e.date); }); }
    if (!entries.length) {
      spec.blocks.push({ type: 'note', text: K.t('reportEmpty') });
      return spec;
    }
    /* 2.12: one block per account, main accounts first then sub accounts. Two accounts are
       never merged in one table because they share a currency, and every block names the
       account and its type. */
    var parties = {};
    ['customer', 'supplier'].forEach(function (kind) {
      var kindEntries = entries.filter(function (e) {
        var p = K.party(e.pid);
        return p && p.kind === kind && !p.archived;
      });
      if (!kindEntries.length) { return; }
      var kindList = S.data.parties.filter(function (p) { return p.kind === kind && !p.archived; });
      spec.blocks.push({
        type: 'section',
        title: (kind === 'customer' ? K.t('customers') : K.t('suppliers')) + ' (' + kindList.length + ')'
      });
      kindList.forEach(function (p) {
        var mine = kindEntries.filter(function (e) { return e.pid === p.id; });
        if (!mine.length) { return; }
        var cur = p.cur || 'EGP';
        var rows = [], tin = 0, tout = 0;
        mine.forEach(function (e) {
          parties[p.id] = 1;
          var amt = Number(e.amount) || 0;
          var pay = e.type === 'payment';
          if (pay) { tout += amt; } else { tin += amt; }
          rows.push([
            K.fmtDate(e.date),
            p.name,
            e.note || '-',
            pay ? '' : K.num(amt, cur),
            pay ? K.num(amt, cur) : ''
          ]);
        });
        spec.blocks.push({
          type: 'section',
          title: p.name + ' · ' + K.t(kind === 'customer' ? 'mainAccount' : 'subAccount') +
            ' · ' + K.curName(cur)
        });
        spec.blocks.push({
          type: 'boxes',
          items: [
            { label: K.t('took') + ' ' + cur, value: K.num(tin, cur), color: 'green' },
            { label: K.t('gave') + ' ' + cur, value: K.num(tout, cur), color: 'red' },
            { label: K.t('net') + ' ' + cur, value: K.num(tin - tout, cur), color: (tin - tout) >= 0 ? 'green' : 'red' }
          ]
        });
        spec.blocks.push({
          type: 'table',
          cols: [
            { title: K.t('date'), w: 1.3, align: 'end' },
            { title: K.t('name'), w: 2.6 },
            { title: K.t('note'), w: 2.8 },
            { title: K.t('took'), w: 1.4, align: 'end' },
            { title: K.t('gave'), w: 1.4, align: 'end' }
          ],
          rows: rows,
          footer: [K.t('totals'), '', '', K.num(tin, cur), K.num(tout, cur)]
        });
      });
    });
    spec.blocks.unshift({
      type: 'boxes',
      items: [
        { label: K.t('txs'), value: String(entries.length) },
        { label: K.t('accountsN'), value: String(Object.keys(parties).length) }
      ]
    });
    if (K.filtering()) {
      spec.blocks.unshift({ type: 'note', text: K.t('periodLabel') + ': ' + K.rangeLabel() });
    }
    return spec;
  };

  /* ---------------- balances ---------------- */
  K.specBalances = function () {
    var spec = head(K.t('pdfBalances'));
    /* archived accounts are gone from the screen, so they are gone from here too, and
       gold is never listed twice: it has its own section below */
    ['customer', 'supplier'].forEach(function (kind) {
      var list = S.data.parties.filter(function (p) {
        return p.kind === kind && !p.archived && (p.cur || 'EGP') !== 'GOLD';
      });
      spec.blocks.push({
        type: 'section',
        title: (kind === 'customer' ? K.t('customers') : K.t('suppliers')) + ' (' + list.length + ')'
      });
      if (!list.length) { spec.blocks.push({ type: 'note', text: K.t('reportEmpty') }); return; }
      var isCust = kind === 'customer';
      /* 2.12: every account on its own row, with its type, and no total that adds the
         accounts of a currency together */
      var rows = [];
      list.forEach(function (p) {
        var c = p.cur || 'EGP';
        var b = K.partyBalance(p);
        var st = Math.abs(b) <= 0.004 ? K.t('settled') : (b > 0 ? K.t('mine') : K.t('onMe'));
        rows.push([p.name, p.phone || '', K.t(isCust ? 'mainAccount' : 'subAccount'),
          K.curName(c), K.num(b, c), st]);
      });
      spec.blocks.push({
        type: 'table',
        cols: [
          { title: K.t('name'), w: 2.4 },
          { title: K.t('phone'), w: 1.6, align: 'end' },
          { title: K.t('accountType'), w: 1.4 },
          { title: K.t('currency'), w: 1.4 },
          { title: K.t('balance'), w: 1.6, align: 'end' },
          { title: K.t('state'), w: 1.2 }
        ],
        rows: rows
      });
    });
    /* gold gets its own section: grams are never added to a currency */
    var goldParties = S.data.parties.filter(function (p) { return !p.archived && (p.cur || 'EGP') === 'GOLD'; });
    if (goldParties.length) {
      spec.blocks.push({ type: 'section', title: K.curName('GOLD') + ' (' + goldParties.length + ')' });
      var gCust = 0, gSup = 0;
      var goldRows = goldParties.map(function (p) {
        var b = K.partyBalance(p);
        var isC = p.kind === 'customer';
        if (isC) { gCust += b; } else { gSup += b; }
        var st = Math.abs(b) <= 0.004 ? K.t('settled') : (b > 0 ? K.t('mine') : K.t('onMe'));
        return [p.name, isC ? K.t('customers') : K.t('suppliers'), K.curName('GOLD'), K.num(b, 'GOLD'), st];
      });
      spec.blocks.push({
        type: 'boxes',
        items: [
          { label: K.t('customers') + ' ' + K.curSym('GOLD'), value: K.num(gCust, 'GOLD'), color: gCust >= 0 ? 'green' : 'red' },
          { label: K.t('suppliers') + ' ' + K.curSym('GOLD'), value: K.num(gSup, 'GOLD'), color: gSup >= 0 ? 'green' : 'red' }
        ]
      });
      spec.blocks.push({
        type: 'table',
        cols: [
          { title: K.t('name'), w: 2.6 },
          { title: K.t('type'), w: 1.4 },
          { title: K.t('currency'), w: 1.9 },
          { title: K.t('balance'), w: 1.6, align: 'end' },
          { title: K.t('state'), w: 1.4 }
        ],
        rows: goldRows
      });
    }
    /* the same cash-book numbers the cash screen shows: closed and archived out */
    var cash = K.cashTotals();
    spec.blocks.push({ type: 'section', title: K.t('cashBook') });
    var items = [];
    Object.keys(cash).forEach(function (c) {
      items.push({ label: K.t('income') + ' ' + c, value: K.num(cash[c].in), color: 'green' });
      items.push({ label: K.t('expense') + ' ' + c, value: K.num(cash[c].out), color: 'red' });
      items.push({ label: K.t('net') + ' ' + c, value: K.num(cash[c].in - cash[c].out),
        color: (cash[c].in - cash[c].out) >= 0 ? 'green' : 'red' });
    });
    spec.blocks.push(items.length ? { type: 'boxes', items: items } : { type: 'note', text: K.t('reportEmpty') });
    return spec;
  };

  /* ---------------- cash book ---------------- */
  K.specCash = function () {
    var spec = head(K.t('pdfCash'));
    var items = S.data.cash.slice().sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
    if (!items.length) {
      spec.blocks.push({ type: 'note', text: K.t('reportEmpty') });
      return spec;
    }
    var rows = [], tot = {};
    items.forEach(function (c) {
      var cur = c.cur || 'EGP';
      tot[cur] = tot[cur] || { in: 0, out: 0 };
      var amt = Number(c.amount) || 0;
      if (c.type === 'expense') { tot[cur].out += amt; } else { tot[cur].in += amt; }
      rows.push([
        K.fmtDate(c.date), K.curName(cur), c.note || '-',
        c.type === 'expense' ? '' : K.num(amt, cur),
        c.type === 'expense' ? K.num(amt, cur) : ''
      ]);
    });
    var boxes = [];
    Object.keys(tot).forEach(function (cur) {
      boxes.push({ label: K.t('income') + ' ' + cur, value: K.num(tot[cur].in, cur), color: 'green' });
      boxes.push({ label: K.t('expense') + ' ' + cur, value: K.num(tot[cur].out, cur), color: 'red' });
      boxes.push({ label: K.t('net') + ' ' + cur, value: K.num(tot[cur].in - tot[cur].out, cur),
        color: (tot[cur].in - tot[cur].out) >= 0 ? 'green' : 'red' });
    });
    spec.blocks.push({ type: 'boxes', items: boxes });
    spec.blocks.push({
      type: 'table',
      cols: [
        { title: K.t('date'), w: 1.4, align: 'end' },
        { title: K.t('currency'), w: 1.9 },
        { title: K.t('note'), w: 3.2 },
        { title: K.t('income'), w: 1.5, align: 'end' },
        { title: K.t('expense'), w: 1.5, align: 'end' }
      ],
      rows: rows
    });
    return spec;
  };

  /* ---------------- statement ---------------- */
  K.specStatement = function (pid) {
    var p = K.party(pid);
    if (!p) { return null; }
    var cur = p.cur || 'EGP';
    /* the statement is the document the customer receives: it must read the same live
       movements the balance does, never the archived ones */
    var entries = K.entriesLive(p.id).slice().sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
    var bal = K.partyBalance(p), run = 0, tin = 0, tout = 0;
    var rows = [];
    entries.forEach(function (e) {
      var amt = Number(e.amount) || 0;
      var pay = e.type === 'payment';
      if (pay) { tout += amt; run -= amt; } else { tin += amt; run += amt; }
      rows.push([K.fmtDate(e.date), pay ? K.num(amt, cur) : '', pay ? '' : K.num(amt, cur), K.num(run, cur), e.note || '-']);
    });
    var spec = head(K.t('partyStatementFor') + ' - ' + p.name);
    spec.blocks.push({
      type: 'note',
      text: K.t(p.kind === 'customer' ? 'mainAccount' : 'subAccount') + ' · ' + K.curName(cur) +
        (p.phone ? ' · ' + p.phone : '') + (p.note ? ' · ' + p.note : '')
    });
    spec.blocks.push({
      type: 'boxes',
      items: [
        { label: K.t('gave'), value: K.num(tout, cur), color: 'red' },
        { label: K.t('took'), value: K.num(tin, cur), color: 'green' },
        { label: K.t('balance') + ' · ' + K.t(Math.abs(bal) <= 0.004 ? 'settled' :
          (bal > 0 ? 'mine' : 'onMe')),
          value: K.num(Math.abs(bal), cur),
          color: K.balCls(bal) }
      ]
    });
    if (!entries.length) {
      spec.blocks.push({ type: 'note', text: K.t('reportEmpty') });
    } else {
      spec.blocks.push({ type: 'section', title: K.t('operations') + ' (' + entries.length + ')' });
      spec.blocks.push({
        type: 'table',
        cols: [
          { title: K.t('date'), w: 1.3, align: 'end' },
          { title: K.t('gave'), w: 1.3, align: 'end' },
          { title: K.t('took'), w: 1.3, align: 'end' },
          { title: K.t('balance'), w: 1.5, align: 'end' },
          { title: K.t('note'), w: 3.4 }
        ],
        rows: rows,
        footer: [K.t('balance'), K.num(tout, cur), K.num(tin, cur), K.num(bal, cur), '']
      });
    }
    return spec;
  };

  /* ---------------- closed folder report ---------------- */
  function closingById(id) {
    var cl = null;
    (S.data.closings || []).forEach(function (x) { if (x.id === id) { cl = x; } });
    return cl;
  }
  K.specClosing = function (id) {
    var cl = closingById(id) || { id: id, from: '', to: '', in: 0, out: 0, count: 0, cur: S.data.settings.cur || 'EGP' };
    var byCur = cl.byCur || {};
    var have = Object.keys(byCur);
    if (!have.length) {
      var one = cl.cur || 'EGP';
      byCur = {}; byCur[one] = { in: Number(cl.in) || 0, out: Number(cl.out) || 0 };
      have = [one];
    }
    var curs = K.CUR.map(function (x) { return x.code; }).filter(function (x) { return have.indexOf(x) >= 0; })
      .concat(have.filter(function (x) { return K.CUR.every(function (y) { return y.code !== x; }); }));
    var all = S.data.cash.filter(function (c) { return c.closingId === cl.id; });
    var spec = head(K.t('closingReport'));
    spec.blocks.push({
      type: 'note',
      text: K.t('closingFrom') + ' ' + K.fmtDate(cl.from) + ' · ' + K.t('closingTo') + ' ' + K.fmtDate(cl.to) +
        ' · ' + all.length + ' ' + K.t('closingCount')
    });
    var sumRows = curs.map(function (c) {
      var t = byCur[c] || { in: 0, out: 0 };
      var net = (Number(t.in) || 0) - (Number(t.out) || 0);
      return [K.curName(c), K.num(t.in || 0, c), K.num(t.out || 0, c), K.num(net, c)];
    });
    spec.blocks.push({
      type: 'table',
      cols: [
        { title: K.t('currency'), w: 2.2 },
        { title: K.t('income'), w: 1.6, align: 'end' },
        { title: K.t('expense'), w: 1.6, align: 'end' },
        { title: K.t('net'), w: 1.6, align: 'end' }
      ],
      rows: sumRows,
      footer: ['', '', '', '']
    });
    curs.forEach(function (c) {
      var items = all.filter(function (x) { return (x.cur || 'EGP') === c; })
        .sort(function (a, b) {
          if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
          return a.date < b.date ? -1 : 1;
        });
      if (!items.length) { return; }
      var tin = 0, tout = 0;
      var rows = items.map(function (x) {
        var exp = x.type === 'expense';
        var amt = Number(x.amount) || 0;
        if (exp) { tout += amt; } else { tin += amt; }
        return [K.fmtDate(x.date), K.t(exp ? 'expense' : 'income'), K.num(amt, c), x.note || '-'];
      });
      spec.blocks.push({ type: 'section', title: K.curName(c) + ' (' + items.length + ')' });
      spec.blocks.push({
        type: 'boxes',
        items: [
          { label: K.t('income') + ' ' + K.curSym(c), value: K.num(tin, c), color: 'green' },
          { label: K.t('expense') + ' ' + K.curSym(c), value: K.num(tout, c), color: 'red' },
          { label: K.t('net') + ' ' + K.curSym(c), value: K.num(tin - tout, c), color: (tin - tout) >= 0 ? 'green' : 'red' }
        ]
      });
      spec.blocks.push({
        type: 'table',
        cols: [
          { title: K.t('date'), w: 1.4, align: 'end' },
          { title: K.t('type'), w: 1.5 },
          { title: K.t('amount'), w: 1.7, align: 'end' },
          { title: K.t('note'), w: 3.9 }
        ],
        rows: rows,
        footer: [K.t('totals'), '', K.num(tin - tout), '']
      });
    });
    return spec;
  };
  K.actions['pdf-closing'] = function (el) {
    var id = el.getAttribute('data-id') || S.closingId;
    var cl = closingById(id);
    K.openReport(K.specClosing(id), K.fileName(K.t('closings') +
      ' ' + ((cl && cl.from) || K.today()) + ' ' + ((cl && cl.to) || K.today()), '.pdf'));
  };
  K.actions['xlsx-closing'] = function (el) {
    var id = el.getAttribute('data-id') || S.closingId;
    if (!K.N) { K.toast('no native', true); return; }
    if (!window.KXlsx) { K.logErr('xlsx', 'missing'); K.toast(K.t('exportFailed'), true); return; }
    var cl = closingById(id);
    var byCur = (cl && cl.byCur) || {};
    var have = Object.keys(byCur);
    if (!have.length) {
      var one = (cl && cl.cur) || S.data.settings.cur || 'EGP';
      byCur = {}; byCur[one] = { in: 0, out: 0 };
      have = [one];
    }
    var curs = K.CUR.map(function (x) { return x.code; }).filter(function (x) { return have.indexOf(x) >= 0; })
      .concat(have.filter(function (x) { return K.CUR.every(function (y) { return y.code !== x; }); }));
    var all = S.data.cash.filter(function (c) { return c.closingId === id; });
    var sum = [[K.t('currency'), K.t('income'), K.t('expense'), K.t('net'), K.t('closingCount')]];
    var sheets = [{ name: K.t('totals'), rows: sum }];
    curs.forEach(function (c) {
      var items = all.filter(function (x) { return (x.cur || 'EGP') === c; })
        .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      var tin = 0, tout = 0;
      var rows = [[K.t('date'), K.t('type'), K.t('amount'), K.t('currency'), K.t('note')]];
      items.forEach(function (x) {
        var exp = x.type === 'expense';
        var amt = Number(x.amount) || 0;
        if (exp) { tout += amt; } else { tin += amt; }
        rows.push([x.date, K.t(exp ? 'expense' : 'income'), amt, K.curName(c), x.note || '']);
      });
      if (!items.length) { return; }
      rows.push([K.t('totals'), K.t('income'), tin, c, '']);
      rows.push([K.t('totals'), K.t('expense'), tout, c, '']);
      rows.push([K.t('totals'), K.t('net'), tin - tout, c, '']);
      sum.push([K.curName(c), tin, tout, tin - tout, items.length]);
      sheets.push({ name: c, rows: rows });
    });
    if (S.exporting) { return; }
    S.exporting = true;
    var bytes = window.KXlsx.build(sheets);
    var res = K.N.saveFile(window.KXlsx.toBase64(bytes),
      K.fileName(K.t('closings') + ' ' + ((cl && cl.from) || K.today()), '.xlsx'),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    if (res !== 'started') { S.exporting = false; K.logErr('xlsx', res); K.toast(K.t('exportFailed'), true); }
  };

  /* ---------------- html preview ---------------- */
  var CSS = 'body{font-family:"Noto Naskh Arabic","Noto Sans Arabic",system-ui,"Segoe UI",Roboto,sans-serif;' +
    'font-size:11.5px;color:#152238;margin:0;padding:18px 16px 26px;background:#fff;-webkit-text-size-adjust:100%}' +
    '.rp-head{border-bottom:2px solid #1a73e8;padding-bottom:9px;margin-bottom:14px}' +
    '.rp-brand{font-size:10px;color:#1a73e8;font-weight:700;letter-spacing:.3px}' +
    '.rp-head h1{font-size:16px;margin:3px 0 3px}' +
    '.rp-meta{font-size:10.5px;color:#7c8dab}' +
    '.rp-sec{font-size:12.5px;font-weight:800;color:#155fc0;margin:16px 0 7px;padding-inline-start:8px;border-inline-start:3px solid #1a73e8}' +
    'table{width:100%;border-collapse:collapse;margin-bottom:8px}' +
    'th{background:#1a73e8;color:#fff;font-size:10px;font-weight:700;padding:6px;text-align:start}' +
    'td{padding:6px;border-bottom:1px solid #e6eefa;font-size:10.5px;vertical-align:top}' +
    'tr:nth-child(even) td{background:#f7faff}' +
    'tfoot td{font-weight:800;background:#eef3fb;border-top:1.5px solid #1a73e8}' +
    '.end{text-align:end}' +
    '.rp-boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:7px;margin:6px 0 10px}' +
    '.rp-box{border:1px solid #dbe7fa;border-radius:8px;padding:7px 10px;background:#f8fbff}' +
    '.rp-box .l{font-size:9.5px;color:#7c8dab;margin-bottom:2px}' +
    '.rp-box .v{font-size:12.5px;font-weight:800;font-variant-numeric:tabular-nums}' +
    '.rp-note{font-size:10.5px;color:#5b6f8c;margin:4px 0 10px;line-height:1.6}';

  K.specHtml = function (spec) {
    var dir = spec.dir === 'ltr' ? 'ltr' : 'rtl';
    var out = '<!DOCTYPE html><html lang="' + (dir === 'rtl' ? 'ar' : 'en') + '" dir="' + dir + '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1"><style>' + CSS + '</style></head><body>' +
      '<div class="rp-head"><div class="rp-brand">' + K.esc(spec.brand) + '</div><h1>' + K.esc(spec.title) + '</h1>' +
      '<div class="rp-meta">' + K.esc(spec.meta) + '</div></div>';
    spec.blocks.forEach(function (b) {
      if (b.type === 'section') {
        out += '<div class="rp-sec">' + K.esc(b.title) + '</div>';
      } else if (b.type === 'note') {
        out += '<div class="rp-note">' + K.esc(b.text) + '</div>';
      } else if (b.type === 'boxes') {
        out += '<div class="rp-boxes">' + b.items.map(function (it) {
          var col = it.color === 'green' ? '#2e9e4f' : (it.color === 'red' ? '#e5484d' : '#152238');
          return '<div class="rp-box"><div class="l">' + K.esc(it.label) + '</div>' +
            '<div class="v" style="color:' + col + '">' + K.esc(it.value) + '</div></div>';
        }).join('') + '</div>';
      } else if (b.type === 'table') {
        out += '<table><thead><tr>' + b.cols.map(function (c) {
          return '<th class="' + (c.align === 'end' ? 'end' : '') + '">' + K.esc(c.title) + '</th>';
        }).join('') + '</tr></thead><tbody>';
        b.rows.forEach(function (r) {
          out += '<tr>' + r.map(function (cell, i) {
            return '<td class="' + (b.cols[i] && b.cols[i].align === 'end' ? 'end' : '') + '">' + K.esc(cell) + '</td>';
          }).join('') + '</tr>';
        });
        out += '</tbody>';
        if (b.footer) {
          out += '<tfoot><tr>' + b.footer.map(function (cell, i) {
            return '<td class="' + (b.cols[i] && b.cols[i].align === 'end' ? 'end' : '') + '">' + K.esc(cell) + '</td>';
          }).join('') + '</tr></tfoot>';
        }
        out += '</table>';
      }
    });
    return out + '</body></html>';
  };

  /* ---------------- preview + export ---------------- */
  K.openReport = function (spec, filename) {
    K.closeSheet();
    K.closeReport();
    var wrap = document.createElement('div');
    wrap.className = 'preview';
    wrap.innerHTML = '<div class="bar"><span class="ttl">' + K.t('reportTitle') + '</span>' +
      '<button data-act="report-pdf">' + K.t('savePdf') + '</button>' +
      '<button data-act="report-close">✕</button></div><iframe id="report-frame"></iframe>';
    document.body.appendChild(wrap);
    document.getElementById('report-frame').setAttribute('srcdoc', K.specHtml(spec));
    S.report = { spec: spec, filename: filename, el: wrap };
  };
  K.closeReport = function () {
    if (S.report && S.report.el && S.report.el.parentNode) { S.report.el.parentNode.removeChild(S.report.el); }
    S.report = null;
  };

  K.actions['report-close'] = function () { K.closeReport(); };
  K.actions['report-pdf'] = function () {
    if (!S.report) { return; }
    if (!K.N) { K.toast('no native', true); return; }
    if (S.exporting) { return; }
    S.exporting = true;
    K.toast(K.t('exporting'));
    var res = K.N.exportPdf(JSON.stringify(S.report.spec), S.report.filename);
    if (res !== 'started') { S.exporting = false; K.logErr('pdf', res); K.toast(K.t('exportFailed'), true); }
  };
  K.actions['pdf-tx'] = function () {
    K.openReport(K.specTx(), K.fileName(K.t('pdfTx'), '.pdf'));
  };
  K.actions['pdf-balances'] = function () {
    K.openReport(K.specBalances(), K.fileName(K.t('pdfBalances'), '.pdf'));
  };
  K.actions['pdf-cash'] = function () {
    K.openReport(K.specCash(), K.fileName(K.t('pdfCash'), '.pdf'));
  };
  K.actions['pdf-statement'] = function (el) {
    var pid = el.getAttribute('data-pid') || S.partyId;
    var spec = K.specStatement(pid);
    if (!spec) { K.toast(K.t('noData'), true); return; }
    var p = K.party(pid);
    K.openReport(spec, K.fileName(K.t('pdfStatement') + ' ' + String(p ? p.name : ''), '.pdf'));
  };
  K.actions['pdf-statement-pick'] = function () {
    var sel = document.getElementById('stmt-party');
    if (!sel || !sel.value) { K.toast(K.t('pickPartyFirst'), true); return; }
    K.actions['pdf-statement']({ getAttribute: function () { return sel.value; } });
  };

  /* ---------------- excel ---------------- */
  function cellMoney(n, cur) { return { t: K.curDec(cur) === 3 ? 'money3' : 'money', v: Number(n) || 0 }; }
  function cellDate(iso) { return { t: 'date', v: iso }; }

  K.actions['xlsx'] = function () {
    if (!K.N) { K.toast('no native', true); return; }
    if (!window.KXlsx) { K.logErr('xlsx', 'missing'); K.toast(K.t('exportFailed'), true); return; }
    /* balances: the balance column is a number, the state has its own column and the
       note is the account's real note; archived accounts are out, like on the screen */
    var bal = [[K.t('name'), K.t('phone'), K.t('accountType'), K.t('currency'), K.t('gave'),
      K.t('took'), K.t('balance'), K.t('state'), K.t('note')]];
    var tot = {};
    S.data.parties.forEach(function (p) {
      if (p.archived) { return; }
      var cur = p.cur || 'EGP';
      var gave = 0, took = 0;
      K.entriesLive(p.id).forEach(function (e) {
        if (e.type === 'payment') { gave += Number(e.amount) || 0; } else { took += Number(e.amount) || 0; }
      });
      var b = K.partyBalance(p);
      var side = Math.abs(b) <= 0.004 ? K.t('settled')
        : (b > 0 ? K.t('mine') : K.t('onMe'));
      var tk = p.kind + '|' + cur;
      if (!tot[tk]) { tot[tk] = { kind: p.kind, cur: cur, gave: 0, took: 0, bal: 0, n: 0 }; }
      tot[tk].gave += gave; tot[tk].took += took; tot[tk].bal += b; tot[tk].n++;
      bal.push([p.name, p.phone || '', K.t(p.kind === 'customer' ? 'mainAccount' : 'subAccount'),
        K.curName(cur), cellMoney(gave, cur), cellMoney(took, cur), cellMoney(b, cur), side, p.note || '']);
    });
    /* 2.12: a total per account type per currency, never one total for both types */
    Object.keys(tot).forEach(function (tk) {
      var t = tot[tk];
      bal.push([K.t('totals'), '', K.t(t.kind === 'customer' ? 'mainAccount' : 'subAccount'),
        K.curName(t.cur), cellMoney(t.gave, t.cur), cellMoney(t.took, t.cur),
        cellMoney(t.bal, t.cur), t.n + ' ' + K.t('accountsN'), '']);
    });
    /* entries + cash with real dates so Excel can sort and filter by date */
    var ent = [[K.t('date'), K.t('name'), K.t('accountType'), K.t('type'), K.t('amount'),
      K.t('currency'), K.t('note')]];
    sortedEntries().forEach(function (e) {
      if (K.isArchived(e)) { return; }
      var p = K.party(e.pid);
      var cur = (p && p.cur) || 'EGP';
      ent.push([cellDate(e.date), p ? p.name : '',
        p ? K.t(p.kind === 'customer' ? 'mainAccount' : 'subAccount') : '',
        e.type === 'payment' ? K.t('gave') : K.t('took'),
        cellMoney(e.amount, cur), K.curName(cur), e.note || '']);
    });
    var csh = [[K.t('date'), K.t('type'), K.t('amount'), K.t('currency'), K.t('note')]];
    S.data.cash.filter(function (c) { return !K.isArchived(c) && !c.closingId; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })
      .forEach(function (c) {
        var cur = c.cur || 'EGP';
        csh.push([cellDate(c.date), c.type === 'expense' ? K.t('expense') : K.t('income'),
          cellMoney(c.amount, cur), K.curName(cur), c.note || '']);
      });
    var sheets = [
      { name: S.lang === 'ar' ? 'الأرصدة' : 'Balances', rows: bal },
      { name: S.lang === 'ar' ? 'الحركات' : 'Entries', rows: ent },
      { name: S.lang === 'ar' ? 'الصندوق' : 'Cash', rows: csh }
    ];
    var goldP = S.data.parties.filter(function (p) { return !p.archived && (p.cur || 'EGP') === 'GOLD'; });
    if (goldP.length) {
      var gs = [[K.t('name'), K.t('type'), K.t('currency'), K.t('took'), K.t('gave'), K.t('balance'), K.t('note')]];
      goldP.forEach(function (p) {
        var took = 0, gave = 0;
        K.entriesLive(p.id).forEach(function (e) {
          if (e.type === 'payment') { gave += Number(e.amount) || 0; } else { took += Number(e.amount) || 0; }
        });
        gs.push([p.name, p.kind === 'customer' ? K.t('customers') : K.t('suppliers'), K.curName('GOLD'),
          cellMoney(took, 'GOLD'), cellMoney(gave, 'GOLD'), cellMoney(K.partyBalance(p), 'GOLD'), p.note || '']);
      });
      sheets.push({ name: K.curName('GOLD'), rows: gs });
    }
    var bytes = window.KXlsx.build(sheets);
    if (S.exporting) { return; }
    S.exporting = true;
    var res = K.N.saveFile(window.KXlsx.toBase64(bytes), K.fileName('', '.xlsx'),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    if (res !== 'started') { S.exporting = false; K.logErr('xlsx', res); K.toast(K.t('exportFailed'), true); }
  };
})();
