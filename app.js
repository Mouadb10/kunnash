/* دين (Dayn) – debt tracker. Local-first: every change is saved on the phone right away,
   and synced to Supabase (linked to the user's Google account) when signed in.
   Top-level script on purpose: push.js uses sb, S, DB, CFG, t, allDebts, nextPay, left, personOf, fmt, dayStart, toast. */
'use strict';
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });

// ---------- utils ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => isoDay(new Date());
const dayStart = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysFromToday = s => Math.round((dayStart(s) - dayStart(todayISO())) / 864e5);
const addMonths = (iso, n) => { const d = dayStart(iso), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return isoDay(d); };
const addDays = (iso, n) => { const d = dayStart(iso); d.setDate(d.getDate() + n); return isoDay(d); };

// ---------- languages: Darija (the text in the code), Arabic, English, French ----------
const LANGS = { dar: 0, ar: 1, en: 2, fr: 3 };
const LANG_NAMES = { dar: 'الدارجة', ar: 'العربية', en: 'English', fr: 'Français' };
let LANG = 'dar';
// old keyed texts (used by push.js and a few messages): [dar, ar, en, fr]
function t(key, vars) {
  const row = (window.KUNNASH_I18N || {})[key];
  let s = row ? (row[LANGS[LANG]] ?? row[2]) : key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
// new texts: written in Darija, translated through DAYN_I18N[darija] = [ar, en, fr]
function L(s, vars) {
  let o = s;
  if (LANG !== 'dar') { const r = (window.DAYN_I18N || {})[s]; if (r) o = r[LANGS[LANG] - 1] || s; }
  if (vars) for (const k in vars) o = o.split('{' + k + '}').join(vars[k]);
  return o;
}
const RTL = () => LANG === 'dar' || LANG === 'ar';
const locale = () => ({ dar: 'ar-MA', ar: 'ar-MA', en: 'en-GB', fr: 'fr-FR' })[LANG];
function applyLang() {
  document.documentElement.lang = LANG === 'dar' ? 'ar' : LANG;
  document.documentElement.dir = RTL() ? 'rtl' : 'ltr';
  document.title = L('دين');
}
const fmt = n => Number(n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const MO_DAR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو', 'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر'];
const fdate = s => {
  if (!s) return '—';
  const d = dayStart(s), y = d.getFullYear() !== new Date().getFullYear();
  if (LANG === 'dar') return d.getDate() + ' ' + MO_DAR[d.getMonth()] + (y ? ' ' + d.getFullYear() : '');
  const opt = { day: 'numeric', month: 'long' }; if (y) opt.year = 'numeric';
  return d.toLocaleDateString(locale(), opt);
};
const monthName = (iso, withYear) => { const d = dayStart(iso.slice(0, 7) + '-01'); if (LANG === 'dar') return MO_DAR[d.getMonth()] + (withYear ? ' ' + d.getFullYear() : ''); return d.toLocaleDateString(locale(), withYear ? { month: 'long', year: 'numeric' } : { month: 'long' }); };
const hijri = () => { try { return new Intl.DateTimeFormat((RTL() ? 'ar' : LANG) + '-u-ca-islamic-umalqura', { day: 'numeric', month: 'long' }).format(new Date()); } catch (e) { return ''; } };
const CURRENCIES = ['MAD', 'EUR', 'USD', 'GBP', 'SAR', 'AED'];
const curName = c => c === 'MAD' ? L('درهم') : c;
const waNumber = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0') && d.length === 10) d = '212' + d.slice(1); return d; };

// ---------- storage ----------
const KEY = 'kunnash.v1';
const blank = () => ({ people: {}, debts: {}, settings: { id: 'settings', cur: 'MAD', theme: 'auto', notify: false, islamic: true, updated_at: 0 }, meta: { lastPull: null, dirty: {}, localOnly: false, lastNotify: '' } });
let DB = blank();
try { const raw = localStorage.getItem(KEY); if (raw) DB = Object.assign(blank(), JSON.parse(raw)); } catch (e) { console.warn('load failed', e); }
let saveWarned = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); }
  catch (e) { if (!saveWarned) { saveWarned = true; toast(L('ما قدرتش نسجل ف التيليفون. شوف البلاصة.')); } }
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
function touch(type, rec) {
  rec.updated_at = Date.now();
  DB.meta.dirty[rec.id] = type;
  save(); scheduleSync();
}
const setTouch = () => touch('setting', DB.settings);
const people = () => Object.values(DB.people).filter(p => !p.deleted).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
const allDebts = () => Object.values(DB.debts).filter(d => !d.deleted);
const personOf = d => DB.people[d.personId] || { name: '؟', phone: '' };
function findPersonByName(name) { const n = name.trim().toLowerCase(); return people().find(p => p.name.trim().toLowerCase() === n); }
function upsertPerson(name, phone, g) {
  let p = findPersonByName(name);
  if (!p) { p = { id: uuid(), name: name.trim(), phone: phone || '', g: g || 'oth', created_at: Date.now() }; DB.people[p.id] = p; touch('person', p); }
  else if (phone && phone !== p.phone) { p.phone = phone; touch('person', p); }
  return p;
}

// ---------- photos (receipts) – IndexedDB on the phone, Supabase Storage when signed in ----------
const PH = {
  db: null,
  open() { if (this.db) return this.db; this.db = new Promise((res, rej) => { const q = indexedDB.open('kunnash-photos', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); return this.db; },
  async put(id, blob) { const db = await this.open(); return new Promise((res, rej) => { const x = db.transaction('p', 'readwrite'); x.objectStore('p').put(blob, id); x.oncomplete = res; x.onerror = () => rej(x.error); }); },
  async get(id) { const db = await this.open(); return new Promise(res => { const q = db.transaction('p').objectStore('p').get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); },
  async del(id) { const db = await this.open(); return new Promise(res => { const x = db.transaction('p', 'readwrite'); x.objectStore('p').delete(id); x.oncomplete = res; x.onerror = res; }); }
};
async function shrinkImage(file, max = 1400) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(res => c.toBlob(res, 'image/jpeg', 0.8));
  } finally { URL.revokeObjectURL(url); }
}
async function photoURL(id) {
  let blob = await PH.get(id).catch(() => null);
  if (!blob && sb && S.user) {
    const { data } = await sb.storage.from(BUCKET).download(`${S.user.id}/${id}.jpg`);
    if (data) { blob = data; PH.put(id, data).catch(() => {}); }
  }
  return blob ? URL.createObjectURL(blob) : null;
}

// ---------- debt model ----------
// debt: {id, personId, dir 'in'|'out', etype, kind 'perso'|'biz', biz (business id), amount, cur, date, due, note,
//        prio 'high'|'normal'|'low', like 0..3, term 0|1 (1 = "later", outside totals), inst, witness{name,phone}, pays[], photos[], archived}
const PRV = ['high', 'normal', 'low'];
const prioI = d => Math.max(0, PRV.indexOf(d.prio || 'normal'));
const paid = d => (d.pays || []).reduce((s, p) => s + Number(p.a || 0), 0);
const left = d => Math.max(0, Number(d.amount) - paid(d));
// next money movement for a debt: next installment if it has one, otherwise the due date
function nextPay(d) {
  const r = left(d); if (r <= 0) return null;
  if (d.inst > 0) { const k = Math.floor(paid(d) / d.inst) + 1; let dt = addMonths(d.date, k); if (d.due && dt > d.due) dt = d.due; return { date: dt, amount: Math.min(d.inst, r) }; }
  if (d.due) return { date: d.due, amount: r };
  return null;
}
const npDate = d => { const n = nextPay(d); return n ? n.date : ''; };
function status(d) {
  if (left(d) <= 0) return [L('تخلص'), 'ok'];
  const n = npDate(d), today = todayISO();
  if (n && n < today) return [L('متأخر'), 'lt'];
  if (n && n <= addDays(today, 7)) return [L('قريب'), 'p0'];
  return ['', ''];
}
const isLost = d => (d.like || 0) === 3;
const openDebts = () => allDebts().filter(d => !d.archived && !isLost(d) && left(d) > 0);
const BIZ = () => DB.settings.biz || [];
const bizOf = id => BIZ().find(b => b.id === id);
const isBiz = d => d.kind === 'biz';
const ISL = () => DB.settings.islamic !== false;
const AYAT = () => ISL() && DB.settings.ayat !== false;

// ---------- icons (line icons, same style as the tab bar) ----------
const ICN = { in: '<path d="M12 4v12M6.5 10.5L12 16l5.5-5.5"/><path d="M5 20h14"/>', out: '<path d="M12 16V4M6.5 9.5L12 4l5.5 5.5"/><path d="M5 20h14"/>', cart: '<path d="M3 4h2.5l2 11h10.5l2-8H6.5"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>', receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>', dots: '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>', home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', hands: '<path d="M7 11l3-3a2 2 0 0 1 2.8 0l4.2 4.2"/><path d="M3 12l4 4 3 1 4-1 5-5"/><path d="M14 8l2-2 5 5"/>', users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.9.3 5 2.6 5 5.8"/>', user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>', brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>', party: '<path d="M4 20l5-14 9 9z"/><path d="M14 4v2M19 9h2M17 6l1.5-1.5M12 8c1-1 2-1 3 0"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>', smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>', swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>', chart: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7" rx="1"/><rect x="11" y="6" width="3" height="12" rx="1"/><rect x="16" y="13" width="3" height="5" rx="1"/>', compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="4" y="7" width="16" height="12" rx="2"/><path d="M16 13h.01"/>', split: '<path d="M5 12h14"/><circle cx="12" cy="6.5" r="1.4"/><circle cx="12" cy="17.5" r="1.4"/>', scale: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>', scroll: '<path d="M7 4h11a2 2 0 0 1 2 2v1h-3"/><path d="M17 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1h10v1a2 2 0 0 0 2 2"/><path d="M7 4a2 2 0 0 0-2 2v11M9 9h5M9 12.5h5"/>', archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>', pray: '<path d="M12 21V11c0-3 -1.5-6-1.5-8"/><path d="M12 11c0-3 1.5-6 1.5-8"/><path d="M10.5 3C8 6 6 9 6 13v3l-2 2v2h8M13.5 3C16 6 18 9 18 13v3l2 2v2h-8"/>', alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>', bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', alarm: '<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 1.5M4 5l3-2M20 5l-3-2"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', chat: '<path d="M4 18.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8z"/><path d="M8.5 9h7M8.5 12.5h4"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', moon: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17A8.5 8.5 0 0 0 12 3.5z" fill="currentColor"/>', lang: '<path d="M4 6h9M8.5 4v2M6 6c.5 3 2.5 6 6 7.5M11 6c-.5 3-2.5 6-6 7.5"/><path d="M13 20l3.5-8 3.5 8M14.2 17.3h4.6"/>', coins: '<ellipse cx="9" cy="7" rx="5" ry="2.5"/><path d="M4 7v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7"/><path d="M10 15.4c.6 1.2 2.6 2.1 5 2.1 2.8 0 5-1.1 5-2.5v-4c0-1.4-2.2-2.5-5-2.5"/>', star8: '<path d="M12 3l2.6 3.4 4.2-.6-.6 4.2L21 12l-3.4 2.6.6 4.2-4.2-.6L12 21l-2.6-3.4-4.2.6.6-4.2L3 12l3.4-2.6-.6-4.2 4.2.6z"/>', book: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13"/>', spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>', hourglass: '<path d="M7 3h10M7 21h10M8 3v3a4 4 0 0 0 4 4 4 4 0 0 0 4-4V3M8 21v-3a4 4 0 0 1 4-4 4 4 0 0 1 4 4v3"/>', upload: '<path d="M12 15V4M8 8l4-4 4 4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"/>', download: '<path d="M12 4v11M8 11l4 4 4-4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"/>', mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2M12 7v6M9.5 10.5L12 13l2.5-2.5"/>', rings: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10.5 5.5L12 4l1.5 1.5L12 7z"/>', star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>', pen: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>', bank: '<path d="M3 9l9-5 9 5M4 9h16M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>', cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5"/>', flame: '<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7.5 10 6 12.5 6 15a6 6 0 0 0 6 6z"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>', refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8M20 3v5h-5"/>', logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', chevron: '<path d="M15 6l-6 6 6 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>' };
const I = (n, z) => `<svg class="ic" width="${z || 18}" height="${z || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICN[n] || ''}</svg>`;
const ICON_G = '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const BELL = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v1.5"/><path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.8 2H4.7z" fill="currentColor" fill-opacity=".14"/><path d="M10 21h4"/></svg>';
const STAR = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 3.9 4.5-1.3-.9 4.6L22.5 11l-4.3 2.3.9 4.6-4.5-1.3L12 20.5l-2.6-3.9-4.5 1.3.9-4.6L1.5 11l4.3-2.8-.9-4.6 4.5 1.3z" fill="#E9B949"/></svg>';
const APP_ICON = name => `<img src="${name}" alt="" width="52" height="52" style="border-radius:12px">`;

// ---------- Quran & authentic hadith, each with its source ----------
const Q = {
  kataba: ['﴿يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا تَدَايَنتُم بِدَيْنٍ إِلَىٰ أَجَلٍ مُّسَمًّى فَاكْتُبُوهُ﴾', 'البقرة 282'],
  shahid: ['﴿وَاسْتَشْهِدُوا شَهِيدَيْنِ مِن رِّجَالِكُمْ﴾', 'البقرة 282'],
  qard: ['﴿مَّن ذَا الَّذِي يُقْرِضُ اللَّهَ قَرْضًا حَسَنًا فَيُضَاعِفَهُ لَهُ أَضْعَافًا كَثِيرَةً﴾', 'البقرة 245'],
  nadhira: ['﴿وَإِن كَانَ ذُو عُسْرَةٍ فَنَظِرَةٌ إِلَىٰ مَيْسَرَةٍ﴾', 'البقرة 280'],
  tasaddaq: ['﴿وَأَن تَصَدَّقُوا خَيْرٌ لَّكُمْ إِن كُنتُمْ تَعْلَمُونَ﴾', 'البقرة 280'],
  zakat: ['﴿خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا﴾', 'التوبة 103'],
  wasiya: ['﴿كُتِبَ عَلَيْكُمْ إِذَا حَضَرَ أَحَدَكُمُ الْمَوْتُ إِن تَرَكَ خَيْرًا الْوَصِيَّةُ لِلْوَالِدَيْنِ وَالْأَقْرَبِينَ بِالْمَعْرُوفِ﴾', 'البقرة 180'],
  qada: ['«إِنَّ خِيَارَكُمْ أَحْسَنُكُمْ قَضَاءً»', 'البخاري 2305'],
  samh: ['«رَحِمَ اللَّهُ رَجُلًا سَمْحًا إِذَا بَاعَ، وَإِذَا اشْتَرَى، وَإِذَا اقْتَضَى»', 'البخاري 2076'],
  nafs: ['«نَفْسُ الْمُؤْمِنِ مُعَلَّقَةٌ بِدَيْنِهِ حَتَّى يُقْضَى عَنْهُ»', 'الترمذي 1078'],
  anzara: ['«مَنْ أَنْظَرَ مُعْسِرًا، أَوْ وَضَعَ عَنْهُ، أَظَلَّهُ اللَّهُ فِي ظِلِّهِ»', 'مسلم 3006'],
  afw: ['﴿وَلْيَعْفُوا وَلْيَصْفَحُوا ۗ أَلَا تُحِبُّونَ أَن يَغْفِرَ اللَّهُ لَكُمْ﴾', 'النور 22'],
  sanabil: ['﴿مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ﴾', 'البقرة 261'],
  shukr: ['﴿لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ﴾', 'إبراهيم 7'],
  ada: ['«مَنْ أَخَذَ أَمْوَالَ النَّاسِ يُرِيدُ أَدَاءَهَا أَدَّى اللَّهُ عَنْهُ»', 'البخاري 2387']
};
const SRC = s => { const [b, n] = s.split(' '); const B = { 'البقرة': 'سورة البقرة', 'التوبة': 'سورة التوبة', 'النور': 'سورة النور', 'إبراهيم': 'سورة إبراهيم' }; return B[b] ? `${L(B[b])}، ${L('الآية')} ${n}` : `${L('رواه')} ${L(b)} (${n})`; };
const AY = q => AYAT() ? `<figure class="ayah"><span class="orn">${STAR}</span><blockquote lang="ar" dir="rtl">${q[0]}</blockquote><figcaption>${SRC(q[1])}</figcaption></figure>` : '';
const DUAS = [
  { ar: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ', src: 'الترمذي 3563' },
  { ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ', src: 'البخاري 6369' },
  { ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْمَأْثَمِ وَالْمَغْرَمِ', src: 'البخاري 832' }
];

// ---------- labels ----------
const GR = { fam: { l: 'العائلة', i: 'home', bg: '#FCE3EA', c: '#7A0F28' }, close: { l: 'المقربين', i: 'heart', bg: '#FBF0D2', c: '#7A5A0A' }, fr: { l: 'الصحاب', i: 'hands', bg: '#E1F3EA', c: '#0A4A37' }, oth: { l: 'آخرين', i: 'users', bg: 'var(--soft)', c: 'var(--blue)' } }, GK = Object.keys(GR);
const grpOf = p => GR[p && p.g] ? p.g : 'oth';
const ST = { in: { loan: 'سلفتو', work: 'خدمت ليه · مازال ما خلصني', bought: 'شرا مني بالكريدي', bill: 'خلصت عليه فاتورة', other: 'عندو ليا شي حاجة' }, out: { loan: 'تسلفت منو', work: 'خدم ليا · مازال ما خلصتو', bought: 'شريت منو بالكريدي', bill: 'خلص عليا فاتورة', other: 'عندي ليه شي حاجة' } };
const stOf = d => L(ST[d.dir][d.etype || 'loan'] || ST[d.dir].loan);
const PR = ['مستعجل', 'عادي', 'ماشي مزروب'], LK = ['غادي يخلص', 'غادي يتماطل', 'ما متيقنش', 'صعيب يرجع'], TM = ['قريب', 'حتى من بعد'];

// ---------- UI state ----------
const S = { scr: 'home', from: 'home', sort: 'prio', q: '', q2: '', dir: 'in', space: 'all', grp: 'all', sync: 'idle', syncMsg: '', user: null, gate: true, k: {}, det: null };
const app = $('app'), tabs = $('tabs'), layer = $('layer');

const AVC = [['#FDE2E4', '#9B2335'], ['#E2ECFD', '#1E3F86'], ['#E0F4EA', '#0F6B43'], ['#FFF0D6', '#8A5A00'], ['#EDE5FB', '#5B2E9A'], ['#DDF3F5', '#0E6670'], ['#FCE6F3', '#99246A'], ['#EAF2D9', '#4F6B12'], ['#FFE7DC', '#A1401A']];
const avc = p => { let h = 0; for (const c of (p.id || '') + (p.name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return AVC[h % AVC.length]; };
const av = (p, sz = 42) => { const [bg, c] = avc(p); return `<div class="av" style="width:${sz}px;height:${sz}px;border-radius:50%;background:${bg};color:${c};font-size:${Math.round(sz * .42)}px">${esc((String(p.name || '?').trim()[0]) || '?')}</div>`; };
const bizTag = d => { if (!isBiz(d)) return ''; const b = bizOf(d.biz); return `<span class="tag biz">${I('brief')} ${esc(b ? b.n : L('بيزنس'))}</span>`; };
const back = (to, l) => `<button class="back" data-go="${to}">${I('arrow')} ${l}</button>`;
const backTo = () => back(S.from || 'home', S.from === 'more' ? L('المزيد') : L('الرئيسية'));

// pickers: choices are always shown as a vertical list (Mouad's rule)
const PK = (key, label, ic, opts, cur, did, st) => {
  const c = opts.find(o => String(o[0]) === String(cur)) || opts[0];
  return `<div class="pk" data-pk="${key}"${did ? ` data-did="${did}"` : ''}${st ? ' data-st="1"' : ''}><button class="pkh" data-pkt="1"><span class="e">${I(ic)}</span><div class="t"><small>${label}</small><b class="pkv">${c[1]}</b></div><span class="pch">${I('down', 18)}</span></button><div class="pkl">${opts.map(o => `<button class="pko ${o[0] === c[0] ? 'on' : ''}" data-pko="${o[0]}"><span class="e">${o[2] || ''}</span><div class="t"><b>${o[1]}</b>${o[3] ? `<small>${o[3]}</small>` : ''}</div><span class="rd">${I('check', 14)}</span></button>`).join('')}${key === 'biz' && !did ? `<button class="pko add" data-act="newbz"><span class="e">${I('plus')}</span><div class="t"><b>${L('بيزنس جديد')}</b></div></button>` : ''}</div></div>`;
};
const OP = {
  dir: () => [['in', L('دين ليا'), '<span class="in">' + I('in') + '</span>', L('هو عندو ليا الفلوس')], ['out', L('دين عليا'), '<span class="out">' + I('out') + '</span>', L('أنا عندي ليه الفلوس')]],
  etype: () => [['loan', L('سلف'), I('cash'), L('عطيت ولا خديت فلوس')], ['work', L('خدمة'), I('brief'), L('خدمة ما تخلصاتش')], ['bought', L('شرية بالكريدي'), I('cart'), L('شرا ولا شريت بلا ما يتخلص')], ['bill', L('خلصة'), I('receipt'), L('خلّص فاتورة على شي حد')], ['other', L('حاجة أخرى'), I('dots'), '']],
  prio: () => PR.map((l, i) => [PRV[i], L(l), I('flag'), L(['خاصو يتخلص دغيا', 'فوقتو العادي', 'ماشي مزروب عليه'][i])]),
  like: () => LK.map((l, i) => [i, L(l), I(['check', 'clock', 'dots', 'alert'][i]), i === 3 ? L('كيمشي للأرشيف، برا الحساب') : '']),
  term: () => TM.map((l, i) => [i, L(l), I(i ? 'hourglass' : 'cal'), i ? L('بحال الوالد ولا الخو، برا الحساب') : L('كيدخل فالحساب')]),
  biz: () => [[0, L('شخصي'), I('user'), L('حياتي العادية')], ...BIZ().map(b => [b.id, esc(b.n), I('brief'), L('خدمة')])],
  grp: () => GK.map(k => [k, L(GR[k].l), I(GR[k].i), ''])
};
const SORTS = () => [['prio', L('الأهمية'), I('flag'), L('المستعجل هو الأول')], ['date', L('التاريخ'), I('cal'), L('القريب هو الأول')], ['amt', L('المبلغ'), I('cash'), L('الكبير هو الأول')], ['like', L('واش غادي يخلص'), I('smile'), L('لي غادي يخلص هو الأول')]];

// name suggestions: typing "ba" or "با" shows بابا
const LAT = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 't', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'd', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ch', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'd', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'ou', 'ي': 'i', 'ى': 'a', 'ة': 'a', 'ئ': 'i', 'ؤ': 'ou', 'ء': '' };
const lat = s => [...s].map(c => LAT[c] ?? c).join('').toLowerCase();
function nameSug(q) {
  q = q.trim(); if (!q) return '';
  const ql = q.toLowerCase();
  const r = people().filter(p => p.name !== q && (p.name.toLowerCase().includes(ql) || lat(p.name).startsWith(ql) || lat(p.name).replace(/ou/g, 'o').startsWith(ql) || lat(p.name).replace(/ou/g, 'u').startsWith(ql))).slice(0, 5);
  return r.length ? `<div class="sug">${r.map(p => `<button data-name="${p.id}">${av(p, 34)}<div class="t"><b>${esc(p.name)}</b><small>${L(GR[grpOf(p)].l)}${p.phone ? ' · ' + esc(p.phone) : ''}</small></div></button>`).join('')}</div>` : '';
}

// ---------- rendering ----------
function debtRow(d) {
  const [st, sc] = status(d), p = personOf(d), pr = prioI(d), np = npDate(d);
  return `<button class="card row item ${pr === 2 ? 'dim' : ''}" data-det="${d.id}">${av(p)}
  <div style="flex:1"><div class="row" style="gap:5px;flex-wrap:wrap"><b>${esc(p.name)}</b><span class="tag p${pr}">${L(PR[pr])}</span>${bizTag(d)}${st ? `<span class="tag ${sc}">${st}</span>` : ''}</div><div class="mut">${stOf(d)}${np ? ' · ' + fdate(np) : ''}${d.note ? ' · ' + esc(d.note) : ''}</div></div>
  <div style="text-align:end"><div class="num ${d.dir} ${sc === 'lt' ? 'late' : ''}" style="font-weight:700">${fmt(left(d) || d.amount)}</div><div class="mut" style="font-size:11.5px">${d.cur !== DB.settings.cur ? d.cur : L(LK[d.like || 0])}</div></div></button>`;
}
function syncBadge() {
  if (!cloudReady()) return '';
  if (!S.user) return `<button class="sync linkbtn" data-go="settings"><i style="background:var(--mut)"></i>${L('ما مربوطش')}</button>`;
  const map = { idle: ['ok', 'محفوظ'], ok: ['ok', 'محفوظ'], busy: ['busy', 'كيتزامن…'], err: ['err', 'ما تزامنش'], off: ['busy', 'بلا أنترنيت'] };
  const [c, k] = map[S.sync] || map.idle;
  return `<span class="sync ${c}"><i></i>${L(k)}</span>`;
}

const V = {
  home() {
    const cur = DB.settings.cur, a = openDebts(), now = a.filter(d => !d.term), long = a.filter(d => d.term), src = DB.settings.showLong ? a : now;
    const sum = dir => src.filter(d => d.dir === dir && d.cur === cur).reduce((s, d) => s + left(d), 0);
    const today = todayISO(), wk = addDays(today, 7);
    const late = now.filter(d => status(d)[1] === 'lt'), soon = now.filter(d => { const n = npDate(d); return n && n >= today && n <= wk; });
    const base = allDebts().filter(d => !isLost(d) && !d.term && d.cur === cur), tot = base.reduce((s, d) => s + Number(d.amount), 0), pd = base.reduce((s, d) => s + Math.min(d.amount, paid(d)), 0), pct = tot ? Math.round(pd / tot * 100) : 0;
    const by = { prio: (x, y) => prioI(x) - prioI(y) || (npDate(x) || '9') .localeCompare(npDate(y) || '9'), amt: (x, y) => left(y) - left(x), like: (x, y) => (x.like || 0) - (y.like || 0), date: (x, y) => (npDate(x) || '9').localeCompare(npDate(y) || '9') };
    const q = S.q.trim().toLowerCase();
    const list = src.filter(d => !q || (personOf(d).name + ' ' + (d.note || '') + ' ' + d.amount + ' ' + (personOf(d).phone || '') + ' ' + (d.witness ? d.witness.name : '')).toLowerCase().includes(q)).sort(by[S.sort] || by.prio);
    const nb = late.length + soon.length;
    const others = [...new Set(a.map(d => d.cur))].filter(c => c !== cur);
    let html = `<div class="row between"><div><h1>${L('دين')}</h1><div class="mut" style="font-size:12.5px;margin-top:2px">${fdate(today)}${hijri() ? ' · ' + hijri() : ''}</div></div><div class="row" style="gap:8px">${syncBadge()}<button class="bell" data-act="notif" aria-label="${L('التنبيهات')}">${BELL}${nb ? `<span class="badge ${late.length ? 'red' : ''}">${nb}</span>` : ''}</button></div></div>
    <div class="hero"><div class="g"><div><div style="opacity:.8;font-size:13px">${L('ليك عند الناس')}</div><b class="num">${fmt(sum('in'))}</b></div><div><div style="opacity:.8;font-size:13px">${L('عليك')}</div><b class="num" style="color:var(--gold)">${fmt(sum('out'))}</b></div></div>
    ${others.length ? `<div style="font-size:12px;opacity:.8;margin-top:6px">${L('عملات أخرى:')} ${others.map(c => { const n = a.filter(d => d.cur === c).reduce((s, d) => s + (d.dir === 'in' ? 1 : -1) * left(d), 0); return `<span class="num">${fmt(n)} ${c}</span>`; }).join(' · ')}</div>` : ''}
    ${tot ? `<div style="margin-top:12px;font-size:12.5px;opacity:.85">${L('تخلص {p}% من كل الديون', { p: pct })}</div><div class="bar" style="background:#ffffff2a;margin-top:6px"><i style="width:${pct}%"></i></div>` : ''}
    ${long.length ? `<button class="pl" data-act="long">${DB.settings.showLong ? L('كتشوف كلشي، حتى الديون الطويلة · خبيهم') : L('{n} ديون "حتى من بعد" ما داخلينش ف الحساب · بينهم', { n: long.length })}</button>` : ''}</div>`;
    if (!allDebts().length) html += `<div class="card empty"><h2>${L('مرحبا ف دين')}</h2><div class="mut" style="margin:6px 0 12px">${L('زيد أول دين بالزر + لتحت، ولا قولو بالصوت.')}</div><button class="prim" data-act="add">${L('زيد أول دين')}</button></div>`;
    if (ISL()) {
      const dm = duaMeta(), di = dm.i, du = DUAS[di], n = (DB.meta.duaN || [])[di] || 0, ist = istToday();
      html += `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="row between"><b style="font-size:14px">${L('أدعية اليوم')}</b><span class="mut" style="font-size:12.5px">${L('قريتي {a} من {b} اليوم', { a: dm.t.filter(Boolean).length, b: DUAS.length })}</span></div>
      <div class="row" style="gap:6px">${DUAS.map((x, i) => `<i style="flex:1;height:6px;border-radius:4px;background:${dm.t[i] ? '#E9B949' : 'var(--line)'}"></i>`).join('')}</div>
      <div class="dua" lang="ar" dir="rtl">${du.ar}</div><small>${SRC(du.src)}</small>
      <div class="row between"><span class="mut" style="font-size:12.5px">${L('هاد الدعاء قريتيه {n} مرات فالمجموع', { n })}</span><button class="chip on" data-act="dua">${I('check', 16)} ${L('قريتو')}</button></div></div>
      <div class="card row between"><div><b>${L('الاستغفار')}</b><div class="mut">${L('أستغفر الله وأتوب إليه')} · ${L('اليوم')} <span class="num">${ist}</span> / 100</div></div><button class="ring num" data-act="istg">${ist}</button></div>`;
    }
    if (!now.some(d => d.dir === 'out') && long.some(d => d.dir === 'out')) html += `<div class="card" style="background:linear-gradient(135deg,#FFF6DD,#FBEBC0);color:#14201B"><b>${I('party')} ${L('خلصتي كل الديون القريبة لي عليك')}</b><div style="font-size:13.5px;margin:4px 0 10px">${L('دابا وقت الديون "حتى من بعد":')} ${long.filter(d => d.dir === 'out').map(d => esc(personOf(d).name) + ' <span class="num">' + fmt(left(d)) + '</span>').join('، ')}</div><button class="dbtn" data-go="archive">${L('شوف الأرشيف')}</button></div>`;
    if (allDebts().length) {
      html += `<div class="row between"><div class="row" style="gap:8px"><h2>${L('الديون المفتوحة')}</h2><span class="cnt">${list.length}</span></div><div class="row" style="gap:8px;position:relative"><button class="ib ${S.so ? 'on' : ''}" data-act="sortm" aria-label="${L('رتّب')}">${I('swap', 19)}</button><button class="ib ${S.qo || S.q ? 'on' : ''}" data-act="srch" aria-label="${L('قلّب')}">${I('search', 19)}</button>
      ${S.so ? `<div class="menu"><div class="mh">${L('رتّب حسب')}</div>${SORTS().map(o => `<button class="pko ${S.sort === o[0] ? 'on' : ''}" data-sort="${o[0]}"><span class="e">${o[2]}</span><div class="t"><b>${o[1]}</b><small>${o[3]}</small></div><span class="rd">${I('check', 14)}</span></button>`).join('')}</div>` : ''}</div></div>
      ${S.qo || S.q ? `<div class="sbox"><span class="mut">${I('search', 18)}</span><input id="hq" placeholder="${L('قلّب: سمية، مبلغ، ملاحظة، تيليفون…')}" value="${esc(S.q)}"><button data-act="sclose" aria-label="${L('سد')}">${I('x', 16)}</button></div>` : ''}
      ${list.map(debtRow).join('') || `<div class="card mut">${L('ما كاين والو. الحمد لله.')}</div>`}`;
    }
    return html;
  },
  debts() {
    const sp = d => S.space === 'all' || (S.space === 'perso' ? !isBiz(d) : isBiz(d) && (d.biz || 'b0') === S.space);
    const all = openDebts().filter(sp), l = all.filter(d => d.dir === S.dir), cnt = x => all.filter(d => d.dir === x && d.cur === DB.settings.cur).reduce((a, d) => a + left(d), 0);
    const done = allDebts().filter(d => left(d) <= 0 && d.dir === S.dir && sp(d) && !d.archived).sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0)).slice(0, 10);
    const spaces = [['all', L('الكل'), I('grid'), L('شخصي وكل البيزنسات')], ['perso', L('شخصي'), I('user'), L('حياتي العادية')], ...BIZ().map(b => [b.id, esc(b.n), I('brief'), L('بيزنس')])];
    return `<h1>${L('الديون')}</h1>
    <div class="seg"><button class="in ${S.dir === 'in' ? 'on' : ''}" data-dir="in">${L('ليك')} <span class="num">${fmt(cnt('in'))}</span></button><button class="out ${S.dir === 'out' ? 'on' : ''}" data-dir="out">${L('عليك')} <span class="num">${fmt(cnt('out'))}</span></button></div>
    ${PK('space', L('شنو بغيتي تشوف؟'), 'grid', spaces, S.space, '', 1)}
    ${S.dir === 'in' ? AY(Q.anzara) : AY(Q.nafs)}
    <div class="card row between"><span class="mut">${S.dir === 'in' ? L('مجموع لي ليك') : L('مجموع لي عليك')} · ${L('{n} ديون', { n: l.length })}</span><b class="num ${S.dir}" style="font-size:20px">${fmt(cnt(S.dir))}</b></div>
    ${l.sort((a, b) => prioI(a) - prioI(b) || (npDate(a) || '9').localeCompare(npDate(b) || '9')).map(debtRow).join('') || `<div class="card mut">${L('ما كاين والو هنا.')}</div>`}
    ${done.length ? `<h2>${L('تخلصو')} ${I('check')}</h2>${done.map(debtRow).join('')}` : ''}
    <div class="mut" style="text-align:center">${L('الديون "حتى من بعد" و"صعيب يرجعو" والمؤرشفين كاينين ف الأرشيف.')}</div>`;
  },
  people() {
    const q = S.q2.trim().toLowerCase();
    const ps = people().filter(p => !q || p.name.toLowerCase().includes(q) || lat(p.name).startsWith(q) || (p.phone || '').includes(q));
    const net = p => allDebts().filter(d => d.personId === p.id && !isLost(d) && d.cur === DB.settings.cur).reduce((x, d) => x + (d.dir === 'in' ? 1 : -1) * left(d), 0);
    const card = p => { const n = allDebts().filter(d => d.personId === p.id).length, v = net(p); return `<button class="card row item" data-person="${p.id}">${av(p)}<div style="flex:1"><b>${esc(p.name)}</b><div class="mut">${L('{n} معاملات', { n })}${p.phone ? ' · ' + I('phone', 14) : ''}</div></div><div class="num ${v >= 0 ? 'in' : 'out'}" style="font-weight:700">${v > 0 ? '+' : ''}${fmt(v)}</div></button>`; };
    const groups = S.grp === 'all' ? GK : [S.grp];
    const opts = [['all', L('الكل'), I('grid'), L('{n} أشخاص', { n: ps.length })], ...GK.map(k => [k, L(GR[k].l), I(GR[k].i), L('{n} أشخاص', { n: ps.filter(p => grpOf(p) === k).length })])];
    return `<div class="row between"><h1>${L('الناس')}</h1>${syncBadge()}</div><input class="field" id="q2" placeholder="${L('قلب بالسمية ولا التيليفون…')}" value="${esc(S.q2)}" autocomplete="off">
    ${PK('grp', L('اللائحة'), 'users', opts, S.grp, '', 1)}
    ${groups.map(k => { const m = ps.filter(p => grpOf(p) === k); if (!m.length) return S.grp === 'all' ? '' : `<div class="card mut">${L('ما كاين حتى واحد هنا. ف صفحة الشخص تقدر تبدل اللائحة ديالو.')}</div>`;
      const n = m.reduce((a, p) => a + net(p), 0);
      return `<div class="row between" style="margin-top:4px"><h2>${I(GR[k].i)} ${L(GR[k].l)}</h2><span class="num ${n >= 0 ? 'in' : 'out'}" style="font-weight:700;font-size:14px">${n > 0 ? '+' : ''}${fmt(n)}</span></div>${m.map(card).join('')}`; }).join('')}
    ${!people().length ? `<div class="card mut empty">${L('ملي تزيد دين، الشخص كيتزاد هنا بوحدو.')}</div>` : ''}`;
  },
  person() {
    const p = DB.people[S.pid]; if (!p || p.deleted) { S.scr = 'people'; return V.people(); }
    const l = allDebts().filter(d => d.personId === p.id).sort((a, b) => (left(b) > 0) - (left(a) > 0) || b.date.localeCompare(a.date));
    const n = l.filter(d => !isLost(d) && d.cur === DB.settings.cur).reduce((a, d) => a + (d.dir === 'in' ? 1 : -1) * left(d), 0), g = GR[grpOf(p)], log = [];
    l.forEach(d => { log.push({ t: stOf(d), d: d.date, a: fmt(d.amount) + ' ' + d.cur, c: '', dot: d.dir === 'in' ? '#3A6FC4' : '#E9B949', id: d.id }); (d.pays || []).forEach(x => log.push({ t: x.sadaqa ? L('سامحتي (صدقة)') : L('خلصة'), d: x.d, a: '−' + fmt(x.a), c: 'in', dot: '#2E9B6A', id: d.id })); });
    log.sort((a, b) => a.d < b.d ? 1 : -1);
    return `${back('people', L('الناس'))}
    <div class="row">${av(p, 60)}<div style="flex:1"><h1 style="font-size:26px">${esc(p.name)}</h1><div class="mut">${n > 0 ? L('كيتسالك') : n < 0 ? L('كتسالو') : L('ما بيناتكم والو')}</div></div><div class="num ${n >= 0 ? 'in' : 'out'}" style="font-size:22px;font-weight:700">${fmt(Math.abs(n))}</div></div>
    ${PK('pgrp', L('اللائحة'), g.i, OP.grp(), grpOf(p), p.id)}
    ${S.editP ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><input class="field" id="pnm" value="${esc(p.name)}" aria-label="${L('السمية')}"><div class="row"><input class="field" id="pph" inputmode="tel" dir="ltr" placeholder="06…" value="${esc(p.phone || '')}" aria-label="${L('التيليفون')}" style="flex:1">${'contacts' in navigator ? `<button class="ghost" data-act="pickForPerson" aria-label="${L('ختار من الكونطاكت')}">${I('user')}</button>` : ''}</div><button class="prim" data-act="saveP">${L('سجل')}</button></div>`
      : p.phone ? `<div class="card row between"><div><div class="mut">${L('التيليفون')}</div><b class="num" dir="ltr">${esc(p.phone)}</b></div><div class="row" style="gap:6px"><a class="chip" style="background:var(--soft);color:var(--blue);text-decoration:none;display:grid;place-items:center" href="tel:${esc(p.phone.replace(/\s/g, ''))}">${I('phone')} ${L('عيط')}</a><a class="chip" style="background:#DDF3E7;color:#11663F;text-decoration:none;display:grid;place-items:center" href="https://wa.me/${waNumber(p.phone)}" target="_blank" rel="noopener">${I('chat')} ${L('واتساب')}</a></div></div>`
      : `<button class="ghost" data-act="editP">+ ${L('زيد التيليفون')}</button>`}
    ${LOVE.partner && !partnerPid() ? `<button class="ghost" data-lovelink="${p.id}">${I('rings')} ${L('هادي {n} ف حب؟ اربطها', { n: esc(LOVE.partner.name) })}</button>` : ''}
    ${l.length ? `<div class="mut">${L('ضغطة وحدة على أي حاجة كتبدلها. المبلغ كتكتبو نيشان.')}</div>` : ''}
    ${l.map(d => { const [st, sc] = status(d); return `<div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div class="row between"><b>${stOf(d)}</b><span class="row" style="gap:6px">${st ? `<span class="tag ${sc}">${st}</span>` : ''}<span class="mut">${fdate(d.date)}</span></span></div>
      ${d.note ? `<div class="mut">${esc(d.note)}</div>` : ''}
      <label class="row"><span class="mut">${L('المبلغ الأصلي')}</span><input class="amt num" inputmode="decimal" value="${d.amount}" data-amt="${d.id}"><span class="mut">${d.cur}</span></label>
      <div class="bar"><i style="width:${Math.min(100, Math.round(paid(d) / d.amount * 100))}%"></i></div><div class="mut num">${L('خلص {a} · باقي {b}', { a: fmt(paid(d)), b: fmt(left(d)) })}${d.due ? ' · ' + L('الأجل') + ' ' + fdate(d.due) : ''}</div>
      <div class="pks">${PK('prio', L('الأهمية'), 'flag', OP.prio(), d.prio || 'normal', d.id)}${PK('like', L('واش غادي يخلص؟'), 'smile', OP.like(), d.like || 0, d.id)}${PK('term', L('إمتى؟'), 'cal', OP.term(), d.term || 0, d.id)}${PK('biz', L('شخصي ولا خدمة؟'), 'brief', OP.biz(), isBiz(d) ? (d.biz || 'b0') : 0, d.id)}</div>
      <div class="acts">${left(d) > 0 ? `<button class="prim" data-det="${d.id}" data-focus="pay">+ ${L('خلصة')}</button>` : `<div class="mut" style="text-align:center;align-self:center">${I('check')} ${L('تخلص كامل')}</div>`}<button class="ghost" data-det="${d.id}">${L('التفاصيل')}</button></div></div>`; }).join('')}
    <button class="ghost" data-act="addFor">+ ${L('دين جديد مع {n}', { n: esc(p.name) })}</button>
    ${log.length ? `<h2>${L('كل المعاملات بيناتكم')}</h2><div class="card" style="padding:2px 14px">${log.map(x => `<button class="log" style="width:100%;text-align:start" data-det="${x.id}"><span class="dot" style="background:${x.dot}"></span><div style="flex:1"><div>${x.t}</div><div class="mut" style="font-size:12px">${fdate(x.d)}</div></div><div class="num ${x.c}" style="font-weight:700">${x.a}</div></button>`).join('')}</div>` : ''}
    <div class="acts"><button class="ghost" data-act="editP">${L('بدل السمية ولا التيليفون')}</button><button class="ghost red" data-act="delP">${S.delP ? L('متأكد؟ مسح') : L('مسح الشخص')}</button></div>
    ${S.delP && l.length ? `<div class="mut danger" style="text-align:center">${L('غادي يتمسحو حتى {n} ديون ديالو.', { n: l.length })}</div>` : ''}`;
  },
  more() {
    const it = (k, ic, tx, s) => `<button class="card row item" data-go="${k}"><span class="e">${I(ic)}</span><div style="flex:1"><b>${tx}</b><div class="mut">${s}</div></div><span class="chv">${I('chevron')}</span></button>`;
    return `<h1>${L('المزيد')}</h1>${it('stats', 'chart', L('الإحصائيات'), L('آخر 6 شهور، شخصي ولا خدمة'))}${it('plan', 'compass', L('خطة الخلاص'), L('إمتى تكون بلا ديون'))}${it('budget', 'wallet', L('الميزانية'), L('المدخول، المصاريف، والحوايج لي كتجمع ليهم'))}${it('split', 'split', L('قسم الفاتورة'), L('قسم مبلغ على بزاف ديال الناس'))}${ISL() ? it('zakat', 'scale', L('الزكاة'), L('حساب الزكاة مع الديون')) + it('will', 'scroll', L('الوصية'), L('رسالة مرتبة لأهلك')) : ''}${it('archive', 'archive', L('الأرشيف'), L('الطويلة، صعيب يرجعو، والمؤرشفين'))}${it('settings', 'gear', L('الإعدادات'), L('اللغة، الإشعارات، تطبيقاتي'))}
    <button class="don" data-act="don" style="width:100%;text-align:start"><span class="dic">${I('pray', 28)}</span><div style="flex:1"><b>${L('ساهم فاستمرار التطبيقات')}</b><small>${L('بلا إشهارات، بفضل دعمكم')}</small></div><span class="dbtn">${L('تبرّع')}</span></button>`;
  },
  stats() {
    const cur = DB.settings.cur, D = allDebts().filter(d => d.cur === cur), ms = [];
    for (let i = 5; i >= 0; i--) { const k = addMonths(todayISO().slice(0, 8) + '01', -i).slice(0, 7); ms.push({ k, l: monthName(k + '-01').slice(0, 4), in: 0, out: 0, back: 0 }); }
    D.forEach(d => { const m = ms.find(x => x.k === d.date.slice(0, 7)); if (m) m[d.dir] += Number(d.amount); (d.pays || []).forEach(p => { const x = ms.find(y => y.k === (p.d || '').slice(0, 7)); if (x && d.dir === 'in') x.back += Number(p.a); }); });
    const mx = Math.max(1, ...ms.map(m => Math.max(m.in, m.out)));
    const tot = fn => { const l = D.filter(d => fn(d) && !isLost(d)); return { in: l.filter(d => d.dir === 'in').reduce((a, d) => a + left(d), 0), out: l.filter(d => d.dir === 'out').reduce((a, d) => a + left(d), 0) }; };
    const pe = tot(d => !isBiz(d)), bzs = BIZ().map(b => ({ b, t: tot(d => isBiz(d) && (d.biz || 'b0') === b.id) }));
    const per = {}; D.filter(d => d.dir === 'in').forEach(d => { per[d.personId] = (per[d.personId] || 0) + left(d); });
    const top = Object.entries(per).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const backAmt = D.filter(d => d.dir === 'in').reduce((a, d) => a + paid(d), 0), lent = D.filter(d => d.dir === 'in').reduce((a, d) => a + Number(d.amount), 0);
    const sadaqa = D.reduce((a, d) => a + (d.pays || []).filter(x => x.sadaqa).reduce((b, x) => b + Number(x.a), 0), 0);
    const card = (ic, n, v) => `<div class="card"><div class="mut">${ic} ${n}</div><div class="num in" style="font-weight:700">+${fmt(v.in)}</div><div class="num out" style="font-weight:700">−${fmt(v.out)}</div></div>`;
    return `${backTo()}<h1>${L('الإحصائيات')}</h1>
    <div class="card"><div class="row between"><b>${L('آخر 6 شهور')} · ${cur}</b><span class="mut"><span style="color:#3A6FC4">●</span> ${L('سلفت')} · <span style="color:#E9B949">●</span> ${L('تسلفت')}</span></div>
    <div class="chart">${ms.map(m => `<div class="c"><div class="bs"><i style="height:${m.in / mx * 110}px;background:#3A6FC4" title="${fmt(m.in)}"></i><i style="height:${m.out / mx * 110}px;background:#E9B949" title="${fmt(m.out)}"></i></div><span class="mut" style="font-size:11px">${m.l}</span></div>`).join('')}</div></div>
    <div class="g2">${card(I('user'), L('شخصي'), pe)}${bzs.map(x => card(I('brief'), esc(x.b.n), x.t)).join('')}</div>
    <div class="card"><div class="kv"><span>${L('رجعو ليك من لي سلفتي')}</span><b class="num">${lent ? Math.round(backAmt / lent * 100) : 0}%</b></div><div class="kv"><span>${L('ديون مفتوحة')}</span><b class="num">${openDebts().length}</b></div><div class="kv"><span>${L('متأخرين')}</span><b class="num late">${openDebts().filter(d => status(d)[1] === 'lt').length}</b></div><div class="kv"><span>${L('صعيب يرجعو')}</span><b class="num">${fmt(D.filter(isLost).reduce((a, d) => a + left(d), 0))}</b></div>${sadaqa ? `<div class="kv"><span>${L('سامحتي (صدقة)')}</span><b class="num">${fmt(sadaqa)}</b></div>` : ''}</div>
    ${top.length ? `<div class="card"><b>${L('كتر واحد عندو ليك')}</b>${top.map(([id, v]) => `<div class="kv"><span>${esc((DB.people[id] || {}).name || '؟')}</span><b class="num in">${fmt(v)}</b></div>`).join('')}</div>` : ''}`;
  },
  plan() {
    const P = DB.settings.plan || {};
    return `${backTo()}<h1>${L('خطة الخلاص')}</h1><div class="mut">${L('شحال تقدر تعطي كل شهر للديون، ونوريك إمتى تكون بلا ديون.')}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="g2"><label><div class="lbl">${L('المدخول ف الشهر')}</div><input class="field num pl-in" id="pinc" inputmode="decimal" value="${P.income || ''}" placeholder="0"></label><label><div class="lbl">${L('المصاريف الثابتة')}</div><input class="field num pl-in" id="pfix" inputmode="decimal" value="${P.fixed || ''}" placeholder="0"></label></div>
    <label><div class="lbl">${L('ولا شحال بغيتي تعطي بالضبط (اختياري)')}</div><input class="field num pl-in" id="pex" inputmode="decimal" value="${P.extra || ''}" placeholder="0"></label>
    <div class="row between"><span class="mut">${L('لي غادي يمشي للديون')}</span><b class="num" id="ppool">0</b></div></div><div id="pres"></div>`;
  },
  budget() {
    S.bm = S.bm || todayISO().slice(0, 7); S.bty = S.bty || 'exp';
    const B = (DB.settings.budget || []).filter(x => x.m === S.bm), inc = B.filter(x => x.ty === 'inc').reduce((a, x) => a + x.a, 0), exp = B.filter(x => x.ty === 'exp').reduce((a, x) => a + x.a, 0), lft = inc - exp;
    const goals = DB.settings.goals || [], cur = DB.settings.cur;
    const partner = LOVE.partner ? esc(LOVE.partner.name) : '';
    return `${backTo()}<h1>${L('الميزانية')}</h1>
    <div class="row between"><button class="ib" data-bm="-1" aria-label="${L('الشهر لي فات')}">${I('chevron')}</button><b>${monthName(S.bm + '-01', true)}</b><button class="ib" data-bm="1" aria-label="${L('الشهر الجاي')}" style="transform:scaleX(-1)">${I('chevron')}</button></div>
    <div class="card"><div class="row between" style="margin:2px 0 6px"><div class="num" style="font-size:26px;font-weight:700">${fmt(lft)} <span style="font-size:13px">${L('باقي')}</span></div><div class="mut num">${L('من {a}', { a: fmt(inc) })}</div></div><div class="bar" style="height:10px"><i style="width:${inc ? Math.max(0, Math.round(lft / inc * 100)) : 0}%"></i></div>
    ${!inc ? `<div class="mut" style="margin-top:8px">${L('زيد المدخول ديال هاد الشهر باش نحسبو.')}</div>` : lft < inc * .1 ? `<div class="mut" style="margin-top:8px">${I('alert')} ${L('باقي قليل. شوف شي مصروف تقدر تنقصو.')}</div>` : `<div class="mut" style="margin-top:8px">${I('bulb')} ${L('إلا خبيتي {a} (20%)، تقدر تزيدها للديون ولا للحوايج.', { a: fmt(lft * .2) + ' ' + curName(cur) })}</div>`}
    ${inc ? `<button class="linkbtn" data-act="btoplan">${L('استعمل هاد الأرقام ف خطة الخلاص')} ${I('arrow', 14)}</button>` : ''}</div>
    ${B.length ? `<div class="card" style="padding:2px 14px">${B.map(x => `<div class="kv"><span>${x.ty === 'inc' ? '+' : '−'} ${esc(catName(x))}${x.n ? ' · ' + esc(x.n) : ''}</span><span class="row" style="gap:8px"><b class="num ${x.ty === 'inc' ? 'in' : 'out'}">${fmt(x.a)}</b><button aria-label="${L('مسح')}" data-bdel="${x.id}" class="mut">${I('x')}</button></span></div>`).join('')}</div>` : ''}
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="seg"><button class="${S.bty !== 'inc' ? 'on' : ''}" data-bty="exp">${L('مصروف')}</button><button class="${S.bty === 'inc' ? 'on' : ''}" data-bty="inc">${L('مدخول')}</button></div>
    ${PK('bcat', L('الصنف'), 'grid', CATS[S.bty].map((c, i) => [i, L(c), '', '']), S.bcat || 0, '', 0)}
    <div class="row"><input class="field num" id="ba" inputmode="decimal" placeholder="${L('المبلغ')}" style="flex:1"><input class="field" id="bn" placeholder="${L('ملاحظة')}" style="flex:1"></div><button class="prim" data-act="badd">${L('زيد')}</button></div>
    <h2>${I('target')} ${L('حوايج كنجمع ليهم')}</h2>
    ${goals.map(g => `<div class="card goal"><div class="row between"><b>${esc(g.n)}</b>${g.shared ? `<span class="tag" style="background:#FCE3EA;color:#7A0F28">${partner ? L('مشترك مع {n}', { n: partner }) : L('مشترك')}</span>` : `<span class="tag p1">${L('ديالي')}</span>`}</div><div class="bar"><i style="width:${Math.min(100, Math.round(g.have / g.need * 100))}%"></i></div><div class="row between"><span class="mut num">${fmt(g.have)} / ${fmt(g.need)}</span><span class="row" style="gap:6px"><input class="field num" data-gadd="${g.id}" inputmode="decimal" placeholder="+" style="width:84px;padding:8px"><button class="mut" data-gdel="${g.id}" aria-label="${L('مسح')}">${I('x')}</button></span></div></div>`).join('') || `<div class="mut">${L('مثلا: تيليفون جديد، عمرة، فرن للدار…')}</div>`}
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="row"><input class="field" id="gn" placeholder="${L('حاجة جديدة…')}" style="flex:1"><input class="field num" id="gv" inputmode="decimal" placeholder="${L('الثمن')}" style="width:110px"></div>
    ${PK('gsh', L('ديال شكون؟'), 'users', [[0, L('ديالي'), I('user'), ''], [1, partner ? L('مشترك مع {n}', { n: partner }) : L('مشترك'), I('rings'), '']], S.gsh || 0, '', 0)}<button class="ghost" data-act="gadd">+ ${L('زيد حاجة')}</button></div>`;
  },
  split() {
    return `${backTo()}<h1>${L('قسم الفاتورة')}</h1><div class="mut">${L('خلصتي على الجماعة؟ كتب المبلغ والسميات، وكل واحد كيتزاد عليه الدين ديالو.')}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><label><div class="lbl">${L('المبلغ الكامل')}</div><input class="field num sp-in" id="sa" inputmode="decimal" placeholder="0"></label>
    <label><div class="lbl">${L('السميات (وحدة ف كل سطر)')}</div><textarea class="field sp-in" id="sn" rows="4"></textarea></label>
    <label class="row"><input type="checkbox" id="sme" class="sp-in" checked> <span>${L('أنا معاهم ف القسمة')}</span></label>
    <input class="field" id="snote" placeholder="${L('على أشنو؟ (عشا، كادو…)')}"><div class="row between"><span class="mut">${L('كل واحد')}</span><b class="num" id="sres">0</b></div><button class="prim" data-act="split">${L('زيد الديون')}</button></div>`;
  },
  zakat() {
    const cur = DB.settings.cur, Z = DB.settings.zakat || {}, recv = openDebts().filter(d => d.dir === 'in' && d.cur === cur && (d.like || 0) < 2);
    return `${backTo()}<h1>${L('الزكاة')}</h1>${AY(Q.zakat)}<div class="mut">${L('الديون لي ترجى ترجع كتدخل ف الزكاة، ولي عليك كتنقص.')}</div>
    <div class="card zk" style="display:flex;flex-direction:column;gap:8px"><label><div class="lbl">${L('الفلوس لي عندك (كاش + بنك)')}</div><input class="field num" id="zc" inputmode="decimal" value="${Z.cash || ''}" placeholder="0"></label>
    <label><div class="lbl">${L('قيمة الذهب والفضة')}</div><input class="field num" id="zg" inputmode="decimal" value="${Z.gold || ''}" placeholder="0"></label>
    ${recv.length ? `<div class="lbl">${L('ديون ليك وترجى ترجع')}</div>${recv.map(d => `<label class="row"><input type="checkbox" class="zr" value="${left(d)}" checked> <span style="flex:1">${esc(personOf(d).name)}</span><span class="num">${fmt(left(d))}</span></label>`).join('')}` : ''}
    <label class="row"><input type="checkbox" id="zo" ${Z.owe === false ? '' : 'checked'}> <span>${L('نقص الديون لي عليا')} (<span class="num">${fmt(openDebts().filter(d => d.dir === 'out' && !d.term && d.cur === cur).reduce((a, d) => a + left(d), 0))}</span>)</span></label>
    <label><div class="lbl">${L('ثمن غرام الذهب اليوم')} (${cur})</div><input class="field num" id="zp" inputmode="decimal" value="${Z.gp || ''}" placeholder="0"></label></div>
    <div class="card" id="zres"></div>`;
  },
  archive() {
    const all = allDebts().filter(d => left(d) > 0), long = all.filter(d => d.term && !d.archived && !isLost(d)), lost = all.filter(d => isLost(d) && !d.archived), arc = allDebts().filter(d => d.archived);
    const row = d => `<button class="up" data-det="${d.id}"><b style="flex:1">${esc(personOf(d).name)}</b><span class="num ${d.dir}">${fmt(left(d))}</span></button>`;
    return `${backTo()}<h1>${L('الأرشيف')}</h1>
    <div class="card" style="background:light-dark(#FBF3E0,#2A2A3A)"><b>${L('حتى من بعد')}</b><div class="mut" style="margin:4px 0 8px">${L('ماشي داخلين ف الحساب الكبير. غادي نفكروك بيهم ملي تخلص الديون الأخرى.')}</div>${long.map(row).join('') || `<div class="mut">${L('والو')}</div>`}</div>
    <div class="card"><b>${L('صعيب يرجعو')}</b><div class="mut" style="margin:4px 0 8px">${L('خارجين من الحساب باش تبقى مرتاح. تقدر تسامح فيهم.')}</div>${lost.length ? AY(Q.afw) : ''}
    ${lost.map(d => `<div class="row" style="padding:8px 0"><button style="flex:1;text-align:start" data-det="${d.id}"><b>${esc(personOf(d).name)}</b></button><span class="num">${fmt(left(d))}</span>${d.dir === 'in' ? `<button class="chip on" data-forgive="${d.id}">${L('سامح')}</button>` : ''}</div>`).join('') || `<div class="mut">${L('والو')}</div>`}</div>
    <div class="card"><b>${L('مؤرشفين')}</b>${arc.map(row).join('') || `<div class="mut">${L('والو')}</div>`}</div>`;
  },
  will() {
    const a = openDebts().concat(allDebts().filter(d => (d.term || isLost(d)) && left(d) > 0 && !d.archived)).filter((d, i, arr) => arr.indexOf(d) === i);
    const me = (S.user && S.user.user_metadata && S.user.user_metadata.full_name) || '';
    const line = d => `${esc(personOf(d).name)}${personOf(d).phone ? ` (<span dir="ltr">${esc(personOf(d).phone)}</span>)` : ''}: <span class="num">${fmt(left(d))}</span> ${curName(d.cur)}${d.witness && d.witness.name ? ' · ' + L('الشاهد') + ' ' + esc(d.witness.name) : ''}`;
    const out = a.filter(d => d.dir === 'out'), inn = a.filter(d => d.dir === 'in');
    const txt = [L('وصيتي لأهلي'), me, '', L('ديون عليا، خلصوها') + ':', ...out.map(d => `- ${personOf(d).name}: ${fmt(left(d))} ${d.cur}`), '', L('ديون ليا عند الناس') + ':', ...inn.map(d => `- ${personOf(d).name}: ${fmt(left(d))} ${d.cur}`), '', DB.settings.willNote || ''].join('\n');
    return `${backTo()}${AY(Q.wasiya)}<div class="card will" id="contractDoc"><div style="text-align:center;font:700 19px Amiri,serif;color:var(--blue)" lang="ar">بسم الله الرحمن الرحيم</div><div class="mut" style="text-align:center;margin:6px 0 14px">${L('وصيتي لأهلي، كتبتها وأنا بكامل وعيي')}${me ? ' · ' + esc(me) : ''}</div>
    <p style="margin:0;line-height:1.9">${L('إلى أهلي العزاز، هادي الأمور لي فذمتي، وأرجو منكم تقضيوها عليا قبل أي حاجة أخرى:')}</p>
    <div class="card" style="box-shadow:none;background:var(--bg);margin:12px 0"><b style="font-size:13px">${L('ديون عليا، خلصوها')}</b><div style="line-height:2">${out.map(line).join('<br>') || L('والو، الحمد لله')}</div></div>
    <div class="card" style="box-shadow:none;background:var(--bg);margin:12px 0"><b style="font-size:13px">${L('ديون ليا عند الناس')}</b><div style="line-height:2">${inn.map(line).join('<br>') || L('والو')}</div><div class="mut">${L('طالبوهم بلطف، ولا سامحوهم إلا كانو محتاجين.')}</div></div>
    <textarea class="field" id="willNote" rows="2" placeholder="${L('زيد كلمة لأهلك (اختياري)…')}">${esc(DB.settings.willNote || '')}</textarea>
    <p style="margin:10px 0 0">${L('سامحوني، وادعيو ليا بالرحمة.')}</p><div class="mut" style="margin-top:12px">${L('الشاهد')}: ................ · ${L('التاريخ')}: ${fdate(todayISO())}</div></div>
    <div class="acts"><button class="ghost" data-act="print">${I('print')} ${L('طبع')}</button><a class="prim" style="display:block;text-align:center;text-decoration:none" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${L('بارطاجي ف واتساب')}</a></div>`;
  },
  notifs() {
    const st = DB.settings, nt = st.nt || {}, sup = 'Notification' in window;
    const before = nt.before ?? 1, hour = nt.hour || '20:00';
    const sample = openDebts().filter(d => npDate(d)).sort((a, b) => npDate(a).localeCompare(npDate(b)))[0];
    return `${back('settings', L('الإعدادات'))}<h1>${L('الإشعارات')}</h1><div class="mut">${L('قليلة ومفيدة: كتوصلك حتى والتطبيق مسدود.')}</div>
    <div class="grp"><button class="r" id="tn" ${sup ? '' : 'disabled'}><span class="e">${I('bell')}</span><div class="t"><b>${L('شعل الإشعارات')}</b><small>${sup ? L('خاص تقبل الإشعارات ف التيليفون') : L('هاد التيليفون ما كيدعمش الإشعارات')}</small></div><span class="sw ${st.notify ? 'on' : ''}"></span></button></div>
    <div class="sec">${L('الديون')}</div>
    <div class="pks">${PK('ntbefore', L('قبل الأجل'), 'cal', [[0, L('نهار الأجل'), I('cal'), ''], [1, L('نهار قبل'), I('cal'), ''], [3, L('3 أيام قبل'), I('cal'), ''], [7, L('سيمانة قبل'), I('cal'), '']], before, '', 0)}
    ${PK('nthour', L('الساعة ديال التذكير'), 'clock', ['08:00', '12:30', '18:00', '20:00', '21:30'].map(h => [h, h, I('clock'), '']), hour, '', 0)}</div>
    <div class="grp"><button class="r" data-nt="late"><span class="e">${I('alarm')}</span><div class="t"><b>${L('ملي يتأخر شي دين')}</b><small>${L('من بعد 3 أيام و10 أيام، ماشي كل نهار')}</small></div><span class="sw ${nt.late !== false ? 'on' : ''}"></span></button></div>
    <div class="card"><div class="mut" style="margin-bottom:8px">${L('هكا كيبان:')}</div><div class="row" style="gap:10px;align-items:flex-start"><img src="icons/icon-192.png" alt="" width="36" height="36" style="border-radius:9px"><div style="flex:1"><b>${L('دين')} · ${hour}</b><div style="font-size:13.5px">${sample ? esc(t(sample.dir === 'in' ? 'n_owes_you' : 'n_you_owe', { n: personOf(sample).name, a: `${fmt(nextPay(sample).amount)} ${sample.cur}` })) : L('ياسين خاصو يرجع ليك 900 درهم غدا.')}</div></div></div></div>`;
  },
  settings() {
    const st = DB.settings, u = S.user;
    const B = (attr, ic, tx, sub) => `<button class="r" ${attr}><span class="e">${I(ic)}</span><div class="t"><b>${tx}</b>${sub ? `<small>${sub}</small>` : ''}</div><span class="ch">${I('chevron')}</span></button>`;
    const T = (k, ic, tx, sub, on) => `<button class="r" data-tog="${k}"><span class="e">${I(ic)}</span><div class="t"><b>${tx}</b>${sub ? `<small>${sub}</small>` : ''}</div><span class="sw ${on ? 'on' : ''}"></span></button>`;
    const name = u ? (u.user_metadata?.full_name || u.email || '') : L('بلا حساب');
    const prof = `<div class="prof">${u && u.user_metadata?.avatar_url ? `<img src="${esc(u.user_metadata.avatar_url)}" alt="" width="44" height="44" style="border-radius:50%" referrerpolicy="no-referrer">` : `<div class="pav">${esc(String(name).trim()[0] || 'د')}</div>`}<div style="flex:1;min-width:0"><b>${esc(name)}</b><small>${u ? `${L('متزامن')} ${I('check', 13)} · ${L('نفس الحساب فكل التطبيقات')}` : L('البيانات غير ف هاد التيليفون')}</small></div>${u ? syncBadge() : ''}</div>`;
    const acct = !cloudReady() ? '' : u ? B('data-act="syncnow"', 'refresh', L('زامن دابا'), S.syncMsg ? esc(S.syncMsg) : 'Google · ' + esc(u.email || '')) + B('data-act="signout"', 'logout', L('خروج من الحساب'), '')
      : `<button class="r" data-act="signin"><span class="e">${ICON_G}</span><div class="t"><b>${L('ربط مع Google')}</b><small>${L('باش ما يضيع والو وتلقاه ف كل تيليفون')}</small></div><span class="ch">${I('chevron')}</span></button>`;
    const nsub = st.notify ? L('مشعلة') + ' · ' + ((st.nt || {}).hour || '20:00') : L('مطفية');
    const apps = [['ميقات', 'Miqat', 'https://mouadb10.github.io/miqat/', 'icons/app-miqat.png'], ['دين', 'Dayn', '', 'icons/icon-192.png'], ['حب', 'Hob', 'https://mouadb10.github.io/New-one/', 'icons/app-hob.png']];
    return `${back('more', L('المزيد'))}<h1>${L('الإعدادات')}</h1>${prof}
    <div class="sec">${L('الحساب')}</div><div class="grp">${acct}${T('pin', 'lock', L('القفل بالرمز'), L('4 أرقام، غير ف هاد التيليفون'), !!DB.meta.pin)}</div>
    <div class="sec">${L('الشكل')}</div>
    <div class="pks">${PK('theme', L('الوضع'), 'moon', [['auto', L('تلقائي'), I('moon'), ''], ['light', L('فاتح'), I('spark'), ''], ['dark', L('داكن'), I('moon'), '']], st.theme || 'auto', '', 0)}
    ${PK('lang', L('اللغة'), 'lang', Object.entries(LANG_NAMES).map(([k, n]) => [k, n, '', '']), LANG, '', 0)}</div>
    <div class="grp">${B('data-go="notifs"', 'bell', L('الإشعارات'), nsub)}</div>
    <div class="sec">${L('خاص بدين')}</div>
    <div class="pks">${PK('cur', L('العملة الأساسية'), 'coins', CURRENCIES.map(c => [c, c, '', '']), st.cur, '', 0)}</div>
    <div class="grp">${T('isl', 'star8', L('الوضع الإسلامي'), L('الدعاء، الاستغفار، الشاهد، الوصية، الزكاة، المسامحة، النظرة إلى ميسرة'), ISL())}${ISL() ? T('ayat', 'book', L('آيات وأحاديث ف التطبيق'), L('ملي تزيد، تخلص، تسامح، تزكي…'), st.ayat !== false) + T('splash', 'spark', L('حديث ف شاشة الترحيب'), '', st.splash !== false) : ''}${T('showLong', 'hourglass', L('بيّن الديون الطويلة فالحساب'), L('بابا، خويا… "حتى من بعد"'), !!st.showLong)}${B('data-go="archive"', 'archive', L('الأرشيف'), '')}</div>
    <div class="sec">${L('البيزنسات ديالي')}</div><div class="grp">${BIZ().map(b => `<div class="r"><span class="e">${I('brief')}</span><div class="t"><b>${esc(b.n)}</b><small>${L('{n} ديون', { n: allDebts().filter(d => isBiz(d) && (d.biz || 'b0') === b.id).length })}</small></div></div>`).join('')}<div class="r"><input class="field" id="bzs" placeholder="${L('بيزنس جديد…')}" style="flex:1;padding:9px 12px"><button class="chip on" data-act="bzadd">${L('زيد')}</button></div></div>
    <div class="grp">${B('data-act="exp"', 'upload', L('نسخة احتياطية (JSON)'), L('كتنسخ كل البيانات'))}${B('data-act="csv"', 'download', L('تصدير Excel (CSV)'), '')}${B('data-act="imp"', 'download', L('رجع نسخة احتياطية'), '')}${installRow()}</div>
    <div class="sec">${L('تطبيقاتي')}</div><div class="apps">${apps.map(([ar, en, url, ic], i) => i === 1 ? `<div class="appc"><img src="${ic}" alt="" width="52" height="52" style="border-radius:12px"><span>${RTL() ? ar : en}</span><small>${L('مفتوح')}</small></div>` : `<a class="appc" style="text-decoration:none" href="${url}" target="_blank" rel="noopener"><img src="${ic}" alt="" width="52" height="52" style="border-radius:12px"><span>${RTL() ? ar : en}</span><small>${L('حلّ')}</small></a>`).join('')}</div>
    ${LOVE.checked && LOVE.partner ? `<div class="grp">${`<div class="r"><span class="e">${I('rings')}</span><div class="t"><b>${L('الربط مع حب')}</b><small>${partnerPid() ? L('{n} مربوطة · الديون بيناتكم كتبان ف حب', { n: esc(LOVE.partner.name) }) : L('ختار {n} ف صفحة الناس باش تربطها', { n: esc(LOVE.partner.name) })}</small></div></div>`}</div>` : ''}
    <div class="don"><span class="dic">${I('pray', 28)}</span><div style="flex:1"><b>${L('ساهم فاستمرار التطبيقات')}</b><small>${L('بلا إشهارات، بفضل دعمكم')}</small></div><button class="dbtn" data-act="don">${L('تبرّع')}</button></div>
    <div class="sec">${L('حول')}</div><div class="grp"><a class="r" style="text-decoration:none" href="mailto:?subject=${encodeURIComponent('دين')}"><span class="e">${I('mail')}</span><div class="t"><b>${L('راسلنا')}</b></div></a><div class="r"><span class="e">${I('info')}</span><div class="t"><b>${L('الإصدار')}</b><small>3.0</small></div></div></div>`;
  }
};
const CATS = { inc: ['الخلصة', 'خدمة جانبية', 'هدية', 'أخرى'], exp: ['الكرا', 'الماكلة', 'الضو والما', 'الطوموبيل', 'الصحة', 'القراية', 'اللبسة', 'الخرجات', 'الدين', 'أخرى'] };
// old budget entries stored a category index from the previous app (same order for the first ones)
const catName = x => L((CATS[x.ty] || CATS.exp)[+x.c] || 'أخرى');

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (S.scr === 'settings') render(); });
function installRow() {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return '';
  if (deferredInstall) return `<button class="r" data-act="install"><span class="e">${I('mobile')}</span><div class="t"><b>${L('زيد التطبيق للشاشة')}</b></div><span class="ch">${I('chevron')}</span></button>`;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return `<div class="r"><span class="e">${I('mobile')}</span><div class="t"><b>${L('زيد التطبيق للشاشة')}</b><small>${L('ف Safari: زر المشاركة ← زيد للشاشة الرئيسية')}</small></div></div>`;
  return '';
}

function renderGate() {
  tabs.hidden = true;
  app.innerHTML = `<div class="hello"><img src="icons/icon-192.png" alt="">
    ${PK('lang', L('اللغة'), 'lang', Object.entries(LANG_NAMES).map(([k, n]) => [k, n, '', '']), LANG, '', 0)}
    <h1>${L('مرحبا ف دين')}</h1><p>${L('سجل شكون عندك عندو وشكون عندو عندك، شخصي ولا بيزنس. دخل بحساب Google باش يبقاو محفوظين حتى إلا بدلتي التيليفون.')}</p>
    <button class="gbtn" data-act="signin">${ICON_G}${L('كمل بـ Google')}</button>
    <button class="linkbtn" data-act="localonly">${L('كمل بلا حساب (غير ف هاد التيليفون)')}</button></div>`;
}
const TAB_IC = { home: ICN.home, debts: '<path d="M4 7h16M4 12h16M4 17h10"/>', people: ICN.users, more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>' };
function render() {
  if (S.gate && cloudReady() && !S.user && !DB.meta.localOnly) { renderGate(); return; }
  tabs.hidden = false;
  if (!V[S.scr]) S.scr = 'home';
  app.innerHTML = `<div class="fade" style="display:flex;flex-direction:column;gap:14px">${V[S.scr]()}</div>`;
  const T = (k, l) => { const on = S.scr === k || (k === 'people' && S.scr === 'person') || (k === 'more' && !['home', 'debts', 'people', 'person'].includes(S.scr)); return `<button class="${on ? 'on' : ''}" data-go="${k}" ${on ? 'aria-current="page"' : ''}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_IC[k]}</svg><span>${l}</span></button>`; };
  tabs.innerHTML = T('home', L('الرئيسية')) + T('debts', L('الديون')) + `<button class="fab" data-act="add" aria-label="${L('زيد دين')}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>` + T('people', L('الناس')) + T('more', L('المزيد'));
  if (S.scr === 'plan') planCalc(); if (S.scr === 'zakat') zakatCalc();
}
const refresh = () => { render(); if (S.det && DB.debts[S.det]) detail(S.det, { keep: 1 }); };

// ---------- du'a & istighfar ----------
function duaMeta() {
  const today = todayISO();
  if (!DB.meta.dua || DB.meta.dua.d !== today) DB.meta.dua = { d: today, t: [0, 0, 0], i: DB.meta.dua ? DB.meta.dua.i || 0 : 0 };
  return DB.meta.dua;
}
const istToday = () => DB.meta.istighfar && DB.meta.istighfar.d === todayISO() ? DB.meta.istighfar.n : 0;

// ---------- sheets (Android back button closes them) ----------
let sheetOpen = false;
function showSheet(html, keep) {
  const old = layer.querySelector('.scrim:not(.dscrim)'); const st = old?.querySelector('.sheet')?.scrollTop || 0; old?.remove();
  layer.insertAdjacentHTML('beforeend', `<div class="scrim" data-act="close"><div class="sheet" role="dialog" aria-modal="true" style="${old ? 'animation:none' : ''}"><div class="row between"><i class="hd" style="margin:0"></i><button class="chip" data-act="close" aria-label="${L('سد')}">${I('x')}</button></div>${html}</div></div>`);
  layer.querySelectorAll('.sheet input:not([type=checkbox]):not([type=date])').forEach(i => i.setAttribute('enterkeyhint', 'done'));
  if (keep) layer.querySelector('.scrim:not(.dscrim) .sheet').scrollTop = st;
  if (!sheetOpen) { sheetOpen = true; history.pushState({ sheet: 1 }, ''); }
}
function hideSheet() { layer.querySelectorAll('.scrim').forEach(x => x.remove()); sheetOpen = false; S.det = null; S.don = false; }
function closeSheet() { if (sheetOpen && history.state && history.state.sheet) history.back(); else hideSheet(); }
window.addEventListener('popstate', () => { if (sheetOpen) hideSheet(); });

function reminderText(d) {
  const r = left(d), n = personOf(d).name, a = `${fmt(r)} ${curName(d.cur)}`;
  if (d.dir === 'in') return L('السلام عليكم {n}، بغيت غير نفكرك بـ {a}{due}. إلا عندك شي ظرف قولها ليا بلا حرج. الله يخليك.', { n, a, due: d.due ? L(' لي كان الأجل ديالها {d}', { d: fdate(d.due) }) : '' });
  return L('السلام عليكم {n}، ما نسيتش {a} لي عندك عليا. إن شاء الله نرجعهم ليك {w}. الله يجازيك على الصبر.', { n, a, w: d.due ? L('قبل {d}', { d: fdate(d.due) }) : L('ف أقرب وقت') });
}
function detail(id, opt = {}) {
  const d = DB.debts[id]; if (!d || d.deleted) { closeSheet(); return; }
  S.det = id;
  const [st, sc] = status(d), r = left(d), p = personOf(d), np = nextPay(d), msg = reminderText(d), me = (S.user && S.user.user_metadata && S.user.user_metadata.full_name) || L('أنا');
  const w = d.witness && d.witness.name ? d.witness : null;
  showSheet(`<div><div class="row" style="gap:6px;flex-wrap:wrap"><h2 style="font-size:20px;margin:0">${d.dir === 'in' ? L('عند {n}', { n: esc(p.name) }) : L('عندي لـ {n}', { n: esc(p.name) })}</h2>${st ? `<span class="tag ${sc}">${st}</span>` : ''}${bizTag(d) || `<span class="tag p1">${L('شخصي')}</span>`}${d.archived ? `<span class="tag p2">${L('مؤرشف')}</span>` : ''}</div>
  <div class="num ${d.dir}" style="font-size:32px;font-weight:700">${fmt(r)} <span style="font-size:14px">${d.cur} ${L('باقي')}</span></div><div class="bar"><i style="width:${Math.min(100, paid(d) / d.amount * 100)}%"></i></div></div>
  <div class="card" style="padding:4px 14px"><div class="kv"><span>${L('النوع')}</span><span>${stOf(d)}</span></div><div class="kv"><span>${L('المبلغ الأصلي')}</span><span class="num">${fmt(d.amount)} ${d.cur}</span></div><div class="kv"><span>${L('تخلص')}</span><span class="num">${fmt(paid(d))}</span></div><div class="kv"><span>${L('التاريخ')}</span><span>${fdate(d.date)}</span></div><div class="kv"><span>${L('الأجل')}</span><span class="${sc === 'lt' ? 'late' : ''}">${d.due ? fdate(d.due) : L('بلا أجل')}</span></div>
  ${d.inst > 0 ? `<div class="kv"><span>${L('القسط')}</span><span>${L('{a} ف الشهر · باقي {n} أقساط', { a: `<span class="num">${fmt(d.inst)}</span>`, n: Math.ceil(r / d.inst) })}</span></div>${np ? `<div class="kv"><span>${L('القسط الجاي')}</span><span>${fdate(np.date)}</span></div>` : ''}` : ''}
  ${d.note ? `<div class="kv"><span>${L('ملاحظة')}</span><span>${esc(d.note)}</span></div>` : ''}${w ? `<div class="kv"><span>${L('الشاهد')}</span><span>${esc(w.name)}${w.phone ? ` · <span dir="ltr">${esc(w.phone)}</span>` : ''}</span></div>` : ''}</div>
  <div class="pks">${PK('prio', L('الأهمية'), 'flag', OP.prio(), d.prio || 'normal', d.id)}${PK('like', L('واش غادي يخلص؟'), 'smile', OP.like(), d.like || 0, d.id)}${PK('term', L('إمتى؟'), 'cal', OP.term(), d.term || 0, d.id)}${PK('biz', L('شخصي ولا خدمة؟'), 'brief', OP.biz(), isBiz(d) ? (d.biz || 'b0') : 0, d.id)}</div>
  ${ISL() && d.dir === 'in' && sc === 'lt' ? `<div class="card">${AY(Q.nadhira)}<div class="mut" style="margin:4px 0 8px">${L('إلا {n} محتاج، عطيه مهلة.', { n: esc(p.name) })}</div><div class="acts"><button class="ghost" data-grace="${d.id}|w">+ ${L('سيمانة')}</button><button class="ghost" data-grace="${d.id}|m">+ ${L('شهر')}</button></div></div>` : ''}
  ${r > 0 ? AY(d.dir === 'in' ? Q.samh : Q.qada) : ''}
  ${r > 0 ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>${d.dir === 'in' ? L('رجع ليك شي حاجة؟') : L('خلصتي شي حاجة؟')}</b><div class="row"><input class="field num" id="pa" inputmode="decimal" placeholder="0" style="flex:1"><button class="ghost" data-full="${r}">${L('كلشي')}</button></div><div class="row"><input class="field" type="date" id="pd" value="${todayISO()}" style="flex:1"><input class="field" id="pn" placeholder="${L('ملاحظة')}" style="flex:1"></div><button class="prim" data-pay="${d.id}">${L('سجل الخلصة')}</button></div>` : ''}
  <div class="card"><b>${L('التاريخ')}</b><div class="log"><span class="dot" style="background:${d.dir === 'in' ? '#3A6FC4' : '#E9B949'}"></span><div style="flex:1">${d.dir === 'in' ? L('سلفت') : L('تسلفت')} <b class="num">${fmt(d.amount)}</b><div class="mut" style="font-size:12px">${fdate(d.date)}</div></div></div>
  ${(d.pays || []).map(x => `<div class="log"><span class="dot" style="background:#2E9B6A"></span><div style="flex:1">${x.sadaqa ? L('سامحتي (صدقة)') : L('خلصة')} <b class="num">${fmt(x.a)}</b>${x.n ? ' · ' + esc(x.n) : ''}<div class="mut" style="font-size:12px">${fdate(x.d)}</div></div><button class="mut" aria-label="${L('مسح الخلصة')}" data-delpay="${d.id}|${x.id}">${I('x')}</button></div>`).join('')}</div>
  <div class="card"><b>${L('صورة الوصل')}</b><div class="photos" style="margin-top:8px">${(d.photos || []).map(ph => `<button class="ph" data-viewphoto="${d.id}|${ph.id}" aria-label="${L('شوف الصورة')}"><img alt="" data-photo="${ph.id}"></button>`).join('')}<label class="ph" style="cursor:pointer" aria-label="${L('زيد صورة')}">${I('plus', 22)}<input type="file" accept="image/*" id="photoIn" data-for="${d.id}" hidden></label></div></div>
  ${r > 0 ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>${d.dir === 'in' ? L('فكرو بلطف') : L('طمنو')}</b><div class="msg" id="msgtxt">${esc(msg)}</div><div class="acts">${p.phone ? `<a class="ghost" style="text-align:center;text-decoration:none;color:#11663F" href="https://wa.me/${waNumber(p.phone)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${I('chat')} ${L('واتساب')}</a>` : `<button class="ghost" data-person="${d.personId}" data-editp="1">+ ${L('زيد النمرة')}</button>`}<button class="ghost" data-act="copymsg">${I('copy')} ${L('نسخ الرسالة')}</button></div></div>` : ''}
  ${ISL() ? `<div class="acts"><button class="ghost" data-act="contract">${I('scroll')} ${L('عقد الدين')}</button>${d.dir === 'in' && r > 0 ? `<button class="ghost" data-act="sadaqa">${I('pray')} ${L('سامح (صدقة)')}</button>` : ''}</div>` : ''}
  ${opt.sadaqa ? `<div class="card" style="display:flex;flex-direction:column;gap:8px">${AY(Q.qard)}<div class="mut" style="text-align:center" lang="ar">${Q.tasaddaq[0]} · ${SRC(Q.tasaddaq[1])}</div><div class="mut">${L('تقدر تسامح فكلشي ولا ف جزء.')}</div><div class="row"><input class="field num" id="sqa" value="${r}" inputmode="decimal" style="flex:1"><button class="prim" style="width:auto;padding:12px 18px" data-sadaqa="${d.id}">${L('سامح')}</button></div></div>` : ''}
  ${opt.contract ? `<div class="contract" id="contractDoc"><div style="text-align:center;font:700 18px Amiri,serif" lang="ar">بسم الله الرحمن الرحيم</div><div style="text-align:center;font-weight:700">${L('عقد دين')}</div><p style="margin:8px 0;text-align:center" lang="ar" dir="rtl">${Q.kataba[0]} <small class="mut" style="display:inline">(${SRC(Q.kataba[1])})</small></p>${L('أقر أنا {b} أنني اقترضت من {l} مبلغ {a} بتاريخ {d}، على أن أرده {due}{inst}.', { b: `<b>${esc(d.dir === 'in' ? p.name : me)}</b>`, l: `<b>${esc(d.dir === 'in' ? me : p.name)}</b>`, a: `<b class="num">${fmt(d.amount)} ${d.cur}</b>`, d: fdate(d.date), due: d.due ? L('قبل {d}', { d: fdate(d.due) }) : L('عند الميسرة'), inst: d.inst ? L('، بأقساط شهرية قدرها {a}', { a: fmt(d.inst) }) : '' })}<br>${L('الشاهد')}: ${w ? esc(w.name) : '................'}<br>${L('التوقيع')}: ................ · ................</div><div class="acts"><button class="ghost" data-act="print">${I('print')} ${L('طبع')}</button><a class="prim" style="text-align:center;text-decoration:none" href="https://wa.me/${p.phone ? waNumber(p.phone) : ''}?text=${encodeURIComponent(L('عقد دين') + ': ' + fmt(d.amount) + ' ' + d.cur + ' · ' + p.name + ' · ' + fdate(d.date))}" target="_blank" rel="noopener">${L('بارطاجي العقد ف واتساب')}</a></div>` : ''}
  <div class="acts"><button class="ghost" data-edit="${d.id}">${I('pen')} ${L('بدل')}</button><button class="ghost" data-arch="${d.id}">${d.archived ? L('رجعو من الأرشيف') : I('archive') + ' ' + L('أرشيف')}</button></div>
  <button class="ghost red" data-deld="${d.id}">${opt.del ? L('متأكد؟ ضغط مرة أخرى باش يتمسح') : L('مسح الدين')}</button>
  <button class="ghost" data-person="${d.personId}">${L('كل المعاملات مع {n}', { n: esc(p.name) })}</button>`, opt.keep);
  layer.querySelectorAll('img[data-photo]').forEach(async im => { const u = await photoURL(im.dataset.photo); if (u) im.src = u; });
  if (opt.focus === 'pay') setTimeout(() => $('pa')?.focus(), 50);
}
function notifSheet() {
  const today = todayISO(), wk = addDays(today, 7), mo = addDays(today, 31), now = openDebts().filter(d => !d.term);
  const late = now.filter(d => status(d)[1] === 'lt'), w = now.filter(d => { const n = npDate(d); return n && n >= today && n <= wk; }), m = now.filter(d => { const n = npDate(d); return n && n > wk && n <= mo; });
  const row = (d, c) => { const np = nextPay(d); return `<button class="up" data-det="${d.id}"><span class="dot" style="background:${c}"></span><div style="flex:1"><b>${esc(personOf(d).name)}</b><div class="mut" style="font-size:12px">${d.dir === 'in' ? L('خاصو يرجع ليك') : L('خاصك ترجع ليه')} · ${fdate(np.date)}${d.inst ? ' · ' + L('قسط') : ''}</div></div><span class="num ${d.dir}" style="font-weight:700">${fmt(np.amount)}</span></button>`; };
  const sec = (tx, l, c) => l.length ? `<div class="sec">${tx}</div><div class="card" style="padding:2px 14px">${l.map(d => row(d, c)).join('')}</div>` : '';
  const dm = duaMeta();
  showSheet(`<h2 style="font-size:20px;margin:0">${I('bell')} ${L('التنبيهات')}</h2>${sec(L('متأخرين'), late, '#D92D20')}${sec(L('هاد السيمانة'), w, '#E9B949')}${sec(L('هاد الشهر'), m, '#3A6FC4')}
  ${ISL() && !dm.t.some(Boolean) ? `<div class="sec">${L('تذكير')}</div><div class="card row"><span class="dic">${I('pray', 24)}</span><div style="flex:1"><b>${L('دعاء اليوم مازال ما قريتيهش')}</b><div class="mut" style="font-size:12px" lang="ar">${DUAS[dm.i].ar.slice(0, 40)}…</div></div></div>` : ''}
  ${late.length + w.length + m.length ? '' : `<div class="card mut">${L('ما كاين والو. نهارك مبروك.')}</div>`}
  ${!DB.settings.notify ? `<button class="ghost" data-go="notifs">${I('bell')} ${L('شعل الإشعارات باش يوصلوك حتى والتطبيق مسدود')}</button>` : ''}`);
}
function addSheet(pre = {}) {
  const e = pre.id ? DB.debts[pre.id] : null, pp = e ? personOf(e) : pre.personId ? DB.people[pre.personId] : null;
  const v = e || { dir: 'in', etype: 'loan', kind: 'perso', biz: '', amount: '', cur: DB.settings.cur, date: todayISO(), due: '', note: '', prio: 'normal', like: 0, term: 0, inst: '' };
  S.k = { dir: v.dir, etype: v.etype || 'loan', biz: isBiz(v) ? (v.biz || 'b0') : 0, prio: v.prio || 'normal', like: v.like || 0, term: v.term || 0, grp: 'oth', eid: e ? e.id : '' };
  showSheet(`<h2 style="font-size:20px;margin:0">${e ? L('بدل الدين') : L('دين جديد')}</h2>
  ${e ? '' : `<div class="mic"><input class="field" id="vt" placeholder="${L('قول ولا كتب: سلفت لحمزة 200 درهم')}" style="flex:1"><button class="ghost" data-act="mic" aria-label="${L('قول بالصوت')}">${I('mic')}</button></div>`}
  <div class="pks">${PK('dir', L('الدين ديال شكون؟'), 'swap', OP.dir(), S.k.dir)}${PK('etype', L('نوع المعاملة'), 'grid', OP.etype(), S.k.etype)}<div id="bzw">${PK('biz', L('شخصي ولا خدمة؟'), 'brief', OP.biz(), S.k.biz)}</div></div>
  <div class="row"><input class="field" id="nn" placeholder="${L('شكون؟')}" autocomplete="off" autocorrect="off" value="${esc(pp ? pp.name : '')}" style="flex:1">${'contacts' in navigator ? `<button class="ghost" data-act="contact" aria-label="${L('ختار من الكونطاكت')}">${I('user')}</button>` : ''}</div>
  <div id="nchips"></div>
  <input class="field" id="nph" inputmode="tel" dir="ltr" placeholder="${L('التيليفون (اختياري)')}" value="${esc(pp ? pp.phone || '' : '')}">
  <div id="ngrp" ${pp ? 'hidden' : ''}>${PK('grp', L('فأي لائحة؟'), 'users', OP.grp(), 'oth')}</div>
  <div class="row"><input class="field num" id="na" inputmode="decimal" placeholder="${L('المبلغ')}" value="${e ? e.amount : ''}" style="flex:1"><select class="field" id="nc" style="width:96px" aria-label="${L('العملة')}">${CURRENCIES.map(c => `<option ${c === v.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
  <details ${e ? 'open' : ''}><summary style="color:var(--blue);font-weight:700;font-size:14px;cursor:pointer;padding:6px 0">+ ${L('خيارات أخرى (الأجل، القسط، الأهمية، الشاهد…)')}</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
  <div class="g2"><label><div class="lbl">${L('التاريخ')}</div><input class="field" type="date" id="nd" value="${esc(v.date)}"></label><label><div class="lbl">${L('الأجل')}</div><input class="field" type="date" id="nu" value="${esc(v.due || '')}"></label></div>
  <label><div class="lbl">${L('قسط كل شهر (اختياري)')}</div><input class="field num" id="ni" inputmode="decimal" placeholder="0" value="${v.inst || ''}"></label>
  <div class="pks">${PK('prio', L('الأهمية'), 'flag', OP.prio(), S.k.prio)}${PK('like', L('واش غادي يخلص؟'), 'smile', OP.like(), S.k.like)}${PK('term', L('إمتى غادي يتخلص؟'), 'cal', OP.term(), S.k.term)}</div>
  ${AY(Q.shahid)}<div class="g2"><input class="field" id="nw" placeholder="${L('الشاهد')}" value="${esc(v.witness ? v.witness.name || '' : '')}"><input class="field" id="nwp" inputmode="tel" dir="ltr" placeholder="${L('تيليفون الشاهد')}" value="${esc(v.witness ? v.witness.phone || '' : '')}"></div>
  <input class="field" id="nt" placeholder="${L('ملاحظة')}" value="${esc(v.note || '')}"></div></details>
  ${e ? '' : AY(Q.kataba)}<div id="err" class="danger" role="alert" style="font-size:13px"></div><button class="prim" data-act="save">${e ? L('سجل التبديل') : L('زيد')}</button>`);
}
const setPK = (k, v) => { const w = layer.querySelector(`.pk[data-pk="${k}"]`); if (!w) return; const b = w.querySelector(`[data-pko="${v}"]`); if (!b) return; w.querySelectorAll('.pko').forEach(x => x.classList.toggle('on', x === b)); w.querySelector('.pkv').innerHTML = b.querySelector('b').innerHTML; };

// ---------- donate (same sheet in ميقات, دين, حب) ----------
function donSheet() {
  const was = !!layer.querySelector('.dscrim'); layer.querySelector('.dscrim')?.remove(); if (!S.don) return;
  const D = CFG.DONATE || {}, cp = v => `<button class="lk" data-copy="${esc(v)}">${L('نسخ')}</button>`;
  if (!was && !sheetOpen) { sheetOpen = true; history.pushState({ sheet: 1 }, ''); }
  layer.insertAdjacentHTML('beforeend', `<div class="scrim dscrim" data-act="dclose"><div class="sheet" style="${was ? 'animation:none' : ''}"><i class="hd"></i><div style="text-align:center"><span class="dic">${I('pray', 36)}</span><h2 style="font-size:22px;margin:2px 0">${L('شكرا على دعمك')}</h2><small class="mut">${L('اختار الطريقة لي ساهلة عليك')}</small></div>${AY(Q.sanabil)}
  <div class="amts">${['20', '50', '100', L('شحال بغيتي')].map(v => `<button class="${S.dAmt === v ? 'on' : ''}" data-amt2="${v}">${v}</button>`).join('')}</div>
  ${D.rib ? `<div class="m on"><b>${I('bank')} ${L('تحويل بنكي (RIB)')}</b><small class="mut">${esc(D.name || '')}${D.bank ? ' · ' + esc(D.bank) : ''}</small><div class="cp"><span class="num">${esc(D.rib.replace(/(\d{3})(\d{3})(\d{16})(\d{2})/, '$1 $2 $3 $4'))}</span>${cp(D.rib)}</div>${D.cih ? `<small class="mut">${L('زبناء CIH: رقم الحساب')} <span class="num">${esc(D.cih)}</span> ${cp(D.cih)}</small>` : ''}</div>` : ''}
  ${D.cashplus ? `<div class="m"><b>${I('cash')} Cash Plus</b><small class="mut">${esc(D.name || '')}</small><div class="cp"><span class="num">${esc(D.cashplus)}</span>${cp(D.cashplus)}</div></div>` : ''}
  ${D.paypal ? `<button class="oth" data-act="pp">${L('طرق أخرى')} ${S.pp ? I('up') : I('down')}</button>${S.pp ? `<div class="m"><b>PayPal</b><div class="cp"><span>${esc(D.paypal)}</span>${cp(D.paypal)}</div></div>` : ''}` : ''}
  <small class="mut" style="text-align:center">${L('نفس النافذة فميقات، دين، وحب')}</small></div></div>`);
}

// ---------- tools ----------
function simulate(debts, pool, cmp) {
  const L2 = debts.map(d => ({ d, r: left(d) })), order = []; let m = 0;
  while (L2.some(x => x.r > 0.001) && m < 600) {
    m++; let p = pool;
    L2.forEach(x => { if (x.r > 0 && x.d.inst) { const a = Math.min(x.d.inst, x.r, p); x.r -= a; p -= a; } });
    L2.filter(x => x.r > 0).sort(cmp).forEach(x => { const a = Math.min(x.r, p); x.r -= a; p -= a; });
    L2.forEach(x => { if (x.r <= 0.001 && !order.find(o => o.d === x.d)) order.push({ d: x.d, m }); });
  }
  return { m: L2.some(x => x.r > 0.001) ? null : m, order };
}
function planCalc() {
  const out = $('pres'); if (!out) return;
  const v = id => parseFloat($(id).value) || 0, cur = DB.settings.cur;
  DB.settings.plan = { income: v('pinc'), fixed: v('pfix'), extra: $('pex').value }; clearTimeout(S.planT); S.planT = setTimeout(setTouch, 800);
  const pool = v('pex') > 0 ? v('pex') : Math.max(0, v('pinc') - v('pfix'));
  $('ppool').textContent = fmt(pool) + ' ' + curName(cur);
  const ds = openDebts().filter(d => d.dir === 'out' && !d.term && d.cur === cur);
  if (!ds.length) { out.innerHTML = `<div class="card">${L('ما عليك والو. الحمد لله.')}</div>`; return; }
  if (!pool) { out.innerHTML = `<div class="card mut">${L('زيد المدخول باش نحسبو.')}</div>`; return; }
  const a = simulate(ds, pool, (x, y) => x.r - y.r), b = simulate(ds, pool, (x, y) => prioI(x.d) - prioI(y.d) || (x.d.due || '9').localeCompare(y.d.due || '9'));
  const best = a.m && b.m ? (a.m < b.m ? 'a' : b.m < a.m ? 'b' : '') : '';
  const when = m => monthName(addMonths(todayISO().slice(0, 8) + '01', m), true);
  const card = (k, R, ic, tx, s) => `<div class="card method ${best === k ? 'best' : ''}"><div class="row between"><b>${I(ic)} ${tx}</b>${best === k ? `<span class="tag ok">${L('الأسرع')}</span>` : ''}</div><div class="mut">${s}</div>${R.m ? `<div style="margin-top:8px">${L('تكون بلا ديون ف')} <b>${when(R.m)}</b> <span class="mut">(${L('{n} شهور', { n: R.m })})</span></div><ol class="order">${R.order.map(o => `<li>${esc(personOf(o.d).name)} · <span class="num">${fmt(left(o.d))}</span> <span class="mut">← ${when(o.m)}</span></li>`).join('')}</ol>` : `<div class="mut" style="margin-top:8px">${L('بهاد المبلغ غادي تطول بزاف. زيد شوية ف الشهر.')}</div>`}</div>`;
  out.innerHTML = card('a', a, 'snow', L('الصغير هو الأول'), L('كتخلص الديون الصغار بالزربة، كيعطيك الحماس.')) + card('b', b, 'flame', L('المستعجل هو الأول'), L('كتبدا بالمستعجل ولي الأجل ديالو قريب.')) + `<div class="mut">${L('الديون "حتى من بعد" ما داخلينش ف الخطة.')}</div>`;
}
const splitNames = () => $('sn').value.split(/\n|،|,/).map(x => x.trim()).filter(Boolean);
function splitCalc() { const a = parseFloat($('sa').value) || 0, n = splitNames().length + ($('sme').checked ? 1 : 0); $('sres').textContent = n && a ? fmt(Math.round(a / n * 100) / 100) + ' ' + curName(DB.settings.cur) : '0'; }
function zakatCalc() {
  const out = $('zres'); if (!out) return;
  const cur = DB.settings.cur, v = id => parseFloat($(id).value) || 0;
  const recv = [...document.querySelectorAll('.zr')].filter(x => x.checked).reduce((a, x) => a + Number(x.value), 0);
  const owe = $('zo').checked ? openDebts().filter(d => d.dir === 'out' && !d.term && d.cur === cur).reduce((a, d) => a + left(d), 0) : 0;
  const tot = Math.max(0, v('zc') + v('zg') + recv - owe), gp = v('zp'), nis = gp * 85;
  DB.settings.zakat = { cash: v('zc') || '', gold: v('zg') || '', gp: gp || '', owe: $('zo').checked }; clearTimeout(S.zT); S.zT = setTimeout(setTouch, 800);
  out.innerHTML = `<div class="kv"><span>${L('المجموع لي فيه الزكاة')}</span><b class="num">${fmt(tot)} ${cur}</b></div><div class="kv"><span>${L('النصاب (85 غرام ذهب)')}</span><span class="num">${gp ? fmt(nis) + ' ' + cur : '—'}</span></div>${!gp ? `<div class="mut" style="margin-top:8px">${L('كتب ثمن غرام الذهب باش نعرفو النصاب.')}</div>` : tot >= nis ? `<div style="font-size:18px;margin-top:8px">${L('الزكاة')}: <b class="num in">${fmt(tot * .025)} ${cur}</b></div><div class="mut">${L('إلا داز عليها عام هجري.')}</div>` : `<div class="mut" style="margin-top:8px">${L('ما وصلتيش للنصاب، ما عليك زكاة.')}</div>`}`;
}

// ---------- celebration ----------
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div'); c.className = 'conf'; c.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#E9B949', '#3A6FC4', '#2E9B6A', '#E4405C'][i % 4]};animation-delay:${Math.random() * .5}s"></i>`).join('');
  document.body.append(c); setTimeout(() => c.remove(), 2400);
  if (AYAT()) { const v = document.createElement('div'); v.className = 'celv'; v.innerHTML = `<div lang="ar">${Q.shukr[0]}</div><small>${SRC(Q.shukr[1])}</small>`; document.body.append(v); setTimeout(() => v.remove(), 2600); }
}

// ---------- voice entry: "سلفت لحمزة 200 درهم" ----------
const AR_DIGITS = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9 };
const NUM_WORDS = { 'ميا': 100, 'مية': 100, 'مائة': 100, 'ميتين': 200, 'مئتين': 200, 'ألف': 1000, 'الف': 1000, 'ألفين': 2000, 'الفين': 2000, 'خمسين': 50, 'عشرين': 20, 'ثلاثين': 30, 'تلاتين': 30, 'ربعين': 40, 'أربعين': 40, 'عشرة': 10, 'عشرا': 10 };
function parseSpoken(text) {
  const tx = ' ' + text.replace(/[٠-٩]/g, c => AR_DIGITS[c]).replace(/[،,](?=\d{3})/g, '') + ' ', out = {};
  const m = tx.match(/(\d+(?:[.,]\d+)?)\s*(ألف|الف|k)?/i);
  if (m) out.amount = parseFloat(m[1].replace(',', '.')) * (m[2] ? 1000 : 1);
  else { for (const [w, v] of Object.entries(NUM_WORDS)) if (tx.includes(' ' + w + ' ')) { out.amount = v; break; } }
  if (/أورو|اورو|يورو|euro|€/i.test(tx)) out.cur = 'EUR'; else if (/دولار|dollar|\$/i.test(tx)) out.cur = 'USD'; else if (/درهم|دراهم|dh|mad/i.test(tx)) out.cur = 'MAD';
  if (/تسلفت|تسلّفت|سلفني|سلّفني|عطاني|عليا|خاصني نرد|نرجع ل|اقترضت|أقرضني|borrow|i owe|lent me|gave me|j'ai emprunt|m'a prêté/i.test(tx)) out.dir = 'out';
  else if (/سلفت|سلّفت|عطيت|سلفتو|سلفتها|عندو|عندها|عليه|عليها|أقرضت|اقرضت|\blent\b|\bgave\b|owes me|j'ai prêté|me doit/i.test(tx)) out.dir = 'in';
  const known = people().map(p => p.name).sort((a, b) => b.length - a.length).find(n => tx.includes(n));
  if (known) out.person = known;
  else { const en = tx.match(/\b(?:to|from|à|de)\s+([A-Z][\w'-]+)/); const pm = en || tx.match(/(?:\sل|\sلـ|\sمن\s|\sمع\s)\s*([^\s\d]{2,})/); if (pm && !/درهم/.test(pm[1])) out.person = pm[1]; }
  const note = tx.match(/(?:على|ديال|باش|من أجل|\bfor\b|\bpour\b)\s+(.+?)\s*$/i); if (note) out.note = note[1].trim();
  return out;
}
function fillFromText(txt) {
  const v = parseSpoken(txt); let n = 0;
  if (v.amount) { $('na').value = v.amount; n++; }
  if (v.cur) $('nc').value = v.cur;
  if (v.person) { $('nn').value = v.person; const p = findPersonByName(v.person); if (p && p.phone) $('nph').value = p.phone; $('ngrp').hidden = !!p; n++; }
  if (v.note) $('nt').value = v.note;
  if (v.dir) { S.k.dir = v.dir; setPK('dir', v.dir); }
  return n;
}
function listen() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) { toast(L('الميكرو ما خدامش هنا. كتب الجملة.')); $('vt')?.focus(); return; }
  const rec = new R(); rec.lang = { dar: 'ar-MA', ar: 'ar-SA', en: 'en-US', fr: 'fr-FR' }[LANG]; rec.interimResults = false; rec.maxAlternatives = 1;
  toast(L('تكلم دابا…'));
  rec.onresult = e => { const txt = e.results[0][0].transcript; $('vt').value = txt; toast(fillFromText(txt) ? L('عمرت ليك الخانات') : L('ما فهمتش مزيان، كمل بيدك')); };
  rec.onerror = () => toast(L('ما سمعتش. عاود'));
  rec.start();
}
async function pickContact() {
  if (!('contacts' in navigator) || !navigator.contacts.select) { toast(L('هاد التيليفون ما كيعطيش الكونطاكت. كتب السمية بيدك.')); return null; }
  try { const [c] = await navigator.contacts.select(['name', 'tel'], { multiple: false }); if (!c) return null; return { name: (c.name && c.name[0]) || '', phone: (c.tel && c.tel[0]) || '' }; } catch (e) { return null; }
}

// ---------- receipts ----------
async function addPhoto(debtId, file) {
  const d = DB.debts[debtId]; if (!d || !file) return;
  toast(L('كنسجل الصورة…'));
  const blob = await shrinkImage(file).catch(() => null);
  if (!blob) { toast(L('ما قدرتش نقرا هاد الصورة')); return; }
  const id = uuid();
  try { await PH.put(id, blob); } catch (e) { toast(L('ما بقاتش البلاصة ف التيليفون')); return; }
  d.photos = (d.photos || []).concat({ id, at: Date.now() });
  touch('debt', d); detail(d.id, { keep: 1 }); toast(L('تزادت الصورة'));
  if (sb && S.user) sb.storage.from(BUCKET).upload(`${S.user.id}/${id}.jpg`, blob, { contentType: 'image/jpeg', upsert: true }).then(({ error }) => { if (error) console.warn('upload', error); });
}
async function viewPhoto(debtId, id) {
  const u = await photoURL(id); if (!u) { toast(L('الصورة ما كايناش ف هاد التيليفون')); return; }
  const v = document.createElement('div'); v.className = 'viewer';
  v.innerHTML = `<img src="${u}" alt="${L('صورة الوصل')}"><div class="acts" style="width:min(360px,100%)"><button class="ghost red" data-delphoto="${debtId}|${id}">${I('trash')} ${L('مسح')}</button><button class="ghost" data-act="closeviewer">${L('سد')}</button></div>`;
  document.body.appendChild(v);
}

// ---------- PIN lock (kept only on this phone, never synced) ----------
async function hashPin(pin) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kunnash:' + pin)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''); }
let locked = !!DB.meta.pin, hiddenAt = 0;
function lockScreen(mode = 'unlock', first = '') {
  let entered = '';
  const title = mode === 'unlock' ? L('دخل الرمز') : mode === 'set' ? L('ختار رمز من 4 أرقام') : L('عاود الرمز');
  const el = document.createElement('div'); el.className = 'lock'; el.id = 'lock';
  const draw = () => { el.querySelector('.dots').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < entered.length ? 'on' : ''}"></i>`).join(''); };
  el.innerHTML = `<img src="icons/icon-192.png" alt=""><h2>${title}</h2><div class="dots"></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}">${k}</button>`).join('')}</div>${mode !== 'unlock' ? `<button class="linkbtn" data-k="cancel">${L('رجع')}</button>` : ''}`;
  document.getElementById('lock')?.remove(); document.body.appendChild(el); draw();
  el.addEventListener('click', async ev => {
    ev.stopPropagation();
    const k = ev.target.closest('[data-k]')?.dataset.k; if (k == null) return;
    if (k === 'cancel') { el.remove(); render(); return; }
    if (k === '⌫') entered = entered.slice(0, -1); else if (entered.length < 4) entered += k;
    draw(); if (entered.length < 4) return;
    if (mode === 'unlock') {
      if (await hashPin(entered) === DB.meta.pin) { locked = false; el.remove(); }
      else { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); entered = ''; draw(); }
    } else if (mode === 'set') lockScreen('confirm', entered);
    else if (entered === first) { DB.meta.pin = await hashPin(entered); save(); el.remove(); render(); toast(L('القفل خدام')); }
    else { toast(L('الرمزين ماشي بحال بحال')); lockScreen('set'); }
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') hiddenAt = Date.now();
  else if (DB.meta.pin && hiddenAt && Date.now() - hiddenAt > 60000) { locked = true; lockScreen('unlock'); }
});

// ---------- toast ----------
let toastT;
function toast(m, ms = 2400) { clearTimeout(toastT); let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = m; toastT = setTimeout(() => el.remove(), ms); }

// ---------- export / import ----------
function download(name, text, type) {
  const blob = new Blob([text], { type }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function exportCsv() {
  const q = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const rows = [[L('الشخص'), L('التيليفون'), L('شخصي ولا خدمة؟'), L('الدين ديال شكون؟'), L('المبلغ الأصلي'), L('تخلص'), L('باقي'), L('العملة'), L('التاريخ'), L('الأجل'), L('ملاحظة')]];
  allDebts().forEach(d => { const p = personOf(d); rows.push([p.name, p.phone, isBiz(d) ? (bizOf(d.biz) || {}).n || L('بيزنس') : L('شخصي'), d.dir === 'in' ? L('دين ليا') : L('دين عليا'), d.amount, paid(d), left(d), d.cur, d.date, d.due || '', d.note || '']); });
  download(`dayn-${todayISO()}.csv`, '﻿' + rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv;charset=utf-8');
}
function exportJson() { download(`dayn-backup-${todayISO()}.json`, JSON.stringify({ app: 'kunnash', version: 1, exported_at: new Date().toISOString(), people: people(), debts: allDebts(), settings: DB.settings }, null, 2), 'application/json'); }
function importJson(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result); if (data.app !== 'kunnash') throw new Error('bad file');
      let n = 0;
      (data.people || []).forEach(p => { const c = DB.people[p.id]; if (!c || (p.updated_at || 0) > (c.updated_at || 0)) { DB.people[p.id] = p; DB.meta.dirty[p.id] = 'person'; } });
      (data.debts || []).forEach(d => { const c = DB.debts[d.id]; if (!c || (d.updated_at || 0) > (c.updated_at || 0)) { DB.debts[d.id] = d; DB.meta.dirty[d.id] = 'debt'; n++; } });
      save(); scheduleSync(); render(); toast(L('رجعو {n} ديون', { n }));
    } catch (e) { toast(L('هاد الملف ماشي نسخة ديال دين')); }
  };
  r.readAsText(file);
}

// ---------- in-app reminder when the app opens (push.js sends the real ones) ----------
async function maybeNotify() {
  if (!DB.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  if (DB.meta.lastNotify === todayISO()) return;
  const urgent = openDebts().filter(d => { const n = npDate(d); return n && daysFromToday(n) <= 1; }).sort((a, b) => npDate(a).localeCompare(npDate(b))).slice(0, 3);
  if (!urgent.length) return;
  try {
    const reg = await navigator.serviceWorker?.ready;
    for (const d of urgent) {
      const title = t(d.dir === 'in' ? 'n_owes_you' : 'n_you_owe', { n: personOf(d).name, a: `${fmt(nextPay(d).amount)} ${d.cur}` });
      const opts = { body: status(d)[0] + (d.note ? ' · ' + d.note : ''), icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'debt-' + d.id, data: { open: './#d-' + d.id } };
      if (reg) reg.showNotification(title, opts); else new Notification(title, opts);
    }
    DB.meta.lastNotify = todayISO(); save();
  } catch (e) { console.warn(e); }
}

// ---------- cloud sync (Supabase) ----------
const CFG = window.KUNNASH_CONFIG || {};
const cloudReady = () => !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
let sb = null;
if (cloudReady()) sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
// One Supabase project for all of Mouad's apps (حب, ميقات, دين): same Google account, same data.
const TBL = CFG.TABLE || 'kunnash_records', BUCKET = CFG.BUCKET || 'kunnash_receipts';
if (cloudReady() && DB.meta.project !== CFG.SUPABASE_URL) {
  if (DB.meta.project || DB.meta.owner) {
    DB.meta.lastPull = null; DB.meta.owner = null; DB.meta.photoMove = true;
    Object.values(DB.people).forEach(p => DB.meta.dirty[p.id] = 'person');
    Object.values(DB.debts).forEach(d => DB.meta.dirty[d.id] = 'debt');
    DB.meta.dirty.settings = 'setting';
  }
  DB.meta.project = CFG.SUPABASE_URL; save();
}
// ---------- link with حب: debts with the partner show up in both apps ----------
const LOVE = { partner: null, me: null, checked: false };
const ylPays = arr => arr.map((p, i) => ({ id: 'yl' + i + '-' + (p.d || ''), a: +p.a || 0, d: p.d || todayISO(), n: p.n || '', sadaqa: !!p.sadaqa, ts: i })).filter(p => p.a > 0);
const partnerPid = () => { const id = DB.settings.partnerPid; return id && DB.people[id] && !DB.people[id].deleted ? id : null; };
async function loveSync() {
  if (!sb || !S.user || LOVE.busy) return;
  LOVE.busy = true;
  try {
    const { data: mem, error } = await sb.from('members').select('user_id,name,gender');
    if (error || !mem) return;
    LOVE.me = mem.find(m => m.user_id === S.user.id) || null;
    LOVE.partner = mem.find(m => m.user_id !== S.user.id) || null; LOVE.checked = true;
    if (!LOVE.partner) return;
    let pid = partnerPid();
    if (!pid) { const p = findPersonByName(LOVE.partner.name); if (p) { DB.settings.partnerPid = p.id; setTouch(); pid = p.id; } }
    const { data: items, error: e2 } = await sb.from('items').select('id,data,updated_at,deleted').eq('kind', 'debt');
    if (e2) return;
    const byYl = {}; Object.values(DB.debts).forEach(d => { if (d.ylId) byYl[d.ylId] = d; });
    let changed = false;
    for (const it of items) {
      const d = byYl[it.id], x = it.data || {};
      if (!d) {
        if (it.deleted || x.src === 'kunnash') continue;
        if (!pid) { if (people().length) continue; const p = upsertPerson(LOVE.partner.name, '', 'fam'); DB.settings.partnerPid = p.id; setTouch(); pid = p.id; }
        const nd = { id: uuid(), personId: pid, dir: x.from === S.user.id ? 'in' : 'out', etype: x.t || 'loan', kind: 'perso', amount: +x.amt || 0, cur: 'MAD', date: x.date || todayISO(), due: '', note: x.n || '', pays: [], archived: false, created_at: Date.now(), prio: 'normal', inst: 0, ylId: it.id };
        if (Array.isArray(x.pays) && x.total) { nd.amount = +x.total; nd.pays = ylPays(x.pays); }
        else if (x.paid) nd.pays.push({ id: uuid(), a: nd.amount, d: todayISO(), n: 'حب', ts: Date.now() });
        if (x.cur) nd.cur = x.cur;
        DB.debts[nd.id] = nd; touch('debt', nd); nd.ylAt = nd.updated_at; changed = true; continue;
      }
      if ((it.updated_at || 0) <= (d.ylAt || 0)) continue;
      if (it.deleted) { if (!d.deleted) { d.deleted = true; touch('debt', d); d.ylAt = d.updated_at; changed = true; } continue; }
      const r = left(d);
      if (x.t) d.etype = x.t;
      if (Array.isArray(x.pays) && x.total) { d.amount = +x.total; d.pays = ylPays(x.pays); if (x.paid && left(d) > 0) d.pays.push({ id: uuid(), a: left(d), d: todayISO(), n: 'حب', ts: Date.now() }); }
      else if (x.paid && r > 0) d.pays = (d.pays || []).concat({ id: uuid(), a: r, d: todayISO(), n: 'حب', ts: Date.now() });
      else if (!x.paid && r === 0) { d.pays = []; d.amount = +x.amt || d.amount; }
      else if (!x.paid && +x.amt && +x.amt !== r) d.amount = paid(d) + (+x.amt);
      if (x.n != null && x.src !== 'kunnash') d.note = x.n;
      touch('debt', d); d.ylAt = d.updated_at; changed = true;
    }
    const rows = [], fresh = [];
    if (pid) Object.values(DB.debts).filter(d => d.personId === pid && (!d.ylId || (d.updated_at || 0) > (d.ylAt || 0))).forEach(d => {
      if (!d.ylId) { if (d.deleted) return; d.ylId = 'debt:kn-' + d.id; fresh.push(d); }
      const r = left(d), base = d.note || 'دين';
      rows.push({ id: d.ylId, kind: 'debt', private: false, updated_at: d.updated_at || Date.now(), deleted: !!d.deleted,
        data: { from: d.dir === 'in' ? S.user.id : LOVE.partner.user_id, amt: r > 0 ? r : +d.amount, n: r > 0 && r < d.amount ? `${base} (${fmt(d.amount)})` : base, date: d.date, paid: r <= 0, src: 'kunnash', kid: d.id,
          t: d.etype || 'loan', total: +d.amount, paidAmt: paid(d), cur: d.cur, due: d.due || '', pays: (d.pays || []).map(x => ({ a: +x.a, d: x.d, n: x.n || '', sadaqa: !!x.sadaqa })) } });
    });
    if (rows.length) {
      const { error: e3 } = await sb.rpc('save_items', { p_rows: rows });
      if (!e3) {
        rows.forEach(r => { const d = Object.values(DB.debts).find(x => x.ylId === r.id); if (d) d.ylAt = r.updated_at; });
        if (fresh.length) {
          const meName = (LOVE.me && LOVE.me.name) || '';
          const ev = fresh.map(d => ({ id: 'event:' + uuid(), kind: 'event', private: false, updated_at: Date.now(), deleted: false, data: { to: LOVE.partner.user_id, at: Date.now(), text: `${meName} · دين: ${fmt(d.amount)} ${d.cur}${d.note ? ' (' + d.note + ')' : ''}` } }));
          await sb.rpc('save_items', { p_rows: ev }).then(() => {}, () => {});
          sb.functions.invoke('notify', { body: { text: ev[0].data.text } }).catch(() => {});
        }
        changed = true;
      }
    }
    if (changed) { save(); if (!sheetOpen) render(); }
  } catch (e) { console.warn('love', e); }
  finally { LOVE.busy = false; }
}
async function movePhotos() {
  if (!DB.meta.photoMove || !sb || !S.user) return;
  for (const d of allDebts()) for (const ph of (d.photos || [])) {
    const blob = await PH.get(ph.id).catch(() => null);
    if (blob) await sb.storage.from(BUCKET).upload(`${S.user.id}/${ph.id}.jpg`, blob, { contentType: 'image/jpeg', upsert: true }).catch(() => {});
  }
  delete DB.meta.photoMove; save();
}
let syncTimer = null, syncing = false, syncAgain = false;
function scheduleSync() { if (!sb || !S.user) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, 1200); }
function setSync(s, msg = '') { S.sync = s; S.syncMsg = msg; document.querySelectorAll('.app .sync').forEach(b => { b.outerHTML = syncBadge(); }); }
function applyRemote(row) {
  const store = row.type === 'debt' ? DB.debts : row.type === 'person' ? DB.people : null;
  if (row.type === 'setting') {
    if ((row.updated_at || 0) > (DB.settings.updated_at || 0)) { DB.settings = Object.assign(DB.settings, row.data, { updated_at: row.updated_at }); delete DB.meta.dirty[row.id]; applyTheme(); if (DB.settings.lang && LANGS[DB.settings.lang] != null && DB.settings.lang !== LANG) { LANG = DB.settings.lang; applyLang(); } }
    return;
  }
  if (!store) return;
  const cur = store[row.id];
  if (!cur || (row.updated_at || 0) > (cur.updated_at || 0)) { store[row.id] = Object.assign({}, row.data, { id: row.id, updated_at: row.updated_at, deleted: row.deleted }); delete DB.meta.dirty[row.id]; }
}
async function sync() {
  if (!sb || !S.user) return;
  if (syncing) { syncAgain = true; return; }
  if (!navigator.onLine) { setSync('off'); return; }
  syncing = true; setSync('busy');
  try {
    let from = 0, maxTs = DB.meta.lastPull;
    for (;;) {
      let q = sb.from(TBL).select('id,type,data,updated_at,deleted,server_ts').order('server_ts', { ascending: true }).range(from, from + 999);
      if (DB.meta.lastPull) q = q.gt('server_ts', DB.meta.lastPull);
      const { data, error } = await q; if (error) throw error;
      data.forEach(row => { applyRemote(row); maxTs = row.server_ts; });
      if (data.length < 1000) break; from += 1000;
    }
    migrate();
    const ids = Object.keys(DB.meta.dirty);
    for (let i = 0; i < ids.length; i += 500) {
      const chunk = ids.slice(i, i + 500).map(id => {
        const type = DB.meta.dirty[id], rec = type === 'debt' ? DB.debts[id] : type === 'person' ? DB.people[id] : DB.settings;
        if (!rec) return null;
        const { updated_at, deleted, ...data } = rec;
        return { id, user_id: S.user.id, type, data, updated_at: updated_at || Date.now(), deleted: !!deleted, _u: updated_at };
      }).filter(Boolean);
      if (!chunk.length) continue;
      const { error } = await sb.from(TBL).upsert(chunk.map(({ _u, ...r }) => r), { onConflict: 'user_id,id' }); if (error) throw error;
      chunk.forEach(r => { const now = r.type === 'debt' ? DB.debts[r.id] : r.type === 'person' ? DB.people[r.id] : DB.settings; if (now && now.updated_at === r._u) delete DB.meta.dirty[r.id]; });
    }
    DB.meta.lastPull = maxTs; save();
    setSync('ok'); movePhotos(); loveSync();
    if (!sheetOpen) render();
  } catch (e) { console.error('sync', e); setSync('err', L('ما تزامنش: {n}', { n: e.message || e })); }
  finally { syncing = false; if (syncAgain) { syncAgain = false; scheduleSync(); } }
}
async function signIn() {
  if (!sb) { toast(L('المزامنة ما مشعلاش')); return; }
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
  if (error) toast('Google: ' + error.message);
}
async function signOut(confirmed) {
  if (!confirmed) {
    const pending = Object.keys(DB.meta.dirty).length;
    showSheet(`<h2 style="font-size:20px;margin:0">${L('خروج من الحساب')}</h2><div class="card">${pending ? `<b class="danger">${L('كاينين {n} تبديلات ما تزامنوش.', { n: pending })}</b> ${L('زامن قبل ما تخرج.')}<br><br>` : ''}${L('البيانات كتبقى ف الحساب، وكتتمسح من هاد التيليفون.')}</div><button class="prim" data-act="signoutyes" style="background:#B42318">${L('خرج')}</button><button class="ghost" data-act="close">${L('رجع')}</button>`);
    return;
  }
  await sb.auth.signOut().catch(() => {});
  DB = blank(); save(); S.user = null; S.gate = true; closeSheet(); render();
}
if (sb) {
  sb.auth.onAuthStateChange((event, session) => {
    const prev = S.user && S.user.id;
    S.user = session ? session.user : null;
    if (S.user && prev !== S.user.id) {
      if (DB.meta.owner && DB.meta.owner !== S.user.id) DB = blank();  // different account: start clean, never mix
      DB.meta.owner = S.user.id; DB.meta.localOnly = false; save();
      sync();
    }
    if (!sheetOpen) render();
  });
  (function () {
    const q = new URLSearchParams(location.search + '&' + location.hash.slice(1));
    const err = q.get('error_description') || q.get('error');
    if (err) { setTimeout(() => toast('Google: ' + err.replace(/\+/g, ' '), 15000), 600); history.replaceState(null, '', location.pathname); }
  })();
  window.addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
}

// ---------- one-time data upgrades from الكنّاش ----------
function migrate() {
  // old "business" debts had no business name: put them in one business you can rename later
  const old = allDebts().filter(d => d.kind === 'biz' && !d.biz);
  if (old.length) {
    if (!BIZ().length) { DB.settings.biz = [{ id: 'b0', n: L('بيزنس') }]; setTouch(); }
    old.forEach(d => { d.biz = BIZ()[0].id; touch('debt', d); });
  }
}

// ---------- events ----------
const X = id => DB.debts[id];
document.addEventListener('click', async e => {
  const b = e.target.closest('button,.scrim'); if (!b) return;
  if (b.classList.contains('scrim') && e.target !== b) return;
  const d = b.dataset;
  if (d.go) { const tools = ['stats', 'plan', 'budget', 'split', 'zakat', 'will', 'archive']; if (tools.includes(d.go)) S.from = ['home', 'more'].includes(S.scr) ? S.scr : (S.from || 'home'); S.scr = d.go; S.delP = 0; S.editP = 0; S.so = 0; if (sheetOpen) closeSheet(); render(); scrollTo(0, 0); return; }
  if (d.person) { S.pid = d.person; S.scr = 'person'; S.editP = !!d.editp; S.delP = 0; if (sheetOpen) closeSheet(); render(); scrollTo(0, 0); return; }
  if (d.det) { detail(d.det, { focus: d.focus }); return; }
  if (d.sort) { S.sort = d.sort; S.so = 0; render(); return; }
  if (d.dir) { S.dir = d.dir; render(); return; }
  if (d.nt) { const nt = DB.settings.nt = DB.settings.nt || {}; nt[d.nt] = nt[d.nt] === false; setTouch(); render(); return; }
  if (d.tog) {
    const k = d.tog;
    if (k === 'pin') { if (DB.meta.pin) { delete DB.meta.pin; save(); render(); toast(L('القفل طفا')); } else lockScreen('set'); return; }
    if (k === 'isl') DB.settings.islamic = !ISL(); else if (k === 'ayat' || k === 'splash') DB.settings[k] = DB.settings[k] === false; else DB.settings[k] = !DB.settings[k];
    setTouch(); render(); return;
  }
  if (d.full) { $('pa').value = d.full; return; }
  if (d.pay) {
    const x = X(d.pay), a = parseFloat($('pa').value); if (!(a > 0)) { toast(L('كتب المبلغ')); return; }
    x.pays = x.pays || []; x.pays.push({ id: uuid(), a: Math.min(a, left(x)), d: $('pd').value || todayISO(), n: $('pn').value.trim(), ts: Date.now() });
    x.pays.sort((p, q) => p.d.localeCompare(q.d)); touch('debt', x); refresh();
    if (!left(x)) { celebrate(); toast(x.dir === 'in' ? L('رجعو ليك فلوسك كاملين. الحمد لله') : L('خلصتي الدين كامل. الله يبارك')); } else toast(L('تسجلات الخلصة'));
    return;
  }
  if (d.delpay) { const [id, p] = d.delpay.split('|'), x = X(id); x.pays = (x.pays || []).filter(y => y.id !== p); touch('debt', x); refresh(); toast(L('تمسحات')); return; }
  if (d.grace) { const [id, k] = d.grace.split('|'), x = X(id), base = x.due && x.due > todayISO() ? x.due : todayISO(); x.due = k === 'w' ? addDays(base, 7) : addMonths(base, 1); touch('debt', x); refresh(); toast(L('الأجل الجديد: {d}', { d: fdate(x.due) })); return; }
  if (d.sadaqa) { const x = X(d.sadaqa), a = Math.min(left(x), parseFloat($('sqa').value) || 0); if (!(a > 0)) { toast(L('كتب المبلغ')); return; } x.pays = x.pays || []; x.pays.push({ id: uuid(), a, d: todayISO(), n: '', sadaqa: true, ts: Date.now() }); touch('debt', x); refresh(); toast(L('الله يجعلها ف ميزان حسناتك')); if (!left(x)) celebrate(); return; }
  if (d.forgive) { const x = X(d.forgive), a = left(x); if (a > 0) { x.pays = x.pays || []; x.pays.push({ id: uuid(), a, d: todayISO(), n: '', sadaqa: true, ts: Date.now() }); touch('debt', x); } render(); toast(L('الله يجعلها ف ميزان حسناتك')); return; }
  if (d.edit) { addSheet({ id: d.edit }); return; }
  if (d.arch) { const x = X(d.arch); x.archived = !x.archived; touch('debt', x); refresh(); toast(x.archived ? L('تأرشف') : L('رجع من الأرشيف')); return; }
  if (d.deld) { const x = X(d.deld); if (S.delD !== x.id) { S.delD = x.id; detail(x.id, { del: 1, keep: 1 }); return; } x.deleted = true; touch('debt', x); S.delD = 0; closeSheet(); render(); toast(L('تمسح الدين')); return; }
  if (d.viewphoto) { const [did, pid] = d.viewphoto.split('|'); viewPhoto(did, pid); return; }
  if (d.delphoto) { const [did, pid] = d.delphoto.split('|'), x = X(did); x.photos = (x.photos || []).filter(p => p.id !== pid); touch('debt', x); PH.del(pid); if (sb && S.user) sb.storage.from(BUCKET).remove([`${S.user.id}/${pid}.jpg`]); b.closest('.viewer').remove(); detail(did, { keep: 1 }); toast(L('تمسحات')); return; }
  if (d.bdel) { DB.settings.budget = (DB.settings.budget || []).filter(x => x.id !== d.bdel); setTouch(); render(); return; }
  if (d.bty) { S.bty = d.bty; S.bcat = 0; render(); return; }
  if (d.bm) { S.bm = addMonths(S.bm + '-01', +d.bm).slice(0, 7); render(); return; }
  if (d.gdel) { DB.settings.goals = (DB.settings.goals || []).filter(g => g.id !== d.gdel); setTouch(); render(); return; }
  if (d.copy) { try { await navigator.clipboard.writeText(d.copy); toast(L('تنسخ')); } catch (_) { toast(L('ما تنسخش، نسخها بيدك')); } return; }
  if (d.amt2) { S.dAmt = d.amt2; donSheet(); return; }
  if (d.lovelink) { DB.settings.partnerPid = d.lovelink; setTouch(); render(); toast(L('تربطات مع حب')); loveSync(); return; }
  if (d.name) { const p = DB.people[d.name]; $('nn').value = p.name; $('nph').value = p.phone || ''; $('nchips').innerHTML = ''; $('ngrp').hidden = true; return; }
  if (d.pkt) { const w = b.closest('.pk'), o = w.classList.contains('open'); (b.closest('.sheet,.app') || document).querySelectorAll('.pk.open').forEach(x => x.classList.remove('open')); w.classList.toggle('open', !o); return; }
  if (d.pko !== undefined) { pick(b); return; }
  switch (d.act) {
    case 'close': closeSheet(); break;
    case 'closeviewer': b.closest('.viewer').remove(); break;
    case 'long': DB.settings.showLong = !DB.settings.showLong; setTouch(); render(); break;
    case 'dua': { const dm = duaMeta(); DB.meta.duaN = DB.meta.duaN || [0, 0, 0]; DB.meta.duaN[dm.i] = (DB.meta.duaN[dm.i] || 0) + 1; dm.t[dm.i] = 1; dm.i = (dm.i + 1) % DUAS.length; save(); render(); toast(L('تقبل الله')); break; }
    case 'istg': { const m = DB.meta.istighfar && DB.meta.istighfar.d === todayISO() ? DB.meta.istighfar : { d: todayISO(), n: 0 }; m.n++; DB.meta.istighfar = m; save(); if (navigator.vibrate) navigator.vibrate(10); b.textContent = m.n; const sp = b.parentElement.querySelector('.mut .num'); if (sp) sp.textContent = m.n; if (m.n === 100) toast(L('كملتي 100 اليوم. تقبل الله')); break; }
    case 'pp': S.pp = !S.pp; donSheet(); break;
    case 'don': S.don = true; donSheet(); break;
    case 'dclose': S.don = false; donSheet(); if (!layer.querySelector('.scrim') && sheetOpen) closeSheet(); break;
    case 'notif': notifSheet(); break;
    case 'add': addSheet(); break;
    case 'addFor': addSheet({ personId: S.pid }); break;
    case 'sortm': S.so = !S.so; render(); break;
    case 'srch': if (S.q) { S.q = ''; S.qo = 0; } else S.qo = !S.qo; S.so = 0; render(); if (S.qo) $('hq').focus(); break;
    case 'sclose': S.q = ''; S.qo = 0; render(); break;
    case 'contract': detail(S.det, { contract: 1, keep: 1 }); break;
    case 'sadaqa': detail(S.det, { sadaqa: 1, keep: 1 }); setTimeout(() => $('sqa')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); break;
    case 'copymsg': try { await navigator.clipboard.writeText($('msgtxt').textContent); toast(L('تنسخ')); } catch (_) { getSelection().selectAllChildren($('msgtxt')); toast(L('ما تنسخش، نسخها بيدك')); } break;
    case 'print': document.body.classList.add('printing'); setTimeout(() => window.print(), 50); break;
    case 'mic': listen(); break;
    case 'contact': { const c = await pickContact(); if (c) { if (c.name) $('nn').value = c.name; if (c.phone) $('nph').value = c.phone; $('ngrp').hidden = !!findPersonByName(c.name || ''); } break; }
    case 'pickForPerson': { const c = await pickContact(); if (c && c.phone) $('pph').value = c.phone; break; }
    case 'newbz': { const box = $('bzw'); if (box.querySelector('#bzn')) break; box.querySelector('.pk').classList.remove('open'); box.insertAdjacentHTML('beforeend', `<div class="row" style="width:100%;margin-top:8px"><input class="field" id="bzn" placeholder="${L('سمية البيزنس (مثلا: المحل، الفريلانس…)')}" style="flex:1"><button class="chip on" data-act="bzok">${L('زيد')}</button></div>`); $('bzn').focus(); break; }
    case 'bzok': { const n = $('bzn').value.trim(); if (!n) break; const id = 'b' + Date.now().toString(36); DB.settings.biz = BIZ().concat({ id, n }); setTouch(); S.k.biz = id; $('bzw').innerHTML = PK('biz', L('شخصي ولا خدمة؟'), 'brief', OP.biz(), id); toast(L('تزاد {n}', { n })); break; }
    case 'bzadd': { const n = $('bzs').value.trim(); if (n) { DB.settings.biz = BIZ().concat({ id: 'b' + Date.now().toString(36), n }); setTouch(); render(); toast(L('تزاد {n}', { n })); } break; }
    case 'editP': S.editP = !S.editP; render(); break;
    case 'saveP': { const p = DB.people[S.pid], n = $('pnm').value.trim(); if (!n) { toast(L('كتب السمية')); break; } const o = findPersonByName(n); if (o && o.id !== p.id) { toast(L('هاد السمية كاينة')); break; } p.name = n; p.phone = $('pph').value.trim(); touch('person', p); S.editP = 0; render(); toast(L('تسجل')); break; }
    case 'delP': { if (!S.delP) { S.delP = 1; render(); break; } const p = DB.people[S.pid]; allDebts().filter(x => x.personId === p.id).forEach(x => { x.deleted = true; touch('debt', x); }); p.deleted = true; touch('person', p); S.scr = 'people'; S.delP = 0; render(); toast(L('تمسح')); break; }
    case 'badd': { const a = parseFloat($('ba').value); if (!(a > 0)) { toast(L('كتب المبلغ')); break; } (DB.settings.budget = DB.settings.budget || []).push({ id: uuid(), m: S.bm, ty: S.bty, c: String(S.bcat || 0), a, n: $('bn').value.trim() }); setTouch(); render(); break; }
    case 'btoplan': { const B = (DB.settings.budget || []).filter(x => x.m === S.bm); DB.settings.plan = { income: B.filter(x => x.ty === 'inc').reduce((a, x) => a + x.a, 0), fixed: B.filter(x => x.ty === 'exp').reduce((a, x) => a + x.a, 0), extra: '' }; setTouch(); S.scr = 'plan'; render(); break; }
    case 'gadd': { const n = $('gn').value.trim(), v = parseFloat($('gv').value); if (!n || !(v > 0)) { toast(L('كتب السمية والثمن')); break; } (DB.settings.goals = DB.settings.goals || []).push({ id: uuid(), n, need: v, have: 0, shared: !!S.gsh }); setTouch(); render(); break; }
    case 'split': {
      const a = parseFloat($('sa').value), ns = splitNames(); if (!(a > 0) || !ns.length) { toast(L('كتب المبلغ والسميات')); break; }
      const each = Math.round(a / (ns.length + ($('sme').checked ? 1 : 0)) * 100) / 100, note = $('snote').value.trim();
      ns.forEach(n => { const p = upsertPerson(n, '', 'fr'); const x = { id: uuid(), pays: [], archived: false, created_at: Date.now(), kind: 'perso', biz: '', dir: 'in', etype: 'bill', amount: each, cur: DB.settings.cur, personId: p.id, date: todayISO(), due: '', note: note || L('قسم الفاتورة'), prio: 'normal', like: 0, term: 0, inst: 0 }; DB.debts[x.id] = x; touch('debt', x); });
      S.scr = 'home'; render(); toast(L('تزادو {n} ديون، {a} لكل واحد', { n: ns.length, a: fmt(each) })); break;
    }
    case 'save': saveDebt(); break;
    case 'exp': exportJson(); break;
    case 'csv': exportCsv(); break;
    case 'imp': $('importFile').click(); break;
    case 'install': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; render(); } break;
    case 'signin': signIn(); break;
    case 'localonly': DB.meta.localOnly = true; save(); S.gate = false; render(); break;
    case 'signout': signOut(false); break;
    case 'signoutyes': signOut(true); break;
    case 'syncnow': sync(); break;
  }
  if (b.id === 'tn') {
    if (!DB.settings.notify) { const perm = await Notification.requestPermission().catch(() => 'denied'); if (perm !== 'granted') { toast(L('قبل الإشعارات من الإعدادات ديال التيليفون')); return; } }
    DB.settings.notify = !DB.settings.notify; setTouch(); render(); toast(DB.settings.notify ? L('الإشعارات مشعلة') : L('الإشعارات مطفية'));
  }
});
// a choice in a list picker
function pick(b) {
  const w = b.closest('.pk'), k = w.dataset.pk, r = b.dataset.pko;
  const val = ['like', 'term', 'bcat', 'gsh'].includes(k) || k === 'ntbefore' ? +r : (k === 'biz' && r === '0') ? 0 : r;
  w.classList.remove('open');
  if (w.dataset.st) { S[k] = val; render(); return; }
  if (w.dataset.did) {  // change one field of a debt / person in place
    if (k === 'pgrp') { const p = DB.people[w.dataset.did]; p.g = val; touch('person', p); render(); toast(L('ولى ف {n}', { n: L(GR[val].l) })); return; }
    const x = X(w.dataset.did);
    if (k === 'biz') { x.kind = val ? 'biz' : 'perso'; x.biz = val || ''; } else x[k] = val;
    touch('debt', x); refresh(); toast(L('تبدّل')); return;
  }
  if (k === 'lang') { LANG = val; DB.settings.lang = LANG; setTouch(); applyLang(); render(); return; }
  if (k === 'theme') { DB.settings.theme = val; setTouch(); applyTheme(); render(); return; }
  if (k === 'cur') { DB.settings.cur = val; setTouch(); render(); return; }
  if (k === 'ntbefore' || k === 'nthour') { const nt = DB.settings.nt = DB.settings.nt || {}; nt[k === 'ntbefore' ? 'before' : 'hour'] = val; setTouch(); render(); return; }
  if (k === 'bcat' || k === 'gsh') S[k] = val; else S.k[k] = val;
  w.querySelectorAll('.pko').forEach(x => x.classList.toggle('on', x === b));
  w.querySelector('.pkv').innerHTML = b.querySelector('b').innerHTML;
}
function saveDebt() {
  const n = $('nn').value.trim(), a = parseFloat(String($('na').value).replace(',', '.')), k = S.k, err = $('err');
  if (!n) { err.textContent = L('كتب السمية'); $('nn').focus(); return; }
  if (!(a > 0)) { err.textContent = L('كتب المبلغ'); $('na').focus(); return; }
  const p = upsertPerson(n, $('nph').value.trim(), k.grp);
  const wn = $('nw').value.trim(), wp = $('nwp').value.trim();
  const v = { personId: p.id, dir: k.dir, etype: k.etype, kind: k.biz ? 'biz' : 'perso', biz: k.biz || '', prio: k.prio, like: k.like, term: k.term, amount: a, cur: $('nc').value, date: $('nd').value || todayISO(), due: $('nu').value, inst: parseFloat($('ni').value) > 0 ? parseFloat($('ni').value) : 0, witness: wn || wp ? { name: wn, phone: wp } : null, note: $('nt').value.trim() };
  if (k.eid) { const x = Object.assign(DB.debts[k.eid], v); touch('debt', x); render(); detail(x.id); toast(L('تسجل التبديل')); }
  else { const x = Object.assign({ id: uuid(), pays: [], photos: [], archived: false, created_at: Date.now() }, v); DB.debts[x.id] = x; touch('debt', x); closeSheet(); S.scr = 'home'; render(); toast(L('تزاد الدين')); }
}
document.addEventListener('change', e => {
  const x = e.target;
  if (x.dataset.amt) { const d = X(x.dataset.amt), v = parseFloat(String(x.value).replace(',', '.')); if (v > 0) { d.amount = v; touch('debt', d); render(); toast(L('تبدل المبلغ')); } }
  if (x.dataset.gadd) { const g = (DB.settings.goals || []).find(y => y.id === x.dataset.gadd), v = parseFloat(x.value); if (g && v) { g.have = Math.max(0, Math.min(g.need, g.have + v)); setTouch(); render(); if (g.have >= g.need) { celebrate(); toast(L('وصلتي! {n}', { n: g.n })); } } }
  if (x.id === 'photoIn' && x.files[0]) { addPhoto(x.dataset.for, x.files[0]); x.value = ''; }
  if (x.id === 'importFile' && x.files[0]) { importJson(x.files[0]); x.value = ''; }
  if (x.id === 'vt') toast(fillFromText(x.value) ? L('عمرت ليك الخانات') : L('ما فهمتش مزيان، كمل بيدك'));
  if (x.classList.contains('zr') || x.id === 'zo') zakatCalc();
  if (x.id === 'sme') splitCalc();
  if (x.id === 'willNote') { DB.settings.willNote = x.value; setTouch(); }
});
document.addEventListener('input', e => {
  const x = e.target;
  if (x.id === 'hq' || x.id === 'q2') { S[x.id === 'hq' ? 'q' : 'q2'] = x.value; const p = x.selectionStart, id = x.id; render(); const q = $(id); q.focus(); q.setSelectionRange(p, p); }
  if (x.id === 'nn') { $('nchips').innerHTML = nameSug(x.value); const ex = findPersonByName(x.value); $('ngrp').hidden = !!ex || !x.value.trim(); if (ex && ex.phone && !$('nph').value) $('nph').value = ex.phone; }
  if (x.classList.contains('pl-in')) planCalc();
  if (x.classList.contains('sp-in')) splitCalc();
  if (x.closest && x.closest('.zk')) zakatCalc();
});
// Enter / "Done" just closes the phone keyboard
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); } if (e.key === 'Escape' && sheetOpen) closeSheet(); });
window.addEventListener('afterprint', () => document.body.classList.remove('printing'));

// ---------- theme ----------
function applyTheme() { const th = DB.settings.theme; if (!th || th === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', th); }

// ---------- boot ----------
LANG = DB.settings.lang && LANGS[DB.settings.lang] != null ? DB.settings.lang : (/^fr/i.test(navigator.language || '') ? 'fr' : /^en/i.test(navigator.language || '') ? 'en' : 'dar');
applyLang(); applyTheme(); migrate();
if (!cloudReady()) S.gate = false;
render();
(function splash() {
  const sp = $('splash'); if (!sp) return;
  if (DB.settings.splash === false || sessionStorage.getItem('dayn-splash')) { sp.remove(); return; }
  try { sessionStorage.setItem('dayn-splash', '1'); } catch (_) {}
  $('spn').textContent = 'دين';
  if (ISL()) { $('spq').innerHTML = Q.ada[0]; $('sps').textContent = SRC(Q.ada[1]); } else $('spq').textContent = L('ديونك مرتبة، وبالك مرتاح');
  const go = () => { sp.classList.add('out'); setTimeout(() => sp.remove(), 500); };
  sp.addEventListener('click', go); setTimeout(go, 2400);
})();
if (locked) lockScreen('unlock');
function openFromHash() {
  const h = location.hash.slice(1);
  if (h.startsWith('d-') && DB.debts[h.slice(2)]) { history.replaceState(null, '', location.pathname); detail(h.slice(2)); }
  else if (h === 'debts') { history.replaceState(null, '', location.pathname); S.scr = 'debts'; render(); }
}
openFromHash(); window.addEventListener('hashchange', openFromHash);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); }); }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded && !sheetOpen) { reloaded = true; location.reload(); } });
}
setTimeout(maybeNotify, 1500);
window.__kunnash = { get DB() { return DB; }, render, sync };
