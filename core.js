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
    version: '2.73',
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
      theme: 'المظهر', themeAuto: 'تلقائي', themeLight: 'فاتح', themeDark: 'ليلي',
      pickDate: 'اختيار تاريخ',
      byAccount: 'حسب الحساب', movements: 'الحركات', pdf: 'PDF',
      unit: 'الوحدة', movesShort: 'حركة', movesAllUnits: 'عدد الحركات (كل الوحدات)',
      mixedUnitsNote: 'كل وحدة على حدة — لا تُجمع وحدات مختلفة معًا',
      periodReport: 'تقرير فترة', periodDesc: 'وارد وصادر وصافي وحركة الفترة',
      period: 'الفترة', thisMonth: 'الشهر ده', lastMonth: 'الشهر اللي فات', last3: 'آخر 3 شهور',
      ytd: 'من بداية السنة', custom: 'مخصص', apply: 'تطبيق',
      account: 'الحساب', kindAll: 'الكل', mainOnly: 'رئيسي', subOnly: 'فرعي',
      moveType: 'النوع', typeIn: 'وارد', typeOut: 'صادر',
      totalIn: 'إجمالي وارد', totalOut: 'إجمالي صادر', net: 'الصافي', moves: 'عدد الحركات',
      chartTitle: 'الحركة على الفترة', byDay: 'باليوم', byMonth: 'بالشهر',
      noMovesPeriod: 'لا توجد حركات في هذه الفترة', noMovesPeriodHint: 'وسّع الفترة أو غيّر الحساب أو النوع',
      customers: 'حسابات رئيسية', suppliers: 'حسابات فرعية',
      /* 2.11: one pair of words for the money direction — وارد what came in, صادر what went out */
      mine: 'وارد', onMe: 'صادر',
      cardAvail: 'متاح', cardDue: 'مطلوب',
      badDate: 'التاريخ غير صحيح — اكتبه يوم/شهر/سنة',
      prevTitle: 'معاينة النسخة قبل الاستبدال', prevHint: 'هذه محتويات الملف الذي اخترته. لم يُكتب أي شيء بعد.',
      prevAccounts: 'حسابات', prevEntries: 'حركات', prevCash: 'حركات نقدية', prevBuilt: 'تاريخ النسخة',
      prevApply: 'استبدل البيانات', prevSafety: 'ستُعمل نسخة أمان من بياناتك الحالية قبل الاستبدال.',
      prevEmpty: 'الملف لا يحتوي على حسابات — لن يُقبل.', prevCancel: 'إلغاء',
      txReport: 'تقرير المعاملات',
      addCustomer: 'إضافة حساب رئيسي', addSupplier: 'إضافة حساب فرعي',
      searchCustomers: 'البحث', searchSuppliers: 'البحث',
      operations: 'عمليات', txs: 'المعاملات', customersCount: 'حسابات رئيسية', suppliersCount: 'حسابات فرعية',
      took: 'وارد', gave: 'صادر', income: 'دخل', expense: 'مصروف', available: 'متاح',
      balance: 'الرصيد', note: 'ملاحظة', amount: 'المبلغ', date: 'التاريخ', currency: 'العملة',
      name: 'الاسم', phone: 'الهاتف', storeName: 'اسم السجل', storeDefault: 'نشاطي',
      today: 'اليوم', yesterday: 'أمس', agoDays: 'منذ {n} أيام', agoDay: 'منذ يوم',
      atTime: 'ساعة', noOps: 'لا توجد عمليات بعد', noCustomers: 'لا توجد حسابات رئيسية بعد',
      noSuppliers: 'لا توجد حسابات فرعية بعد', noCash: 'لا توجد معاملات بعد',
      hintAddFirst: 'اضغط إضافة حساب رئيسي للبدء', hintAddFirstSup: 'اضغط إضافة حساب فرعي للبدء',
      hintAddCash: 'اضغط دخل أو مصروف لتسجيل أول حركة',
      noResults: 'لا نتائج', settled: 'مسدد بالكامل', remaining: 'متبقي', diffLbl: 'الفرق',
      newCustomer: 'حساب رئيسي جديد', newSupplier: 'حساب فرعي جديد', editCustomer: 'تعديل بيانات',
      addTitle: 'إضافة',
      trashTitle: 'سلة المهملات',
      trashHint: 'أي عنصر يُحذف ينتقل إلى هنا ويبقى ٣٠ يومًا، ثم يُمسح تلقائيًا.',
      trashAuto: 'المسح التلقائي بعد ٣٠ يوم من الحذف.', trashEmpty: 'السلة فارغة',
      trashDays: 'متبقٍ', trashDay: 'يوم', trashRestore: 'استعادة', trashItems: 'محذوف',
      trashWithOps: 'يعود بمعاملاته', trashFolder: 'مجلد مغلق', trashDone: 'تمت الاستعادة',
      trashBad: 'هذا الحساب مستعاد بالفعل',
      cashPreview: 'معاينة المعاملة', editTx: 'تعديل المعاملة', delTx: 'حذف المعاملة',
      trashPreview: 'معاينة المحذوف', trashLeft: 'متبقٍ في السلة', balanceAfter: 'الرصيد بعد العملية', type: 'النوع',
      newEntry: 'معاملة جديدة', editEntry: 'تعديل المعاملة',
      takeAmount: 'مبلغ وارد', giveAmount: 'مبلغ صادر',
      newIncome: 'دخل جديد', newExpense: 'مصروف جديد',
      save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', close: 'إغلاق',
      importBtn: 'استيراد', importTitle: 'استيراد من PDF', importNewAccount: 'حساب جديد',
      importOnto: 'أو أضف العمليات على حساب موجود', importReading: 'جارٍ قراءة الصورة…',
      importNothing: 'مفيش عمليات واضحة في الصورة', importReview: 'راجع ما تمت قراءته',
      importLow: 'راجع الرقم', importName: 'اسم الحساب', importDone: 'تم الاستيراد',
      importFail: 'تعذّرت قراءة الصورة', importDerived: 'المبلغ محسوب من فرق الرصيد',
      importDerivedBanner: 'المبالغ التي عليها علامة محسوبة من فرق الرصيد — راجعها قبل الحفظ',
      importNamePh: 'اكتب اسم الحساب', importPickDir: 'حدد النوع',
      importNeedDir: 'توجد عمليات لم يُحدَّد نوعها بعد (وارد أم صادر)',
      importPdfBad: 'الملف ليس بالتنسيق المعروف',
      importPdfScan: 'هذا الـPDF صور ممسوحة وليس نصًا، فلا شيء يُقرأ منه — اطلب من كناش تصدير التقرير PDF من شاشة التقرير',
      importWeak: 'القراءة ضعيفة، جرّب صورة أوضح أو اقصص الجزء اللي فيه العمليات',
      importSumOk: 'المجاميع مطابقة',
      importSumBad: 'المجاميع غير مطابقة — راجع الأرقام',
      importChainNote: 'صف رصيده غير متسلسل — راجعه',
      importNameNeed: 'اكتب اسم الحساب أولًا',
      importNeedDate: 'توجد صفوف بلا تاريخ — حدد تاريخها أولًا',
      importRaw: 'نص القراءة',
      confirmDelete: 'تأكيد الحذف', confirmDeleteText: 'سيتم حذف هذا السجل نهائيًا. متابعة؟',
      deletePartyText: 'سيتم حذف الحساب وكل عملياته. متابعة؟',
      saved: 'تم الحفظ', deleted: 'تم الحذف', required: 'اكتب الاسم والمبلغ',
      archive: 'أرشيف المعاملات', archiveOn: 'أرشيف', viewReport: 'رؤية التقرير',
      summaryTitle: 'إجماليات الحسابات', summaryMain: 'إجماليات الحسابات الرئيسية',
      summarySub: 'إجماليات الحسابات الفرعية', searchAccountName: 'ابحث باسم الحساب',
      allMovements: 'كل المعاملات', reloadPage: 'تحديث الصفحة',
      sumFilter: 'فلتر الإجماليات',
      sumOnlyList: 'القائمة فقط',
      sumOnlyListHint: 'تظل البطاقة على الإجمالي الكلي',
      sumCardToo: 'البطاقة والقائمة',
      sumCardTooHint: 'تتغير البطاقة مع الفترة المختارة',
      sumFilterPick: 'على أي شيء يؤثر الفلتر؟',
      loadMore: 'تحميل المزيد',
      timeTitle: 'صيغة الوقت',
      time24: '٢٤ ساعة',
      time12: 'صباحاً / مساءً',
      timeAm: 'ص',
      timePm: 'م',
      reloadPageHint: 'بيجيب آخر نسخة من الموقع ويمسح الكاش القديم',
      statement: 'كشف حساب', reportTitle: 'معاينة التقرير', savePdf: 'حفظ PDF',
      reports: 'التقارير', pdfTx: 'سجل المعاملات PDF', pdfBalances: 'الأرصدة PDF',
      pdfCash: 'دفتر النقدية PDF', pdfStatement: 'كشف حساب PDF',
      excel: 'تصدير Excel', all: 'الكل',
      language: 'اللغة', arabic: 'العربية', english: 'English', defCurrency: 'العملة الافتراضية',
      pinLock: 'قفل التطبيق', pinOn: 'مفعّل', pinOff: 'غير مفعّل',
      setPin: 'تعيين رقم سري', changePin: 'تغيير الرقم السري', removePin: 'إزالة القفل',
      enterPin: 'أدخل الرقم السري', pinWrong: 'الرقم غير صحيح', pinLen: 'الرقم من 4 إلى 8 أرقام',
      pinMismatch: 'الرقمان غير متطابقين', pinSaved: 'تم حفظ الرقم السري', pinRemoved: 'تم إزالة القفل',
      pinNew: 'الرقم الجديد', pinConfirm: 'تأكيد الرقم',
      lockedTitle: 'التطبيق مقفل', lockedHint: 'أدخل الرقم السري للمتابعة',
      bioUnlock: 'افتح بالبصمة', bioFailed: 'لم تنجح البصمة — استخدم الرقم السري',
      bioTitle: 'فتح بالبصمة', bioDesc: 'يُفتح بالبصمة بدل الرقم السري',
      bioOn: 'مفعّل', bioOff: 'متوقف',
      bioNoEnroll: 'لا توجد بصمة مسجلة على الجهاز — سجّل بصمة من إعدادات الهاتف أولًا',
      bioNoSensor: 'هذا الجهاز لا يدعم البصمة أو التعرف على الوجه',
      bioOld: 'إصدار أندرويد أقدم من 9، فالبصمة غير متاحة — الرقم السري يعمل',
      bioError: 'البصمة غير متاحة الآن — الرقم السري يعمل', idleLock: 'القفل التلقائي', idleOff: 'مقفول', minN: '{n} دقيقة',
      shotPage: 'تصوير الصفحة', shotReport: 'تصوير التقرير', shotWorking: 'جارٍ تجهيز الصورة...', shotSaved: 'تم حفظ الصورة', shotFailed: 'تعذّر إنشاء الصورة',
      backup: 'نسخ احتياطي', backupDrive: 'نسخ احتياطي',
      restore: 'استعادة', restorePrev: 'استعادة نسخة سابقة',
      backupHint: 'يفتح اختيار المكان، اختر Google Drive ثم احفظ',
      backupDone: 'تم حفظ النسخة الاحتياطية', backupCancel: 'أُلغيت العملية',
      restoreDone: 'تم استرجاع البيانات', restoreFailed: 'الملف غير صالح أو غير مقروء',
      restorePrevDone: 'تم استرجاع النسخة السابقة', noPrev: 'لا توجد نسخة سابقة',
      restorePrevTitle: 'استرجاع النسخة السابقة',
      restorePrevText: 'النسخة المحفوظة: {d}\nتحتوي على حسابات: {p} · حركات: {e}. ستُستبدل البيانات الحالية بها. هل تريد المتابعة؟',
      restorePrevYes: 'استرجع النسخة',
      restoreDoneN: 'تم استرجاع البيانات — حسابات: {p} · حركات: {e}',
      restoreSame: 'النسخة مطابقة للبيانات الحالية — لم يتغير شيء',
      saveFailed: 'تعذّر حفظ البيانات — جرّب مرة أخرى، وإن استمر فخُذ نسخة احتياطية',
      exportFailed: 'تعذّر تجهيز الملف — جرّب مرة أخرى',
      snapPickTitle: 'اختيار نسخة',
      snapPickHint: 'هذه النسخ المحفوظة، الأحدث في الأعلى. اختر النسخة التي تريد الرجوع إليها.',
      snapRestore: 'استرجع النسخة',
      prevLabel: 'آخر حفظ',
      about: 'حول', aboutText: 'دفتر ديون وصندوق شخصي. البيانات على هاتفك فقط، ويعمل بدون إنترنت.',
      developer: 'المطور', developedBy: 'طُوّر بواسطة عرفات الغول', divByZero: 'لا يمكن القسمة على صفر',
      mobile: 'رقم التواصل', tapToCall: 'اضغط للاتصال',
      version: 'الإصدار', dataLocal: 'البيانات محفوظة على هذا الهاتف',
      hideAmounts: 'إخفاء المبالغ', showAmounts: 'إظهار المبالغ',
      sortBy: 'ترتيب', sortBalance: 'الأرصدة', sortCur: 'وفق العملة', sortName: 'الأسماء', sortDate: 'الأحدث',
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
      discardTitle: 'تلغي التعديل؟', discardText: 'ما كتبته في النموذج سيضيع إن خرجت.',
      discardYes: 'إلغاء التعديل', discardNo: 'متابعة التعديل',
      searchNote: 'بحث في الملاحظة', deleteEntriesText: 'الحركات المحددة ستُحذف نهائيًا، ولن تنتقل إلى الأرشيف.',
      entriesDeleted: 'تم حذف الحركات',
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
      deleteFoldersText: 'سيتم حذف المجلد وكل الحركات داخله نهائيًا. متابعة؟',
      foldersDeleted: 'تم حذف المجلدات',
      closingReport: 'تقرير المعاملات المنتهية',
      thisMonth: 'الشهر الحالي', lastMonth: 'الشهر السابق', pickRange: 'تحديد نطاق تاريخ',
      rangeFrom: 'من تاريخ', rangeTo: 'إلى تاريخ', rangeApply: 'تطبيق النطاق',
      dateFrom: 'من', dateTo: 'إلى',
      selectAll: 'تحديد الكل', unselectAll: 'إلغاء التحديد',
      deleteCashText: 'سيتم حذف الحركات المحددة نهائيًا. متابعة؟', cashDeleted: 'تم حذف الحركات',
      archivedAccounts: 'الحسابات المؤرشفة', noArchivedAccounts: 'لا توجد حسابات مؤرشفة',
      accountsTab: 'حسابات', accountHasTxs: 'الحساب عليه حركات — احذف حركاته أولًا أو أرشفه.',
      mainAccountsReport: 'الحسابات الرئيسية', subAccountsReport: 'الحسابات الفرعية',
      cashByCurrency: 'دفتر النقدية — حسب العملة',
      accountDeleted: 'تم حذف الحساب',
      archiveAccountsDone: 'تمت أرشفة الحسابات', deleteAccountsText: 'سيتم حذف الحسابات المحددة وكل حركاتها نهائيًا. متابعة؟',
      accountsDeleted: 'تم حذف الحسابات', accountsN: 'حساب', entriesN: 'حركة',
      mainAccount: 'حساب رئيسي', subAccount: 'حساب فرعي', accountType: 'نوع الحساب',
      restoreAccount: 'إرجاع الحساب', accountRestored: 'تم إرجاع الحساب',
      requiredAmount: 'اكتب مبلغ أكبر من صفر',
      state: 'الحالة',
      periodLabel: 'الفترة',
      duplicateName: 'يوجد حساب آخر بالاسم نفسه',
      duplicateText: 'يوجد حساب بالاسم نفسه في القائمة. إن أكملت سيكون هناك حسابان بالاسم نفسه. هل تريد المتابعة؟',
      continueAnyway: 'متابعة الحفظ',
      confirmRestoreTitle: 'استرجاع من ملف',
      confirmRestoreText: 'هيتم استبدال كل البيانات الحالية باللي في الملف. الخطوة دي مش بترجع بالزرار — فيه «استرجاع النسخة السابقة» لآخر حفظ. تحب تكمل؟',
      confirmRestoreYes: 'استبدل البيانات',
      cashDeleteTitle: 'حذف الحركة',
      backupFile: 'نسخ احتياطي',
      backupFileHint: 'الملف هيتنزّل في مجلد التنزيلات على جهازك',
      dataBrowser: 'البيانات محفوظة في المتصفح',
      webWarn: 'البيانات محفوظة في ذاكرة المتصفح. مسح بيانات الموقع بيمسح كل حاجة، فنزّل نسخة احتياطية كل فترة.',
      copyRestore: 'إرجاع نسخة سابقة',
      grpStore: 'المتجر',
      grpLook: 'المظهر واللغة',
      grpSec: 'الأمان',
      grpView: 'العرض والتقارير',
      grpData: 'البيانات',
      grpAbout: 'حول',
      storeNameDesc: 'الاسم الذي يظهر في أعلى كل صفحة وفي التقارير',
      defCurrencyDesc: 'العملة التي تبدأ بها الحسابات الجديدة',
      themeDesc: 'فاتح أو غامق أو حسب إعدادات الهاتف',
      langDesc: 'لغة الواجهة والأرقام',
      timeDesc: 'الساعة بنظام 12 أو 24',
      pinDesc: 'رقم سري من 4 أرقام يُفتح به التطبيق',
      idleDesc: 'يُقفل تلقائيًا بعد مدة من عدم الاستخدام',
      removePinDesc: 'يفتح التطبيق دون رقم سري',
      sumFilterDesc: 'تتبع بطاقة الأرصدة نتائج البحث، أو تظل على الكل',
      reportsDesc: 'كشف حساب وملفات PDF وExcel',
      backupLast: 'آخر نسخة محفوظة:',
      backupNever: 'لا توجد نسخة محفوظة بعد',
      restoreDesc: 'استرجاع نسخة من ملف لديك',
      restorePrevDesc: 'العودة إلى آخر نسخة محفوظة قبل الحالية',
      backupFoot: 'تشمل النسخة الاحتياطية جميع الحسابات والحركات والإعدادات',
      versionDesc: 'آخر تحديث مثبَّت على الهاتف',
      dayOne: 'يوم',
      dayTwo: 'يومان',
      dayFew: 'أيام',
      dayMany: 'يومًا',
      minOne: 'دقيقة',
      minTwo: 'دقيقتان',
      minFew: 'دقائق',
      minMany: 'دقيقة',
      noMovement: 'لا توجد حركة',
    },
    en: {
      appName: 'Account Ledger',
      debtsBook: 'Accounts book', cashBook: 'Cash book', settings: 'Settings', more: 'More',
      theme: 'Appearance', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark',
      pickDate: 'Pick a date',
      byAccount: 'By account', movements: 'Movements', pdf: 'PDF',
      unit: 'Unit', movesShort: 'moves', movesAllUnits: 'Movements (all units)',
      mixedUnitsNote: 'Each unit on its own - different units are never added together',
      periodReport: 'Period report', periodDesc: 'In, out, net and activity for a period',
      period: 'Period', thisMonth: 'This month', lastMonth: 'Last month', last3: 'Last 3 months',
      ytd: 'Year to date', custom: 'Custom', apply: 'Apply',
      account: 'Account', kindAll: 'All', mainOnly: 'Main', subOnly: 'Sub',
      moveType: 'Type', typeIn: 'In', typeOut: 'Out',
      totalIn: 'Total in', totalOut: 'Total out', net: 'Net', moves: 'Movements',
      chartTitle: 'Activity over the period', byDay: 'By day', byMonth: 'By month',
      noMovesPeriod: 'No movements in this period', noMovesPeriodHint: 'Widen the period or change the account or type',
      customers: 'Main accounts', suppliers: 'Sub accounts',
      /* 2.11: one pair of words for the money direction — in what came in, out what went out */
      mine: 'In', onMe: 'Out',
      cardAvail: 'Available', cardDue: 'Required',
      badDate: 'That date is not valid - write it as dd/mm/yyyy',
      prevTitle: 'Preview before replacing', prevHint: 'This is what the file you picked holds. Nothing is written yet.',
      prevAccounts: 'accounts', prevEntries: 'movements', prevCash: 'cash movements', prevBuilt: 'Backup date',
      prevApply: 'Replace the data', prevSafety: 'A safety copy of your current data is saved before replacing.',
      prevEmpty: 'That file holds no accounts - it will not be used.', prevCancel: 'Cancel',
      txReport: 'Transactions report',
      addCustomer: 'Add main account', addSupplier: 'Add sub account',
      searchCustomers: 'Search', searchSuppliers: 'Search',
      operations: 'Operations', txs: 'Transactions', customersCount: 'Main accounts', suppliersCount: 'Sub accounts',
      took: 'In', gave: 'Out', income: 'Income', expense: 'Expense', available: 'Available',
      balance: 'Balance', note: 'Note', amount: 'Amount', date: 'Date', currency: 'Currency',
      name: 'Name', phone: 'Phone', storeName: 'Business name', storeDefault: 'My business',
      today: 'Today', yesterday: 'Yesterday', agoDays: '{n} days ago', agoDay: 'Yesterday',
      atTime: 'at', noOps: 'No operations yet', noCustomers: 'No main accounts yet',
      noSuppliers: 'No sub accounts yet', noCash: 'No transactions yet',
      hintAddFirst: 'Tap Add main account to start', hintAddFirstSup: 'Tap Add sub account to start',
      hintAddCash: 'Tap Income or Expense to record the first entry',
      noResults: 'No matches', settled: 'Fully settled', remaining: 'Remaining', diffLbl: 'Difference',
      newCustomer: 'New main account', newSupplier: 'New sub account', editCustomer: 'Edit details',
      addTitle: 'Add',
      trashTitle: 'Trash',
      trashHint: 'Anything deleted lands here for 30 days, then it goes on its own.',
      trashAuto: 'Automatic delete 30 days after deleting.', trashEmpty: 'The trash is empty',
      trashDays: 'left', trashDay: 'days', trashRestore: 'Restore', trashItems: 'deleted',
      trashWithOps: 'comes back with its movements', trashFolder: 'Closed folder', trashDone: 'Restored',
      trashBad: 'That account is back already',
      cashPreview: 'Transaction preview', editTx: 'Edit transaction', delTx: 'Delete transaction',
      trashPreview: 'Deleted item', trashLeft: 'Left in the trash', balanceAfter: 'Balance after', type: 'Type',
      newEntry: 'New transaction', editEntry: 'Edit transaction',
      takeAmount: 'In amount', giveAmount: 'Out amount',
      newIncome: 'New income', newExpense: 'New expense',
      save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', close: 'Close',
      importBtn: 'Import', importTitle: 'Import from a PDF', importNewAccount: 'New account',
      importOnto: 'Or add the movements to an account you already have', importReading: 'Reading the picture…',
      importNothing: 'No clear movements in that picture', importReview: 'Review what was read',
      importLow: 'check this', importName: 'Account name', importDone: 'Imported',
      importFail: 'Could not read the picture', importDerived: 'amount worked out from the balance',
      importDerivedBanner: 'The marked amounts were worked out from the balance - check them before saving',
      importNamePh: 'Type the account name', importPickDir: 'pick the type',
      importNeedDir: 'Some movements still need their type - money in or money out',
      importPdfBad: 'This file is not the layout I know',
      importPdfScan: 'This PDF is scanned pictures, not text - export it again from Konnash as a PDF report',
      importWeak: 'The reading is weak - try a clearer picture or crop the movements',
      importSumOk: 'The totals match',
      importSumBad: 'The totals do not match - check the numbers',
      importChainNote: 'rows whose balance does not chain - check them',
      importNameNeed: 'Type the account name first',
      importNeedDate: 'Some rows have no date - pick one first',
      importRaw: 'What was read',
      confirmDelete: 'Confirm delete', confirmDeleteText: 'This record will be deleted permanently. Continue?',
      deletePartyText: 'The account and all its operations will be deleted. Continue?',
      saved: 'Saved', deleted: 'Deleted', required: 'Enter a name and an amount',
      archive: 'Transactions archive', archiveOn: 'Archive', viewReport: 'View report',
      summaryTitle: 'Account totals', summaryMain: 'Main accounts totals',
      summarySub: 'Sub accounts totals', searchAccountName: 'Search by account name',
      allMovements: 'All movements', reloadPage: 'Refresh page',
      sumFilter: 'Date filter on the totals page',
      sumOnlyList: 'The list only',
      sumOnlyListHint: 'the card stays on the whole total',
      sumCardToo: 'The card and the list',
      sumCardTooHint: 'the card follows the chosen period',
      sumFilterPick: 'What does the filter change?',
      loadMore: 'Load more',
      timeTitle: 'Clock',
      time24: '24-hour',
      time12: 'AM / PM',
      timeAm: 'AM',
      timePm: 'PM',
      reloadPageHint: 'Fetches the latest web build and drops the old cache',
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
      bioUnlock: 'Unlock with fingerprint', bioFailed: 'Fingerprint did not match - use the PIN',
      bioTitle: 'Fingerprint unlock', bioDesc: 'Fingerprint or face; the PIN always works',
      bioOn: 'On', bioOff: 'Off',
      bioNoEnroll: 'No fingerprint is enrolled on this phone - add one in the phone settings first',
      bioNoSensor: 'This phone has no fingerprint or face sensor',
      bioOld: 'This Android is older than 9, so the fingerprint is not available - the PIN works',
      bioError: 'The fingerprint is not available right now - the PIN works', idleLock: 'Lock after idle', idleOff: 'off', minN: '{n} min',
      shotPage: 'Capture the page', shotReport: 'Capture the report', shotWorking: 'Preparing the image...', shotSaved: 'Image saved', shotFailed: 'Could not make the image',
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
      sortBy: 'Sort', sortBalance: 'Balances', sortCur: 'By currency', sortName: 'Names', sortDate: 'Newest',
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
      dateFrom: 'From', dateTo: 'To',
      selectAll: 'Select all', unselectAll: 'Clear selection',
      deleteCashText: 'The selected movements will be deleted permanently. Continue?', cashDeleted: 'Movements deleted',
      archivedAccounts: 'Archived accounts', noArchivedAccounts: 'No archived accounts',
      accountsTab: 'Accounts', accountHasTxs: 'This account has movements - delete them first or archive it.',
      mainAccountsReport: 'Main accounts', subAccountsReport: 'Sub accounts',
      cashByCurrency: 'Cash book - by currency',
      accountDeleted: 'Account deleted',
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
      copyRestore: 'Restore a previous copy',
      grpStore: 'Business',
      grpLook: 'Appearance & language',
      grpSec: 'Security',
      grpView: 'Display & reports',
      grpData: 'Data',
      grpAbout: 'About',
      storeNameDesc: 'The name shown at the top of every page and in the reports',
      defCurrencyDesc: 'The currency new accounts start with',
      themeDesc: 'Light, dark, or the phone setting',
      langDesc: 'The language of the interface and the numbers',
      timeDesc: 'The clock in 12 or 24 hours',
      pinDesc: 'A 4-digit PIN that opens the app',
      idleDesc: 'Locks itself after a while without use',
      removePinDesc: 'Opens the app without a PIN',
      sumFilterDesc: 'The balances card follows the search, or stays on everything',
      reportsDesc: 'Statements, PDF and Excel files',
      backupLast: 'Last copy saved:',
      backupNever: 'No copy saved yet',
      restoreDesc: 'Restore a copy from a file you have',
      restorePrevDesc: 'Go back to the copy saved before the current one',
      backupFoot: 'A backup carries every account, movement and setting',
      versionDesc: 'The last update installed on the phone',
      dayOne: '1 day',
      dayTwo: '2 days',
      dayFew: 'days',
      dayMany: 'days',
      minOne: '1 minute',
      minTwo: '2 minutes',
      minFew: 'minutes',
      minMany: 'minutes',
      noMovement: 'No movement',
    }
  };

  var S = K.S = {
    data: null, lang: 'ar', view: 'debts', q: '', tab: 'customer', partyId: null,
    locked: false, pinBuf: '', pinMode: 'unlock', pinFirst: '', pinError: '',
    report: null, hide: false, sort: 'balance', archive: false, entryId: null,
    ccy: 'EGP', archKind: 'debts', exporting: false, sq: '',
    month: 'all', cq: '', pq: '', select: false, picked: {}, closingId: null, padMem: 0, histDepth: 0,
    /* 2.62: the account report page keeps its own search and sort, so the book's are untouched */
    reportPid: null, rq: '', rsort: 'new',
    /* 2.65: the two preview pages */
    cashId: null, trashId: null,
    /* 2.69: the one thing back needs - which screen opened the page that is on now. It is a
       single recorded value per page, not a stack, so the same route always ends the same way */
    partyFrom: null, entryFrom: null, entryPid: null, cashFrom: null, settingsFrom: null,
    /* 2.49: how many rows of the statement are drawn so far */
    pqLimit: 50,
    /* 2.49: the statement's own date filter, like the totals page's */
    pmonth: 'all', pfrom: '', pto: '',
    /* 2.47: the totals page has a date filter of its own - it must not move the accounts
       list's filter, and the accounts filter must not move it */
    smonth: 'all', sfrom: '', sto: ''
  };

  K.t = function (k, vars) {
    var d = K.T[S.lang] || K.T.ar;
    var s = (d[k] != null) ? d[k] : (K.T.ar[k] != null ? K.T.ar[k] : k);
    if (vars) {
      Object.keys(vars).forEach(function (key) { s = s.split('{' + key + '}').join(vars[key]); });
    }
    return s;
  };

  /* 2.70: Arabic counts take four shapes - one, two, three to ten, eleven and up. A screen that
     says «متبقٍ 1 يوم» reads like a machine; «متبقٍ يوم / متبقٍ يومان / متبقٍ ٣ أيام / متبقٍ ٣٠ يومًا»
     is how the language says it, and English gets the same helper so no screen needs its own copy. */
  K.countAr = function (n, one, two, few, many) {
    n = Math.abs(Number(n) || 0);
    if (n === 1) { return one; }
    if (n === 2) { return two; }
    if (n >= 3 && n <= 10) { return K.int(n) + ' ' + few; }
    return K.int(n) + ' ' + many;
  };
  K.daysText = function (n) {
    return K.countAr(n, K.t('dayOne'), K.t('dayTwo'), K.t('dayFew'), K.t('dayMany'));
  };
  K.minsText = function (n) {
    return K.countAr(n, K.t('minOne'), K.t('minTwo'), K.t('minFew'), K.t('minMany'));
  };

  /* ---------- icons ---------- */
  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5z"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/><circle cx="17" cy="15" r="1.2"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    bank: '<path d="M3 9.6 12 4l9 5.6"/><path d="M5.4 11v6.6M9.8 11v6.6M14.2 11v6.6M18.6 11v6.6"/><path d="M3 20.4h18"/>',
    shop: '<path d="M3.6 9.4h16.8V20a1 1 0 0 1-1 1H4.6a1 1 0 0 1-1-1z"/><path d="M2.6 9.4 4.7 4.2a1 1 0 0 1 .9-.6h12.8a1 1 0 0 1 .9.6l2.1 5.2"/><path d="M9.2 21v-5.2h5.6V21"/>',
    eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    /* 2.46: the long screenshot button */
    camera: '<path d="M4 8.4h3.1l1.5-2.2h6.8l1.5 2.2H20a1.5 1.5 0 0 1 1.5 1.5v8.1A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9.9A1.5 1.5 0 0 1 4 8.4z"/><circle cx="12" cy="13.6" r="3.3"/>',
    alert: '<path d="M12 3.6 21 19.5H3z"/><path d="M12 9.4v4.4"/><circle cx="12" cy="16.6" r=".9" fill="currentColor"/>',
    import: '<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="8.6" cy="9.4" r="1.6"/><path d="M4 17l4.6-4.2 3.2 2.9 3-2.6L20 17"/><path d="M12 19.5v3M9.6 21l2.4 2 2.4-2"/>',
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
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
    finger: '<path d="M12 4.5a7 7 0 0 0-7 7v2.2M19 11.5a7 7 0 0 0-7-7"/><path d="M8.5 11.5a3.5 3.5 0 0 1 7 0v3.2c0 1.6-.3 3.1-.9 4.4"/><path d="M12 11.5v3.6c0 1.5-.2 2.9-.7 4.2"/><path d="M5.2 17.6c.6-1.1.9-2.4.9-3.7"/>',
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

  /* 2.23: one decimal on screen for every money unit the user reads (1,500.00 -> 1,500.0);
     a currency that really carries three (the dinar) keeps its three */
  /* 2.49: one decimal on screen for every unit, the dinar and gold included. The stored amount
     keeps its full value (K.curDec still says 3 for those two, so nothing is rounded on save). */
  K.dispDec = function (code) {
    return 1;
  };
  K.num = function (n, code) {
    n = Number(n) || 0;
    var d = K.dispDec(code);
    var neg = n < 0;
    var f = Math.pow(10, d);
    n = Math.abs(Math.round(n * f) / f);
    var parts = n.toFixed(d).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var out = parts[0] + '.' + parts[1];
    return neg ? ('\u200E-' + out + '\u200E') : out;
  };
  /* 2.39: a count is a count - 5, never 5.0 */
  K.int = function (n) {
    return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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
  /* 2.70: the day written out in words - «16 ديسمبر 2026» - for the line that says when the
     last backup was taken */
  K.longDate = function (ts) {
    var d = ts ? new Date(ts) : new Date();
    var mons = (S.lang === 'en') ? MONTHS_EN : MONTHS_AR;
    return d.getDate() + ' ' + mons[d.getMonth()] + ' ' + d.getFullYear();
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
  /* 2.23: the hour follows the phone's own 12 / 24 setting. Intl reads that setting on the
     web and in the WebView; the tests pin it with window.__HESABAT_H24 */
  K.hour12 = function () {
    if (typeof window !== 'undefined' && window.__HESABAT_H24) { return false; }
    if (typeof window !== 'undefined' && window.__HESABAT_H12) { return true; }
    try {
      if (window.Intl && Intl.DateTimeFormat) {
        var o = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).resolvedOptions();
        if (o.hour12 === true) { return true; }
        if (o.hour12 === false) { return false; }
      }
    } catch (e) {}
    return false;
  };
  /* 2.38: one clock everywhere. The web build used to borrow the browser's locale here, so the
     same movement read "22:00" in the APK and "5:3 PM" on the web. 2.49: the shape follows the
     settings - 24-hour by default, or 12-hour with a word - and the first run follows the phone. */
  K.timeFmt = function () {
    var v = S.data && S.data.settings ? S.data.settings.timeFmt : '';
    if (v === 'h24' || v === 'h12') { return v; }
    return K.deviceTimeFmt();
  };
  /* the phone's own clock shape, read once: a locale that prints AM/PM uses 12-hour */
  K.deviceTimeFmt = function () {
    var s = '';
    try { s = new Date(2026, 0, 1, 13, 5).toLocaleTimeString(); } catch (e) { s = ''; }
    return /\u0635|\u0645\b|AM|PM|\u202F/.test(s) && /[a-zA-Z\u0635\u0645]/.test(s.replace(/[0-9:\s]/g, '')) ? 'h12' : 'h24';
  };
  K.hhmm = function (ts) {
    var d = ts ? new Date(ts) : new Date();
    var h = d.getHours(), m = d.getMinutes();
    if (K.timeFmt() === 'h12') {
      var pm = h >= 12;
      var h12 = h % 12;
      if (h12 === 0) { h12 = 12; }
      return h12 + ':' + (m < 10 ? '0' + m : m) + ' ' + K.t(pm ? 'timePm' : 'timeAm');
    }
    return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
  };

  /* 2.39: a native date input prints the browser's own format (11/30/2026 on an en-US phone)
     while the app writes 30/11/2026. The report's boxes are ours: they show dd/mm/yyyy, take a
     typed date in any of the three shapes, and still open the phone's picker behind the button. */
  K.parseDMY = function (str) {
    var t = String(str || '').trim();
    if (!t) { return ''; }
    var m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) { return m[1] + '-' + (m[2].length < 2 ? '0' + m[2] : m[2]) + '-' + (m[3].length < 2 ? '0' + m[3] : m[3]); }
    m = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
    if (m) {
      var d = +m[1], mo = +m[2], y = m[3];
      if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) {
        /* a day that does not exist in that month is not a date: 31/02 is refused */
        var chk = new Date(Number(y), mo - 1, d);
        if (chk.getFullYear() !== Number(y) || chk.getMonth() !== mo - 1 || chk.getDate() !== d) { return ''; }
        return y + '-' + (mo < 10 ? '0' + mo : mo) + '-' + (d < 10 ? '0' + d : d);
      }
    }
    return '';
  };
  K.dateBox = function (id, iso, act) {
    /* 2.52: the date is picked, never typed - a tap anywhere on the box closes the keyboard,
       puts the keypad away and opens the phone's own calendar, exactly like the icon does */
    return '<div class="datebox">' +
      '<input id="' + id + '" class="datefield" type="text" inputmode="none" readonly ' +
      'autocomplete="off" data-act="date-pick" data-for="' + id + '" ' +
      'placeholder="dd/mm/yyyy" value="' + K.esc(K.fmtDate(iso)) + '">' +
      '<button type="button" class="calbtn" data-act="' + act + '" data-for="' + id + '" aria-label="' +
      K.esc(K.t('pickDate')) + '">' + K.ic('cal', 18) + '</button>' +
      '<input id="' + id + '-native" class="datenative" type="date" tabindex="-1" aria-hidden="true" value="' +
      K.esc(iso || '') + '"></div>';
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

  /* 2.47: the totals page keeps its own date filter, in the same shape as the accounts one */
  K.sumFiltering = function () { return !!(S.smonth && S.smonth !== 'all'); };
  K.sumRangeLabel = function () {
    if (S.smonth === 'range') {
      var f = S.sfrom ? K.fmtDate(S.sfrom) : '\u2026';
      var t = S.sto ? K.fmtDate(S.sto) : '\u2026';
      return f + ' \u2013 ' + t;
    }
    return K.monthLabel(S.smonth);
  };
  K.sumMatch = function (date) {
    if (S.smonth === 'range') {
      var d = String(date || '');
      if (S.sfrom && d < S.sfrom) { return false; }
      if (S.sto && d > S.sto) { return false; }
      return true;
    }
    if (!S.smonth || S.smonth === 'all') { return true; }
    return String(date || '').slice(0, 7) === S.smonth;
  };
  /* 2.49: the statement page keeps its own date filter, in the same shape as the other two */
  K.partyFiltering = function () { return !!(S.pmonth && S.pmonth !== 'all'); };
  K.partyRangeLabel = function () {
    if (S.pmonth === 'range') {
      var f = S.pfrom ? K.fmtDate(S.pfrom) : '\u2026';
      var t = S.pto ? K.fmtDate(S.pto) : '\u2026';
      return f + ' \u2013 ' + t;
    }
    return K.monthLabel(S.pmonth);
  };
  K.partyMatch = function (date) {
    if (S.pmonth === 'range') {
      var d = String(date || '');
      if (S.pfrom && d < S.pfrom) { return false; }
      if (S.pto && d > S.pto) { return false; }
      return true;
    }
    if (!S.pmonth || S.pmonth === 'all') { return true; }
    return String(date || '').slice(0, 7) === S.pmonth;
  };
  /* 2.47: the settings switch - the card either follows the filter or stays on the whole total.
     'list' is the default the man asked for: the calendar moves the list only. */
  K.sumCardFollows = function () { return (S.data.settings.sumCard === 'card'); };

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

  /* 2.52: an account edit opens on its name, with the keyboard up, and from the top */
  K.focusName = function () {
    var f = document.getElementById('f-name');
    if (f) {
      try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
    }
    var sh = document.querySelector('.sheet');
    if (sh) { sh.scrollTop = 0; }
    var body = document.querySelector('.sheet .formbody');
    if (body) { body.scrollTop = 0; }
    K.syncKeyboard();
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
  /* 2.72: the moment of the last movement, not its day. The old version compared the date strings
     and fell back to the account's creation date, so an account whose movement had been archived
     looked untouched and landed in the middle of accounts that moved yesterday. Now the hour counts,
     a real number is compared, and an account with no live movement is 0 - last in the list. */
  K.dateTs = function (iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) { return 0; }
    var t = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 0, 0, 0, 0).getTime();
    return isNaN(t) ? 0 : t;
  };
  K.lastTs = function (p) {
    var last = 0;
    K.entriesLive(p.id).forEach(function (e) {
      var t = Number(e.ts) || K.dateTs(e.date);
      if (t > last) { last = t; }
    });
    return last;
  };
  /* kept for the callers that only want the day the last movement carries */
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

  /* the order the app lists currencies in, for any grouped report */
  K.curOrder = function (code) {
    for (var i = 0; i < K.CUR.length; i++) { if (K.CUR[i].code === code) { return i; } }
    return 99;
  };

  K.uid = function () { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };

  /* ---------- data ---------- */
  K.blank = function () {
    return { v: 3, settings: { lang: 'ar', cur: 'EGP', store: '', lastBackup: 0 }, parties: [], entries: [], cash: [], closings: [], trash: [] };
  };
  K.normalize = function (d) {
    if (!d || typeof d !== 'object') { return K.blank(); }
    d.parties = Array.isArray(d.parties) ? d.parties : [];
    d.entries = Array.isArray(d.entries) ? d.entries : [];
    d.cash = Array.isArray(d.cash) ? d.cash : [];
    d.closings = Array.isArray(d.closings) ? d.closings : [];
    /* 2.62: the trash rides in the same file, and whatever passed 30 days is dropped on open */
    d.trash = Array.isArray(d.trash) ? d.trash : [];
    d.settings = d.settings || { lang: 'ar', cur: 'EGP', store: '' };
    if (!d.settings.theme) { d.settings.theme = 'auto'; }
    if (!d.settings.cur) { d.settings.cur = 'EGP'; }
    if (!d.settings.lang) { d.settings.lang = 'ar'; }
    if (d.settings.store == null) { d.settings.store = ''; }
    /* 2.49: every movement carries the currency of its own account. An old backup (or a file
       edited by hand) has movements with no currency at all, and those used to be summed with
       the default currency, mixing units in every report. */
    var byId = {};
    d.parties.forEach(function (p) { if (p && p.id) { byId[p.id] = p; } });
    d.entries.forEach(function (e) {
      if (!e) { return; }
      if (!e.cur) {
        var p = byId[e.pid];
        e.cur = (p && p.cur) || d.settings.cur || 'EGP';
      }
    });
    d.cash.forEach(function (c) { if (c && !c.cur) { c.cur = d.settings.cur || 'EGP'; } });
    d.v = d.v || 2;
    return d;
  };
  K.load = function () {
    var raw = '';
    try { raw = K.N ? K.N.loadData() : ''; } catch (e) { raw = ''; }
    if (raw && raw.length > 1) {
      try {
        var d = K.normalize(JSON.parse(raw));
        if (K.trashPurge) { K.trashPurge(d); }
        return d;
      } catch (e2) { }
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
  /* 2.49: a movement's currency is its own, then its account's, then the default. Reports used
     to fall back to the default currency and mix units when a movement had none. */
  K.entryCur = function (e) {
    if (!e) { return S.data.settings.cur || 'EGP'; }
    if (e.cur) { return e.cur; }
    var p = K.party(e.pid);
    if (p && p.cur) { return p.cur; }
    return S.data.settings.cur || 'EGP';
  };
  K.entriesLive = function (pid) {
    return S.data.entries.filter(function (e) { return e.pid === pid && !K.isArchived(e); });
  };
  K.partyBalance = function (p, inRange, match) {
    var b = 0;
    K.entriesLive(p.id).forEach(function (e) {
      if (inRange && !(match || K.monthMatches)(e.date)) { return; }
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
  K.kindSplit = function (kind, inRange, list, match) {
    var out = {};
    (list || S.data.parties).forEach(function (p) {
      if (p.kind !== kind || p.archived) { return; }
      var c = p.cur || 'EGP';
      if (!out[c]) { out[c] = { pos: 0, neg: 0 }; }
      var b = K.partyBalance(p, inRange, match);
      if (b > 0.004) { out[c].pos += b; } else if (b < -0.004) { out[c].neg += -b; }
    });
    return out;
  };
  /* 2.29: every movement of the accounts in the list - what came in and what went out, per
     currency, not the net balance of each account */
  K.flowSplit = function (kind, inRange, list, match) {
    var out = {};
    (list || S.data.parties).forEach(function (p) {
      if (p.kind !== kind || p.archived) { return; }
      var c = p.cur || 'EGP';
      if (!out[c]) { out[c] = { in: 0, out: 0 }; }
      K.entriesLive(p.id).forEach(function (e) {
        if (inRange && !(match || K.monthMatches)(e.date)) { return; }
        var amt = Number(e.amount) || 0;
        if (e.type === 'payment') { out[c].out += amt; } else { out[c].in += amt; }
      });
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

  /* 2.53: the phone's keyboard. The manifest asks for adjustResize, but a real WebView does not
     always hand the page a resize - on the user's phone the layout stayed put, the keypad stayed
     on screen under the keyboard and the buttons of the edit form were left behind the keys.
     So the keyboard is now detected from the field being typed in, not from the viewport:
     focusin on any text input or textarea means the keyboard is up (the amount box and the date
     box are readonly and open the app's own keypad and calendar, so they are the exception),
     and focusout - or a move to one of those two - means it is down. The viewport signals
     (visualViewport, window resize) and the height the Android side pushes with window.onKb
     only say HOW TALL the keyboard is; they are not what turns the rule on. */
  var kbTyping = false, kbNative = 0, kbBase = Math.round(window.innerHeight || 0), kbLast = 0;

  K.isTypingField = function (t) {
    if (!t || !t.tagName) { return false; }
    var tag = t.tagName.toUpperCase();
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') { return false; }
    if (t.readOnly || t.disabled) { return false; }
    if (tag === 'INPUT') {
      var type = String(t.type || 'text').toLowerCase();
      if (['text', 'search', 'tel', 'number', 'email', 'password', 'url'].indexOf(type) < 0) { return false; }
    }
    if (t.getAttribute && t.getAttribute('inputmode') === 'none') { return false; }
    var id = t.id || '';
    if (id === 'f-amount' || id === 'f-date' || /-native$/.test(id)) { return false; }
    return true;
  };

  /* 2.54: compensate once. Two things can happen when the keyboard opens: the WebView resizes
     the layout (adjustResize) and the page simply gets shorter - then the page needs no padding
     and no height of its own, 100vh is already the space above the keys; or the keyboard floats
     over the page and only the visual viewport shrinks - then the sheet is lifted by the height
     of the keys. Doing both is what collapsed the form body to nothing on the phone. */
  K.kbMetrics = function () {
    var inner = Math.round(window.innerHeight || 0);
    var vv = window.visualViewport;
    var vis = vv ? Math.round(vv.height + (vv.offsetTop || 0)) : inner;
    var resized = inner < kbBase - 40;
    var floating = 0;
    if (!resized) {
      floating = Math.max(0, kbBase - Math.min(inner, vis));
      if (kbNative > 0) { floating = Math.max(floating, kbNative); }
    }
    return { inner: inner, vis: vis, resized: resized, kb: kbTyping ? floating : 0 };
  };

  K.kbHeight = function () { return K.kbMetrics().kb; };

  K.setKeyboard = function (open) {
    var next = !!open;
    if (next === kbTyping) { return; }
    kbTyping = next;
    K.syncKeyboard();
  };

  K.syncKeyboard = function () {
    var m = K.kbMetrics();
    if (!kbTyping && m.inner > kbBase) { kbBase = m.inner; }
    var kb = m.kb, inner = m.inner;
    /* with adjustResize the layout viewport itself is already the space left above the keys, so
       the sheet only needs lifting when a viewport signal says the keys cover part of it */
    document.documentElement.style.setProperty('--kb', kb + 'px');
    document.documentElement.style.setProperty('--vvh', kb > 0 ? Math.max(0, inner - kb) + 'px' : '100vh');
    var sheets = document.querySelectorAll('.sheet');
    for (var i = 0; i < sheets.length; i++) {
      if (kbTyping) { sheets[i].classList.add('kbopen'); } else { sheets[i].classList.remove('kbopen'); }
    }
    var wraps = document.querySelectorAll('.sheet-wrap');
    for (var w = 0; w < wraps.length; w++) {
      if (kbTyping && kb > 0) { wraps[w].classList.add('kbshift'); } else { wraps[w].classList.remove('kbshift'); }
    }
    /* whatever is being typed in has to stay above the keys */
    if (kbTyping) {
      setTimeout(function () {
        var el = document.activeElement;
        if (!el || el === document.body || !K.isTypingField(el)) { return; }
        var body = null, p = el.parentNode;
        while (p && p !== document.body) {
          if (p.classList && p.classList.contains('formbody')) { body = p; break; }
          p = p.parentNode;
        }
        if (body) {
          var wrap = el, guard = 0;
          while (wrap && wrap !== body && guard++ < 8) {
            if (wrap.classList && wrap.classList.contains('field')) { break; }
            wrap = wrap.parentNode;
          }
          if (wrap && wrap !== body) {
            var top = wrap.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 6;
            body.scrollTop = top > 0 ? top : 0;
            return;
          }
        }
        if (el.scrollIntoView) {
          try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { }
        }
      }, 30);
    }
    return kb;
  };

  /* the Android side pushes the keyboard's height here when it knows it */
  window.onKb = function (px) {
    kbNative = Math.max(0, Math.round(px) || 0);
    K.syncKeyboard();
  };

  if (window.visualViewport) {
    try {
      window.visualViewport.addEventListener('resize', K.syncKeyboard);
      window.visualViewport.addEventListener('scroll', K.syncKeyboard);
    } catch (e) { }
  }
  window.addEventListener('resize', K.syncKeyboard);

  document.addEventListener('focusin', function (ev) {
    var t = ev.target;
    if (K.isTypingField(t)) {
      K.setKeyboard(true);
      setTimeout(K.syncKeyboard, 60);
      setTimeout(K.syncKeyboard, 260);
      setTimeout(K.syncKeyboard, 700);
      return;
    }
    /* the amount and the date never raise the system keyboard: tapping one takes the keyboard
       down and the app's own keypad or calendar comes back */
    if (t && (t.id === 'f-amount' || t.id === 'f-date')) {
      K.setKeyboard(false);
      setTimeout(K.syncKeyboard, 120);
      setTimeout(K.syncKeyboard, 420);
    }
  });
  document.addEventListener('focusout', function (ev) {
    if (!K.isTypingField(ev.target)) { return; }
    setTimeout(function () {
      if (!K.isTypingField(document.activeElement)) { K.setKeyboard(false); }
    }, 60);
  });

  K.sheet = function (html, onMount) {
    var root = document.getElementById('sheet-root');
    var wasOpen = root.innerHTML !== '';
    var hasFoot = html.indexOf('sheetfoot') >= 0;
    root.innerHTML = '<div class="sheet-wrap" data-act="sheet-bg"><div class="sheet' + (hasFoot ? ' hasfoot' : '') + '">' +
      '<div class="grab"></div>' + html + '</div></div>';
    if (onMount) { onMount(root); }
    K.syncKeyboard();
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
  /* ---------- 2.72: one memory per element ----------
     The accounts list, every account, the cash book, the archive, the trash, the totals page and
     the settings page each keep their own sort, date filter, search and scroll position. Nothing
     is shared: changing one never moves another, not even two accounts side by side.

     Two lifetimes, kept apart on purpose:
       - the sort and the date filter are written into the data file (settings.ui) and survive a
         restart;
       - the search and the scroll live in memory only (K.uiStore) - they survive moving around
         the app and are gone the next time it opens. The search is cleared only by its own x. */
  K.uiStore = {};
  K.uiPendingScroll = 0;

  /* the element the page on screen belongs to */
  K.uiKey = function () {
    var v = S.view;
    if (v === 'debts') { return 'debts:' + (S.tab === 'supplier' ? 'supplier' : 'customer'); }
    if (v === 'party') { return 'party:' + (S.partyId || ''); }
    if (v === 'report') { return 'report:' + (S.reportPid || S.partyId || ''); }
    if (v === 'archive') { return 'archive:' + (S.archKind === 'cash' ? 'cash' : 'debts'); }
    if (v === 'closing') { return 'closing:' + (S.closingId || ''); }
    if (v === 'trashview') { return 'trash'; }
    return v || 'debts';
  };
  /* which of the live values this element owns, and where they live */
  function uiMap(key) {
    if (key.indexOf('debts:') === 0) {
      return { sort: 'sort', month: 'month', from: 'from', to: 'to', q: 'q' };
    }
    if (key === 'cash') { return { month: 'month', from: 'from', to: 'to', q: 'cq' }; }
    if (key.indexOf('party:') === 0 || key.indexOf('report:') === 0) {
      return { sort: 'rsort', month: 'pmonth', from: 'pfrom', to: 'pto',
        q: key.indexOf('report:') === 0 ? 'rq' : 'pq' };
    }
    if (key === 'summary') { return { month: 'smonth', from: 'sfrom', to: 'sto', q: 'sq' }; }
    return {};
  }
  K.uiRec = function (key) {
    if (!K.uiStore[key]) { K.uiStore[key] = {}; }
    return K.uiStore[key];
  };
  /* the scroller the page actually scrolls in */
  K.uiScroller = function () {
    var list = document.querySelectorAll('.shell-scroll');
    for (var i = 0; i < list.length; i++) {
      if (list[i].scrollHeight > list[i].clientHeight + 2) { return list[i]; }
    }
    return null;
  };
  K.uiScrollGet = function () {
    var el = K.uiScroller();
    return el ? el.scrollTop : (window.pageYOffset || 0);
  };
  K.uiScrollSet = function (y) {
    var el = K.uiScroller();
    if (el) { el.scrollTop = y; } else { window.scrollTo(0, y); }
  };
  /* write what is on screen into the element's record, and the durable half into the data file */
  K.uiSync = function (opts) {
    var key = K.uiKey(), map = uiMap(key), rec = K.uiRec(key), dirty = false;
    Object.keys(map).forEach(function (field) {
      var val = S[map[field]];
      if (val === undefined) { val = ''; }
      if (rec[field] !== val) { rec[field] = val; if (field !== 'q') { dirty = true; } }
    });
    if (!opts || opts.scroll !== false) { rec.scroll = K.uiScrollGet(); }
    /* the file is written only when the man changed the sort or the date filter himself */
    if (opts && opts.durable) {
      S.data.settings.ui = S.data.settings.ui || {};
      var was = S.data.settings.ui[key] || {};
      var now = { sort: rec.sort, month: rec.month, from: rec.from, to: rec.to };
      if (was.sort !== now.sort || was.month !== now.month || was.from !== now.from || was.to !== now.to) {
        S.data.settings.ui[key] = now;
        K.persist();
      }
    }
    return rec;
  };
  /* the values the element had last time it was on screen, put back where the page reads them */
  K.uiApply = function () {
    var key = K.uiKey(), map = uiMap(key), rec = K.uiRec(key);
    /* an element that was never opened starts from the app's defaults, not from whatever the
       element before it was showing */
    var DEF = {
      sort: 'balance', month: 'all', from: '', to: '', q: '',
      rsort: 'new', pmonth: 'all', pfrom: '', pto: '', pq: '', rq: '',
      smonth: 'all', sfrom: '', sto: '', sq: '', cq: ''
    };
    Object.keys(map).forEach(function (field) {
      var g = map[field];
      if (rec[field] !== undefined) { S[g] = rec[field]; }
      else if (DEF[g] !== undefined) { S[g] = DEF[g]; }
    });
    K.uiPendingScroll = Number(rec.scroll) || 0;
  };
  /* 2.73: one way to change level. The tab buttons, the swipe and anything else that moves
     between the two account lists take this, so the memory works from every route. */
  K.tabTo = function (to) {
    if (to !== 'customer' && to !== 'supplier') { return false; }
    if (to === S.tab) { return false; }
    K.uiSync();
    S.slide = (to === 'supplier') ? 'fromright' : 'fromleft';
    S.tab = to;
    K.uiApply();
    K.render();
    K.uiRestoreScroll();
    return true;
  };
  K.archTo = function (kind) {
    if (kind !== 'debts' && kind !== 'cash') { return false; }
    if (kind === S.archKind) { return false; }
    K.uiSync();
    S.archKind = kind;
    K.uiApply();
    K.render();
    K.uiRestoreScroll();
    return true;
  };
  /* after the page is drawn, put the list back where the man left it */
  K.uiRestoreScroll = function () {
    var y = K.uiPendingScroll || 0;
    K.uiPendingScroll = 0;
    if (!y) { return; }
    var put = function () { K.uiScrollSet(y); };
    if (window.requestAnimationFrame) { window.requestAnimationFrame(function () { setTimeout(put, 0); }); }
    else { setTimeout(put, 30); }
  };

  /* 2.69: every page has one logical parent, written down here and nowhere else. Back goes
     there - always the same answer for the same route, no history stack involved, so two
     screens can never bounce off each other. A page opened from more than one place records
     which one opened it (S.entryFrom and friends), and that record is the only thing that
     decides between the parents. */
  K.PARENTS = function () {
    return {
      party: function () {
        return S.partyFrom === 'summary' ? { v: 'summary' } :
          S.partyFrom === 'archive' ? { v: 'archive', archKind: S.archKind } :
          { v: 'debts' };
      },
      entry: function () {
        if (S.entryFrom === 'summary') { return { v: 'summary' }; }
        if (S.entryFrom === 'archive') { return { v: 'archive', archKind: 'debts' }; }
        return { v: 'party', partyId: S.entryPid || S.partyId };
      },
      cashview: function () {
        if (S.cashFrom === 'archive') { return { v: 'archive', archKind: 'cash' }; }
        if (S.cashFrom === 'closing') { return { v: 'closing', closingId: S.closingId }; }
        return { v: 'cash' };
      },
      trashview: function () { return { v: 'trash' }; },
      trash: function () { return { v: 'archive', archKind: 'debts' }; },
      closing: function () { return { v: 'archive', archKind: 'cash' }; },
      archive: function () { return { v: S.archKind === 'cash' ? 'cash' : 'debts' }; },
      report: function () { return { v: 'party', partyId: S.reportPid || S.partyId }; },
      summary: function () { return { v: 'debts' }; },
      /* the reports page is opened from settings, and settings from the bottom bar */
      reports: function () { return { v: 'settings' }; },
      /* 2.72: the period report had no parent at all, so its chevron and the phone's back
         button both did nothing */
      period: function () { return { v: 'reports' }; },
      settings: function () { return { v: S.settingsFrom || 'debts' }; }
    };
  };
  /* the one back step in the app: close what is open, then land on the page's parent */
  K.back = function () {
    var map = K.PARENTS();
    var pick = map[S.view];
    if (!pick) { return false; }
    var t = pick();
    K.closeSheet(true);
    K.go(t.v, {
      replace: true, tab: t.tab, partyId: t.partyId, entryId: t.entryId,
      archKind: t.archKind, closingId: t.closingId
    });
    return true;
  };
  /* kept for callers that only know a fallback name: it now goes through the same table */
  K.goBack = function (fallback) {
    if (K.back()) { return; }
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
    S.archKind = (st.archKind === 'cash') ? 'cash' : 'debts';
    S.closingId = st.closingId;
    S.select = false; S.picked = {};
    K.closeSheet(true);
    window.scrollTo(0, 0);
    /* the headless tests measure geometry, so the harness turns motion off; a test that wants
       to check the motion itself removes the attribute first */
    if (window.__HESABAT_TEST) { document.documentElement.setAttribute('data-motion', 'off'); }
    K.applyTheme();
    if (window.matchMedia) {
      try {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
          if (K.themeMode() === 'auto') { K.applyTheme(); K.render(); }
        });
      } catch (e) {}
    }
    K.render();
  };

  /* leaving the entry screen for its party screen after a save: the screen it lands on is
     named outright. 2.69 took the history walk out of it - back no longer reads the history,
     so nothing has to be stepped over, and the browser's own back button goes through K.back
     like every other step */
  K.backToParty = function (pid) {
    K.closeSheet();
    K.go('party', { partyId: pid });
  };



  K.go = function (view, opts) {
    opts = opts || {};
    /* 2.72: whatever the element on screen was showing is written down before the page changes,
       and the element being opened gets its own values back */
    if (K.uiSync) { K.uiSync(); }
    S.view = view;
    if (opts.tab) { S.tab = opts.tab; }
    if (opts.partyId !== undefined) { S.partyId = opts.partyId; }
    if (opts.entryId !== undefined) { S.entryId = opts.entryId; }
    if (opts.archKind !== undefined) { S.archKind = opts.archKind; }
    if (opts.closingId !== undefined) { S.closingId = opts.closingId; }
    if (opts.resetSearch) { S.q = ''; }
    if (K.uiApply) { K.uiApply(); }
    /* 2.73: a bottom-bar tap opens the page at its first row - the stored place stays stored
       for the trips inside the pages, it just is not used to draw this one */
    if (opts.top) { K.uiPendingScroll = 0; }
    window.scrollTo(0, 0);
    K.render();
    if (K.uiRestoreScroll) { K.uiRestoreScroll(); }
    if (opts.noPush) { return; }
    /* 2.69: a back step replaces the entry it leaves, so the history never grows on the way
       back and the browser's own back button cannot walk forward into the page again */
    if (opts.replace) { K.replaceHistory(); return; }
    K.pushHistory();
  };
  K.replaceHistory = function () {
    if (!window.history || !window.history.replaceState) { return; }
    if (sheetPopTimer) { clearTimeout(sheetPopTimer); sheetPopTimer = null; }
    sheetHist = false;
    try { window.history.replaceState(K.histState(), ''); } catch (e) { }
  };

  var NAV = [
    { id: 'debts', ic: 'book', k: 'debtsBook' },
    { id: 'cash', ic: 'wallet', k: 'cashBook' },
    { id: 'settings', ic: 'gear', k: 'settings' }
  ];

  /* 2.28: the two heights the sticky stack is built from, recomputed whenever a strip
     is redrawn in place (the card can change height when the search narrows it) */
  K.pinnedHeights = function () {
    var app = document.getElementById('app') || document.body;
    var tbox = app.querySelector('#totals-box') || app.querySelector('#sum-totals') ||
      app.querySelector('#cash-totals') || app.querySelector('.totals');
    document.documentElement.style.setProperty('--totals-h', tbox ? tbox.offsetHeight + 'px' : '0px');
    var tbar = app.querySelector('.toolbar');
    document.documentElement.style.setProperty('--toolbar-h', tbar ? tbar.offsetHeight + 'px' : '0px');
  };

  /* 2.29: the sticky block hangs off the header height - keep it honest if the header grows
     (a wrapped title, a font that lands late, a rotation) */
  K.watchHeader = function () {
    if (K._watchHeader) { return; }
    K._watchHeader = true;
    function fix() {
      var tb = document.querySelector('.topbar');
      if (tb) { document.documentElement.style.setProperty('--topbar-h', tb.offsetHeight + 'px'); }
    }
    window.addEventListener('resize', fix);
    window.addEventListener('orientationchange', fix);
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(fix);
    }
  };

  /* 2.32: the archive tabs carry a sliding underline instead of a static one */
  K.placeTabInd = function () {
    var t = document.querySelector('.tabs.arch');
    if (!t) { return; }
    var ind = t.querySelector('.tabind'), on = t.querySelector('button.on');
    if (!ind || !on) { return; }
    var r = on.getBoundingClientRect(), tr = t.getBoundingClientRect();
    ind.style.width = r.width + 'px';
    ind.style.left = (r.left - tr.left) + 'px';
  };


  /* 2.37: the theme is one attribute on <html>; the whole dark palette lives in the token block */
  K.themeMode = function () {
    return (S.data && S.data.settings && S.data.settings.theme) || 'auto';
  };
  K.applyTheme = function () {
    var mode = K.themeMode();
    var sysDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var dark = (mode === 'dark') || (mode === 'auto' && sysDark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    S.theme = mode;
    return dark;
  };

  K.render = function () {
    var app = document.getElementById('app');
    if (!app) { return; }
    document.documentElement.lang = S.lang;
    document.documentElement.dir = (S.lang === 'ar') ? 'rtl' : 'ltr';
    K.applyTheme();
    var viewChanged = K._lastView !== S.view;
    K._lastView = S.view;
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
      (v.fab.label ? '' : ' icononly') +
      '" data-act="' + v.fab.act + '"' +
      (v.fab.attrs || '') + '>' + K.ic(v.fab.icon || 'plus', 18) + '<span>' + K.esc(v.fab.label || '') + '</span></button>' : '';
    var slide = S.slide || '';
    S.slide = '';
    /* 2.49: a phone that asks for less motion gets no slide at all */
    if (slide && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      slide = '';
    }
    /* 2.44: a list page is a fixed shell - the page itself never scrolls, the list inside it
       does. Every other page keeps the ordinary document scroll. */
    app.className = v.shell ? 'fixed' : '';
    app.innerHTML = top + (v.tabs || '') +
      '<div class="content' + (v.nav === false ? ' nonav' : '') + (bar ? ' withbar' : '') +
      (slide ? ' slide-' + slide : '') + (viewChanged ? ' view-in' : '') + '">' + v.body + '</div>' +
      bar + nav + fab;
    if (slide) {
      var cv = app.querySelector('.content');
      if (cv) {
        /* 2.49: the class comes off on animationend or on a 400ms fallback, whichever comes first
           - a background tab never fires animationend, and the class used to stay on for good */
        var off = function () { cv.classList.remove('slide-' + slide); };
        cv.addEventListener('animationend', off);
        setTimeout(off, 400);
      }
    }
    /* 2.45: a scrolled list gets a soft fade at its top edge, so a row is never left cut in
       half under the section row. The class is only on while the box is scrolled. */
    var scrollers = app.querySelectorAll('.shell-scroll');
    for (var si = 0; si < scrollers.length; si++) {
      (function (sc) {
        var upd = function () {
          if (sc.scrollTop > 2) { sc.classList.add('scrolled'); } else { sc.classList.remove('scrolled'); }
          /* 2.49: the statement's rows arrive 50 at a time - reaching the foot of the box draws
             the next 50 (the button under the list does the same, for a keyboard or a mouse) */
          if (sc.id === 'party-body' && S.view === 'party' &&
              sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 160) {
            K.moreParty();
          }
        };
        sc.addEventListener('scroll', upd, { passive: true });
        upd();
      })(scrollers[si]);
    }
    /* 2.12: the search row sticks right under the top bar, whatever its height */
    var tb = app.querySelector('.topbar');
    if (tb) { document.documentElement.style.setProperty('--topbar-h', tb.offsetHeight + 'px'); }
    /* 2.25: how tall the pinned balances card is, so the search row can sit right under it */
    var tbox = app.querySelector('#totals-box') || app.querySelector('#sum-totals') ||
      app.querySelector('#cash-totals') || app.querySelector('.totals');
    document.documentElement.style.setProperty('--totals-h', tbox ? tbox.offsetHeight + 'px' : '0px');
    /* 2.27: the search row's own height, so the section row can pin right under it */
    var tbar = app.querySelector('.toolbar');
    document.documentElement.style.setProperty('--toolbar-h', tbar ? tbar.offsetHeight + 'px' : '0px');
    K.pinnedHeights();
    K.watchHeader();
    if (v.after) { v.after(); }
    /* 2.22: a re-render drops the focused field - bring the bars back if the keyboard went */
    if (K.kbRefresh) { K.kbRefresh(); }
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
      (K.bioReady() ? '<button type="button" class="bio-btn" data-act="bio-unlock">' +
        K.ic('finger', 26) + '<span>' + K.t('bioUnlock') + '</span></button>' : '') +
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

  /* ---------- 2.41: fingerprint unlock + the idle lock ---------- */
  /* 2.42: the bridge answers "1" or "0:<reason>" - ready, no sensor, nothing enrolled, too old */
  K.bioStatus = function () {
    if (!K.N || !K.N.bioAvailable) { return 'error'; }
    var raw = '';
    try { raw = String(K.N.bioAvailable() || ''); } catch (e) { return 'error'; }
    if (raw === '1') { return 'ready'; }
    var i = raw.indexOf(':');
    return i >= 0 ? raw.slice(i + 1) : 'error';
  };
  K.bioAvailable = function () { return K.bioStatus() === 'ready'; };
  K.bioReady = function () {
    if (!K.bioAvailable()) { return false; }
    if (!S.data || !S.data.settings || S.data.settings.bio !== true) { return false; }
    return true;
  };
  /* the small line under the settings row that says why the switch is off */
  K.bioReason = function (st) {
    if (st === 'notenrolled') { return K.t('bioNoEnroll'); }
    if (st === 'nosensor') { return K.t('bioNoSensor'); }
    if (st === 'old') { return K.t('bioOld'); }
    return K.t('bioError');
  };
  K.bioUnlock = function () {
    if (!K.bioReady()) { return; }
    var res = 'err';
    try { res = K.N.bioPrompt(); } catch (e) { res = 'err'; }
    if (res !== 'started') { S.pinError = K.t('bioFailed'); K.render(); }
  };
  window.onBioResult = function (ok) {
    if (String(ok) === '1') {
      S.locked = false; S.pinBuf = ''; S.pinError = '';
      K.idleReset();
      K.render();
    } else {
      S.pinError = K.t('bioFailed');
      K.render();
    }
  };
  K.idleReset = function () {
    if (K.idleTimer) { clearTimeout(K.idleTimer); K.idleTimer = null; }
    var mins = Number(S.data && S.data.settings && S.data.settings.idleMin);
    if (!mins || mins < 1) { return; }
    if (!K.N || !K.N.hasPin || K.N.hasPin() !== '1') { return; }
    K.idleTimer = setTimeout(function () { K.lockNow(); }, mins * 60000);
  };
  K.lockNow = function () {
    if (!K.N || !K.N.hasPin || K.N.hasPin() !== '1') { return false; }
    if (S.locked) { return false; }
    S.locked = true; S.pinBuf = ''; S.pinError = '';
    if (K.closeSheet) { K.closeSheet(); }
    if (K.closeReport) { K.closeReport(); }
    K.render();
    return true;
  };
  if (typeof document !== 'undefined' && document.addEventListener) {
    var bump = function () { if (!S.locked) { K.idleReset(); } };
    document.addEventListener('pointerdown', bump, true);
    document.addEventListener('keydown', bump, true);
  }

  /* ---------- boot ---------- */
  /* 2.72: the sort and the date filter come back from the file; the searches and the scroll
     positions do not, because they were never written there */
  K.uiLoad = function () {
    var saved = (S.data && S.data.settings && S.data.settings.ui) || {};
    Object.keys(saved).forEach(function (key) {
      var r = saved[key] || {};
      var rec = K.uiRec(key);
      if (r.sort !== undefined) { rec.sort = r.sort; }
      if (r.month !== undefined) { rec.month = r.month; }
      if (r.from !== undefined) { rec.from = r.from; }
      if (r.to !== undefined) { rec.to = r.to; }
    });
  };
  K.boot = function () {
    S.data = K.load();
    S.lang = S.data.settings.lang || 'ar';
    S.locked = K.N ? (K.N.hasPin() === '1') : false;
    if (!S.data.settings.idleMin && S.data.settings.idleMin !== 0) { S.data.settings.idleMin = 2; }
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
    K.uiLoad();
    K.uiApply();
    K.render();
    K.uiRestoreScroll();
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState(K.histState(), ''); } catch (e) { }
    }
  };

  window.onBridge = function (kind, payload) { if (K.onBridge) { K.onBridge(kind, payload); } };
  /* 2.41: the one lock path, so the Android resume, the browser resume and the idle clock
     all end on the same screen and the call tells the caller whether it locked */
  window.onAppLock = function () { return K.lockNow(); };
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
    if (S.view === 'report') { K.go('party', { partyId: S.reportPid }); return true; }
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
      '<p class="muted" style="font-size:var(--fs-2);margin:0 0 12px;line-height:1.6">' + K.t('discardText') + '</p>' +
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
      /* 2.69: the browser's back button does what the chevron does - one step to the page's
         logical parent - and the entry it landed on is rewritten to that parent, so pressing
         it again walks out of the app instead of forward into a loop. Root screens are left
         to the browser, which is how the app is closed. */
      if (K.PARENTS()[S.view]) { K.back(); }
      return;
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
        K.uiSync({ scroll: false });
        K.xbtn(ev.target.value);
        /* 2.24: the strip above follows every keystroke, not the next full render */
        var tbox = document.getElementById('totals-box');
        if (tbox && K.debtsTotals) { tbox.innerHTML = K.debtsTotals(); }
        var list = document.getElementById('list-body');
        if (list && K.listBody) { list.innerHTML = K.listBody(); }
        /* 2.28: the count on the section row follows the search too */
        var sr = document.getElementById('sec-row');
        if (sr && K.debtsSec) { sr.innerHTML = K.debtsSec(); }
        if (K.pinnedHeights) { K.pinnedHeights(); }
      } else if (act === 'search-cash') {
        S.cq = ev.target.value;
        K.uiSync({ scroll: false });
        K.xbtn(ev.target.value);
        var cl = document.getElementById('cash-body');
        if (cl && K.cashRows) { cl.innerHTML = K.cashRows(); }
        /* 2.66: the card above the list follows the same keystroke - it used to wait for a
           full render, so on the phone it kept the old figures while the rows narrowed */
        var ct = document.getElementById('cash-totals');
        if (ct && K.cashCard) { ct.innerHTML = K.cashCard(); }
        var csr = document.getElementById('sec-row');
        if (csr && K.cashSec) { csr.innerHTML = K.cashSec(); }
        if (K.pinnedHeights) { K.pinnedHeights(); }
      } else if (act === 'search-summary') {
        S.sq = ev.target.value;
        K.uiSync({ scroll: false });
        K.xbtn(ev.target.value);
        var sbox = document.getElementById('sum-totals');
        if (sbox && K.sumTotals) { sbox.innerHTML = K.sumTotals(); }
        var sb = document.getElementById('sum-body');
        if (sb && K.sumList) { sb.innerHTML = K.sumList(); }
        var ss = document.getElementById('sum-sec');
        if (ss && K.sumSec) { ss.innerHTML = K.sumSec(); }
      } else if (act === 'search-report') {
        /* 2.62: the report page redraws its rows only, so the field keeps the focus */
        S.rq = ev.target.value;
        K.uiSync({ scroll: false });
        K.xbtn(ev.target.value);
        var rb = document.getElementById('report-body');
        if (rb && K.reportRows) { rb.innerHTML = K.reportRows(K.party(S.reportPid)); }
      } else if (act === 'search-party') {
        /* 2.19: the note search inside an account replaces the rows only, so the field keeps
           the focus and the keyboard stays up */
        S.pq = ev.target.value;
        S.pqLimit = K.STEP;
        K.uiSync({ scroll: false });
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
    /* 2.12: while the keyboard is open the bottom bar and the add button stay behind it.
       2.22: every writing field counts, not just the two list searches - the account screen's
       own note search (and any other input) hides the وارد / صادر buttons too. */
    function kbd(on) {
      if (document.body) { document.body.classList.toggle('kbd', !!on); }
    }
    K.kbField = function (t) {
      if (!t || !t.tagName) { return false; }
      if (t.tagName === 'TEXTAREA') { return true; }
      if (t.tagName !== 'INPUT') { return false; }
      var ty = String(t.type || 'text').toLowerCase();
      return ty !== 'checkbox' && ty !== 'radio' && ty !== 'button' && ty !== 'submit' &&
        ty !== 'range' && ty !== 'file' && ty !== 'color';
    };
    /* the keyboard is up when a writing field holds the focus, or when the visual viewport
       shrank (Android WebView with adjustResize reports the keyboard as lost height) */
    K.kbRefresh = function (el) {
      var a = el || document.activeElement;
      var open = K.kbField(a);
      if (!open && window.visualViewport && window.visualViewport.height) {
        open = (window.innerHeight - window.visualViewport.height) > 120;
      }
      kbd(open);
      return open;
    };
    document.addEventListener('focusin', function (ev) { K.kbRefresh(ev.target); });
    document.addEventListener('focusout', function (ev) {
      /* the keyboard is gone the moment the focus leaves a writing field; the timeout covers
         the case where the focus only moves on to the next field */
      var next = document.activeElement;
      if (!K.kbField(next) || next === ev.target) { kbd(false); }
      setTimeout(function () { K.kbRefresh(); }, 0);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', function () { K.kbRefresh(); });
    }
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
        /* 2.33: two lists only - the accounts section was removed in 2.32 */
        /* 2.73: the swipe takes the same path as the tab, memory and all */
        var archOrder = ['debts', 'cash'];
        var ai = archOrder.indexOf(S.archKind);
        if (ai < 0) { ai = 0; }
        K.archTo(archOrder[(ai + (dx < 0 ? 1 : archOrder.length - 1)) % archOrder.length]);
        return;
      }
      if (S.view !== 'debts') { return; }
      /* 2.73: the swipe used to switch the tab, wipe the search and leave the other list's
         sort and place behind. It is the same step as the tab button now. */
      K.tabTo(S.tab === 'customer' ? 'supplier' : 'customer');
    }, { passive: true });
    /* 2.19: a long press on a movement row (account statement or cash book) starts the
       selection with that row already picked; the click that follows the press is swallowed */
    var lpTimer = null, lpRowId = null;
    function lpStop() { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } }
    document.addEventListener('pointerdown', function (ev) {
      if (S.locked || S.select) { return; }
      /* 2.21: movements, account rows and closed folders all answer a long press */
      var row = ev.target && ev.target.closest ? ev.target.closest('.op[data-id], .row[data-id], .folder[data-id]') : null;
      if (!row) { return; }
      var root = document.getElementById('sheet-root');
      if (root && root.innerHTML !== '') { return; }
      lpTimer = setTimeout(function () {
        lpTimer = null;
        /* 2.20: only the click that lands on THIS row is swallowed - every other control
           (cancel, delete, archive, the nav) has to answer the first tap */
        lpRowId = row.getAttribute('data-id');
        S.select = true;
        S.picked = {};
        S.picked[lpRowId] = 1;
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
      if (!lpRowId) { return; }
      var id = lpRowId;
      lpRowId = null;
      var row = ev.target && ev.target.closest ? ev.target.closest('.op[data-id]') : null;
      if (!row || row.getAttribute('data-id') !== id) { return; }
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
