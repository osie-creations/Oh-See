/* Oh-See data: what's saved, plus the plain rules that notice what's coming and what's missing.
   Records use the same shapes as the live Oh-See app, so either one can read the other's. */
(() => {
'use strict';

/* ---------- days, always local ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const at = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const D = {
  iso, at, WD, MO, today: () => iso(new Date()), ok: s => /^\d{4}-\d{2}-\d{2}$/.test(s || ''),
  add(s, n) { const d = at(s); d.setDate(d.getDate() + n); return iso(d); },
  diff: (a, b) => Math.round((at(a) - at(b)) / 864e5),
  wd: s => WD[at(s).getDay()], ws: s => WD[at(s).getDay()].slice(0, 3), n: s => at(s).getDate(), mo: s => MO[at(s).getMonth()], ms: s => MO[at(s).getMonth()].slice(0, 3),
  sun: s => D.add(s, -at(s).getDay()),
  long: s => D.wd(s) + ', ' + D.mo(s) + ' ' + D.n(s), short: s => D.ws(s) + ', ' + D.ms(s) + ' ' + D.n(s), md: s => D.ms(s) + ' ' + D.n(s),
  /* how a person would say it */
  say(s) { const k = D.diff(s, D.today()); return k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : k === -1 ? 'Yesterday' : k > 1 && k < 7 ? D.wd(s) : D.short(s) + (at(s).getFullYear() !== new Date().getFullYear() && Math.abs(k) > 200 ? ', ' + at(s).getFullYear() : ''); },
  left(s) { const k = D.diff(s, D.today()); return k === 0 ? ['', 'Today'] : k === 1 ? ['1', 'day'] : k < 0 ? [String(-k), -k === 1 ? 'day ago' : 'days ago'] : k < 21 ? [String(k), 'days'] : [String(Math.round(k / 7)), 'weeks']; },
  time(t) { if (!t) return ''; const m = /^(\d{1,2}):(\d{2})$/.exec(t); if (!m) return t; let h = +m[1]; const p = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m[2] === '00' ? '' : ':' + m[2]) + ' ' + p; }
};

/* ---------- saved records ---------- */
const COLS = ['projects', 'campaigns', 'posts', 'todos', 'ideas', 'events', 'accounts', 'assets', 'pitches', 'briefings'];
const S = { ready: false, mode: 'loading', me: null, chats: [], prefs: {}, keyDates: [], times: null }; COLS.forEach(c => S[c] = []); /* kept by the earlier Oh-See in its own way: plans, chats everyone shares, researched answers */ const OLD = ['plans', 'asks']; S.plans = []; S.asks = []; S.oldChats = [];
const subs = new Set(); let queued = false; const changed = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; cache.clear(); settle(); subs.forEach(f => f()); }); };
let db = null; const busy = new Map(), loose = new Map();
/* one write at a time for each record, always sending the newest version */
async function save(path, make) {
  if (!db) { loose.set(path, make); keepLocal(); return; } const q = busy.get(path); if (q) { q.next = make; return; } const st = { next: make }; busy.set(path, st);
  while (st.next) { const f = st.next; st.next = null; try { const v = f(); if (v == null) await db.doc(path).delete(); else await db.doc(path).set(v); } catch (e) { console.warn('save', path, e && e.message); Store.trouble && Store.trouble(e); } } busy.delete(path);
}
const strip = o => { const { id, ...r } = o; return JSON.parse(JSON.stringify(r)); };
const LK = 'ohsee-local'; let lt = 0; function keepLocal() { clearTimeout(lt); lt = setTimeout(() => { try { const o = {}; [...COLS, ...OLD, 'oldChats', 'chats', 'prefs', 'keyDates', 'times'].forEach(c => o[c] = S[c]); localStorage.setItem(LK, JSON.stringify(o)); } catch (e) {} }, 300); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const list = c => all(c), get = (c, id) => { const x = S[c].find(x => x.id === id); return x ? (x.gone ? undefined : x) : (c === 'campaigns' || c === 'posts') && /^plan-/.test(id || '') ? all(c).find(x => x.id === id) : undefined; };
const pathOf = (c, id) => c === 'chats' && S.me ? 'data/users/' + S.me + '/chat-' + id : c + '/' + id;
function put(c, o) { o = { ...o, id: o.id || uid() }; delete o.ex; const i = S[c].findIndex(x => x.id === o.id); if (i < 0) S[c] = [...S[c], o]; else S[c] = S[c].map(x => x.id === o.id ? o : x); changed(); save(pathOf(c, o.id), () => { const x = S[c].find(x => x.id === o.id); return x ? strip(x) : null; }); if (c === 'campaigns' && /^plan-/.test(o.id)) mirror(o); return o; }
const patch = (c, id, p) => { const x = get(c, id); return x ? put(c, { ...x, ...p }) : null; };
function del(c, id) {
  const x = get(c, id); if (!x) return null; const was = S[c].some(y => y.id === id), old = /^plan-/.test(id) && (c === 'campaigns' || c === 'posts');
  if (old && c === 'posts') { put(c, { id, gone: true }); return x; }
  S[c] = S[c].filter(y => y.id !== id); if (old) { const p = S.plans.find(y => 'plan-' + y.id === id); if (p) { binned.set(id, p); S.plans = S.plans.filter(y => y !== p); save('plans/' + p.id, () => null); } }
  changed(); if (was) save(pathOf(c, id), () => null); return x;
}
/* a plan from the earlier app keeps its own record; ticking a step here ticks it there too, and Undo brings it back */
const binned = new Map();
function mirror(o) {
  let p = S.plans.find(y => 'plan-' + y.id === o.id); if (!p && binned.has(o.id)) { p = binned.get(o.id); binned.delete(o.id); S.plans = [...S.plans, p]; save('plans/' + p.id, () => strip(S.plans.find(y => y.id === p.id) || p)); }
  if (!p) return; const done = {}; (o.steps || []).forEach(s => { if (s.k && s.done) done[s.k] = true; }); const was = Object.keys(p.done || {}).filter(k => p.done[k]).sort().join(); if (was === Object.keys(done).sort().join()) return;
  const q = { ...p, done }; S.plans = S.plans.map(y => y.id === p.id ? q : y); save('plans/' + p.id, () => strip(S.plans.find(y => y.id === p.id) || q));
}
function pref(p) { S.prefs = { ...S.prefs, ...p }; changed(); if (db) save(S.me ? 'data/users/' + S.me + '/prefs' : 'prefs/ui', () => strip(S.prefs)); else keepLocal(); }

async function start() {
  const c = self.claude; let got = null, late = null; 
  if (c && c.use) { late = c.use('db').catch(() => null); got = await Promise.race([late, limit()]); if (got === 'slow') got = null; else late = null; }
  if (!got) { try { const o = JSON.parse(localStorage.getItem(LK) || 'null'); if (o) for (const k in o) if (k in S) S[k] = o[k]; } catch (e) {} S.mode = 'local'; S.ready = true; changed(); if (late) late.then(d => { if (d && !db) attach(c, d); }); return; }
  await attach(c, got);
}
const limit = () => new Promise(r => setTimeout(() => r('slow'), 9000));
/* the saved copy can turn up late on a slow connection: switch to it and send up anything added meanwhile */
async function attach(c, got) {
  try { const u = await Promise.race([c.use('user').catch(() => null), limit()]); if (u && u !== 'slow' && u.id) S.me = await u.id(); } catch (e) {} db = got; const held = [...loose]; loose.clear(); held.forEach(([p, f]) => { if (!/^(prefs|chats)\//.test(p)) save(p, f); }); try { localStorage.removeItem(LK); } catch (e) {}
  const wait = new Set(COLS), tick = k => { wait.delete(k); if (!wait.size) { S.ready = true; S.mode = 'live'; } changed(); };
  setTimeout(() => { if (!S.ready) { S.ready = true; S.mode = 'live'; changed(); } }, 10000);
  for (const k of COLS) db.collection(k).onSnapshot(s => { const m = s.docs.map(d => ({ id: d.id, ...d.data() })); S[k] = m.map(x => busy.has(k + '/' + x.id) ? S[k].find(y => y.id === x.id) || x : x).concat(S[k].filter(x => busy.has(k + '/' + x.id) && !m.some(y => y.id === x.id))); tick(k); }, () => tick(k));
  for (const k of OLD) db.collection(k).onSnapshot(s => { S[k] = s.docs.map(d => ({ id: d.id, ...d.data() })).map(x => busy.has(k + '/' + x.id) ? S[k].find(y => y.id === x.id) || x : x); changed(); }, () => {});
  db.collection('chats').onSnapshot(s => { const a = s.docs.map(d => ({ id: d.id, ...d.data() })); if (S.me) S.oldChats = a; else S.chats = a; changed(); }, () => {});
  db.doc('config/keyDates').onSnapshot(s => { if (s.exists) S.keyDates = s.data().items || []; changed(); }, () => {});
  db.doc('config/postingTimes').onSnapshot(s => { if (s.exists) S.times = s.data(); changed(); }, () => {});
  if (S.me) db.collection('data/users/' + S.me).onSnapshot(s => { const a = []; s.docs.forEach(d => { if (d.id === 'prefs') { if (!busy.has('data/users/' + S.me + '/prefs')) S.prefs = { ...d.data() }; } else if (d.id.startsWith('chat-')) a.push({ id: d.id.slice(5), ...d.data() }); }); S.chats = a; S.prefsIn = true; changed(); }, () => { S.prefsIn = true; changed(); });
  else { db.doc('prefs/ui').onSnapshot(s => { if (s.exists) S.prefs = { ...s.data() }; S.prefsIn = true; changed(); }, () => { S.prefsIn = true; changed(); }); }
}

/* ---------- records from the earlier Oh-See, shown in their new homes ---------- */
const APP = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', x: 'X', twitter: 'X' };
/* it filed things under "church", "film" or "other"; find the client that means */
const whose = k => { const cs = S.projects; return !k ? '' : (cs.find(c => c.id === k) || cs.find(c => c.kind === k) || (k === 'other' ? cs.find(c => c.kind === 'personal' || c.id === 'personal') : null) || {}).id || ''; };
function settle() {
  const ids = new Set(S.projects.map(p => p.id));
  for (const c of ['ideas', 'accounts', 'posts', 'todos', 'campaigns', 'assets', 'pitches']) { let hit = false; const L = S[c].map(x => { const w = x.project && x.project !== 'all' && !ids.has(x.project) ? whose(x.project) : '', a = c === 'posts' && APP[x.platform], v = c === 'posts' && x.visual && !x.note; if (!w && !a && !v) return x; hit = true; return { ...x, ...(w ? { project: w } : {}), ...(a ? { platform: a } : {}), ...(v ? { note: x.visual } : {}) }; }); if (hit) S[c] = L; }
}
const clock = s => { s = String(s || ''); const m = /(\d{1,2})(?::(\d{2}))?\s*(?:[–-]\s*(\d{1,2})(?::\d{2})?\s*)?([ap])\.?\s?m/i.exec(s); if (!m) return /^\d{2}:\d{2}$/.test(s) ? s : /evening/i.test(s) ? '19:00' : /midday|noon/i.test(s) ? '12:00' : /morning/i.test(s) ? '09:00' : ''; let pm = /p/i.test(m[4]); if (pm && m[3] && +m[1] % 12 > +m[3] % 12) pm = false; return pad(+m[1] % 12 + (pm ? 12 : 0)) + ':' + (m[2] || '00'); };
/* a plan becomes a campaign: its tasks are the steps, its posting calendar is real posts */
const fromPlans = () => memo('plans', () => {
  const C = [], P = [], t = D.today(); S.plans.forEach(p => {
    const x = p.plan || {}, id = 'plan-' + p.id, w = whose(p.project) || whose('other') || (S.projects[0] || {}).id || '', days = [...(x.content || []).map(c => c.date), ...(x.tasks || []).map(c => c.due), p.keyDate].filter(D.ok).sort(), start = days[0] || '', end = days[days.length - 1] || '';
    C.push({ id, project: w, name: x.title || p.title || 'Campaign', message: x.bigIdea || x.keyMessage || '', status: end && end < t ? 'done' : start && start <= t ? 'live' : 'planning', start, end, created: p.created, ...(p.sample ? { sample: true } : {}), steps: (x.tasks || []).map(k => ({ t: k.task, date: D.ok(k.due) ? k.due : '', owner: /^you$/i.test(k.owner || 'you') ? 'you' : k.owner, k: k.id, done: !!(p.done || {})[k.id] })), more: { summary: x.summary, keyMessage: x.keyMessage, audience: x.audience, kpis: x.kpis, phases: x.phases, partners: x.partners, budget: x.budget, risks: x.risks, measure: x.measure } });
    (x.content || []).forEach((c, i) => P.push({ id: id + '-' + i, campaign: id, project: w, idea: c.idea || '', platform: APP[String(c.platform || '').toLowerCase()] || 'Instagram', format: c.format || 'Post', date: D.ok(c.date) ? c.date : '', time: clock(c.time), caption: '', status: D.ok(c.date) && c.date < t ? 'past' : D.ok(c.date) ? 'draft' : 'idea', created: (p.created || 0) + i, ...(p.sample ? { ex: true } : {}) }));
  }); return { campaigns: C, posts: P };
});
/* everything of one kind: what is saved here, plus what an earlier plan holds and nobody has changed yet */
const all = c => c !== 'campaigns' && c !== 'posts' ? S[c] : memo('all' + c, () => { const have = new Set(S[c].map(x => x.id)); return [...S[c].filter(x => !x.gone), ...fromPlans()[c].filter(x => !have.has(x.id))]; });
/* your own chats, the ones from before, and answers that were researched for you */
const chats = () => memo('chats', () => { const have = new Set(S.chats.map(c => c.id)), o = [...S.chats, ...S.oldChats.filter(c => !have.has(c.id))]; S.asks.forEach(a => { if (a.answer && !have.has('ask-' + a.id)) o.push({ id: 'ask-' + a.id, title: a.q, updated: a.answeredAt || a.ts, msgs: [{ r: 'u', c: a.q }, { r: 'a', c: a.answer, src: (a.sources || []).map(s => ({ url: s.url, name: s.name })) }] }); }); return o.sort((x, y) => (y.updated || 0) - (x.updated || 0)); });
/* bring in a saved copy: this app's own file, or the older app's. Adds what is missing and never replaces anything */
function bring(o) {
  let n = 0; const flat = x => x && x.data && typeof x.data === 'object' && !Array.isArray(x.data) ? { id: x.id, ...x.data } : x;
  for (const c of [...COLS, ...OLD]) for (const y of Array.isArray(o[c]) ? o[c] : []) { const x = flat(y); if (!x || !x.id || typeof x.id !== 'string' || /[\/]/.test(x.id) || S[c].some(z => z.id === x.id)) continue; put(c, x); n++; }
  for (const y of [...(Array.isArray(o.chats) ? o.chats : []), ...(Array.isArray(o.oldChats) ? o.oldChats : [])]) { const x = flat(y); if (!x || !x.id || !Array.isArray(x.msgs) || [...S.chats, ...S.oldChats].some(z => z.id === x.id)) continue; put('chats', x); n++; }
  const cfg = {}; (Array.isArray(o.config) ? o.config : []).forEach(y => { if (y && y.id) cfg[y.id] = y.data || y; }); const kd = o.keyDates || (cfg.keyDates || {}).items, tm = o.times || cfg.postingTimes;
  if (Array.isArray(kd) && kd.length && !S.keyDates.length) { S.keyDates = kd; save('config/keyDates', () => ({ items: S.keyDates })); n++; } if (tm && tm.platforms && !S.times) { S.times = tm; save('config/postingTimes', () => strip({ ...S.times, id: '' })); n++; }
  changed(); return n;
}

/* ---------- looking things up ---------- */
const cache = new Map(); const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const HUES = ['#c8503c', '#1f7a78', '#6f57c4', '#b8860b', '#b23a7a', '#2f6fb0', '#4f7f3a', '#7a5a48'];
const clients = () => memo('clients', () => S.projects.slice().sort((a, b) => (a.order || 99) - (b.order || 99)).map((p, i) => ({ ...p, color: deep(/^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : HUES[i % HUES.length]), sign: p.sign || fit((p.name || 'Client').replace(/\s+(Ministries|Church|Studios?|LLC|Inc\.?|Productions?)\b.*$/i, '')) })));
/* a name short enough for a sign, never cut mid-word */
function fit(s) { if (s.length <= 16) return s; const w = s.split(/\s+/); let o = w[0]; for (const x of w.slice(1)) { if ((o + ' ' + x).length > 16) break; o += ' ' + x; } return o.slice(0, 16); }
/* keep white text readable on every client colour */
function deep(h) { let c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const L = a => { const v = a.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }; for (let i = 0; i < 30 && 1.05 / (L(c) + .05) < 4.6; i++) c = c.map(x => x * .95); return '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); }
const client = id => clients().find(p => p.id === id) || null;
const NONE = { id: '', name: 'No client', sign: 'No client', color: '#7d7787' };
const who = id => client(id) || NONE;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
/* key dates from the shared calendar and the ones you add, cleaned up and matched to a client */
const dates = () => memo('dates', () => {
  const cs = clients(), out = [], seen = {}; const push = (x, id, own) => { let p = cs.find(c => c.id === x.project || c.id === x.proj || c.id === x.cat) || (x.cat === 'church' || x.cat === 'film' ? cs.find(c => c.kind === x.cat) : null), cat = x.cat || 'other'; let t = x.title || ''; if (p) { const m = /^([^:]{2,24}):\s*(.+)$/.exec(t); if (m && (p.name + ' ' + p.sign).toLowerCase().includes(m[1].toLowerCase())) t = cap(m[2]); else if (!own) { cat = p.kind === 'film' ? 'industry' : 'holiday'; p = null; } } const key = (p ? p.id : '') + t.replace(/[\d:·&]+.*$/, '').trim().toLowerCase(); seen[key] = (seen[key] || 0) + 1; out.push({ id, own, date: x.date, title: t, note: x.note || '', cat: p ? 'mine' : cat, project: p ? p.id : '', time: x.time || '', key }); };
  S.keyDates.forEach((x, i) => push(x, 'k' + i, false)); S.events.forEach(x => push(x, x.id, true)); S.plans.forEach(p => { const w = whose(p.project); if (w && !p.sample && D.ok(p.keyDate) && !out.some(x => x.date === p.keyDate && x.project === w)) push({ date: p.keyDate, title: p.title, project: w }, 'plan-' + p.id, true); }); out.forEach(x => x.routine = x.cat === 'mine' && !x.own && (seen[x.key] > 2 || /\b(Saturday|Sunday) (service|\d)/i.test(x.title))); return out.filter(x => D.ok(x.date)).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
});
const byDay = (a, b) => ((a.date || '9') + (a.time || '')) < ((b.date || '9') + (b.time || '')) ? -1 : 1;
/* posts in an example plan stay in its own card until you change one, so they never look like something you planned */
const posts = p => memo('posts' + (p || ''), () => all('posts').filter(x => !x.ex && (!p || x.project === p)).sort(byDay));
const inCamp = id => memo('in' + id, () => all('posts').filter(x => x.campaign === id).sort(byDay));
const todos = p => memo('todos' + (p || ''), () => S.todos.filter(x => !p || x.project === p).sort((a, b) => (a.due || '9999') + (a.time || '99') < (b.due || '9999') + (b.time || '99') ? -1 : 1));
const camps = p => memo('camps' + (p || ''), () => all('campaigns').filter(x => !p || x.project === p).sort((a, b) => (a.start || '9') < (b.start || '9') ? -1 : 1));
/* a file can belong to one client or to everyone */
const files = p => S.assets.filter(a => a.project === p || a.project === 'all');
const briefs = () => memo('briefs', () => S.briefings.slice().sort((a, b) => a.id < b.id ? 1 : -1)), brief = () => briefs()[0] || null;
const day = d => memo('day' + d, () => ({ posts: posts().filter(x => x.date === d), dates: dates().filter(x => x.date === d && x.cat === 'mine'), around: dates().filter(x => x.date === d && x.cat !== 'mine'), todos: todos().filter(x => x.due === d && !x.done) }));

/* ---------- noticing ---------- */
const nextDates = (p, n, all) => dates().filter(x => x.cat === 'mine' && (!p || x.project === p) && (all || !x.routine) && x.date >= D.today()).slice(0, n || 99);
/* days just before a big date with nothing going out */
const gaps = x => { const o = []; for (const k of [2, 1]) { const d = D.add(x.date, -k); if (d >= D.today() && !posts(x.project).some(y => y.date === d)) o.push(d); } return o; };
const ready = x => { const w = posts(x.project).filter(y => y.date && y.date <= x.date && D.diff(x.date, y.date) <= 7 && y.date >= D.today()); return { posts: w.length, set: w.filter(y => y.status === 'ready' || y.status === 'posted').length, todos: todos(x.project).filter(t => !t.done && t.due && t.due <= x.date).length }; };
/* what deserves attention first: the nearest date with a hole in front of it, then simply the nearest */
const focus = () => memo('focus', () => nextDates(null, 12).filter(x => D.diff(x.date, D.today()) < 45).map(x => { const k = D.diff(x.date, D.today()), g = gaps(x), r = ready(x), own = posts(x.project).some(y => y.date === x.date); return { ...x, k, gaps: g, r, own, w: k * 10 - (k <= 5 && g.length ? 45 : 0) - (k <= 5 && !own ? 6 : 0) }; }).sort((a, b) => a.w - b.w));
const slips = () => memo('slips', () => {
  const t = D.today(), o = [], add = (id, project, text, act, label, sort) => o.push({ id, project, text, act, label, sort });
  focus().slice(0, 4).forEach(f => { f.gaps.forEach(g => { if (f.k <= 7) add('gap-' + f.id + g, f.project, who(f.project).sign + ' has nothing going out ' + (g === t ? 'today' : D.say(g) === 'Tomorrow' ? 'tomorrow' : D.wd(g)) + ', ' + (D.diff(f.date, g) === 1 ? 'the day before' : 'two days before') + ' ' + low(f.title) + '.', 'buildup:' + f.id + ':' + g, 'Plan it', f.k); });
    if (f.k <= 10 && !f.own) add('day-' + f.id, f.project, 'No post is set for ' + low(f.title) + (/s$/i.test(f.title) ? '.' : ' itself.'), 'newpost:' + f.project + ':' + f.date, 'Add it', f.k + .5);
    const cl = dates().filter(x => x.date === f.date && x.cat === 'release'); if (f.k <= 14 && cl.length > 1 && who(f.project).kind === 'film') add('clash-' + f.id, f.project, cl.length + ' releases land the same day as ' + low(f.title) + '.', 'day:' + f.date, 'See them', f.k + .7); });
  posts().forEach(p => { if (p.status === 'posted' || p.status === 'past' || !p.date) return; const k = D.diff(p.date, t); if (k < 0 && k > -10) add('late-' + p.id, p.project, '“' + short(p.idea, 44) + '” was planned for ' + D.say(p.date) + '. Did it go out?', 'post:' + p.id, 'Open', k); else if (k >= 0 && k <= 2 && !p.caption && p.status !== 'idea') add('cap-' + p.id, p.project, (k === 0 ? 'Today’s ' : D.say(p.date) === 'Tomorrow' ? 'Tomorrow’s ' : D.wd(p.date) + '’s ') + (p.format || 'post').toLowerCase() + ' for ' + who(p.project).sign + ' has no caption.', 'post:' + p.id, 'Write it', k + .2); });
  clients().forEach(c => { const last = S.accounts.filter(a => a.project === c.id).flatMap(a => (a.entries || []).map(x => x.d)).sort().pop(), k = last ? D.diff(t, last) : 0; if (k > 7) add('num-' + c.id + D.sun(t), c.id, c.sign + '’s numbers are from ' + D.md(last) + '.', 'newnumbers:' + c.id, 'Update', 6); });
  const hide = S.prefs.hidden || {}; return o.filter(x => !hide[x.id]).sort((a, b) => a.sort - b.sort);
});
const low = s => /^[A-Z][a-z]/.test(s) && !/^(Christmas|Easter|Golden|New Year|January|February|March|April|May|June|July|August|September|October|November|December|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Epiphany|Thanksgiving|Halloween)/.test(s) ? 'the ' + s[0].toLowerCase() + s.slice(1) : s;
const short = (s, n) => { s = String(s || ''); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
const load = p => { const t = D.today(), e = D.add(t, 7); return posts(p).filter(x => x.date >= t && x.date < e && x.status !== 'posted').length + todos(p).filter(x => !x.done && x.due && x.due < e).length; };

/* best time to post, from the saved posting-times study */
function best(project, platform, date) { const P = S.times && S.times.platforms, k = String(platform || 'Instagram').toLowerCase(), a = P && P[k]; if (!a) return null; const s = a[who(project).kind] || a.general; if (!s) return null; const txt = (s.days && s.days[D.ws(date)]) || s.best || ''; const m = /(\d{1,2})(?::(\d{2}))?\s*(?:[–-]\s*\d{1,2}(?::\d{2})?)?\s*(a\.?m|p\.?m)?/i.exec(txt); let time = ''; if (m) { let h = +m[1]; const pm = /p/i.test(m[3] || (/(a\.?m|p\.?m)/i.exec(txt) || [''])[0]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; if (/midday/i.test(txt) && !m) h = 12; time = pad(h) + ':' + (m[2] || '00'); } else if (/midday/i.test(txt)) time = '12:00'; else if (/evening/i.test(txt)) time = '19:00'; return { txt, time }; }

/* ready-made ideas for the days before something big, so there is always a starting point */
function buildup(x, d) {
  const c = who(x.project), k = D.diff(x.date, d), t = low(x.title), one = k === 1, b = brief(), o = [];
  if (c.kind === 'film') o.push({ platform: 'Instagram', format: 'Reel', idea: one ? '15-second teaser: one clue from the film, then “Tomorrow.”' : 'One prop, one line of dialogue, no context. End on the date.' }, { platform: 'Instagram', format: 'Story', idea: 'Countdown sticker set to the drop time, with a question box: “What do you think was ' + c.sign.toLowerCase() + '?”' });
  else if (c.kind === 'church') o.push({ platform: 'Instagram', format: 'Story', idea: '“Who are you bringing?” A share-ready invite with the times on it' }, { platform: 'Instagram', format: 'Reel', idea: 'Setting up for ' + t + ': the lights go on, one row at a time' });
  else o.push({ platform: 'Instagram', format: 'Story', idea: 'Countdown sticker to ' + t }, { platform: 'Instagram', format: 'Reel', idea: 'Behind the scenes, getting ready for ' + t });
  if (b && b.tips) for (const pf in b.tips) for (const tip of b.tips[pf] || []) if (o.length < 4 && (tip.t + tip.how).includes(c.sign)) { const m = new RegExp(c.sign + "[^.:]*:\\s*([^.]+\\.['’”\"]?)").exec(tip.how); o.push({ platform: pf === 'x' ? 'X' : pf === 'tiktok' ? 'TikTok' : cap(pf), format: pf === 'instagram' ? 'Reel' : pf === 'tiktok' ? 'Video' : 'Post', idea: m ? cap(m[1].trim()) : (/^[^.]+\./.exec(tip.t) || [tip.t])[0] + ' ' + tip.how, src: tip.src, srcName: tip.srcName }); }
  return o.slice(0, 4).map(y => ({ ...y, date: d, project: x.project, time: (best(x.project, y.platform, d) || {}).time || '' }));
}

/* ---------- reading a quick note: who, when, what kind ---------- */
function parse(txt, dflt) {
  let s = ' ' + txt + ' ', r = { project: '', date: '', time: '', kind: dflt || 'idea' }; const t = D.today(), cs = clients(), cut = re => { s = s.replace(re, ' '); };
  const tag = /#(\w+)/.exec(s); if (tag) { const c = cs.find(p => (p.id + ' ' + p.name + ' ' + p.sign).toLowerCase().replace(/\s/g, '').includes(tag[1].toLowerCase())); if (c) { r.project = c.id; cut(/#\w+/); } }
  if (!r.project) { const c = cs.find(p => new RegExp('\\b' + p.sign.replace(/[^\w ]/g, '.') + '\\b').test(s) || s.toLowerCase().includes(p.name.toLowerCase())); if (c) r.project = c.id; }
  let m; if (/\b(remind me|remember) (to )?/i.test(s)) { r.kind = 'todo'; r.remind = true; cut(/\b(remind me|remember) (to )?/i); }
  if (/\b(post|reel|story|carousel|short|tiktok|video)s? (about|of|with|for|idea|showing|where)\b/i.test(s) && r.kind !== 'todo') r.kind = 'post';
  if ((m = /\b(today|tonight|tomorrow)\b/i.exec(s))) { r.date = /tomorrow/i.test(m[1]) ? D.add(t, 1) : t; if (/tonight/i.test(m[1])) r.time = '19:00'; cut(/\b(by |on )?(today|tonight|tomorrow)\b/i); }
  else if ((m = /\b(?:(next) )?(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(?:day|nesday|rsday|sday|urday)?\b/i.exec(s)) && !(/^(sat|sun|wed)$/.test(m[0]) && !/\b(on|by|this|every)\s+$/i.test(s.slice(0, m.index)))) { const i = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[2].slice(0, 3).toLowerCase()); let k = (i - at(t).getDay() + 7) % 7 || 7; r.date = m[1] ? D.add(D.sun(t), 7 + i) : D.add(t, k); s = s.replace(new RegExp('\\b(by |on )?' + m[0] + '\\b', 'i'), ' '); }
  else if ((m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})\b/i.exec(s))) { const mo = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(m[1].toLowerCase()), n = new Date(); let y = n.getFullYear(); if (mo < n.getMonth() - 2) y++; r.date = y + '-' + pad(mo + 1) + '-' + pad(+m[2]); s = s.replace(new RegExp('\\b(by |on )?' + m[0].replace('.', '\\.') + '\\b', 'i'), ' '); }
  if ((m = /\b(?:at )?(\d{1,2})(?::(\d{2}))?\s?(am|pm)\b/i.exec(s))) { let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12; r.time = pad(h) + ':' + (m[2] || '00'); s = s.replace(m[0], ' '); }
  if (r.date && r.kind === 'idea' && dflt !== 'idea!') r.kind = 'todo';
  r.text = s.replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim().replace(/^[,.\s]+/, ''); if (r.kind === 'todo') r.text = r.text.replace(/^to\s+(?=\w)/i, ''); r.text = r.text ? cap(r.text) : txt.trim(); return r;
}

self.D = D; const Store = self.Store = { S, start, bring, chats, briefs, all, files, inCamp, OLD, on: f => (subs.add(f), () => subs.delete(f)), list, get, put, patch, del, pref, uid, clients, client, who, dates, posts, todos, camps, brief, day, nextDates, gaps, focus, slips, load, best, buildup, parse, low, short, cap, HUES, trouble: null, poke: changed };
})();
