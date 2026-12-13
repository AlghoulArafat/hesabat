var NOW = Date.now();
function ts(daysAgo, h, m) { var d = new Date(); d.setDate(d.getDate() - daysAgo); d.setHours(h, m, 0, 0); return d.getTime(); }
window.SEED = {
  v: 3,
  settings: { lang: 'ar', cur: 'EGP', store: 'محل ماجد' },
  parties: [
    { id: 'p1', kind: 'customer', name: 'أحمد محمد السيد', phone: '01001234567', note: 'بقالة الحاج سيد', cur: 'EGP', created: '2026-11-02' },
    { id: 'p2', kind: 'customer', name: 'محمود عبد الرحمن', phone: '01122334455', note: '', cur: 'EGP', created: '2026-11-10' },
    { id: 'p3', kind: 'customer', name: 'شركة النور للتجارة', phone: '0223456789', note: 'حساب شهري', cur: 'USD', created: '2026-10-15' },
    { id: 'p4', kind: 'customer', name: 'خالد يوسف', phone: '', note: '', cur: 'ILS', created: '2026-12-01' },
    { id: 'p5', kind: 'customer', name: 'مصطفى أحمد', phone: '01099887766', note: 'من البقالة', cur: 'EGP', created: '2026-12-02' },
    { id: 's1', kind: 'supplier', name: 'مورد الخضار - عم صابر', phone: '01099887766', note: 'توريد أسبوعي', cur: 'EGP', created: '2026-11-05' },
    { id: 's2', kind: 'supplier', name: 'شركة الدلتا للأغذية', phone: '01233445566', note: '', cur: 'EGP', created: '2026-11-20' }
  ],
  entries: [
    { id: 'e1', pid: 'p1', type: 'debt', amount: 2500, date: '2026-11-02', note: 'فاتورة بضاعة', ts: ts(39, 11, 20) },
    { id: 'e2', pid: 'p1', type: 'payment', amount: 1000, date: '2026-11-15', note: 'دفعة نقدية', ts: ts(26, 17, 40) },
    { id: 'e3', pid: 'p1', type: 'debt', amount: 750.5, date: '2026-12-03', note: 'فاكهة', ts: ts(8, 12, 5) },
    { id: 'e4', pid: 'p2', type: 'debt', amount: 4200, date: '2026-11-10', note: '', ts: ts(31, 9, 15) },
    { id: 'e5', pid: 'p2', type: 'payment', amount: 4200, date: '2026-12-01', note: 'سدد بالكامل', ts: ts(10, 20, 30) },
    { id: 'e6', pid: 'p3', type: 'debt', amount: 900, date: '2026-10-15', note: 'شحنة تصدير', ts: ts(57, 10, 0) },
    { id: 'e7', pid: 'p3', type: 'payment', amount: 300, date: '2026-11-30', note: '', ts: ts(11, 13, 45) },
    { id: 'e8', pid: 'p4', type: 'debt', amount: 1500, date: '2026-12-01', note: 'بضاعة', ts: ts(10, 16, 10) },
    { id: 'e9', pid: 'p5', type: 'debt', amount: 1400, date: '2026-12-10', note: 'مكرونة سمرا', ts: ts(1, 18, 18) },
    { id: 'e10', pid: 'p5', type: 'payment', amount: 780, date: '2026-12-11', note: 'دفعة', ts: ts(0, 21, 12) },
    { id: 'e11', pid: 's1', type: 'debt', amount: 3200, date: '2026-11-05', note: 'توريد نوفمبر', ts: ts(36, 8, 30) },
    { id: 'e12', pid: 's1', type: 'payment', amount: 2000, date: '2026-11-25', note: '', ts: ts(16, 19, 0) },
    { id: 'e13', pid: 's2', type: 'debt', amount: 5600, date: '2026-11-20', note: 'أرز وسكر', ts: ts(21, 12, 0) }
  ],
  closings: [],
  cash: [
    { id: 'c1', type: 'sale', amount: 1850, date: '2026-12-09', cur: 'EGP', note: 'مبيعات اليوم', ts: ts(2, 9, 30) },
    { id: 'c2', type: 'expense', amount: 320, date: '2026-12-09', cur: 'EGP', note: 'كهرباء', ts: ts(2, 14, 10) },
    { id: 'c3', type: 'sale', amount: 2400, date: '2026-12-10', cur: 'EGP', note: 'مبيعات اليوم', ts: ts(1, 10, 0) },
    { id: 'c4', type: 'expense', amount: 150, date: '2026-12-10', cur: 'EGP', note: 'مواصلات', ts: ts(1, 18, 45) },
    { id: 'c5', type: 'sale', amount: 600, date: '2026-12-11', cur: 'USD', note: 'عميل أجنبي', ts: ts(0, 11, 20) },
    { id: 'c6', type: 'sale', amount: 900, date: '2026-12-11', cur: 'ILS', note: '', ts: ts(0, 13, 5) },
    { id: 'c7', type: 'expense', amount: 96, date: '2026-12-11', cur: 'EGP', note: 'باقي', ts: ts(0, 17, 17) },
    { id: 'c8', type: 'sale', amount: 96, date: '2026-12-11', cur: 'EGP', note: '', ts: ts(0, 17, 16) }
  ]
};

window.SEED.closings = [{
  id: 'cl1', from: '2026-11-01', to: '2026-11-30', closedAt: 1764700000000,
  count: 3, cur: 'EGP', in: 3200, out: 640,
  byCur: { EGP: { in: 3200, out: 640 } }
}];
window.SEED.closings.push({
  id: 'cl2', from: '2026-10-01', to: '2026-10-31', closedAt: 1764800000000,
  count: 6, cur: 'EGP', in: 300, out: 90,
  byCur: { USD: { in: 700, out: 120 }, ILS: { in: 1400, out: 250 }, EGP: { in: 300, out: 90 } }
});
window.SEED.cash.push(
  { id: 'm1', type: 'sale', amount: 700, date: '2026-10-05', cur: 'USD', note: 'تصدير', ts: 1759600000000, closingId: 'cl2' },
  { id: 'm2', type: 'expense', amount: 120, date: '2026-10-12', cur: 'USD', note: 'شحن', ts: 1760200000000, closingId: 'cl2' },
  { id: 'm3', type: 'sale', amount: 1400, date: '2026-10-08', cur: 'ILS', note: 'مبيعات', ts: 1759900000000, closingId: 'cl2' },
  { id: 'm4', type: 'expense', amount: 250, date: '2026-10-20', cur: 'ILS', note: 'مصاريف', ts: 1760900000000, closingId: 'cl2' },
  { id: 'm5', type: 'sale', amount: 300, date: '2026-10-15', cur: 'EGP', note: 'مبيعات', ts: 1760500000000, closingId: 'cl2' },
  { id: 'm6', type: 'expense', amount: 90, date: '2026-10-22', cur: 'EGP', note: 'كهرباء', ts: 1761100000000, closingId: 'cl2' },
  { id: 'k1', type: 'sale', amount: 1200, date: '2026-11-05', cur: 'EGP', note: 'مبيعات نوفمبر', ts: 1762300000000, closingId: 'cl1' },
  { id: 'k2', type: 'sale', amount: 2000, date: '2026-11-20', cur: 'EGP', note: 'مبيعات نوفمبر', ts: 1763600000000, closingId: 'cl1' },
  { id: 'k3', type: 'expense', amount: 640, date: '2026-11-28', cur: 'EGP', note: 'إيجار', ts: 1764300000000, closingId: 'cl1' },
  { id: 'a1', type: 'expense', amount: 85, date: '2026-12-02', cur: 'EGP', note: 'أرشفة تجريبية', ts: 1764700000000, archived: true },
  { id: 'a2', type: 'sale', amount: 150, date: '2026-12-03', cur: 'EGP', note: 'أرشفة تجريبية', ts: 1764800000000, archived: true }
);
window.SEED.entries.push(
  { id: 'ae1', pid: 'p2', type: 'debt', amount: 300, date: '2026-11-08', note: 'حركة مؤرشفة', ts: 1762600000000, archived: true }
);

window.Native = {
  loadData: function () { return JSON.stringify(window.SEED); },
  saveData: function (j) { window.SEED = JSON.parse(j); return 'ok'; },
  hasPin: function () { return '0'; },
  setPin: function () { return 'ok'; },
  verifyPin: function () { return '1'; },
  clearPin: function () { return 'ok'; },
  backup: function () { return 'started'; },
  restore: function () { return 'started'; },
  takeRestore: function () { return ''; },
  hasPrev: function () { return '0'; },
  restorePrev: function () { return 'err'; },
  dial: function (p) { window.__DIAL = p; return 'ok'; },
  exportPdf: function (spec, name) { window.__LAST_SPEC = spec; window.__LAST_PDF_NAME = name; return 'started'; },
  saveFile: function (b64, name, mime) { window.__LAST_FILE = { size: b64.length, name: name, mime: mime }; return 'started'; },
  toast: function () {}
};
