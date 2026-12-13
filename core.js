/* Hesabat Personal - core: i18n, state, storage, shell */
(function () {
  'use strict';

  var K = window.K = {};
  K.N = window.Native || null;

  K.CUR = [
    /* symAr / symEn: the symbol follows the language, so an English screen never shows ج.م or د.أ */
    { code: 'EGP', sym: 'ج.م', symEn: 'EGP', ar: 'جنيه مصري', en: 'Egyptian Pound', dec: 2 },
    { code: 'USD', sym: '$', symEn: '$', ar: 'دولار أمريكي', en: 'US Dollar', dec: 2 },
    { code: 'EUR', sym: '\u20AC', symEn: '\u20AC', ar: 'يورو', en: 'Euro', dec: 2 },
    { code: 'ILS', sym: '\u20AA', symEn: '\u20AA', ar: 'شيكل', en: 'Shekel', dec: 2 },
    { code: 'JOD', sym: '\u062F.\u0623', symEn: 'JOD', ar: '\u0627\u0644\u062F\u064A\u0646\u0627\u0631 \u0627\u0644\u0623\u0631\u062F\u0646\u064A', en: 'Jordanian Dinar', dec: 3 },
    /* grams of gold: debts book only, 3 decimals, never added to any currency */
    { code: 'GOLD', sym: 'g', symAr: '\u062C\u0631\u0627\u0645', symEn: 'g', ar: 'ذهب (جرام)', en: 'Gold (g)', dec: 3, debts: 1 }
  ];

  /* app identity: shown in Settings -> About */
  K.APP = {
    version: '2.19',
    /* true in the browser (PWA) build: native-web.js sets window.__HESABAT_WEB */
    web: false,
    devAr: '\u0639\u0631\u0641\u0627\u062A \u0627\u0644\u063A\u0648\u0644',
    devEn: 'Arafat Alghoul',
    /* filled by local.js in the Android build only; the public web build leaves it empty */
    phone: ''
  };
  K.APP.web = !!window.__HESABAT_WEB;

  K.T = {
    ar: {
      appName: 'سجل الحسابات',
      debtsBook: 'دفتر الحسابات', cashBook: 'دفتر النقدية', settings: 'الإعدادات', more: 'المزيد',
      customers: 'حسابات رئيسية', suppliers: 'حسابات فرعية',
      /* 2.11: one pair of words for the money direction — وارد what came in, صادر what went out */
      mine: 'وارد', onMe: 'صادر',
      txReport: 'تقرير المعاملات',
      addCustomer: 'إضافة حساب رئيسي', addSupplier: 'إضافة حساب فرعي',
      searchCustomers: 'البحث', searchSuppliers: 'البحث',
      operations: 'عمليات', txs: 'المعاملات', customersCount: 'حسابات رئيسية', suppliersCount: 'حسابات فرعية',
      took: 'وارد', gave: 'صادر', income: 'دخل', expense: 'مصروف',
      balance: 'الرصيد', note: 'ملاحظة', amount: 'المبلغ', date: 'التاريخ', currency: 'العملة',
      name: 'الاسم', phone: 'الهاتف', storeName: 'اسم النشاط', storeDefault: 'نشاطي',
      today: 'اليوم', yesterday: 'أمس', agoDays: 'منذ {n} أيام', agoDay: 'منذ يوم',
      atTime: 'ساعة', noOps: 'لا توجد عمليات بعد', noCustomers: 'لا توجد حسابات رئيسية بعد',
      noSuppliers: 'لا توجد حسابات فرعية بعد', noCash: 'لا توجد معاملات بعد',
      hintAddFirst: 'اضغط إضافة حساب رئيسي للبدء', hintAddFirstSup: 'اضغط إضافة حساب فرعي للبدء',
      hintAddCash: 'اضغط دخل أو مصروف لتسجيل أول حركة',
      noResults: 'لا نتائج', settled: 'مسدد بالكامل', remaining: 'متبقي',
      newCustomer: 'حساب رئيسي جديد', newSupplier: 'حساب فرعي جديد', editCustomer: 'تعديل بيانات',
      newEntry: 'معاملة جديدة', editEntry: 'تعديل المعاملة',
      takeAmount: 'مبلغ وارد', giveAmount: 'مبلغ صادر',
      newIncome: 'دخل جديد', newExpense: 'مصروف جديد',
      save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', close: 'إغلاق',
      confirmDelete: 'تأكيد الحذف', confirmDeleteText: 'سيتم حذف هذا السجل نهائيًا. متابعة؟',
      deletePartyText: 'سيتم حذف الحساب وكل عملياته. متابعة؟',
      saved: 'تم الحفظ', deleted: 'تم الحذف', required: 'اكتب الاسم والمبلغ',
      archive: 'أرشيف المعاملات', archiveOn: 'أرشيف', viewReport: 'رؤية التقرير',
      statement: 'كشف حساب', reportTitle: 'معاينة التقرير', savePdf: 'حفظ PDF',
      reports: 'التقارير', pdfTx: 'سجل المعاملات PDF', pdfBalances: 'الأرصدة PDF',
      pdfCash: 'دفتر النقدية PDF', pdfStatement: 'كشف حساب PDF',
      excel: 'تصدير Excel', all: 'الكل',
      language: 'اللغة', arabic: 'العربية', english: 'English', defCurrency: 'العملة',
      pinLock: 'قفل التطبيق', pinOn: 'مفعّل', pinOff: 'غير مفعّل',
      setPin: 'تعيين رقم سري', changePin: 'تغيير الرقم السري', removePin: 'إزالة القفل',
      enterPin: 'أدخل الرقم السري', pinWrong: 'الرقم غير صحيح', pinLen: 'الرقم من 4 إلى 8 أرقام',
      pinMismatch: 'الرقمان غير متطابقين', pinSaved: 'تم حفظ الرقم السري', pinRemoved: 'تم إزالة القفل',
      pinNew: 'الرقم الجديد', pinConfirm: 'تأكيد الرقم',
      lockedTitle: 'التطبيق مقفل', lockedHint: 'أدخل الرقم السري للمتابعة',
      backup: 'نسخة احتياطية', backupDrive: 'نسخة احتياطية إلى درايف',
      restore: 'استرجاع من ملف', restorePrev: 'استرجاع النسخة السابقة',
      backupHint: 'يفتح اختيار المكان، اختر Google Drive ثم احفظ',
      backupDone: 'تم حفظ النسخة الاحتياطية', backupCancel: 'أُلغيت العملية',
      restoreDone: 'تم استرجاع البيانات', restoreFailed: 'الملف غير صالح أو غير مقروء',
      restorePrevDone: 'تم استرجاع النسخة السابقة', noPrev: 'لا توجد نسخة سابقة',
      restorePrevTitle: 'استرجاع النسخة السابقة',
      restorePrevText: 'النسخة المحفوظة: {d}\nفيها حسابات: {p} · حركات: {e}. هيتم استبدال البيانات الحالية بيها. تحب تكمل؟',
      restorePrevYes: 'استرجع النسخة',
      restoreDoneN: 'تم استرجاع البيانات — حسابات: {p} · حركات: {e}',
      restoreSame: 'النسخة مطابقة للبيانات الحالية — مفيش حاجة اتغيرت',
      saveFailed: 'مش قادر أحفظ البيانات — جرّب تاني، ولو استمر خد نسخة احتياطية',
      exportFailed: 'مش قادر أجهّز الملف — جرّب تاني',
      snapPickTitle: 'اختيار نسخة',
      snapPickHint: 'دي النسخ المحفوظة، الأحدث فوق. اختار اللي عايز ترجع ليها.',
      snapRestore: 'استرجع النسخة',
      prevLabel: 'آخر حفظ',
      about: 'عن التطبيق', aboutText: 'دفتر ديون وصندوق شخصي. البيانات على هاتفك فقط، ويعمل بدون إنترنت.',
      developer: 'المطور', developedBy: 'طُوّر بواسطة عرفات الغول', divByZero: 'مش ممكن القسمة على صفر',
      mobile: 'موبايل', tapToCall: 'اضغط للاتصال',
      version: 'الإصدار', dataLocal: 'البيانات محفوظة على هذا الهاتف',
      hideAmounts: 'إخفاء المبالغ', showAmounts: 'إظهار المبالغ',
      sortBy: 'ترتيب', sortBalance: 'الأرصدة', sortName: 'الأسماء', sortDate: 'الأحدث',
      opening: 'المبلغ الافتتاحي', openingHint: 'اتركه فارغًا إذا لم يكن هناك رصيد سابق',
      name_ph: 'مثال: أحمد محمد', phone_ph: '01xxxxxxxxx', note_ph: 'تفاصيل اختيارية',
      pickPartyFirst: 'اختر حسابًا أولًا', reportEmpty: 'لا توجد بيانات لهذا التقرير',
      totalSales: 'إجمالي الدخل', totalExpenses: 'إجمالي المصروف', net: 'الصافي',
      generatedOn: 'تاريخ التقرير', currencyNote: 'عملة الحساب', hideToggle: 'إظهار/إخفاء المبالغ',
      noData: 'لا توجد بيانات', partyStatementFor: 'كشف حساب', totals: 'الإجمالي', type: 'النوع',
      editHint: 'استخدم زر تعديل تحت لتغيير المبلغ أو التاريخ أو الملاحظة',
      archiveHint: 'كل الحركات مرتبة بالأيام، وتحت كل يوم إجماليه. اضغط أي حركة لفتحها.',
      dayTotal: 'إجمالي اليوم',
      defCurrencyHint: 'العملة الافتراضية للحركات الجديدة، وكل حساب وعملية له عملته ولا تُجمع عملتان معًا.',
      pdfTxDesc: 'كل الحركات: وارد وصادر، مرتبة بالتاريخ',
      pdfBalDesc: 'أرصدة الحسابات الرئيسية والفرعية، عملة عملة',
      pdfCashDesc: 'الدخل والمصروف وإجمالي كل يوم',
      pdfStmtDesc: 'تقرير لحساب واحد بكل عملياته ورصيده',
      xlsxDesc: 'ثلاث أوراق: الأرصدة والحركات والصندوق',
      reportsSub: 'كل تقرير في ملف منفصل',
      currencyLocked: 'لا يمكن تغيير العملة بعد وجود معاملات على الحساب',
      exporting: 'جاري تحضير الملف...',
      deleteAccount: 'حذف الحساب', deleteAccountDesc: 'سيتم حذف الحساب وكل معاملاته نهائيًا.',
      selectMode: 'تحديد', cancelSelect: 'إلغاء', selectedN: 'محدد',
      discardTitle: 'تلغي التعديل؟', discardText: 'اللي كتبته في الفورم هيضيع لو خرجت.',
      discardYes: 'إلغاء التعديل', discardNo: 'كمّل التعديل',
      searchNote: 'بحث في الملاحظة', deleteEntriesText: 'الحركات المحددة هتتحذف نهائيًا، مش هتروح للأرشيف.',
      entriesDeleted: 'اتحذفت الحركات',
      archiveSelected: 'أرشفة المحدد', archiveOne: 'أرشفة', unarchive: 'إرجاع من الأرشيف',
      archived: 'مؤرشفة', noArchived: 'لا توجد حركات مؤرشفة', archivedDone: 'تمت الأرشفة',
      unarchivedDone: 'تم الإرجاع من الأرشيف', nothingSelected: 'حدد حركة واحدة على الأقل',
      month: 'الشهر', allMonths: 'كل الشهور',
      ccyPick: 'العملة',
      searchCashPh: 'ابحث في الملاحظات',
      closeTxs: 'إنهاء المعاملات', closeTxsDesc: 'تنقل كل حركات دفتر النقدية الحالية إلى مجلد في الأرشيف، وتبقى محفوظة وتُفتح في أي وقت.',
      closeConfirm: 'تأكيد إنهاء المعاملات', closeDone: 'تم إنهاء المعاملات وحفظها في الأرشيف',
      closeTxsEmpty: 'لا توجد معاملات لإنهائها',
      closings: 'مجلدات المعاملات المنتهية', noClosings: 'لا توجد معاملات منتهية',
      closingFrom: 'من', closingTo: 'إلى', closingCount: 'حركة', openFolder: 'افتح المجلد',
      swipeHint: 'اسحب يمينًا أو يسارًا للتبديل بين الحسابات الرئيسية والفرعية',
      deleteSelected: 'حذف المحدد',
      deleteFoldersText: 'سيتم حذف المجلد وكل الحركات اللي جواه نهائيًا. متابعة؟',
      foldersDeleted: 'تم حذف المجلدات',
      closingReport: 'تقرير المعاملات المنتهية',
      thisMonth: 'الشهر الحالي', lastMonth: 'الشهر السابق', pickRange: 'تحديد نطاق تاريخ',
      rangeFrom: 'من تاريخ', rangeTo: 'إلى تاريخ', rangeApply: 'تطبيق النطاق',
      selectAll: 'تحديد الكل', unselectAll: 'إلغاء التحديد',
      deleteCashText: 'سيتم حذف الحركات المحددة نهائيًا. متابعة؟', cashDeleted: 'تم حذف الحركات',
      archivedAccounts: 'الحسابات المؤرشفة', noArchivedAccounts: 'لا توجد حسابات مؤرشفة',
      archiveAccountsDone: 'تمت أرشفة الحسابات', deleteAccountsText: 'سيتم حذف الحسابات المحددة وكل حركاتها نهائيًا. متابعة؟',
      accountsDeleted: 'تم حذف الحسابات', accountsN: 'حساب', entriesN: 'حركة',
      mainAccount: 'حساب رئيسي', subAccount: 'حساب فرعي', accountType: 'نوع الحساب',
      restoreAccount: 'إرجاع الحساب', accountRestored: 'تم إرجاع الحساب',
      requiredAmount: 'اكتب مبلغ أكبر من صفر',
      state: 'الحالة',
      periodLabel: 'الفترة',
      duplicateName: 'فيه حساب تاني بنفس الاسم',
      duplicateText: 'في حساب بنفس الاسم في نفس القائمة. لو كملت هيبقى فيه اتنين بنفس الاسم. تحب تكمل؟',
      continueAnyway: 'كمل الحفظ',
      confirmRestoreTitle: 'استرجاع من ملف',
      confirmRestoreText: 'هيتم استبدال كل البيانات الحالية باللي في الملف. الخطوة دي مش بترجع بالزرار — فيه «استرجاع النسخة السابقة» لآخر حفظ. تحب تكمل؟',
      confirmRestoreYes: 'استبدل البيانات',
      cashDeleteTitle: 'حذف الحركة',
      backupFile: 'تنزيل نسخة احتياطية',
      backupFileHint: 'الملف هيتنزّل في مجلد التنزيلات على جهازك',
      dataBrowser: 'البيانات محفوظة في المتصفح',
      webWarn: 'البيانات محفوظة في ذاكرة المتصفح. مسح بيانات الموقع بيمسح كل حاجة، فنزّل نسخة احتياطية كل فترة.',
      copyRestore: 'إرجاع نسخة سابقة'
    },
    en: {
      appName: 'Account Ledger',
      debtsBook: 'Accounts book', cashBook: 'Cash book', settings: 'Settings', more: 'More',
      customers: 'Main accounts', suppliers: 'Sub accounts',
      /* 2.11: one pair of words for the money direction — in what came in, out what went out */
      mine: 'In', onMe: 'Out',
      txReport: 'Transactions report',
      addCustomer: 'Add main account', addSupplier: 'Add sub account',
      searchCustomers: 'Search', searchSuppliers: 'Search',
      operations: 'Operations', txs: 'Transactions', customersCount: 'Main accounts', suppliersCount: 'Sub accounts',
      took: 'In', gave: 'Out', income: 'Income', expense: 'Expense',
      balance: 'Balance', note: 'Note', amount: 'Amount', date: 'Date', currency: 'Currency',
      name: 'Name', phone: 'Phone', storeName: 'Business name', storeDefault: 'My business',
      today: 'Today', yesterday: 'Yesterday', agoDays: '{n} days ago', agoDay: 'Yesterday',
      atTime: 'at', noOps: 'No operations yet', noCustomers: 'No main accounts yet',
      noSuppliers: 'No sub accounts yet', noCash: 'No transactions yet',
      hintAddFirst: 'Tap Add main account to start', hintAddFirstSup: 'Tap Add sub account to start',
      hintAddCash: 'Tap Income or Expense to record the first entry',
      noResults: 'No matches', settled: 'Fully settled', remaining: 'Remaining',
      newCustomer: 'New main account', newSupplier: 'New sub account', editCustomer: 'Edit details',
      newEntry: 'New transaction', editEntry: 'Edit transaction',
      takeAmount: 'In amount', giveAmount: 'Out amount',
      newIncome: 'New income', newExpense: 'New expense',
      save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', close: 'Close',
      confirmDelete: 'Confirm delete', confirmDeleteText: 'This record will be deleted permanently. Continue?',
      deletePartyText: 'The account and all its operations will be deleted. Continue?',
      saved: 'Saved', deleted: 'Deleted', required: 'Enter a name and an amount',
      archive: 'Transactions archive', archiveOn: 'Archive', viewReport: 'View report',
      statement: 'Statement', reportTitle: 'Report preview', savePdf: 'Save PDF',
      reports: 'Reports', pdfTx: 'Transactions log (PDF)', pdfBalances: 'Balances (PDF)',
      pdfCash: 'Cash book (PDF)', pdfStatement: 'Statement (PDF)',
      excel: 'Export Excel', all: 'All',
      language: 'Language', arabic: 'العربية', english: 'English', defCurrency: 'Currency',
      pinLock: 'App lock', pinOn: 'On', pinOff: 'Off',
      setPin: 'Set PIN', changePin: 'Change PIN', removePin: 'Remove lock',
      enterPin: 'Enter PIN', pinWrong: 'Wrong PIN', pinLen: 'PIN must be 4 to 8 digits',
      pinMismatch: 'The two PINs do not match', pinSaved: 'PIN saved', pinRemoved: 'Lock removed',
      pinNew: 'New PIN', pinConfirm: 'Confirm PIN',
      lockedTitle: 'App is locked', lockedHint: 'Enter your PIN to continue',
      backup: 'Backup', backupDrive: 'Backup to Drive',
      restore: 'Restore from file', restorePrev: 'Restore previous version',
      backupHint: 'A picker opens: choose Google Drive, then save',
      backupDone: 'Backup saved', backupCancel: 'Cancelled',
      restoreDone: 'Data restored', restoreFailed: 'File is not valid or unreadable',
      restorePrevDone: 'Previous version restored', noPrev: 'No previous version',
      restorePrevTitle: 'Restore previous version',
      restorePrevText: 'Snapshot: {d}\nIt holds accounts: {p} · movements: {e}. The current data will be replaced. Continue?',
      restorePrevYes: 'Restore it',
      restoreDoneN: 'Data restored - accounts: {p} · movements: {e}',
      restoreSame: 'That snapshot matches the current data - nothing changed',
      saveFailed: 'Could not save the data - try again, and take a backup if it keeps failing',
      exportFailed: 'Could not prepare the file - try again',
      snapPickTitle: 'Choose a snapshot',
      snapPickHint: 'Saved snapshots, newest first. Pick the one to go back to.',
      snapRestore: 'Restore this one',
      prevLabel: 'last save',
      about: 'About', aboutText: 'A personal debts and cash book. Data stays on your phone and it works offline.',
      developer: 'Developer', developedBy: 'Developed by Arafat Alghoul', divByZero: 'Cannot divide by zero',
      mobile: 'Mobile', tapToCall: 'Tap to call',
      version: 'Version', dataLocal: 'Data is saved on this phone',
      hideAmounts: 'Hide amounts', showAmounts: 'Show amounts',
      sortBy: 'Sort', sortBalance: 'Balances', sortName: 'Names', sortDate: 'Newest',
      opening: 'Opening amount', openingHint: 'Leave empty if there is no previous balance',
      name_ph: 'e.g. Ahmed Mohamed', phone_ph: '01xxxxxxxxx', note_ph: 'Optional details',
      pickPartyFirst: 'Pick an account first', reportEmpty: 'No data for this report',
      totalSales: 'Total income', totalExpenses: 'Total expense', net: 'Net',
      generatedOn: 'Generated', currencyNote: 'Account currency', hideToggle: 'Show/hide amounts',
      noData: 'No data', partyStatementFor: 'Statement', totals: 'Total', type: 'Type',
      editHint: 'Use the edit button below to change the amount, date or note',
      archiveHint: 'All movements grouped by day with each day total. Tap any movement to open it.',
      dayTotal: 'Day total',
      defCurrencyHint: 'Default currency for new entries. Each account and entry keeps its own currency, and currencies are never added together.',
      pdfTxDesc: 'Every movement: in and out, by date',
      pdfBalDesc: 'Main and sub account balances, currency by currency',
      pdfCashDesc: 'Income, expense and each day total',
      pdfStmtDesc: 'One account with all its operations and balance',
      xlsxDesc: 'Three sheets: balances, entries and cash',
      reportsSub: 'Each report is its own file',
      currencyLocked: 'The currency cannot be changed once the account has transactions',
      exporting: 'Preparing the file...',
      deleteAccount: 'Delete account', deleteAccountDesc: 'The account and all its transactions will be deleted permanently.',
      selectMode: 'Select', cancelSelect: 'Cancel', selectedN: 'selected',
      discardTitle: 'Discard the edit?', discardText: 'What you typed in the form will be lost.',
      discardYes: 'Discard', discardNo: 'Keep editing',
      searchNote: 'Search the note', deleteEntriesText: 'The selected movements are deleted for good, not archived.',
      entriesDeleted: 'Movements deleted',
      archiveSelected: 'Archive selected', archiveOne: 'Archive', unarchive: 'Restore from archive',
      archived: 'Archived', noArchived: 'No archived movements', archivedDone: 'Archived',
      unarchivedDone: 'Restored from archive', nothingSelected: 'Select at least one movement',
      month: 'Month', allMonths: 'All months',
      ccyPick: 'Currency',
      searchCashPh: 'Search the notes',
      closeTxs: 'Close transactions', closeTxsDesc: 'Moves every current cash-book transaction into a folder in the archive; they stay saved and can be opened anytime.',
      closeConfirm: 'Confirm closing transactions', closeDone: 'Transactions closed and saved to the archive',
      closeTxsEmpty: 'There is nothing to close',
      closings: 'Closed transaction folders', noClosings: 'No closed transactions yet',
      closingFrom: 'From', closingTo: 'To', closingCount: 'movements', openFolder: 'Open folder',
      swipeHint: 'Swipe left or right to switch between main and sub accounts',
      deleteSelected: 'Delete selected',
      deleteFoldersText: 'The folder and every transaction inside it will be deleted permanently. Continue?',
      foldersDeleted: 'Folders deleted',
      closingReport: 'Closed transactions report',
      thisMonth: 'This month', lastMonth: 'Last month', pickRange: 'Pick a date range',
      rangeFrom: 'From', rangeTo: 'To', rangeApply: 'Apply the range',
      selectAll: 'Select all', unselectAll: 'Clear selection',
      deleteCashText: 'The selected movements will be deleted permanently. Continue?', cashDeleted: 'Movements deleted',
      archivedAccounts: 'Archived accounts', noArchivedAccounts: 'No archived accounts',
      archiveAccountsDone: 'Accounts archived', deleteAccountsText: 'The selected accounts and every one of their movements will be deleted permanently. Continue?',
      accountsDeleted: 'Accounts deleted', accountsN: 'accounts', entriesN: 'movements',
      mainAccount: 'Main account', subAccount: 'Sub account', accountType: 'Account type',
      restoreAccount: 'Restore the account', accountRestored: 'Account restored',
      requiredAmount: 'Enter an amount bigger than zero',
      state: 'State',
      periodLabel: 'Period',
      duplicateName: 'Another account has the same name',
      duplicateText: 'An account with the same name already exists in this list. Continuing adds a second one with the same name. Continue?',
      continueAnyway: 'Save anyway',
      confirmRestoreTitle: 'Restore from a file',
      confirmRestoreText: 'Every current record will be replaced by the file. This cannot be undone from the button, only with "Restore previous version" (one save back). Continue?',
      confirmRestoreYes: 'Replace the data',
      cashDeleteTitle: 'Delete the movement',
      backupFile: 'Download a backup file',
      backupFileHint: 'The file lands in your downloads folder',
      dataBrowser: 'Data is saved in this browser',
      webWarn: 'The data lives in the browser storage. Clearing the site data erases everything, so download a backup now and then.',
      copyRestore: 'Restore a previous copy'
    }
  };

  var S = K.S = {
    data: null, lang: 'ar', view: 'debts', q: '', tab: 'customer', partyId: null,
    locked: false, pinBuf: '', pinMode: 'unlock', pinFirst: '', pinError: '',
    report: null, hide: false, sort: 'balance', archive: false, entryId: null,
    ccy: 'EGP', archKind: 'debts', exporting: false,
    month: 'all', cq: '', pq: '', select: false, picked: {}, closingId: null, padMem: 0, histDepth: 0
  };

  K.t = function (k, vars) {
    var d = K.T[S.lang] || K.T.ar;
    var s = (d[k] != null) ? d[k] : (K.T.ar[k] != null ? K.T.ar[k] : k);
    if (vars) {
      Object.keys(vars).forEach(function (key) { s = s.split('{' + key + '}').join(vars[key]); });
    }
    return s;
  };

  /* ---------- icons ---------- */
  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5z"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/><circle cx="17" cy="15" r="1.2"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    shop: '<path d="M3.6 9.4h16.8V20a1 1 0 0 1-1 1H4.6a1 1 0 0 1-1-1z"/><path d="M2.6 9.4 4.7 4.2a1 1 0 0 1 .9-.6h12.8a1 1 0 0 1 .9.6l2.1 5.2"/><path d="M9.2 21v-5.2h5.6V21"/>',
    eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    eyeoff: '<path d="M4 4l16 16"/><path d="M9.9 5.9A9.6 9.6 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a16 16 0 0 1-3 3.7"/><path d="M6.4 7.6A16 16 0 0 0 2.5 12S6 18.2 12 18.2c1.4 0 2.6-.3 3.7-.8"/><path d="M10.2 10.3a2.8 2.8 0 0 0 3.7 3.7"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M20 20l-4.3-4.3"/>',
    filter: '<path d="M4 6.5h16M7 12h10M10 17.5h4"/>',
    file: '<path d="M14 2.5H7a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.5z"/><path d="M14 2.5v5h5"/><path d="M9 13h6M9 17h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    userplus: '<path d="M15 20.5v-1.7a4 4 0 0 0-4-4H6.5a4 4 0 0 0-4 4v1.7"/><circle cx="8.8" cy="7.6" r="3.6"/><path d="M18.5 8v6M21.5 11h-6"/>',
    users: '<path d="M16 21v-1.8a4 4 0 0 0-4-4H6.5a4 4 0 0 0-4 4V21"/><circle cx="9.2" cy="7.2" r="3.6"/><path d="M21.5 21v-1.8a4 4 0 0 0-3-3.8"/><path d="M16.4 3.4a3.6 3.6 0 0 1 0 7"/>',
    phone: '<path d="M21 16.5v2.4a1.7 1.7 0 0 1-1.9 1.7 17 17 0 0 1-7.4-2.6 16.6 16.6 0 0 1-5.1-5.1A17 17 0 0 1 4 5.4 1.7 1.7 0 0 1 5.7 3.5h2.4a1.7 1.7 0 0 1 1.7 1.4c.1.9.3 1.7.6 2.5a1.7 1.7 0 0 1-.4 1.8l-1 1a13.5 13.5 0 0 0 5.1 5.1l1-1a1.7 1.7 0 0 1 1.8-.4c.8.3 1.6.5 2.5.6A1.7 1.7 0 0 1 21 16.5z"/>',
    edit: '<path d="M12.5 20.5H21"/><path d="M16.6 3.6a2.1 2.1 0 0 1 3 3L7.4 18.8l-4 1 1-4z"/>',
    trash: '<path d="M3.5 6.5h17"/><path d="M8.5 6.5V4.2a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2.3"/><path d="M6 6.5 7 20a1 1 0 0 0 1 .9h8a1 1 0 0 0 1-.9l1-13.5"/><path d="M10 10.5v6M14 10.5v6"/>',
    down: '<path d="M12 4.5v14M6.5 13 12 18.5 17.5 13"/>',
    up: '<path d="M12 19.5v-14M6.5 11 12 5.5 17.5 11"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    back: '<path d="M15 5 8 12l7 7"/>',
    backLtr: '<path d="M9 5l7 7-7 7"/>',
    cloud: '<path d="M17.5 19H7a4.5 4.5 0 0 1-.7-8.95A6 6 0 0 1 18 10.5a4.25 4.25 0 0 1-.5 8.5z"/><path d="M12 12.5V18M9.8 15.5 12 13.3l2.2 2.2"/>',
    download: '<path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 20.5h15"/>',
    undo: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v5h5"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/><circle cx="12" cy="15.5" r="1.2"/>',
    chart: '<path d="M4 20.5h16"/><path d="M6.5 20.5V12M11 20.5V6.5M15.5 20.5v-5M20 20.5v-9"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="M6 9.5 12 15.5 18 9.5"/>',
    cal: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    archive: '<rect x="3" y="4" width="18" height="4.5" rx="1.5"/><path d="M4.5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h12A1.5 1.5 0 0 0 19.5 19V8.5"/><path d="M9.5 13h5"/>',
    folder: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2.5h8a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/>',
    check2: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    list: '<path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4" cy="6.5" r="1.1"/><circle cx="4" cy="12" r="1.1"/><circle cx="4" cy="17.5" r="1.1"/>'
  };

  K.ic = function (name, size) {
    var d = ICONS[name] || ICONS.file;
    var s = size || 20;
    return '<svg class="svg-ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  };

  /* ---------- currency / numbers ---------- */
  K.cur = function (code) {
    for (var i = 0; i < K.CUR.length; i++) { if (K.CUR[i].code === code) { return K.CUR[i]; } }
    return K.CUR[0];
  };
  K.curSym = function (code) {
    var c = K.cur(code);
    return S.lang === 'ar' ? (c.symAr || c.sym) : (c.symEn || c.sym);
  };
  K.curName = function (code) { var c = K.cur(code); return S.lang === 'ar' ? c.ar : c.en; };
  K.curDec = function (code) { var c = K.cur(code); return (c && c.dec) ? c.dec : 2; };
  K.curIsGold = function (code) { return code === 'GOLD'; };
  /* every unit the book accepts: 'debts' takes them all (gold included), 'cash' is money only */
  K.curList = function (kind) {
    var out = [];
    K.CUR.forEach(function (c) { if (kind === 'cash' ? !c.debts : true) { out.push(c.code); } });
    return out;
  };
  K.amtPh = function (code) { return '0.' + new Array(K.curDec(code) + 1).join('0'); };
  /* amount-field label: "المبلغ (جنيه مصري)", or "المبلغ · ذهب (جرام)" when the name has parens */
  K.amtLabel = function (code) {
    var n = K.curName(code);
    return K.t('amount') + (n.indexOf('(') >= 0 ? ' \u00B7 ' + n : ' (' + n + ')');
  };

  K.num = function (n, code) {
    n = Number(n) || 0;
    var d = code ? K.curDec(code) : 2;
    var neg = n < 0;
    var f = Math.pow(10, d);
    n = Math.abs(Math.round(n * f) / f);
    var parts = n.toFixed(d).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var out = parts[0] + '.' + parts[1];
    return neg ? ('\u200E-' + out + '\u200E') : out;
  };
  K.money = function (n, code) {
    var c = code || 'EGP';
    if (S.hide) { return '••• ' + K.curSym(c); }
    return K.num(n, c) + ' ' + K.curSym(c);
  };

  /* ---------- dates ---------- */
  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* 2.12: every file the app writes is named after the app, never "hesabat" */
  K.fileName = function (word, ext, withTime) {
    var clean = String(word || '').replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
    return K.t('appName') + (clean ? ' ' + clean : '') + ' ' + K.today() +
      (withTime ? ' ' + K.hhmmDash() : '') + (ext || '');
  };
  /* 2.19: the hour and minute with a dash, for file names (two backups a day must not collide) */
  K.hhmmDash = function () {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' + h : h) + '-' + (m < 10 ? '0' + m : m);
  };

  K.today = function () {
    var d = new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  };
  K.fmtDate = function (iso) {
    if (!iso) { return ''; }
    var p = String(iso).split('-');
    if (p.length !== 3) { return iso; }
    return p[2] + '/' + p[1] + '/' + p[0];
  };
  K.dayDiff = function (iso) {
    if (!iso) { return 0; }
    var p = String(iso).split('-');
    if (p.length !== 3) { return 0; }
    var a = new Date(+p[0], +p[1] - 1, +p[2]);
    var t = new Date();
    var b = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return Math.round((b - a) / 86400000);
  };
  K.hhmm = function (ts) {
    var d = ts ? new Date(ts) : new Date();
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
  };
  K.monthName = function (iso) {
    var p = String(iso || '').split('-');
    var mi = p.length === 3 ? (+p[1] - 1) : 0;
    return (S.lang === 'ar' ? MONTHS_AR : MONTHS_EN)[mi] || '';
  };
  /* "اليوم ساعة 17:17" / "أمس ساعة 09:10" / "5 أكتوبر ساعة 18:18" */
  /* a date that has not happened yet is shown as itself, never as "today" */
  K.fullDate = function (iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) { return String(iso || ''); }
    return (+p[2]) + ' ' + K.monthName(iso) + ' ' + p[0];
  };
  K.when = function (iso, ts) {
    var d = K.dayDiff(iso);
    var time = K.hhmm(ts);
    if (d < 0) { return K.fullDate(iso); }
    if (d === 0) { return K.t('today') + ' ' + K.t('atTime') + ' ' + time; }
    if (d === 1) { return K.t('yesterday') + ' ' + K.t('atTime') + ' ' + time; }
    var p = String(iso).split('-');
    var day = p[2] ? String(+p[2]) : '';
    return day + ' ' + K.monthName(iso) + ' ' + K.t('atTime') + ' ' + time;
  };
  /* "منذ 3 أيام" / "اليوم" */
  K.since = function (iso) {
    var d = K.dayDiff(iso);
    if (d < 0) { return K.fullDate(iso); }
    if (d === 0) { return K.t('today'); }
    if (d === 1) { return K.t('agoDay'); }
    if (d < 60) { return K.t('agoDays', { n: d }); }
    var p = String(iso).split('-');
    return (p[2] ? String(+p[2]) : '') + ' ' + K.monthName(iso) + ' ' + p[0];
  };
  K.dayLabel = function (iso) {
    var d = K.dayDiff(iso);
    if (d < 0) { return K.fullDate(iso); }
    if (d === 0) { return K.t('today'); }
    if (d === 1) { return K.t('yesterday'); }
    var p = String(iso).split('-');
    return (p[2] ? String(+p[2]) : '') + ' ' + K.monthName(iso) + ' ' + p[0];
  };

  /* Arabic-aware text normalisation for search (أ/ا, ة/ه, ى/ي, diacritics) */
  K.norm = function (s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ').trim();
  };
  K.match = function (hay, needle) {
    if (!needle) { return true; }
    return K.norm(hay).indexOf(K.norm(needle)) >= 0;
  };
  K.monthLabel = function (ym) {
    if (!ym || ym === 'all') { return K.t('allMonths'); }
    var p = String(ym).split('-');
    return K.monthName(ym + '-01') + ' ' + (p[0] || '');
  };
  K.rangeLabel = function () {
    if (S.month === 'range') {
      var f = S.from ? K.fmtDate(S.from) : '\u2026';
      var t = S.to ? K.fmtDate(S.to) : '\u2026';
      return f + ' \u2013 ' + t;
    }
    return K.monthLabel(S.month);
  };
  K.months = function () {
    var seen = {};
    S.data.cash.forEach(function (c) { if (c.date) { seen[String(c.date).slice(0, 7)] = 1; } });
    S.data.entries.forEach(function (e) {
      if (e.date && !K.isArchived(e)) { seen[String(e.date).slice(0, 7)] = 1; }
    });
    return Object.keys(seen).sort().reverse();
  };
  K.isArchived = function (x) { return !!(x && x.archived); };
  /* the month / date-range filter that is on screen right now */
  K.monthMatches = function (date) {
    if (S.month === 'range') {
      var d = String(date || '');
      if (S.from && d < S.from) { return false; }
      if (S.to && d > S.to) { return false; }
      return true;
    }
    if (!S.month || S.month === 'all') { return true; }
    return String(date || '').slice(0, 7) === S.month;
  };
  K.filtering = function () { return !!(S.month && S.month !== 'all'); };

  /* Arabic-Indic / Persian digits -> ASCII, then parse */
  K.parseNum = function (v, dec) {
    var str = String(v == null ? '' : v);
    str = str.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
             .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
             .replace(/[\u066B]/g, '.').replace(/[\u066C]/g, '').replace(/\s/g, '');
    var x = parseFloat(str.replace(/[^\d.\-]/g, ''));
    var f = Math.pow(10, (dec === undefined || dec === null) ? 2 : dec);
    return isFinite(x) ? Math.round(x * f) / f : 0;
  };

  /* currencies that actually hold data, always including the default */
  /* ---------- calculator for the amount keypad ---------- */
  /* which unit the open form is working in: the hidden #f-cur, else the account's currency */
  K.formCur = function () {
    var el = document.getElementById('f-cur');
    if (el && el.value) { return el.value; }
    var f = document.querySelector('.sheet form[data-pid]');
    if (f) {
      var p = K.party(f.getAttribute('data-pid'));
      if (p) { return p.cur || 'EGP'; }
    }
    return (S.data && S.data.settings && S.data.settings.cur) || 'EGP';
  };
  K.calc = function (src, dec) {
    var s = String(src == null ? '' : src)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[\u066B]/g, '.').replace(/[\u066C]/g, '')
      .replace(/[\u00D7xX]/g, '*').replace(/[\u00F7]/g, '/')
      .replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\u066A\u06D5]/g, '%')
      .replace(/,/g, '').replace(/\s/g, '');
    if (!s) { return 0; }
    var toks = s.match(/\d*\.?\d+|[+\-*/%]/g) || [];
    var i = 0;
    var bad = false;
    function peek() { return toks[i]; }
    function factor() {
      var v = 0;
      if (toks[i] && /^\d*\.?\d+$/.test(toks[i])) { v = parseFloat(toks[i]) || 0; i++; }
      var pct = false;
      while (peek() === '%') { i++; v = v / 100; pct = true; }
      return { v: v, pct: pct };
    }
    function term() {
      var f = factor(), v = f.v;
      while (peek() === '*' || peek() === '/') {
        var op = toks[i++];
        var r = factor().v;
        if (op === '/' && r === 0) { bad = true; v = 0; }
        else { v = (op === '*') ? v * r : v / r; }
      }
      return { v: v, pct: f.pct };
    }
    function expr() {
      var t0 = term(), v = t0.v;
      while (peek() === '+' || peek() === '-') {
        var op = toks[i++];
        var r = term();
        var add = r.pct ? v * r.v : r.v;
        v = (op === '+') ? v + add : v - add;
      }
      return v;
    }
    var out = expr();
    if (bad || !isFinite(out) || isNaN(out)) { return NaN; }
    var f = Math.pow(10, (dec === undefined || dec === null) ? 2 : dec);
    return Math.round(out * f) / f;
  };

  /* an amount field may hold a plain number or a typed expression */
  K.amountOf = function (v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) { return 0; }
    var d = K.curDec(K.formCur());
    if (/^[\-\d.,\u0660-\u0669\u06F0-\u06F9\u066B\u066C\s]+$/.test(s)) { return K.parseNum(s, d); }
    var c = K.calc(s, d);
    return isFinite(c) ? c : 0;
  };

  /* ---------- amount keypad (calculator) ---------- */
  K.padSync = function () {
    var el = document.getElementById('f-amount');
    var res = document.getElementById('pad-res');
    var mem = document.getElementById('pad-mem');
    if (mem) {
      if (S.padMem) { mem.classList.add('on'); } else { mem.classList.remove('on'); }
    }
    if (!el || !res) { return; }
    var v = String(el.value || '');
    if (!/[+\-*\u00D7\u00F7\u2212%]/.test(v)) { res.innerHTML = ''; return; }
    var c = K.calc(v, K.curDec(K.formCur()));
    res.innerHTML = isFinite(c) ? ('= <b>' + K.num(c, K.formCur()) + '</b>') : ('<b>' + K.esc(K.t('divByZero')) + '</b>');
  };

  K.focusAmount = function () {
    var el = document.getElementById('f-amount');
    if (!el) { return; }
    try {
      el.focus();
      var n = String(el.value || '').length;
      if (el.setSelectionRange) { el.setSelectionRange(0, n); }
      else if (el.select) { el.select(); }
    } catch (e) { }
    K.padSync();
  };

  K.padKey = function (k) {
    var el = document.getElementById('f-amount');
    if (!el) { return; }
    var v = String(el.value || '');
    var ops = '+\u00D7\u00F7\u2212/*\u2215';
    var endsOp = /[+\u00D7\u00F7\u2212/*%]$/;
    if (k === 'ac') { v = '0'; }
    else if (k === 'bs') { v = v.length > 1 ? v.slice(0, -1) : ''; if (!v) { v = '0'; } }
    else if (k === '=') {
      var out = K.calc(v, K.curDec(K.formCur()));
      if (!isFinite(out)) { K.toast(K.t('divByZero'), true); return; }
      v = String(out);
    }
    else if (k === 'm+') { S.padMem = Math.round(((Number(S.padMem) || 0) + K.amountOf(v)) * 1000) / 1000; }
    else if (k === 'm-') { S.padMem = Math.round(((Number(S.padMem) || 0) - K.amountOf(v)) * 1000) / 1000; }
    else if (k === 'mr') { v = String(Number(S.padMem) || 0); }
    else if (k === '.') {
      var last = v.split(/[+\u00D7\u00F7\u2212/*%]/).pop();
      if (last.indexOf('.') < 0) { v = endsOp.test(v) || v === '' ? v + '0.' : v + '.'; }
    }
    else if (ops.indexOf(k) >= 0) {
      v = endsOp.test(v) ? v.slice(0, -1) + k : v + k;
    }
    else if (k === '%') { if (!endsOp.test(v)) { v = v + '%'; } }
    else if (/^[0-9]$/.test(k)) { v = (v === '0') ? k : v + k; }
    el.value = v;
    K.padSync();
    try {
      var n = String(v).length;
      if (el.setSelectionRange) { el.setSelectionRange(n, n); }
    } catch (e) { }
  };

  K.ccyList = function (kind) {
    var allow = K.curList(kind || 'debts');
    var used = {};
    var def = S.data.settings.cur || 'EGP';
    if (allow.indexOf(def) >= 0) { used[def] = 1; }
    /* an archived account (or a closed/archived movement) must not keep a chip on screen */
    S.data.parties.forEach(function (p) {
      if (p.archived) { return; }
      var c = p.cur || 'EGP';
      if (allow.indexOf(c) >= 0) { used[c] = 1; }
    });
    S.data.cash.forEach(function (c) {
      if (c.archived || c.closingId) { return; }
      var x = c.cur || 'EGP';
      if (allow.indexOf(x) >= 0) { used[x] = 1; }
    });
    var out = allow.filter(function (c) { return used[c]; });
    if (!out.length) { out = [allow.indexOf(def) >= 0 ? def : allow[0]]; }
    return out;
  };
  K.lastDate = function (p) {
    var last = p.created || '';
    K.entriesLive(p.id).forEach(function (e) { if ((e.date || '') > last) { last = e.date || ''; } });
    return last;
  };
  K.ccyActive = function (kind) {
    var list = K.ccyList(kind || 'debts');
    if (list.indexOf(S.ccy) < 0) { S.ccy = list.indexOf(S.data.settings.cur) >= 0 ? S.data.settings.cur : list[0]; }
    return S.ccy;
  };

  K.uid = function () { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };

  /* ---------- data ---------- */
  K.blank = function () {
    return { v: 3, settings: { lang: 'ar', cur: 'EGP', store: '' }, parties: [], entries: [], cash: [], closings: [] };
  };
  K.normalize = function (d) {
    if (!d || typeof d !== 'object') { return K.blank(); }
    d.parties = Array.isArray(d.parties) ? d.parties : [];
    d.entries = Array.isArray(d.entries) ? d.entries : [];
    d.cash = Array.isArray(d.cash) ? d.cash : [];
    d.closings = Array.isArray(d.closings) ? d.closings : [];
    d.settings = d.settings || { lang: 'ar', cur: 'EGP', store: '' };
    if (!d.settings.cur) { d.settings.cur = 'EGP'; }
    if (!d.settings.lang) { d.settings.lang = 'ar'; }
    if (d.settings.store == null) { d.settings.store = ''; }
    d.v = d.v || 2;
    return d;
  };
  K.load = function () {
    var raw = '';
    try { raw = K.N ? K.N.loadData() : ''; } catch (e) { raw = ''; }
    if (raw && raw.length > 1) {
      try { return K.normalize(JSON.parse(raw)); } catch (e2) { }
    }
    return K.blank();
  };
  /* 2.15: the user sees a plain sentence; the technical code goes to the console */
  K.logErr = function (kind, code) {
    try { if (window.console && console.warn) { console.warn('[hesabat] ' + kind + ': ' + code); } } catch (e) {}
  };
  K.persist = function () {
    if (!K.N) { return 'ok'; }
    var res = 'ok';
    try {
      res = K.N.saveData(JSON.stringify(S.data));
    } catch (e) {
      K.logErr('save', e && e.message);
      K.toast(K.t('saveFailed'), true);
      return 'err';
    }
    if (res && res !== 'ok') {
      K.logErr('save', res);
      K.toast(K.t('saveFailed'), true);
      return 'err';
    }
    return 'ok';
  };

  K.storeName = function () { return (S.data.settings.store || '').trim() || K.t('storeDefault'); };
  K.party = function (id) {
    for (var i = 0; i < S.data.parties.length; i++) { if (S.data.parties[i].id === id) { return S.data.parties[i]; } }
    return null;
  };
  K.entry = function (id) {
    for (var i = 0; i < S.data.entries.length; i++) { if (S.data.entries[i].id === id) { return S.data.entries[i]; } }
    return null;
  };
  K.cashItem = function (id) {
    for (var i = 0; i < S.data.cash.length; i++) { if (S.data.cash[i].id === id) { return S.data.cash[i]; } }
    return null;
  };
  K.entriesOf = function (pid) {
    return S.data.entries.filter(function (e) { return e.pid === pid; });
  };
  /* the movements that still count: an archived movement is out of every balance,
     every total, every report - exactly like an archived account */
  K.entriesLive = function (pid) {
    return S.data.entries.filter(function (e) { return e.pid === pid && !K.isArchived(e); });
  };
  K.partyBalance = function (p, inRange) {
    var b = 0;
    K.entriesLive(p.id).forEach(function (e) {
      if (inRange && !K.monthMatches(e.date)) { return; }
      b += (e.type === 'payment' ? -1 : 1) * (Number(e.amount) || 0);
    });
    return Math.round(b * 1000) / 1000;
  };
  /* one colour rule for every balance and every movement amount: what grows the balance
     (وارد) is green, what shrinks it (صادر) is red, on main and sub accounts alike. The
     labels say the direction too (2.11), so a row and its card can never disagree. */
  K.balCls = function (v) {
    return v > 0.004 ? 'green' : (v < -0.004 ? 'red' : 'muted');
  };
  K.kindTotals = function (kind, inRange) {
    var out = {};
    S.data.parties.forEach(function (p) {
      if (p.kind !== kind || p.archived) { return; }
      var c = p.cur || 'EGP';
      out[c] = (out[c] || 0) + K.partyBalance(p, inRange);
    });
    return out;
  };
  /* one list's own balances: what it is owed and what it owes, per currency */
  K.kindSplit = function (kind, inRange) {
    var out = {};
    S.data.parties.forEach(function (p) {
      if (p.kind !== kind || p.archived) { return; }
      var c = p.cur || 'EGP';
      if (!out[c]) { out[c] = { pos: 0, neg: 0 }; }
      var b = K.partyBalance(p, inRange);
      if (b > 0.004) { out[c].pos += b; } else if (b < -0.004) { out[c].neg += -b; }
    });
    return out;
  };
  K.cashTotals = function (includeArchived) {
    var out = {};
    S.data.cash.forEach(function (c) {
      if (!includeArchived && (c.archived || c.closingId)) { return; }
      var cur = c.cur || 'EGP';
      if (!out[cur]) { out[cur] = { in: 0, out: 0 }; }
      if (c.type === 'expense') { out[cur].out += Number(c.amount) || 0; }
      else { out[cur].in += Number(c.amount) || 0; }
    });
    return out;
  };

  /* ---------- ui helpers ---------- */
  K.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  K.toast = function (msg, isErr) {
    var root = document.getElementById('toast-root');
    if (!root) { return; }
    /* one toast at a time: a second save replaces the first instead of stacking on it */
    root.innerHTML = '';
    var el = document.createElement('div');
    el.className = 'toast' + (isErr ? ' err' : '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, 2400);
  };
  /* a sheet is a modal, so it gets its own history entry: the browser (or the PWA) back
     button closes the sheet instead of leaving the app. sheetHist says that entry is still
     on the stack; sheetPopTimer is the step that drops it again. */
  var sheetHist = false, sheetPopTimer = null, skipPop = false;

  K.sheet = function (html, onMount) {
    var root = document.getElementById('sheet-root');
    var wasOpen = root.innerHTML !== '';
    var hasFoot = html.indexOf('sheetfoot') >= 0;
    root.innerHTML = '<div class="sheet-wrap" data-act="sheet-bg"><div class="sheet' + (hasFoot ? ' hasfoot' : '') + '">' +
      '<div class="grab"></div>' + html + '</div></div>';
    if (onMount) { onMount(root); }
    /* only the first sheet of a stack adds an entry: a confirmation on top of a form is
       closed by that same back press */
    if (!wasOpen) {
      if (sheetPopTimer) { clearTimeout(sheetPopTimer); sheetPopTimer = null; }
      if (window.history && window.history.pushState) {
        try { window.history.pushState(K.histState(), ''); sheetHist = true; } catch (e) { }
      }
    }
  };
  /* fromHistory: the browser already popped the sheet's entry, so history stays untouched */
  K.closeSheet = function (fromHistory) {
    var root = document.getElementById('sheet-root');
    var was = !!root && root.innerHTML !== '';
    if (root) { root.innerHTML = ''; }
    if (sheetPopTimer) { clearTimeout(sheetPopTimer); sheetPopTimer = null; }
    if (fromHistory) { sheetHist = false; return; }
    if (!was || !sheetHist) { return; }
    /* drop the sheet's own entry one task later: a screen change right after the close
       cancels this and replaces that entry instead, so the history keeps no copy */
    sheetPopTimer = setTimeout(function () {
      sheetPopTimer = null;
      if (!sheetHist) { return; }
      sheetHist = false;
      skipPop = true;
      try { window.history.back(); } catch (e) { skipPop = false; }
    }, 0);
  };

  /* one history entry per screen, so the browser (or the PWA) back button steps back
     inside the app instead of closing it */
  K.histState = function () {
    return {
      v: S.view, tab: S.tab, partyId: S.partyId, entryId: S.entryId,
      archKind: S.archKind, closingId: S.closingId
    };
  };
  K.pushHistory = function () {
    if (!window.history || !window.history.pushState) { return; }
    if (sheetPopTimer) { clearTimeout(sheetPopTimer); sheetPopTimer = null; }
    try {
      /* a sheet entry is a copy of the screen under it: the new screen takes its place,
         so a screen the user already left never stays in the history */
      if (sheetHist) {
        sheetHist = false;
        window.history.replaceState(K.histState(), '');
        return;
      }
      window.history.pushState(K.histState(), '');
      S.histDepth = (S.histDepth || 0) + 1;
    } catch (e) { }
  };
  /* the back chevron inside the app: a real history step when there is one, so the browser
     history never fills up with screens the user already left */
  K.goBack = function (fallback) {
    if (sheetPopTimer) { clearTimeout(sheetPopTimer); sheetPopTimer = null; }
    if ((S.histDepth || 0) > 0 && window.history && window.history.back) {
      window.history.back();
      return;
    }
    var st = {
      v: fallback || 'debts', tab: S.tab, partyId: S.partyId, entryId: S.entryId,
      archKind: S.archKind, closingId: S.closingId
    };
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState(st, ''); } catch (e) { }
    }
    K.applyHist(st);
  };
  K.applyHist = function (st) {
    S.view = st.v;
    S.tab = st.tab || S.tab;
    S.partyId = st.partyId;
    S.entryId = st.entryId;
    S.archKind = st.archKind || 'debts';
    S.closingId = st.closingId;
    S.select = false; S.picked = {};
    K.closeSheet(true);
    window.scrollTo(0, 0);
    K.render();
  };

  /* leaving the entry screen for its party screen: the closed sheet's entry and the entry
     screen's own entry are both ours, so one step over both lands on the party screen and
     leaves no copy of the entry screen behind for the back arrow to land on */
  K.backToParty = function (pid) {
    var stepped = false;
    if (sheetHist && (S.histDepth || 0) >= 1 && window.history && window.history.go) {
      if (sheetPopTimer) { clearTimeout(sheetPopTimer); sheetPopTimer = null; }
      sheetHist = false;
      try { window.history.go(-2); stepped = true; } catch (e) { stepped = false; }
    }
    if (!stepped) { K.closeSheet(); K.go('party', { partyId: pid }); return; }
    K.closeSheet(true);
    S.view = 'party'; S.partyId = pid; S.entryId = null;
    S.select = false; S.picked = {};
    window.scrollTo(0, 0);
    K.render();
  };

  K.go = function (view, opts) {
    opts = opts || {};
    S.view = view;
    if (opts.tab) { S.tab = opts.tab; }
    if (opts.partyId !== undefined) { S.partyId = opts.partyId; }
    if (opts.entryId !== undefined) { S.entryId = opts.entryId; }
    if (opts.resetSearch) { S.q = ''; }
    window.scrollTo(0, 0);
    K.render();
    if (!opts.noPush) { K.pushHistory(); }
  };

  var NAV = [
    { id: 'debts', ic: 'book', k: 'debtsBook' },
    { id: 'cash', ic: 'wallet', k: 'cashBook' },
    { id: 'settings', ic: 'gear', k: 'settings' }
  ];

  K.render = function () {
    var app = document.getElementById('app');
    if (!app) { return; }
    document.documentElement.lang = S.lang;
    document.documentElement.dir = (S.lang === 'ar') ? 'rtl' : 'ltr';
    if (S.locked) { app.innerHTML = K.viewLock(); return; }

    var fn = K.views[S.view] || K.views.debts;
    var v = fn();
    var nav = '';
    if (v.nav !== false) {
      nav = '<nav class="nav">' + NAV.map(function (n) {
        return '<button class="' + (n.id === v.nav ? 'on' : '') + '" data-act="nav" data-view="' + n.id + '">' +
          '<span class="ic">' + K.ic(n.ic, 23) + '</span><span>' + K.t(n.k) + '</span></button>';
      }).join('') + '</nav>';
    }
    var top = '<div class="topbar">' + (v.top || ((v.left || '') + (v.titleHtml || '') + (v.right || ''))) + '</div>';
    var bar = v.actionbar || '';
    var fab = v.fab ? '<button class="fab' + (v.nav === false ? ' nonav' : '') + (bar ? ' withbar' : '') +
      '" data-act="' + v.fab.act + '"' +
      (v.fab.attrs || '') + '>' + K.ic(v.fab.icon || 'plus', 18) + '<span>' + K.esc(v.fab.label || '') + '</span></button>' : '';
    app.innerHTML = top + (v.tabs || '') +
      '<div class="content' + (v.nav === false ? ' nonav' : '') + (bar ? ' withbar' : '') + '">' + v.body + '</div>' +
      bar + nav + fab;
    /* 2.12: the search row sticks right under the top bar, whatever its height */
    var tb = app.querySelector('.topbar');
    if (tb) { document.documentElement.style.setProperty('--topbar-h', tb.offsetHeight + 'px'); }
    if (v.after) { v.after(); }
  };

  /* ---------- lock ---------- */
  K.viewLock = function () {
    var n = S.pinBuf.length;
    var want = Number(S.data && S.data.settings && S.data.settings.pinLen) || 0;
    var total = Math.max(want || 4, n), dots = '';
    for (var i = 0; i < total; i++) { dots += '<i class="' + (i < n ? 'on' : '') + '"></i>'; }
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    return '<div class="lock">' +
      '<div class="logo">' + K.ic('lock', 32) + '</div>' +
      '<h1>' + K.t('lockedTitle') + '</h1><p>' + K.t('lockedHint') + '</p>' +
      '<div class="dots">' + dots + '</div>' +
      '<div class="lockpad">' + keys.map(function (k) {
        if (k === '') { return '<button type="button" class="blank" disabled aria-hidden="true"></button>'; }
        return '<button type="button" data-act="pin-key" data-k="' + k + '">' + k + '</button>';
      }).join('') + '</div>' +
      '<div class="err">' + K.esc(S.pinError || '') + '</div></div>';
  };

  /* a wrong code always clears the dots and says so, at whatever length the PIN is */
  K.pinFail = function () {
    if (K.pinTick) { clearTimeout(K.pinTick); K.pinTick = null; }
    S.pinBuf = '';
    S.pinError = K.t('pinWrong');
    K.render();
  };
  K.pinKey = function (k) {
    if (K.pinTick) { clearTimeout(K.pinTick); K.pinTick = null; }
    if (k === '⌫') {
      S.pinBuf = S.pinBuf.slice(0, -1); S.pinError = ''; K.render(); return;
    }
    if (S.pinBuf.length >= 8) { K.pinFail(); return; }
    S.pinBuf += k; S.pinError = '';
    if (S.pinMode === 'unlock') {
      var want = Number(S.data.settings.pinLen) || 0;
      var full = want ? S.pinBuf.length >= want : S.pinBuf.length >= 4;
      if (K.N && full && K.N.verifyPin(S.pinBuf) === '1') {
        if (!want) { S.data.settings.pinLen = S.pinBuf.length; K.persist(); }
        S.locked = false; S.pinBuf = ''; K.render(); return;
      }
      if (want && S.pinBuf.length >= want) { K.pinFail(); return; }
      if (S.pinBuf.length >= 8) { K.pinFail(); return; }
      /* PINs set before 2.7 do not know their own length: a short pause means "done typing" */
      if (!want && S.pinBuf.length >= 4) {
        K.pinTick = setTimeout(function () {
          K.pinTick = null;
          if (S.pinMode === 'unlock' && S.pinBuf.length >= 4 && K.N && K.N.verifyPin(S.pinBuf) !== '1') {
            K.pinFail();
          }
        }, 1400);
      }
    }
    K.render();
  };

  /* ---------- boot ---------- */
  K.boot = function () {
    S.data = K.load();
    S.lang = S.data.settings.lang || 'ar';
    S.locked = K.N ? (K.N.hasPin() === '1') : false;
    S.ccy = S.data.settings.cur || 'EGP';
    var test = window.__HESABAT_TEST;
    if (test) {
      if (test.data) { S.data = K.normalize(test.data); S.lang = S.data.settings.lang || 'ar'; }
      if (test.view) { S.view = test.view; }
      if (test.tab) { S.tab = test.tab; }
      if (test.partyId) { S.partyId = test.partyId; }
      if (test.entryId) { S.entryId = test.entryId; }
      if (test.locked) { S.locked = true; }
      if (test.hide) { S.hide = true; }
      if (test.archive) { S.archive = true; }
    }
    K.render();
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState(K.histState(), ''); } catch (e) { }
    }
  };

  window.onBridge = function (kind, payload) { if (K.onBridge) { K.onBridge(kind, payload); } };
  window.onAppLock = function () {
    var hasPin = K.N ? (K.N.hasPin() === '1') : false;
    if (hasPin && !S.locked) {
      S.locked = true; S.pinBuf = ''; S.pinError = '';
      K.closeSheet(); K.render();
    }
  };
  /* 2.19: one back step, shared by the Android back button and the in-app arrow.
     Order: the discard question, the selection, an open form (ask first), a sheet,
     then the screens. false means "nothing left here" - only then does the app close. */
  K.backStep = function () {
    if (S.report) { K.closeReport(); return true; }
    if (document.getElementById('discard-layer')) { K.closeDiscard(); return true; }
    if (S.select) { S.select = false; S.picked = {}; K.render(); return true; }
    var root = document.getElementById('sheet-root');
    if (root && root.innerHTML !== '') {
      if (K.sheetIsEdit()) { K.confirmDiscard(); } else { K.closeSheet(); }
      return true;
    }
    if (S.view === 'party' || S.view === 'entry') { K.go('debts'); return true; }
    if (S.view === 'closing') { K.go('archive'); return true; }
    if (S.view === 'archive') { K.go(S.archKind === 'cash' ? 'cash' : 'debts'); return true; }
    if (S.view === 'reports') { K.go('settings'); return true; }
    if (S.view !== 'debts') { K.go('debts'); return true; }
    return false;
  };
  window.onAndroidBack = function () {
    if (S.locked) { return false; }
    return K.backStep();
  };
  /* the sheet holds a form that edits something already saved (data-id) */
  K.sheetIsEdit = function () {
    var root = document.getElementById('sheet-root');
    return !!(root && root.querySelector('form[data-id]'));
  };
  /* the "تلغي التعديل؟" question sits on its own layer, so the form and what was typed in
     it survive a "كمّل التعديل" */
  K.confirmDiscard = function () {
    var root = document.getElementById('sheet-root');
    if (!root || document.getElementById('discard-layer')) { return; }
    var div = document.createElement('div');
    div.id = 'discard-layer';
    div.className = 'sheet-wrap';
    div.setAttribute('data-act', 'discard-bg');
    div.innerHTML = '<div class="sheet"><div class="grab"></div>' +
      '<h2>' + K.t('discardTitle') + '</h2>' +
      '<p class="muted" style="font-size:13px;margin:0 0 12px;line-height:1.6">' + K.t('discardText') + '</p>' +
      '<button class="btn danger" data-act="discard-yes">' + K.t('discardYes') + '</button>' +
      '<button class="btn ghost" data-act="discard-no">' + K.t('discardNo') + '</button></div>';
    root.appendChild(div);
  };
  K.closeDiscard = function () {
    var layer = document.getElementById('discard-layer');
    if (layer && layer.parentNode) { layer.parentNode.removeChild(layer); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    K.boot();
    /* browser / PWA back: close the open sheet, else walk back a screen */
    window.addEventListener('popstate', function (ev) {
      /* the step K.closeSheet asked for: the screen is already right, do not re-render it */
      if (skipPop) { skipPop = false; return; }
      if (S.locked) { return; }
      var root = document.getElementById('sheet-root');
      if (root && root.innerHTML !== '') {
        K.closeSheet(true);
        return;
      }
      S.histDepth = Math.max(0, (S.histDepth || 0) - 1);
      var st = ev.state;
      if (!st || !st.v) {
        if (S.view !== 'debts') { K.applyHist({ v: 'debts', tab: S.tab }); }
        return;
      }
      K.applyHist(st);
    });
    /* the amount field stays readonly (no system keyboard), but a hardware keyboard types into it */
    document.addEventListener('keydown', function (ev) {
      if (S.locked || ev.ctrlKey || ev.metaKey || ev.altKey) { return; }
      var amt = document.getElementById('f-amount');
      if (!amt) { return; }
      var t = ev.target;
      if (t && t !== amt && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) { return; }
      var k = ev.key;
      if (/^[0-9]$/.test(k)) { K.padKey(k); }
      else if (k === '.' || k === ',') { K.padKey('.'); }
      else if (k === '+' || k === '*' || k === '/' || k === '-' || k === '%') {
        K.padKey(k === '-' ? '\u2212' : (k === '*' ? '\u00D7' : (k === '/' ? '\u00F7' : k)));
      }
      else if (k === 'Backspace') { K.padKey('bs'); }
      else if (k === 'Escape') { K.padKey('ac'); }
      else if (k === 'Enter') { K.padKey('='); }
      else { return; }
      ev.preventDefault();
    });
    document.addEventListener('click', function (ev) {
      var el = ev.target;
      while (el && el !== document.body && !(el.getAttribute && el.getAttribute('data-act'))) { el = el.parentNode; }
      if (!el || el === document.body) { return; }
      var act = el.getAttribute('data-act');
      if (el.tagName === 'FORM') { return; }
      if (act === 'sheet-bg' && ev.target !== el) { return; }
      if (K.actions[act]) { K.actions[act](el, ev); }
    });
    document.addEventListener('input', function (ev) {
      var act = ev.target && ev.target.getAttribute ? ev.target.getAttribute('data-act') : null;
      if (act === 'search') {
        S.q = ev.target.value;
        K.xbtn(ev.target.value);
        var list = document.getElementById('list-body');
        if (list && K.listBody) { list.innerHTML = K.listBody(); }
      } else if (act === 'search-cash') {
        S.cq = ev.target.value;
        K.xbtn(ev.target.value);
        var cl = document.getElementById('cash-body');
        if (cl && K.cashRows) { cl.innerHTML = K.cashRows(); }
      } else if (act === 'search-party') {
        /* 2.19: the note search inside an account replaces the rows only, so the field keeps
           the focus and the keyboard stays up */
        S.pq = ev.target.value;
        K.xbtn(ev.target.value);
        var pb = document.getElementById('party-body');
        if (pb && K.partyRows) { pb.innerHTML = K.partyRows(K.party(S.partyId)).html; }
        var h2 = document.querySelector('.sec h2');
        if (h2 && K.partyRows) {
          var r = K.partyRows(K.party(S.partyId));
          h2.innerHTML = K.t('operations') + ' <span>(' +
            (S.pq ? r.shown + ' / ' + r.total : r.total) + ')</span>';
        }
      }
    });
    /* 2.12: the clear button only shows while there is text, and tapping it keeps the
       keyboard up (no blur on mousedown) */
    K.xbtn = function (val) {
      var b = document.querySelector('.searchbox .xbtn');
      if (!b) { return; }
      if (val) { b.classList.remove('hide'); } else { b.classList.add('hide'); }
    };
    document.addEventListener('mousedown', function (ev) {
      var t = ev.target;
      while (t && t !== document.body) {
        if (t.classList && t.classList.contains('xbtn')) { ev.preventDefault(); return; }
        t = t.parentNode;
      }
    });
    /* 2.12: while the keyboard is open the bottom bar and the add button stay behind it */
    function kbd(on) {
      if (document.body) { document.body.classList.toggle('kbd', !!on); }
    }
    document.addEventListener('focusin', function (ev) {
      var a = ev.target && ev.target.getAttribute ? ev.target.getAttribute('data-act') : '';
      if (a === 'search' || a === 'search-cash') { kbd(true); }
    });
    document.addEventListener('focusout', function (ev) {
      var a = ev.target && ev.target.getAttribute ? ev.target.getAttribute('data-act') : '';
      if (a === 'search' || a === 'search-cash') { kbd(false); }
    });
    /* 2.13: closing the keyboard also leaves the search box, so the hidden bars come back.
       The typed text stays and the list stays filtered - only the focus goes. */
    var vvBase = (window.visualViewport ? window.visualViewport.height : window.innerHeight);
    function vvH() { return window.visualViewport ? window.visualViewport.height : window.innerHeight; }
    function onVvResize() {
      var h = vvH();
      if (h > vvBase) { vvBase = h; return; }
      if (h < vvBase - 40) { return; }          /* the keyboard is still up */
      var a = document.activeElement;
      var act = a && a.getAttribute ? a.getAttribute('data-act') : '';
      if (act === 'search' || act === 'search-cash') { a.blur(); }
    }
    K.kbdClose = onVvResize;
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', onVvResize); }
    window.addEventListener('resize', onVvResize);
    var tStart = null;
    document.addEventListener('touchstart', function (ev) {
      tStart = (ev.touches.length === 1) ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY } : null;
    }, { passive: true });
    document.addEventListener('touchend', function (ev) {
      if (!tStart) { return; }
      var t = ev.changedTouches[0];
      var dx = t.clientX - tStart.x, dy = t.clientY - tStart.y;
      tStart = null;
      if (Math.abs(dx) < 60 || Math.abs(dy) > 50) { return; }
      if (S.locked || S.select) { return; }
      if (document.getElementById('sheet-root').innerHTML !== '') { return; }
      /* 2.12: the archive swipes between its two lists exactly like the debts tabs */
      if (S.view === 'archive') {
        S.archKind = (S.archKind === 'cash') ? 'debts' : 'cash';
        K.render();
        return;
      }
      if (S.view !== 'debts') { return; }
      S.tab = (S.tab === 'customer') ? 'supplier' : 'customer';
      S.q = '';
      K.render();
    }, { passive: true });
    /* 2.19: a long press on a movement row (account statement or cash book) starts the
       selection with that row already picked; the click that follows the press is swallowed */
    var lpTimer = null, lpFired = false;
    function lpStop() { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } }
    document.addEventListener('pointerdown', function (ev) {
      if (S.locked || S.select) { return; }
      var row = ev.target && ev.target.closest ? ev.target.closest('.op[data-id]') : null;
      if (!row) { return; }
      var root = document.getElementById('sheet-root');
      if (root && root.innerHTML !== '') { return; }
      lpTimer = setTimeout(function () {
        lpTimer = null;
        lpFired = true;
        S.select = true;
        S.picked = {};
        S.picked[row.getAttribute('data-id')] = 1;
        K.render();
        try { if (navigator.vibrate) { navigator.vibrate(12); } } catch (e) { }
      }, 480);
    }, true);
    document.addEventListener('pointerup', lpStop, true);
    document.addEventListener('pointercancel', lpStop, true);
    document.addEventListener('pointermove', function (ev) {
      /* a drag is a scroll, not a press */
      if (lpTimer && (Math.abs(ev.movementX || 0) + Math.abs(ev.movementY || 0)) > 6) { lpStop(); }
    }, true);
    document.addEventListener('click', function (ev) {
      if (!lpFired) { return; }
      lpFired = false;
      ev.stopPropagation();
      ev.preventDefault();
    }, true);
    document.addEventListener('submit', function (ev) {
      var f = ev.target;
      if (f && f.getAttribute('data-act') && K.actions[f.getAttribute('data-act')]) {
        ev.preventDefault();
        K.actions[f.getAttribute('data-act')](f, ev);
      }
    });
  });
})();
