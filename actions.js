/* Hesabat Personal - actions, forms, bridge callbacks */
(function () {
  'use strict';
  var K = window.K, S = K.S;
  var A = K.actions = {};
  var pendingClose = null;

  /* ---------------- clear the search (2.12) ---------------- */
  K.actions['clear-search'] = function () {
    S.q = '';
    K.render();
    var inp = document.querySelector('input[data-act=search]');
    if (inp) { inp.focus(); }
  };
  K.actions['clear-search-party'] = function () {
    S.pq = '';
    K.render();
    var inp = document.querySelector('input[data-act=search-party]');
    if (inp) { inp.focus(); }
  };
  K.actions['clear-search-cash'] = function () {
    S.cq = '';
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
      '<p class="muted" style="font-size:13px;margin:0 0 12px;line-height:1.6">' + K.esc(text) + '</p>' +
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
    K.closeSheet();
    S.q = ''; S.cq = ''; S.select = false; S.picked = {};
    K.go(el.getAttribute('data-view'));
  };
  /* every back chevron steps the history back instead of pushing a new screen */
  A['back'] = function () {
    /* 2.19: same order as the Android back button, but a screen change still steps the
       history back instead of pushing a new entry */
    S.q = ''; S.pq = '';
    if (document.getElementById('discard-layer')) { K.closeDiscard(); return; }
    if (S.select) { S.select = false; S.picked = {}; K.render(); return; }
    var root = document.getElementById('sheet-root');
    if (root && root.innerHTML !== '') {
      if (K.sheetIsEdit()) { K.confirmDiscard(); } else { K.closeSheet(); }
      return;
    }
    K.goBack('debts');
  };
  A['back-settings'] = function () { K.closeSheet(); K.goBack('settings'); };
  A['back-party'] = function () { K.closeSheet(); K.goBack('party'); };
  A['back-archive'] = function () { K.goBack(S.archKind === 'cash' ? 'cash' : 'debts'); };
  A['back-closing'] = function () { S.archKind = 'cash'; K.goBack('archive'); };

  A['tab'] = function (el) {
    S.tab = el.getAttribute('data-v');
    S.q = '';
    K.render();
  };
  A['toggle-hide'] = function () {
    S.hide = !S.hide;
    K.render();
    K.toast(K.t(S.hide ? 'hideAmounts' : 'showAmounts'));
  };
  A['open-sort'] = function () {
    var opts = [['balance', 'sortBalance'], ['name', 'sortName'], ['newest', 'sortDate']];
    K.sheet('<h2>' + K.t('sortBy') + '</h2>' + opts.map(function (o) {
      return '<div class="setrow" data-act="set-sort" data-v="' + o[0] + '">' +
        '<span class="ic">' + K.ic(o[0] === 'newest' ? 'cal' : (o[0] === 'name' ? 'userplus' : 'wallet'), 18) + '</span>' +
        '<div class="t"><div class="n">' + K.t(o[1]) + '</div></div>' +
        (S.sort === o[0] ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
    }).join(''));
  };
  A['set-sort'] = function (el) {
    S.sort = el.getAttribute('data-v') || 'balance';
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
  A['open-month'] = function () {
    var cur = monthKey(0), prev = monthKey(-1);
    function row(key, label, on) {
      return '<div class="setrow" data-act="set-month" data-v="' + key + '">' +
        '<span class="ic">' + K.ic('cal', 18) + '</span>' +
        '<div class="t"><div class="n">' + K.esc(label) + '</div></div>' +
        (on ? '<span class="v green">' + K.ic('check', 18) + '</span>' : '') + '</div>';
    }
    /* every month that actually has data, newest first (the book already knows them) */
    var rest = K.months().filter(function (m) { return m !== cur && m !== prev; });
    var html = '<h2>' + K.t('month') + '</h2>' +
      row('all', K.t('allMonths'), !S.month || S.month === 'all') +
      row(cur, K.t('thisMonth') + ' \u00B7 ' + K.monthLabel(cur), S.month === cur) +
      row(prev, K.t('lastMonth') + ' \u00B7 ' + K.monthLabel(prev), S.month === prev) +
      (rest.length ? '<div class="sec"><h2>' + K.t('month') + '</h2></div>' +
        rest.map(function (m) { return row(m, K.monthLabel(m), S.month === m); }).join('') : '') +
      '<div class="sec"><h2>' + K.t('pickRange') + '</h2></div>' +
      '<div class="two">' +
      '<div class="field"><label>' + K.t('rangeFrom') + '</label>' +
      '<input id="r-from" type="date" value="' + K.esc(S.month === 'range' ? (S.from || '') : '') + '"></div>' +
      '<div class="field"><label>' + K.t('rangeTo') + '</label>' +
      '<input id="r-to" type="date" value="' + K.esc(S.month === 'range' ? (S.to || '') : '') + '"></div></div>' +
      '<button class="btn primary" data-act="apply-range">' + K.t('rangeApply') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>';
    K.sheet(html);
  };
  A['set-month'] = function (el) {
    S.month = el.getAttribute('data-v') || 'all';
    S.from = ''; S.to = '';
    S.select = false; S.picked = {};
    K.closeSheet();
    K.render();
  };
  A['apply-range'] = function () {
    var f = String(val('r-from') || ''), t = String(val('r-to') || '');
    if (!f && !t) {
      S.month = 'all'; S.from = ''; S.to = '';
    } else {
      if (f && t && f > t) { var x = f; f = t; t = x; }
      S.month = 'range'; S.from = f; S.to = t;
    }
    S.select = false; S.picked = {};
    K.closeSheet();
    K.render();
  };

  /* ---------- selection + archiving ---------- */
  A['start-select'] = function () {
    S.select = true; S.picked = {};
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
    K.sheet('<h2>' + K.t('confirmDelete') + '</h2>' +
      '<p class="muted" style="font-size:13px;margin:0 0 10px">' + K.t('deleteAccountsText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('accountsN') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div class="kv"><span class="k">' + K.t('entriesN') + '</span><span class="v">' + ents + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-parties">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-parties'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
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
      '<p class="muted" style="font-size:13px;margin:0 0 10px">' + K.t('deleteEntriesText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('txs') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-entries">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-entries'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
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
      '<p class="muted" style="font-size:13px;margin:0 0 10px">' + K.t('deleteCashText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('txs') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-cash">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-cash'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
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
      '<p class="muted" style="font-size:13px;margin:0 0 10px">' + K.t('deleteFoldersText') + '</p>' +
      '<div class="kv"><span class="k">' + K.t('closings') + '</span><span class="v">' + ids.length + '</span></div>' +
      '<div class="kv"><span class="k">' + K.t('txs') + '</span><span class="v">' + txs + '</span></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn danger" data-act="confirm-del-folders">' + K.t('deleteSelected') + '</button>' +
      '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
  };
  A['confirm-del-folders'] = function () {
    var ids = Object.keys(S.picked);
    var n = 0;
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
      '<p class="muted" style="font-size:13px;margin:0 0 10px">' + K.t('closeTxsDesc') + '</p>' +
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
    S.archKind = el.getAttribute('data-v') || 'debts';
    K.render();
  };
  A['open-party-detail'] = function (el) {
    K.closeSheet();
    S.select = false; S.picked = {};
    S.pq = '';
    K.go('party', { partyId: el.getAttribute('data-id') });
  };
  A['open-entry-detail'] = function (el) {
    var e = K.entry(el.getAttribute('data-id'));
    if (!e) { return; }
    K.closeSheet();
    K.go('entry', { partyId: e.pid, entryId: e.id });
  };
  /* the lock keypad had no handler at all: its buttons were dead */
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
  A['open-party'] = function (el) {
    var id = el.getAttribute('data-id');
    var p = id ? K.party(id) : null;
    var kind = p ? p.kind : (el.getAttribute('data-kind') || S.tab);
    var html = '<h2>' + (p ? K.t('editCustomer') : K.t(kind === 'customer' ? 'newCustomer' : 'newSupplier')) + '</h2>' +
      '<form data-act="save-party" class="partyform" data-kind="' + kind + '"' + (p ? ' data-id="' + K.esc(p.id) + '"' : '') + '>' +
      (p ? '' : '<div class="formbody">') +
      '<div class="field"><label>' + K.t('name') + '</label>' +
      '<input id="f-name" type="text" value="' + K.esc(p ? p.name : '') + '" placeholder="' + K.esc(K.t('name_ph')) + '" required></div>' +
      '<div class="field"><label>' + K.t('phone') + '</label>' +
      '<input id="f-phone" type="tel" inputmode="tel" value="' + K.esc(p ? (p.phone || '') : '') + '" placeholder="' + K.esc(K.t('phone_ph')) + '"></div>' +
      ccyField(p ? (p.cur || 'EGP') : S.data.settings.cur) +
      (p ? '' :
        '<div class="field"><label>' + K.t('opening') + '</label>' +
        '<input id="f-amount" type="text" inputmode="none" dir="ltr" autocomplete="off" placeholder="' +
        K.amtPh(p ? (p.cur || 'EGP') : S.data.settings.cur) + '" readonly></div>') +
      '<div class="field"><label>' + K.t('note') + '</label>' +
      '<textarea id="f-note" placeholder="' + K.esc(K.t('note_ph')) + '">' + K.esc(p ? (p.note || '') : '') + '</textarea></div>' +
      (p ? '' :
        '<div class="field"><label>' + K.t('date') + '</label>' +
        '<input id="f-date" type="date" value="' + K.today() + '"></div>') +
      (p ? '' : '<div class="hint" style="margin:-6px 0 10px">' + K.t('openingHint') + '</div>') +
      (p ? '<button class="btn primary" type="submit">' + K.t('save') + '</button>' : '') +
      (p ? '<button class="btn danger" type="button" data-act="del-party" data-id="' + K.esc(p.id) + '">' +
        K.ic('trash', 16) + K.t('deleteAccount') + '</button>' : '') +
      (p ? '<button class="btn ghost" type="button" data-act="sheet-bg">' + K.t('cancel') + '</button>' : '') +
      (p ? '' : K.padHtml() + '</div>' + K.footHtml()) +
      '</form>';
    K.sheet(html);
    if (!p) { K.focusAmount(); }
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
        amount: val('f-amount'), date: val('f-date') };
      K.sheet('<h2>' + K.t('duplicateName') + '</h2>' +
        '<p class="muted" style="font-size:13px;margin:0 0 12px;line-height:1.6">' + K.t('duplicateText') + '</p>' +
        '<button class="btn primary" data-act="save-party-dup">' + K.t('continueAnyway') + '</button>' +
        '<button class="btn ghost" data-act="sheet-bg">' + K.t('cancel') + '</button>');
      return;
    }
    savePartyNow({ id: id, kind: kind, name: name, phone: phone, cur: cur, note: note,
      amount: val('f-amount'), date: val('f-date') });
  };
  A['del-party'] = function (el) {
    var id = el.getAttribute('data-id');
    var p = K.party(id);
    if (!p) { return; }
    var n = K.entriesOf(id).length;
    K.sheet('<h2>' + K.t('deleteAccount') + '</h2>' +
      '<p class="muted" style="font-size:13px;margin:0 0 10px">' + K.esc(p.name) + ' — ' + K.t('deleteAccountDesc') + '</p>' +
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
      '<input id="f-date" type="date" value="' + K.esc(e ? e.date : K.today()) + '"></div>' +
      (e ? '<div class="btn-row">' +
        '<button class="btn" type="button" data-act="' + (K.isArchived(e) ? 'unarchive-entry' : 'archive-entry') +
        '" data-id="' + K.esc(e.id) + '">' + K.ic('archive', 16) + K.t(K.isArchived(e) ? 'unarchive' : 'archiveOne') + '</button>' +
        '<button class="btn danger" type="button" data-act="del-entry" data-id="' + K.esc(e.id) + '">' + K.t('delete') + '</button>' +
        '</div>' : '') +
      K.padHtml() +
      '</div>' + K.footHtml() +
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
    var date = val('f-date') || K.today();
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
      '<input id="f-date" type="date" value="' + K.esc(c ? c.date : K.today()) + '"></div>' +
      (c ? '<div class="btn-row">' +
        '<button class="btn" type="button" data-act="' + (K.isArchived(c) ? 'unarchive-cash' : 'archive-cash') +
        '" data-id="' + K.esc(c.id) + '">' + K.ic('archive', 16) + K.t(K.isArchived(c) ? 'unarchive' : 'archiveOne') + '</button>' +
        '<button class="btn danger" type="button" data-act="del-cash" data-id="' + K.esc(c.id) + '">' + K.t('delete') + '</button>' +
        '</div>' : '') +
      K.padHtml() +
      '</div>' + K.footHtml() +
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
    var date = val('f-date') || K.today();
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
  A['set-lang'] = function (el) {
    S.lang = el.getAttribute('data-v');
    S.data.settings.lang = S.lang;
    K.persist(); K.render();
  };
  A['set-cur'] = function (el) {
    S.data.settings.cur = el.getAttribute('data-v');
    S.ccy = S.data.settings.cur;
    K.persist(); K.render();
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
  A['restore'] = function () {
    if (!K.N) { return; }
    confirmSheet(K.t('confirmRestoreTitle'), K.t('confirmRestoreText'), K.t('confirmRestoreYes'), function () {
      var res = K.N.restore();
      if (res !== 'started') { K.logErr('restore', res); K.toast(K.t('restoreFailed'), true); }
    });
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
      '<p class="muted" style="font-size:12.5px;margin:0 0 10px;line-height:1.6">' +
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
      if (payload === 'ok') { K.toast(K.t('backupDone')); }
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
      var wasSame = sameData(data, S.data);
      var back = K.normalize(data);
      S.data = back;
      S.lang = S.data.settings.lang || 'ar';
      K.persist();
      /* 2.13: read the file back before claiming anything */
      var onDisk = null;
      try { onDisk = K.N && K.N.loadData ? K.N.loadData() : null; } catch (e5) { onDisk = null; }
      var wrote = !onDisk || sameData(JSON.parse(onDisk), back);
      K.render();
      if (!wrote) { K.toast(K.t('restoreFailed') + ' (write)', true); return; }
      restoreReport(back, wasSame);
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
})();
