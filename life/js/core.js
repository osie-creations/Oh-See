/* Main Character: saved data, dates and sync.
   Every record is a small document at "collection/id". It is kept on this device first,
   then synced to your private table (hub_docs) when you're signed in. */
export const SUPA = { url: 'https://ayjmnlzyrwiydtyrlvym.supabase.co', key: 'sb_publishable_WnD8tI1w_c24R2ascx6oRg_lnS_-9TU' };
export const OHSEE = { url: 'https://nmuuewbavnwdjptkbxzd.supabase.co', key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tdXVld2Jhdm53ZGpwdGtieHpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjcyNjIsImV4cCI6MjExMTgwMzI2Mn0.11MKV1mnjYUxUnlWNqZKy_B34I6hozWrvvqP535ZCkg' };
export const LINKS = { budget: 'https://osie-creations.github.io/Budget/Brightwork%20iPhone%20app/', ohsee: 'https://osie-creations.github.io/Oh-See/' };

/* ---------- days, always local ---------- */
const pad = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const at = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
export const diff = (a, b) => Math.round((at(a) - at(b)) / 864e5);
export const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const short = s => MO[at(s).getMonth()].slice(0, 3) + ' ' + at(s).getDate();
export const long = s => WD[at(s).getDay()] + ', ' + MO[at(s).getMonth()] + ' ' + at(s).getDate();
export const say = s => { const k = diff(s, today()); return k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : k === -1 ? 'Yesterday' : k > 1 && k < 7 ? WD[at(s).getDay()] : short(s) + (Math.abs(k) > 300 ? ', ' + at(s).getFullYear() : ''); };
export const ago = ts => { if (!ts) return 'not logged yet'; const k = diff(today(), iso(new Date(ts))); return k <= 0 ? 'today' : k === 1 ? 'yesterday' : k < 14 ? k + ' days ago' : k < 60 ? Math.round(k / 7) + ' weeks ago' : Math.round(k / 30) + ' months ago'; };
export const clock = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const p = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m ? ':' + pad(m) : '') + ' ' + p; };
export const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
export const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const usd = n => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
export const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b || a + 's');

/* ---------- small device storage ---------- */
export const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};

/* ---------- records ---------- */
const docs = new Map(), subs = new Set();
export const db = { sb: null, user: null, mode: 'preview', state: '' };
let queued = false;
const fire = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; subs.forEach(f => f()); }); };
export const onChange = f => subs.add(f);
const ck = () => 'mc-docs:' + (db.user?.id || 'preview'), pk = () => 'mc-pend:' + (db.user?.id || 'preview');
let ct = 0; const keep = () => { clearTimeout(ct); ct = setTimeout(() => ls.set(ck(), [...docs]), 250); };
addEventListener('pagehide', () => ls.set(ck(), [...docs]));

export const all = c => { const p = c + '/', out = []; for (const [k, v] of docs) if (k.startsWith(p)) out.push({ ...v, id: k.slice(p.length) }); return out; };
export const get = (c, id) => { const v = docs.get(c + '/' + id); return v ? { ...v, id } : null; };
export function put(c, o) { const id = String(o.id || uid()), v = JSON.parse(JSON.stringify(o)); delete v.id; const p = c + '/' + id; docs.set(p, v); write(p, v); return { ...v, id }; }
export const patch = (c, id, o) => put(c, { ...(get(c, id) || {}), ...o, id });
export function del(c, id) { const was = get(c, id); docs.delete(c + '/' + id); write(c + '/' + id, null); return was; }

const DEF = {
  name: '', theme: 'auto', ask: true, lang: 'es', quiet: ['22:00', '07:00'],
  checks: ['09:00', '12:30', '16:00', '19:30'],
  meals: { breakfast: ['08:00', '10:00', true], lunch: ['12:00', '14:00', true], snack: ['15:30', '16:30', true], dinner: ['18:00', '20:00', true] },
  mealEvery: 30, water: { times: ['09:30', '11:30', '13:30', '15:30', '17:30'], goal: 8 }, day: ['09:00', '21:00'], lead: 15,
  remind: { todo: true, water: true, meals: true, calendar: true, blocks: true, birthdays: true, people: true, cycle: true, bible: true }
};
export const settings = () => { const s = get('settings', 'main') || {}; return { ...DEF, ...s, meals: { ...DEF.meals, ...(s.meals || {}) }, remind: { ...DEF.remind, ...(s.remind || {}) }, water: { ...DEF.water, ...(s.water || {}) } }; };
export const setSettings = o => patch('settings', 'main', { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ...o });

/* ---------- sync: saved here first, then sent; the newest edit to a record wins ---------- */
let flushing = false, retry = 0, last = 0;
function write(path, data) {
  last = Date.now(); keep(); fire(); if (db.mode !== 'live') return;
  const q = ls.get(pk(), {}); q[path] = { data, ts: Date.now() }; ls.set(pk(), q); flush();
}
export async function flush() {
  if (flushing || db.mode !== 'live') return; flushing = true; clearTimeout(retry);
  try {
    for (;;) {
      const q = ls.get(pk(), {}), next = Object.entries(q)[0]; if (!next) { setState(''); break; }
      const [path, v] = next, t = db.sb.from('hub_docs');
      const { error } = v.data === null ? await t.delete().eq('user_id', db.user.id).eq('path', path)
        : await t.upsert({ user_id: db.user.id, path, data: v.data, updated_at: new Date(v.ts).toISOString() }, { onConflict: 'user_id,path' });
      if (error) throw error;
      const now = ls.get(pk(), {}); if (now[path]?.ts === v.ts) { delete now[path]; ls.set(pk(), now); }
    }
  } catch (e) { console.warn('sync', e.message); setState('offline'); retry = setTimeout(flush, 20000); } finally { flushing = false; }
}
const setState = s => { if (db.state !== s) { db.state = s; fire(); } };
export async function pull(force) {
  if (db.mode !== 'live' || (!force && Date.now() - last < 4000)) return;
  const t0 = Date.now(), rows = [];
  try {
    for (let i = 0; ; i += 1000) { const { data, error } = await db.sb.from('hub_docs').select('path,data').order('path').range(i, i + 999); if (error) throw error; rows.push(...data); if (data.length < 1000) break; }
    if (last > t0) return; /* something was edited while loading; the next check picks it up */
    const q = ls.get(pk(), {}); docs.clear(); rows.forEach(r => docs.set(r.path, r.data));
    for (const [p, v] of Object.entries(q)) v.data === null ? docs.delete(p) : docs.set(p, v.data);
    keep(); fire(); setState(''); flush();
  } catch (e) { setState('offline'); }
}
function loadCache() { docs.clear(); for (const [k, v] of ls.get(ck(), [])) docs.set(k, v); }

/* ---------- start and sign-in ---------- */
export const canSync = () => !!self.supabase && /(^|\.)(github\.io|ositalks\.com)$|^localhost$/.test(location.hostname) && !new URLSearchParams(location.search).has('preview');
export async function start(seed) {
  if (canSync()) {
    db.sb = self.supabase.createClient(SUPA.url, SUPA.key, { auth: { persistSession: true, autoRefreshToken: true } });
    /* open straight away with the sign-in kept on this device; it renews itself in the background, or offline, later */
    db.sb.auth.onAuthStateChange(e => { if (e === 'SIGNED_OUT' && db.mode === 'live') location.reload(); });
    const kept = ls.get('sb-' + new URL(SUPA.url).hostname.split('.')[0] + '-auth-token', null);
    let s = null; if (!kept?.user) try { s = (await db.sb.auth.getSession()).data.session; } catch {}
    const u = kept?.user || s?.user; if (!u) { db.mode = 'gate'; return; }
    live(u); return;
  }
  loadCache(); if (!docs.size && seed) { seed(); }
}
function live(u) { db.user = u; db.mode = 'live'; loadCache(); fire(); pull(true); }
export async function signIn(email, password) { const { data, error } = await db.sb.auth.signInWithPassword({ email, password }); if (error) throw error; live(data.user); }
export async function signOut() { await flush(); await db.sb.auth.signOut({ scope: 'local' }); location.reload(); }
setInterval(() => { if (!document.hidden) pull(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(true); });
addEventListener('online', () => { flush(); pull(true); });

/* ---------- the helper brain (Claude, through your own key on the server) ---------- */
export async function ai(task, input) {
  if (db.mode !== 'live') throw new Error('This one switches on when the app goes live. It needs your sign-in.');
  const { data, error } = await db.sb.functions.invoke('hub-ai', { body: { task, input } });
  if (error) { let m = ''; try { m = (await error.context.json()).error; } catch {} throw new Error(m || 'Couldn’t reach the helper. Check your signal and try again.'); }
  return data;
}

/* small single-purpose helpers on the server */
export async function lookup(name, body) { const { data, error } = await db.sb.functions.invoke(name, { body }); if (!error) return data; let m = ''; try { m = (await error.context.json()).error; } catch { } throw Object.assign(new Error(m || 'Couldn’t reach the helper. Check your signal and try again.'), { code: error.context?.status }); }

/* ---------- private files (tickets, photos) ---------- */
export async function upload(file) {
  if (db.mode !== 'live') { /* preview: small files stay on this device */
    if (file.size > 1.5e6) throw new Error('In the preview, files need to be under 1.5 MB. The live app takes up to 25 MB.');
    return { url: await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); }), name: file.name, type: file.type };
  }
  const path = db.user.id + '/' + uid() + '-' + file.name.replace(/[^\w.-]+/g, '_').slice(-60);
  const { error } = await db.sb.storage.from('hub-files').upload(path, file, { contentType: file.type || 'application/octet-stream' });
  if (error) throw new Error('That file didn’t upload: ' + error.message); return { path, name: file.name, type: file.type };
}
export async function fileUrl(f) { if (f.url) return f.url; const { data, error } = await db.sb.storage.from('hub-files').createSignedUrl(f.path, 3600); if (error) throw error; return data.signedUrl; }
export const dropFile = f => { if (f?.path && db.sb) db.sb.storage.from('hub-files').remove([f.path]); };

/* ---------- Bloom Budget (same account, so it's simply there) ---------- */
export const budget = {
  s: null, m: {}, at: 0, err: '',
  async load(force) {
    if (db.mode !== 'live') { this.s = this.s || SAMPLE.s; this.m = SAMPLE.m(); return this; }
    if (!force && Date.now() - this.at < 60000) return this;
    const ym = today().slice(0, 7);
    const [a, b] = await Promise.all([db.sb.from('user_settings').select('data').maybeSingle(), db.sb.from('user_months').select('ym,items').eq('ym', ym)]);
    if (a.error || b.error) { this.err = 'Couldn’t load your budget. Check your signal.'; return this; }
    this.err = ''; this.s = a.data?.data || null; this.m = {}; (b.data || []).forEach(r => this.m[r.ym] = r.items); this.at = Date.now(); fire(); return this;
  },
  /* same rules the budget app uses: confirmed charges only, split originals left out */
  rows(ym = today().slice(0, 7)) {
    if (!this.s?.cats) return []; const it = Object.values(this.m[ym] || {});
    return this.s.cats.map(c => { const b = this.s.overrides?.[ym]?.[c.id] ?? this.s.defaults?.[c.id] ?? 0, sp = Math.round(it.reduce((t, x) => t + (x.ok && !x.x && x.c === c.id ? x.a : 0), 0) * 100) / 100; return { id: c.id, name: c.name, color: c.color, budget: b, spent: sp, left: Math.round((b - sp) * 100) / 100 }; });
  },
  async add({ d, n, a, c, pm }) {
    const id = 'hub' + uid(), ym = d.slice(0, 7), tx = { d, n, a: Math.round(a * 100) / 100, c, s: c, ok: true, src: 'manual', g: id, pm: pm === 'other' ? 'other' : 'card' };
    if (db.mode === 'live') { const { error } = await db.sb.rpc('hub_add_tx', { p_ym: ym, p_id: id, p_tx: tx }); if (error) throw new Error('Your budget didn’t save that. Try again in a moment.'); }
    (this.m[ym] ||= {})[id] = tx; fire(); return id;
  }
};
const SAMPLE = {
  s: { cats: [['groceries', 'Groceries', '#2bd48f'], ['eating', 'Eating Out', '#ff7a4a'], ['fun', 'Fun Money', '#19c7ea'], ['gifts', 'Gifts', '#ff3d8b'], ['travel', 'Travel Fund', '#8a4bff']].map(([id, name, color]) => ({ id, name, color })), defaults: { groceries: 400, eating: 180, fun: 80, gifts: 120, travel: 600 }, overrides: {} },
  m() { const y = today().slice(0, 7), t = (c, a) => ({ d: today(), n: 'Sample', a, c, ok: true }); return { [y]: { ...(budget.m[y] || { a: t('groceries', 262.4), b: t('eating', 171.1), c: t('fun', 22), d: t('gifts', 131.5), e: t('travel', 240) }) } }; }
};

/* ---------- Oh-See (its own sign-in, once per device) ---------- */
export const ohsee = {
  sb: null, user: null, rows: null, at: 0, err: '',
  async init() {
    if (db.mode !== 'live') { this.rows = this.rows || OHS(); return; }
    if (!this.sb) this.sb = self.supabase.createClient(OHSEE.url, OHSEE.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    try { this.user = (await this.sb.auth.getSession()).data.session?.user || null; } catch {}
  },
  async signIn(email, password) { await this.init(); const { data, error } = await this.sb.auth.signInWithPassword({ email, password }); if (error) throw error; this.user = data.user; await this.load(true); },
  async load(force) {
    await this.init(); if (db.mode !== 'live' || !this.user || (!force && Date.now() - this.at < 60000)) return this;
    const { data, error } = await this.sb.from('oh_docs').select('path,data').or('path.like.todos/%,path.like.projects/%,path.like.posts/%,path.like.events/%');
    if (error) { this.err = 'Couldn’t load Oh-See. Check your signal.'; return this; }
    this.err = ''; this.rows = data; this.at = Date.now(); fire(); return this;
  },
  list(c) { return (this.rows || []).filter(r => r.path.startsWith(c + '/')).map(r => ({ ...r.data, id: r.path.slice(c.length + 1) })); },
  async tick(id, done) {
    const r = (this.rows || []).find(x => x.path === 'todos/' + id); if (!r) return;
    /* read the newest copy first so an edit made in Oh-See is kept */
    if (this.user) { const { data } = await this.sb.from('oh_docs').select('data').eq('path', r.path).maybeSingle(); if (data) r.data = data.data; }
    r.data = { ...r.data, done, doneAt: done ? Date.now() : null }; fire();
    if (this.user) { const { error } = await this.sb.from('oh_docs').update({ data: r.data, updated_at: new Date().toISOString() }).eq('path', r.path).eq('user_id', this.user.id); if (error) throw new Error('Oh-See didn’t save that tick.'); }
  }
};
const OHS = () => [
  { path: 'projects/a', data: { name: 'Bakery launch', order: 1 } },
  { path: 'todos/a', data: { text: 'Cut the teaser clip', due: today(), project: 'a', done: false } },
  { path: 'todos/b', data: { text: 'Send flyer to the printer', due: addDays(today(), 1), project: 'a', done: false } },
  { path: 'posts/a', data: { idea: 'Behind the scenes reel', date: addDays(today(), 2), platform: 'Instagram', project: 'a' } }
];

/* ---------- your Google and iCloud calendars, read by the server and only ever read ---------- */
export const cals = {
  list: [], ready: false, at: 0, err: '', _d: null,
  async load(force) {
    if (db.mode !== 'live') { if (!this.ready) { this.list = CALS(); this.ready = true; this._d = null; } return this; }
    const key = 'mc-cals:' + db.user.id; if (!this.ready) { const c = ls.get(key, null); if (c) { this.list = c; this.ready = true; this._d = null; } }
    if (!force && Date.now() - this.at < 45000) return this;
    const { data, error } = await db.sb.from('hub_cals').select('id,kind,name,color,area,todo,sig,error,synced_at').order('created_at'); if (error || !Array.isArray(data)) { this.err = 'Couldn’t check your calendars. Showing what I had.'; return this; }
    /* only fetch the events of calendars that changed */
    const old = Object.fromEntries(this.list.map(c => [c.id, c])), want = data.filter(c => old[c.id]?.sig !== c.sig || !old[c.id].events).map(c => c.id); let ev = {};
    if (want.length) { const r = await db.sb.from('hub_cals').select('id,events').in('id', want); if (r.error) { this.err = 'Couldn’t check your calendars. Showing what I had.'; return this; } ev = Object.fromEntries(r.data.map(x => [x.id, x.events])); }
    this.err = ''; this.list = data.map(c => ({ ...c, events: ev[c.id] || old[c.id]?.events || [] })); this.ready = true; this.at = Date.now(); this._d = null; ls.set(key, this.list); fire(); return this;
  },
  async call(body) { if (db.mode !== 'live') throw new Error('This one switches on when the app goes live. It needs your sign-in.'); const { data, error } = await db.sb.functions.invoke('hub-cal', { body }); if (error) { let m = ''; try { m = (await error.context.json()).error; } catch {} throw new Error(m || 'Couldn’t reach the server. Check your signal and try again.'); } await this.load(true); return data; },
  add(url, name, area) { return this.call({ add: { url, name, area } }); },
  refresh() { return this.call({ refresh: true }); },
  async set(id, o) { if (db.mode === 'live') { const { error } = await db.sb.from('hub_cals').update(o).eq('id', id); if (error) throw new Error('That didn’t save. Try again.'); } this.list = this.list.map(c => c.id === id ? { ...c, ...o } : c); this._d = null; if (db.mode === 'live') ls.set('mc-cals:' + db.user.id, this.list); fire(); },
  async drop(id) { if (db.mode === 'live') { const { error } = await db.sb.from('hub_cals').delete().eq('id', id); if (error) throw new Error('That didn’t work. Try again.'); } this.list = this.list.filter(c => c.id !== id); this._d = null; if (db.mode === 'live') ls.set('mc-cals:' + db.user.id, this.list); fire(); },
  /* every event, filed under the days it touches, in this device's time */
  days() {
    if (this._d) return this._d; const D = {}, seen = new Set(), add = (d, o) => (D[d] ||= []).push(o);
    for (const c of this.list) for (const e of c.events || []) {
      const sig = e.t + e.s + e.e; if (seen.has(sig)) continue; seen.add(sig); const o = { key: e.k, t: e.t, l: e.l || '', u: e.u || '', cal: c.id, color: c.color, area: c.area, todo: c.todo };
      if (e.d) { for (let d = e.s, n = 0; d < e.e && n < 40; d = addDays(d, 1), n++) add(d, { ...o, all: true, s: 0, e: 0, cont: n > 0 }); continue; }
      const a = new Date(e.s); let d = iso(a), s = a.getHours() * 60 + a.getMinutes(), left = Math.max(0, Math.round((new Date(e.e) - a) / 6e4)); for (let n = 0; n < 14 && (!n || left > 0); n++) { const m = Math.min(left, 1440 - s); add(d, { ...o, s, e: s + m, cont: n > 0 }); left -= m; s = 0; d = addDays(d, 1); }
    }
    for (const d in D) D[d].sort((a, b) => (b.all ? 1 : 0) - (a.all ? 1 : 0) || a.s - b.s || a.e - b.e); return this._d = D;
  }
};
const CALS = () => {
  const T = today(), e = (n, a, b, t, x = {}) => { const d = at(addDays(T, n)), p = m => { const q = new Date(d); q.setHours(Math.floor(m / 60), m % 60, 0, 0); return q.toISOString(); }; return { k: t + n, t, s: p(a), e: p(b), ...x }; }, day = (n, t) => ({ k: t + n, t, s: addDays(T, n), e: addDays(T, n + 1), d: 1 });
  return [{ id: 'g', kind: 'google', name: 'Personal', color: '#ff5fa8', area: 'me', todo: true, error: '', synced_at: new Date().toISOString(), events: [e(0, 870, 930, 'Dentist cleaning', { l: 'Dr. Reyes, 14 Palm Ave' }), day(0, 'Rent due'), e(1, 600, 660, 'Pottery class', { l: 'Studio 5' }), e(3, 1110, 1230, 'Dinner with Theo', { l: 'Noodle House' }), day(8, 'Mom visits'), day(9, 'Mom visits')] },
    { id: 'w', kind: 'google', name: 'Work', color: '#2bcdf0', area: 'work', todo: true, error: '', synced_at: new Date().toISOString(), events: [e(0, 630, 675, 'Team check-in', { l: 'Video call', u: 'https://zoom.us/j/123456789' }), e(1, 840, 900, 'Client call', { u: 'https://meet.google.com/abc-defg-hij' }), e(2, 660, 720, 'Launch review'), e(7, 630, 675, 'Team check-in', { u: 'https://zoom.us/j/123456789' })] },
    { id: 'f', kind: 'icloud', name: 'Family', color: '#ffc23d', area: 'me', todo: true, error: '', synced_at: new Date().toISOString(), events: [e(0, 1140, 1200, 'Call with Grandma'), e(5, 540, 600, 'Vet for Biscuit')] }];
};

/* ---------- lock-screen reminders ---------- */
const VAPID = 'BBIJ_VqT1gPnEHGxgo5F61CfoVixQvRAf8rrqKK_-KvLZ0QOSK3NzHIT5vZCL6qdFuv57CQaV-qFp1N89Bo6xOI';
const b64 = s => Uint8Array.from(atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const push = {
  async state() {
    if (db.mode !== 'live') return 'preview'; if (!('PushManager' in self) || !navigator.serviceWorker) return /iPhone|iPad/.test(navigator.userAgent) ? 'install' : 'none';
    if (Notification.permission === 'denied') return 'blocked'; const r = await navigator.serviceWorker.ready; return (await r.pushManager.getSubscription()) ? 'on' : 'off';
  },
  async on() {
    if (await Notification.requestPermission() !== 'granted') throw new Error('Notifications are blocked. Turn them on for this app in your device settings.');
    const r = await navigator.serviceWorker.ready, s = await r.pushManager.getSubscription() || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) });
    const { error } = await db.sb.from('hub_push').upsert({ user_id: db.user.id, endpoint: s.endpoint, sub: s.toJSON() }, { onConflict: 'endpoint' }); if (error) throw error; setSettings({});
  },
  async off() { const r = await navigator.serviceWorker.ready, s = await r.pushManager.getSubscription(); if (s) { await db.sb.from('hub_push').delete().eq('endpoint', s.endpoint); await s.unsubscribe(); } },
  async test() { const { data, error } = await db.sb.functions.invoke('hub-remind', { body: { test: true } }); if (error || !data?.sent) throw new Error('The test didn’t send. Turn reminders off and on again.'); }
};

/* ---------- texts, from the Mac helper ---------- */
export const texts = {
  map: {}, seen: null,
  async load() { if (db.mode !== 'live') return; const { data } = await db.sb.from('hub_texts').select('handle,last_in,last_out,urgent,reason,updated_at'); this.map = {}; (data || []).forEach(r => { this.map[r.handle] = r; if (!this.seen || r.updated_at > this.seen) this.seen = r.updated_at; }); fire(); },
  async key() { const k = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''); const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))].map(x => x.toString(16).padStart(2, '0')).join(''); const { error } = await db.sb.from('hub_keys').upsert({ user_id: db.user.id, hash: h }, { onConflict: 'user_id' }); if (error) throw error; return k; }
};
export const handleOf = s => { s = String(s || '').trim().toLowerCase(); if (s.includes('@')) return s; const d = s.replace(/\D/g, ''); return d.length === 10 ? '+1' + d : d ? '+' + d : ''; };
