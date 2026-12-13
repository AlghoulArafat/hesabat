# BUILD — سجل الحسابات 2.18

**This folder is a complete, self-contained state of the app at version 2.18.**

```
versionCode 29
versionName 2.18
package     com.ghoul.hesabat      (renamed in 2.17; every storage key was renamed in 2.18, see below)
minSdk 24 · targetSdk 34 · compileSdk 34
signing     signing/hesabat-release.jks  (alias hesabat) — the same key as every release since 1.2
```

## Build the APK

There is **no Gradle** in this project and there never was: `build/build.sh` runs the Android
command-line tools directly (`javac → d8 → aapt2 link → zip → zipalign → apksigner`). It needs
JDK 17 and Android SDK platform 34 + build-tools 34.0.0, pointed at with `JAVA_HOME` and
`ANDROID_HOME` (or placed in `toolchain/jdk` and `toolchain/sdk`).

```bash
cd hesabat-2.18-<hash>
JAVA_HOME=/path/to/jdk17 ANDROID_HOME=/path/to/android-sdk ./build/build.sh
# -> build/hesabat-2.18.apk   (signed, verified, badging printed)
```

Do not add a Gradle module: the resource set, the manifest and the WebView assets are laid out for
this script, and a second build path that was never run is worse than none.

**Before the next release** raise `android:versionCode` (next: 30) and `android:versionName`
(next: 2.19) in `app/AndroidManifest.xml`, and `K.APP.version` in `app/assets/core.js` so the About
card matches. Then run the tests, build, and check the certificate against `signing/SIGNING.txt`.

## What changed in 2.18

The user asked for the old name to disappear from everything the app touches. He has no data yet,
so there is deliberately **no migration and no fallback**: nothing reads the old names.

1. **Every storage name is `hesabat-*` / `hesabat.*`**: `hesabat-data.json`, `hesabat-data.prev.json`,
   `hesabat-snap-<stamp>.json`, `hesabat-incoming.json`, `hesabat-data.tmp`, the SharedPreferences
   file `hesabat`, and on the web `hesabat.data`, `hesabat.data.prev`, `hesabat.snap.*`,
   `hesabat.snaps`, `hesabat.pin`, `hesabat.hide.at`, `hesabat.prev.at`, `hesabat.recovered`,
   `hesabat.idb` and the IndexedDB database `hesabat`.
2. **The backup envelope is `{app: "hesabat-personal", v: 3}`.** Only this app reads it: `A['restore']`
   accepts that marker or a bare data object, and refuses anything else, so a file with the old
   marker is rejected as invalid.
3. **Cache names**: `hesabat-web-2.18-1` and `hesabat-flat-2.18-1`.
4. **The keystore was renamed and re-protected without touching the key**: `signing/hesabat-release.jks`,
   alias `hesabat`, and a new random store/key password (in `SIGNING.txt` and the two `.pass` files).
   The certificate is the same one (`EE:18:7D:...`). Its own DN still carries the old word because a
   certificate cannot be re-issued without a new key, and a new key cannot install over the copy on
   the phone; that string appears only in `apksigner verify`, never in the app.
5. **The JS bridge is untouched**: same interface name, same method names, same payloads.

`test/test-35.html` (18 checks) pins the new contract, including that a file with the old envelope
is refused. The suite is 820 checks.

## What changed in 2.17

One change, asked for by the user: the package identifier. Nothing about the data moved.

1. **The package is `com.ghoul.hesabat`.** `app/AndroidManifest.xml` carries the new `package`,
   the Java sources live in `app/src/com/ghoul/hesabat/` with `package com.ghoul.hesabat;`, and
   `build/build.sh` writes `build/hesabat-<versionName>.apk`. versionCode 28, versionName 2.17.
2. **The storage keys were not touched in 2.17** — they were still on the old names at that point
   and were renamed in 2.18 (see above).
3. **The signing key is the same** (`signing/hesabat-release.jks`, alias `hesabat`), the display
   name is still «سجل الحسابات» and the icon is untouched.
4. **The JS bridge is unchanged**: same interface, same method names, same payloads.

Because the package id changed, 2.17 installs as a **separate app**: it does not update the
previous build in place.

Also: `test/keys.js` no longer lists the removed `collectDebts` key, so `test/audit.html` prints
`ALL_OK` again instead of the two long-standing misses.

## What changed in 2.16

Four items from the audit follow-up. The manifest is untouched: `allowBackup` stays `"true"` and
there is no `fullBackupContent` or `dataExtractionRules`.

1. **The app lock on the web.** `web/native-web.js` now does what `MainActivity` does on resume:
   leaving the tab or the app records the time, and coming back after the lock time (30 s, the same
   as the APK) asks for the PIN through the existing `window.onAppLock()`. Nothing happens for a
   short trip, while a field has the focus, while a sheet is open, or when no PIN is set. A reload
   after a long absence counts too, because the mark lives in localStorage.
2. **The add button in landscape.** On a phone lying on its side the floating button is gone and a
   small round add button sits in the top bar (`.topbar .addtop`), so it never sits on the search
   row; the list keeps its bottom padding. Portrait is unchanged: the floating button stays.
3. **The PDF keeps the Arabic name.** `Native.exportPdf` uses the name the app passes
   (`سجل الحسابات … <date>.pdf`, the same `K.fileName` the backup and the Excel use) and only falls
   back to a Latin name when that is empty.
4. **Two snapshots in one second.** The snapshot key gets a counter (`…-2`, `…-3`) when the same
   second already has one, on the web and in `MainActivity`, so two quick saves are two snapshots.

`test/test-34.html` covers 1, 2, 3 and 4 (17 checks); `test-23`/`test-24` read the version.

## What changed in 2.15

From his review of the full audit, the five items he picked.

1. **Pick the snapshot.** استرجاع النسخة السابقة no longer restores the newest one blindly: it
   opens a sheet listing every saved snapshot (date · time · how many accounts and movements),
   newest first; tapping one asks for confirmation and then restores it. Same sheet on Android and
   on the web, and it survives a reload because the list comes from the store each time.
2. **A real PDF on the web.** The web build now downloads an actual PDF instead of opening the
   print dialog. `web/pdf-web.js` draws the same report spec the preview draws onto A4 canvases
   with the browser's own Arabic shaping and wraps them in a minimal PDF (one JPEG per page), so
   there is no library to fetch and it works offline. The file name is Latin with the date
   (`hesabat-<report>-<yyyy-mm-dd>.pdf`), and no tab or print dialog is left behind.
3. **The Android PDF uses the app's colours.** `PdfReport.java` was teal (#0F766E); it now uses
   the same palette as the preview: #1A73E8, dark #152238, muted #5B6F8C, lines #DBE7FA, green
   #2E9E4F, red #E5484D.
4. **A blue status bar.** `statusBarColor` #1A73E8 and `windowBackground` #EEF3FB, in the same
   family as the UI.
5. **No raw codes in front of the user.** `K.logErr(kind, code)` sends the technical code to the
   console and the toast stays a plain sentence (`saveFailed`, `exportFailed`, `restoreFailed`).
   The cases that used to leak a code: save failure (`storage error`), backup start
   (`error: ...`), restore start, the backup/restore bridge errors, PDF and file bridge errors,
   the snapshot restore (`err:verify`), and the Excel export (`xlsx missing`, `xlsx: ...`,
   `PDF: ...`).

Also carried in from the audit: the legacy `hesabat-data.prev.json` entry now reports its write
time, so the sheet dates it instead of showing a bare «آخر حفظ».

`test/test-32.html` and `test/test-33.html` follow the new picker flow and the plain messages;
`test/test-23.html` and `test/test-24.html` read 2.15.

## What changed in 2.14

The restore feature reaches the browser build, so the PWA and the APK behave the same.

- **web/native-web.js** now keeps dated snapshots in the PWA's own storage: every save writes the
  previous state to `hesabat.snap.<yyyyMMdd-HHmmss>` (an index of names lives in `hesabat.snaps`),
  only when that state differs from the newest snapshot, and keeps the newest 10 with a 2 MB total
  budget (oldest pruned first). It also exposes `snaps()`, `readSnap(name)` and
  `restoreSnap(name)`, the same surface `MainActivity.java` provides, and `restoreSnap` reads the
  value back and returns `err:verify` when it does not match. `hesabat.data`, `hesabat.data.prev`
  and `hesabat.pin` are untouched, and the file backup/restore path is unchanged.
- **No dead buttons.** The استرجاع النسخة السابقة row in Settings is rendered only when the
  platform provides `K.N.snaps`, so a platform that cannot do it hides the row instead of showing
  a button that does nothing.
- Everything from 2.13 is intact: the cash book bar behind the keyboard, the keyboard close leaving
  the search box with the text and the filter kept, the confirm sheet with the date and counts, the
  post-restore report, the identical case and the native error passthrough.

`test/test-33.html` covers the browser store (20 checks), and the built web bundle was driven in a
real browser (see the report): the sheet, the restore, the report, a reload keeping the snapshot,
and a fresh install saying «لا توجد نسخة سابقة».

## What changed in 2.13

1. **The cash book bar goes behind the keyboard.** The دخل / مصروف bar is hidden with the three
   tabs and the add button while the search box has the focus (`body.kbd`).
2. **Closing the keyboard leaves the search box.** A `visualViewport` resize watcher blurs the
   search field when the keyboard comes back down, so the hidden bars return. The typed text stays
   and the list stays filtered; the × still clears the text.
3. **The restore buttons tell the truth.**
   - استرجاع النسخة السابقة asks first, in a sheet that names the snapshot (its date and time) and
     what it holds (accounts and movements), with استرجع النسخة / إلغاء.
   - After any restore (snapshot or file) the toast reports what came back
     ("تم استرجاع البيانات — حسابات: 7 · حركات: 14"), and when the incoming data equals what is on
     screen it says that instead of a generic success.
   - Dated snapshots: every save writes `hesabat-snap-<yyyyMMdd-HHmmss>.json` beside the one-step
     `hesabat-data.prev.json`, only when the state changed, and keeps the newest **10**
     (`SNAP_MAX` in MainActivity.java, oldest pruned).
   - The native reason is passed through on the restore path, so a picker or read failure is no
     longer reported as an invalid file.
   - After writing, `restoreSnap` reads the file back and refuses to claim success unless it
     matches (`err:verify`), and the file path re-reads the saved data before reporting.

`test/test-32.html` covers the three items (23 checks).

## What changed in 2.12

His nine items, nothing else. No data, schema, balance or number moved.

1. **Reports are per account.** The transactions report no longer groups entries by currency: it
   opens with the main accounts, then the sub accounts, and each account gets its own block with
   its name, its type (حساب رئيسي / حساب فرعي) and its own totals. The balances report gives every
   account its own row with a نوع الحساب column and no longer adds the accounts of one currency
   together. The statement names the type. The Excel balances and movements sheets carry the
   account type, and their totals are per type per currency. The month filter is untouched.
2. **The account card header** is الرصيد and the amount in its direction colour. The direction
   word next to it and the متبقي line with its duplicate amount are gone.
3. **Export file names** are `سجل الحسابات <report> <date>.<ext>` instead of `hesabat-...`.
4. **The backup file** is `سجل الحسابات <date>.json`.
5. **The archive swipes** between its two lists (دفتر الحسابات / دفتر النقدية) exactly like the
   debts tabs.
6. **The keyboard** hides the bottom bar and the add button while the search box has the focus
   (`body.kbd`), and they come back when it closes.
7. **The search box has an ×** at its trailing end that clears the text in one tap and only shows
   while there is text.
8. **The search row sticks** under the top bar while the entries scroll beneath it, in the main
   accounts, the sub accounts and the cash book (`--topbar-h` keeps it right under the bar).
9. **The cash book search** sits under أرشيف المعاملات and إنهاء المعاملات.

`test/test-31.html` covers the nine items (35 checks).

## What changed in 2.11

His eight-item list. No data, schema, balance or number moved: the saved file format is untouched,
so 2.11 installs over 2.10 and every account keeps its currency and its movements.

**Naming (Arabic / English).** One pair of words for the money direction, everywhere:

| before | now (ar) | now (en) |
| --- | --- | --- |
| دفتر الديون | دفتر الحسابات | Accounts book |
| العملاء | حسابات رئيسية | Main accounts |
| الموردين | حسابات فرعية | Sub accounts |
| ليا / عليا | وارد / صادر | In / Out |
| أخذت / أعطيت | وارد / صادر | In / Out |

The four old label pairs collapse into two keys, so `K.t('mine')` and `K.t('took')` both read
وارد and `K.t('onMe')` and `K.t('gave')` both read صادر. That is what makes the card, the row, the
strip, the statement, the reports and the PDF say the same thing: the direction of the money.
Renamed with them: the add buttons (إضافة حساب رئيسي / فرعي), the new-account titles, the empty
states, the hints, the statement sheet titles (مبلغ وارد / مبلغ صادر), the export descriptions and
the swipe hint. English follows the same meaning (Main accounts / Sub accounts / In / Out).

**Colours.** The suppliers top strip now reads وارد green / صادر red, because the strip shows the
direction on both tabs: وارد is the positive side, صادر the negative one. The account card keeps
the 2.10 rule (balance coloured by the direction it nets to) and the customer tab renders exactly
as it did in 2.10.

**تحصيل الديون removed entirely.** Gone: the pill in both tabs, `A['toggle-collect']`, the
`S.collect` state field, the `collect` filter in `K.filteredParties`, the `collectDebts` string in
both languages, and the assertion in `test-logic` that pressed it. Nothing else was shared with
it: the archive pill, the normal وارد/صادر entries, partial payments and the cash book are
untouched. `test/test-29.html` asserts that no button, action, state field or translation key
survives.

**JOD fixed.** The create form now keeps the currency the user tapped even when the WebView
restores the hidden `#f-cur` input from its HTML value (which is the default currency). The form
keeps its own `formCcy` (set by `ccyField` and by every pick) and `formCurrency()` reads that
first, then the input, then the visible button's `data-cur`, then the settings default. Both the
account form and the cash form use it. The currency-lock at the old `actions.js:569` sits inside
`if (o.id)` — it can never fire while creating an account, and `test-29 #8` walks his exact path
(create → JOD → opening balance → save, with the hidden input deliberately reset to EGP) and checks
the account, its card, its reload and the cash form.

**Month filter.** Behaviour unchanged on his instruction: the current month is the whole calendar
month, the picker's labels are computed from the device clock every time it opens (so they roll
over on the 1st), and the selected month stays selected until he picks another one.

**No zoom, no panning.** The WebView has `setSupportZoom(false)`,
`setBuiltInZoomControls(false)`, `setDisplayZoomControls(false)`, `setTextZoom(100)`,
`setUseWideViewPort(false)`, `setLoadWithOverviewMode(false)`, no scrollbars and
`OVER_SCROLL_NEVER`; it fills the window with a `MATCH_PARENT` layout, and the activity pads
the root by the system bars, the cutout and the keyboard only when the insets arrive
unconsumed (edge to edge), so nothing shifts on the devices where they arrive consumed. The
page meta is `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no,
viewport-fit=cover`, and `html, body` plus the scroll containers carry
`overflow-x:hidden; touch-action:manipulation`. Double tap cannot zoom, a sideways drag has
nothing to pan, and the layout stays responsive (nothing is pinned to a width). iOS Safari
ignores `user-scalable=no`, so pinch zoom stays possible in the PWA; there is nothing to fix
about that from the page side.

`test/test-29.html` covers the naming, the removal and the JOD path (41 checks);
`test/test-30.html` covers the no-zoom, no-pan work (24 checks).

## Run the tests

Every test is a headless-Chrome page that loads the real `app/assets/*` files (there is no second
copy of the code):

```bash
cd hesabat-2.18-<hash>
for t in test-13 test-14 test-15 test-16 test-17 test-18 test-19 test-20 test-21 test-22 \
         test-23 test-24 test-25 test-26 test-27 test-28 test-29 test-30 test-31 test-32 test-33 \
         test-34 test-35 test-fixes test-logic; do
  google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=9000 \
    --window-size=390,844 --dump-dom "file://$PWD/test/$t.html" | grep -c '^OK'
done
python3 build/check-icons.py     # 122 icon checks
```

820 checks in total are green in 2.18 (560 from 2.8, 39 from 2.9, 38 from 2.10, 41 in test-29,
24 in test-30, 37 in test-31, 23 in test-32, 23 in test-33, 17 in test-34, 18 in test-35),
and `test/audit.html` prints `ALL_OK` (every i18n key in ar + en). Run `test-26`, `test-27`, `test-28`, `test-29` and `test-30` once more at
`--window-size=844,477` for the landscape pass (24 / 45 / 38 / 41 / 24).
`test/test.html?view=debts|party|entry|cash|archive|settings|reports` is the screenshot harness
(`&lang=en`, `&sheet=party|entry|cash`, `&month=YYYY-MM`, `&noanim=1`).

Note on `--window-size`: this headless Chrome ignores widths under 500px and reserves ~87px of
window height, so `--window-size=390,844` renders a 500x757 viewport. Counts above are for that
render, the same as every earlier release.

## What is where

```
app/            AndroidManifest.xml, src/ (MainActivity + PdfReport), assets/ (the whole UI), res/
build/          build.sh (the build), mkicons.py + check-icons.py (the launcher icon)
design/         logo-1024.png — every icon is generated from it
web/            the PWA layer (index.html, native-web.js, pdf-web.js, sw.js, manifest, icons, build-flat.py)
dist/           the last plain web build — still the 2.8 one that GitHub Pages serves
test/           26 headless-Chrome pages: the 820 checks + the audit + the render harnesses
docs/           BUILD.md (long notes + version history) and the Arabic user guide (.docx)
signing/        hesabat-release.jks + SIGNING.txt + the two password files build.sh reads
release/        the signed 2.18 APK, the published 2.8 flat web build, and the verification screenshots
```

`docs/BUILD.md` carries the full version history (1.2 → 2.18), the architecture notes and the
rules that must not be broken (one balance source, currencies never summed, the keypad's LTR
grid, the sheet's save bar, one colour rule for money direction, one pair of words for it).
