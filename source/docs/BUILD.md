# سجل الحسابات — build notes

A personal debts + cash book for Android, built to look and work like the Hesabat app the
user compared it to. Single APK, fully offline, Arabic + English.

**Current version: 2.18 — versionCode 29 — package `com.ghoul.hesabat`, minSdk 24 (Android 7),
targetSdk 34.** The signed APK is delivered separately (it is deliberately not inside this
source folder); `./build/build.sh` regenerates it.

Upgrades happened in place up to 2.16 (1.2 ... 2.16, same key, data kept). **2.17 and 2.18 are the
exception**: 2.17 changed the package id to `com.ghoul.hesabat` (a separate app, not an update), and
2.18 renamed every storage key. The user had no data at that point, so there is no migration path
and nothing reads the old names. Any new APK must be signed with
certificate fingerprints.

## Version notes

- **2.18 (versionCode 29)** - the old name is gone from the app, its files and its storage.
  - Android: `hesabat-data.json`, `hesabat-data.prev.json`, `hesabat-snap-<stamp>.json`,
    `hesabat-incoming.json`, `hesabat-data.tmp`, SharedPreferences `hesabat`.
  - Web: `hesabat.data`, `hesabat.data.prev`, `hesabat.snap.*`, `hesabat.snaps`, `hesabat.pin`,
    `hesabat.hide.at`, `hesabat.prev.at`, `hesabat.recovered`, `hesabat.idb`, IndexedDB `hesabat`.
  - Backup envelope `{app: "hesabat-personal", v: 3}`; a file with any other marker is refused.
    There is no fallback to the old keys (the user never had data under them).
  - Caches `hesabat-web-2.18-1` / `hesabat-flat-2.18-1`.
    password; the key and certificate are unchanged (`EE:18:7D:...`). The certificate's own DN
    still carries the old word - it cannot be re-issued without a new key.
  - `test/test-35.html` rewritten for the new contract (18 checks). Total: 820 checks.
- **2.17 (versionCode 28)** - the package identifier, nothing else.
  - `app/AndroidManifest.xml`: `package="com.ghoul.hesabat"`, versionCode 28, versionName 2.17.
  - Java sources moved to `app/src/com/ghoul/hesabat/` with `package com.ghoul.hesabat;`
    (MainActivity, PdfReport). No class, method or bridge name changed.
  - `build/build.sh` writes `build/hesabat-<versionName>.apk`; same keystore, same alias.
  - The storage keys were still on the old names at this point; 2.18 renamed them.
  - `test/keys.js`: the removed `collectDebts` key is out of the expected list, so
    `test/audit.html` prints `ALL_OK` again. Total: 819 checks at this release.
- **2.16 (versionCode 27)** - the lock on the web, the landscape add button, the Arabic PDF name
  and same-second snapshots. No manifest change: `allowBackup` stays `"true"`.
  - `web/native-web.js`: `visibilitychange` / `pagehide` record `hesabat.hide.at`;
    `Native.checkResume()` locks through `window.onAppLock()` when the absence passed 30 s, unless
    a field has the focus or a sheet is open.
  - `views.debts` renders `.topbar .addtop`; the landscape media query shows it and hides the fab.
  - `Native.exportPdf` keeps the passed (Arabic) file name; `latinPdfName` is only a fallback.
  - Snapshot keys carry a counter for a second save inside the same second, web and Android.
  Tests: `test/test-34.html` (17 checks).

- **2.15 (versionCode 26)** - the five items from his review of the audit.
  - **Snapshot picker.** `A['restore-prev']` reads `snaps()`, parses each entry for its counts and
    opens a list; `A['pick-snap']` confirms and calls `restoreSnap(name)`. Works on both platforms
    because the list is rebuilt from the store each time.
  - **Web PDF.** `web/pdf-web.js` (`KWebPdf.blob(spec)`) draws the report spec on A4 canvases at
    150dpi and builds a minimal PDF (`/DCTDecode` JPEG per page). `Native.exportPdf` downloads it
    with a Latin name and falls back to printing only if the module is missing.
  - **Colours.** `PdfReport` constants and `styles.xml` (status bar, window background) now use
    the app palette.
  - **Messages.** `K.logErr` keeps codes in the console; the toasts are plain Arabic.
  Tests: `test-32`, `test-33` (picker flow + plain messages), `test-23`/`test-24` (2.15).

- **2.14 (versionCode 25)** - the restore feature on the web.
  - `web/native-web.js` writes `hesabat.snap.<stamp>` snapshots of the previous state on every save
    that changes it (index in `hesabat.snaps`), keeps the newest 10 under a 2 MB budget, and
    exposes `snaps()`, `readSnap()`, `restoreSnap()` with a read-back check. The rest of the
    storage layout is untouched.
  - `views.settings` renders the استرجاع النسخة السابقة row only when `K.N.snaps` exists, so no
    platform shows a dead button.
  Tests: `test/test-33.html` (20 checks) plus a real-browser run of the built bundle.

- **2.13 (versionCode 24)** - the keyboard, the search exit and the restore rework.
  - **Keyboard.** `body.kbd` now also hides `.actionbar` (the cash book's دخل / مصروف bar).
  - **Search exit.** `K.kbdClose` runs on `visualViewport`/window resize; when the height returns
    to the pre-keyboard baseline it blurs the search field, which drops `body.kbd`. `S.q` / `S.cq`
    are untouched, so the text and the filtered list stay.
  - **Restore.** `MainActivity` writes dated snapshots (`hesabat-snap-<stamp>.json`, deduplicated,
    newest 10 kept) beside `hesabat-data.prev.json`, and exposes `snaps()`, `readSnap(name)` and
    `restoreSnap(name)` (write, read back, compare, `err:verify` on a mismatch). `A['restore-prev']`
    reads the newest snapshot, opens a confirm sheet with its date and counts, then restores and
    reports the counts, or says the snapshot matches the current data. The file path in
    `K.onBridge('restore')` reports counts too, passes the native error through, and re-reads the
    saved data before claiming success.
  Tests: `test/test-32.html` (23 checks).

- **2.12 (versionCode 23)** - his nine items. No data, schema, balance or number moved.
  - **Reports per account.** `K.specTx` walks `['customer', 'supplier']`, and for each kind it
    writes one section per account (`name · حساب رئيسي/حساب فرعي · currency`) with that account's
    own totals and table, so two accounts are never merged because they share a currency. The
    currency sections are gone. `K.specBalances` adds a نوع الحساب column to each row and drops
    the per-currency totals boxes. `K.specStatement` names the type in its note. The Excel export
    carries the type column in both sheets and totals per type per currency. The month filter is
    unchanged.
  - **Card header.** `views.party` prints الرصيد and the amount only: no direction word, no متبقي
    line, no duplicated amount. The settled state line stays.
  - **File names.** `K.fileName(word, ext)` returns `K.t('appName') + ' ' + word + ' ' + K.today()
    + ext`, and every export, the Excel file and the backup use it. "hesabat" no longer appears in
    a file name; the backup envelope still says `app: 'hesabat-personal'` so old files restore.
  - **Archive swipe.** The `touchend` handler switches `S.archKind` when `S.view === 'archive'`,
    the same threshold as the debts tabs.
  - **Keyboard.** `focusin`/`focusout` on the two search inputs toggle `body.kbd`, and the CSS
    hides `.nav` and `.fab` while it is set.
  - **Clear and sticky search.** Both search boxes carry an × (`clear-search`, `clear-search-cash`)
    that re-renders with an empty query and refocuses the box; `.toolbar` is `position:sticky` at
    `var(--topbar-h)`, which `K.render` measures from the real top bar.
  - **Cash book order.** The toolbar now comes after the archive/close pills.
  Tests: `test/test-31.html` (35 checks). `test/test-15`, `test/test-25`, `test/test-28` and
  `test/test-29` moved their report/card assertions to the 2.12 shape, and `test-23`/`test-24`
  read 2.12.

- **2.11 (versionCode 22)** - the naming pass, the removal of تحصيل الديون and the JOD fix. No
  data, schema, balance or number moved.
  - **One pair of words for the money direction.** `debtsBook` is دفتر الحسابات, `customers` is
    حسابات رئيسية, `suppliers` is حسابات فرعية, and the four label keys collapse into two:
    `mine`/`took` both read **وارد** (in) and `onMe`/`gave` both read **صادر** (out), in Arabic and
    English (In / Out). Everything that used them follows for free because the views, the reports
    and the PDF read `K.t()`: cards, rows, the top strip, the entry buttons, the statement, the
    balances report, the transactions report, the Excel headers and the sheet titles
    (`takeAmount` مبلغ وارد, `giveAmount` مبلغ صادر). The kind-dependent label branches in
    `views.listBody`, `views.party`, `views.entry`, `reports.specBalances` and
    `reports.specStatement` are now plain direction checks (`b > 0 ? mine : onMe`), so a positive
    sub-account total reads وارد in green instead of the old kind-flipped عليا.
  - **The suppliers strip shows the direction on both tabs:** وارد = `split.pos` (green),
    صادر = `split.neg` (red). Before 2.11 the supplier tab swapped the two sides because the
    labels meant "who owes whom"; the new words mean "which way the money went", so both tabs use
    the same mapping. The card keeps the 2.10 colour rule and the customer tab is unchanged.
  - **تحصيل الديون is gone**: the pill in `views.debts`, `A['toggle-collect']`, `S.collect`, the
    collect filter in `K.filteredParties`, the `collectDebts` string (ar + en) and the test-logic
    step that pressed it. Nothing shared was removed — the archive pill, the وارد/صادر entries,
    partial payments and the cash book stay.
  - **JOD.** `A['save-party']` used to read the hidden `#f-cur` only. A WebView can restore that
    input from its HTML value attribute (the default currency) while the button still shows the
    tapped currency, and then the account was created in the default currency. The form now keeps
    `formCcy` (set by `ccyField` on every render and by `pick-form-ccy` on every pick) and
    `formCurrency()` prefers it, then the input, then the button's `data-cur`, then the settings
    default. The same helper serves `A['save-cash']`. The currency lock at the old
    `actions.js:569` is inside `if (o.id)`, so it never fires during creation.
  - **No zoom, no panning.** The WebView keeps `setSupportZoom(false)`,
    `setBuiltInZoomControls(false)`, `setDisplayZoomControls(false)`, `setTextZoom(100)` and
    `setUseWideViewPort(false)`, and adds `setLoadWithOverviewMode(false)`, no scrollbars and
    `OVER_SCROLL_NEVER`. The page meta is
    `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`
    and `html, body` carry `overflow-x:hidden; touch-action:manipulation`, the same on the scroll
    containers, so a double tap cannot zoom and a sideways drag has nothing to pan. The activity
    fills the window with a `MATCH_PARENT` WebView and pads the root by the system bars, the
    cutout and the keyboard only when the insets arrive unconsumed (edge to edge), so nothing
    moves on the devices where they arrive consumed. iOS Safari ignores `user-scalable=no`, so
    pinch zoom stays possible in the PWA; there is nothing to fix about that from the page.
  Tests: `test/test-29.html` (41 checks) and `test/test-30.html` (24 checks: no zoom, nothing
  panned, every screen and sheet inside the frame at 320x844 and at 844x477).
  `test/test-15.html` moved its label assertions to `K.t()` and to the new strip mapping, and
  `test/test-28.html` to the new words.

- **2.10 (versionCode 21)** - one colour rule for money direction, suppliers side only. No data,
  balance, label or number moved.
  - **`K.balCls(v)`** (core.js) is now the only place that decides a balance colour: positive →
    `green`, negative → `red`, zero → `muted`. A movement's amount is green when it grows the
    balance (أخذت) and red when it shrinks it (أعطيت); a balance carries the colour of the
    direction it nets to. Before this the supplier card and rows coloured by *kind* (a positive
    supplier balance was red) while the rows coloured by *direction* (أخذت green), so a supplier
    I owed 10,000 showed a red card over a green row.
  - Used in `views.party` (card `balCls`), `views.listBody` (row amount), the suppliers totals
    strip in `views.debts`, `reports.specStatement` (the balance box) and `reports.specBalances`
    (the totals box). The statement's أخذت / أعطيت boxes and the whole cash book were already
    direction-based and did not change.
  - **The customer side is unchanged on purpose** ("العميل مظبوطة"): the customer values of
    `K.balCls` are exactly the 2.9 classes, and the customers totals strip keeps its fixed
    green / red (including at zero) through the `isCust` branch. Verified by dumping every
    customer surface from both trees and diffing: 0 differences, plus five byte-identical
    customer screenshots.
  - The supplier avatar tint (pink/red) is identity, not direction, and was left alone.
  Tests: `test/test-28.html` (38 checks). `test/test-15.html` had one assertion that encoded the
  old rule (supplier totals box red); it now expects green.

- **2.9 (versionCode 20)** - the three cosmetic defects the independent pass on 2.8 left behind.
  Nothing in the data file, the balances or the reports moved; 2.9 installs over 2.8 and every
  number stays the same.
  - **A sheet owns a history entry.** A sheet is a modal, but it lived only in `#sheet-root`, so a
    browser/PWA back press on the first screen popped the app's only history entry and closed the
    app instead of the sheet. `K.sheet()` now pushes one state when the *first* sheet of a stack
    opens (a confirmation on top of a form is the same entry), and `K.closeSheet()` gives that
    entry back: a deferred `history.back()` whose own popstate is ignored (`skipPop`), cancelled
    when a screen change follows the close, in which case `K.pushHistory()` `replaceState`s the
    sheet's entry with the new screen. So the history never keeps a copy of a screen the user
    left, and closing a sheet with a button costs no extra step.
  - **The entry screen is replaced by its party screen.** Saving an edit on the entry screen used
    to `K.go('party')`, which stacked the party screen on top of the entry screen; the back arrow
    then landed on the movement screen again. `K.backToParty(pid)` steps over the closed sheet's
    entry and the entry screen's own entry in one `history.go(-2)` (falling back to `K.go` when
    there is nothing to step over) and renders the party screen at once. `del-entry-yes` uses the
    same helper, because deleting from the entry screen left the same stale screen behind.
  - **The add button left the list in landscape.** The floating pill sat at `bottom:70px`, which on
    a phone on its side is the middle of a two-row list, right on the first row's avatar. In the
    landscape block the pill is hidden and the same action (`data-act="open-party"`) is a compact
    blue circle in the toolbar row beside the search box; the section title no longer needs its
    56px clearance padding. Portrait keeps the pill exactly as it was.
  Tests: `test/test-27.html` (39 checks, run it at 390x844 and again at 844x477 for the landscape
  pass, 45 checks there).

- **2.8 (versionCode 19)** - four defects the independent re-test found in 2.7.
  - **The statement PDF read the archived movements.** `K.specStatement` used `K.entriesOf`, so a
    customer whose 500 was archived still saw three rows, a 1,300 running balance and a 1,500
    total in the document he is sent, while the card said 800. It now reads `K.entriesLive`, like
    the balance. The same sweep fixed `K.lastDate`, `K.months` and the entry-detail running
    balance: **`K.entriesLive(pid)` is the only movement list any balance, total or document may
    read**; `K.entriesOf` stays for the delete confirmations and the currency lock, where the
    archived rows are still there to be deleted or to hold the old currency.
  - **The back chevron is a real history step.** It used `K.go`, which pushed a new entry, so the
    browser history ping-ponged between two screens. `K.goBack(fallback)` calls `history.back()`
    when there is an entry to return to (tracked by `S.histDepth`) and otherwise replaces the
    current entry instead of adding one.
  - **The english currency row overflowed the card.** `.seg` now wraps (`flex-wrap:wrap`,
    `flex:1 1 28%`, `min-width:0`) and its buttons wrap their label to two lines, so the six
    currencies sit in two rows inside the card instead of the last one hanging outside it.
  - **Landscape home showed no rows.** In landscape the top bar loses its subtitle, and the
    totals card becomes a single strip (chips one side, the two amounts the other); tabs, pills,
    search, section head and rows are all shorter. At 844x390 the first customer is on screen
    with a second row starting.
  Tests: `test/test-26.html` (24 checks, run it at 390x844 and again at 844x477 for the landscape
  pass).

- **2.7 (versionCode 18)** - the 25 defects from the QA report are fixed, and nothing else moved.
  The three that mattered most:
  - **An archived movement now leaves every balance.** `K.entriesLive(pid)` is the only list a
    balance may read: `K.partyBalance`, `K.kindTotals`, `K.kindSplit`, the Excel sheet, the
    statement and the reports all use it, so the statement card, the row, the header total and
    the PDF can no longer disagree after an archive.
  - **The balances report and the Excel file:** archived accounts are out, gold is listed in its
    own section only (never twice), the cash section counts live movements only
    (`K.cashTotals()`), the «الرصيد» column holds the number and «الحالة» holds ليا/عليا/مسدد, and
    the Excel note column carries the account's real note. Excel dates are real dates
    (`{t:'date'}` cells -> serial + `yyyy-mm-dd`), money cells carry a currency format, and the
    balances sheet ends with a total row per currency. `xlsx.js` grew typed cells for this.
  - **The month filter in the debts book** now moves the totals, the chips and every row balance
    (`K.partyBalance(p, true)` + `K.filtering()`), and a line under the totals says which period
    the numbers belong to.
  Everything else: the browser back button walks back inside the app (one history entry per
  screen, `K.applyHist`), a future date prints as its own date (`K.fullDate`), the counters are
  the rows on screen, deleting a cash movement and restoring a file both ask first
  (`confirmSheet`), a wrong PIN of any length reports and clears at once (the PIN length is
  stored in `settings.pinLen`, and a PIN set before 2.7 falls back to a short pause), the
  landscape and 320px layouts fit (sheet 100vh, fields in two columns, keypad beside them in
  landscape, `minmax(0,1fr)` columns), currency symbols follow the language (`symEn`), one toast
  at a time, the web build says what the web build does (`K.APP.web`), the zero-amount message
  names the amount, the duplicate-name warning, every month in the picker, and a currency chip
  disappears with its archived account. Tests: `test/test-25.html` (62 checks).

- **2.6 (versionCode 17)** - the app wears the logo the user chose: two crossed banknotes with a
  big `$`, blue on white. `design/logo-1024.png` is the source; `build/mkicons.py` derives every
  launcher size (48/72/96/144/192 px), the round variant, the adaptive-icon foreground layer
  (108dp per density, art kept inside the 66dp safe circle) and the web icons (32 favicon, 180
  apple-touch, 192 + 512 manifest, 512 maskable), and `build/check-icons.py` verifies all of them
  (122 checks). The white background is kept white: the adaptive background layer is
  `@color/ic_launcher_background` = `#FFFFFF` and the foreground PNG is transparent outside the
  drawing. `AndroidManifest.xml` now sets `android:roundIcon` as well. `web/index.html` gained the
  32px favicon link and `web/sw.js` caches `icon-32.png` (CACHE `hesabat-web-2.6-1`). Nothing else
  moved: package `com.ghoul.hesabat`, the name «سجل الحسابات», the dinar, the data. Tests:
  `test/test-24.html` (26 checks).

- **2.5 (versionCode 16)** - the Jordanian dinar, and the app is now «سجل الحسابات».
  **JOD** joins `K.CUR` (`د.أ`, «الدينار الأردني» / Jordanian Dinar, **3 decimals**), money like
  any other currency: its own chip, its own bucket in `kindSplit`, its own boxes in the balances
  and cash PDFs, its own rows in Excel, and never added to another currency. Three decimals
  needed real fixes: `K.parseNum(v, dec)`, `K.amountOf`, `K.calc(src, dec)` and `K.padSync` now
  take the unit's decimals from `K.formCur()` (the form's `#f-cur`, else the account's currency),
  and `K.partyBalance` rounds to 3 instead of 2 — before this a dinar amount typed as 1.235 was
  stored as 1.24. **The name**: `K.t('appName')` is «سجل الحسابات» / Account Ledger, and the same
  name is in `app/res/values/strings.xml` (the APK label), `app/assets/index.html` (title),
  `web/manifest.webmanifest` and `web/index.html` (title + apple title). The package id
  `com.ghoul.hesabat` and the launcher icon are untouched, so the update installs over 2.4 and
  keeps the data. The public web build still ships without the developer's mobile number
  (`app/assets/local.js` is loaded by the APK only). Tests: `test/test-23.html` (32 checks).

- **2.4 (versionCode 15)** - the amount keypad keeps the reference layout in Arabic too. The
  grid inherited `dir="rtl"` from the page, so its 24 columns ran right to left and every row
  came out mirrored (AC on the right, ⌫ on the left, 7-8-9 read backwards). `.padwrap`,
  `.padbar` and `.pad` now carry `direction: ltr`, so the DOM order (AC, M+, M-, ⌫ / 7 8 9 ÷ %
  / 4 5 6 × / 1 2 3 − / 0 . = +) is the on-screen order in both languages, while the sheet,
  its labels, the currency field and the rest of the screen stay RTL in Arabic. The amount
  input keeps `dir="ltr"`. Tests: `test/test-22.html` (26 checks).

- **2.3 (versionCode 14)** - the lock screen is a real phone keypad again, and its keys work.
  Two defects: the lock markup used `class="pad"`, and the amount keypad's later rule
  `.pad{grid-template-columns:repeat(24,1fr)}` overrode the lock grid, so the 12 keys laid out
  as one 24-column row of slivers. And there was no `pin-key` action registered at all, so the
  buttons were dead. Fixes: the lock uses its own `.lockpad` class (3 columns x 4 rows,
  `aspect-ratio:1/1`, 22px radius, `width:min(300px,84vw)`, centred, with `@media` steps for
  720px and 600px tall screens), and `A['pin-key']` in actions.js now calls `K.pinKey`. Dots,
  the set/verify/error flow and `K.pinKey` itself are untouched. Tests: `test/test-21.html`
  (29 checks).

- **2.2 (versionCode 13)** - the divide key works and the app credits its author.
  The pad's ÷ button now carries `data-k="÷"` and writes the same glyph into the field; before
  it wrote `/`, which was not in the operator list `K.padKey` accepted, so the key did nothing.
  `K.padKey` now accepts `÷ / *` as well, so a slash typed by a hardware keyboard works too.
  Division by zero is refused instead of silently becoming 0: `K.calc` returns `NaN`,
  `K.amountOf` turns that into 0 for a save, the live line above the pad prints «مش ممكن القسمة
  على صفر», and `=` shows the same message and leaves the expression in the field. Settings →
  عن التطبيق now shows the real version (`K.APP.version`), the developer `K.APP.devAr/devEn`
  (عرفات الغول / Arafat Alghoul) and the mobile `K.APP.phone` (+201095979616) in an LTR,
  tap-to-call row plus a credit line with the number. Tests: `test/test-20.html` (31 checks).

- **2.1 (versionCode 12)** - bulk actions, a fixed cancel and a real month filter.
  The cash book's selection bar is now archive / delete / cancel: delete asks first and shows
  how many movements it will remove, then removes them for good (`delete-selected-cash` ->
  `confirm-del-cash`). The debts book has a «تحديد» mode of its own: pick accounts (or select
  all of the ones on screen), archive them (`p.archived`, so they leave the list, the chips and
  every total, and wait in the archive under «الحسابات المؤرشفة» with «إرجاع الحساب»), or delete
  them with a confirm that counts the accounts **and** their movements. Both books have
  «تحديد الكل» / «إلغاء التحديد», and it only touches what the current tab, search and date
  filter are showing (`K.visiblePartyIds()` / `K.visibleCashIds()`, built on
  `K.filteredParties()`). «إلغاء» moved out of the form content and now sits next to «حفظ» in
  the fixed bottom bar of every amount form (`K.footHtml`). The month chip opens «كل الشهور» /
  «الشهر الحالي» / «الشهر السابق» / «تحديد نطاق تاريخ» with two dates: a range is stored as
  `S.month = 'range'` plus `S.from`/`S.to`, and `monthMatches()` applies it to the lists, the
  chips and the totals in both books. Tests: `test/test-19.html` (37 checks).

- **2.0 (versionCode 11)** - euro everywhere and gold by the gram in the debts book.
  `K.CUR` now carries a `dec` (decimal places) per unit and a `debts: 1` flag for units that
  are not money. **EUR** (`\u20AC`, يورو / Euro, 2 decimals) joins EGP/USD/ILS in the chips,
  the form dropdown, the closing folders, both PDFs and the Excel export. **GOLD**
  (`g` / جرام, «ذهب (جرام)» / Gold (g), **3 decimals**) is a debts-only unit: a customer or
  supplier can be opened in grams, the entries are grams, the balance is grams, and grams are
  never added to, converted into or shown beside a currency. It appears as its own chip in the
  debts book (only once a gold account exists), as its own section and table in the balances
  PDF, and as its own sheet in the Excel workbook; it is absent from the cash book, the cash
  form dropdown, the closing folders and the cash/closing reports. Everything reads the unit
  list from `K.CUR` (`K.curList('debts' | 'cash')`, `K.curDec`, `K.amtPh`, `K.amtLabel`), so a
  further unit is a one-line addition. Tests: `test/test-18.html` (43 checks).

- **1.9 (versionCode 10)** - the amount forms are re-ordered and the save button no longer moves.
  Top to bottom the form body now reads: currency, amount, notes, date, then the keypad
  (amount, notes, date, keypad in the two debt forms, which take the currency from the
  account). The notes field sits directly under the amount, and the keypad is the last block.
  The sheet is a column (`.sheet.hasfoot` -> `form` -> `.formbody` scrolls + `.sheetfoot`), so
  the save bar takes its own space at the bottom of the screen: it is always visible, the form
  body scrolls under it, and it can never overlap a keypad key. `K.footHtml()` builds the bar,
  `K.sheet()` adds the `hasfoot` class when the markup contains it. Archive/delete stay as a
  `.btn-row` and cancel as a ghost button above the keypad. The calculation logic, the pad
  itself and `K.amountOf` are untouched. Tests: `test/test-17.html` (51 checks).

- **1.8 (versionCode 9)** - the amount fields no longer raise the system keyboard. Every amount
  input (دخل/مصروف in the cash book, أخذت/أعطيت in a debt entry, opening balance for a new
  customer/supplier) is now `type="text" inputmode="none" dir="ltr" readonly`, and the form
  draws its own calculator pad under it: row 1 `AC M+ M- ⌫`, row 2 `7 8 9 ÷ %`, row 3 `4 5 6 ×`,
  row 4 `1 2 3 −`, row 5 `0 . = +` (÷ and % are half-width, the rest equal). The pad is opened
  and focused the moment the form appears (`K.focusAmount`). ÷ × − + work with normal
  precedence and the field shows the expression (`12+3`); `=` computes it into the field and
  shows the running result (`= 15.00`) above the pad; `%` divides by 100; `⌫` removes one
  character; `AC` clears the field. `M+`/`M-` add to / subtract from a memory slot, a small
  `M` badge appears when memory holds a value and tapping it recalls it. Saving uses
  `K.amountOf`, which accepts either a plain number or an expression, so the calculation logic
  and the stored data are unchanged. The pad is short enough that the save button stays
  visible below it on a 390x844 phone. Tests: `test/test-16.html` (50 checks).

- **1.7 (versionCode 8)** - direction of the two debt totals follows the list: customers show a
  positive balance under ليا (green), suppliers show it under عليا (red). The same mapping is
  used in the balances PDF (box label carries ليا/عليا, colour follows it, table has a status
  column) and in the Excel balances sheet (type + status columns, absolute balance).

- **1.6 (versionCode 7)** - a closed folder is split by currency everywhere: the folder
  screen (`closingCurs`, `.curblock` per currency with income/expense/net, one list per
  currency), the archive card (`closingCurLines`), the PDF (`K.specClosing`: summary table
  then one boxes+table section per currency) and the Excel (a totals sheet plus one sheet per
  currency code). Customer and supplier balances are separated: `K.kindSplit(kind)` gives each
  list its own owed/owing totals per currency, and the debts chips show only the open list.

- **1.5 (versionCode 6)** - closed folders can be multi-selected and deleted (folder + its
  transactions, after a confirm sheet); a folder opens with PDF and Excel export
  (`K.specClosing`, `pdf-closing`, `xlsx-closing`); the sort control is a sheet with
  balances / names / newest (`K.lastDate`); the form currency dropdown always lists every
  currency in `K.CUR` instead of only the ones already in the data; and the debt entries read
  as أخذت (type `debt`, green, adds to the balance) and أعطيت (type `payment`, red, subtracts),
  matching دخل/مصروف. Tests: `test/test-15.html`.

- **1.4 (versionCode 5)** - the currency picker inside the add/edit forms is an in-app white
  dropdown (`#f-cur-btn` opens `#f-cur-menu`, `.dditem` rows, hidden `#f-cur` input that the
  save handlers read), replacing the dark native `<select>`. The debt and cash books show
  inline currency chips again (`.ccy`, one chip per currency with its own balance, tap to
  switch). Tests: `test/test-14.html` covers both; `test-13`/`test-fixes` assert the chips.

## What is in this folder

```
hesabat-source-2.8/
  README.md                          short Arabic quick-start
  app/
    AndroidManifest.xml              package, versionCode/versionName, minSdk 24, targetSdk 34
    src/com/ghoul/hesabat/
      MainActivity.java              WebView shell, JS bridge, SAF pickers, PIN storage
      PdfReport.java                 draws a report spec into an A4 PDF (android.graphics.pdf)
    assets/                          the whole UI: plain JS/CSS, no frameworks, no network
      index.html                     loads the scripts
      core.js                        i18n (ar/en), state, storage, icons, shell, lock screen
      views.js                       debts book, party statement, entry, cash book, archive,
                                     closed folders, settings, reports
      actions.js                     actions, forms, backup/restore, bridge callbacks
      reports.js                     report specs (JSON) + HTML preview + Excel export
      xlsx.js                        minimal XLSX writer (zip store + inline strings)
      app.css                        design system
    res/                             launcher icon (mipmaps + adaptive), strings, theme
  design/logo-1024.png               the logo every icon is generated from
  build/build.sh                     one command: javac → d8 → aapt2 → zipalign (unsigned APK)
  build/mkicons.py                   logo -> every launcher + web icon size
  build/check-icons.py               verifies the icon files (sizes, masks, safe zones)
  Local signing material is intentionally kept outside this public source tree.
  test/                              headless-browser harness (mock bridge + seed data)
  docs/BUILD.md                      this file
  docs/سجل الحسابات - دليل التطبيق.docx   full Arabic guide, 10 chapters (architecture, data, screens, build, Play, App Store, tests, decisions, limits)
```

`test/*.html` load the real files from `../app/assets/`, so the harness always runs the code
that goes into the APK — there is no second copy to keep in sync.

## Toolchain (not included — fetch once)

Needs JDK 17 and Android SDK platform 34 + build-tools 34.0.0. `build/build.sh` uses
`./toolchain/jdk` and `./toolchain/sdk` when they exist, otherwise `$JAVA_HOME` and
`$ANDROID_HOME`/`$ANDROID_SDK_ROOT`.

```bash
cd hesabat-source-2.8

# JDK 17 (Temurin)
curl -L -o jdk17.tar.gz \
  "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse"
mkdir -p toolchain/jdk && tar xzf jdk17.tar.gz -C toolchain/jdk --strip-components=1 && rm jdk17.tar.gz

# Android SDK command-line tools + platform 34 + build-tools 34.0.0
curl -L -o cmdline-tools.zip \
  "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip"
mkdir -p toolchain/sdk/cmdline-tools && unzip -q cmdline-tools.zip -d toolchain/sdk/cmdline-tools
mv toolchain/sdk/cmdline-tools/cmdline-tools toolchain/sdk/cmdline-tools/latest && rm cmdline-tools.zip

export JAVA_HOME="$PWD/toolchain/jdk"
export PATH="$JAVA_HOME/bin:$PATH"
yes | toolchain/sdk/cmdline-tools/latest/bin/sdkmanager --licenses
toolchain/sdk/cmdline-tools/latest/bin/sdkmanager --install "platforms;android-34" "build-tools;34.0.0"
```

About 320 MB of JDK and 440 MB of SDK on disk.

## Build and sign

```bash
cd hesabat-source-1.8 && ./build/build.sh
```

Output: `build/hesabat-personal-<versionName>.apk`; the script prints the signing

The exact commands, if you ever need to run them by hand:

```bash
BASE=$PWD
BT=$BASE/toolchain/sdk/build-tools/34.0.0
AJAR=$BASE/toolchain/sdk/platforms/android-34/android.jar
mkdir -p build/out/classes build/out/dex

cd app
javac --release 11 -nowarn -encoding UTF-8 -cp "$AJAR" -d ../build/out/classes $(find src -name '*.java')
"$BT/d8" --lib "$AJAR" --release --min-api 24 --output ../build/out/dex $(find ../build/out/classes -name '*.class')
"$BT/aapt2" compile --dir res -o ../build/out/res.zip
"$BT/aapt2" link -o ../build/out/unsigned.apk -I "$AJAR" --manifest AndroidManifest.xml -A assets \
  --min-sdk-version 24 --target-sdk-version 34 --auto-add-overlay ../build/out/res.zip

cd ../build/out
cp unsigned.apk app.apk && zip -q -j app.apk dex/classes.dex
"$BT/zipalign" -f -p 4 app.apk aligned.apk

The aligned APK is unsigned. Signing is a separate local step using signing material that is not included in this public source tree.
```

To ship a change: edit files under `app/`, raise `versionCode` (next: 23) and `versionName`
(next: 2.12) in `app/AndroidManifest.xml`; bump `K.APP.version` in `core.js` so the About card
matches, and change the app name in four places: `K.T.*.appName`, `res/values/strings.xml`,
`assets/index.html` and the web manifest/index titles, run `./build/build.sh`, check the certificate matches

## Where the screen state lives

`K.S` is the one state object (`view`, `tab`, `partyId`, `month`, `from`/`to`, `ccy`, `select`,
`picked`). `K.go(view, opts)` renders and pushes one history entry per screen; the browser or PWA
back button replays it through `K.applyHist`, which is why a back press no longer leaves the app.
`K.filtering()` says whether a period is on screen, and every balance shown to the user takes
`K.partyBalance(p, true)` in that case while the reports keep the whole balance and print their
period in a note.

## The icon

The launcher icon is built from `design/logo-1024.png` (the logo the user chose: two crossed
banknotes with a `$`, blue on white). `python3 build/mkicons.py` writes every file from that one
image, and `python3 build/check-icons.py` verifies them (size, opacity, centring, and that the
drawing cannot be cropped by a launcher mask). Run both after changing the logo:

```
build/mkicons.py         design/logo-1024.png -> app/res/mipmap-*/... + web/icons/...
build/check-icons.py     every size, opaque-white corners, adaptive safe zone, maskable circle
```

- `app/res/mipmap-{mdpi..xxxhdpi}/ic_launcher.png` — legacy icon, 48/72/96/144/192 px, white
  background, drawing at 80% of the width.
- `.../ic_launcher_round.png` — the same art at 70%, so a round launcher mask never clips it.
- `.../ic_launcher_foreground.png` — the adaptive foreground layer, 108/162/216/324/432 px
  (108dp), transparent background, art centred with its **diagonal inside the 66dp safe
  circle** so no mask (circle, squircle, teardrop) cuts it. The white comes from the background
  layer (`res/values/colors.xml` -> `ic_launcher_background` = `#FFFFFF`), not from the PNG.
- `app/res/mipmap-anydpi-v26/ic_launcher.xml` + `ic_launcher_round.xml` — the adaptive icon
  (`AndroidManifest.xml` sets `android:icon` and `android:roundIcon`).
- `web/icons/icon-{32,180,192,512}.png` + `icon-maskable-512.png` — favicon, apple-touch-icon,
  the two manifest sizes, and the maskable one whose drawing stays inside the 80% safe circle.

The white stays white: never make the icon background transparent, the user picked white.

## How the app is wired

- `MainActivity` hosts one full-screen WebView on `file:///android_asset/index.html` and
  exposes a `Native` bridge: `loadData/saveData` (JSON in private storage, previous version
  kept as `.prev.json`), `hasPin/setPin/verifyPin/clearPin` (SHA-256 + salt in
  SharedPreferences), `backup/restore/takeRestore/hasPrev/restorePrev` (Storage Access
  Framework pickers, so the user can choose Google Drive), `exportPdf` (spec JSON → native
  PDF, one export at a time, unique temp file), `saveFile` (base64 → chosen file), `dial`,
  `toast`.
- No INTERNET permission: the app cannot reach the network at all.
- Money model: a currency is set per account (party) and per cash entry. Every total,
  balance, running balance and report is computed per currency; currencies are never added
  together. The debts book and cash book have currency chips (EGP / USD / ILS), and changing
  an account's currency is blocked once it has transactions.
- Archive: one screen reachable from both the debts book and the cash book, grouped by day
  with per-day, per-currency totals.
- Amount fields are `type="text"` with `inputmode="none"` and `readonly`, filled only by the
  in-app pad (`K.padKey`), and read through `K.amountOf` -> `K.parseNum` (Arabic-Indic and
  Persian digits, Arabic separators) or `K.calc` when the field still holds an expression.
- Direction is inherited: any block whose layout must not flip in Arabic needs its own
  `direction: ltr` (the amount keypad does this). Never rely on `dir` of the page for a grid
  whose column order carries meaning.
- Class names are global: the amount keypad owns `.pad` (a 24-column grid). Anything else that
  wants a keypad grid must use its own class (`.lockpad`) or the later `.pad` rule wins.
  Every clickable element needs a matching action in `A` (actions.js) — a `data-act` with no
  handler renders fine and does nothing.
- The keypad hands `K.padKey` the same glyph it shows (`÷ × − + %`), and `K.calc` accepts both
  the glyph and the ASCII operator. `K.calc` returns `NaN` for a division by zero: never let
  that reach a save (`K.amountOf` guards it) and always tell the user in the live line.
- `K.APP` holds the version, the developer name and the phone shown in Settings → عن التطبيق.
- A unit's decimals come from `K.curDec(code)` everywhere: `K.num`, `K.money`, `K.parseNum`,
  `K.amountOf`, `K.calc` and the pad's live line. Never round a balance to 2 by hand — JOD and
  GOLD are 3-decimal units.
- Units come from `K.CUR` only: `dec` is the number of decimals, `debts: 1` marks a unit that
  belongs to the debts book alone (gold). Use `K.curList('debts' | 'cash')` instead of writing
  the codes out, `K.curDec(code)` for the decimals, `K.amtPh(code)` for a field placeholder and
  `K.amtLabel(code)` for the amount label. Never add two currencies together: every total,
  chip, PDF box and Excel sheet is per unit.
- Selection is per view and never touches hidden rows: `K.filteredParties()` and
  `K.visibleCashIds()` decide what «تحديد الكل» can reach, and the archive keeps its own list of
  archived accounts (`p.archived`). An archived account is out of `K.kindSplit`, the list, the
  balances PDF and the Excel export until it is restored.
- The amount forms share one shape: `.sheet.hasfoot` is a flex column, `form > .formbody`
  scrolls, `form > .sheetfoot` holds the save button and keeps its own space at the bottom of
  the screen. Add a field inside `.formbody`, never between `.formbody` and `.sheetfoot`.
  Keep it that way: `type="number"` silently rejects Arabic digits and the save appears to do
  nothing, and any focusable keyboard field brings the system keyboard back over the pad.

## Tests

`test/` stubs `window.Native` with seed data and drives the real UI in headless Chrome:

```bash
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --dump-dom "file://$PWD/test/test-15.html"    # 45 checks: multi-currency folders, exports, sort, list separation, took/gave
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-16.html"   # 52 checks: the calculator pad
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-17.html"   # 51 checks: field order + save bar
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --dump-dom "file://$PWD/test/test-18.html"   # 43 checks: euro + gold
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-19.html"   # 37 checks: bulk actions + month range
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-20.html"   # 31 checks: pad operations + about
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-21.html"   # 29 checks: the lock keypad
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-22.html"   # 26 checks: pad order in RTL
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-23.html"   # 32 checks: dinar + app name
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=6000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-24.html"   # 26 checks: every icon size + the version
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=6000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-25.html"   # 62 checks: the 25 QA defects
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=6000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-26.html"   # 24 checks: statement, back, settings
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=6000 \
  --window-size=844,477 --dump-dom "file://$PWD/test/test-26.html"   # the same, on its side
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-27.html"   # 39 checks: sheet history, entry->party, landscape
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=844,477 --dump-dom "file://$PWD/test/test-27.html"   # the same, on its side (45 checks)
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-28.html"   # 38 checks: the colour rule
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=844,477 --dump-dom "file://$PWD/test/test-28.html"   # the same, on its side
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-29.html"   # 41 checks: names + JOD
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=844,477 --dump-dom "file://$PWD/test/test-29.html"   # the same, on its side
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=390,844 --dump-dom "file://$PWD/test/test-30.html"   # 24 checks: no zoom, no pan
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
  --window-size=844,477 --dump-dom "file://$PWD/test/test-30.html"   # the same, on its side
python3 build/check-icons.py                                          # 122 icon checks
```

The full set (all green in 2.16, 802 checks; 560 of them were already green in 2.8):

| file | covers | checks |
| --- | --- | --- |
| `test/test-13.html` | delete account, month filter, archive + select, close transactions, search | 34 |
| `test/test-fixes.html` | entry detail + edit, Arabic digits, currency switching | 28 |
| `test/test-logic.html` | save/navigate/currency/PIN/restore flows | 14 |
| `test/test-14.html` | white currency dropdown in forms, inline chips on screens | 26 |
| `test/test-15.html` | per-currency folders and exports, newest sort, separated balances, took/gave direction | 45 |
| `test/test-16.html` | calculator pad: math, layout, focus, expression -> number, memory, fixed save bar covers no key | 52 |
| `test/test-17.html` | field order in all five amount forms, fixed save bar pinned, keypad clear of it | 51 |
| `test/test-18.html` | euro in every surface, gold by the gram in the debts book only, no mixing, gold in PDF + Excel, absent from cash | 43 |
| `test/test-19.html` | bulk archive/delete of accounts, delete selected cash, select-all on a filtered list, fixed cancel, month presets and a date range | 37 |
| `test/test-20.html` | every pad operation on screen, ÷ by key, division by zero refused with a message, the about card and its developer credit | 31 |
| `test/test-21.html` | the lock keypad: 12 keys in a 3-column grid, key size, dots follow the digits, backspace, unlock and the wrong-PIN message | 29 |
| `test/test-22.html` | the amount keypad stays left-to-right inside an RTL Arabic page: key order, row order, narrow ÷ %, and the same in English | 26 |
| `test/test-23.html` | the dinar (symbol, 3 decimals, its own bucket, PDF + Excel) and the new app name in the UI and the About card | 32 |
| `test/test-24.html` | every launcher icon size (legacy, round, adaptive foreground at five densities) and the web icons load at the exact size; the version, the name and the phone intact | 26 |
| `test/test-26.html` | the statement reads live movements only (rows, boxes, running balance, total row, Excel), the back chevron is one history step, the six currencies stay inside the settings card in English, the home leaves a row on screen | 24 |
| `test/test-27.html` | a sheet closes on back instead of the app (and gives its entry back on a button close, replaces it when a screen follows), saving or deleting from the entry screen lands on the party screen with no copy of the entry left behind, the landscape add button covers no row and the first avatar stays clear | 39 (45 on its side) |
| `test/test-29.html` | the 2.11 naming (ar + en), the suppliers strip direction, the removed تحصيل الديون (no button, action, state or string), the statement/report/PDF words, and the JOD path with the hidden currency input reset to EGP | 41 |
| `test/test-33.html` | the browser snapshot store: the surface, one snapshot per distinct save, no duplicate for the same state, the 10 cap and the oldest dropped, restore + read-back, a refused name, the settings row and the sheet on the web, the identical case, no-snapshot message, and the row hidden where the platform cannot do it | 20 |
| `test/test-32.html` | the 2.13 items: the cash book bar behind the keyboard, the keyboard close leaving the search box with the text and the filter kept, the previous-version confirm sheet with its date and counts, the restore report, the identical case, the native error passthrough and the unreadable file | 23 |
| `test/test-31.html` | the 2.12 nine: reports per account with the type named and no currency merge, the card header, the export and backup file names, the archive swipe, the keyboard hiding the bottom bar, the × in the search box, the sticky search row, the cash book order | 35 |
| `test/test-30.html` | the page behaves like a native screen: no zoom on the html, body or scroll containers, no sideways overflow on the home, the sub accounts, a statement, the cash book or the reports, the top bar pinned, the bottom nav inside the frame, the entry and month sheets inside it, and the whole run again at 320x844 and 844x477 | 24 |
| `test/test-28.html` | the 2.10 colour rule: a supplier card, row and totals strip colour by direction (أخذت green, أعطيت red, balance by the net), the supplier statement box and balances report follow it, the customer side renders exactly as in 2.9 (positive green, negative red, settled muted, fixed strip), cash unchanged | 38 |
| `test/test-25.html` | the 25 QA defects: archived movements out of the balance, report + Excel columns and gold once, the month filter moving the totals, browser back, future dates, counters, the two confirmations, a wrong PIN at 4 digits, the 320px keypad, english currency symbols, one toast, web wording, typed Excel cells, the new-account keypad on screen, the month list, the duplicate name, the archived chip | 62 |
| `test/audit.html` | every i18n key present in ar + en | ALL_OK |

Each page appends `<pre id="out">` (or `id="audit"`) with `OK`/`FAIL` lines; the audit prints
`ALL_OK`. Screenshots come from the same harness:

```bash
google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --window-size=390,844 --force-device-scale-factor=2 --virtual-time-budget=2500 \
  --screenshot=/tmp/shot.png "file://$PWD/test/test.html?view=debts"
# view=debts|cash|party&pid=p1|entry&pid=p1&eid=e1|archive&arch=debts|settings|reports
# report=tx|balances|cash|statement   ccy=EGP|USD|ILS   lang=ar|en   locked=1
```

## Known gaps

- Attaching a photo to a transaction (Hesabat has it) is not implemented.
- Google Drive sync is manual: the backup button opens the system file picker and the user
  picks Drive. Silent sync needs a Google Cloud OAuth client bound to this signing key.
- No WhatsApp/SMS reminders, no business wallet, no share-to-WhatsApp (the user excluded them).
- Never run on a physical Android device here; the native PDF drawing and the SAF pickers are
  covered by code review and by the HTML preview of the same report spec only.
