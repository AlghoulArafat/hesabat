/* Hesabat Personal - views */
(function () {
  'use strict';
  var K = window.K, S = K.S;
  K.views = {};

  function eyeBtn() {
    return '<button class="circle ghost" data-act="toggle-hide">' + K.ic(S.hide ? 'eyeoff' : 'eye', 19) + '</button>';
  }
  function storeTop(sub) {
    return '<div class="who"><div class="txt"><h1>' + K.esc(K.storeName()) + '</h1>' +
      '<span class="sub">' + K.esc(sub) + '</span></div>' +
      '<span class="shop">' + K.ic('shop', 19) + '</span></div>' + eyeBtn();
  }
  /* currency chips: every currency on screen with its own balance, never summed */
  function cashTotalsFor(cur) {
    if (!S.month || S.month === 'all') { return K.cashTotals()[cur] || { in: 0, out: 0 }; }
    var t = { in: 0, out: 0 };
    S.data.cash.forEach(function (c) {
      if (K.isArchived(c) || c.closingId) { return; }
      if ((c.cur || 'EGP') !== cur) { return; }
      if (!monthMatches(c.date)) { return; }
      if (c.type === 'expense') { t.out += Number(c.amount) || 0; } else { t.in += Number(c.amount) || 0; }
    });
    return t;
  }
  function ccyChips(kind, rng) {
    var list = K.ccyList(kind || 'debts');
    var act = K.ccyActive(kind || 'debts');
    if (list.length < 2) { return ''; }
    return '<div class="ccy">' + list.map(function (c) {
      var bal;
      if (kind === 'cash') {
        var t = cashTotalsFor(c);
        bal = t.in - t.out;
      } else {
        var sp = K.kindSplit(S.tab, rng)[c] || { pos: 0, neg: 0 };
        bal = sp.pos - sp.neg;
      }
      return '<button class="' + (c === act ? 'on' : '') + '" data-act="set-ccy" data-v="' + c + '">' +
        '<span class="cs">' + K.esc(K.curSym(c)) + '</span>' +
        '<span class="cb">' + K.money(bal, c).replace(' ' + K.curSym(c), '') + '</span></button>';
    }).join('') + '</div>';
  }
  function monthChip() {
    var on = S.month && S.month !== 'all';
    return '<button class="chipbtn' + (on ? ' on' : '') + '" data-act="open-month">' +
      K.ic('cal', 15) + '<span>' + K.esc(K.rangeLabel()) + '</span></button>';
  }
  function pickMark(id) {
    var on = !!S.picked[id];
    return '<span class="pick' + (on ? ' on' : '') + '">' + (on ? K.ic('check', 13) : '') + '</span>';
  }
  function selBar(count, act, delAct) {
    return '<div class="actionbar selbar">' +
      '<button class="pri" data-act="' + act + '">' +
      K.ic('archive', 17) + K.t('archiveSelected') + ' (' + count + ')</button>' +
      (delAct ? '<button class="neg" data-act="' + delAct + '">' +
        K.ic('trash', 17) + K.t('deleteSelected') + ' (' + count + ')</button>' : '') +
      '<button class="ghostb" data-act="cancel-select">' + K.t('cancelSelect') + '</button></div>';
  }
  /* select-all toggles only what is on screen right now (search + range + tab) */
  function selAllBtn(ids) {
    if (!S.select) { return ''; }
    var all = ids.length > 0 && ids.every(function (id) { return !!S.picked[id]; });
    return '<button class="tinybtn" data-act="' + (all ? 'unselect-all' : 'select-all') + '">' +
      K.t(all ? 'unselectAll' : 'selectAll') + '</button>';
  }
  function monthMatches(date) {
    if (S.month === 'range') {
      var d = String(date || '');
      if (S.from && d < S.from) { return false; }
      if (S.to && d > S.to) { return false; }
      return true;
    }
    if (!S.month || S.month === 'all') { return true; }
    return String(date || '').slice(0, 7) === S.month;
  }

  /* ---------------- amount keypad (calculator) ---------------- */
  K.padHtml = function () {
    function b(k, label, cls) {
      return '<button type="button" class="' + (cls || '') + '" data-act="pad" data-k="' + k + '">' +
        label + '</button>';
    }
    var bs = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M9 5h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="M12.5 9.6l4 4M16.5 9.6l-4 4"/></svg>';
    return '<div class="padwrap">' +
      '<div class="padbar"><span class="res" id="pad-res"></span>' +
      '<button type="button" class="padmem" id="pad-mem" data-act="pad" data-k="mr">M</button></div>' +
      '<div class="pad">' +
      b('ac', 'AC', 'fn c6 ac') + b('m+', 'M+', 'fn c6 mm') + b('m-', 'M-', 'fn c6 mm') + b('bs', bs, 'fn c6') +
      b('7', '7', 'c6') + b('8', '8', 'c6') + b('9', '9', 'c6') + b('\u00F7', '\u00F7', 'fn c3') + b('%', '%', 'fn c3') +
      b('4', '4', 'c6') + b('5', '5', 'c6') + b('6', '6', 'c6') + b('\u00D7', '\u00D7', 'fn c6') +
      b('1', '1', 'c6') + b('2', '2', 'c6') + b('3', '3', 'c6') + b('\u2212', '\u2212', 'fn c6') +
      b('0', '0', 'c6') + b('.', '.', 'c6') + b('=', '=', 'eq c6') + b('+', '+', 'fn c6') +
      '</div></div>';
  };

  /* fixed save bar: the sheet becomes a column, the form body scrolls, the bar keeps its own
     space at the bottom of the screen. It never overlaps the keypad because it is not an overlay. */
  K.footHtml = function () {
    return '<div class="sheetfoot">' +
      '<button class="btn ghost footcancel" type="button" data-act="sheet-bg">' + K.t('cancel') + '</button>' +
      '<button class="btn primary" type="submit">' + K.t('save') + '</button></div>';
  };

  /* ---------------- debts book (home) ---------------- */
  K.views.debts = function () {
    var isCust = S.tab === 'customer';
    /* the counter says how many rows are actually on screen (search + range) */
    var count = K.filteredParties().length;
    var tabs = '<div class="tabs">' +
      '<button class="' + (isCust ? 'on' : '') + '" data-act="tab" data-v="customer">' + K.t('customers') + '</button>' +
      '<button class="' + (!isCust ? 'on' : '') + '" data-act="tab" data-v="supplier">' + K.t('suppliers') + '</button>' +
      '</div>';
    var pills = '<div class="pills">' +
      '<button data-act="open-archive" data-kind="debts">' + K.ic('archive', 16) + K.t('archive') + '</button>' +
      '</div>';
    var cur = K.ccyActive('debts');
    var rng = K.filtering();
    var split = K.kindSplit(S.tab, rng)[cur] || { pos: 0, neg: 0 };
    /* 2.11: the strip reads the money direction on both tabs — وارد is what came in (the
       positive side, green), صادر what went out (the negative side, red). */
    var inAmt = split.pos;
    var outAmt = split.neg;
    var totals = '<div class="totals">' + ccyChips('debts', rng) +
      '<div class="totrow">' +
      '<div class="tot"><span class="lbl">' + K.t('mine') + '</span>' +
      '<span class="amt green">' + K.money(inAmt, cur) + '</span></div>' +
      '<div class="divider"></div>' +
      '<div class="tot"><span class="lbl">' + K.t('onMe') + '</span>' +
      '<span class="amt red">' + K.money(outAmt, cur) + '</span></div></div></div>' +
      (rng ? '<div class="muted" style="text-align:center;font-size:11.5px;margin:-4px 0 10px">' +
        K.t('periodLabel') + ': ' + K.esc(K.rangeLabel()) + '</div>' : '');
    var sec = '<div class="sec"><h2>' + K.t(isCust ? 'customersCount' : 'suppliersCount') +
      ' <span>(' + count + ')</span></h2>' +
      (S.select
        ? selAllBtn(K.visiblePartyIds()) +
          '<button class="tinybtn" data-act="cancel-select">' + K.t('cancelSelect') + '</button>'
        : '<button class="tinybtn" data-act="start-select">' + K.t('selectMode') + '</button>' +
          '<button class="tinybtn" data-act="open-sort">' + K.t('sortBy') + ': ' +
          K.t(S.sort === 'name' ? 'sortName' : (S.sort === 'newest' ? 'sortDate' : 'sortBalance')) + '</button>') +
      '</div>';
    var toolbar = '<div class="toolbar">' +
      '<div class="searchbox">' + K.ic('search', 17) +
      '<input data-act="search" type="text" placeholder="' + K.esc(K.t('searchCustomers')) + '" value="' + K.esc(S.q) + '">' +
      '<button type="button" class="xbtn' + (S.q ? '' : ' hide') + '" data-act="clear-search" aria-label="' +
      K.esc(K.t('cancel')) + '">×</button></div>' +
      monthChip() +
      '<button class="circle ghost" data-act="pdf-tx">' + K.ic('file', 19) + '</button>' +
      /* landscape only: the add button lives in this row instead of floating over the
         list, where it used to sit on the first row's avatar */
      (S.select ? '' : '<button class="circle addbtn" data-act="open-party" data-kind="' + S.tab + '" ' +
        'aria-label="' + K.esc(K.t(isCust ? 'addCustomer' : 'addSupplier')) + '">' + K.ic('userplus', 18) + '</button>') +
      '</div>';
    return {
      /* 2.16: on a phone lying on its side the add button moves into the top bar, so it never
         sits on the search row (portrait keeps the floating button) */
      top: storeTop(K.t('debtsBook')) + (S.select ? '' :
        '<button class="circle addtop" data-act="open-party" data-kind="' + S.tab + '" aria-label="' +
        K.esc(K.t(isCust ? 'addCustomer' : 'addSupplier')) + '">' + K.ic('userplus', 18) + '</button>'),
      tabs: tabs,
      body: totals + pills + sec + toolbar + '<div id="list-body">' + K.listBody() + '</div>',
      nav: 'debts',
      actionbar: S.select
        ? selBar(Object.keys(S.picked).length, 'archive-selected-parties', 'delete-selected-parties')
        : null,
      fab: S.select ? null : { act: 'open-party', attrs: ' data-kind="' + S.tab + '"', label: K.t(isCust ? 'addCustomer' : 'addSupplier'), icon: 'userplus' }
    };
  };

  K.listBody = function () {
    var isCust = S.tab === 'customer';
    var rng = K.filtering();
    var list = K.filteredParties();
    if (S.sort === 'name') {
      list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    } else if (S.sort === 'newest') {
      list.sort(function (a, b) {
        var da = K.lastDate(a), db = K.lastDate(b);
        if (da !== db) { return da < db ? 1 : -1; }
        return String(a.name).localeCompare(String(b.name));
      });
    } else {
      list.sort(function (a, b) {
        var ba = Math.abs(K.partyBalance(a, rng)), bb = Math.abs(K.partyBalance(b, rng));
        if (ba !== bb) { return bb - ba; }
        return String(a.name).localeCompare(String(b.name));
      });
    }
    if (!list.length) {
      return '<div class="empty"><div class="big">' + K.ic(isCust ? 'users' : 'shop', 30) + '</div>' +
        '<p>' + K.t(S.q ? 'noResults' : (isCust ? 'noCustomers' : 'noSuppliers')) + '</p>' +
        (S.q || (S.month && S.month !== 'all') ? '' : '<p class="hint">' + K.t(isCust ? 'hintAddFirst' : 'hintAddFirstSup') + '</p>') + '</div>';
    }
    var rows = list.map(function (p) {
      var b = K.partyBalance(p, rng);
      var cur = p.cur || 'EGP';
      var last = '';
      var ents = K.entriesLive(p.id);
      if (rng) { ents = ents.filter(function (e) { return K.monthMatches(e.date); }); }
      if (ents.length) {
        var newest = ents[0];
        ents.forEach(function (e) { if ((e.date || '') > (newest.date || '')) { newest = e; } });
        last = K.since(newest.date);
      } else if (p.created) {
        last = K.since(p.created);
      }
      var tagLabel = b > 0.004 ? K.t('mine') : (b < -0.004 ? K.t('onMe') : K.t('settled'));
      var cls = K.balCls(b);
      return '<div class="row' + (S.select && S.picked[p.id] ? ' picked' : '') + '" data-act="' +
        (S.select ? 'pick-party' : 'open-party-detail') + '" data-id="' + K.esc(p.id) + '">' +
        (S.select ? pickMark(p.id) : '') +
        '<div class="avatar ' + (p.kind === 'supplier' ? 'sup' : '') + '">' + K.esc((p.name || '؟').slice(0, 1)) + '</div>' +
        '<div class="main"><div class="nm">' + K.esc(p.name) + '</div>' +
        '<div class="mt">' + K.esc(last) + '</div></div>' +
        '<div class="right"><div class="amt ' + cls + '">' + K.money(Math.abs(b), cur) + '</div>' +
        '<div class="tag">' + K.esc(tagLabel) + '</div></div></div>';
    }).join('');
    return '<div class="list">' + rows + '</div>';
  };

  /* ---------------- party statement ---------------- */
  /* 2.19: the rows of one account with the note search applied, built in one place so the
     search box can replace just #party-body while the user types (no re-render, no lost
     keyboard, no caret jump). The running balance is always computed over every movement;
     the filter only hides rows. */
  K.partyRows = function (p) {
    if (!p) { return { html: '', total: 0, shown: 0 }; }
    var cur = p.cur || 'EGP';
    var entries = K.entriesLive(p.id).sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
    var run = 0;
    var withBal = entries.map(function (e) {
      run += (e.type === 'payment' ? -1 : 1) * (Number(e.amount) || 0);
      return { e: e, bal: run };
    }).reverse();
    var pq = String(S.pq || '').toLowerCase();
    var shown = pq ? withBal.filter(function (o) {
      return String(o.e.note || '').toLowerCase().indexOf(pq) >= 0;
    }) : withBal;
    var list;
    if (!withBal.length) {
      list = '<div class="empty"><div class="big">' + K.ic('list', 28) + '</div><p>' + K.t('noOps') + '</p></div>';
    } else if (!shown.length) {
      list = '<div class="empty"><div class="big">' + K.ic('search', 26) + '</div><p>' + K.t('noResults') + '</p></div>';
    } else {
      list = '<div class="list">' + shown.map(function (o) {
        var e = o.e;
        var pay = e.type === 'payment';
        var act = S.select ? 'pick-entry' : 'open-entry-detail';
        return '<div class="op' + (S.select && S.picked[e.id] ? ' picked' : '') + '" data-act="' + act +
          '" data-id="' + K.esc(e.id) + '">' +
          (S.select ? pickMark(e.id) : '') +
          '<div class="mark ' + (pay ? 'out' : 'in') + '">' + K.ic(pay ? 'minus' : 'plus', 18) + '</div>' +
          '<div class="body"><div class="when">' + K.esc(K.when(e.date, e.ts)) + '</div>' +
          '<div class="bal">' + K.t('balance') + ' ' + K.money(o.bal, cur) + '</div>' +
          (e.note ? '<div class="nt">' + K.esc(e.note) + '</div>' : '') + '</div>' +
          '<div class="val"><div class="a ' + (pay ? 'red' : 'green') + '">' + K.money(e.amount, cur) + '</div>' +
          '<div class="t">' + K.t(pay ? 'gave' : 'took') + '</div></div></div>';
      }).join('') + '</div>';
    }
    return { html: list, total: entries.length, shown: shown.length };
  };

  K.views.party = function () {
    var p = K.party(S.partyId);
    if (!p) { return { top: storeTop(K.t('debtsBook')), body: '', nav: false }; }
    var cur = p.cur || 'EGP';
    var bal = K.partyBalance(p);
    var entries = K.entriesLive(p.id);
    var rows = K.partyRows(p);
    var list = rows.html;
    var pq = String(S.pq || '').toLowerCase();

    /* 2.12: one balance, one amount. The direction word and the duplicated "remaining"
       amount are gone from the header. */
    var stateLine = Math.abs(bal) < 0.005
      ? '<div class="state green">' + K.ic('check', 14) + K.t('settled') + '</div>'
      : '';
    var balCls = K.balCls(bal);

    var card = '<div class="balance-card">' +
      '<div class="top"><div>' +
      '<div class="lbl">' + K.t('balance') + '</div>' +
      '<div class="big ' + balCls + '">' + K.money(Math.abs(bal), cur) + '</div>' +
      stateLine +
      (p.phone ? '<div class="lbl" dir="ltr" style="margin-top:8px">' + K.esc(p.phone) + '</div>' : '') +
      '</div><div class="round-acts">' +
      '<button data-act="pdf-statement" data-pid="' + K.esc(p.id) + '">' + K.ic('file', 19) + '</button>' +
      '<button data-act="open-party" data-id="' + K.esc(p.id) + '">' + K.ic('edit', 19) + '</button>' +
      '<button data-act="call" data-phone="' + K.esc(p.phone || '') + '">' + K.ic('phone', 19) + '</button>' +
      '</div></div>' +
      '<div style="margin-top:12px"><button class="btn" style="margin:0" data-act="pdf-statement" data-pid="' +
      K.esc(p.id) + '">' + K.ic('file', 16) + K.t('viewReport') + '</button></div>' +
      (p.note ? '<div class="note">' + K.esc(p.note) + '</div>' : '') +
      '</div>';

    var pickedCount = Object.keys(S.picked).length;

    return {
      top: '<div class="who"><div class="txt"><h1>' + K.esc(p.name) + '</h1>' +
        '<span class="sub">' + K.t(p.kind === 'customer' ? 'customers' : 'suppliers') + ' · ' + K.esc(K.curName(cur)) + '</span></div></div>' +
        '<button class="circle ghost" data-act="back">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>',
      body: card + '<div class="sec"><h2>' + K.t('operations') + ' <span>(' +
        (pq ? rows.shown + ' / ' + rows.total : rows.total) + ')</span></h2>' +
        (entries.length ? '<button class="tinybtn" data-act="' + (S.select ? 'cancel-select' : 'start-select') + '">' +
          K.t(S.select ? 'cancelSelect' : 'selectMode') + '</button>' : '') + '</div>' +
        (entries.length ? '<div class="toolbar"><div class="searchbox">' + K.ic('search', 17) +
          '<input data-act="search-party" type="text" placeholder="' + K.esc(K.t('searchNote')) +
          '" value="' + K.esc(S.pq || '') + '">' +
          '<button type="button" class="xbtn' + (S.pq ? '' : ' hide') + '" data-act="clear-search-party" aria-label="' +
          K.esc(K.t('cancel')) + '">×</button></div></div>' : '') +
        '<div id="party-body">' + list + '</div>',
      nav: false,
      actionbar: S.select
        ? selBar(pickedCount, 'archive-selected-entries', 'delete-selected-entries')
        : '<div class="actionbar">' +
          '<button class="pos" data-act="open-entry-new" data-pid="' + K.esc(p.id) + '" data-type="debt">' +
          K.ic('up', 17) + K.t('took') + '</button>' +
          '<button class="neg" data-act="open-entry-new" data-pid="' + K.esc(p.id) + '" data-type="payment">' +
          K.ic('down', 17) + K.t('gave') + '</button></div>'
    };
  };

  /* ---------------- entry detail ---------------- */
  K.views.entry = function () {
    var e = K.entry(S.entryId);
    if (!e) { return { top: storeTop(K.t('debtsBook')), body: '', nav: false }; }
    var p = K.party(e.pid);
    var cur = (p && p.cur) || 'EGP';
    var pay = e.type === 'payment';
    var ents = K.entriesLive(e.pid).sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
    var run = 0, after = 0;
    ents.forEach(function (x) {
      run += (x.type === 'payment' ? -1 : 1) * (Number(x.amount) || 0);
      if (x.id === e.id) { after = run; }
    });
    var label = pay ? K.t('gave') : K.t('took');
    var body = '<div class="balance-card" style="text-align:center">' +
      '<div class="lbl">' + K.esc(K.when(e.date, e.ts)) + '</div>' +
      '<div class="lbl" style="margin-top:10px">' + K.esc(label) + '</div>' +
      '<div class="big ' + (pay ? 'red' : 'green') + '">' + K.money(e.amount, cur) + '</div>' +
      '<div class="lbl" style="margin-top:6px">' + K.t('balance') + ' ' + K.money(after, cur) + '</div>' +
      (K.isArchived(e) ? '<div class="state muted">' + K.ic('archive', 14) + K.t('archived') + '</div>' : '') +
      (e.note ? '<div class="note" style="text-align:start"><div class="lbl">' + K.t('note') + '</div>' + K.esc(e.note) + '</div>' : '') +
      '</div>' +
      '<div class="hint muted center" style="font-size:12px">' + K.t('editHint') + '</div>';
    return {
      top: '<div class="who"><div class="txt"><h1>' + K.esc(p ? p.name : '') + '</h1>' +
        '<span class="sub">' + K.esc(pay ? K.t('gave') : K.t('took')) + '</span></div></div>' +
        '<button class="circle ghost" data-act="back-party">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>',
      body: body,
      nav: false,
      actionbar: '<div class="actionbar three">' +
        '<button class="pri" data-act="open-entry" data-id="' + K.esc(e.id) + '">' + K.ic('edit', 17) + K.t('edit') + '</button>' +
        '<button class="pos" data-act="' + (K.isArchived(e) ? 'unarchive-entry' : 'archive-entry') + '" data-id="' +
        K.esc(e.id) + '">' + K.ic('archive', 17) + K.t(K.isArchived(e) ? 'unarchive' : 'archiveOne') + '</button>' +
        '<button class="neg" data-act="del-entry" data-id="' + K.esc(e.id) + '">' + K.ic('trash', 17) + K.t('delete') + '</button></div>'
    };
  };

  /* ---------------- cash book ---------------- */
  /* the accounts that are on screen right now: tab + range + search */
  K.filteredParties = function () {
    var list = S.data.parties.filter(function (p) {
      if (p.kind !== S.tab || p.archived) { return false; }
      if (S.month && S.month !== 'all') {
        var has = K.entriesLive(p.id).some(function (e) { return monthMatches(e.date); });
        if (!has) { return false; }
      }
      if (!S.q) { return true; }
      return K.match(p.name, S.q) || K.match(p.phone, S.q) || K.match(p.note, S.q);
    });
    if (S.sort === 'name') {
      list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    } else if (S.sort === 'newest') {
      list.sort(function (a, b) {
        var da = K.lastDate(a), db = K.lastDate(b);
        if (da !== db) { return da < db ? 1 : -1; }
        return String(a.name).localeCompare(String(b.name));
      });
    } else {
      list.sort(function (a, b) {
        var ba = Math.abs(K.partyBalance(a, S.month && S.month !== 'all')), bb = Math.abs(K.partyBalance(b, S.month && S.month !== 'all'));
        if (ba !== bb) { return bb - ba; }
        return String(a.name).localeCompare(String(b.name));
      });
    }
    return list;
  };
  K.visiblePartyIds = function () {
    return K.filteredParties().map(function (p) { return p.id; });
  };
  /* the cash rows that are on screen right now: currency + range + search */
  K.visibleCashIds = function () {
    var cur = K.ccyActive('cash');
    var q = S.cq || '';
    return S.data.cash.filter(function (c) {
      if (K.isArchived(c) || c.closingId) { return false; }
      if ((c.cur || 'EGP') !== cur) { return false; }
      if (!monthMatches(c.date)) { return false; }
      if (!q) { return true; }
      return K.match(c.note, q) || K.match(c.type === 'expense' ? K.t('expense') : K.t('income'), q) ||
        K.match(c.amount, q);
    }).map(function (c) { return c.id; });
  };
  K.cashRows = function () {
    var cur = K.ccyActive('cash');
    var q = S.cq || '';
    var items = S.data.cash.filter(function (c) {
      if (K.isArchived(c) || c.closingId) { return false; }
      if ((c.cur || 'EGP') !== cur) { return false; }
      if (!monthMatches(c.date)) { return false; }
      if (!q) { return true; }
      return K.match(c.note, q) || K.match(c.type === 'expense' ? K.t('expense') : K.t('income'), q) ||
        K.match(c.amount, q);
    }).sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
    var run = 0;
    var withBal = items.map(function (c) {
      run += (c.type === 'expense' ? -1 : 1) * (Number(c.amount) || 0);
      return { c: c, bal: run };
    }).reverse();
    if (!withBal.length) {
      return '<div class="empty"><div class="big">' + K.ic('wallet', 30) + '</div><p>' +
        K.t((S.cq || (S.month !== 'all')) ? 'noResults' : 'noCash') + '</p>' +
        ((S.cq || S.month !== 'all') ? '' : '<p class="hint">' + K.t('hintAddCash') + '</p>') + '</div>';
    }
    return '<div class="list">' + withBal.map(function (o) {
      var c = o.c, exp = c.type === 'expense';
      var act = S.select ? 'pick-cash' : 'open-cash';
      return '<div class="op' + (S.select && S.picked[c.id] ? ' picked' : '') + '" data-act="' + act + '" data-id="' + K.esc(c.id) + '">' +
        (S.select ? pickMark(c.id) : '') +
        '<div class="mark ' + (exp ? 'out' : 'in') + '">' + K.ic(exp ? 'minus' : 'plus', 18) + '</div>' +
        '<div class="body"><div class="when">' + K.esc(K.when(c.date, c.ts)) + '</div>' +
        '<div class="bal">' + K.t('balance') + ' ' + K.money(o.bal, cur) + '</div>' +
        (c.note ? '<div class="nt">' + K.esc(c.note) + '</div>' : '') + '</div>' +
        '<div class="val"><div class="a ' + (exp ? 'red' : 'green') + '">' + K.money(c.amount, cur) + '</div>' +
        '<div class="t">' + K.t(exp ? 'expense' : 'income') + '</div></div></div>';
    }).join('') + '</div>';
  };

  K.views.cash = function () {
    var cur = K.ccyActive('cash');
    var t = cashTotalsFor(cur);
    var totals = '<div class="totals">' + ccyChips('cash') +
      '<div class="totrow">' +
      '<div class="tot"><span class="lbl">' + K.t('income') + '</span>' +
      '<span class="amt green">' + K.money(t.in, cur) + '</span></div>' +
      '<div class="divider"></div>' +
      '<div class="tot"><span class="lbl">' + K.t('expense') + '</span>' +
      '<span class="amt red">' + K.money(t.out, cur) + '</span></div></div></div>';
    var balance = '<div style="text-align:center;margin:-2px 0 10px">' +
      '<span class="muted" style="font-size:12.5px">' + K.t('balance') + ' </span>' +
      '<span style="font-weight:800;font-size:15px" class="' + ((t.in - t.out) >= 0 ? 'green' : 'red') + '">' +
      K.money(t.in - t.out, cur) + '</span></div>';
    var toolbar = '<div class="toolbar">' +
      '<div class="searchbox">' + K.ic('search', 17) +
      '<input data-act="search-cash" type="text" placeholder="' + K.esc(K.t('searchCashPh')) + '" value="' + K.esc(S.cq) + '">' +
      '<button type="button" class="xbtn' + (S.cq ? '' : ' hide') + '" data-act="clear-search-cash" aria-label="' +
      K.esc(K.t('cancel')) + '">×</button></div>' +
      monthChip() + '</div>';
    var pills = '<div class="pills">' +
      '<button data-act="open-archive" data-kind="cash">' + K.ic('archive', 16) + K.t('archive') + '</button>' +
      '<button data-act="close-txs">' + K.ic('folder', 16) + K.t('closeTxs') + '</button>' +
      '</div>';
    /* the counter is the number of rows under it: currency + range + search */
    var open = K.visibleCashIds().length;
    var sec = '<div class="sec"><h2>' + K.t('txs') + ' (' + K.esc(K.curSym(cur)) + ') <span>(' + open + ')</span></h2>' +
      (S.select ? selAllBtn(K.visibleCashIds()) : '') +
      (open ? '<button class="tinybtn" data-act="' + (S.select ? 'cancel-select' : 'start-select') + '">' +
        K.t(S.select ? 'cancelSelect' : 'selectMode') + '</button>' : '') + '</div>';
    var pickedCount = Object.keys(S.picked).length;

    return {
      top: storeTop(K.t('cashBook')),
      /* 2.12: the search sits under أرشيف المعاملات and إنهاء المعاملات */
      body: totals + balance + pills + toolbar + sec + '<div id="cash-body">' + K.cashRows() + '</div>',
      nav: 'cash',
      actionbar: S.select
        ? selBar(pickedCount, 'archive-selected-cash', 'delete-selected-cash')
        : '<div class="actionbar withnav">' +
          '<button class="pos" data-act="open-cash-new" data-type="sale">' + K.ic('plus', 17) + K.t('income') + '</button>' +
          '<button class="neg" data-act="open-cash-new" data-type="expense">' + K.ic('minus', 17) + K.t('expense') + '</button></div>'
    };
  };

  /* ---------------- archive ---------------- */
  function archivedEntries(kind) {
    var out = [];
    if (kind === 'debts') {
      S.data.entries.forEach(function (e) {
        if (!K.isArchived(e)) { return; }
        var p = K.party(e.pid);
        if (!p) { return; }
        out.push({
          date: e.date, ts: e.ts || 0, id: e.id, act: 'open-entry-detail',
          title: p.name, sub: (e.type === 'payment' ? K.t('gave') : K.t('took')) + (e.note ? ' · ' + e.note : ''),
          amount: Number(e.amount) || 0, cur: p.cur || 'EGP', dir: e.type === 'payment' ? 'out' : 'in'
        });
      });
    } else {
      S.data.cash.forEach(function (c) {
        if (!K.isArchived(c) || c.closingId) { return; }
        out.push({
          date: c.date, ts: c.ts || 0, id: c.id, act: 'open-cash',
          title: c.type === 'expense' ? K.t('expense') : K.t('income'), sub: c.note || '',
          amount: Number(c.amount) || 0, cur: c.cur || 'EGP', dir: c.type === 'expense' ? 'out' : 'in'
        });
      });
    }
    return out.sort(function (a, b) {
      if (a.date === b.date) { return (b.ts || 0) - (a.ts || 0); }
      return a.date < b.date ? 1 : -1;
    });
  }

  function dayGroups(items) {
    var html = '', lastDay = null, totals = {};
    items.forEach(function (it) {
      if (it.date !== lastDay) {
        if (lastDay !== null) { html += dayFooter(totals); }
        totals = {};
        html += '<div class="dayhead"><span>' + K.esc(K.dayLabel(it.date)) + '</span></div>';
        lastDay = it.date;
      }
      if (!totals[it.cur]) { totals[it.cur] = { in: 0, out: 0 }; }
      if (it.dir === 'out') { totals[it.cur].out += it.amount; } else { totals[it.cur].in += it.amount; }
      html += '<div class="op" data-act="' + it.act + '" data-id="' + K.esc(it.id) + '">' +
        '<div class="mark ' + (it.dir === 'out' ? 'out' : 'in') + '">' + K.ic(it.dir === 'out' ? 'minus' : 'plus', 18) + '</div>' +
        '<div class="body"><div class="when">' + K.esc(K.hhmm(it.ts)) + ' · ' + K.esc(it.title) + '</div>' +
        '<div class="nt">' + K.esc(it.sub || '—') + '</div></div>' +
        '<div class="val"><div class="a ' + (it.dir === 'out' ? 'red' : 'green') + '">' + K.money(it.amount, it.cur) + '</div>' +
        '<div class="t">' + K.esc(K.curSym(it.cur)) + '</div></div></div>';
    });
    if (lastDay !== null) { html += dayFooter(totals); }
    return html;
  }

  function dayFooter(totals) {
    var out = '';
    Object.keys(totals).forEach(function (c) {
      var t = totals[c];
      var net = t.in - t.out;
      out += '<div class="dayfoot"><span>' + K.t('dayTotal') + ' · ' + K.esc(K.curName(c)) + '</span>' +
        '<span class="' + (net >= 0 ? 'green' : 'red') + '" dir="ltr">' + (net >= 0 ? '+' : '') +
        K.num(net, c) + ' ' + K.curSym(c) + '</span></div>';
    });
    return out;
  }

  K.views.archive = function () {
    var kind = S.archKind === 'cash' ? 'cash' : 'debts';
    var tabs = '<div class="tabs">' +
      '<button class="' + (kind === 'debts' ? 'on' : '') + '" data-act="archive-tab" data-v="debts">' + K.t('debtsBook') + '</button>' +
      '<button class="' + (kind === 'cash' ? 'on' : '') + '" data-act="archive-tab" data-v="cash">' + K.t('cashBook') + '</button>' +
      '</div>';
    var items = archivedEntries(kind);
    var folders = '';
    if (kind === 'cash') {
      var closings = S.data.closings.slice().sort(function (a, b) { return a.closedAt < b.closedAt ? 1 : -1; });
      if (closings.length) {
        folders = '<div class="sec"><h2>' + K.t('closings') + ' <span>(' + closings.length + ')</span></h2>' +
          '<button class="tinybtn" data-act="' + (S.select ? 'cancel-select' : 'start-select') + '">' +
          K.t(S.select ? 'cancelSelect' : 'selectMode') + '</button></div>' +
          closings.map(function (cl) {
            return '<div class="folder' + (S.select && S.picked[cl.id] ? ' picked' : '') + '" data-act="' +
              (S.select ? 'pick-folder' : 'open-closing') + '" data-id="' + K.esc(cl.id) + '">' +
              (S.select ? pickMark(cl.id) : '') +
              '<div class="fico">' + K.ic('folder', 20) + '</div>' +
              '<div class="ftxt"><div class="fn">' + K.esc(K.t('closingFrom')) + ' <bdi dir="ltr">' + K.fmtDate(cl.from) +
              '</bdi> ' + K.esc(K.t('closingTo')) + ' <bdi dir="ltr">' + K.fmtDate(cl.to) + '</bdi></div>' +
              '<div class="fd">' + cl.count + ' ' + K.t('closingCount') + '</div>' + closingCurLines(cl) + '</div>' +
              '<span class="fv">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 16) + '</span></div>';
          }).join('');
      }
    }
    var accs = '';
    if (kind === 'debts') {
      var arch = S.data.parties.filter(function (p) { return p.archived; });
      if (arch.length) {
        accs = '<div class="sec"><h2>' + K.t('archivedAccounts') + ' <span>(' + arch.length + ')</span></h2></div>' +
          '<div class="list">' + arch.map(function (p) {
            var b = K.partyBalance(p);
            return '<div class="row" data-act="open-party-detail" data-id="' + K.esc(p.id) + '">' +
              '<div class="avatar ' + (p.kind === 'supplier' ? 'sup' : '') + '">' + K.esc((p.name || '؟').slice(0, 1)) + '</div>' +
              '<div class="main"><div class="nm">' + K.esc(p.name) + '</div>' +
              '<div class="mt">' + K.esc(K.t(p.kind === 'customer' ? 'customers' : 'suppliers')) + ' · ' +
              K.esc(K.curName(p.cur || 'EGP')) + '</div></div>' +
              '<div class="right"><div class="amt muted">' + K.money(Math.abs(b), p.cur || 'EGP') + '</div>' +
              '<button class="tinybtn" data-act="unarchive-party" data-id="' + K.esc(p.id) + '">' +
              K.t('restoreAccount') + '</button></div></div>';
          }).join('') + '</div>';
      }
    }
    var body = accs + folders + (items.length
      ? '<div class="sec"><h2>' + K.t('archived') + ' <span>(' + items.length + ')</span></h2></div>' +
        '<div class="list archive-list">' + dayGroups(items) + '</div>'
      : (kind === 'cash' && folders ? '' :
        '<div class="empty"><div class="big">' + K.ic('archive', 28) + '</div><p>' + K.t('noArchived') + '</p></div>'));

    return {
      top: '<div class="who"><div class="txt"><h1>' + K.t('archive') + '</h1>' +
        '<span class="sub">' + K.t(kind === 'debts' ? 'debtsBook' : 'cashBook') + '</span></div></div>' +
        '<button class="circle ghost" data-act="back-archive">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>',
      tabs: tabs,
      body: body,
      nav: false,
      actionbar: (kind === 'cash' && S.select)
        ? '<div class="actionbar selbar"><button class="neg" data-act="delete-selected-folders">' +
          K.ic('trash', 17) + K.t('deleteSelected') + ' (' + Object.keys(S.picked).length + ')</button>' +
          '<button class="ghostb" data-act="cancel-select">' + K.t('cancelSelect') + '</button></div>'
        : null
    };
  };

  /* ---------------- closing folder ---------------- */
  /* per-currency summary of a closed folder, in the order the app lists currencies */
  function closingCurs(cl) {
    var byCur = cl.byCur || {};
    var curs = Object.keys(byCur);
    if (!curs.length) {
      var one = cl.cur || 'EGP';
      byCur = {}; byCur[one] = { in: Number(cl.in) || 0, out: Number(cl.out) || 0 };
      curs = [one];
    }
    return K.CUR.map(function (c) { return c.code; }).filter(function (c) { return curs.indexOf(c) >= 0; })
      .concat(curs.filter(function (c) { return K.CUR.every(function (x) { return x.code !== c; }); }));
  }
  function closingCurLines(cl) {
    var byCur = cl.byCur || {};
    return closingCurs(cl).map(function (c) {
      var t = byCur[c] || { in: 0, out: 0 };
      var net = (Number(t.in) || 0) - (Number(t.out) || 0);
      return '<div class="curline"><span class="csym">' + K.esc(K.curSym(c)) + '</span>' +
        '<span class="green">' + K.money(t.in || 0, c).replace(' ' + K.curSym(c), '') + '</span>' +
        '<span class="red">' + K.money(t.out || 0, c).replace(' ' + K.curSym(c), '') + '</span>' +
        '<span class="' + (net >= 0 ? 'green' : 'red') + '">' + K.money(net, c).replace(' ' + K.curSym(c), '') + '</span></div>';
    }).join('');
  }

  K.views.closing = function () {
    var cl = null;
    S.data.closings.forEach(function (x) { if (x.id === S.closingId) { cl = x; } });
    if (!cl) { return { top: storeTop(K.t('archive')), body: '', nav: false }; }
    var byCur = cl.byCur || {};
    var curs = closingCurs(cl);
    var blocks = curs.map(function (c) {
      var t = byCur[c] || { in: 0, out: 0 };
      var net = (Number(t.in) || 0) - (Number(t.out) || 0);
      return '<div class="curblock">' +
        '<div class="curlbl">' + K.esc(K.curName(c)) + '</div>' +
        '<div class="totrow">' +
        '<div class="tot"><span class="lbl">' + K.t('income') + '</span><span class="amt green">' + K.money(t.in || 0, c) + '</span></div>' +
        '<div class="divider"></div>' +
        '<div class="tot"><span class="lbl">' + K.t('expense') + '</span><span class="amt red">' + K.money(t.out || 0, c) + '</span></div>' +
        '<div class="divider"></div>' +
        '<div class="tot"><span class="lbl">' + K.t('net') + '</span><span class="amt ' + (net >= 0 ? 'green' : 'red') + '">' +
        K.money(net, c) + '</span></div></div></div>';
    }).join('');
    var lists = curs.map(function (c) {
      var items = S.data.cash.filter(function (x) { return x.closingId === cl.id && (x.cur || 'EGP') === c; })
        .sort(function (a, b) {
          if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
          return a.date < b.date ? -1 : 1;
        })
        .map(function (x) {
          return {
            date: x.date, ts: x.ts || 0, id: x.id, act: 'open-cash',
            title: K.t(x.type === 'expense' ? 'expense' : 'income'), sub: x.note || '',
            amount: Number(x.amount) || 0, cur: c, dir: x.type === 'expense' ? 'out' : 'in'
          };
        });
      if (!items.length) { return ''; }
      return '<div class="sec"><h2>' + K.esc(K.curName(c)) + ' <span>(' + items.length + ')</span></h2></div>' +
        '<div class="list archive-list">' + dayGroups(items) + '</div>';
    }).join('');
    var head = '<div class="balance-card">' +
      '<div class="lbl">' + K.esc(K.t('closingFrom')) + ' <bdi dir="ltr">' + K.fmtDate(cl.from) +
      '</bdi> — ' + K.esc(K.t('closingTo')) + ' <bdi dir="ltr">' + K.fmtDate(cl.to) + '</bdi></div>' +
      blocks +
      '<div class="lbl" style="margin-top:8px">' + cl.count + ' ' + K.t('closingCount') + '</div></div>';
    return {
      top: '<div class="who"><div class="txt"><h1>' + K.t('openFolder') + '</h1>' +
        '<span class="sub">' + K.t('closings') + '</span></div></div>' +
        '<button class="circle ghost" data-act="back-closing">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>',
      body: head + (lists || '<div class="empty"><p>' + K.t('noCash') + '</p></div>'),
      nav: false,
      actionbar: '<div class="actionbar">' +
        '<button class="pos" data-act="pdf-closing" data-id="' + K.esc(cl.id) + '">' + K.ic('file', 17) + K.t('savePdf') + '</button>' +
        '<button class="pri" data-act="xlsx-closing" data-id="' + K.esc(cl.id) + '">' + K.ic('list', 17) + K.t('excel') + '</button></div>'
    };
  };

  /* ---------------- settings ---------------- */
  K.views.settings = function () {
    var hasPin = K.N ? (K.N.hasPin() === '1') : false;
    var langSeg = '<div class="seg">' +
      '<button class="' + (S.lang === 'ar' ? 'on' : '') + '" data-act="set-lang" data-v="ar">العربية</button>' +
      '<button class="' + (S.lang === 'en' ? 'on' : '') + '" data-act="set-lang" data-v="en">English</button></div>';
    var curSeg = '<div class="seg">' + K.CUR.map(function (c) {
      return '<button class="' + (S.data.settings.cur === c.code ? 'on' : '') + '" data-act="set-cur" data-v="' +
        c.code + '">' + K.esc(S.lang === 'ar' ? c.ar : c.en) + '</button>';
    }).join('') + '</div>';

    var body = '<div class="card"><h3>' + K.t('storeName') + '</h3>' +
      '<div class="setrow" data-act="edit-store">' +
      '<span class="ic">' + K.ic('shop', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.esc(K.storeName()) + '</div><div class="d">' + K.t('edit') + '</div></div>' +
      '<span class="v">' + K.ic('edit', 16) + '</span></div></div>' +
      '<div class="card"><h3>' + K.t('language') + ' · ' + K.t('defCurrency') + '</h3>' +
      langSeg + '<div style="height:10px"></div>' + curSeg +
      '<div class="hint" style="font-size:11.5px;color:#8fa0bd;margin-top:8px">' + K.t('defCurrencyHint') + '</div></div>' +
      '<div class="card"><h3>' + K.t('pinLock') + '</h3>' +
      '<div class="setrow" data-act="pin-set">' +
      '<span class="ic">' + K.ic('lock', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t(hasPin ? 'changePin' : 'setPin') + '</div>' +
      '<div class="d">' + K.t(hasPin ? 'pinOn' : 'pinOff') + '</div></div>' +
      '<span class="v">' + K.ic('back', 16) + '</span></div>' +
      (hasPin ? '<div class="setrow" data-act="pin-remove">' +
        '<span class="ic" style="background:#fdecea;color:#e5484d">' + K.ic('x', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.t('removePin') + '</div></div></div>' : '') +
      '</div>' +
      '<div class="card"><h3>' + K.t('reports') + '</h3>' +
      '<div class="setrow" data-act="nav" data-view="reports">' +
      '<span class="ic">' + K.ic('chart', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t('reports') + '</div><div class="d">PDF · Excel</div></div>' +
      '<span class="v">' + K.ic('back', 16) + '</span></div></div>' +
      '<div class="card"><h3>' + K.t('backup') + '</h3>' +
      (K.APP.web ? '<div class="hintbox">' + K.ic('cloud', 16) + '<span>' + K.t('webWarn') + '</span></div>' : '') +
      '<div class="setrow" data-act="backup">' +
      '<span class="ic">' + K.ic('cloud', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t(K.APP.web ? 'backupFile' : 'backupDrive') + '</div>' +
      '<div class="d">' + K.t(K.APP.web ? 'backupFileHint' : 'backupHint') + '</div></div></div>' +
      '<div class="setrow" data-act="restore">' +
      '<span class="ic">' + K.ic('download', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t('restore') + '</div></div></div>' +
      /* 2.14: no dead buttons - the row only shows where the platform keeps snapshots */
      (K.N && K.N.snaps
        ? '<div class="setrow" data-act="restore-prev">' +
          '<span class="ic">' + K.ic('undo', 18) + '</span>' +
          '<div class="t"><div class="n">' + K.t('restorePrev') + '</div></div></div>'
        : '') + '</div>' +
      '<div class="card"><h3>' + K.t('about') + '</h3>' +
      '<div class="kv"><span class="k">' + K.t('appName') + '</span><span class="v">' + K.t('version') + ' ' + K.esc(K.APP.version) + '</span></div>' +
      '<div class="kv"><span class="k">' + K.t('developer') + '</span><span class="v" id="dev-name">' +
      K.esc(S.lang === 'ar' ? K.APP.devAr : K.APP.devEn) + '</span></div>' +
      (K.APP.phone ?
        '<div class="kv"><span class="k">' + K.t('mobile') + '</span>' +
        '<span class="v"><span id="dev-phone" dir="ltr" data-act="call" data-phone="' + K.esc(K.APP.phone) + '" ' +
        'style="direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums;color:#1a73e8;font-weight:800">' +
        K.esc(K.APP.phone) + '</span></span></div>' : '') +
      '<div class="muted" style="font-size:12px;margin-top:8px">' + K.t('aboutText') + '</div>' +
      '<div class="muted" style="font-size:12px;margin-top:6px;font-weight:700">' + K.esc(K.t('developedBy')) +
      (K.APP.phone ? ' \u00B7 <bdi dir="ltr">' + K.esc(K.APP.phone) + '</bdi>' : '') + '</div></div>';

    return {
      top: '<div class="who"><div class="txt"><h1>' + K.t('settings') + '</h1>' +
        '<span class="sub">' + K.t(K.APP.web ? 'dataBrowser' : 'dataLocal') + '</span></div>' +
        '<span class="shop">' + K.ic('gear', 19) + '</span></div>',
      body: body,
      nav: 'settings'
    };
  };

  /* ---------------- reports ---------------- */
  K.views.reports = function () {
    var partyOpts = S.data.parties.map(function (p) {
      return '<option value="' + K.esc(p.id) + '">' + K.esc(p.name) +
        (p.kind === 'supplier' ? ' (' + K.t('suppliers') + ')' : '') + '</option>';
    }).join('');
    function card(title, desc, act, icon) {
      return '<div class="card repcard" data-act="' + act + '">' +
        '<span class="ic repic">' + K.ic(icon, 20) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(title) + '</div><div class="d">' + K.esc(desc) + '</div></div>' +
        '<span class="v">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 16) + '</span></div>';
    }
    var body = '<div class="card" style="padding:6px 12px">' +
      card(K.t('pdfTx'), K.t('pdfTxDesc'), 'pdf-tx', 'file') +
      card(K.t('pdfBalances'), K.t('pdfBalDesc'), 'pdf-balances', 'chart') +
      card(K.t('pdfCash'), K.t('pdfCashDesc'), 'pdf-cash', 'wallet') +
      '</div>' +
      '<div class="card"><h3>' + K.t('pdfStatement') + '</h3>' +
      '<div class="hint" style="font-size:12px;color:#8fa0bd;margin-bottom:8px">' + K.t('pdfStmtDesc') + '</div>' +
      '<div class="field"><select id="stmt-party">' + (partyOpts || '<option value="">—</option>') + '</select></div>' +
      '<button class="btn primary" data-act="pdf-statement-pick">' + K.ic('file', 16) + K.t('pdfStatement') + '</button></div>' +
      '<div class="card"><h3>Excel</h3>' +
      '<div class="hint" style="font-size:12px;color:#8fa0bd;margin-bottom:8px">' + K.t('xlsxDesc') + '</div>' +
      '<button class="btn primary" data-act="xlsx">' + K.ic('download', 16) + K.t('excel') + '</button></div>';
    return {
      top: '<div class="who"><div class="txt"><h1>' + K.t('reports') + '</h1>' +
        '<span class="sub">' + K.t('reportsSub') + '</span></div></div>' +
        '<button class="circle ghost" data-act="back-settings">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>',
      body: body,
      nav: false
    };
  };
})();
