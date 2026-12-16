/* Hesabat Personal - views */
(function () {
  'use strict';
  var K = window.K, S = K.S;
  K.views = {};
  /* 2.51: a range of two dates is one left-to-right run inside an RTL line - otherwise the two
     dates swap places around the dash and the newer one reads first */
  function ltr(s) {
    return String(s).replace(/(\d{1,2}\/\d{1,2}\/\d{4})\s*[\u2014\u2013-]\s*(\d{1,2}\/\d{1,2}\/\d{4})/g,
      '<span class="ltrnum" dir="ltr">$1 \u2014 $2</span>');
  }


  function eyeBtn() {
    return '<button class="circle ghost" data-act="toggle-hide">' + K.ic(S.hide ? 'eyeoff' : 'eye', 19) + '</button>';
  }
  function storeTop(sub) {
    /* 2.25: the activity icon is a bank and sits at the far right, the name beside it */
    return '<div class="who"><span class="shop">' + K.ic('bank', 19) + '</span>' +
      '<div class="txt"><h1>' + K.esc(K.storeName()) + '</h1>' +
      '<span class="sub">' + K.esc(sub) + '</span></div></div>' + eyeBtn();
  }
  /* currency chips: every currency on screen with its own balance, never summed */
  function cashTotalsFor(cur) {
    var q = S.cq || '';
    /* 2.65: the card follows what the list is showing - a running search narrows the figures,
       and clearing it puts them back */
    if ((!S.month || S.month === 'all') && !q) { return K.cashTotals()[cur] || { in: 0, out: 0 }; }
    var t = { in: 0, out: 0 };
    S.data.cash.forEach(function (c) {
      if (K.isArchived(c) || c.closingId) { return; }
      if ((c.cur || 'EGP') !== cur) { return; }
      if (!monthMatches(c.date)) { return; }
      if (q && !(K.match(c.note, q) || K.match(c.type === 'expense' ? K.t('expense') : K.t('income'), q) ||
        K.match(c.amount, q))) { return; }
      if (c.type === 'expense') { t.out += Number(c.amount) || 0; } else { t.in += Number(c.amount) || 0; }
    });
    return t;
  }
  function ccyChips(kind, rng, parties) {
    var list = K.ccyList(kind || 'debts');
    var act = K.ccyActive(kind || 'debts');
    if (list.length < 2) { return ''; }
    return '<div class="ccy">' + list.map(function (c) {
      /* 2.43: the chip carries the same figure as the card under it - «متاح», the positive
         balances of that currency - and never the net difference it used to show */
      var bal;
      if (kind === 'cash') {
        var t = cashTotalsFor(c);
        bal = t.in - t.out;
      } else {
        var sp = K.kindSplit(S.tab, rng, parties)[c] || { pos: 0, neg: 0 };
        bal = sp.pos;
      }
      return '<button class="' + (c === act ? 'on' : '') + '" data-act="set-ccy" data-v="' + c + '">' +
        '<span class="cs">' + K.esc(K.curSym(c)) + '</span>' +
        '<span class="cb">' + K.money(bal, c).replace(' ' + K.curSym(c), '') + '</span></button>';
    }).join('') + '</div>';
  }
  /* 2.25: the month filter is the calendar alone - the range lives in its label */
  function monthChip() {
    var on = S.month && S.month !== 'all';
    return '<button class="circle ghost' + (on ? ' on' : '') + '" data-act="open-month" ' +
      'aria-label="' + K.esc(K.t('month') + ': ' + K.rangeLabel()) + '">' + K.ic('cal', 18) + '</button>';
  }
  /* 2.25: the sort filter is an icon beside the calendar */
  function sortBtn() {
    var lbl = S.sort === 'name' ? 'sortName' : (S.sort === 'newest' ? 'sortDate' : (S.sort === 'currency' ? 'sortCur' : 'sortBalance'));
    return '<button class="circle ghost' + (S.sort === 'currency' ? ' on' : '') + '" data-act="open-sort" aria-label="' +
      K.esc(K.t('sortBy') + ': ' + K.t(lbl)) + '">' + K.ic('filter', 18) + '</button>';
  }
  /* 2.25: the selection switch lives outside the search box, at the far right of the row */
  /* 2.62: one button, two jobs - the first tap starts selecting, the next one picks every row
     on screen, and the one after it clears them. No word for it anywhere in the row. */
  function selBtn() {
    return '<button class="circle ghost' + (S.select ? ' on' : '') + '" data-act="sel-toggle" aria-label="' +
      K.esc(K.t('selectMode')) + '">' + K.ic('check', 18) + '</button>';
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
  K.padHtml = function (pinned) {
    function b(k, label, cls) {
      return '<button type="button" class="' + (cls || '') + '" data-act="pad" data-k="' + k + '">' +
        label + '</button>';
    }
    var bs = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M9 5h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="M12.5 9.6l4 4M16.5 9.6l-4 4"/></svg>';
    return '<div class="padwrap' + (pinned ? ' pinned' : '') + '">' +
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
  /* 2.24: the strip is built on its own so the search box can refresh it on every keystroke
     instead of waiting for a full render */
  /* 2.30: the card is the 2.28 one again - the currency chips and, for the currency picked in
     them, what came in, what went out and the difference. The per-currency table moved to the
     balances-summary page. */
  K.debtsTotals = function () {
    var cur = K.ccyActive('debts');
    var rng = K.filtering();
    /* 2.23: while a search is on, the strip above is the total of what the search shows */
    var searchList = S.q ? K.filteredParties() : null;
    var split = K.kindSplit(S.tab, rng, searchList)[cur] || { pos: 0, neg: 0 };
    return '<div class="totals">' + ccyChips('debts', rng, searchList) +
      '<div class="totrow">' +
      '<div class="tot"><span class="lbl">' + K.t('cardAvail') + '</span>' +
      '<span class="amt green">' + K.money(split.pos, cur) + '</span></div>' +
      '<div class="divider"></div>' +
      '<div class="tot"><span class="lbl">' + K.t('cardDue') + '</span>' +
      '<span class="amt red">' + K.money(-Math.abs(split.neg), cur) + '</span></div></div></div>' +
      (rng ? '<div class="muted" style="text-align:center;font-size:var(--fs-1);margin:-4px 0 10px">' +
        K.t('periodLabel') + ': ' + K.esc(K.rangeLabel()) + '</div>' : '');
  };

  /* 2.28: the section row has its own renderer, so the live search can redraw it alone -
     it sits outside #list-body / #cash-body and used to wait for a full render */
  K.debtsSec = function () {
    var isCust = S.tab === 'customer';
    var ids = K.visiblePartyIds();
    return '<h2>' + K.t(isCust ? 'customersCount' : 'suppliersCount') +
      ' <span>(' + K.filteredParties().length + ')</span></h2>';
  };
  K.cashSec = function () {
    var cur = K.ccyActive('cash');
    var ids = K.visibleCashIds();
    return '<h2>' + K.t('txs') + ' (' + K.esc(K.curSym(cur)) + ') <span>(' + ids.length + ')</span></h2>';
  };

  K.views.debts = function () {
    var isCust = S.tab === 'customer';
    /* the counter says how many rows are actually on screen (search + range) */
    var count = K.filteredParties().length;
    /* 2.25: the archive sits in the same row as the two tabs */
    var tabs = '<div class="tabs">' +
      '<button class="' + (isCust ? 'on' : '') + '" data-act="tab" data-v="customer">' + K.t('customers') + '</button>' +
      '<button class="' + (!isCust ? 'on' : '') + '" data-act="tab" data-v="supplier">' + K.t('suppliers') + '</button>' +
      '<button class="tabact" data-act="open-archive" data-kind="debts">' + K.ic('archive', 16) +
      '<span>' + K.t('archive') + '</span></button>' +
      '</div>';
    var pills = '';
    var totals = K.debtsTotals();
    /* 2.27: the section row sits under the search box and stays there with it */
    var sec = '<div class="sec stick" id="sec-row">' + K.debtsSec() + '</div>';
    var toolbar = '<div class="toolbar">' +
      selBtn() +
      '<div class="searchbox">' + K.ic('search', 17) +
      '<input data-act="search" type="text" placeholder="' + K.esc(K.t('searchCustomers')) + '" value="' + K.esc(S.q) + '">' +
      '<button type="button" class="xbtn' + (S.q ? '' : ' hide') + '" data-act="clear-search" aria-label="' +
      K.esc(K.t('cancel')) + '">×</button></div>' +
      monthChip() + sortBtn() +
      /* 2.46: the long screenshot, beside the filter and the date */
      '<button class="circle ghost" data-act="shot" aria-label="' + K.esc(K.t('shotPage')) + '">' +
        K.ic('camera', 18) + '</button>' +
      /* 2.62: the import icon and the preview icon are gone from this row - the + carries the
         import now (item 8), and the preview was the second document icon (item 4) */
      /* 2.23: a page of its own for the tab - totals per currency, a name search, every movement */
      '<button class="circle ghost" data-act="open-summary" aria-label="' +
        K.esc(K.t('summaryTitle')) + '">' + K.ic('chart', 19) + '</button>' +
      /* landscape only: the add button lives in this row instead of floating over the
         list, where it used to sit on the first row's avatar */
      (S.select ? '' : '<button class="circle addbtn" data-act="open-party" data-kind="' + S.tab + '" ' +
        'aria-label="' + K.esc(K.t(isCust ? 'addCustomer' : 'addSupplier')) + '">' + K.ic('plus', 18) + '</button>') +
      '</div>';
    return {
      /* 2.16: on a phone lying on its side the add button moves into the top bar, so it never
         sits on the search row (portrait keeps the floating button) */
      top: storeTop(K.t('debtsBook')) + (S.select ? '' :
        '<button class="circle addtop" data-act="open-party" data-kind="' + S.tab + '" aria-label="' +
        K.esc(K.t(isCust ? 'addCustomer' : 'addSupplier')) + '">' + K.ic('plus', 18) + '</button>'),
      tabs: '',
      /* 2.29: tabs, then the balances card, then the search row, then the section row - one
         sticky block, so the tabs stay on top and nothing is painted over anything */
      body: '<div class="head-block">' + tabs +
        '<div id="totals-box">' + totals + '</div>' + pills + toolbar + sec + '</div>' +
        /* 2.45: the accounts list scrolls in its own box, like the movements do - a shop with
           thirty accounts must still reach the last one */
        '<div id="list-body" class="shell-scroll">' + K.listBody() + '</div>',
      nav: 'debts',
      /* 2.44: the page itself never scrolls - the header, the tabs, the balances card, the
         search row and the section row stay put. The account list is left at its natural
         height (no inner scroll) until the user asks for it. */
      shell: true,
      actionbar: S.select
        ? selBar(Object.keys(S.picked).length, 'archive-selected-parties', 'delete-selected-parties')
        : null,
      /* 2.23: the + alone, same place and colour as before */
      fab: S.select ? null : { act: 'open-party', attrs: ' data-kind="' + S.tab + '"', label: '', icon: 'plus' }
    };
  };

  /* 2.52: the order of the accounts lives in one place, so the list and its counter can never
     disagree. «وفق العملة» groups them by currency: the group with the most accounts first (the
     pound wins a tie), inside a group the biggest balance first, and a zero balance last in its
     own group. */
  K.sortParties = function (list, rng) {
    var arr = list.slice();
    if (S.sort === 'name') {
      arr.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    } else if (S.sort === 'newest') {
      arr.sort(function (a, b) {
        var da = K.lastDate(a), db = K.lastDate(b);
        if (da !== db) { return da < db ? 1 : -1; }
        return String(a.name).localeCompare(String(b.name));
      });
    } else if (S.sort === 'currency') {
      var groups = {};
      arr.forEach(function (p) {
        var c = p.cur || 'EGP';
        (groups[c] = groups[c] || []).push(p);
      });
      var codes = Object.keys(groups).sort(function (a, b) {
        if (groups[a].length !== groups[b].length) { return groups[b].length - groups[a].length; }
        if (a === 'EGP') { return -1; }
        if (b === 'EGP') { return 1; }
        return a < b ? -1 : 1;
      });
      var out = [];
      codes.forEach(function (code) {
        groups[code].sort(function (a, b) {
          var ba = Math.abs(K.partyBalance(a, rng)), bb = Math.abs(K.partyBalance(b, rng));
          var za = ba === 0 ? 1 : 0, zb = bb === 0 ? 1 : 0;
          if (za !== zb) { return za - zb; }
          if (ba !== bb) { return bb - ba; }
          return String(a.name).localeCompare(String(b.name));
        });
        groups[code].forEach(function (p) { out.push(p); });
      });
      return out;
    } else {
      arr.sort(function (a, b) {
        var ba = Math.abs(K.partyBalance(a, rng)), bb = Math.abs(K.partyBalance(b, rng));
        if (ba !== bb) { return bb - ba; }
        return String(a.name).localeCompare(String(b.name));
      });
    }
    return arr;
  };

  K.listBody = function () {
    var isCust = S.tab === 'customer';
    var rng = K.filtering();
    var list = K.sortParties(K.filteredParties(), rng);
    if (!list.length) {
      return '<div class="empty"><div class="big">' + K.ic(isCust ? 'users' : 'shop', 30) + '</div>' +
        '<p>' + K.t(S.q ? 'noResults' : (isCust ? 'noCustomers' : 'noSuppliers')) + '</p>' +
        (S.q || (S.month && S.month !== 'all') ? '' : '<p class="hint">' + K.t(isCust ? 'hintAddFirst' : 'hintAddFirstSup') + '</p>') + '</div>';
    }
    var lastCur = null;
    var rows = list.map(function (p) {
      var b = K.partyBalance(p, rng);
      var cur = p.cur || 'EGP';
      var head = '';
      if (S.sort === 'currency' && cur !== lastCur) {
        lastCur = cur;
        head = '<div class="curhead"><span>' + K.esc(K.curName(cur)) + '</span>' +
          '<span class="n">(' + list.filter(function (x) { return (x.cur || 'EGP') === cur; }).length + ')</span></div>';
      }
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
      return head + '<div class="row' + (S.select && S.picked[p.id] ? ' picked' : '') + '" data-act="' +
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
  /* 2.49: the statement draws 50 rows at a time. A book with thousands of movements used to build
     every row on every keystroke of the note search. The search and the filters still run over
     every movement; only the drawing is cut, and the rest comes on scroll or on the button. */
  K.STEP = 50;
  /* 2.64: the movements the statement page is showing right now - the same filter the rows use -
     so select-all inside an account means what it says and never reaches a hidden movement */
  K.visibleEntryIds = function () {
    var p = K.party(S.partyId);
    if (!p) { return []; }
    var q = String(S.pq || '').toLowerCase();
    return K.entriesLive(p.id).filter(function (e) {
      if (!K.partyMatch(e.date)) { return false; }
      return q ? String(e.note || '').toLowerCase().indexOf(q) >= 0 : true;
    }).map(function (e) { return e.id; });
  };

  K.partyRows = function (p, all) {
    if (!p) { return { html: '', total: 0, shown: 0, drawn: 0 }; }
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
    var shown = withBal.filter(function (o) {
      /* 2.49: the calendar beside the search hides rows by date - the balance run above is still
         over every movement, so a row never shows a balance that skipped something */
      if (!K.partyMatch(o.e.date)) { return false; }
      return pq ? String(o.e.note || '').toLowerCase().indexOf(pq) >= 0 : true;
    });
    var limit = all ? shown.length : Math.min(shown.length, S.pqLimit || K.STEP);
    var rest = shown.length - limit;
    var list;
    if (!withBal.length) {
      list = '<div class="empty"><div class="big">' + K.ic('list', 28) + '</div><p>' + K.t('noOps') + '</p></div>';
    } else if (!shown.length) {
      list = '<div class="empty"><div class="big">' + K.ic('search', 26) + '</div><p>' +
        K.t(pq || K.partyFiltering() ? 'noResults' : 'noOps') + '</p></div>';
    } else {
      list = '<div class="list">' + shown.slice(0, limit).map(function (o) {
        var e = o.e;
        var pay = e.type === 'payment';
        var act = S.select ? 'pick-entry' : 'open-entry-detail';
        /* 2.43: the same shape as the summary - a title on the first line with the amount
           (the note, or the direction when the movement has none), the date and the hour
           on the second line under it */
        /* 2.52: the direction and the note share the first line - «صادر - بقالة» - with the
           amount on the other side; the second line is the balance and the date */
        var dir = K.t(pay ? 'gave' : 'took');
        var title = e.note ? (dir + ' - ' + e.note) : dir;
        return '<div class="op' + (S.select && S.picked[e.id] ? ' picked' : '') + '" data-act="' + act +
          '" data-id="' + K.esc(e.id) + '">' +
          (S.select ? pickMark(e.id) : '') +
          '<div class="mark ' + (pay ? 'out' : 'in') + '">' + K.ic(pay ? 'minus' : 'plus', 18) + '</div>' +
          '<div class="body"><div class="when"><span class="nm">' + K.esc(title) + '</span></div></div>' +
          '<div class="val"><div class="a ' + (pay ? 'red' : 'green') + '">' + K.money(e.amount, cur) + '</div></div>' +
          /* 2.49: the day and the hour moved into the running-balance line - the balance keeps
             its place, the date takes the far end under the amount, the middle stays empty */
          '<div class="bal"><span class="bt">' + K.t('balance') + ' ' + K.money(o.bal, cur) + '</span>' +
          '<span class="dt">' + K.esc(K.when(e.date, e.ts)) + '</span></div></div>';
      }).join('') + '</div>' +
        (rest > 0 ? '<div class="more"><button class="btn ghost" data-act="party-more">' +
          K.t('loadMore') + ' (' + rest + ')</button></div>' : '');
    }
    return { html: list, total: entries.length, shown: shown.length, drawn: Math.min(limit, shown.length) };
  };

  /* 2.49: draw the next 50 rows of the statement, keeping the box where it is */
  K.moreParty = function () {
    if (S.view !== 'party') { return; }
    var p = K.party(S.partyId);
    if (!p) { return; }
    var all = K.partyRows(p);
    if (all.drawn >= all.shown) { return; }
    S.pqLimit = (S.pqLimit || K.STEP) + K.STEP;
    var pb = document.getElementById('party-body');
    if (pb) { pb.innerHTML = K.partyRows(p).html; }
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
      '<button data-act="open-report" data-pid="' + K.esc(p.id) + '">' + K.ic('file', 19) + '</button>' +
      '<button data-act="open-party" data-id="' + K.esc(p.id) + '">' + K.ic('edit', 19) + '</button>' +
      '<button data-act="call" data-phone="' + K.esc(p.phone || '') + '">' + K.ic('phone', 19) + '</button>' +
      '</div></div>' +
      '<div style="margin-top:12px"><button class="btn" style="margin:0" data-act="open-report" data-pid="' +
      K.esc(p.id) + '">' + K.ic('chart', 16) + K.t('viewReport') + '</button></div>' +
      (p.note ? '<div class="note">' + K.esc(p.note) + '</div>' : '') +
      '</div>';

    var pickedCount = Object.keys(S.picked).length;

    return {
      top: '<button class="circle ghost" data-act="back">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.esc(p.name) + '</h1>' +
        '<span class="sub">' + K.t(p.kind === 'customer' ? 'customers' : 'suppliers') + ' · ' + K.esc(K.curName(cur)) + '</span></div></div>',
      body: '<div class="head-block">' + card + '<div class="sec"><h2>' + K.t('operations') + ' <span>(' +
        (pq ? rows.shown + ' / ' + rows.total : rows.total) + ')</span></h2></div>' +
        (entries.length ? '<div class="toolbar">' + selBtn() + '<div class="searchbox">' + K.ic('search', 17) +
          '<input data-act="search-party" type="text" placeholder="' + K.esc(K.t('searchNote')) +
          '" value="' + K.esc(S.pq || '') + '">' +
          '<button type="button" class="xbtn' + (S.pq ? '' : ' hide') + '" data-act="clear-search-party" aria-label="' +
          K.esc(K.t('cancel')) + '">×</button></div>' +
          /* 2.49: this statement's own date filter, the same sheet as the other pages */
          '<button class="circle ghost' + (K.partyFiltering() ? ' on' : '') + '" data-act="open-party-month" ' +
            'aria-label="' + K.esc(K.t('month') + ': ' + K.partyRangeLabel()) + '">' + K.ic('cal', 18) + '</button>' +
          /* 2.48: the long image of this statement, beside the search box */
          '<button class="circle ghost" data-act="shot" aria-label="' + K.esc(K.t('shotPage')) + '">' +
            K.ic('camera', 18) + '</button></div>' : '') + '</div>' +
        '<div id="party-body" class="shell-scroll">' + list + '</div>',
      nav: false,
      shell: true,
      actionbar: S.select
        ? selBar(pickedCount, 'archive-selected-entries', 'delete-selected-entries')
        : '<div class="actionbar">' +
          '<button class="pos" data-act="open-entry-new" data-pid="' + K.esc(p.id) + '" data-type="debt">' +
          K.ic('plus', 17) + K.t('took') + '</button>' +
          '<button class="neg" data-act="open-entry-new" data-pid="' + K.esc(p.id) + '" data-type="payment">' +
          K.ic('minus', 17) + K.t('gave') + '</button></div>'
    };
  };

  /* ---------------- entry detail ---------------- */
  /* 2.62 (item 3): the report button opens a page of its own for the account - its totals, a
     search, a sort and the camera, then every movement it holds. */
  K.reportTotals = function (p) {
    var sum = { in: 0, out: 0, avail: 0 };
    if (!p) { return sum; }
    K.entriesLive(p.id).forEach(function (e) {
      var a = Number(e.amount) || 0;
      if (e.type === 'payment') { sum.out += a; } else { sum.in += a; }
    });
    sum.avail = sum.in - sum.out;
    return sum;
  };
  K.reportRows = function (p) {
    if (!p) { return ''; }
    var cur = p.cur || 'EGP';
    var q = String(S.rq || '').toLowerCase();
    var list = K.entriesLive(p.id).slice();
    if (q) {
      list = list.filter(function (e) { return String(e.note || '').toLowerCase().indexOf(q) >= 0; });
    }
    list.sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
    if (S.rsort !== 'old') { list.reverse(); }
    if (!list.length) {
      return '<div class="empty"><div class="big">' + K.ic(q ? 'search' : 'list', 26) + '</div><p>' +
        K.t(q ? 'noResults' : 'noOps') + '</p></div>';
    }
    return '<div class="list">' + list.map(function (e) {
      var pay = e.type === 'payment';
      var dir = K.t(pay ? 'gave' : 'took');
      var title = e.note ? (dir + ' - ' + e.note) : dir;
      return '<div class="op" data-act="open-entry-detail" data-id="' + K.esc(e.id) + '">' +
        '<div class="mark ' + (pay ? 'out' : 'in') + '">' + K.ic(pay ? 'minus' : 'plus', 18) + '</div>' +
        '<div class="body"><div class="when"><span class="nm">' + K.esc(title) + '</span></div></div>' +
        '<div class="val"><div class="a ' + (pay ? 'red' : 'green') + '">' + K.money(e.amount, cur) + '</div></div>' +
        '<div class="bal"><span class="bt"></span><span class="dt">' + K.esc(K.when(e.date, e.ts)) + '</span></div></div>';
    }).join('') + '</div>';
  };

  K.views.report = function () {
    var p = K.party(S.reportPid);
    if (!p) { return { top: storeTop(K.t('debtsBook')), body: '', nav: false }; }
    var cur = p.cur || 'EGP';
    var sum = K.reportTotals(p);
    var card = '<div class="totals">' +
      '<div class="totrow">' +
      '<div class="tot"><span class="lbl">' + K.t('took') + '</span>' +
      '<span class="amt green">' + K.money(sum.in, cur) + '</span></div>' +
      '<div class="divider"></div>' +
      '<div class="tot"><span class="lbl">' + K.t('gave') + '</span>' +
      '<span class="amt red">' + K.money(-sum.out, cur) + '</span></div></div>' +
      '<div class="cashbal"><span class="lbl">' + K.t('available') + '</span>' +
      '<span class="amt ' + (sum.avail >= 0 ? 'green' : 'red') + '">' + K.money(sum.avail, cur) + '</span></div></div>';
    var bar = '<div class="toolbar">' +
      '<div class="searchbox">' + K.ic('search', 17) +
      '<input data-act="search-report" type="text" placeholder="' + K.esc(K.t('searchNote')) +
      '" value="' + K.esc(S.rq || '') + '">' +
      '<button type="button" class="xbtn' + (S.rq ? '' : ' hide') + '" data-act="clear-search-report" aria-label="' +
      K.esc(K.t('cancel')) + '">\u00D7</button></div>' +
      '<button class="circle ghost' + (S.rsort === 'old' ? ' on' : '') + '" data-act="sort-report" aria-label="' +
      K.esc(K.t('sortBy')) + '">' + K.ic('filter', 18) + '</button>' +
      '<button class="circle ghost" data-act="shot" aria-label="' + K.esc(K.t('shotPage')) + '">' +
      K.ic('camera', 18) + '</button></div>';
    var n = K.entriesLive(p.id).length;
    var sec = '<div class="sec stick" id="sec-row"><h2>' + K.t('operations') +
      ' <span>(' + n + ')</span></h2></div>';
    return {
      top: '<button class="circle ghost" data-act="back-report">' +
        K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.esc(p.name) + '</h1>' +
        '<span class="sub">' + K.t(p.kind === 'customer' ? 'customers' : 'suppliers') + ' \u00B7 ' +
        K.esc(K.curName(cur)) + '</span></div></div>' +
        '<button class="circle ghost" data-act="pdf-statement" data-pid="' + K.esc(p.id) + '" aria-label="' +
        K.esc(K.t('savePdf')) + '">' + K.ic('file', 19) + '</button>',
      body: '<div class="head-block">' + card + bar + sec + '</div>' +
        '<div id="report-body" class="shell-scroll">' + K.reportRows(p) + '</div>',
      nav: false,
      shell: true
    };
  };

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
      '<div class="hint muted center" style="font-size:var(--fs-1)">' + K.t('editHint') + '</div>';
    return {
      /* 2.67: the button leads the bar - in rtl the first child takes the right edge */
      top: '<button class="circle ghost" data-act="back-party">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.esc(p ? p.name : '') + '</h1>' +
        '<span class="sub">' + K.esc(pay ? K.t('gave') : K.t('took')) + '</span></div></div>',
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
      /* 2.21: the list search reads the account NAME only (the note search lives inside
         the account itself, and that one is unchanged) */
      return K.match(p.name, S.q);
    });
    return K.sortParties(list, S.month && S.month !== 'all');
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
      var act = S.select ? 'pick-cash' : 'open-cashview';
      return '<div class="op' + (S.select && S.picked[c.id] ? ' picked' : '') + '" data-act="' + act + '" data-id="' + K.esc(c.id) + '">' +
        (S.select ? pickMark(c.id) : '') +
        '<div class="mark ' + (exp ? 'out' : 'in') + '">' + K.ic(exp ? 'minus' : 'plus', 18) + '</div>' +
        /* 2.49: the day and the hour took the place of the direction under the amount, and
           the direction moved up to the head of the row on the right */
        '<div class="body"><div class="when"><span class="nm">' + K.t(exp ? 'expense' : 'income') + '</span></div>' +
        '<div class="bal"><span class="bt">' + K.t('balance') + ' ' + K.money(o.bal, cur) + '</span></div>' +
        (c.note ? '<div class="nt">' + K.esc(c.note) + '</div>' : '') + '</div>' +
        '<div class="val"><div class="a ' + (exp ? 'red' : 'green') + '">' + K.money(c.amount, cur) + '</div>' +
        '<div class="t">' + K.esc(K.when(c.date, c.ts)) + '</div></div></div>';
    }).join('') + '</div>';
  };

  /* 2.66: the card is one function so the search can redraw it on every keystroke - the same
     thing the accounts book does with K.debtsTotals */
  K.cashCard = function () {
    var cur = K.ccyActive('cash');
    var t = cashTotalsFor(cur);
    /* 2.27: the remaining balance lives inside the same white card, pinned with it */
    return '<div class="totals">' + ccyChips('cash') +
      '<div class="totrow">' +
      '<div class="tot"><span class="lbl">' + K.t('income') + '</span>' +
      '<span class="amt green">' + K.money(t.in, cur) + '</span></div>' +
      '<div class="divider"></div>' +
      '<div class="tot"><span class="lbl">' + K.t('expense') + '</span>' +
      '<span class="amt red">' + K.money(t.out, cur) + '</span></div></div>' +
      '<div class="cashbal"><span class="lbl">' + K.t('balance') + '</span>' +
      '<span class="amt ' + ((t.in - t.out) >= 0 ? 'green' : 'red') + '">' +
      K.money(t.in - t.out, cur) + '</span></div></div>';
  };

  K.views.cash = function () {
    var cur = K.ccyActive('cash');
    /* 2.26: the cash card is pinned the same way as the accounts card */
    var totals = '<div id="cash-totals">' + K.cashCard() + '</div>';
    var balance = '';
    var toolbar = '<div class="toolbar">' +
      '<div class="searchbox">' + K.ic('search', 17) +
      '<input data-act="search-cash" type="text" placeholder="' + K.esc(K.t('searchCashPh')) + '" value="' + K.esc(S.cq) + '">' +
      '<button type="button" class="xbtn' + (S.cq ? '' : ' hide') + '" data-act="clear-search-cash" aria-label="' +
      K.esc(K.t('cancel')) + '">×</button></div>' +
      monthChip() +
      '<button class="circle ghost" data-act="shot" aria-label="' + K.esc(K.t('shotPage')) + '">' +
        K.ic('camera', 18) + '</button>' +
      /* 2.55: import movements out of a picture into the cash book */
      '<button class="circle ghost" data-act="import-open" data-kind="cash" aria-label="' +
        K.esc(K.t('importBtn')) + '">' + K.ic('doc', 18) + '</button>' + '</div>';
    toolbar = '<div class="toolbar">' + selBtn() + toolbar.replace('<div class="toolbar">', '');
    var pills = '<div class="pills">' +
      '<button data-act="open-archive" data-kind="cash">' + K.ic('archive', 16) + K.t('archive') + '</button>' +
      '<button data-act="close-txs">' + K.ic('folder', 16) + K.t('closeTxs') + '</button>' +
      '</div>';
    /* the counter is the number of rows under it: currency + range + search */
    var sec = '<div class="sec stick" id="sec-row">' + K.cashSec() + '</div>';
    var pickedCount = Object.keys(S.picked).length;

    return {
      top: storeTop(K.t('cashBook')),
      /* 2.12: the search sits under أرشيف المعاملات and إنهاء المعاملات */
      body: '<div class="head-block">' + totals + balance + pills + toolbar + sec + '</div>' +
        '<div id="cash-body" class="shell-scroll">' + K.cashRows() + '</div>',
      nav: 'cash',
      shell: true,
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
          /* 2.67: an archived cash movement opens its preview, the same as an archived
             account movement opens the entry preview - not the edit sheet */
          date: c.date, ts: c.ts || 0, id: c.id, act: 'open-cashview',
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

  /* 2.65 (item 3): a cash movement opens a preview of its own before any editing, the same
     shape as a movement inside an account - the amount first, then every detail, then the two
     buttons. The edit sheet is one tap away and the delete keeps its confirmation. */
  K.cashById = function (id) {
    var out = null;
    S.data.cash.forEach(function (c) { if (c.id === id) { out = c; } });
    return out;
  };
  K.cashRunAfter = function (c) {
    var cur = c.cur || 'EGP';
    var list = S.data.cash.filter(function (x) {
      return !K.isArchived(x) && !x.closingId && (x.cur || 'EGP') === cur;
    }).sort(function (a, b) {
      if (a.date === b.date) { return (a.ts || 0) - (b.ts || 0); }
      return a.date < b.date ? -1 : 1;
    });
    var run = 0;
    for (var i = 0; i < list.length; i++) {
      run += (list[i].type === 'expense' ? -1 : 1) * (Number(list[i].amount) || 0);
      if (list[i].id === c.id) { return run; }
    }
    return run;
  };
  K.kvRow = function (k, v) {
    return '<div class="kv"><span class="k">' + K.esc(k) + '</span><span class="v">' + K.esc(v) + '</span></div>';
  };

  K.views.cashview = function () {
    var c = K.cashById(S.cashId);
    if (!c) { return { top: storeTop(K.t('cashBook')), body: '', nav: false }; }
    var cur = c.cur || 'EGP';
    var exp = c.type === 'expense';
    var body = '<div class="balance-card" style="text-align:center">' +
      '<div class="lbl">' + K.esc(K.when(c.date, c.ts)) + '</div>' +
      '<div class="big ' + (exp ? 'red' : 'green') + '">' + K.money(c.amount, cur) + '</div>' +
      '<div class="lbl" style="margin-top:6px">' + K.t(exp ? 'expense' : 'income') + '</div></div>' +
      '<div class="card" style="margin:var(--sp-x10) var(--sp-x14)">' +
      K.kvRow(K.t('type'), K.t(exp ? 'expense' : 'income')) +
      K.kvRow(K.t('amount'), K.money(c.amount, cur)) +
      K.kvRow(K.t('date'), K.fmtDate(c.date)) +
      K.kvRow(K.t('note'), c.note || '—') +
      K.kvRow(K.t('cashBook'), K.t('cashBook')) +
      K.kvRow(K.t('balanceAfter'), K.money(K.cashRunAfter(c), cur)) + '</div>';
    return {
      /* 2.66: the button is the first child, the way storeTop and every other page do it -
         in rtl the first child sits on the right edge */
      top: '<button class="circle ghost" data-act="back-cashview">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.t('cashPreview') + '</h1>' +
        '<span class="sub">' + K.esc(K.t('cashBook')) + '</span></div></div>',
      body: body,
      nav: false,
      actionbar: '<div class="actionbar">' +
        '<button class="pri" data-act="open-cash" data-id="' + K.esc(c.id) + '">' + K.ic('edit', 17) + ' ' + K.t('editTx') + '</button>' +
        '<button class="neg" data-act="del-cash" data-id="' + K.esc(c.id) + '">' + K.ic('trash', 17) + ' ' + K.t('delTx') + '</button></div>'
    };
  };

  /* 2.65 (item 4): a deleted thing opens a preview too - the same details as item 3, with the
     days it has left in the trash and the one button the trash already offers. */
  K.views.trashview = function () {
    var t = null;
    (S.data.trash || []).forEach(function (x) { if (x.id === S.trashId) { t = x; } });
    if (!t) { return { top: storeTop(K.t('trashTitle')), body: '', nav: false }; }
    var l = K.trashLine(t);
    var it = t.item || {};
    var body = '<div class="balance-card" style="text-align:center">' +
      '<div class="lbl">' + K.esc(it.date ? K.when(it.date, it.ts) : '') + '</div>' +
      '<div class="big ' + (l.cls === 'out' ? 'red' : (l.cls === 'in' ? 'green' : '')) + '">' +
      K.esc(l.amount || '') + '</div>' +
      '<div class="lbl" style="margin-top:6px">' + K.esc(l.name) + '</div></div>' +
      '<div class="card" style="margin:var(--sp-x10) var(--sp-x14)">' +
      K.kvRow(K.t('type'), l.sub) +
      (l.amount ? K.kvRow(K.t('amount'), l.amount) : '') +
      (it.date ? K.kvRow(K.t('date'), K.fmtDate(it.date)) : '') +
      (it.note ? K.kvRow(K.t('note'), it.note) : '') +
      K.kvRow(K.t('trashLeft'), K.t('trashDays') + ' ' + K.trashDaysLeft(t) + ' ' + K.t('trashDay')) + '</div>';
    return {
      top: '<button class="circle ghost" data-act="back-trashview">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.t('trashPreview') + '</h1>' +
        '<span class="sub">' + K.esc(K.t('trashTitle')) + '</span></div></div>',
      body: body,
      nav: false,
      actionbar: '<div class="actionbar"><button class="pri" data-act="trash-restore" data-id="' + K.esc(t.id) + '">' +
        K.ic('archive', 17) + ' ' + K.t('trashRestore') + '</button></div>'
    };
  };

  /* ---------------- 2.62: the trash ---------------- */
  K.TRASH_DAYS = 30;
  /* 2.62: one id per trashed thing, so the restore button always finds its own row */
  K.trashId = function () {
    return 't' + Date.now().toString(36) + Math.floor(Math.random() * 100000).toString(36);
  };
  K.trashCount = function () { return (S.data && S.data.trash) ? S.data.trash.length : 0; };
  /* everything older than 30 days goes, on its own, the moment the app opens */
  K.trashPurge = function (d) {
    d = d || S.data;
    if (!d || !Array.isArray(d.trash)) { return 0; }
    var cut = Date.now() - K.TRASH_DAYS * 86400000;
    var before = d.trash.length;
    d.trash = d.trash.filter(function (t) { return t && Number(t.at) > cut; });
    return before - d.trash.length;
  };
  K.trashDaysLeft = function (t) {
    var left = K.TRASH_DAYS - Math.floor((Date.now() - Number(t.at || 0)) / 86400000);
    return Math.max(0, Math.min(K.TRASH_DAYS, left));
  };
  K.trashLine = function (t) {
    var cur = (t.item && t.item.cur) || S.data.settings.cur || 'EGP';
    if (t.kind === 'party') {
      var p = t.item || {};
      var n = (t.entries || []).length;
      /* the balance is the one it had when it went in - its own movements, not the live list */
      var bal = 0;
      (t.entries || []).forEach(function (e) {
        bal += (e.type === 'payment' ? -1 : 1) * (Number(e.amount) || 0);
      });
      return { ic: 'users', cls: 'gray', name: p.name || '', amount: K.money(bal, cur),
        sub: K.t(p.kind === 'supplier' ? 'suppliers' : 'customers') + ' \u00B7 ' + K.t('trashWithOps') + ' (' + n + ')' };
    }
    if (t.kind === 'folder') {
      var cl = t.item || {};
      return { ic: 'folder', cls: 'gray', name: K.t('trashFolder') + ' ' + K.fmtDate(cl.from) + ' - ' + K.fmtDate(cl.to),
        amount: '', sub: (cl.count || 0) + ' ' + K.t('closingCount') };
    }
    var e = t.item || {};
    var pay = e.type === 'payment' || e.type === 'expense';
    return { ic: pay ? 'minus' : 'plus', cls: pay ? 'out' : 'in',
      name: e.note || K.t(pay ? 'gave' : 'took'),
      amount: K.money(e.amount, cur),
      sub: K.t(t.kind === 'cash' ? 'cashBook' : 'debtsBook') + ' \u00B7 ' + K.when(e.date, e.ts) };
  };
  K.views.trash = function () {
    var list = (S.data.trash || []).slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    var rows = list.length ? '<div class="trlist">' + list.map(function (t) {
      var l = K.trashLine(t);
      return '<div class="trrow" data-act="open-trashitem" data-id="' + K.esc(t.id) + '">' +
        '<div class="mk-ic ' + l.cls + '">' + K.ic(l.ic, 18) + '</div>' +
        '<div class="trtxt"><div class="trn">' + K.esc(l.name) + '</div>' +
        '<div class="trs">' + K.esc(l.sub) + '</div></div>' +
        '<div class="trval">' + (l.amount ? '<div class="tra">' + K.esc(l.amount) + '</div>' : '') +
        '<div class="tracts"><span class="trdays">' + K.t('trashDays') + ' ' + K.trashDaysLeft(t) + ' ' + K.t('trashDay') + '</span>' +
        '<button class="trundo" data-act="trash-restore" data-id="' + K.esc(t.id) + '">' + K.t('trashRestore') + '</button></div>' +
        '</div></div>';
    }).join('') + '</div>'
      : '<div class="empty"><div class="big">' + K.ic('trash', 28) + '</div><p>' + K.t('trashEmpty') + '</p></div>';
    return {
      top: '<button class="circle ghost" data-act="back-trash">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.t('trashTitle') + '</h1>' +
        '<span class="sub">' + list.length + ' ' + K.t('trashItems') + '</span></div></div>',
      /* 2.66: the rows live in a scroll box like every other shell page - without it the page
         was cut at the fold and nothing scrolled. The 30-day line scrolls with the list. */
      body: '<div class="shell-scroll plain">' +
        '<div class="trhint">' + K.t('trashHint') + '</div>' + rows +
        '<div class="trhint">' + K.t('trashAuto') + '</div></div>',
      nav: false,
      shell: true
    };
  };

  K.views.archive = function () {
    /* 2.32: two sections only - archived accounts go to the accounts book, with its movements */
    var kind = S.archKind === 'cash' ? 'cash' : 'debts';
    var tabs = '<div class="tabs arch">' +
      '<span class="tabind"></span>' +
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
      if (!arch.length) {
        accs = '<div class="empty"><div class="big">' + K.ic('users', 28) + '</div><p>' +
          K.t('noArchivedAccounts') + '</p></div>';
      }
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
    var body;
    {
      body = accs + folders + (items.length
        ? '<div class="sec"><h2>' + K.t('archived') + ' <span>(' + items.length + ')</span></h2></div>' +
          '<div class="list archive-list">' + dayGroups(items) + '</div>'
        : (kind === 'cash' && folders ? '' :
          '<div class="empty"><div class="big">' + K.ic('archive', 28) + '</div><p>' + K.t('noArchived') + '</p></div>'));
    }

    return {
      top: '<button class="circle ghost" data-act="back-archive">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.t('archive') + '</h1>' +
        '<span class="sub">' + K.t(kind === 'debts' ? 'debtsBook' : 'cashBook') + '</span></div></div>' +
        /* 2.62: the way into the trash, with the number of what is waiting in it */
        '<button class="circle ghost trashbtn" data-act="open-trash" aria-label="' + K.esc(K.t('trashTitle')) + '">' +
        K.ic('trash', 19) + (K.trashCount() ? '<b class="cnt">' + K.trashCount() + '</b>' : '') + '</button>',
      tabs: tabs,
      body: body,
      nav: false,
      after: function () { K.placeTabInd(); },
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
      /* 2.34: the folder's own name is the title - «افتح المجلد» was a verb, not a heading */
      top: '<button class="circle ghost" data-act="back-closing">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.esc(K.fmtDate(cl.from)) + ' \u2014 ' + K.esc(K.fmtDate(cl.to)) + '</h1>' +
        '<span class="sub">' + K.t('closings') + '</span></div></div>',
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
    /* 2.42: the row never disappears - when the phone cannot do it, it sits there greyed out
       with the reason underneath, so the man knows what is going on */
    var bioStatus = (K.bioStatus ? K.bioStatus() : 'error');
    var bioOK = bioStatus === 'ready';
    var bioOn = !!(S.data.settings.bio === true);
    var bioWhy = bioOK ? '' : (K.bioReason ? K.bioReason(bioStatus) : '');
    var idleMin = Number(S.data.settings.idleMin) || 0;
    var langSeg = '<div class="seg">' +
      '<button class="' + (S.lang === 'ar' ? 'on' : '') + '" data-act="set-lang" data-v="ar">العربية</button>' +
      '<button class="' + (S.lang === 'en' ? 'on' : '') + '" data-act="set-lang" data-v="en">English</button></div>';
    /* 2.37: auto / light / dark - one row, the same segmented control as the language */
    var themeNow = (S.data.settings.theme || 'auto');
    var themeSeg = '<div class="seg">' +
      ['auto', 'light', 'dark'].map(function (t) {
        return '<button class="' + (themeNow === t ? 'on' : '') + '" data-act="set-theme" data-v="' + t + '">' +
          K.t('theme' + t.charAt(0).toUpperCase() + t.slice(1)) + '</button>';
      }).join('') + '</div>';
    var curSeg = '<div class="seg">' + K.CUR.map(function (c) {
      return '<button class="' + (S.data.settings.cur === c.code ? 'on' : '') + '" data-act="set-cur" data-v="' +
        c.code + '">' + K.esc(S.lang === 'ar' ? c.ar : c.en) + '</button>';
    }).join('') + '</div>';

    /* 2.27: on the web the refresh row comes first, before anything else */
    var body = (K.APP.web ? '<div class="card"><div class="setrow" data-act="reload-page">' +
      '<span class="ic">' + K.ic('undo', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t('reloadPage') + '</div>' +
      '<div class="d">' + K.t('reloadPageHint') + '</div></div>' +
      '<span class="v">' + K.ic('back', 16) + '</span></div></div>' : '') +
      '<div class="card"><h3>' + K.t('storeName') + '</h3>' +
      '<div class="setrow" data-act="edit-store">' +
      '<span class="ic">' + K.ic('shop', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.esc(K.storeName()) + '</div><div class="d">' + K.t('edit') + '</div></div>' +
      '<span class="v">' + K.ic('edit', 16) + '</span></div></div>' +
      '<div class="card"><h3>' + K.t('theme') + '</h3>' + themeSeg + '</div>' +
      '<div class="card"><h3>' + K.t('language') + ' · ' + K.t('defCurrency') + '</h3>' +
      langSeg + '<div style="height:10px"></div>' + curSeg +
      '<div class="hint" style="font-size:var(--fs-1);color:var(--c-text-2);margin-top:8px">' + K.t('defCurrencyHint') + '</div></div>' +
      '<div class="card"><h3>' + K.t('pinLock') + '</h3>' +
      '<div class="setrow" data-act="pin-set">' +
      '<span class="ic">' + K.ic('lock', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t(hasPin ? 'changePin' : 'setPin') + '</div>' +
      '<div class="d">' + K.t(hasPin ? 'pinOn' : 'pinOff') + '</div></div>' +
      '<span class="v">' + K.ic('back', 16) + '</span></div>' +
      (hasPin ? '<div class="setrow" data-act="pin-remove">' +
        '<span class="ic" style="background:var(--c-danger-bg);color:var(--c-danger)">' + K.ic('x', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.t('removePin') + '</div></div></div>' : '') +
      '<div class="setrow' + (bioOK ? '' : ' off') + '" data-act="bio-toggle" aria-disabled="' + (bioOK ? 'false' : 'true') + '">' +
        '<span class="ic">' + K.ic('finger', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.t('bioTitle') + '</div>' +
        '<div class="d">' + K.esc(bioOK ? K.t('bioDesc') : bioWhy) + '</div></div>' +
        '<span class="v">' + (bioOK ? K.t(bioOn ? 'bioOn' : 'bioOff') : K.t('bioOff')) + '</span></div>' +
      (hasPin ? '<div class="setrow" data-act="idle-cycle">' +
        '<span class="ic">' + K.ic('clock', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.t('idleLock') + '</div></div>' +
        '<span class="v">' + K.t(idleMin ? 'minN' : 'idleOff').replace('{n}', String(idleMin || '')) + '</span></div>' : '') +
      '</div>' +
      /* 2.47: what the totals page's calendar is allowed to move */
      '<div class="card"><h3>' + K.t('sumFilter') + '</h3>' +
      '<div class="setrow" data-act="open-sum-card">' +
      '<span class="ic">' + K.ic('cal', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t(K.sumCardFollows() ? 'sumCardToo' : 'sumOnlyList') + '</div>' +
      '<div class="d">' + K.t(K.sumCardFollows() ? 'sumCardTooHint' : 'sumOnlyListHint') + '</div></div>' +
      '<span class="v">' + K.ic('back', 16) + '</span></div></div>' +
      /* 2.49: the clock the whole app reads - 24-hour, or AM/PM, one choice for every screen */
      '<div class="card"><h3>' + K.t('timeTitle') + '</h3>' +
      '<div class="setrow" data-act="open-time-fmt">' +
      '<span class="ic">' + K.ic('clock', 18) + '</span>' +
      '<div class="t"><div class="n">' + K.t(K.timeFmt() === 'h12' ? 'time12' : 'time24') + '</div>' +
      '<div class="d">' + K.hhmm(Date.now()) + '</div></div>' +
      '<span class="v">' + K.ic('back', 16) + '</span></div></div>' +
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
        'style="direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums;color:var(--c-brand);font-weight:700">' +
        K.esc(K.APP.phone) + '</span></span></div>' : '') +
      '<div class="muted" style="font-size:var(--fs-1);margin-top:8px">' + K.t('aboutText') + '</div>' +
      '<div class="muted" style="font-size:var(--fs-1);margin-top:6px;font-weight:600">' + K.esc(K.t('developedBy')) +
      (K.APP.phone ? ' \u00B7 <bdi dir="ltr">' + K.esc(K.APP.phone) + '</bdi>' : '') + '</div></div>';

    return {
      /* 2.27: the gear leads the header, on the right of the word */
      top: '<div class="who"><span class="shop">' + K.ic('gear', 19) + '</span>' +
        '<div class="txt"><h1>' + K.t('settings') + '</h1>' +
        '<span class="sub">' + K.t(K.APP.web ? 'dataBrowser' : 'dataLocal') + '</span></div></div>',
      body: body,
      nav: 'settings'
    };
  };

  /* ---------------- 2.23: the tab's totals page ---------------- */
  K.sumBody = function () {
    var all = S.data.parties.filter(function (p) { return p.kind === S.tab && !p.archived; });
    var q = String(S.sq || '').toLowerCase();
    var shown = q ? all.filter(function (p) { return String(p.name).toLowerCase().indexOf(q) >= 0; }) : all;
    var items = [];
    shown.forEach(function (p) {
      K.entriesLive(p.id).forEach(function (e) { items.push({ p: p, e: e }); });
    });
    items.sort(function (a, b) {
      if (a.e.date === b.e.date) { return (b.e.ts || 0) - (a.e.ts || 0); }
      return a.e.date < b.e.date ? 1 : -1;
    });
    var rows = items.map(function (it) {
      var e = it.e, pay = e.type === 'payment', cur = e.cur || it.p.cur || 'EGP';
      return '<div class="op"><div class="mark ' + (pay ? 'out' : 'in') + '">' + K.ic(pay ? 'minus' : 'plus', 18) + '</div>' +
        '<div class="body"><div class="when"><span class="nm">' + K.esc(it.p.name) + '</span></div>' +
        /* 2.43: the name and the amount share the first line, the date and the hour take
           the second one - they used to sit beside the name and squeeze it to nothing */
        '<div class="dt"><span class="tm">' + K.esc(K.when(e.date, e.ts)) + '</span></div>' +
        (e.note ? '<div class="nt">' + K.esc(e.note) + '</div>' : '') + '</div>' +
        '<div class="val"><div class="a ' + (pay ? 'red' : 'green') + '">' + K.money(e.amount, cur) + '</div>' +
        '<div class="t">' + K.t(pay ? 'gave' : 'took') + '</div></div></div>';
    }).join('');
    /* 2.44: the section row and the list are built apart - the title stays pinned with the
       rest of the header and only the rows scroll */
    return K.sumSec() + K.sumList();
  };

  /* 2.25: the totals of the page follow the search on every keystroke, like the strip */
  /* 2.30: this page is where the totals live - both sections, main and sub, each with one line
     per currency: everything that came in, everything that went out, and what is left. */
  /* 2.44: the title with its counter, and the rows under it */
  K.sumSec = function () {
    var all = S.data.parties.filter(function (p) { return p.kind === S.tab && !p.archived; });
    var q = String(S.sq || '').toLowerCase();
    var shown = q ? all.filter(function (p) { return String(p.name).toLowerCase().indexOf(q) >= 0; }) : all;
    var n = 0;
    shown.forEach(function (p) {
      K.entriesLive(p.id).forEach(function (e) { if (K.sumMatch(e.date)) { n += 1; } });
    });
    return '<div class="sec"><h2>' + K.t('allMovements') + ' <span>(' + n + ')</span></h2></div>';
  };
  K.sumList = function () {
    var all = S.data.parties.filter(function (p) { return p.kind === S.tab && !p.archived; });
    var q = String(S.sq || '').toLowerCase();
    var shown = q ? all.filter(function (p) { return String(p.name).toLowerCase().indexOf(q) >= 0; }) : all;
    var items = [];
    /* 2.47: the calendar beside the search box moves this list, and only this list */
    shown.forEach(function (p) {
      K.entriesLive(p.id).forEach(function (e) { if (K.sumMatch(e.date)) { items.push({ p: p, e: e }); } });
    });
    items.sort(function (a, b) {
      if (a.e.date === b.e.date) { return (b.e.ts || 0) - (a.e.ts || 0); }
      return a.e.date < b.e.date ? 1 : -1;
    });
    var rows = items.map(function (it) {
      var e = it.e, pay = e.type === 'payment', cur = e.cur || it.p.cur || 'EGP';
      /* 2.67: the row opens the entry preview, the way the same movement does inside the account */
      return '<div class="op" data-act="open-entry-detail" data-id="' + K.esc(e.id) + '">' +
        '<div class="mark ' + (pay ? 'out' : 'in') + '">' + K.ic(pay ? 'minus' : 'plus', 18) + '</div>' +
        '<div class="body"><div class="when"><span class="nm">' + K.esc(it.p.name) + '</span></div>' +
        '<div class="dt"><span class="tm">' + K.esc(K.when(e.date, e.ts)) + '</span></div>' +
        (e.note ? '<div class="nt">' + K.esc(e.note) + '</div>' : '') + '</div>' +
        '<div class="val"><div class="a ' + (pay ? 'red' : 'green') + '">' + K.money(e.amount, cur) + '</div>' +
        '<div class="t">' + K.t(pay ? 'gave' : 'took') + '</div></div></div>';
    }).join('');
    return rows ? '<div class="list">' + rows + '</div>'
      : '<div class="empty"><div class="big">' + K.ic('list', 28) + '</div><p>' +
        K.t(S.sq || K.sumFiltering() ? 'noResults' : 'noOps') + '</p></div>';
  };

  K.sumTotals = function () {
    var q = String(S.sq || '').toLowerCase();
    /* 2.47: the default is that the card stays on the whole total; the settings switch makes it
       follow the calendar instead */
    var inRange = K.sumCardFollows();
    function section(kind, titleKey) {
      var all = S.data.parties.filter(function (p) { return p.kind === kind && !p.archived; });
      var shown = q ? all.filter(function (p) { return String(p.name).toLowerCase().indexOf(q) >= 0; }) : all;
      var flow = K.flowSplit(kind, inRange, shown, K.sumMatch);
      /* 2.42: the third number is what is actually available - the sum of the positive
         balances for this currency, the same figure the balances card calls «متاح» */
      var split = K.kindSplit(kind, inRange ? true : null, shown, K.sumMatch);
      var curs = Object.keys(flow).sort(function (a, b) { return K.curOrder(a) - K.curOrder(b); });
      var rows = curs.length ? curs.map(function (c) {
        var f = flow[c], avail = (split[c] && split[c].pos) || 0;
        return '<div class="flowrow">' +
          '<div class="fl-name">' + K.esc(K.curName(c)) + '</div>' +
          '<div class="fl-vals">' +
          '<div class="fl tot"><span class="lbl">' + K.t('mine') + '</span>' +
          '<b class="amt green">' + K.money(f.in, c) + '</b></div>' +
          '<div class="fl tot"><span class="lbl">' + K.t('onMe') + '</span>' +
          '<b class="amt red">' + K.money(f.out, c) + '</b></div>' +
          '<div class="fl tot"><span class="lbl">' + K.t('cardAvail') + '</span>' +
          '<b class="amt green">' + K.money(avail, c) + '</b></div>' +
          '</div></div>';
      }).join('') : '<div class="muted">\u2014</div>';
      return '<div class="sumsec"><div class="sumsec-h">' + K.t(titleKey) + '</div>' + rows + '</div>';
    }
    /* 2.31: the page shows only the section it was opened from - main or sub */
    return '<div class="totals flowcard sumcard">' +
      section(S.tab, S.tab === 'customer' ? 'customersCount' : 'suppliersCount') + '</div>';
  };

  K.views.summary = function () {
    var isCust = S.tab === 'customer';
    var all = S.data.parties.filter(function (p) { return p.kind === S.tab && !p.archived; });
    var split = K.kindSplit(S.tab, null, all);
    var totals = '<div id="sum-totals">' + K.sumTotals() + '</div>';
    var body = '<div class="head-block">' + totals +
      '<div class="toolbar"><div class="searchbox">' + K.ic('search', 17) +
      '<input data-act="search-summary" type="text" placeholder="' + K.esc(K.t('searchAccountName')) +
      '" value="' + K.esc(S.sq) + '">' +
      '<button type="button" class="xbtn' + (S.sq ? '' : ' hide') + '" data-act="clear-search-summary" aria-label="' +
      K.esc(K.t('cancel')) + '">\u00D7</button></div>' +
      /* 2.47: the same order as the accounts toolbar - the calendar is the one next to the search
         box, and the camera sits on its left */
      '<button class="circle ghost' + (K.sumFiltering() ? ' on' : '') + '" data-act="open-sum-month" ' +
        'aria-label="' + K.esc(K.t('month') + ': ' + K.sumRangeLabel()) + '">' + K.ic('cal', 18) + '</button>' +
      '<button class="circle ghost" data-act="shot" aria-label="' + K.esc(K.t('shotPage')) + '">' +
        K.ic('camera', 18) + '</button>' +
      '</div>' +
      '<div id="sum-sec">' + K.sumSec() + '</div></div>' +
      '<div id="sum-body" class="shell-scroll">' + K.sumList() + '</div>';
    return {
      shell: true,
      top: '<button class="circle ghost" data-act="back-summary">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.t(isCust ? 'summaryMain' : 'summarySub') + '</h1>' +
        '<span class="sub">' + K.t('summaryTitle') + '</span></div></div>' +
        '<button class="circle ghost" data-act="pdf-summary" aria-label="' + K.esc(K.t('savePdf')) + '">' +
        K.ic('file', 19) + '</button>',
      body: body,
      nav: 'debts'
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
    var body = /* 2.38: the period report opens from here */
      '<div class="card repcard" data-act="open-period">' +
      '<span class="ic repic">' + K.ic('chart', 20) + '</span>' +
      '<div class="t"><div class="n">' + K.esc(K.t('periodReport')) + '</div>' +
      '<div class="d">' + K.esc(K.t('periodDesc')) + '</div></div>' +
      '<span class="v">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 16) + '</span></div>' +
      '<div class="card" style="padding:6px 12px">' +
      card(K.t('pdfTx'), K.t('pdfTxDesc'), 'pdf-tx', 'file') +
      /* 2.21: one report per account kind - each button writes its own file */
      '<div class="card repcard" data-act="pdf-balances" data-kind="customer">' +
        '<span class="ic repic">' + K.ic('chart', 20) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(K.t('pdfBalances') + ' — ' + K.t('mainAccountsReport')) + '</div>' +
        '<div class="d">' + K.esc(K.t('pdfBalDesc')) + '</div></div>' +
        '<span class="v">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 16) + '</span></div>' +
      '<div class="card repcard" data-act="pdf-balances" data-kind="supplier">' +
        '<span class="ic repic">' + K.ic('chart', 20) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(K.t('pdfBalances') + ' — ' + K.t('subAccountsReport')) + '</div>' +
        '<div class="d">' + K.esc(K.t('pdfBalDesc')) + '</div></div>' +
        '<span class="v">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 16) + '</span></div>' +
      card(K.t('pdfCash') + ' — ' + K.t('cashByCurrency'), K.t('pdfCashDesc'), 'pdf-cash', 'wallet') +
      '</div>' +
      '<div class="card"><h3>' + K.t('pdfStatement') + '</h3>' +
      '<div class="hint" style="font-size:var(--fs-1);color:var(--c-text-2);margin-bottom:8px">' + K.t('pdfStmtDesc') + '</div>' +
      '<div class="field"><select id="stmt-party">' + (partyOpts || '<option value="">—</option>') + '</select></div>' +
      '<button class="btn primary" data-act="pdf-statement-pick">' + K.ic('file', 16) + K.t('pdfStatement') + '</button></div>' +
      '<div class="card"><h3>Excel</h3>' +
      '<div class="hint" style="font-size:var(--fs-1);color:var(--c-text-2);margin-bottom:8px">' + K.t('xlsxDesc') + '</div>' +
      '<button class="btn primary" data-act="xlsx" data-kind="customer">' + K.ic('download', 16) +
      K.t('excel') + ' — ' + K.t('mainAccountsReport') + '</button>' +
      '<button class="btn primary" data-act="xlsx" data-kind="supplier" style="margin-top:8px">' + K.ic('download', 16) +
      K.t('excel') + ' — ' + K.t('subAccountsReport') + '</button></div>';
    return {
      top: '<button class="circle ghost" data-act="back-settings">' + K.ic(S.lang === 'ar' ? 'backLtr' : 'back', 19) + '</button>' +
        '<div class="who"><div class="txt"><h1>' + K.t('reports') + '</h1>' +
        '<span class="sub">' + K.t('reportsSub') + '</span></div></div>',
      body: body,
      nav: false
    };
  };
})();
