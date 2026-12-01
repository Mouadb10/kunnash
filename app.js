/* الكنّاش – debt tracker. Local-first: everything is saved on the phone right away,
   and synced to Supabase (linked to the user's Google account) when signed in. */
(() => {
'use strict';
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });

// ---------- utils ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => isoDay(new Date());
const dayStart = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysFromToday = s => Math.round((dayStart(s) - dayStart(todayISO())) / 864e5);
const LANGS = { dar: 0, ar: 1, en: 2 };
let LANG = 'dar';
function t(key, vars) {
  const row = (window.KUNNASH_I18N || {})[key];
  let s = row ? row[LANGS[LANG]] : key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
const locale = () => LANG === 'en' ? 'en-GB' : 'ar-MA';
function applyLang() {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'ar';
  document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
  document.title = t('app');
}
const fmt = n => Number(n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const fdate = s => {
  if (!s) return '—';
  const d = dayStart(s), opt = { day: 'numeric', month: 'long' };
  if (d.getFullYear() !== new Date().getFullYear()) opt.year = 'numeric';
  return d.toLocaleDateString(locale(), opt);
};
const initial = n => (String(n || '?').trim()[0] || '?');
const CURRENCIES = ['MAD', 'EUR', 'USD', 'GBP', 'SAR', 'AED'];
const waNumber = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0') && d.length === 10) d = '212' + d.slice(1); return d; };

// ---------- storage ----------
const KEY = 'kunnash.v1';
const blank = () => ({ people: {}, debts: {}, settings: { id: 'settings', cur: 'MAD', theme: 'auto', notify: false, updated_at: 0 }, meta: { lastPull: null, dirty: {}, localOnly: false, lastNotify: '' } });
let DB = blank();
try { const raw = localStorage.getItem(KEY); if (raw) DB = Object.assign(blank(), JSON.parse(raw)); } catch (e) { console.warn('load failed', e); }
let saveWarned = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); }
  catch (e) { if (!saveWarned) { saveWarned = true; toast(t('save_fail')); } }
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

function touch(type, rec) {
  rec.updated_at = Date.now();
  DB.meta.dirty[rec.id] = type;
  save(); scheduleSync();
}
const people = () => Object.values(DB.people).filter(p => !p.deleted).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
const allDebts = () => Object.values(DB.debts).filter(d => !d.deleted);
const personOf = d => DB.people[d.personId] || { name: '؟', phone: '' };
function findPersonByName(name) { const n = name.trim().toLowerCase(); return people().find(p => p.name.trim().toLowerCase() === n); }
function upsertPerson(name, phone) {
  let p = findPersonByName(name);
  if (!p) { p = { id: uuid(), name: name.trim(), phone: phone || '', created_at: Date.now() }; DB.people[p.id] = p; touch('person', p); }
  else if (phone && phone !== p.phone) { p.phone = phone; touch('person', p); }
  return p;
}

// ---------- photos (receipts) – kept in IndexedDB, uploaded to Supabase Storage when signed in ----------
const PH = {
  db: null,
  open() { if (this.db) return this.db; this.db = new Promise((res, rej) => { const q = indexedDB.open('kunnash-photos', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); return this.db; },
  async put(id, blob) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('p', 'readwrite'); t.objectStore('p').put(blob, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); },
  async get(id) { const db = await this.open(); return new Promise(res => { const q = db.transaction('p').objectStore('p').get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); },
  async del(id) { const db = await this.open(); return new Promise(res => { const t = db.transaction('p', 'readwrite'); t.objectStore('p').delete(id); t.oncomplete = res; t.onerror = res; }); }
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

// ---------- debt maths ----------
const paid = d => (d.pays || []).reduce((s, p) => s + Number(p.a || 0), 0);
const left = d => Math.max(0, Number(d.amount) - paid(d));
function status(d) {
  if (left(d) <= 0) return { k: 'paid', t: t('st_paid') };
  if (d.due) { const n = daysFromToday(d.due); if (n < 0) return { k: 'late', t: t('st_late', { n: -n }) }; if (n <= 7) return { k: 'soon', t: n === 0 ? t('st_today') : n === 1 ? t('st_tomorrow') : t('st_soon', { n }) }; }
  return { k: 'open', t: t('st_open') };
}
const addMonths = (iso, n) => { const d = dayStart(iso), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return isoDay(d); };
const addDays = (iso, n) => { const d = dayStart(iso); d.setDate(d.getDate() + n); return isoDay(d); };
// next money movement for a debt: next installment if it has one, otherwise the due date
function nextPay(d) {
  const r = left(d); if (r <= 0) return null;
  if (d.inst > 0) { const k = Math.floor(paid(d) / d.inst) + 1; let dt = addMonths(d.date, k); if (d.due && dt > d.due) dt = d.due; return { date: dt, amount: Math.min(d.inst, r) }; }
  if (d.due) return { date: d.due, amount: r };
  return null;
}
const ISL = () => !!DB.settings.islamic;
const PRIO = { high: 0, normal: 1, low: 2 };
const AYAH_DEBT = 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا تَدَايَنتُم بِدَيْنٍ إِلَىٰ أَجَلٍ مُّسَمًّى فَاكْتُبُوهُ';
const DUAS = [
  { ar: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ', src: 'الترمذي (3563)' },
  { ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ', src: 'البخاري (6369)' },
  { ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْمَأْثَمِ وَالْمَغْرَمِ', src: 'البخاري (832)' }
];
function totals(list) { const o = {}; list.forEach(d => { const r = left(d); if (!r) return; o[d.cur] = o[d.cur] || { in: 0, out: 0 }; o[d.cur][d.dir] += r; }); return o; }

// ---------- UI state ----------
const S = { tab: 'home', space: 'all', filter: 'open', dirF: 'all', q: '', sync: 'idle', syncMsg: '', user: null, gate: true };
const inSpace = d => S.space === 'all' || d.kind === S.space;
const vis = () => allDebts().filter(inSpace);
const app = $('app'), layer = $('layer');

const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.6.1 4.6 1.9 5.3 4.9"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  g: '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
};
const kindTag = k => `<span class="tag ${k}">${k === 'biz' ? t('biz') : t('perso')}</span>`;

// ---------- theme ----------
function applyTheme() {
  const t = DB.settings.theme;
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}

// ---------- rendering ----------
function spaceSwitch() {
  return `<div class="space" role="tablist" aria-label="${t('kind')}">${[['all', t('all')], ['perso', t('perso')], ['biz', t('biz')]].map(([k, tx]) =>
    `<button role="tab" class="${k} ${S.space === k ? 'on' : ''}" data-space="${k}" aria-selected="${S.space === k}">${tx}</button>`).join('')}</div>`;
}
function syncBadge() {
  if (!cloudReady()) return '';
  if (!S.user) return `<button class="sync linkbtn" data-tab="settings"><i></i>${t('not_linked')}</button>`;
  const map = { idle: ['ok', 'saved'], ok: ['ok', 'saved'], busy: ['busy', 'syncing'], err: ['err', 'sync_err'], off: ['busy', 'offline'] };
  const [c, k] = map[S.sync] || map.idle;
  return `<span class="sync ${c}"><i></i>${t(k)}</span>`;
}
function head(title, sub, withSpace = true) {
  return `<div class="top"><div><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${syncBadge()}</div>${withSpace ? spaceSwitch() : ''}`;
}

function debtRow(d, showPerson = true) {
  const st = status(d), r = left(d), pct = Math.min(100, paid(d) / d.amount * 100), p = personOf(d);
  const avStyle = d.dir === 'in' ? 'background:var(--in-soft);color:var(--in)' : 'background:var(--out-soft);color:var(--out)';
  return `<button class="row" data-open="${d.id}">
   <div class="av ${d.kind === 'biz' ? 'biz' : ''}" style="${avStyle}">${esc(initial(p.name))}</div>
   <div class="mid"><div class="name">${esc(showPerson ? p.name : (d.note || t('debt')))}</div>
    <div class="meta">${kindTag(d.kind)}${d.etype && d.etype !== 'loan' ? ` <span class="tag">${t('et_' + d.etype)}</span>` : ''} <span class="pill ${st.k}">${st.t}</span>${d.prio === 'high' ? ` <span class="pill late">${t('p_high')}</span>` : ''}${d.riba ? ` <span class="tag riba">${t('riba_tag')}</span>` : ''} · ${esc(showPerson ? (d.note || fdate(d.date)) : fdate(d.date))}</div>
    ${st.k !== 'paid' && paid(d) > 0 ? `<div class="bar" style="margin-top:6px"><i style="width:${pct}%"></i></div>` : ''}</div>
   <div class="amt ${d.dir}"><span class="num">${d.dir === 'in' ? '+' : '−'}${fmt(st.k === 'paid' ? d.amount : r)}</span><span class="cur">${d.cur}</span></div></button>`;
}

function langPicker() {
  return `<div class="chips langs" role="radiogroup" aria-label="${t('language')}">${[['dar', 'الدارجة'], ['ar', 'العربية'], ['en', 'English']].map(([k, l]) =>
    `<button class="chip ${LANG === k ? 'on' : ''}" data-lang="${k}" role="radio" aria-checked="${LANG === k}">${l}</button>`).join('')}</div>`;
}
function renderGate() {
  $('tabbar').hidden = true;
  app.innerHTML = `<div class="hello">
    <img class="logo" src="icons/icon.svg" alt="">
    ${langPicker()}
    <h1>${t('welcome')}</h1>
    <p>${t('welcome_p')}</p>
    <button class="gbtn" id="signin">${ICON.g}${t('continue_google')}</button>
    <button class="linkbtn" id="localonly">${t('local_only')}</button>
  </div>`;
}

function renderHome() {
  const V = vis().filter(d => !d.archived), cur = DB.settings.cur, tt = totals(V), main = tt[cur] || { in: 0, out: 0 }, net = main.in - main.out;
  const others = Object.entries(tt).filter(([c]) => c !== cur);
  const alerts = V.filter(d => ['late', 'soon'].includes(status(d).k)).sort((a, b) => dayStart(a.due) - dayStart(b.due));
  const recent = [];
  V.forEach(d => { recent.push({ d, t: d.date, k: 'new', ts: d.created_at || 0 }); (d.pays || []).forEach(p => recent.push({ d, t: p.d, k: 'pay', a: p.a, ts: p.ts || 0 })); });
  recent.sort((a, b) => (dayStart(b.t) - dayStart(a.t)) || (b.ts - a.ts));
  const label = S.space === 'biz' ? t('net_biz') : S.space === 'perso' ? t('net_perso') : t('net_all');
  const hello = S.user ? t('hello_name', { n: esc((S.user.user_metadata?.full_name || '').split(' ')[0] || '') }) : t('hello_anon');
  app.innerHTML = head(t('app'), hello) + `
  <section class="balance ${S.space === 'biz' ? 'biz' : ''}" aria-label="${label}">
   <div><div class="lbl">${label} · ${cur}</div><div class="big num">${net >= 0 ? '+' : '−'}${fmt(Math.abs(net))}<span class="cur">${cur}</span></div>
   <div class="lbl">${net > 0 ? t('net_pos') : net < 0 ? t('net_neg') : t('net_zero')}</div></div>
   <div class="split"><div><div class="lbl">${t('owed_to_me')}</div><div class="v num">${fmt(main.in)}</div></div>
   <div><div class="lbl">${t('i_owe')}</div><div class="v num">${fmt(main.out)}</div></div></div>
   ${others.length ? `<div class="lbl">${t('other_cur')} ${others.map(([c, v]) => `<span class="num">${fmt(v.in - v.out)} ${c}</span>`).join('، ')}</div>` : ''}
  </section>
  ${allDebts().length === 0 ? `<div class="card" style="text-align:center"><h2>${t('empty_title')}</h2><div style="color:var(--muted);font-size:14px">${t('empty_p')}</div><button class="primary" id="add2">${t('add_first')}</button></div>` : `
  ${LOVE.partner && !partnerPid() && people().length ? `<button class="lovebanner" data-tab="people">💞 ${t('love_banner', { n: esc(LOVE.partner.name) })}</button>` : ''}
  ${homeIslamic()}
  <div class="tools">${[['stats', 'stats'], ['plan', 't_plan'], ['budget', 't_budget'], ...(ISL() ? [['zakat', 't_zakat'], ['will', 't_will']] : [])].map(([id, k]) => { const [ic, ...rest] = t(k).split(' '); return `<button id="${id}"><span class="ti">${ic}</span><span>${rest.join(' ')}</span></button>`; }).join('')}</div>
  ${homeProgress()}
  ${homeUpcoming()}
  <section class="section"><div class="section-h"><h2>${t('attention')}</h2><button data-tab="debts" data-f="late">${t('see_late')}</button></div>
   <div class="list">${alerts.length ? alerts.slice(0, 6).map(d => debtRow(d)).join('') : `<div class="empty">${t('no_alerts')}</div>`}</div></section>
  <section class="section"><div class="section-h"><h2>${t('recent')}</h2></div>
   <div class="list">${recent.slice(0, 6).map(x => { const n = esc(personOf(x.d).name); return `<button class="row" data-open="${x.d.id}"><div class="av">${x.k === 'pay' ? '✓' : esc(initial(personOf(x.d).name))}</div>
    <div class="mid"><div class="name">${t(x.k === 'pay' ? (x.d.dir === 'in' ? 'r_paid_me' : 'r_i_paid') : (x.d.dir === 'in' ? 'r_lent' : 'r_borrowed'), { n })}</div>
    <div class="meta">${kindTag(x.d.kind)} ${fdate(x.t)}</div></div><div class="amt num">${fmt(x.k === 'pay' ? x.a : x.d.amount)}<span class="cur">${x.d.cur}</span></div></button>`; }).join('') || `<div class="empty">${t('nothing')}</div>`}</div></section>`}`;
}

function homeIslamic() {
  if (!ISL()) return '';
  const i = (DB.meta.duaI ?? (Math.floor(Date.now() / 864e5) % DUAS.length)) % DUAS.length, du = DUAS[i];
  const ist = DB.meta.istighfar && DB.meta.istighfar.d === todayISO() ? DB.meta.istighfar.n : 0;
  return `<section class="dua"><div class="dua-h"><span>${t('dua_h')}</span><button class="linkbtn" id="duanext">${t('dua_next')} ↻</button></div>
   <div class="ar" lang="ar" dir="rtl">${du.ar}</div><small>${du.src}</small>
   <button class="istg ${ist >= 100 ? 'full' : ''}" id="istg"><span class="ring" style="--p:${Math.min(100, ist)}"><b class="num">${ist}</b></span><span><b>${t('istighfar')}</b><small>${t('istighfar_p', { n: ist })}</small></span></button></section>`;
}
function homeProgress() {
  const cur = DB.settings.cur, L = vis().filter(d => d.dir === 'out' && d.cur === cur && !d.archived);
  if (!L.length) return '';
  const tot = L.reduce((a, d) => a + Number(d.amount), 0), pd = L.reduce((a, d) => a + Math.min(paid(d), d.amount), 0), pct = tot ? Math.round(pd / tot * 100) : 0;
  const open = L.filter(d => left(d) > 0).sort((a, b) => (PRIO[a.prio || 'normal'] - PRIO[b.prio || 'normal']) || left(a) - left(b)).slice(0, 4);
  return `<section class="card prog"><div class="prog-h"><h3>${t('progress_h')}</h3><b class="num big2">${pct}%</b></div>
   <div class="bar thick"><i style="width:${pct}%"></i></div><small>${t('progress_p', { p: `<span class="num">${fmt(pd)}</span>`, t: `<span class="num">${fmt(tot)}</span>`, c: cur })}</small>
   ${open.map(d => { const q = Math.round(paid(d) / d.amount * 100), st = status(d); return `<button class="pr" data-open="${d.id}"><span class="pr-n">${esc(personOf(d).name)} ${d.prio === 'high' ? '<i class="dotp"></i>' : ''}</span><span class="num pr-v ${st.k === 'late' ? 'out' : ''}">${fmt(left(d))}</span><span class="bar"><i style="width:${q}%"></i></span></button>`; }).join('')}</section>`;
}
function homeUpcoming() {
  const today = todayISO(), wk = addDays(today, 7), mo = addDays(today, 30);
  const items = vis().filter(d => !d.archived).map(d => ({ d, n: nextPay(d) })).filter(x => x.n && x.n.date <= mo).sort((a, b) => a.n.date.localeCompare(b.n.date));
  const row = x => { const nm = esc(personOf(x.d).name), late = x.n.date < today, soon = !late && x.n.date <= addDays(today, 3);
    return `<button class="row up" data-open="${x.d.id}"><div class="date ${late ? 'late' : soon ? 'soon' : ''}"><b class="num">${dayStart(x.n.date).getDate()}</b><small>${dayStart(x.n.date).toLocaleDateString(locale(), { month: 'short' })}</small></div>
     <div class="mid"><div class="name">${t(x.d.dir === 'out' ? 'up_pay' : 'up_get', { n: nm })}</div><div class="meta">${kindTag(x.d.kind)} ${status(x.d).k === 'late' ? `<span class="pill late">${status(x.d).t}</span>` : (x.d.inst > 0 ? t('inst_short') : '')}</div></div>
     <div class="amt num ${x.d.dir}">${fmt(x.n.amount)}<span class="cur">${x.d.cur}</span></div></button>`; };
  const w = items.filter(x => x.n.date <= wk), m = items.filter(x => x.n.date > wk);
  return `<section class="section"><div class="section-h"><h2>${t('upcoming')}</h2></div>
   ${items.length ? `${w.length ? `<div class="sub-h">${t('up_week')}</div><div class="list">${w.map(row).join('')}</div>` : ''}${m.length ? `<div class="sub-h">${t('up_month')}</div><div class="list">${m.map(row).join('')}</div>` : ''}` : `<div class="list"><div class="empty">${t('up_none')}</div></div>`}</section>`;
}

function openStats() {
  const cur = DB.settings.cur, L = allDebts().filter(d => d.cur === cur);
  const months = []; const now = new Date();
  for (let i = 5; i >= 0; i--) { const m = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ key: `${m.getFullYear()}-${pad(m.getMonth() + 1)}`, label: m.toLocaleDateString(locale(), { month: 'short' }), in: 0, out: 0, back: 0 }); }
  const mk = s => s && s.slice(0, 7);
  L.forEach(d => { const m = months.find(x => x.key === mk(d.date)); if (m) m[d.dir] += Number(d.amount); (d.pays || []).forEach(p => { const mm = months.find(x => x.key === mk(p.d)); if (mm && d.dir === 'in') mm.back += Number(p.a); }); });
  const max = Math.max(1, ...months.map(m => Math.max(m.in, m.out)));
  const H = 120, bw = 14, gw = 56, W = months.length * gw;
  const rtl = LANG !== 'en';
  const bars = months.map((m, i) => { const x = rtl ? W - (i + 1) * gw + 12 : i * gw + 12; const hi = m.in / max * H, ho = m.out / max * H;
    return `<rect x="${x}" y="${H - hi}" width="${bw}" height="${hi}" rx="3" fill="var(--in)"><title>${t('lent')} ${fmt(m.in)}</title></rect>
      <rect x="${x + bw + 4}" y="${H - ho}" width="${bw}" height="${ho}" rx="3" fill="var(--out)"><title>${t('borrowed')} ${fmt(m.out)}</title></rect>
      <text x="${x + bw + 2}" y="${H + 16}" text-anchor="middle" font-size="11" fill="var(--muted)">${m.label}</text>`; }).join('');
  const split = k => { const tt = totals(L.filter(d => d.kind === k)); const v = tt[cur] || { in: 0, out: 0 }; return v; };
  const sp = split('perso'), sbz = split('biz');
  // who pays back on time
  const per = {};
  L.filter(d => d.dir === 'in').forEach(d => {
    const p = personOf(d); const o = per[d.personId] = per[d.personId] || { name: p.name, owed: 0, done: 0, onTime: 0, late: 0 };
    o.owed += left(d);
    if (left(d) <= 0 && d.pays && d.pays.length) { o.done++; const last = d.pays[d.pays.length - 1].d; if (!d.due || last <= d.due) o.onTime++; else o.late++; }
    else if (status(d).k === 'late') o.late++;
  });
  const top = Object.values(per).filter(o => o.owed > 0).sort((a, b) => b.owed - a.owed).slice(0, 5);
  const rel = Object.values(per).filter(o => o.onTime + o.late > 0).sort((a, b) => (b.onTime / (b.onTime + b.late)) - (a.onTime / (a.onTime + a.late)));
  const backTotal = months.reduce((s, m) => s + m.back, 0);
  const sadaqa = L.reduce((a, d) => a + (d.pays || []).filter(x => x.sadaqa).reduce((b, x) => b + Number(x.a), 0), 0);
  sheet(sheetHead(t('stats')) + `
  <div class="card"><h3>${t('last6', { c: cur })}</h3>
   <div class="legend"><span><i style="background:var(--in)"></i>${t('lent')}</span><span><i style="background:var(--out)"></i>${t('borrowed')}</span></div>
   <div style="overflow-x:auto"><svg viewBox="0 0 ${W} ${H + 22}" width="100%" style="max-width:${W}px;display:block;margin-inline:auto" role="img" aria-label="${t('chart_label')}">
    <line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="var(--line)"/>${bars}</svg></div>
   <div class="kv"><span>${t('back6')}</span><b class="num in">${fmt(backTotal)} ${cur}</b></div>
   ${sadaqa ? `<div class="kv"><span>${t('sadaqa_total')}</span><b class="num" style="color:var(--accent)">🤲 ${fmt(sadaqa)} ${cur}</b></div>` : ''}</div>
  <div class="grid2">
   <div class="card" style="gap:4px"><span class="tag perso" style="align-self:flex-start">${t('perso')}</span><div class="kv"><span>${t('mine')}</span><b class="num in">${fmt(sp.in)}</b></div><div class="kv"><span>${t('owe')}</span><b class="num out">${fmt(sp.out)}</b></div></div>
   <div class="card" style="gap:4px"><span class="tag biz" style="align-self:flex-start">${t('biz')}</span><div class="kv"><span>${t('mine')}</span><b class="num in">${fmt(sbz.in)}</b></div><div class="kv"><span>${t('owe')}</span><b class="num out">${fmt(sbz.out)}</b></div></div>
  </div>
  <div class="card"><h3>${t('top_owers')}</h3>${top.length ? top.map(o => `<div class="kv"><span>${esc(o.name)}</span><b class="num">${fmt(o.owed)} ${cur}</b></div>`).join('') : `<div style="color:var(--muted);font-size:13px">${t('nobody_owes')}</div>`}</div>
  <div class="card"><h3>${t('on_time')}</h3>${rel.length ? rel.map(o => { const pct = Math.round(o.onTime / (o.onTime + o.late) * 100); return `<div class="kv"><span>${esc(o.name)}</span><span><span class="pill ${pct >= 70 ? 'paid' : pct >= 40 ? 'soon' : 'late'}">${t('on_time_pct', { n: pct })}</span></span></div>`; }).join('') : `<div style="color:var(--muted);font-size:13px">${t('on_time_empty')}</div>`}</div>`);
}

function peopleSummary() {
  const m = {};
  vis().forEach(d => { (m[d.personId] = m[d.personId] || []).push(d); });
  return people().filter(p => S.space === 'all' || m[p.id]).map(p => {
    const list = m[p.id] || [];
    return { p, list, t: totals(list), open: list.filter(d => left(d) > 0).length, late: list.some(d => status(d).k === 'late'), biz: list.length > 0 && list.every(d => d.kind === 'biz') };
  }).sort((a, b) => (b.late - a.late) || (b.open - a.open) || a.p.name.localeCompare(b.p.name, 'ar'));
}
function renderPeople() {
  const q = S.q.trim().toLowerCase();
  const ps = peopleSummary().filter(x => !q || x.p.name.toLowerCase().includes(q) || (x.p.phone || '').includes(q));
  app.innerHTML = head(t('people'), t('n_people', { n: ps.length })) + `
  <div class="search"><input id="q" type="search" placeholder="${t('search_people')}" value="${esc(S.q)}" aria-label="${t('search')}"></div>
  <div class="list">${ps.map(x => {
    const e = Object.entries(x.t);
    const s = e.length ? e.map(([c, v]) => { const n = v.in - v.out; return `<div class="${n >= 0 ? 'in' : 'out'}"><span class="num">${n >= 0 ? '+' : '−'}${fmt(Math.abs(n))}</span><span class="cur">${c}</span></div>`; }).join('') : `<span class="pill paid">${t('even')}</span>`;
    return `<button class="row" data-person="${x.p.id}"><div class="av ${x.biz ? 'biz' : ''}" style="${x.biz ? 'background:var(--biz-soft);color:var(--biz)' : ''}">${esc(initial(x.p.name))}</div>
     <div class="mid"><div class="name">${esc(x.p.name)} ${x.late ? `<span class="pill late">${t('overdue')}</span>` : ''}</div>
     <div class="meta">${x.p.phone ? `<span class="num">${esc(x.p.phone)}</span> · ` : ''}${t('n_open', { n: x.open })}</div></div><div class="amt">${s}</div></button>`;
  }).join('') || `<div class="empty">${people().length ? t('none_found') : t('people_empty')}</div>`}</div>`;
}

function renderDebts() {
  const q = S.q.trim().toLowerCase();
  const l = vis().filter(d => {
    const k = status(d).k;
    if (S.filter === 'archived') { if (!d.archived) return false; }
    else if (d.archived) return false;
    if (S.filter === 'open' && k === 'paid') return false;
    if (S.filter === 'late' && k !== 'late') return false;
    if (S.filter === 'paid' && k !== 'paid') return false;
    if (S.dirF !== 'all' && d.dir !== S.dirF) return false;
    if (q && !(personOf(d).name + ' ' + (personOf(d).phone || '') + ' ' + (d.note || '') + ' ' + d.amount + ' ' + left(d) + ' ' + (d.witness ? d.witness.name : '')).toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => (a.due ? dayStart(a.due) : 9e15) - (b.due ? dayStart(b.due) : 9e15) || dayStart(b.date) - dayStart(a.date));
  const tt = totals(l), sum = Object.entries(tt).map(([c, v]) => `<span class="num">${fmt(v.in - v.out)} ${c}</span>`).join(' · ');
  const f = (k, tx) => `<button class="chip ${S.filter === k ? 'on' : ''}" data-filter="${k}">${tx}</button>`;
  const g = (k, tx) => `<button class="chip ${S.dirF === k ? 'on' : ''}" data-dir="${k}">${tx}</button>`;
  app.innerHTML = head(t('debts'), `${t('n_results', { n: l.length })}${sum ? ' · ' + t('net_word') + ' ' + sum : ''}`) + `
  <div class="search"><input id="q" type="search" placeholder="${t('search_debts')}" value="${esc(S.q)}" aria-label="${t('search')}"></div>
  <div class="chips">${f('open', t('f_open'))}${f('late', t('f_late'))}${f('paid', t('f_paid'))}${f('all', t('all'))}${f('archived', t('f_archived'))}</div>
  <div class="chips">${g('all', t('d_both'))}${g('in', t('mine'))}${g('out', t('owe'))}</div>
  <div class="list">${l.map(d => debtRow(d)).join('') || `<div class="empty">${t('no_debts')}</div>`}</div>`;
}

function renderSettings() {
  const all = allDebts().length, open = allDebts().filter(d => left(d) > 0).length, st = DB.settings;
  let account;
  if (!cloudReady()) account = `<div class="card"><h3>${t('sync_google')}</h3><div style="font-size:13px;color:var(--muted)">${t('sync_off_p')}</div></div>`;
  else if (S.user) account = `<div class="card"><div class="gacc"><div class="g">${S.user.user_metadata?.avatar_url ? `<img src="${esc(S.user.user_metadata.avatar_url)}" alt="" style="width:40px;height:40px;border-radius:50%" referrerpolicy="no-referrer">` : ICON.g}</div>
     <div style="flex:1;min-width:0"><h3>${esc(S.user.user_metadata?.full_name || t('google_acc'))}</h3><div style="color:var(--muted);font-size:13px;overflow-wrap:anywhere">${esc(S.user.email || '')}</div></div>${syncBadge()}</div>
     <div style="font-size:13px;color:var(--muted)">${t('synced_p')}</div>
     ${S.syncMsg ? `<div class="danger" style="font-size:12.5px">${esc(S.syncMsg)}</div>` : ''}
     <div class="actions"><button class="ghost" id="syncnow">${t('sync_now')}</button><button class="ghost danger" id="signout">${t('sign_out')}</button></div></div>`;
  else account = `<div class="card"><h3>${t('link_google')}</h3><div style="font-size:13px;color:var(--muted)">${t('link_google_p')}</div><button class="gbtn" id="signin">${ICON.g}${t('sign_in_google')}</button></div>`;
  const notifSupported = 'Notification' in window;
  app.innerHTML = head(t('settings'), '', false) + `<div class="card"><h3>${t('language')}</h3>${langPicker()}</div>` + account + `
  <div class="stat"><div><b class="num">${all}</b><span>${t('s_debts')}</span></div><div><b class="num">${open}</b><span>${t('s_open')}</span></div><div><b class="num">${people().length}</b><span>${t('s_people')}</span></div></div>
  <div class="list">
   <div class="setrow"><div>${t('notifications')}<small>${notifSupported ? t('notif_p') : t('notif_no')}</small></div><button class="toggle ${st.notify ? 'on' : ''}" id="tn" aria-pressed="${!!st.notify}" aria-label="${t('notifications')}" ${notifSupported ? '' : 'disabled'}></button></div>
   <div class="setrow"><div>${t('main_cur')}<small>${t('main_cur_p')}</small></div><select class="inline" id="cur" aria-label="${t('main_cur')}">${CURRENCIES.map(c => `<option ${c === st.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
   <div class="setrow"><div>${t('pin_lock')}<small>${t('pin_lock_p')}</small></div><button class="toggle ${DB.meta.pin ? 'on' : ''}" id="tpin" aria-pressed="${!!DB.meta.pin}" aria-label="${t('pin_lock')}"></button></div>
   <div class="setrow"><div>${t('isl_set')}<small>${t('isl_set_p')}</small></div><button class="toggle ${st.islamic ? 'on' : ''}" id="tisl" aria-pressed="${!!st.islamic}" aria-label="${t('isl_set')}"></button></div>
   <div class="setrow"><div>${t('theme')}</div><select class="inline" id="theme" aria-label="${t('theme')}">${[['auto', t('th_auto')], ['light', t('th_light')], ['dark', t('th_dark')]].map(([k, tx]) => `<option value="${k}" ${k === st.theme ? 'selected' : ''}>${tx}</option>`).join('')}</select></div>
  </div>
  <div class="list">
   <button class="row" id="exportCsv"><div class="av">⤓</div><div class="mid"><div class="name">${t('export_csv')}</div><div class="meta">${t('export_csv_p')}</div></div></button>
   <button class="row" id="exportJson"><div class="av">⧉</div><div class="mid"><div class="name">${t('backup')}</div><div class="meta">${t('backup_p')}</div></div></button>
   <button class="row" id="importJson"><div class="av">⤒</div><div class="mid"><div class="name">${t('restore')}</div><div class="meta">${t('restore_p')}</div></div></button>
  </div>
  <div class="list"><div class="setrow" style="border:0;padding-bottom:4px"><b>${t('my_apps')}</b><small style="color:var(--muted)">${t('my_apps_p')}</small></div>
   ${[['ميقات', 'Miqat', '#3D5AFE', 'م', 'https://mouadb10.github.io/miqat/', 'app_miqat'], ['Your Love', 'Your Love', '#C8102E', '♥', 'https://mouadb10.github.io/New-one/', 'app_love']].map(([ar, en, c, ic, u, k]) => `<a class="row" href="${u}" target="_blank" rel="noopener"><div class="av" style="background:${c};color:#fff">${ic}</div><div class="mid"><div class="name">${LANG === 'en' ? en : ar}</div><div class="meta">${t(k)}</div></div><span class="pill paid">${S.user ? t('linked') : t('open_app')}</span></a>`).join('')}</div>
  ${installCard()}
  <div style="text-align:center;color:var(--muted);font-size:12px">${t('version', { n: '2.0' })}</div>`;
}

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (S.tab === 'settings') render(); });
function installCard() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (deferredInstall) return `<button class="primary" id="install">${t('install_btn')}</button>`;
  if (ios) return `<div class="card"><h3>${t('install_ios')}</h3><div style="font-size:13px;color:var(--muted)">${t('install_ios_p')}</div></div>`;
  return '';
}

function render() {
  if (S.gate && cloudReady() && !S.user && !DB.meta.localOnly) { renderGate(); return; }
  $('tabbar').hidden = false;
  ({ home: renderHome, people: renderPeople, debts: renderDebts, settings: renderSettings })[S.tab]();
  const T = (k, l, i) => `<button class="tab ${S.tab === k ? 'on' : ''}" data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${ICON[i]}${l}</button>`;
  $('tabs').innerHTML = T('home', t('home'), 'home') + T('people', t('people'), 'people') + `<button class="fab" id="add" aria-label="${t('add_debt')}">+</button>` + T('debts', t('debts'), 'list') + T('settings', t('settings'), 'set');
  $('tabbar').setAttribute('aria-label', t('nav'));
}

// ---------- sheets (with Android back-button support) ----------
let sheetOpen = false;
function sheet(html) {
  layer.innerHTML = `<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  layer.querySelectorAll('input:not([type=checkbox]):not([type=date])').forEach(i => i.setAttribute('enterkeyhint', 'done'));
  if (!sheetOpen) { sheetOpen = true; history.pushState({ sheet: 1 }, ''); }
}
// Enter / "Done" on the phone keyboard just closes the keyboard; it never jumps to a picker
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.closest('.sheet') && e.target.id !== 'voiceText') { e.preventDefault(); e.target.blur(); } });
function nameChips(q) {
  q = (q || '').trim().toLowerCase();
  const list = people().filter(p => !q || p.name.toLowerCase().includes(q)).filter(p => p.name.toLowerCase() !== q).slice(0, 6);
  return list.map(p => `<button class="chip" data-pickname="${esc(p.name)}">${esc(p.name)}</button>`).join('');
}
function hideSheet() { layer.innerHTML = ''; sheetOpen = false; }
function close() { if (sheetOpen && history.state && history.state.sheet) history.back(); else hideSheet(); }
window.addEventListener('popstate', () => { if (sheetOpen) hideSheet(); });
const sheetHead = h => `<div class="sheet-h"><h2>${h}</h2><button class="x" data-close aria-label="${t('close')}">✕</button></div>`;

function openPerson(pid, confirmDel = false, editing = false) {
  const p = DB.people[pid]; if (!p || p.deleted) { close(); return; }
  const list = allDebts().filter(d => d.personId === pid).sort((a, b) => dayStart(b.date) - dayStart(a.date));
  const tt = totals(list), wa = waNumber(p.phone);
  sheet(sheetHead(esc(p.name)) + `
  ${editing ? `<div class="card"><div class="field"><label for="pn_name">${t('name')}</label><input id="pn_name" value="${esc(p.name)}"></div>
     <div class="field"><label for="pn_phone">${t('phone')}</label><input id="pn_phone" type="tel" dir="ltr" value="${esc(p.phone || '')}" placeholder="+212 6…"></div>
     ${'contacts' in navigator ? `<button class="contact-btn" id="pickForPerson">${t('pick_contact_short')}</button>` : ''}
     <button class="primary" data-saveperson="${pid}">${t('save')}</button></div>`
    : p.phone ? `<div class="card phone"><div><div style="color:var(--muted);font-size:12px">${t('phone')}</div><b class="num">${esc(p.phone)}</b></div><div style="display:flex;gap:6px"><a href="tel:${esc(p.phone.replace(/\s/g, ''))}">${t('call')}</a><a href="https://wa.me/${wa}" target="_blank" rel="noopener">${t('whatsapp')}</a></div></div>`
      : `<button class="contact-btn" data-editperson="${pid}">${t('add_phone')}</button>`}
  <div class="stat">${Object.entries(tt).map(([c, v]) => `<div><b class="num in">${fmt(v.in)}</b><span>${t('mine_c', { c })}</span></div><div><b class="num out">${fmt(v.out)}</b><span>${t('owe_c', { c })}</span></div><div><b class="num">${fmt(v.in - v.out)}</b><span>${t('net_c', { c })}</span></div>`).join('') || `<div style="grid-column:1/-1"><b>✓</b><span>${t('all_even')}</span></div>`}</div>
  <div class="list">${list.map(d => debtRow(d, false)).join('') || `<div class="empty">${t('no_debt')}</div>`}</div>
  <button class="primary" data-addfor="${pid}">${t('add_with', { n: esc(p.name) })}</button>
  ${list.length ? `<button class="ghost" data-stmt="${pid}">${t('stmt_btn')}</button>` : ''}
  ${LOVE.partner && !partnerPid() ? `<button class="ghost lovebtn" data-lovelink="${pid}">💞 ${t('love_link', { n: esc(LOVE.partner.name) })}</button>` : ''}
  <div class="actions"><button class="ghost" data-editperson="${pid}">${t('edit')}</button><button class="ghost danger" data-delperson="${pid}">${t('delete')}</button></div>
  ${confirmDel ? `<div class="confirm"><span>${list.length ? t('del_person_n', { n: list.length }) : t('sure')}</span><button data-delpersonyes="${pid}">${t('yes_delete')}</button></div>` : ''}`);
}

function reminderText(d) {
  const r = left(d), n = personOf(d).name;
  const a = `${fmt(r)} ${d.cur}`;
  if (d.dir === 'out') return t('msg_out', { n, a, note: d.note ? t('msg_out_note', { n: d.note }) : '', when: d.due ? t('msg_before', { n: fdate(d.due) }) : t('msg_soon') });
  return t('msg_in', { n, a, note: d.note ? t('msg_in_note', { n: d.note }) : '', due: d.due ? t('msg_in_due', { n: fdate(d.due) }) : '' });
}
const waLink = (d, withText = true) => `https://wa.me/${waNumber(personOf(d).phone)}${withText ? '?text=' + encodeURIComponent(reminderText(d)) : ''}`;

function contractParts(d) {
  const per = personOf(d), me = (S.user && S.user.user_metadata && S.user.user_metadata.full_name) || t('c_me');
  const lender = d.dir === 'in' ? me : per.name, borrower = d.dir === 'in' ? per.name : me;
  const a = `${fmt(d.amount)} ${d.cur}`;
  const due = d.due ? t('c_body_due', { n: fdate(d.due) }) : t('c_body_nodue');
  return { lender, borrower, a, body: t('c_body', { b: borrower, l: lender, a, due }) };
}
// ---------- celebration ----------
function celebrate(isSadaqa) {
  toast(ISL() ? t('cel_isl') : t('cel'), 4000);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const colors = ['#0E6B66', '#4FC1B8', '#E8B458', '#1E8A4C', '#F0786A', '#9DA2FF'];
  for (let i = 0; i < 70; i++) { const c = document.createElement('i'); c.style.left = Math.random() * 100 + '%'; c.style.background = colors[i % colors.length]; c.style.animationDelay = Math.random() * .5 + 's'; c.style.animationDuration = 1.6 + Math.random() * 1.4 + 's'; c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); c.style.setProperty('--x', (Math.random() * 120 - 60) + 'px'); box.appendChild(c); }
  const badge = document.createElement('div'); badge.className = 'cel-badge'; badge.textContent = isSadaqa ? '🤲' : '🎉'; box.appendChild(badge);
  document.body.appendChild(box); setTimeout(() => box.remove(), 3400);
}

// ---------- payoff plan (snowball / avalanche) ----------
function simulate(debts, pool, order) {
  const L = debts.map(d => ({ id: d.id, d, r: left(d), min: Math.min(d.inst || 0, left(d)), done: null })).sort(order);
  let m = 0;
  while (L.some(x => x.r > 0.001) && m < 600) {
    m++; let p = pool;
    L.forEach(x => { if (x.r > 0) { const a = Math.min(x.min, x.r, p); x.r -= a; p -= a; } });
    for (const x of L) { if (p <= 0) break; if (x.r > 0) { const a = Math.min(x.r, p); x.r -= a; p -= a; } }
    L.forEach(x => { if (x.r <= 0.001 && !x.done) x.done = m; });
  }
  return { months: L.some(x => x.r > 0.001) ? null : m, list: L };
}
const monthLabel = n => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return d.toLocaleDateString(locale(), { month: 'long', year: 'numeric' }); };
function openPlan(replace) {
  const P = DB.settings.plan || {};
  const html = sheetHead(t('plan_h')) + `<div style="font-size:13.5px;color:var(--muted)">${t('plan_p')}</div>
  <div class="card"><div class="grid2"><div class="field"><label for="pin_">${t('income')}</label><input id="pin_" type="number" inputmode="decimal" value="${P.income || ''}" placeholder="0"></div>
   <div class="field"><label for="pfx">${t('fixed')}</label><input id="pfx" type="number" inputmode="decimal" value="${P.fixed || ''}" placeholder="0"></div></div>
   <div class="field"><label for="pex">${t('extra')}</label><input id="pex" type="number" inputmode="decimal" value="${P.extra || ''}" placeholder="0"></div>
   <div class="pool"><span>${t('for_debts')}</span><b class="num" id="ppool">0</b></div></div>
  <div id="pres"></div>`;
  if (replace && sheetOpen) { layer.querySelector('.sheet').innerHTML = html; } else sheet(html);
  planCalc();
}
function planCalc() {
  const out = $('pres'); if (!out) return;
  const cur = DB.settings.cur, inc = parseFloat($('pin_').value) || 0, fx = parseFloat($('pfx').value) || 0, ex = parseFloat($('pex').value);
  const pool = ex > 0 ? ex : Math.max(0, inc - fx);
  $('ppool').textContent = `${fmt(pool)} ${cur}`;
  const debts = allDebts().filter(d => d.dir === 'out' && d.cur === cur && left(d) > 0 && !d.archived);
  if (!debts.length) { out.innerHTML = `<div class="card" style="text-align:center">${t('plan_none', { c: cur })}</div>`; return; }
  if (!(pool > 0)) { out.innerHTML = `<div class="empty">${t('plan_nopool')}</div>`; return; }
  const mins = debts.reduce((a, d) => a + Math.min(d.inst || 0, left(d)), 0);
  const warn = pool < mins ? `<div class="warnbox">${t('plan_low', { a: `${fmt(mins)} ${cur}` })}</div>` : '';
  const snow = simulate(debts, pool, (a, b) => a.r - b.r);
  const aval = simulate(debts, pool, (a, b) => (b.d.riba - a.d.riba) || (PRIO[a.d.prio || 'normal'] - PRIO[b.d.prio || 'normal']) || ((a.d.due || '9999') .localeCompare(b.d.due || '9999')) || b.r - a.r);
  const best = snow.months && aval.months ? (snow.months < aval.months ? 's' : aval.months < snow.months ? 'a' : '') : '';
  const card = (k, R, title, sub) => `<div class="card method ${best === k ? 'best' : ''}"><div class="m-h"><h3>${title}</h3>${best === k ? `<span class="pill paid">${t('plan_best')}</span>` : ''}</div><div style="font-size:12.5px;color:var(--muted)">${sub}</div>
    ${R.months ? `<div class="free">${t('free_on', { d: `<b>${monthLabel(R.months)}</b>` })} <span>${t('free_n', { n: R.months })}</span></div>` : `<div class="warnbox">${t('plan_long')}</div>`}
    <ol class="order">${R.list.map(x => `<li><span>${esc(personOf(x.d).name)}${x.d.riba ? ` <span class="tag riba">${t('riba_tag')}</span>` : ''}${x.d.prio === 'high' ? ' <i class="dotp"></i>' : ''}</span><span class="num">${fmt(left(x.d))}</span><small>${x.done ? t('done_in', { d: monthLabel(x.done) }) : '—'}</small></li>`).join('')}</ol></div>`;
  out.innerHTML = warn + card('s', snow, t('m_snow'), t('m_snow_p')) + card('a', aval, t('m_aval'), t('m_aval_p'));
}

// ---------- budget ----------
const cats = ty => t(ty === 'inc' ? 'cats_inc' : 'cats_exp').split('|');
function budgetTotals(m) { const B = (DB.settings.budget || []).filter(x => x.m === m); return { B, inc: B.filter(x => x.ty === 'inc').reduce((a, x) => a + x.a, 0), exp: B.filter(x => x.ty === 'exp').reduce((a, x) => a + x.a, 0) }; }
function fillCats() { const sel = $('bc'); if (sel) sel.innerHTML = cats(S.btype || 'exp').map((c, i) => `<option value="${i}">${c}</option>`).join(''); }
function openBudget(replace) {
  S.bm = S.bm || todayISO().slice(0, 7); S.btype = S.btype || 'exp';
  const cur = DB.settings.cur, { B, inc, exp } = budgetTotals(S.bm), net = inc - exp;
  const mName = dayStart(S.bm + '-01').toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
  const byCat = {}; B.filter(x => x.ty === 'exp').forEach(x => { byCat[x.c] = (byCat[x.c] || 0) + x.a; });
  const catRows = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const maxC = Math.max(1, ...catRows.map(c => c[1]));
  const ESS = ['0', '1', '2', '5'];  // rent, food, utilities, health: essentials
  const tips = catRows.filter(([c]) => !ESS.includes(c) && c !== '9').slice(0, 3);
  const html = sheetHead(t('bud_h')) + `
  <div class="mnav"><button class="iconbtn" id="bprev" aria-label="prev">‹</button><b>${mName}</b><button class="iconbtn" id="bnext" aria-label="next">›</button></div>
  <div class="stat"><div><b class="num in">${fmt(inc)}</b><span>${t('b_total_in')}</span></div><div><b class="num out">${fmt(exp)}</b><span>${t('b_total_out')}</span></div><div><b class="num ${net >= 0 ? 'in' : 'out'}">${fmt(net)}</b><span>${t('b_net')}</span></div></div>
  <div class="card"><div class="seg"><button class="in ${S.btype === 'inc' ? 'on' : ''}" data-btype="inc">${t('b_inc')}</button><button class="out ${S.btype === 'exp' ? 'on' : ''}" data-btype="exp">${t('b_exp')}</button></div>
   <div class="grid2"><div class="field"><label for="ba">${t('amount')}</label><input id="ba" type="number" inputmode="decimal" placeholder="0"></div>
   <div class="field"><label for="bc">${t('b_cat')}</label><select id="bc"></select></div></div>
   <div class="field"><input id="bn" placeholder="${t('note_opt')}" aria-label="${t('note')}"></div><button class="primary" id="badd">${t('b_add')}</button></div>
  ${catRows.length ? `<div class="card"><h3>${t('b_total_out')}</h3>${catRows.map(([c, v]) => `<div class="cbar"><span>${cats('exp')[c]}</span><span class="num">${fmt(v)}</span><i style="width:${v / maxC * 100}%"></i></div>`).join('')}</div>` : ''}
  <div class="card"><h3>${t('b_save_h')}</h3>${tips.length ? tips.map(([c, v]) => `<div class="tip">💡 ${t('b_save_tip', { c: cats('exp')[c], a: `<b class="num">${fmt(v * .2)} ${cur}</b>` })}</div>`).join('') : `<div style="color:var(--muted);font-size:13px">${t('b_save_none')}</div>`}
   ${inc ? `<button class="ghost" id="btoplan">${t('b_to_plan')}</button>` : ''}</div>
  <div class="list">${B.length ? B.slice().reverse().map(x => `<div class="row"><div class="av" style="${x.ty === 'inc' ? 'background:var(--in-soft);color:var(--in)' : 'background:var(--out-soft);color:var(--out)'}">${cats(x.ty)[x.c].split(' ')[0]}</div><div class="mid"><div class="name">${cats(x.ty)[x.c].split(' ').slice(1).join(' ')}</div><div class="meta">${esc(x.n || '')}</div></div><div class="amt num ${x.ty === 'inc' ? 'in' : 'out'}">${x.ty === 'inc' ? '+' : '−'}${fmt(x.a)}</div><button class="linkbtn danger" data-bdel="${x.id}" aria-label="${t('delete')}">✕</button></div>`).join('') : `<div class="empty">${t('b_empty')}</div>`}</div>`;
  if (replace && sheetOpen) { layer.querySelector('.sheet').innerHTML = html; } else sheet(html);
  fillCats();
}

// ---------- zakat ----------
function openZakat() {
  const cur = DB.settings.cur, Z = DB.settings.zakat || {};
  const recv = allDebts().filter(d => d.dir === 'in' && d.cur === cur && left(d) > 0 && !d.archived);
  sheet(sheetHead(t('zk_h')) + `<div style="font-size:13px;color:var(--muted)">${t('zk_p')}</div>
  <div class="card" id="zkform">
   <div class="field"><label for="zc">${t('zk_cash')}</label><input id="zc" type="number" inputmode="decimal" placeholder="0" value="${Z.cash || ''}"></div>
   <div class="field"><label for="zg">${t('zk_gold')}</label><input id="zg" type="number" inputmode="decimal" placeholder="0" value="${Z.gold || ''}"></div>
   <div class="field"><label>${t('zk_recv')}</label><small style="color:var(--muted)">${t('zk_recv_p')}</small>
    ${recv.map(d => `<label class="check"><input type="checkbox" class="zr" value="${left(d)}" checked> ${esc(personOf(d).name)} · <span class="num">${fmt(left(d))} ${cur}</span></label>`).join('') || `<small>${t('will_none')}</small>`}</div>
   <label class="check"><input type="checkbox" id="zo" ${Z.owe === false ? '' : 'checked'}> ${t('zk_owe')} (<span class="num">${fmt(allDebts().filter(d => d.dir === 'out' && d.cur === cur && !d.archived).reduce((a, d) => a + left(d), 0))} ${cur}</span>)</label>
   <div class="field"><label for="zp">${t('zk_gp')} (${cur})</label><input id="zp" type="number" inputmode="decimal" placeholder="0" value="${Z.gp || ''}"></div></div>
  <div class="card zres" id="zres"></div>`);
  zakatCalc();
}
function zakatCalc() {
  const out = $('zres'); if (!out) return;
  const cur = DB.settings.cur, v = id => parseFloat($(id).value) || 0;
  const recv = [...document.querySelectorAll('.zr')].filter(x => x.checked).reduce((a, x) => a + Number(x.value), 0);
  const owe = $('zo').checked ? allDebts().filter(d => d.dir === 'out' && d.cur === cur && !d.archived).reduce((a, d) => a + left(d), 0) : 0;
  const total = Math.max(0, v('zc') + v('zg') + recv - owe), gp = v('zp'), nisab = gp * 85;
  DB.settings.zakat = { cash: v('zc') || '', gold: v('zg') || '', gp: gp || '', owe: $('zo').checked }; clearTimeout(S.zT); S.zT = setTimeout(() => touch('setting', DB.settings), 800);
  out.innerHTML = `<div class="kv"><span>${t('zk_total')}</span><b class="num">${fmt(total)} ${cur}</b></div>
   <div class="kv"><span>${t('zk_nisab')}</span><span class="num">${gp ? fmt(nisab) + ' ' + cur : '—'}</span></div>
   ${!gp ? `<div class="warnbox">${t('zk_needgp')}</div>` : total >= nisab ? `<div class="zbig">${t('zk_due', { a: `<span class="num">${fmt(total * .025)} ${cur}</span>` })}</div>` : `<div class="tip">${t('zk_below')}</div>`}`;
}

// ---------- printable documents (will, statement) ----------
const docActions = waText => `<div class="actions"><button class="primary" id="cprint">${t('print_btn')}</button><a class="ghost wa" href="https://wa.me/?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">${t('share_wa')}</a></div><div style="font-size:12px;color:var(--muted);text-align:center">${t('c_print_hint')}</div>`;
function openWill() {
  const owe = allDebts().filter(d => d.dir === 'out' && left(d) > 0), mine = allDebts().filter(d => d.dir === 'in' && left(d) > 0);
  const me = (S.user && S.user.user_metadata && S.user.user_metadata.full_name) || '';
  const line = d => { const p = personOf(d); return `<tr><td>${esc(p.name)}${p.phone ? `<br><small dir="ltr">${esc(p.phone)}</small>` : ''}</td><td class="num">${fmt(left(d))} ${d.cur}</td><td>${d.due ? fdate(d.due) : '—'}${d.witness && d.witness.name ? `<br><small>${t('witness')}: ${esc(d.witness.name)}</small>` : ''}</td></tr>`; };
  const txt = d => `- ${personOf(d).name}${personOf(d).phone ? ' (' + personOf(d).phone + ')' : ''}: ${fmt(left(d))} ${d.cur}`;
  const wa = [t('will_wa'), me, '', t('will_owe') + ':', ...(owe.length ? owe.map(txt) : [t('will_none')]), '', t('will_mine') + ':', ...(mine.length ? mine.map(txt) : [t('will_none')])].join('\n');
  sheet(sheetHead(t('will_h')) + `<div class="contract" id="contractDoc">
   <div class="c-bsm" lang="ar" dir="rtl">بسم الله الرحمن الرحيم</div><h2>${t('will_h')}</h2>${me ? `<div style="text-align:center">${esc(me)}</div>` : ''}
   <p class="c-body" style="font-size:13.5px">${t('will_p')}</p>
   <h3>${t('will_owe')}</h3>${owe.length ? `<table class="doc">${owe.map(line).join('')}</table>` : `<div>${t('will_none')}</div>`}
   <h3>${t('will_mine')}</h3>${mine.length ? `<table class="doc">${mine.map(line).join('')}</table>` : `<div>${t('will_none')}</div>`}
   <div class="c-signs"><div><span>${t('c_sign')}</span><i></i></div></div><div class="c-foot">${t('c_footer', { d: fdate(todayISO()) })}</div></div>` + docActions(wa));
}
function openStatement(pid) {
  const p = DB.people[pid], list = allDebts().filter(d => d.personId === pid).sort((a, b) => a.date.localeCompare(b.date));
  const tt = totals(list);
  const bal = Object.entries(tt).map(([c, v]) => { const n = v.in - v.out; return n > 0 ? t('stmt_bal_in', { n: p.name, a: `${fmt(n)} ${c}` }) : n < 0 ? t('stmt_bal_out', { n: p.name, a: `${fmt(-n)} ${c}` }) : ''; }).filter(Boolean);
  const rows = list.map(d => `<tr><td>${fdate(d.date)}</td><td>${d.dir === 'in' ? t('stmt_lent') : t('stmt_borrowed')}${d.note ? `<br><small>${esc(d.note)}</small>` : ''}</td><td class="num">${fmt(d.amount)} ${d.cur}</td></tr>` + (d.pays || []).map(x => `<tr class="sub"><td>${fdate(x.d)}</td><td>${x.sadaqa ? t('sadaqa_x') : t('paid_x')}</td><td class="num">−${fmt(x.a)}</td></tr>`).join('') + `<tr class="sum"><td></td><td>${t('c_left')}</td><td class="num">${fmt(left(d))} ${d.cur}</td></tr>`).join('');
  const wa = [`📄 ${t('stmt_h')} · ${t('stmt_with', { n: p.name })}`, ...list.map(d => `${fdate(d.date)} · ${d.dir === 'in' ? t('stmt_lent') : t('stmt_borrowed')} ${fmt(d.amount)} ${d.cur} · ${t('c_left')}: ${fmt(left(d))}`), '', ...(bal.length ? bal : [t('stmt_even')])].join('\n');
  sheet(sheetHead(t('stmt_h')) + `<div class="contract" id="contractDoc"><h2>${t('stmt_h')}</h2><div style="text-align:center">${t('stmt_with', { n: esc(p.name) })}${p.phone ? ` · <span dir="ltr">${esc(p.phone)}</span>` : ''}</div>
   <table class="doc">${rows}</table><div class="zbig" style="font-size:16px">${bal.length ? bal.map(esc).join('<br>') : t('stmt_even')}</div>
   <div class="c-foot">${t('c_footer', { d: fdate(todayISO()) })}</div></div>` + docActions(wa).replace('https://wa.me/?', `https://wa.me/${p.phone ? waNumber(p.phone) : ''}?`));
}

// ---------- split a bill ----------
function openSplit() {
  sheet(sheetHead(t('split_h')) + `<div class="card">
   <div class="field"><label for="sta">${t('split_total')}</label><div class="amount-in"><input id="sta" type="number" inputmode="decimal" placeholder="0"><select id="stc" aria-label="${t('currency')}">${CURRENCIES.map(c => `<option ${c === DB.settings.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
   <div class="field"><label for="stn">${t('split_names')}</label><textarea id="stn" rows="4" placeholder="Yassine&#10;Karim"></textarea></div>
   <label class="check"><input type="checkbox" id="stme" checked> ${t('split_me')}</label>
   <div class="field"><label for="stnote">${t('note')}</label><input id="stnote" placeholder="${t('split_note_ph')}"></div>
   <div class="pool"><span id="steach">${t('split_each', { a: '—' })}</span></div>
   <button class="primary" id="splitdo">${t('split_do')}</button></div>`);
}
const splitNames = () => $('stn').value.split(/\n|،|,/).map(x => x.trim()).filter(Boolean);
function splitCalc() { const a = parseFloat($('sta').value), n = splitNames().length + ($('stme').checked ? 1 : 0); $('steach').textContent = t('split_each', { a: a > 0 && n ? `${fmt(Math.round(a / n * 100) / 100)} ${$('stc').value}` : '—' }); }
function doSplit() {
  const a = parseFloat($('sta').value), names = splitNames(); if (!(a > 0) || !names.length) { toast(t('split_err')); return; }
  const each = Math.round(a / (names.length + ($('stme').checked ? 1 : 0)) * 100) / 100, note = $('stnote').value.trim();
  names.forEach(nm => { const p = upsertPerson(nm, ''); const d = { id: uuid(), pays: [], archived: false, created_at: Date.now(), kind: S.space === 'biz' ? 'biz' : 'perso', dir: 'in', amount: each, cur: $('stc').value, personId: p.id, date: todayISO(), due: '', note: note || t('split_h'), prio: 'normal', inst: 0, riba: false }; DB.debts[d.id] = d; touch('debt', d); });
  close(); render(); toast(t('split_done', { n: names.length }));
}

function openContract(id) {
  const d = DB.debts[id]; if (!d) return;
  const c = contractParts(d), p = paid(d), w = d.witness && d.witness.name ? d.witness : null;
  const waText = t('c_wa_text', { body: c.body, a: c.a, d: fdate(d.date), due: d.due ? fdate(d.due) : t('c_nodue'), w: w ? t('c_wa_w', { n: w.name }) : '' });
  const ph = personOf(d).phone;
  sheet(sheetHead(t('contract')) + `
  <div class="contract" id="contractDoc">
   <div class="c-bsm" lang="ar" dir="rtl">بسم الله الرحمن الرحيم</div>
   <h2>${t('contract')}</h2>
   <div class="c-ayah" lang="ar" dir="rtl">﴿يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا تَدَايَنتُم بِدَيْنٍ إِلَىٰ أَجَلٍ مُّسَمًّى فَاكْتُبُوهُ﴾<small>${t('ayah_ref')}</small></div>
   <p class="c-body">${esc(c.body)}</p>
   <div class="kv"><span>${t('c_lender')}</span><b>${esc(c.lender)}</b></div>
   <div class="kv"><span>${t('c_borrower')}</span><b>${esc(c.borrower)}</b></div>
   <div class="kv"><span>${t('c_amount')}</span><b class="num">${c.a}</b></div>
   <div class="kv"><span>${t('c_date')}</span><span>${fdate(d.date)}</span></div>
   <div class="kv"><span>${t('c_due')}</span><span>${d.due ? fdate(d.due) : t('c_nodue')}</span></div>
   ${p ? `<div class="kv"><span>${t('c_paid')}</span><span class="num">${fmt(p)} ${d.cur}</span></div><div class="kv"><span>${t('c_left')}</span><b class="num">${fmt(left(d))} ${d.cur}</b></div>` : ''}
   ${d.note ? `<div class="kv"><span>${t('c_note')}</span><span style="text-align:end">${esc(d.note)}</span></div>` : ''}
   ${w ? `<div class="kv"><span>${t('witness')}</span><span>${esc(w.name)}${w.phone ? ` · <span dir="ltr">${esc(w.phone)}</span>` : ''}</span></div>` : ''}
   <div class="c-signs"><div><span>${t('c_lender')}</span><i></i><small>${esc(c.lender)}</small></div><div><span>${t('c_borrower')}</span><i></i><small>${esc(c.borrower)}</small></div>${w ? `<div><span>${t('witness')}</span><i></i><small>${esc(w.name)}</small></div>` : ''}</div>
   <div class="c-foot">${t('c_footer', { d: fdate(todayISO()) })}</div>
  </div>
  <div class="actions"><button class="primary" id="cprint">${t('c_print')}</button><a class="ghost wa" href="https://wa.me/${ph ? waNumber(ph) : ''}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">${t('c_wa')}</a></div>
  <div style="font-size:12px;color:var(--muted);text-align:center">${t('c_print_hint')}</div>`);
}
window.addEventListener('afterprint', () => document.body.classList.remove('printing'));

function openDetail(id, opts = {}) {
  const d = DB.debts[id]; if (!d || d.deleted) { close(); return; }
  const st = status(d), p = paid(d), r = left(d), per = personOf(d);
  const msg = reminderText(d);
  sheet(sheetHead(t(d.dir === 'in' ? 'at_person' : 'i_owe_person', { n: esc(per.name) })) + `
  <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="pill ${st.k}">${st.t}</span><span style="color:var(--muted);font-size:13px">${kindTag(d.kind)} ${d.dir === 'in' ? t('lent_to') : t('borrowed_from')}</span></div>
   <div class="${d.dir}" style="font-family:var(--f-head);font-size:30px;font-weight:700"><span class="num">${fmt(r)}</span><span class="cur">${d.cur} ${t('left')}</span></div>
   <div class="bar"><i style="width:${Math.min(100, p / d.amount * 100)}%"></i></div>
   <div class="kv"><span>${t('orig')}</span><span class="num">${fmt(d.amount)} ${d.cur}</span></div>
   <div class="kv"><span>${t('paid_so_far')}</span><span class="num">${fmt(p)} ${d.cur}</span></div>
   <div class="kv"><span>${t('date')}</span><span>${fdate(d.date)}</span></div>
   <div class="kv"><span>${t('due')}</span><span>${d.due ? fdate(d.due) : t('no_due')}</span></div>
   ${d.note ? `<div class="kv"><span>${t('note')}</span><span style="text-align:end">${esc(d.note)}</span></div>` : ''}
   ${d.etype && d.etype !== 'loan' ? `<div class="kv"><span>${t('etype')}</span><span>${t('et_' + d.etype)}</span></div>` : ''}
   ${d.prio && d.prio !== 'normal' ? `<div class="kv"><span>${t('prio')}</span><span>${t('p_' + d.prio)}</span></div>` : ''}
   ${d.inst > 0 ? `<div class="kv"><span>${t('inst_short')}</span><span>${t('inst_per', { a: `<span class="num">${fmt(d.inst)} ${d.cur}</span>`, n: Math.ceil(r / d.inst) })}</span></div>${nextPay(d) ? `<div class="kv"><span>${t('next_inst')}</span><span>${fdate(nextPay(d).date)}</span></div>` : ''}` : ''}
   ${d.riba ? `<div class="kv"><span>${t('riba_tag')}</span><span class="tag riba">⚠️ ${t('riba_tag')}</span></div>${ISL() ? `<div class="warnbox">${t('riba_warn')}</div>` : ''}` : ''}
   ${d.witness && d.witness.name ? `<div class="kv"><span>${t('witness')}</span><span>${esc(d.witness.name)}${d.witness.phone ? ` · <span dir="ltr">${esc(d.witness.phone)}</span>` : ''}</span></div>` : ''}</div>
  ${ISL() && d.dir === 'in' && st.k === 'late' ? `<div class="card grace"><h3 lang="ar">${t('grace_h')}</h3><div style="font-size:13.5px;color:var(--muted)">${t('grace_p', { n: esc(per.name) })}</div>
    <div class="actions"><button class="ghost" data-grace="${d.id}|w">${t('grace_w')}</button><button class="ghost" data-grace="${d.id}|m">${t('grace_m')}</button></div></div>` : ''}
  ${ISL() ? `<div class="actions"><button class="ghost" data-contract="${d.id}">${t('contract_btn')}</button>${d.dir === 'in' && r > 0 ? `<button class="ghost sadaqa" data-sadaqa="${d.id}">${t('sadaqa_btn')}</button>` : ''}</div>` : ''}
  ${opts.sadaqa ? `<div class="card sadaqa-box"><h3>${t('sadaqa_h')}</h3><div style="font-size:13.5px" lang="ar">${t('sadaqa_p')}</div>
    <div class="amount-in"><input id="sqa" type="number" inputmode="decimal" min="0" step="any" value="${r}" aria-label="${t('amount')}"><button class="primary" data-sadaqayes="${d.id}">${t('sadaqa_do')}</button></div></div>` : ''}
  ${r > 0 ? `<div class="card"><h3>${d.dir === 'in' ? t('got_back') : t('paid_some')}</h3>
   <div class="amount-in"><input id="pa" type="number" inputmode="decimal" min="0" step="any" placeholder="0" aria-label="${t('amount')}"><button class="ghost" data-full="${r}">${t('all_left')}</button></div>
   <div class="grid2"><input id="pd" type="date" value="${todayISO()}" aria-label="${t('date')}" style="border:1px solid var(--line);background:var(--paper);border-radius:12px;padding:10px;font:inherit;color:var(--ink)">
   <input id="pn" placeholder="${t('note_opt')}" aria-label="${t('note')}" style="border:1px solid var(--line);background:var(--paper);border-radius:12px;padding:10px;font:inherit;color:var(--ink);min-width:0"></div>
   <button class="primary" data-pay="${d.id}">${t('record_pay')}</button></div>` : ''}
  <div class="card"><h3>${t('history')}</h3><div class="timeline">
   <div class="tl"><span class="dot"></span><div style="flex:1">${d.dir === 'in' ? t('you_lent') : t('you_borrowed')} <b class="num">${fmt(d.amount)} ${d.cur}</b><div style="color:var(--muted);font-size:12px">${fdate(d.date)}</div></div></div>
   ${(d.pays || []).map(x => `<div class="tl"><span class="dot pay"></span><div style="flex:1">${x.sadaqa ? t('sadaqa_x') : t('paid_x')} <b class="num">${fmt(x.a)} ${d.cur}</b>${x.n ? ` · ${esc(x.n)}` : ''}<div style="color:var(--muted);font-size:12px">${fdate(x.d)}</div></div><button class="linkbtn danger" data-delpay="${d.id}|${x.id}" aria-label="${t('del_pay')}">✕</button></div>`).join('')}
  </div></div>
  <div class="card"><h3>${t('receipt')}</h3>
   <div class="photos" id="photos">${(d.photos || []).map(ph => `<button class="ph" data-viewphoto="${ph.id}" aria-label="${t('view_photo')}"><img alt="" data-photo="${ph.id}"></button>`).join('')}
    <label class="ph add" for="photoIn" aria-label="${t('add_photo')}">＋<small>${t('photo')}</small></label></div>
   <input type="file" id="photoIn" accept="image/*" data-for="${d.id}"></div>
  ${r > 0 ? `<div class="card"><h3>${d.dir === 'in' ? t('wa_remind') : t('wa_reassure')}</h3><div class="msg" id="msgtxt">${esc(msg)}</div>
    <div class="actions"><a class="ghost wa" href="${waLink(d)}" target="_blank" rel="noopener">${t('open_wa')}</a><button class="ghost" id="copymsg">${t('copy_msg')}</button></div>
    ${per.phone ? '' : `<div style="font-size:12px;color:var(--muted)">${t('no_phone')} <button class="linkbtn" data-editperson="${d.personId}">${t('add_number')}</button></div>`}</div>` : ''}
  <div class="actions"><button class="ghost" data-edit="${d.id}">${t('edit')}</button><button class="ghost" data-archive="${d.id}">${d.archived ? t('unarchive') : t('archive')}</button></div>
  <button class="ghost danger" data-del="${d.id}">${t('del_debt')}</button>
  ${opts.confirmDel ? `<div class="confirm"><span>${t('del_debt_q')}</span><button data-delyes="${d.id}">${t('yes_delete')}</button></div>` : ''}`);
  document.querySelectorAll('img[data-photo]').forEach(async im => { const u = await photoURL(im.dataset.photo); if (u) im.src = u; else im.closest('.ph').classList.add('missing'); });
}
async function addPhoto(debtId, file) {
  const d = DB.debts[debtId]; if (!d || !file) return;
  toast(t('saving_photo'));
  const blob = await shrinkImage(file).catch(() => null);
  if (!blob) { toast(t('bad_photo')); return; }
  const id = uuid();
  try { await PH.put(id, blob); } catch (e) { toast(t('no_space')); return; }
  d.photos = (d.photos || []).concat({ id, at: Date.now() });
  touch('debt', d); openDetail(d.id); toast(t('photo_added'));
  if (sb && S.user) sb.storage.from(BUCKET).upload(`${S.user.id}/${id}.jpg`, blob, { contentType: 'image/jpeg', upsert: true }).then(({ error }) => { if (error) console.warn('upload', error); });
}
async function viewPhoto(debtId, id) {
  const u = await photoURL(id);
  if (!u) { toast(t('photo_missing')); return; }
  const v = document.createElement('div'); v.className = 'viewer'; v.innerHTML = `<img src="${u}" alt="${t('receipt_photo')}"><div class="viewer-bar"><button class="ghost danger" data-delphoto="${debtId}|${id}">${t('del_photo')}</button><button class="ghost" data-closeviewer>${t('close')}</button></div>`;
  document.body.appendChild(v);
}

// ---------- voice entry: "سلفت لحمزة 200 درهم" ----------
const AR_DIGITS = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9 };
const NUM_WORDS = { 'ميا': 100, 'مية': 100, 'مائة': 100, 'ميتين': 200, 'مئتين': 200, 'ألف': 1000, 'الف': 1000, 'ألفين': 2000, 'الفين': 2000, 'خمسين': 50, 'عشرين': 20, 'ثلاثين': 30, 'تلاتين': 30, 'ربعين': 40, 'أربعين': 40, 'عشرة': 10, 'عشرا': 10 };
function parseSpoken(text) {
  let tx = ' ' + text.replace(/[٠-٩]/g, c => AR_DIGITS[c]).replace(/[،,](?=\d{3})/g, '') + ' ';
  const out = {};
  const m = tx.match(/(\d+(?:[.,]\d+)?)\s*(ألف|الف|k)?/i);
  if (m) out.amount = parseFloat(m[1].replace(',', '.')) * (m[2] ? 1000 : 1);
  else { for (const [w, v] of Object.entries(NUM_WORDS)) if (tx.includes(' ' + w + ' ')) { out.amount = v; break; } }
  if (/أورو|اورو|يورو|euro|€/i.test(tx)) out.cur = 'EUR'; else if (/دولار|dollar|\$/i.test(tx)) out.cur = 'USD'; else if (/درهم|دراهم|dh|mad/i.test(tx)) out.cur = 'MAD';
  if (/تسلفت|تسلّفت|سلفني|سلّفني|عطاني|عليا|خاصني نرد|نرجع ل|اقترضت|أقرضني|أدين ل|borrow|i owe|owe him|owe her|lent me|gave me/i.test(tx)) out.dir = 'out';
  else if (/سلفت|سلّفت|عطيت|سلفتو|سلفتها|عندو|عندها|عليه|عليها|أقرضت|اقرضت|\blent\b|\bgave\b|owes me/i.test(tx)) out.dir = 'in';
  if (/بيزنس|خدمة|الخدمة|سلعة|السلعة|كوموند|فاكتورة|شركة|business/i.test(tx)) out.kind = 'biz';
  // person: existing name mentioned, else word after ل / من
  const known = people().map(p => p.name).sort((a, b) => b.length - a.length).find(n => tx.includes(n) || tx.includes('ل' + n));
  if (known) out.person = known;
  else {
    const en = tx.match(/\b(?:to|from|lent|gave|owe|owes)\s+([A-Z][\w'-]+)/) || tx.match(/\b([A-Z][\w'-]+)\s+(?:owes|lent|gave)\b/);
    const pm = en || tx.match(/(?:\sل|\sلـ|\sمن\s|\sمع\s)\s*([^\s\d]{2,})/);
    if (pm) out.person = pm[1];
  }
  const note = tx.match(/(?:على|ديال|باش|من أجل|\bfor\b)\s+(.+?)\s*$/i); if (note) out.note = note[1].trim();
  return out;
}
function listen() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) { toast(t('no_voice')); $('voiceText')?.focus(); return; }
  const rec = new R(); rec.lang = LANG === 'en' ? 'en-US' : LANG === 'ar' ? 'ar-SA' : 'ar-MA'; rec.interimResults = false; rec.maxAlternatives = 1;
  const btn = $('mic'); btn.classList.add('on'); btn.textContent = t('listening');
  rec.onresult = e => { const txt = e.results[0][0].transcript; $('voiceText').value = txt; fillFromText(txt); };
  rec.onerror = () => toast(t('not_heard'));
  rec.onend = () => { btn.classList.remove('on'); btn.textContent = t('say'); };
  rec.start();
}
function fillFromText(txt) {
  const v = parseSpoken(txt); let n = 0;
  if (v.amount) { $('fa').value = v.amount; n++; }
  if (v.cur) $('fc').value = v.cur;
  if (v.person) { $('fp').value = v.person; const p = findPersonByName(v.person); if (p && p.phone) $('fph').value = p.phone; n++; }
  if (v.note) $('fn').value = v.note;
  if (v.dir) document.querySelector(`[data-setdir="${v.dir}"]`).click();
  if (v.kind) document.querySelector(`[data-setkind="${v.kind}"]`).click();
  toast(n ? t('filled') : t('not_understood'));
}

function openAdd(pre = {}) {
  const e = pre.id ? DB.debts[pre.id] : null;
  const pp = e ? personOf(e) : pre.personId ? DB.people[pre.personId] : null;
  const v = e || { kind: S.space === 'biz' ? 'biz' : 'perso', dir: 'in', amount: '', cur: DB.settings.cur, date: todayISO(), due: '', note: '', prio: 'normal', inst: '', riba: false };
  const pr = v.prio || 'normal';
  sheet(sheetHead(e ? t('edit_debt') : t('add_debt')) + `
  ${e ? '' : `<button class="contact-btn" id="split">${t('t_split')}</button>`}
  ${e ? '' : `<div class="voice"><input id="voiceText" placeholder="${t('voice_ph')}" aria-label="${t('sentence')}"><button class="ghost" id="mic">${t('say')}</button></div>`}
  <div class="seg"><button class="in ${v.dir === 'in' ? 'on' : ''}" data-setdir="in">${t('dir_in')}</button><button class="out ${v.dir === 'out' ? 'on' : ''}" data-setdir="out">${t('dir_out')}</button></div>
  <div class="seg kind"><button class="perso ${v.kind !== 'biz' ? 'on' : ''}" data-setkind="perso">${t('perso')}</button><button class="biz ${v.kind === 'biz' ? 'on' : ''}" data-setkind="biz">${t('biz')}</button></div>
  <div class="field"><label for="fa">${t('amount')}</label><div class="amount-in"><input id="fa" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${esc(v.amount)}">
   <select id="fc" aria-label="${t('currency')}">${CURRENCIES.map(c => `<option ${c === v.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
  <div class="field"><label for="fp">${t('person')}</label><input id="fp" placeholder="${t('name')}" autocomplete="off" autocorrect="off" value="${esc(pp ? pp.name : '')}"><div class="chips namechips" id="fpchips">${pp ? '' : nameChips('')}</div></div>
  <button class="contact-btn" id="pick">${t('pick_contact')}</button>
  <div class="field"><label for="fph">${t('phone_opt')}</label><input id="fph" type="tel" placeholder="+212 6…" dir="ltr" value="${esc(pp ? pp.phone || '' : '')}"></div>
  <div class="grid2"><div class="field"><label for="fd">${t('date')}</label><input id="fd" type="date" value="${esc(v.date)}"></div>
   <div class="field"><label for="fu">${t('due_opt')}</label><input id="fu" type="date" value="${esc(v.due || '')}"></div></div>
  <div class="field"><label>${t('etype')}</label><div class="chips" id="fty" data-v="${v.etype || 'loan'}">${['loan', 'work', 'bought', 'bill', 'other'].map(k => `<button class="chip ${(v.etype || 'loan') === k ? 'on' : ''}" data-setety="${k}">${t('et_' + k)}</button>`).join('')}</div><small id="ftyp" style="color:var(--muted)" ${(v.etype || 'loan') === 'work' ? '' : 'hidden'}>${t('et_work_p')}</small></div>
  <div class="field"><label>${t('prio')}</label><div class="seg prio">${['high', 'normal', 'low'].map(k => `<button class="${k} ${pr === k ? 'on' : ''}" data-setprio="${k}">${t('p_' + k)}</button>`).join('')}</div></div>
  <div class="field"><label for="fi">${t('inst')}</label><input id="fi" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${esc(v.inst || '')}"></div>
  <label class="check"><input type="checkbox" id="friba" ${v.riba ? 'checked' : ''}> ${t('riba_q')}</label>
  <div class="warnbox" id="ribawarn" ${v.riba && ISL() ? '' : 'hidden'}>${t('riba_warn')}</div>
  <div class="field"><label for="fn">${t('note')}</label><textarea id="fn" rows="2" placeholder="${t('note_ph')}">${esc(v.note || '')}</textarea></div>
  ${DB.settings.islamic || (v.witness && v.witness.name) ? `<div class="ayah"><div class="ar" lang="ar" dir="rtl">﴿يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا تَدَايَنتُم بِدَيْنٍ إِلَىٰ أَجَلٍ مُّسَمًّى فَاكْتُبُوهُ﴾</div><small>${t('ayah_ref')} · ${t('ayah_tr')}</small>
   <div class="grid2"><div class="field"><label for="fw">${t('witness_name')}</label><input id="fw" autocomplete="off" value="${esc(v.witness ? v.witness.name || '' : '')}"></div>
   <div class="field"><label for="fwp">${t('witness_phone')}</label><input id="fwp" type="tel" dir="ltr" placeholder="+212 6…" value="${esc(v.witness ? v.witness.phone || '' : '')}"></div></div></div>` : ''}
  <div id="err" class="danger" style="font-size:13px" role="alert"></div>
  <button class="primary" id="save" data-eid="${e ? e.id : ''}" data-d="${v.dir}" data-k="${v.kind}" data-p="${pr}">${e ? t('save_edit') : t('add')}</button>`);
}

async function pickContact() {
  if (!('contacts' in navigator) || !navigator.contacts.select) {
    toast(/iphone|ipad/i.test(navigator.userAgent) ? t('contacts_ios') : t('contacts_no'));
    return null;
  }
  try {
    const [c] = await navigator.contacts.select(['name', 'tel'], { multiple: false });
    if (!c) return null;
    return { name: (c.name && c.name[0]) || '', phone: (c.tel && c.tel[0]) || '' };
  } catch (e) { return null; }
}

// ---------- PIN lock (kept only on this phone, never synced) ----------
async function hashPin(pin) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kunnash:' + pin)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''); }
let locked = !!DB.meta.pin, hiddenAt = 0;
function lockScreen(mode = 'unlock', first = '') {
  let entered = '';
  const title = mode === 'unlock' ? t('pin_enter') : mode === 'set' ? t('pin_choose') : t('pin_again');
  const el = document.createElement('div'); el.className = 'lock'; el.id = 'lock';
  const draw = () => { el.querySelector('.dots').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < entered.length ? 'on' : ''}"></i>`).join(''); };
  el.innerHTML = `<img src="icons/icon.svg" alt="" class="logo"><h2>${title}</h2><div class="dots"></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}">${k}</button>`).join('')}</div>${mode !== 'unlock' ? `<button class="linkbtn" data-k="cancel">${t('cancel')}</button>` : ''}`;
  document.getElementById('lock')?.remove(); document.body.appendChild(el); draw();
  el.addEventListener('click', async ev => {
    const k = ev.target.closest('[data-k]')?.dataset.k; if (k == null) return;
    if (k === 'cancel') { el.remove(); render(); return; }
    if (k === '⌫') entered = entered.slice(0, -1); else if (entered.length < 4) entered += k;
    draw();
    if (entered.length < 4) return;
    if (mode === 'unlock') {
      if (await hashPin(entered) === DB.meta.pin) { locked = false; el.remove(); }
      else { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); entered = ''; draw(); }
    } else if (mode === 'set') { lockScreen('confirm', entered); }
    else { if (entered === first) { DB.meta.pin = await hashPin(entered); save(); el.remove(); render(); toast(t('pin_on')); } else { toast(t('pin_mismatch')); lockScreen('set'); } }
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') hiddenAt = Date.now();
  else if (DB.meta.pin && hiddenAt && Date.now() - hiddenAt > 60000) { locked = true; lockScreen('unlock'); }
});

// ---------- toast ----------
let toastT;
function toast(t, ms = 2800) { clearTimeout(toastT); let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; toastT = setTimeout(() => el.remove(), ms); }

// ---------- export / import ----------
function download(name, text, type) {
  const blob = new Blob([text], { type }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function exportCsv() {
  const q = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const rows = [t('csv_head')];
  allDebts().forEach(d => { const p = personOf(d); rows.push([p.name, p.phone, d.kind === 'biz' ? t('biz_word') : t('perso_word'), d.dir === 'in' ? t('mine') : t('owe'), d.amount, paid(d), left(d), d.cur, d.date, d.due || '', status(d).t, d.note || '']); });
  download(`kunnash-${todayISO()}.csv`, '﻿' + rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv;charset=utf-8');
}
function exportJson() {
  const data = { app: 'kunnash', version: 1, exported_at: new Date().toISOString(), people: people(), debts: allDebts(), settings: DB.settings };
  download(`kunnash-backup-${todayISO()}.json`, JSON.stringify(data, null, 2), 'application/json');
}
function importJson(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (data.app !== 'kunnash') throw new Error('bad file');
      let n = 0;
      (data.people || []).forEach(p => { const cur = DB.people[p.id]; if (!cur || (p.updated_at || 0) > (cur.updated_at || 0)) { DB.people[p.id] = p; DB.meta.dirty[p.id] = 'person'; } });
      (data.debts || []).forEach(d => { const cur = DB.debts[d.id]; if (!cur || (d.updated_at || 0) > (cur.updated_at || 0)) { DB.debts[d.id] = d; DB.meta.dirty[d.id] = 'debt'; n++; } });
      save(); scheduleSync(); render(); toast(t('restored', { n }));
    } catch (e) { toast(t('bad_backup')); }
  };
  r.readAsText(file);
}

// ---------- notifications (shown when the app opens, once a day) ----------
async function maybeNotify() {
  if (!DB.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  if (DB.meta.lastNotify === todayISO()) return;
  const open = allDebts().filter(d => !d.archived && left(d) > 0 && d.due);
  const late = open.filter(d => daysFromToday(d.due) < 0), soon = open.filter(d => { const n = daysFromToday(d.due); return n >= 0 && n <= 1; });
  if (!late.length && !soon.length) return;
  const parts = [];
  if (soon.length) parts.push(t('n_soon', { n: soon.length }));
  if (late.length) parts.push(t('n_late', { n: late.length }));
  try {
    const reg = await navigator.serviceWorker?.ready;
    const urgent = late.concat(soon).sort((a, b) => dayStart(a.due) - dayStart(b.due)).slice(0, 3);
    if (reg) {
      for (const d of urgent) {
        const n = personOf(d).name, st = status(d);
        const title = t(d.dir === 'in' ? 'n_owes_you' : 'n_you_owe', { n, a: `${fmt(left(d))} ${d.cur}` });
        reg.showNotification(title, { body: `${st.t}${d.note ? ' · ' + d.note : ''}`, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: LANG === 'en' ? 'en' : 'ar', dir: LANG === 'en' ? 'ltr' : 'rtl', tag: 'debt-' + d.id,
          data: { open: './#d-' + d.id, wa: waLink(d) }, actions: [{ action: 'wa', title: t('whatsapp') }, { action: 'open', title: t('see') }] });
      }
      if (late.length + soon.length > urgent.length) reg.showNotification(t('app'), { body: parts.join(' · '), icon: 'icons/icon-192.png', tag: 'daily', data: { open: './#debts' } });
    } else new Notification(t('app'), { body: parts.join(' · ') });
    DB.meta.lastNotify = todayISO(); save();
  } catch (e) { console.warn(e); }
}

// ---------- cloud sync (Supabase) ----------
const CFG = window.KUNNASH_CONFIG || {};
const cloudReady = () => !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
let sb = null;
if (cloudReady()) {
  sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
}
// One Supabase project for all of Mouad's apps (Your Love, Miqat, Kunnash): same Google account, same data.
const TBL = CFG.TABLE || 'kunnash_records', BUCKET = CFG.BUCKET || 'kunnash_receipts';
// Moved to a new cloud project? Keep the phone's data and upload all of it there (instead of wiping it as a "different account").
if (cloudReady() && DB.meta.project !== CFG.SUPABASE_URL) {
  if (DB.meta.project || DB.meta.owner) {
    DB.meta.lastPull = null; DB.meta.owner = null; DB.meta.photoMove = true;
    Object.values(DB.people).forEach(p => DB.meta.dirty[p.id] = 'person');
    Object.values(DB.debts).forEach(d => DB.meta.dirty[d.id] = 'debt');
    DB.meta.dirty.settings = 'setting';
  }
  DB.meta.project = CFG.SUPABASE_URL; save();
}
// ---------- Your Love link: debts with the partner show up in both apps ----------
// Your Love keeps couple data in `items` (kind 'debt': {from: lender user id, amt, n, date, paid}); writes go through rpc save_items.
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
    if (!pid) { const p = findPersonByName(LOVE.partner.name); if (p) { DB.settings.partnerPid = p.id; touch('setting', DB.settings); pid = p.id; } }
    const { data: items, error: e2 } = await sb.from('items').select('id,data,updated_at,deleted').eq('kind', 'debt');
    if (e2) return;
    const byYl = {}; allDebts().concat(Object.values(DB.debts).filter(d => d.deleted)).forEach(d => { if (d.ylId) byYl[d.ylId] = d; });
    let changed = false;
    // 1) Your Love → Kunnash
    for (const it of items) {
      const d = byYl[it.id], x = it.data || {};
      if (!d) {
        if (it.deleted || x.src === 'kunnash') continue;
        if (!pid) { if (people().length) continue; const p = upsertPerson(LOVE.partner.name, ''); DB.settings.partnerPid = p.id; touch('setting', DB.settings); pid = p.id; }  // wait until the user picks who the partner is
        const nd = { id: uuid(), personId: pid, dir: x.from === S.user.id ? 'in' : 'out', etype: x.t || 'loan', kind: 'perso', amount: +x.amt || 0, cur: 'MAD', date: x.date || todayISO(), due: '', note: x.n || '', pays: [], archived: false, created_at: Date.now(), prio: 'normal', inst: 0, riba: false, ylId: it.id };
        if (Array.isArray(x.pays) && x.total) { nd.amount = +x.total; nd.pays = ylPays(x.pays); }
        else if (x.paid) nd.pays.push({ id: uuid(), a: nd.amount, d: todayISO(), n: 'Your Love', ts: Date.now() });
        if (x.cur) nd.cur = x.cur;
        DB.debts[nd.id] = nd; touch('debt', nd); nd.ylAt = nd.updated_at; changed = true; continue;
      }
      if ((it.updated_at || 0) <= (d.ylAt || 0)) continue;
      if (it.deleted) { if (!d.deleted) { d.deleted = true; touch('debt', d); d.ylAt = d.updated_at; changed = true; } continue; }
      const r = left(d);
      if (x.t) d.etype = x.t;
      if (Array.isArray(x.pays) && x.total) { d.amount = +x.total; d.pays = ylPays(x.pays); if (x.paid && left(d) > 0) d.pays.push({ id: uuid(), a: left(d), d: todayISO(), n: 'Your Love', ts: Date.now() }); }
      else if (x.paid && r > 0) d.pays = (d.pays || []).concat({ id: uuid(), a: r, d: todayISO(), n: 'Your Love', ts: Date.now() });
      else if (!x.paid && r === 0) { d.pays = []; d.amount = +x.amt || d.amount; }
      else if (!x.paid && +x.amt && +x.amt !== r) d.amount = paid(d) + (+x.amt);
      if (x.n != null && x.src !== 'kunnash') d.note = x.n;
      touch('debt', d); d.ylAt = d.updated_at; changed = true;
    }
    // 2) Kunnash → Your Love (debts with the partner only)
    const rows = [], fresh = [];
    if (pid) Object.values(DB.debts).filter(d => d.personId === pid && (!d.ylId || (d.updated_at || 0) > (d.ylAt || 0))).forEach(d => {
      if (!d.ylId) { if (d.deleted) return; d.ylId = 'debt:kn-' + d.id; fresh.push(d); }
      const r = left(d), base = d.note || t('from_kunnash');
      rows.push({ id: d.ylId, kind: 'debt', private: false, updated_at: d.updated_at || Date.now(), deleted: !!d.deleted,
        data: { from: d.dir === 'in' ? S.user.id : LOVE.partner.user_id, amt: r > 0 ? r : +d.amount, n: r > 0 && r < d.amount ? `${base} (${t('of_total', { a: fmt(d.amount) })})` : base, date: d.date, paid: r <= 0, src: 'kunnash', kid: d.id,
          t: d.etype || 'loan', total: +d.amount, paidAmt: paid(d), cur: d.cur, due: d.due || '', pays: (d.pays || []).map(x => ({ a: +x.a, d: x.d, n: x.n || '', sadaqa: !!x.sadaqa })) } });
    });
    if (rows.length) {
      const { error: e3 } = await sb.rpc('save_items', { p_rows: rows });
      if (!e3) {
        rows.forEach(r => { const d = Object.values(DB.debts).find(x => x.ylId === r.id); if (d) d.ylAt = r.updated_at; });
        if (fresh.length) {
          const meName = (LOVE.me && LOVE.me.name) || '';
          const ev = fresh.map(d => ({ id: 'event:' + uuid(), kind: 'event', private: false, updated_at: Date.now(), deleted: false,
            data: { to: LOVE.partner.user_id, at: Date.now(), text: `💰 ${meName} ${t('love_ev')}: ${fmt(d.amount)} ${d.cur}${d.note ? ' (' + d.note + ')' : ''}` } }));
          await sb.rpc('save_items', { p_rows: ev }).then(() => {}, () => {});
          fresh.forEach(d => sb.functions.invoke('notify', { body: { text: ev[0].data.text } }).catch(() => {}));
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
function setSync(s, msg = '') { S.sync = s; S.syncMsg = msg; const b = document.querySelector('.top .sync'); if (b) b.outerHTML = syncBadge(); if (S.tab === 'settings' && !sheetOpen) render(); }

function applyRemote(row) {
  const store = row.type === 'debt' ? DB.debts : row.type === 'person' ? DB.people : null;
  if (row.type === 'setting') {
    if ((row.updated_at || 0) > (DB.settings.updated_at || 0)) { DB.settings = Object.assign(DB.settings, row.data, { updated_at: row.updated_at }); delete DB.meta.dirty[row.id]; applyTheme(); if (DB.settings.lang && LANGS[DB.settings.lang] != null) { LANG = DB.settings.lang; applyLang(); } }
    return;
  }
  if (!store) return;
  const cur = store[row.id];
  if (!cur || (row.updated_at || 0) > (cur.updated_at || 0)) {
    store[row.id] = Object.assign({}, row.data, { id: row.id, updated_at: row.updated_at, deleted: row.deleted });
    delete DB.meta.dirty[row.id];
  }
}

async function sync() {
  if (!sb || !S.user) return;
  if (syncing) { syncAgain = true; return; }
  if (!navigator.onLine) { setSync('off'); return; }
  syncing = true; setSync('busy');
  try {
    // 1) pull what changed on other devices
    let from = 0, maxTs = DB.meta.lastPull;
    for (;;) {
      let q = sb.from(TBL).select('id,type,data,updated_at,deleted,server_ts').order('server_ts', { ascending: true }).range(from, from + 999);
      if (DB.meta.lastPull) q = q.gt('server_ts', DB.meta.lastPull);
      const { data, error } = await q;
      if (error) throw error;
      data.forEach(row => { applyRemote(row); maxTs = row.server_ts; });
      if (data.length < 1000) break;
      from += 1000;
    }
    // 2) push local changes
    const ids = Object.keys(DB.meta.dirty);
    for (let i = 0; i < ids.length; i += 500) {
      const chunk = ids.slice(i, i + 500).map(id => {
        const type = DB.meta.dirty[id];
        const rec = type === 'debt' ? DB.debts[id] : type === 'person' ? DB.people[id] : DB.settings;
        if (!rec) return null;
        const { updated_at, deleted, ...data } = rec;
        return { id, user_id: S.user.id, type, data, updated_at: updated_at || Date.now(), deleted: !!deleted, _u: updated_at };
      }).filter(Boolean);
      if (!chunk.length) continue;
      const { error } = await sb.from(TBL).upsert(chunk.map(({ _u, ...r }) => r), { onConflict: 'user_id,id' });
      if (error) throw error;
      chunk.forEach(r => { const now = r.type === 'debt' ? DB.debts[r.id] : r.type === 'person' ? DB.people[r.id] : DB.settings; if (now && now.updated_at === r._u) delete DB.meta.dirty[r.id]; });
    }
    DB.meta.lastPull = maxTs; save();
    setSync('ok'); movePhotos(); loveSync();
    if (!sheetOpen) render();
  } catch (e) {
    console.error('sync', e);
    setSync('err', t('sync_failed', { n: e.message || e }));
  } finally {
    syncing = false;
    if (syncAgain) { syncAgain = false; scheduleSync(); }
  }
}

async function signIn() {
  if (!sb) { toast(t('sync_not_on')); return; }
  const redirectTo = location.origin + location.pathname;
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } });
  if (error) toast(t('signin_fail', { n: error.message }));
}
async function signOut(confirmed) {
  if (!confirmed) {
    const pending = Object.keys(DB.meta.dirty).length;
    sheet(sheetHead(t('signout_title')) + `<div class="card" style="font-size:14px">${pending ? `<b class="danger">${t('pending_changes', { n: pending })}</b> ${t('pending_hint')}<br><br>` : ''}${t('signout_p')}</div>
      <button class="primary" id="signoutyes" style="background:var(--out)">${t('signout_yes')}</button><button class="ghost" data-close>${t('no_back')}</button>`);
    return;
  }
  await sb.auth.signOut().catch(() => {});
  DB = blank(); save(); S.user = null; S.gate = true; close(); render();
}

if (sb) {
  sb.auth.onAuthStateChange((event, session) => {
    const prev = S.user && S.user.id;
    S.user = session ? session.user : null;
    if (S.user && prev !== S.user.id) {
      // a different account than the data on this phone? start clean to avoid mixing
      if (DB.meta.owner && DB.meta.owner !== S.user.id) { DB = blank(); }
      DB.meta.owner = S.user.id; DB.meta.localOnly = false; save();
      sync();
    }
    render();
  });
  // show why a Google sign-in failed instead of silently returning to the gate
  (function () {
    const q = new URLSearchParams(location.search + '&' + location.hash.slice(1));
    const err = q.get('error_description') || q.get('error');
    if (err) { setTimeout(() => toast('Google: ' + err.replace(/\+/g, ' '), 15000), 600); history.replaceState(null, '', location.pathname); }
    sb.auth.getSession().then(({ error }) => { if (error) setTimeout(() => toast('Google: ' + error.message, 15000), 600); });
  })();
  window.addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
}

// ---------- events ----------
document.addEventListener('click', async e => {
  if (e.target.id === 'scrim') { close(); return; }
  const b = e.target.closest('button'); if (!b) return;
  const ds = b.dataset;
  if ('close' in ds) { close(); return; }
  if (b.id === 'signin') { signIn(); return; }
  if (b.id === 'stats') { openStats(); return; }
  if (b.id === 'mic') { listen(); return; }
  if ('closeviewer' in ds) { b.closest('.viewer').remove(); return; }
  if (ds.viewphoto) { viewPhoto(document.getElementById('photoIn').dataset.for, ds.viewphoto); return; }
  if (ds.delphoto) { const [did, pid] = ds.delphoto.split('|'); const d = DB.debts[did]; d.photos = (d.photos || []).filter(x => x.id !== pid); touch('debt', d); PH.del(pid); if (sb && S.user) sb.storage.from(BUCKET).remove([`${S.user.id}/${pid}.jpg`]); b.closest('.viewer').remove(); openDetail(did); toast(t('photo_deleted')); return; }
  if (b.id === 'tpin') { if (DB.meta.pin) { delete DB.meta.pin; save(); render(); toast(t('pin_off')); } else lockScreen('set'); return; }
  if (ds.lang) { LANG = ds.lang; DB.settings.lang = LANG; touch('setting', DB.settings); applyLang(); render(); return; }
  if (b.id === 'localonly') { DB.meta.localOnly = true; save(); S.gate = false; render(); return; }
  if (b.id === 'signout') { signOut(false); return; }
  if (b.id === 'signoutyes') { signOut(true); return; }
  if (b.id === 'syncnow') { sync(); return; }
  if (ds.lovelink) { DB.settings.partnerPid = ds.lovelink; touch('setting', DB.settings); openPerson(ds.lovelink); toast(t('love_done', { n: LOVE.partner.name })); loveSync(); return; }
  if (ds.space) { S.space = ds.space; render(); return; }
  if (ds.tab) { S.tab = ds.tab; S.q = ''; if (ds.f) S.filter = ds.f; if (sheetOpen) close(); render(); scrollTo(0, 0); return; }
  if (b.id === 'add' || b.id === 'add2') { openAdd(); return; }
  if (ds.open) { openDetail(ds.open); return; }
  if (ds.person) { openPerson(ds.person); return; }
  if (ds.addfor) { openAdd({ personId: ds.addfor }); return; }
  if (ds.filter) { S.filter = ds.filter; render(); return; }
  if (ds.dir) { S.dirF = ds.dir; render(); return; }
  // settings
  if (b.id === 'tn') {
    if (!DB.settings.notify) {
      const perm = await Notification.requestPermission().catch(() => 'denied');
      if (perm !== 'granted') { toast(t('allow_notif')); return; }
    }
    DB.settings.notify = !DB.settings.notify; touch('setting', DB.settings); render();
    toast(DB.settings.notify ? t('notif_on') : t('notif_off')); if (DB.settings.notify) maybeNotify(); return;
  }
  if (b.id === 'tisl') { DB.settings.islamic = !DB.settings.islamic; touch('setting', DB.settings); render(); toast(DB.settings.islamic ? t('isl_on') : t('isl_off')); return; }
  if (ds.contract) { openContract(ds.contract); return; }
  if (b.id === 'plan') { openPlan(); return; }
  if (b.id === 'budget') { openBudget(); return; }
  if (b.id === 'zakat') { openZakat(); return; }
  if (b.id === 'will') { openWill(); return; }
  if (b.id === 'split') { openSplit(); return; }
  if (ds.stmt) { openStatement(ds.stmt); return; }
  if (b.id === 'duanext') { DB.meta.duaI = ((DB.meta.duaI ?? (Math.floor(Date.now() / 864e5) % DUAS.length)) + 1) % DUAS.length; save(); render(); return; }
  if (b.id === 'istg') { const m = DB.meta.istighfar && DB.meta.istighfar.d === todayISO() ? DB.meta.istighfar : { d: todayISO(), n: 0 }; m.n++; DB.meta.istighfar = m; save(); if (navigator.vibrate) navigator.vibrate(12);
    const ring = b.querySelector('.ring'); ring.style.setProperty('--p', Math.min(100, m.n)); ring.querySelector('b').textContent = m.n; b.querySelector('small').textContent = t('istighfar_p', { n: m.n }); if (m.n === 100) { b.classList.add('full'); toast(t('istighfar_done')); } return; }
  if (ds.sadaqa) { openDetail(ds.sadaqa, { sadaqa: true }); setTimeout(() => { const el = document.querySelector('.sadaqa-box'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50); return; }
  if (ds.sadaqayes) { const d = DB.debts[ds.sadaqayes], a = Math.min(parseFloat($('sqa').value), left(d)); if (!(a > 0)) { toast(t('bad_amount')); return; }
    d.pays = d.pays || []; d.pays.push({ id: uuid(), a, d: todayISO(), n: '', sadaqa: true, ts: Date.now() }); touch('debt', d); render(); openDetail(d.id); toast(t('sadaqa_done'), 4000); if (!left(d)) celebrate(true); return; }
  if (ds.grace) { const [id, k] = ds.grace.split('|'), d = DB.debts[id], base = d.due && d.due > todayISO() ? d.due : todayISO(); d.due = k === 'w' ? addDays(base, 7) : addMonths(base, 1); touch('debt', d); render(); openDetail(d.id); toast(t('grace_done', { n: fdate(d.due) })); return; }
  if (b.id === 'bprev' || b.id === 'bnext') { S.bm = addMonths(S.bm + '-01', b.id === 'bprev' ? -1 : 1).slice(0, 7); openBudget(true); return; }
  if (ds.btype) { document.querySelectorAll('[data-btype]').forEach(x => x.classList.toggle('on', x === b)); S.btype = ds.btype; fillCats(); return; }
  if (b.id === 'badd') { const a = parseFloat($('ba').value); if (!(a > 0)) { toast(t('bad_amount')); return; }
    const B = DB.settings.budget = DB.settings.budget || []; B.push({ id: uuid(), m: S.bm, ty: S.btype || 'exp', c: $('bc').value, a, n: $('bn').value.trim() }); touch('setting', DB.settings); openBudget(true); return; }
  if (ds.bdel) { DB.settings.budget = (DB.settings.budget || []).filter(x => x.id !== ds.bdel); touch('setting', DB.settings); openBudget(true); toast(t('b_deleted')); return; }
  if (b.id === 'btoplan') { const bt = budgetTotals(S.bm); DB.settings.plan = Object.assign(DB.settings.plan || {}, { income: bt.inc, fixed: bt.exp, extra: '' }); touch('setting', DB.settings); openPlan(true); return; }
  if (b.id === 'splitdo') { doSplit(); return; }
  if (b.id === 'cprint') { document.body.classList.add('printing'); setTimeout(() => { window.print(); }, 50); return; }
  if (b.id === 'exportCsv') { exportCsv(); return; }
  if (b.id === 'exportJson') { exportJson(); return; }
  if (b.id === 'importJson') { $('importFile').click(); return; }
  if (b.id === 'install' && deferredInstall) { deferredInstall.prompt(); deferredInstall = null; render(); return; }
  // people
  if (ds.editperson) { openPerson(ds.editperson, false, true); return; }
  if (ds.saveperson) {
    const p = DB.people[ds.saveperson], name = $('pn_name').value.trim();
    if (!name) { toast(t('name_empty')); return; }
    const other = findPersonByName(name);
    if (other && other.id !== p.id) { toast(t('name_taken')); return; }
    p.name = name; p.phone = $('pn_phone').value.trim(); touch('person', p); render(); openPerson(p.id); toast(t('saved_t')); return;
  }
  if (b.id === 'pickForPerson') { const c = await pickContact(); if (c) { if (c.phone) $('pn_phone').value = c.phone; } return; }
  if (ds.delperson) { openPerson(ds.delperson, true); return; }
  if (ds.delpersonyes) {
    const p = DB.people[ds.delpersonyes];
    allDebts().filter(d => d.personId === p.id).forEach(d => { d.deleted = true; touch('debt', d); });
    p.deleted = true; touch('person', p); close(); render(); toast(t('deleted_t')); return;
  }
  // debt detail
  if (ds.full) { $('pa').value = ds.full; return; }
  if (ds.pay) {
    const d = DB.debts[ds.pay], a = parseFloat($('pa').value);
    if (!(a > 0)) { toast(t('bad_amount')); return; }
    d.pays = d.pays || [];
    d.pays.push({ id: uuid(), a: Math.min(a, left(d)), d: $('pd').value || todayISO(), n: $('pn').value.trim(), ts: Date.now() });
    d.pays.sort((x, y) => dayStart(x.d) - dayStart(y.d));
    touch('debt', d); render(); openDetail(d.id);
    if (left(d)) toast(t('pay_saved')); else celebrate(); return;
  }
  if (ds.delpay) { const [did, pid] = ds.delpay.split('|'); const d = DB.debts[did]; d.pays = d.pays.filter(x => x.id !== pid); touch('debt', d); render(); openDetail(did); toast(t('pay_deleted')); return; }
  if (b.id === 'copymsg') {
    const txt = $('msgtxt').textContent;
    try { await navigator.clipboard.writeText(txt); toast(t('copied')); } catch (err) { getSelection().selectAllChildren($('msgtxt')); toast(t('select_copy')); }
    return;
  }
  if (ds.archive) { const d = DB.debts[ds.archive]; d.archived = !d.archived; touch('debt', d); render(); openDetail(d.id); toast(d.archived ? t('archived_t') : t('unarchived_t')); return; }
  if (ds.del) { openDetail(ds.del, { confirmDel: true }); return; }
  if (ds.delyes) { const d = DB.debts[ds.delyes]; d.deleted = true; touch('debt', d); close(); render(); toast(t('deleted_t')); return; }
  if (ds.edit) { openAdd({ id: ds.edit }); return; }
  // add / edit form
  if (ds.setdir) { document.querySelectorAll('[data-setdir]').forEach(x => x.classList.toggle('on', x === b)); $('save').dataset.d = ds.setdir; return; }
  if (ds.setety) { document.querySelectorAll('[data-setety]').forEach(x => x.classList.toggle('on', x === b)); $('fty').dataset.v = ds.setety; $('ftyp').hidden = ds.setety !== 'work'; return; }
  if (ds.pickname !== undefined) { const p = findPersonByName(ds.pickname); $('fp').value = ds.pickname; if (p && p.phone) $('fph').value = p.phone; $('fpchips').innerHTML = ''; return; }
  if (ds.setprio) { document.querySelectorAll('[data-setprio]').forEach(x => x.classList.toggle('on', x === b)); $('save').dataset.p = ds.setprio; return; }
  if (ds.setkind) { document.querySelectorAll('[data-setkind]').forEach(x => x.classList.toggle('on', x === b)); $('save').dataset.k = ds.setkind; return; }
  if (b.id === 'pick') { const c = await pickContact(); if (c) { if (c.name) $('fp').value = c.name; if (c.phone) $('fph').value = c.phone; } return; }
  if (b.id === 'save') {
    const a = parseFloat($('fa').value), name = $('fp').value.trim(), err = $('err');
    if (!(a > 0)) { err.textContent = t('err_amount'); $('fa').focus(); return; }
    if (!name) { err.textContent = t('err_name'); $('fp').focus(); return; }
    const p = upsertPerson(name, $('fph').value.trim());
    const v = { kind: ds.k, dir: ds.d, amount: a, cur: $('fc').value, personId: p.id, date: $('fd').value || todayISO(), due: $('fu').value, note: $('fn').value.trim(), prio: ds.p || 'normal', etype: $('fty').dataset.v || 'loan', inst: parseFloat($('fi').value) > 0 ? parseFloat($('fi').value) : 0, riba: $('friba').checked };
    if ($('fw')) { const wn = $('fw').value.trim(), wp = $('fwp').value.trim(); v.witness = wn || wp ? { name: wn, phone: wp } : null; }
    if (ds.eid) { const d = Object.assign(DB.debts[ds.eid], v); touch('debt', d); render(); openDetail(d.id); toast(t('edit_saved')); }
    else { const d = Object.assign({ id: uuid(), pays: [], archived: false, created_at: Date.now() }, v); DB.debts[d.id] = d; touch('debt', d); close(); render(); toast(t('debt_added')); }
    return;
  }
});
document.addEventListener('input', e => {
  if (['pin_', 'pfx', 'pex'].includes(e.target.id)) planCalc();
  if (e.target.id === 'pin_' || e.target.id === 'pfx' || e.target.id === 'pex') { DB.settings.plan = { income: parseFloat($('pin_').value) || 0, fixed: parseFloat($('pfx').value) || 0, extra: $('pex').value }; clearTimeout(S.planT); S.planT = setTimeout(() => touch('setting', DB.settings), 800); }
  if (e.target.closest && e.target.closest('#zkform')) zakatCalc();
  if (e.target.id === 'sta' || e.target.id === 'stn') splitCalc();
  if (e.target.id === 'q') { S.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('q'); q.focus(); q.setSelectionRange(pos, pos); }
  if (e.target.id === 'fp') { const c = $('fpchips'); if (c) c.innerHTML = nameChips(e.target.value); }
  if (e.target.id === 'fp') { const p = findPersonByName(e.target.value); if (p && p.phone && !$('fph').value) $('fph').value = p.phone; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'friba') { const w = $('ribawarn'); if (w) w.hidden = !(e.target.checked && ISL()); }
  if (e.target.closest && e.target.closest('#zkform')) zakatCalc();
  if (e.target.id === 'stme') splitCalc();
  if (e.target.id === 'cur') { DB.settings.cur = e.target.value; touch('setting', DB.settings); render(); }
  if (e.target.id === 'theme') { DB.settings.theme = e.target.value; touch('setting', DB.settings); applyTheme(); render(); }
  if (e.target.id === 'photoIn' && e.target.files[0]) { addPhoto(e.target.dataset.for, e.target.files[0]); e.target.value = ''; }
  if (e.target.id === 'voiceText') fillFromText(e.target.value);
  if (e.target.id === 'importFile' && e.target.files[0]) { importJson(e.target.files[0]); e.target.value = ''; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetOpen) close(); });

// ---------- boot ----------
LANG = DB.settings.lang && LANGS[DB.settings.lang] != null ? DB.settings.lang : (/^en/i.test(navigator.language || '') ? 'en' : 'dar');
applyLang();
applyTheme();
if (!cloudReady()) S.gate = false;
render();
if (locked) lockScreen('unlock');
function openFromHash() {
  const h = location.hash.slice(1);
  if (h.startsWith('d-') && DB.debts[h.slice(2)]) { history.replaceState(null, '', location.pathname); openDetail(h.slice(2)); }
  else if (h === 'debts') { history.replaceState(null, '', location.pathname); S.tab = 'debts'; S.filter = 'late'; render(); }
}
openFromHash(); window.addEventListener('hashchange', openFromHash);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // pick up new versions right away: check for an update on every open, and reload once when the new version takes over
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); }); }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded && !sheetOpen) { reloaded = true; location.reload(); } });
}
setTimeout(maybeNotify, 1500);
// expose a tiny hook for tests
window.__kunnash = { get DB() { return DB; }, render, sync };
})();
