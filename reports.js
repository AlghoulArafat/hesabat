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
  /* 2.21: the main accounts and the sub accounts are two separate reports (two files),
     so this takes the kind it is asked for. No kind = both, kept for any old caller. */
  K.specBalances = function (onlyKind) {
    var spec = head(K.t('pdfBalances') +
      (onlyKind ? ' — ' + K.t(onlyKind === 'customer' ? 'mainAccountsReport' : 'subAccountsReport') : ''));
    /* archived accounts are gone from the screen, so they are gone from here too, and
       gold is never listed twice: it has its own section below */
    ['customer', 'supplier'].filter(function (k) { return !onlyKind || k === onlyKind; }).forEach(function (kind) {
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
    /* 2.23: the accounts report is accounts only - the cash book has its own report */
    return spec;
  };

  /* ---------------- 2.23: the tab's totals page as a PDF ---------------- */
  K.specSummary = function (kind) {
    var isCust = kind === 'customer';
    var spec = head(K.t(isCust ? 'summaryMain' : 'summarySub'));
    var list = S.data.parties.filter(function (p) { return p.kind === kind && !p.archived; });
    var split = K.kindSplit(kind, null, list);
    var curs = Object.keys(split).sort(function (a, b) { return K.curOrder(a) - K.curOrder(b); });
    var boxes = [];
    /* 2.42: the same two figures the screen shows - «متاح» (the positive balances) and
       «مطلوب» (the negative ones), never the flow net that used to sit here labelled وارد */
    curs.forEach(function (c) {
      boxes.push({ label: K.t('cardAvail') + ' ' + K.curName(c), value: K.num(split[c].pos, c), color: 'green' });
      boxes.push({ label: K.t('cardDue') + ' ' + K.curName(c), value: K.num(-Math.abs(split[c].neg), c), color: 'red' });
    });
    spec.blocks.push(boxes.length ? { type: 'boxes', items: boxes } : { type: 'note', text: K.t('reportEmpty') });
    var items = [];
    list.forEach(function (p) { K.entriesLive(p.id).forEach(function (e) { items.push({ p: p, e: e }); }); });
    items.sort(function (a, b) {
      if (a.e.date === b.e.date) { return (b.e.ts || 0) - (a.e.ts || 0); }
      return a.e.date < b.e.date ? 1 : -1;
    });
    spec.blocks.push({ type: 'section', title: K.t('allMovements') + ' (' + items.length + ')' });
    if (!items.length) { spec.blocks.push({ type: 'note', text: K.t('reportEmpty') }); return spec; }
    spec.blocks.push({
      type: 'table',
      cols: [
        { title: K.t('name'), w: 2.2 },
        { title: K.t('date'), w: 1.6 },
        { title: K.t('note'), w: 2.0 },
        { title: K.t('amount'), w: 1.5, align: 'end' },
        { title: K.t('currency'), w: 1.3 }
      ],
      rows: items.map(function (it) {
        var e = it.e, cur = e.cur || it.p.cur || 'EGP';
        return [it.p.name, K.fmtDate(e.date) + ' ' + K.hhmm(e.ts), e.note || '',
          (e.type === 'payment' ? '- ' : '+ ') + K.num(e.amount, cur), K.curName(cur)];
      })
    });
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
    /* 2.21: one block per currency - its own movements, its own income / expense / net.
       No currency is ever added to another one. */
    var curs = [];
    items.forEach(function (c) {
      var cur = c.cur || 'EGP';
      if (curs.indexOf(cur) < 0) { curs.push(cur); }
    });
    curs.sort(function (a, b) { return K.curOrder(a) - K.curOrder(b); });
    curs.forEach(function (cur) {
      var mine = items.filter(function (c) { return (c.cur || 'EGP') === cur; });
      var tin = 0, tout = 0;
      var rows = mine.map(function (c) {
        var amt = Number(c.amount) || 0;
        if (c.type === 'expense') { tout += amt; } else { tin += amt; }
        return [
          K.fmtDate(c.date), c.note || '-',
          c.type === 'expense' ? '' : K.num(amt, cur),
          c.type === 'expense' ? K.num(amt, cur) : ''
        ];
      });
      spec.blocks.push({ type: 'section', title: K.curName(cur) + ' (' + mine.length + ')' });
      spec.blocks.push({
        type: 'boxes',
        items: [
          { label: K.t('income'), value: K.num(tin, cur), color: 'green' },
          { label: K.t('expense'), value: K.num(tout, cur), color: 'red' },
          { label: K.t('net'), value: K.num(tin - tout, cur), color: (tin - tout) >= 0 ? 'green' : 'red' }
        ]
      });
      spec.blocks.push({
        type: 'table',
        cols: [
          { title: K.t('date'), w: 1.4, align: 'end' },
          { title: K.t('note'), w: 3.6 },
          { title: K.t('income'), w: 1.5, align: 'end' },
          { title: K.t('expense'), w: 1.5, align: 'end' }
        ],
        rows: rows
      });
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


  /* ================= 2.38: the period report =================
     One place that reads the book, so the screen and any later export agree. The numbers come
     from the same entries the book draws - never from a second copy. */
  K.repDefaults = function () {
    if (!S.rep) { S.rep = { from: '', to: '', quick: 'month', acct: 'all', type: 'all' }; }
    return S.rep;
  };

  function isoDate(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  /* the four shortcuts, worked out from today's date */
  K.repQuickRange = function (q) {
    var t = new Date(), y = t.getFullYear(), m = t.getMonth();
    if (q === 'month') { return [isoDate(new Date(y, m, 1)), isoDate(new Date(y, m + 1, 0))]; }
    if (q === 'last') { return [isoDate(new Date(y, m - 1, 1)), isoDate(new Date(y, m, 0))]; }
    if (q === 'last3') { return [isoDate(new Date(y, m - 2, 1)), isoDate(new Date(y, m + 1, 0))]; }
    if (q === 'ytd') { return [isoDate(new Date(y, 0, 1)), isoDate(new Date(y, m + 1, 0))]; }
    return null;
  };

  K.repRows = function () {
    var r = K.repDefaults();
    var kindOf = {};
    (S.data.parties || []).forEach(function (p) { kindOf[p.id] = p.kind; });
    return (S.data.entries || []).filter(function (e) {
      if (e.archived) { return false; }
      var d = e.date || '';
      if (r.from && d < r.from) { return false; }
      if (r.to && d > r.to) { return false; }
      if (r.acct !== 'all' && kindOf[e.pid] !== r.acct) { return false; }
      if (r.type !== 'all' && e.type !== r.type) { return false; }
      return true;
    });
  };

  /* ================= 2.39: units are never added together =================
     The book keeps pounds, dollars and grams of gold in the same list. One total across them
     would be a number with no meaning, so every sum here is per unit; only the movement count
     runs across all of them. */
  K.repUnits = function (rows) {
    var all = rows || K.repRows();
    var base = S.data.settings.cur || 'EGP';
    var map = {}, order = [];
    all.forEach(function (e) {
      var c = K.entryCur(e);
      if (!map[c]) { map[c] = { code: c, n: 0, in: 0, out: 0 }; order.push(c); }
      var v = Number(e.amount) || 0;
      if (e.type === 'payment') { map[c].out += v; } else { map[c].in += v; }
      map[c].n++;
    });
    order.sort(function (a, b) {
      if (map[b].n !== map[a].n) { return map[b].n - map[a].n; }
      return (map[b].in + map[b].out) - (map[a].in + map[a].out);
    });
    return order.map(function (k) { return map[k]; });
  };
  /* the unit the chart and the exports follow: the one he picked, else the busiest in the period */
  K.repUnitSel = function (units) {
    var r = K.repDefaults();
    var ok = false;
    (units || []).forEach(function (u) { if (u.code === r.unit) { ok = true; } });
    if (!ok) { r.unit = (units && units.length) ? units[0].code : (S.data.settings.cur || 'EGP'); }
    return r.unit;
  };

  /* the summary and the chart buckets for one unit, computed once per render */
  K.repSummary = function (code) {
    var r = K.repDefaults();
    var base = S.data.settings.cur || 'EGP';
    var rows = K.repRows();
    var units = K.repUnits(rows);
    var sel = code || K.repUnitSel(units);
    var mine = rows.filter(function (e) { return K.entryCur(e) === sel; });
    var inSum = 0, outSum = 0;
    mine.forEach(function (e) {
      var v = Number(e.amount) || 0;
      if (e.type === 'payment') { outSum += v; } else { inSum += v; }
    });
    /* by day for a short period, by month once it gets long */
    var byMonth = false;
    if (r.from && r.to) {
      var d1 = new Date(r.from + 'T00:00:00'), d2 = new Date(r.to + 'T00:00:00');
      byMonth = (Math.round((d2 - d1) / 86400000) + 1) > 62;
    }
    var buckets = {}, order = [];
    mine.forEach(function (e) {
      var key = byMonth ? (e.date || '').slice(0, 7) : (e.date || '');
      if (!buckets[key]) { buckets[key] = { key: key, in: 0, out: 0 }; order.push(key); }
      var v = Number(e.amount) || 0;
      if (e.type === 'payment') { buckets[key].out += v; } else { buckets[key].in += v; }
    });
    order.sort();
    var list = order.map(function (k) { return buckets[k]; });
    var max = 0;
    list.forEach(function (b) { max = Math.max(max, b.in, b.out); });
    return { unit: sel, units: units, mixed: units.length > 1, inSum: inSum, outSum: outSum,
             net: inSum - outSum, count: mine.length, totalCount: rows.length,
             buckets: list, max: max, byMonth: byMonth };
  };

  function barPct(v, max) {
    if (!max || v <= 0) { return 0; }
    return Math.max(3, Math.round((v / max) * 100));
  }

  /* 2.50: one calendar icon with its caption and the date it holds - the range is two of these */
  function datePick(id, capKey, iso) {
    return '<div class="datepick-wrap">' +
      '<span class="cap">' + K.t(capKey) + '</span>' +
      '<button type="button" class="datepick" data-act="rep-pick" data-for="' + id + '" aria-label="' +
      K.esc(K.t(capKey) + ' \u00b7 ' + (K.fmtDate(iso) || '')) + '">' + K.ic('cal', 18) +
      '<span class="val">' + K.esc(K.fmtDate(iso) || '-') + '</span></button>' +
      '<input id="' + id + '-native" class="datenative" type="date" tabindex="-1" aria-hidden="true" value="' +
      K.esc(iso || '') + '"></div>';
  }

  K.views.period = function () {
    var r = K.repDefaults();
    var sum = K.repSummary();
    var sel = sum.unit, units = sum.units;
    var quick = [['month', 'thisMonth'], ['last', 'lastMonth'], ['last3', 'last3'],
                 ['ytd', 'ytd'], ['custom', 'custom']];
    var chips = '<div class="chips">' + quick.map(function (q) {
      return '<button class="chipbtn' + (r.quick === q[0] ? ' on' : '') + '" data-act="rep-quick" data-v="' +
        q[0] + '">' + K.t(q[1]) + '</button>';
    }).join('') + '</div>';

    /* 2.50: two icons, not two rows of typing - «من» and «إلى», each one opens the phone's own
       calendar and the date it gives is written beside the icon and applied at once */
    var dates = '<div class="rep-dates">' + datePick('rep-from', 'dateFrom', r.from) +
      datePick('rep-to', 'dateTo', r.to) + '</div>' +
      '<div class="rangedisp"><span class="ltrnum" dir="ltr">' + K.esc(K.fmtDate(r.from) || '-') +
      ' \u2014 ' + K.esc(K.fmtDate(r.to) || '-') + '</span></div>';

    var acct = '<div class="seg">' +
      [['all', 'kindAll'], ['customer', 'mainOnly'], ['supplier', 'subOnly']].map(function (a) {
        return '<button class="' + (r.acct === a[0] ? 'on' : '') + '" data-act="rep-acct" data-v="' +
          a[0] + '">' + K.t(a[1]) + '</button>';
      }).join('') + '</div>';
    var type = '<div class="seg">' +
      [['all', 'kindAll'], ['debt', 'typeIn'], ['payment', 'typeOut']].map(function (a) {
        return '<button class="' + (r.type === a[0] ? 'on' : '') + '" data-act="rep-type" data-v="' +
          a[0] + '">' + K.t(a[1]) + '</button>';
      }).join('') + '</div>';

    function rowIn(v, c) {
      return '<div class="rowsum"><span class="k">' + K.t('totalIn') + '</span>' +
        '<span class="v in">' + K.esc(K.money(v, c)) + '</span></div>';
    }
    function rowOut(v, c) {
      return '<div class="rowsum"><span class="k">' + K.t('totalOut') + '</span>' +
        '<span class="v out">' + K.esc(K.money(v, c)) + '</span></div>';
    }
    function rowNet(v, c) {
      return '<div class="rowsum total"><span class="k">' + K.t('net') + '</span>' +
        '<span class="v">' + K.esc(K.money(v, c)) + '</span></div>';
    }
    function rowCount(n) {
      return '<div class="rowsum"><span class="k">' + K.t('moves') + '</span>' +
        '<span class="v num">' + K.int(n) + '</span></div>';
    }

    var sumCard;
    if (!sum.mixed) {
      sumCard = '<div class="card repsum">' + rowIn(sum.inSum, sel) + rowOut(sum.outSum, sel) +
        rowNet(sum.net, sel) + rowCount(sum.totalCount) + '</div>';
    } else {
      sumCard = '<div class="card repsum">' + units.map(function (u) {
        return '<div class="uniblk"><div class="unih"><b>' + K.esc(K.curName(u.code)) + '</b>' +
          '<span>' + K.int(u.n) + ' ' + K.t('movesShort') + '</span></div>' +
          rowIn(u.in, u.code) + rowOut(u.out, u.code) + rowNet(u.in - u.out, u.code) + '</div>';
      }).join('') + rowCount(sum.totalCount) +
        '<div class="uninote">' + K.t('mixedUnitsNote') + '</div></div>';
    }

    var chart;
    if (!sum.count) {
      chart = '<div class="card"><h3>' + K.t('chartTitle') + (sum.mixed ? ' · ' + K.esc(K.curName(sel)) : '') +
        '</h3><div class="empty"><div class="big">' + K.ic('chart', 28) + '</div>' +
        '<p>' + K.t('noMovesPeriod') + '</p><span class="hint">' + K.t('noMovesPeriodHint') + '</span></div></div>';
    } else {
      chart = '<div class="card"><h3>' + K.t('chartTitle') + ' · ' + K.esc(K.curName(sel)) + ' · ' +
        K.t(sum.byMonth ? 'byMonth' : 'byDay') + '</h3>' + unitChips(sum) +
        '<div class="chart" role="img" aria-label="' + K.esc(K.t('chartTitle') + ' ' + K.curName(sel)) + '">' +
        '<div class="bars">' + sum.buckets.map(function (b) {
          var lbl = sum.byMonth ? b.key.slice(5) : String(Number(b.key.slice(8)));
          return '<div class="buck"><div class="pair">' +
            '<i class="bin" style="height:' + barPct(b.in, sum.max) + '%"></i>' +
            '<i class="bout" style="height:' + barPct(b.out, sum.max) + '%"></i>' +
            '</div><span class="bl">' + K.esc(lbl) + '</span></div>';
        }).join('') + '</div>' +
        '<div class="legend"><span><i class="sw in"></i>' + K.t('typeIn') + '</span>' +
        '<span><i class="sw out"></i>' + K.t('typeOut') + '</span></div></div></div>';
    }

    var exports = '<div class="two repexport">' +
      '<button class="btn" data-act="pdf-period">' + K.ic('download', 16) + ' ' + K.t('pdf') + '</button>' +
      '<button class="btn" data-act="xlsx-period">' + K.ic('download', 16) + ' ' + K.t('excel') + '</button></div>';

    var body = '<div class="card"><h3>' + K.t('period') + '</h3>' + chips + dates + '</div>' +
      '<div class="card"><h3>' + K.t('account') + '</h3>' + acct +
      '<h3 style="margin-top:12px">' + K.t('moveType') + '</h3>' + type + '</div>' +
      sumCard + exports + chart;

    return {
      top: '<button class="circle ghost" data-act="back">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.t('periodReport') + '</h1>' +
        '<span class="sub"><span class="ltrnum" dir="ltr">' +
        K.esc((r.from ? K.fmtDate(r.from) : '…') + ' — ' + (r.to ? K.fmtDate(r.to) : '…')) +
        '</span></span></div></div>',
      body: body,
      nav: false
    };
  };

  /* the unit chips, only when the period holds more than one unit */
  function unitChips(sum) {
    if (!sum.mixed) { return ''; }
    return '<div class="chips">' + sum.units.map(function (u) {
      return '<button class="chipbtn' + (u.code === sum.unit ? ' on' : '') + '" data-act="rep-unit" data-v="' +
        u.code + '">' + K.esc(K.curName(u.code)) + '</button>';
    }).join('') + '</div>';
  }

  /* ================= 2.39: the period report leaves the phone =================
     Both files are drawn from K.repRows() and K.repSummary(), the same two functions the
     screen draws, and split by unit exactly like the screen, so a printed page can never
     disagree with what the man just saw - and no unit is ever added to another. */
  function repPeriodLabel() {
    var r = K.repDefaults();
    return (r.from ? K.fmtDate(r.from) : '…') + ' — ' + (r.to ? K.fmtDate(r.to) : '…');
  }
  /* 2.51: the plain text form, for the file names and the printed reports */
  K.repPeriodLabel = repPeriodLabel;
  function repFilterLabel() {
    var r = K.repDefaults();
    var a = r.acct === 'customer' ? K.t('mainOnly') : (r.acct === 'supplier' ? K.t('subOnly') : K.t('kindAll'));
    var t = r.type === 'debt' ? K.t('typeIn') : (r.type === 'payment' ? K.t('typeOut') : K.t('kindAll'));
    return K.t('account') + ': ' + a + ' · ' + K.t('moveType') + ': ' + t;
  }
  function repRowsOf(code) {
    var base = S.data.settings.cur || 'EGP';
    return K.repRows().filter(function (e) { return K.entryCur(e) === code; })
      .sort(function (a, b) {
        if (a.date === b.date) { return (b.ts || 0) - (a.ts || 0); }
        return a.date < b.date ? 1 : -1;
      });
  }
  /* the rows of one unit, as report cells */
  function repTableRows(code) {
    return repRowsOf(code).map(function (e) {
      var p = K.party(e.pid) || { name: '—' };
      var out = e.type === 'payment';
      return [K.fmtDate(e.date), p.name, K.t(out ? 'typeOut' : 'typeIn'),
              (out ? '-' : '+') + K.num(Number(e.amount) || 0, code), e.note || '-'];
    });
  }
  /* per-account totals inside one unit, from the same rows */
  function repByAccount(code) {
    var map = {}, order = [];
    repRowsOf(code).forEach(function (e) {
      var p = K.party(e.pid) || { name: '—' };
      var k = p.id || p.name;
      if (!map[k]) { map[k] = { name: p.name, in: 0, out: 0, n: 0 }; order.push(k); }
      var v = Number(e.amount) || 0;
      if (e.type === 'payment') { map[k].out += v; } else { map[k].in += v; }
      map[k].n++;
    });
    order.sort(function (a, b) { return (map[b].in + map[b].out) - (map[a].in + map[a].out); });
    return order.map(function (k) { return map[k]; });
  }

  K.specPeriod = function () {
    var sum = K.repSummary();
    var spec = head(K.t('periodReport'));
    spec.meta = K.t('generatedOn') + ': ' + K.fmtDate(K.today()) + ' · ' + repPeriodLabel();
    spec.blocks.push({ type: 'note', text: repPeriodLabel() + ' · ' + repFilterLabel() });
    var units = sum.units.length ? sum.units : [{ code: sum.unit, n: 0, in: 0, out: 0 }];
    units.forEach(function (u) {
      var c = u.code, sym = K.curSym(c);
      spec.blocks.push({ type: 'section', title: K.curName(c) + ' (' + K.int(u.n) + ')' });
      spec.blocks.push({
        type: 'boxes',
        items: [
          { label: K.t('totalIn') + ' ' + sym, value: K.num(u.in, c), color: 'green' },
          { label: K.t('totalOut') + ' ' + sym, value: K.num(u.out, c), color: 'red' },
          { label: K.t('net') + ' ' + sym, value: K.num(u.in - u.out, c), color: (u.in - u.out) >= 0 ? 'green' : 'red' },
          { label: K.t('moves'), value: K.int(u.n) }
        ]
      });
      var acc = repByAccount(c);
      if (acc.length) {
        spec.blocks.push({
          type: 'table',
          cols: [
            { title: K.t('account'), w: 3.0 },
            { title: K.t('typeIn'), w: 1.5, align: 'end' },
            { title: K.t('typeOut'), w: 1.5, align: 'end' },
            { title: K.t('net'), w: 1.5, align: 'end' },
            { title: K.t('moves'), w: 1.0, align: 'end' }
          ],
          rows: acc.map(function (a) {
            return [a.name, K.num(a.in, c), K.num(a.out, c), K.num(a.in - a.out, c), K.int(a.n)];
          }),
          footer: [K.t('totals'), K.num(u.in, c), K.num(u.out, c), K.num(u.in - u.out, c), K.int(u.n)]
        });
      }
      var rows = repTableRows(c);
      spec.blocks.push({ type: 'section', title: K.t('movements') + ' · ' + K.curName(c) + ' (' + K.int(rows.length) + ')' });
      spec.blocks.push({
        type: 'table',
        cols: [
          { title: K.t('date'), w: 1.4, align: 'end' },
          { title: K.t('account'), w: 2.4 },
          { title: K.t('type'), w: 1.2 },
          { title: K.t('amount') + ' (' + sym + ')', w: 1.9, align: 'end' },
          { title: K.t('note'), w: 2.6 }
        ],
        rows: rows.length ? rows : [[K.fmtDate(K.today()), K.t('noMovesPeriod'), '', '', '']],
        footer: [K.t('totals'), '', '', K.num(u.in - u.out, c), K.int(u.n)]
      });
    });
    spec.blocks.push({ type: 'note', text: K.t('movesAllUnits') + ': ' + K.int(sum.totalCount) +
      (sum.mixed ? ' · ' + K.t('mixedUnitsNote') : '') });
    return spec;
  };
  K.actions['pdf-period'] = function () {
    K.openReport(K.specPeriod(), K.fileName(K.t('periodReport') + ' ' + repPeriodLabel().replace(/[\/ ]/g, '-'), '.pdf'));
  };
  K.actions['xlsx-period'] = function () {
    if (!K.N) { K.toast('no native', true); return; }
    if (!window.KXlsx) { K.logErr('xlsx', 'missing'); K.toast(K.t('exportFailed'), true); return; }
    if (S.exporting) { return; }
    var sum = K.repSummary();
    var units = sum.units.length ? sum.units : [{ code: sum.unit, n: 0, in: 0, out: 0 }];
    var head1 = [[K.t('periodReport')], [repPeriodLabel()], [repFilterLabel()], [],
      [K.t('unit'), K.t('totalIn'), K.t('totalOut'), K.t('net'), K.t('moves')]];
    units.forEach(function (u) {
      head1.push([K.curName(u.code), u.in, u.out, u.in - u.out, u.n]);
    });
    head1.push([]);
    head1.push([K.t('movesAllUnits'), sum.totalCount]);
    if (sum.mixed) { head1.push([K.t('mixedUnitsNote')]); }
    var sheets = [{ name: K.t('totals'), rows: head1 }];
    units.forEach(function (u) {
      var t = [[K.t('date'), K.t('account'), K.t('type'), K.t('amount'), K.t('currency'), K.t('note')]];
      repRowsOf(u.code).forEach(function (e) {
        var p = K.party(e.pid) || { name: '—' };
        t.push([K.fmtDate(e.date), p.name, K.t(e.type === 'payment' ? 'typeOut' : 'typeIn'),
                Number(e.amount) || 0, K.curName(u.code), e.note || '']);
      });
      t.push([K.t('totals'), '', '', u.in - u.out, K.curName(u.code), '']);
      sheets.push({ name: K.curName(u.code), rows: t });
    });
    S.exporting = true;
    var bytes = window.KXlsx.build(sheets);
    var res = K.N.saveFile(window.KXlsx.toBase64(bytes),
      K.fileName(K.t('periodReport') + ' ' + repPeriodLabel().replace(/[\/ ]/g, '-'), '.xlsx'),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    if (res !== 'started') { S.exporting = false; K.logErr('xlsx', res); K.toast(K.t('exportFailed'), true); }
  };

  /* ---------------- html preview ---------------- */
  /* 2.36: the preview is its own document, so it carries the tokens it uses (same values as
     app.css) - the colours and the type steps stay named here too. */
  var PREVIEW_TOKENS = ':root{' +
    '--c-brand:#1a73e8;--c-brand-deep:#155fc0;--c-ok:#2e9e4f;--c-danger:#e5484d;' +
    '--c-line:#e6eefa;--c-line-3:#dbe7fa;--c-page:#eef3fb;--c-surface:#fff;' +
    '--c-surface-2:#f7faff;--c-surface-3:#f8fbff;--c-text:#152238;--c-text-3:#5b6f8c;' +
    '--fs-1:12px;--fs-2:14px;--fs-3:16px;--fs-4:18px;--fs-5:22px;--fs-6:28px}' +
    '@font-face{font-family:"Plex Arabic";font-weight:400;src:url("fonts/IBMPlexSansArabic-Regular.woff2") format("woff2")}' +
    '@font-face{font-family:"Plex Arabic";font-weight:600;src:url("fonts/IBMPlexSansArabic-SemiBold.woff2") format("woff2")}' +
    '@font-face{font-family:"Plex Arabic";font-weight:700;src:url("fonts/IBMPlexSansArabic-Bold.woff2") format("woff2")}';
  var CSS = PREVIEW_TOKENS + 'body{font-family:"Plex Arabic","Noto Naskh Arabic","Noto Sans Arabic",system-ui,"Segoe UI",Roboto,sans-serif;' +
    'font-size:var(--fs-1);color:var(--c-text);margin:0;padding:18px 16px 26px;background:var(--c-surface);-webkit-text-size-adjust:100%}' +
    '.rp-head{border-bottom:2px solid var(--c-brand);padding-bottom:9px;margin-bottom:14px}' +
    '.rp-brand{font-size:var(--fs-1);color:var(--c-brand);font-weight:600;letter-spacing:.3px}' +
    '.rp-head h1{font-size:var(--fs-3);margin:3px 0 3px}' +
    '.rp-meta{font-size:var(--fs-1);color:var(--c-text-3)}' +
    '.rp-sec{font-size:var(--fs-1);font-weight:700;color:var(--c-brand-deep);margin:16px 0 7px;padding-inline-start:8px;border-inline-start:3px solid var(--c-brand)}' +
    'table{width:100%;border-collapse:collapse;margin-bottom:8px}' +
    'th{background:var(--c-brand);color:var(--c-surface);font-size:var(--fs-1);font-weight:600;padding:6px;text-align:start}' +
    'td{padding:6px;border-bottom:1px solid var(--c-line);font-size:var(--fs-1);vertical-align:top}' +
    'tr:nth-child(even) td{background:var(--c-surface-2)}' +
    'tfoot td{font-weight:700;background:var(--c-page);border-top:1.5px solid var(--c-brand)}' +
    '.end{text-align:end}' +
    '.rp-boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:7px;margin:6px 0 10px}' +
    '.rp-box{border:1px solid var(--c-line-3);border-radius:8px;padding:7px 10px;background:var(--c-surface-3)}' +
    '.rp-box .l{font-size:var(--fs-1);color:var(--c-text-3);margin-bottom:2px}' +
    '.rp-box .v{font-size:var(--fs-1);font-weight:700;font-variant-numeric:tabular-nums}' +
    '.rp-note{font-size:var(--fs-1);color:var(--c-text-3);margin:4px 0 10px;line-height:1.6}';

  /* 2.51: a report line that carries a range of two dates gets the same isolation as the screen -
     inside an RTL line the two dates used to swap around the dash, so the newer one read first */
  function ltrRanges(escaped) {
    return String(escaped).replace(/(\d{1,2}\/\d{1,2}\/\d{4})\s*[\u2014\u2013-]\s*(\d{1,2}\/\d{1,2}\/\d{4})/g,
      '<span class="ltrnum" dir="ltr">$1 \u2014 $2</span>');
  }

  K.specHtml = function (spec) {
    var dir = spec.dir === 'ltr' ? 'ltr' : 'rtl';
    var out = '<!DOCTYPE html><html lang="' + (dir === 'rtl' ? 'ar' : 'en') + '" dir="' + dir + '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1"><style>' + CSS + '</style></head><body>' +
      '<div class="rp-head"><div class="rp-brand">' + K.esc(spec.brand) + '</div><h1>' + K.esc(spec.title) + '</h1>' +
      '<div class="rp-meta">' + ltrRanges(K.esc(spec.meta)) + '</div></div>';
    spec.blocks.forEach(function (b) {
      if (b.type === 'section') {
        out += '<div class="rp-sec">' + K.esc(b.title) + '</div>';
      } else if (b.type === 'note') {
        out += '<div class="rp-note">' + ltrRanges(K.esc(b.text)) + '</div>';
      } else if (b.type === 'boxes') {
        out += '<div class="rp-boxes">' + b.items.map(function (it) {
          var col = it.color === 'green' ? 'var(--c-ok)' : (it.color === 'red' ? 'var(--c-danger)' : 'var(--c-text)');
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
      '<button data-act="report-shot" class="shotbtn" aria-label="' + K.esc(K.t('shotReport')) + '">' +
      K.ic('camera', 18) + '</button>' +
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
  /* 2.49: the long image of the report, beside «حفظ PDF» */
  K.actions['report-shot'] = function () {
    if (!S.report) { return; }
    if (S.report.shotting) { return; }
    S.report.shotting = true;
    K.toast(K.t('shotWorking'));
    K.shotReport(S.report.spec, S.report.filename).then(function (out) {
      S.report.shotting = false;
      var b64 = String(out.data).split(',')[1] || '';
      if (!b64) { K.toast(K.t('shotFailed'), true); return; }
      if (K.N && K.N.saveImage) {
        var res = '';
        try { res = K.N.saveImage(b64, out.filename); } catch (e) { res = 'err:' + (e && e.message); }
        if (res === 'started' || res === 'ok') { K.toast(K.t('shotSaved')); }
        else { K.toast(K.t('shotFailed'), true); K.logErr('shot', res); }
        return;
      }
      var a = document.createElement('a');
      a.href = out.data;
      a.download = out.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      K.toast(K.t('shotSaved'));
    }, function (err) {
      S.report.shotting = false;
      K.logErr('shot', err && err.message);
      K.toast(K.t('shotFailed'), true);
    });
  };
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
  K.actions['pdf-balances'] = function (el) {
    var kind = el && el.getAttribute ? (el.getAttribute('data-kind') || '') : '';
    K.openReport(K.specBalances(kind || undefined),
      K.fileName(K.t('pdfBalances') + (kind ? ' ' + K.t(kind === 'customer' ? 'mainAccountsReport' : 'subAccountsReport') : ''), '.pdf'));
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

  K.actions['xlsx'] = function (el) {
    /* 2.21: the same split as the PDF - one workbook per account kind */
    var kind = el && el.getAttribute ? (el.getAttribute('data-kind') || '') : '';
    if (!K.N) { K.toast('no native', true); return; }
    if (!window.KXlsx) { K.logErr('xlsx', 'missing'); K.toast(K.t('exportFailed'), true); return; }
    /* balances: the balance column is a number, the state has its own column and the
       note is the account's real note; archived accounts are out, like on the screen */
    var bal = [[K.t('name'), K.t('phone'), K.t('accountType'), K.t('currency'), K.t('gave'),
      K.t('took'), K.t('balance'), K.t('state'), K.t('note')]];
    var tot = {};
    S.data.parties.forEach(function (p) {
      if (p.archived) { return; }
      if (kind && p.kind !== kind) { return; }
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
      if (kind && (!p || p.kind !== kind)) { return; }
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
    var goldP = S.data.parties.filter(function (p) {
      return !p.archived && (p.cur || 'EGP') === 'GOLD' && (!kind || p.kind === kind);
    });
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
    var res = K.N.saveFile(window.KXlsx.toBase64(bytes),
      K.fileName(kind ? K.t(kind === 'customer' ? 'mainAccountsReport' : 'subAccountsReport') : '', '.xlsx'),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    if (res !== 'started') { S.exporting = false; K.logErr('xlsx', res); K.toast(K.t('exportFailed'), true); }
  };
})();
