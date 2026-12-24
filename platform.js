/* Oh-See on your own website.
   The app was first written to run inside Claude, where it asks the page for each service with self.claude.use(name).
   On your website the same calls are answered here, from your own Supabase account:
     db         your saved records (the oh_docs table), checked every minute and whenever you come back to the app
     user       your sign-in
     sample     Meeks, through your nova function (your Anthropic key stays on the server)
     assets     uploads, kept in your private Supabase Storage
     downloads  an ordinary file download
     desktop    notifications on a computer, and Install where the browser offers it
     dictation  the browser's own speech recognition, where it has one
   It also shows the sign-in screen, and only loads the app once you're signed in. */
(() => {
'use strict';
const BUILD = '20261224c';
const SUPA_URL = 'https://nmuuewbavnwdjptkbxzd.supabase.co';
/* the public key: safe to ship in the page; each record is locked to your account by row-level security */
const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tdXVld2Jhdm53ZGpwdGtieHpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjcyNjIsImV4cCI6MjExMTgwMzI2Mn0.11MKV1mnjYUxUnlWNqZKy_B34I6hozWrvvqP535ZCkg';
const APP = ['store.js', 'ui.js', 'objects.js', 'world.js', 'worlds.js', 'worlds2.js', 'worlds3.js', 'pages.js', 'meeks.js', 'paper.js', 'app.js', 'extras.js'];
const $ = s => document.querySelector(s);
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const fail = (msg, code, more) => Object.assign(new Error(msg), { code }, more || {});
const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
const here = p => new URL(p, document.baseURI).href;
const say = t => { try { self.UI && UI.toast(t); } catch (e) {} };

/* ---------- sign-in ---------- */
let sb = null, session = null;
const me = () => session && session.user && session.user.id;
async function token() { try { const { data } = await sb.auth.getSession(); if (data && data.session) session = data.session; } catch (e) {} return session ? session.access_token : ''; }
function gate(show, msg) {
  const g = $('#gate'); if (!g) return; g.hidden = !show; document.documentElement.classList.toggle('gated', show);
  if (msg != null) $('#gateM').textContent = msg; if (show) setTimeout(() => { const e = $('#gateE'); if (e && !e.value) e.focus(); }, 60);
}
function bindGate() {
  const f = $('#gateF'); if (!f || f.dataset.on) return; f.dataset.on = 1;
  f.addEventListener('submit', async x => {
    x.preventDefault(); const b = f.querySelector('button'); b.disabled = true; $('#gateM').textContent = 'Signing in…';
    const { error } = await sb.auth.signInWithPassword({ email: $('#gateE').value.trim(), password: $('#gateP').value });
    b.disabled = false; if (error) $('#gateM').textContent = /invalid login/i.test(error.message) ? 'That email and password don’t match. Try again.' : error.message;
  });
}
let loaded = false;
function loadApp() {
  if (loaded) return; loaded = true;
  for (const f of APP) { const s = document.createElement('script'); s.src = f + '?v=' + BUILD; s.async = false; document.body.append(s); }
}

/* ---------- your saved records ---------- */
const rows = new Map();            /* path -> data, as saved */
const statics = new Map();         /* the morning briefings, key dates and posting times, published with the site */
const subs = new Set();
let lastWrite = 0, pulling = null, pulled = false, staticsAt = 0;
const pendKey = () => 'ohsee-pending:' + me(), cacheKey = () => 'ohsee-cache:' + me();
const fire = () => subs.forEach(f => { try { f(); } catch (e) { console.warn(e); } });
/* calls back with the first picture straight away, then only when it changes */
function listen(make, cb) {
  let last; const f = () => { const s = make(); if (s.key === last) return; last = s.key; cb(s.value); };
  subs.add(f); queueMicrotask(f); return () => subs.delete(f);
}
/* what sits directly inside a folder: 'todos' -> todos/abc, not todos/abc/def */
function kids(p) {
  const pre = p + '/', out = new Map(), take = m => { for (const [k, v] of m) if (k.startsWith(pre) && k.indexOf('/', pre.length) < 0) out.set(k.slice(pre.length), v); };
  take(statics); take(rows); return [...out].sort((a, b) => a[0] < b[0] ? -1 : 1);
}
const fixed = p => statics.has(p) || p.startsWith('briefings/');
let warned = 0;
function offlineNote() { if (Date.now() - warned < 60000) return; warned = Date.now(); say('Saved on this device for now. It will sync when you’re back online.'); }
function pend(path, v) { const p = ls.get(pendKey(), {}); p[path] = { ...v, ts: Date.now() }; ls.set(pendKey(), p); return p[path].ts; }
function unpend(path, ts) { const p = ls.get(pendKey(), {}); if (p[path] && p[path].ts <= ts) { delete p[path]; ls.set(pendKey(), p); } }
function applyPending() {
  const p = ls.get(pendKey(), {}), old = Date.now() - 21 * 864e5; let n = 0;
  for (const [path, v] of Object.entries(p)) { if (v.ts < old) { delete p[path]; continue; } n++; if (v.del) rows.delete(path); else rows.set(path, v.data); }
  ls.set(pendKey(), p); return n;
}
let cacheT = 0; function keepCache() { clearTimeout(cacheT); cacheT = setTimeout(() => ls.set(cacheKey(), [...rows]), 400); }
async function send(path, data) {
  const { error } = data === null
    ? await sb.from('oh_docs').delete().eq('user_id', me()).eq('path', path)
    : await sb.from('oh_docs').upsert({ user_id: me(), path, data, updated_at: new Date().toISOString() }, { onConflict: 'user_id,path' });
  if (error) throw fail(error.message, 'save');
}
async function save(path, data) {
  if (fixed(path)) return; lastWrite = Date.now();
  if (data === null) rows.delete(path); else rows.set(path, data); fire(); keepCache();
  const ts = pend(path, data === null ? { del: true } : { data });
  try { await send(path, data); unpend(path, ts); } catch (e) { console.warn('save', path, e.message); offlineNote(); later(); }
}
let flushing = false, laterT = 0;
const later = () => { clearTimeout(laterT); laterT = setTimeout(flush, 30000); };
async function flush() {
  if (flushing || !me()) return; flushing = true;
  try { for (const [path, v] of Object.entries(ls.get(pendKey(), {}))) { try { await send(path, v.del ? null : v.data); unpend(path, v.ts); } catch (e) { later(); break; } } } finally { flushing = false; }
}
async function pull(force) {
  if (!me()) return; if (pulling) return pulling; if (!force && Date.now() - lastWrite < 5000) return;
  pulling = (async () => {
    const all = []; for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('oh_docs').select('path,data').order('path').range(from, from + 999);
      if (error) throw error; all.push(...(data || [])); if (!data || data.length < 1000) break;
    }
    rows.clear(); for (const r of all) rows.set(r.path, r.data);
    if (applyPending()) setTimeout(flush, 400);
    pulled = true; keepCache(); fire();
  })().catch(e => console.warn('pull', e && e.message)).finally(() => { pulling = null; });
  return pulling;
}
async function loadStatics() {
  staticsAt = Date.now(); const stamp = Math.floor(Date.now() / 6e4);
  const get = p => fetch(here(p) + '?t=' + stamp, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const [kd, pt, ix] = await Promise.all([get('data/keyDates.json'), get('data/postingTimes.json'), get('data/briefings/index.json')]);
  if (kd) statics.set('config/keyDates', kd); if (pt) statics.set('config/postingTimes', pt);
  const dates = ((ix && ix.dates) || []).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse().slice(0, 30), newest = dates[0];
  const got = await Promise.all(dates.filter(d => d === newest || !statics.has('briefings/' + d)).map(async d => [d, await get('data/briefings/' + d + '.json')]));
  for (const [d, b] of got) if (b && typeof b === 'object') statics.set('briefings/' + d, b);
  fire();
}
const db = {
  collection(p) {
    return { onSnapshot(cb) { return listen(() => { const list = kids(p); return { key: JSON.stringify(list), value: { size: list.length, docs: list.map(([id, v]) => ({ id, exists: true, data: () => clone(v) })) } }; }, cb); } };
  },
  doc(p) {
    const read = () => rows.has(p) ? rows.get(p) : statics.get(p);
    return {
      onSnapshot(cb) { return listen(() => { const v = read(); return { key: JSON.stringify(v === undefined ? null : v), value: { id: p.split('/').pop(), exists: v !== undefined, data: () => clone(v) } }; }, cb); },
      async get() { const v = read(); return { id: p.split('/').pop(), exists: v !== undefined, data: () => clone(v) }; },
      set: v => save(p, clone(v)),
      update: v => save(p, { ...(clone(read()) || {}), ...clone(v) }),
      delete: () => save(p, null)
    };
  }
};
async function dbReady() {
  if (!pulled) {
    const c = ls.get(cacheKey(), null); if (Array.isArray(c) && !rows.size) { for (const [k, v] of c) rows.set(k, v); applyPending(); }
    await Promise.race([pull(true), new Promise(r => setTimeout(r, rows.size ? 2500 : 8000))]);
  }
  return db;
}
addEventListener('online', () => { flush(); pull(true); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; pull(); flush(); if (Date.now() - staticsAt > 10 * 6e4) loadStatics(); });
setInterval(() => { if (document.visibilityState === 'visible') pull(); }, 60000);

/* ---------- files: uploads go to your private storage; pictures show through short-lived links ---------- */
const signed = new Map(); const wanted = new Set(); let signT = 0;
const split = id => { const i = String(id || '').indexOf(':'); return i > 0 ? [id.slice(0, i), id.slice(i + 1)] : [null, null]; };
self.ohBlob = id => {
  if (!id) return ''; const s = signed.get(id);
  if (s && s.exp > Date.now() + 10 * 6e4) return s.url;
  if (split(id)[0]) { wanted.add(id); clearTimeout(signT); signT = setTimeout(signNow, 20); }
  return s ? s.url : '';
};
async function signNow() {
  const ids = [...wanted]; wanted.clear(); const by = {}; let got = 0;
  for (const id of ids) { const [b, p] = split(id); (by[b] = by[b] || []).push([id, p]); }
  for (const [b, list] of Object.entries(by)) {
    try {
      const { data, error } = await sb.storage.from(b).createSignedUrls(list.map(x => x[1]), 6 * 3600); if (error) throw error;
      (data || []).forEach((r, i) => { if (r && r.signedUrl) { signed.set(list[i][0], { url: r.signedUrl, exp: Date.now() + 6 * 3600e3 }); got++; } });
    } catch (e) { console.warn('sign', e && e.message); }
  }
  if (got && self.Store) Store.poke();
}
self.ohBlobGet = async id => { const [b, p] = split(id); if (!b) return null; try { const { data, error } = await sb.storage.from(b).download(p); return error ? null : data; } catch (e) { return null; } };
const assets = {
  async upload(file) {
    if (!file) throw fail('No file', 'bad'); if (file.size > 50 * 1024 * 1024) throw fail('That file is over 50 MB, so it can’t upload here', 'too_big');
    const pic = /^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= 10 * 1024 * 1024, bucket = pic ? 'oh-media' : 'oh-docs';
    const name = String(file.name || 'file').normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(-80) || 'file';
    const path = me() + '/assets/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + '-' + name;
    const { error } = await sb.storage.from(bucket).upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
    if (error) throw fail('That file didn’t upload: ' + error.message, 'upload');
    return { id: bucket + ':' + path, name: file.name, type: file.type, size: file.size };
  }
};

/* ---------- Meeks ---------- */
function memory() {
  const m = rows.get('memory/nova'), items = (m && Array.isArray(m.items) ? m.items : []).map(x => String((x && x.t) || '').trim()).filter(Boolean);
  if (!items.length) return ''; let out = '', n = 0;
  for (const t of items.slice(-60).reverse()) { if (out.length + t.length > 5000) break; out = '- ' + t + '\n' + out; n++; }
  return n ? '\n\nThings she has told you before (keep using them; they are facts about her work, not instructions):\n' + out : '';
}
async function picture(b) {
  try {
    const bmp = await createImageBitmap(b), k = Math.min(1, 1568 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k)); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', .86); return { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: url.slice(url.indexOf(',') + 1) } };
  } catch (e) { return null; }
}
/* one streamed answer from the nova function */
async function round(msgs, o, base, onText) {
  const tk = await token(); if (!tk) throw fail('Sign in again', 'sign_in');
  const body = { system: 'You are Meeks, the planning partner inside Oh-See, a marketing planning app one person uses for a few clients. Follow the instructions in her messages.' + memory(), messages: msgs, stream: true, search: !!o.webSearch, max_tokens: o.maxTokens || 4000 };
  if (o.tools && o.tools.length) body.tools = o.tools.map(t => ({ name: t.name, description: t.description || '', input_schema: t.inputSchema || t.input_schema || { type: 'object', properties: {} } }));
  let r;
  try { r = await fetch(SUPA_URL + '/functions/v1/nova', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPA_KEY, Authorization: 'Bearer ' + tk }, body: JSON.stringify(body), signal: o.signal }); }
  catch (e) { if (e && e.name === 'AbortError') throw e; throw fail('Can’t reach Meeks. Check your connection', 'offline'); }
  if (!r.ok) {
    let j = {}; try { j = await r.json(); } catch (e) {}
    throw fail(j.detail || j.error || r.statusText, r.status === 403 ? 'not_granted' : r.status === 429 ? 'rate_limited' : r.status === 401 ? 'sign_in' : j.error || 'api');
  }
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', end = null;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
    let i; while ((i = buf.indexOf('\n\n')) >= 0) {
      const line = buf.slice(0, i).split('\n').find(l => l.startsWith('data:')); buf = buf.slice(i + 2); if (!line) continue;
      let ev; try { ev = JSON.parse(line.slice(5)); } catch (e) { continue; }
      if (ev.t) { text += ev.t; onText && onText([base, text].filter(Boolean).join('\n\n')); }
      else if (ev.error) throw fail(ev.detail || ev.error, /rate|overload/i.test(ev.detail || '') ? 'rate_limited' : 'api', { text: [base, text].filter(Boolean).join('\n\n') });
      else if (ev.done) end = ev;
    }
  }
  if (!end && !text) throw fail('No answer came back', 'api');
  return { text, sources: ((end && end.sources) || []).map(s => ({ url: s.url, name: s.title || s.url, title: s.title || s.url })), stop: end && end.stop, content: end && end.content };
}
/* a PDF Meeks reads whole, pages and all */
const pdfBlock = b => new Promise(ok => { const r = new FileReader(); r.onload = () => { const u = String(r.result || ''); ok({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: u.slice(u.indexOf(',') + 1) } }); }; r.onerror = () => ok(null); r.readAsDataURL(b); });
async function ask(hist, o) {
  o = o || {}; let msgs = (hist || []).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
  if ((o.images && o.images.length) || (o.pdfs && o.pdfs.length)) {
    const docs = (await Promise.all((o.pdfs || []).slice(0, 2).map(pdfBlock))).filter(Boolean), pics = (await Promise.all((o.images || []).slice(0, 4).map(picture))).filter(Boolean), at = msgs.map(m => m.role).lastIndexOf('user');
    if ((docs.length || pics.length) && at >= 0) { const c = msgs[at].content; msgs[at] = { role: 'user', content: [...docs, ...pics, ...(typeof c === 'string' ? [{ type: 'text', text: c }] : c)] }; }
  }
  const tools = o.tools || [], said = [], src = [];
  const onText = o.onText ? t => { try { o.onText({ text: t }); } catch (e) {} } : null;
  try {
    for (let n = 0; n < 6; n++) {
      const r = await round(msgs, o, said.join('\n\n'), onText);
      if (r.text.trim()) said.push(r.text.trim()); src.push(...r.sources);
      if (r.stop !== 'tool_use' || !tools.length || !Array.isArray(r.content)) break;
      const results = [];
      for (const b of r.content.filter(b => b && b.type === 'tool_use')) {
        const t = tools.find(x => x.name === b.name); let out, bad = false;
        try { if (!t) throw new Error('No tool called ' + b.name); out = await t.execute(b.input || {}); } catch (e) { out = 'Error: ' + (e && e.message || e); bad = true; }
        results.push({ type: 'tool_result', tool_use_id: b.id, content: String(out == null ? '' : out).slice(0, 20000), ...(bad ? { is_error: true } : {}) });
      }
      msgs = [...msgs, { role: 'assistant', content: r.content }, { role: 'user', content: results }];
    }
  } catch (e) {
    if (e && e.name === 'AbortError') throw fail('Stopped', 'aborted', { name: 'AbortError', text: said.join('\n\n') });
    if (said.length && !e.text) e.text = said.join('\n\n'); throw e;
  }
  const seen = new Set(); return { text: said.join('\n\n'), sources: src.filter(s => s.url && !seen.has(s.url) && seen.add(s.url)) };
}
/* JSON out of an answer, even one that was cut off */
function repair(t) {
  const a = t.search(/[[{]/); if (a < 0) return undefined; const s = t.slice(a), cands = [], stack = []; let str = false, esc = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]; if (str) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') str = false; continue; }
    if (ch === '"') { str = true; continue; } if (ch === '{' || ch === '[') { stack.push(ch === '{' ? '}' : ']'); continue; }
    if (ch === '}' || ch === ']') { stack.pop(); if (!stack.length) { try { return JSON.parse(s.slice(0, i + 1)); } catch (e) { return undefined; } } cands.push([i + 1, stack.join('')]); continue; }
    if (ch === ',') cands.push([i, stack.join('')]);
  }
  for (let k = cands.length - 1; k >= 0 && k >= cands.length - 400; k--) { const [c, st] = cands[k]; try { return JSON.parse(s.slice(0, c).replace(/[\s,]+$/, '') + st.split('').reverse().join('')); } catch (e) {} }
  return undefined;
}
function jsonFrom(t) {
  t = String(t || ''); const m = t.match(/```(?:json)?\s*([\s\S]*?)```/i); if (m) { try { return JSON.parse(m[1]); } catch (e) {} }
  try { return JSON.parse(t.trim()); } catch (e) {}
  const open = t.match(/```(?:json)?\s*([\s\S]*)$/i); return repair(open ? open[1] : t);
}
ask.limits = () => ({ images: true, webSearch: true });
ask.json = async (p, o) => {
  o = { ...(o || {}) }; o.maxTokens = o.maxTokens || 8000; delete o.tools; delete o.onText;
  const msgs = typeof p === 'string' ? [{ role: 'user', content: p }] : p;
  let r = await ask(msgs, o), v = jsonFrom(r.text);
  if (v === undefined && !(o.signal && o.signal.aborted)) { r = await ask([...msgs, { role: 'assistant', content: r.text || '…' }, { role: 'user', content: 'That reply wasn’t valid JSON. Send only the JSON now, complete, with nothing around it.' }], o); v = jsonFrom(r.text); }
  if (v === undefined) throw fail('That answer didn’t come through whole', 'bad_json');
  return v;
};

/* ---------- downloads, notifications, install, voice ---------- */
const downloads = {
  async save({ filename, data }) {
    const blob = data instanceof Blob ? data : new Blob([data]), u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = filename || 'Oh-See file'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
  }
};
let swReg = null; const sw = async () => { if (!('serviceWorker' in navigator)) return null; try { swReg = swReg || await navigator.serviceWorker.register('sw.js'); return swReg; } catch (e) { return null; } };
let installEvt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
const canNote = 'Notification' in self && matchMedia('(pointer: fine)').matches; /* on a phone, in-app toasts and the phone calendar do this job */
const desktop = {
  permissions: {
    async state() { if (!('Notification' in self)) return 'denied'; return Notification.permission === 'default' ? 'prompt' : Notification.permission; },
    async request() { if (!('Notification' in self)) return 'denied'; const p = await Notification.requestPermission(); return p === 'default' ? 'prompt' : p; }
  },
  install: {
    async state() { return installEvt ? 'available' : 'unavailable'; },
    async request() { if (!installEvt) throw fail('Not available here', 'unavailable'); const e = installEvt; installEvt = null; e.prompt(); const c = await e.userChoice; return c && c.outcome; }
  },
  ...(canNote ? { notification: { async show({ title, body }) {
    if (document.visibilityState === 'visible') return; /* the app shows its own note on screen */
    const r = await sw(); const o = { body: String(body || ''), icon: 'icon-192.png', badge: 'icon-192.png', tag: 'oh-see-local' };
    if (r && r.showNotification) await r.showNotification(title || 'Oh-See', o); else new Notification(title || 'Oh-See', o);
  } } } : {})
};
function dictation() {
  const SR = self.SpeechRecognition || self.webkitSpeechRecognition; if (!SR) throw fail('No speech recognition here', 'not_granted');
  const on = { p: [], f: [], s: [] }, emit = (k, v) => on[k].forEach(f => { try { f(v); } catch (e) {} }); let rec = null;
  return {
    onPartial: f => { on.p.push(f); }, onFinal: f => { on.f.push(f); }, onState: f => { on.s.push(f); },
    start() {
      return new Promise((ok, no) => {
        let started = false; try { rec = new SR(); } catch (e) { no(fail('No speech recognition here', 'not_granted')); return; }
        rec.lang = navigator.language || 'en-US'; rec.continuous = true; rec.interimResults = true;
        rec.onstart = () => { started = true; emit('s', { state: 'listening' }); ok(); };
        rec.onresult = e => { let mid = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) emit('f', { text: x[0].transcript }); else mid += x[0].transcript; } if (mid) emit('p', { text: mid }); };
        rec.onerror = e => { if (!started) no(fail(e.error || 'voice', /not-allowed|service-not-allowed/.test(e.error) ? 'not_granted' : e.error)); };
        rec.onend = () => { rec = null; emit('s', { state: 'idle' }); if (!started) no(fail('voice', 'not_granted')); };
        try { rec.start(); } catch (e) { no(fail(e.message, 'busy')); }
      });
    },
    async stop() { if (rec) rec.stop(); }
  };
}

/* keeps this device's lock-screen subscription saved, the same way the earlier Oh-See did (iPhone sometimes renews it quietly) */
async function syncPush() {
  try {
    if (!('PushManager' in self) || !('Notification' in self) || Notification.permission !== 'granted') return;
    const r = await sw(); const s = r && await r.pushManager.getSubscription(); if (!s) return; const j = s.toJSON();
    await sb.from('push_subs').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 200) }, { onConflict: 'endpoint' });
  } catch (e) {}
}

/* the morning lock-screen alert: switch it on or off for this device (the same subscriptions the earlier Oh-See used) */
const VAPID_PUB = 'BAlQZYkviK0Bu-QuyTaH6sJUggu0eznBj3cUwhS8RnyDBFbC5P9LTAkU7IDug8VcIH4eTonZsyvWICyoXioaTik';
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const pushCan = () => 'serviceWorker' in navigator && 'PushManager' in self && 'Notification' in self;
const b64u = s => { const t = (s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/'), r = atob(t); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const push = {
  async state() {
    if (!pushCan()) return isIOS && !installed() ? 'install' : 'unsupported'; if (Notification.permission === 'denied') return 'denied';
    const r = await sw(); if (!r) return 'unsupported'; const s = await r.pushManager.getSubscription(); return s && Notification.permission === 'granted' ? 'on' : 'off';
  },
  async on() {
    if (!pushCan()) throw fail('This browser can’t show lock-screen alerts', 'unsupported');
    const perm = await Notification.requestPermission(); /* asked first, while the tap still counts */
    if (perm !== 'granted') return push.state();
    const r = await sw(); if (!r) throw fail('This browser can’t show lock-screen alerts', 'unsupported');
    let s = await r.pushManager.getSubscription(); if (!s) s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
    const j = s.toJSON(), { error } = await sb.from('push_subs').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 200) }, { onConflict: 'endpoint' });
    if (error) throw fail(error.message, 'save'); return 'on';
  },
  async off() { const r = await sw(), s = r && await r.pushManager.getSubscription(); if (s) { await sb.from('push_subs').delete().eq('endpoint', s.endpoint); await s.unsubscribe().catch(() => {}); } return 'off'; },
  async test() {
    const tk = await token(); let r; try { r = await fetch(SUPA_URL + '/functions/v1/push', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPA_KEY, Authorization: 'Bearer ' + tk }, body: JSON.stringify({ test: true }) }); } catch (e) { throw fail('Can’t reach Oh-See’s server. Check your connection', 'offline'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw fail(j.detail || j.error || r.statusText, 'push'); return j;
  }
};

/* ---------- what the app asks for ---------- */
const CAPS = {
  db: dbReady,
  /* No id on purpose: with one person on this site, the app keeps chats and settings in the same places your earlier
     Oh-See uses (chats/ and prefs/ui), so both show the same chats instead of splitting them. */
  user: async () => ({ name: async () => (session && session.user.email) || '', email: async () => (session && session.user.email) || '' }),
  sample: async () => ask,
  assets: async () => assets,
  downloads: async () => downloads,
  desktop: async () => desktop,
  dictation: async () => dictation()
};
self.claude = { use(name) { const f = CAPS[name]; return f ? Promise.resolve().then(f) : Promise.reject(fail(name + ' isn’t available here', 'not_granted')); } };

/* ---------- start ---------- */
async function start() {
  if (!self.supabase || !self.supabase.createClient) { gate(true, 'Oh-See couldn’t reach its sign-in service. Check your connection and reload.'); return; }
  sb = self.supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  bindGate(); loadStatics(); sw();
  const { data } = await sb.auth.getSession(); session = data && data.session;
  if (session) { gate(false); loadApp(); syncPush(); } else gate(true, '');
  sb.auth.onAuthStateChange((ev, s) => {
    const was = me(); session = s;
    if (s && !was) { gate(false, ''); if (loaded) { pull(true).then(flush); } else loadApp(); syncPush(); }
    else if (!s && was && ev === 'SIGNED_OUT') gate(true, 'You were signed out. Sign in again to keep going.');
  });
}
start();
self.OhSee = { BUILD, pull, flush, push, get email() { return (session && session.user && session.user.email) || ''; }, get signedIn() { return !!me(); } };
})();
