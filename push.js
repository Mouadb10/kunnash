// دين – real push notifications: due-date reminders arrive even when the app is closed.
// The phone uploads its upcoming reminders (next 15 days) to Supabase (rpc push_plan); the shared
// 'cron' edge function sends each one on time. Uses the globals of app.js (sb, S, DB, CFG, t, ...).
(function () {
  const APP = 'dayn';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
  const ready = () => typeof sb !== 'undefined' && sb && S.user && CFG.VAPID_PUBLIC_KEY && 'PushManager' in window && 'serviceWorker' in navigator;

  async function saveSub(sub) {
    const j = sub.toJSON();
    const { error } = await sb.from('push_subs').upsert({ endpoint: j.endpoint, user_id: S.user.id, sub: j, app: APP, seen_at: new Date().toISOString() }, { onConflict: 'endpoint' });
    if (error) throw error;
  }
  // make sure this phone is subscribed and the server knows it (repairs itself on every open)
  async function ensureSub() {
    if (!ready() || !DB.settings.notify || Notification.permission !== 'granted') return false;
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(CFG.VAPID_PUBLIC_KEY) });
    await saveSub(sub);
    return true;
  }
  // reminders follow the settings of the notifications page: X days before at the chosen hour,
  // the day itself at 09:00, then 3 and 10 days late (unless late reminders are off)
  function rows() {
    const out = [], now = Date.now(), nt = DB.settings.nt || {};
    const before = nt.before == null ? 1 : +nt.before, [hh, mm] = String(nt.hour || '20:00').split(':').map(Number);
    const at = (iso, addDays, h, m) => { const d = dayStart(iso); d.setDate(d.getDate() + addDays); d.setHours(h, m || 0, 0, 0); return +d; };
    const steps = [[0, 9, 0, 'st_today']];
    if (before > 0) steps.unshift([-before, hh, mm, before === 1 ? 'st_tomorrow' : null]);
    if (nt.late !== false) steps.push([3, 9, 0, 'late'], [10, 9, 0, 'late']);
    for (const d of allDebts()) {
      if (d.archived || d.term == 1 || d.like == 3 || left(d) <= 0) continue;
      const np = nextPay(d); if (!np) continue;
      const n = personOf(d).name;
      const title = t(d.dir === 'in' ? 'n_owes_you' : 'n_you_owe', { n, a: `${fmt(np.amount)} ${d.cur}` });
      steps.forEach(([k, h, m, lab]) => {
        const ms = at(np.date, k, h, m); if (ms < now - 60000 || ms > now + 15 * 864e5) return;
        const body = lab === 'late' ? t('st_late', { n: k }) : lab ? t(lab) : t('st_soon', { n: -k });
        out.push({ key: `d:${d.id}:${np.date}:${k}`, at: ms, title, body: body + (d.note ? ' · ' + d.note : ''), open: './#d-' + d.id });
      });
    }
    return out.sort((a, b) => a.at - b.at).slice(0, 300);
  }
  let timer = null, last = '';
  async function plan() {
    try {
      if (!ready()) return;
      const on = await ensureSub();
      const list = on ? rows() : [], sig = JSON.stringify(list);
      if (sig === last) return;
      const { error } = await sb.rpc('push_plan', { p_app: APP, p_rows: list });
      if (!error) last = sig;
    } catch (e) { console.warn('push', e); }
  }
  const soon = (ms = 4000) => { clearTimeout(timer); timer = setTimeout(plan, ms); };

  // after any tap (a debt added, paid, edited, notifications switched) and whenever the app comes back
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button');
    if (b && b.id === 'tn' && ios && !installed()) toast(t('push_ios'), 10000);
    soon();
  }, true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') soon(2500); });
  if (typeof sb !== 'undefined' && sb) sb.auth.onAuthStateChange(() => soon(3000));
  soon(5000);
})();
