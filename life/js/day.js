/* Today: what's on your calendars, and the plan that fits around it. Used by Home, To do and the Calendar room. */
import { all, get, put, patch, today, addDays, nowHM, mins, settings, cals, ohsee, plural } from './core.js';
import { fit, guess, pace, mealTime, up5, free, need, live } from './plan.js';
import { apptItems, apptsOn, isFixed } from './appt.js';
export const nowM = () => mins(nowHM());

/* ---------- calendar events ---------- */
export const evOn = (d = today()) => cals.days()[d] || [];
export const evDone = (d = today()) => get('evdone', d) || {};
/* the ones that belong on the to-do list for the day */
export const evTodo = (area, d = today()) => evOn(d).filter(e => e.todo && !e.cont && (!area || e.area === area));
export function tickEv(key, d = today()) { const k = evDone(d), on = !k[key]; if (on) k[key] = Date.now(); else delete k[key]; put('evdone', { ...k, id: d }); return on; }
/* the next one with a time, still ahead or only just started */
export const nextEv = () => { const n = nowM(), k = evDone(); return evOn().find(e => !e.all && !e.cont && !k[e.key] && e.s > n - 6) || null; };

/* ---------- the plan ---------- */
export const plan = (d = today()) => get('block', d);
export const hours = d => { const [a, b] = settings().day.map(mins), to = b > a ? b : 1440; return { from: d === today() ? Math.max(a, nowM()) : a, to, start: a }; };
/* nothing left of today worth planning? then tomorrow */
export const planDay = () => { const h = hours(today()); return h.to - h.from < 30 ? addDays(today(), 1) : today(); };
export const learned = () => pace(all('block').flatMap(p => (p.items || []).filter(b => b.done && b.took)));
const mealSet = (k, d) => all('meal').some(m => m.slot === k && m.date === d) ? 'ate' : (get('mealday', d) || {})[k] || '';
const NAME = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' }, evLen = e => Math.max(e.e, e.s + (e.e > e.s ? 0 : 30));
const calItems = d => { const k = evDone(d); return evOn(d).filter(e => !e.all).map(e => ({ i: 'e:' + e.key, k: 'ev', ref: e.key, t: e.t, s: e.s, m: evLen(e) - e.s, color: e.color, ...(k[e.key] ? { done: k[e.key] } : {}) })); };
/* fixed points in the day: calendar events and things you added with a set time */
const evItems = d => [...calItems(d), ...apptItems(d)].sort((a, b) => a.s - b.s);
/* half an hour to eat, inside each meal's own window */
function meals(d, busy, from) { const S = settings().meals, out = []; const AP = apptsOn(d).map(x => x.t).join(' | '), MW = { breakfast: /breakfast|brunch/i, lunch: /lunch|brunch/i, dinner: /dinner|supper/i };
  for (const k in NAME) { const [a, b, on] = S[k]; if (!on || k === 'snack' || mealSet(k, d) || MW[k]?.test(AP)) continue; /* a meal already planned at a set time counts */ const s = mealTime(mins(a), mins(b), [...busy, ...out.map(x => [x.s, x.s + x.m])], from); if (s != null) out.push({ i: 'm:' + k, k: 'meal', ref: k, t: NAME[k], s, m: 30 }); } return out; }

/* everything that could go in the day. on: whether it starts out picked */
export function choices(d) {
  const T = all('todo').filter(t => !t.done && (!t.due || t.due <= d)).sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '99').localeCompare(b.time || '99') || (a.created || 0) - (b.created || 0)).map(t => ({ id: 't:' + t.id, k: 'todo', ref: t.id, t: t.t, m: +t.min || guess(t.t), mine: !!t.min, at: t.time ? mins(t.time) : null, area: t.area, star: !!t.star, on: !!t.due }));
  const O = ohsee.list('todos').filter(t => t.text && !t.done && t.due && t.due <= d).map(t => ({ id: 'o:' + t.id, k: 'oh', ref: t.id, t: t.text, m: +(get('mins', t.id) || {}).m || guess(t.text), area: 'work', on: true })); return [...T, ...O];
}
export const setMin = (id, m) => id[0] === 't' ? patch('todo', id.slice(2), { min: m }) : put('mins', { id: id.slice(2), m });
export function room(d) { const h = hours(d), ev = evItems(d).map(e => [e.s, e.s + e.m]), ml = meals(d, ev, h.from); return { ...h, free: free([...ev, ...ml.map(x => [x.s, x.s + x.m])], h.from, h.to), ev: ev.length, meals: ml.length }; }
export const needs = (L, pad = 1) => need(L.map(t => ({ m: up5(t.m * pad) })));

const seat = p => { const { id, est, m, part, s } = p, n = part ? +part[0] : 1, o = { i: id + (n > 1 ? ':' + n : ''), id, k: p.k, ref: p.ref, t: p.t, s, m, est: p.whole ? Math.round(est * m / p.whole) : est, area: p.area }; if (part) o.part = part; if (p.at != null) o.at = p.at; return o; };
const spare = t => ({ id: t.id, k: t.k, ref: t.ref, t: t.t, m: t.m, est: t.est, area: t.area, ...(t.at != null ? { at: t.at } : {}) });
/* build a day from what was picked */
export function make(d, picks, pad = 1) {
  const h = hours(d), ev = evItems(d), busy = ev.map(e => [e.s, e.s + e.m]), ml = meals(d, busy, h.from), r = fit(picks.map(p => { const m = up5(p.m * pad); return { ...p, est: p.m, m, whole: m }; }), [...busy, ...ml.map(x => [x.s, x.s + x.m])], h.from, h.to), was = plan(d);
  const kept = (was?.items || []).filter(b => !isFixed(b) && b.done); return put('block', { id: d, to: h.to, pad, made: was?.made || Date.now(), items: [...kept, ...ev, ...ml, ...r.placed.map(seat)].sort((a, b) => a.s - b.s), left: r.left.map(spare) });
}
/* Fit what's left of the day again. hold: the block to leave where it is. add: give it more minutes. start: begin it this minute.
   move: { s, m } puts it somewhere. dry: only work it out, to say what it would cost. */
export function refit(d = today(), o = {}, dry) {
  const P = plan(d); if (!P) return null; const now = d === today() ? nowM() : 0, h = hours(d), I = P.items.map(b => ({ ...b })), hold = I.find(b => b.i === o.hold); if (hold) { if (o.start) { hold.s = now; } if (o.add) hold.m = Math.max(hold.s + hold.m, now) + o.add - hold.s; if (o.move) { Object.assign(hold, o.move, { at: o.move.s }); } }
  const stay = I.filter(b => !isFixed(b) && b !== hold && (b.done || b.off)), ev = cals.ready ? evItems(d) : [...I.filter(b => b.k === 'ev'), ...apptItems(d)], held = hold && !isFixed(hold) ? [hold] : [], busy = [...ev, ...held].map(b => [b.s, b.s + b.m]), from = o.start && hold ? now : Math.max(now, h.start), ml = meals(d, busy, from).filter(m => m.i !== hold?.i), by = new Map();
  for (const b of I) if (!stay.includes(b) && b !== hold && (b.k === 'todo' || b.k === 'oh')) { const g = by.get(b.id); if (g) { g.m += b.m; g.est += b.est; g.whole = g.m; } else by.set(b.id, { ...spare(b), whole: b.m }); }
  for (const t of P.left || []) if (!by.has(t.id)) by.set(t.id, { ...t, whole: t.m }); if (hold) busy.push([hold.s + hold.m, hold.s + hold.m + 5]);
  const r = fit([...by.values()], [...busy, ...ml.map(x => [x.s, x.s + x.m])], from, h.to), had = new Set((P.left || []).map(t => t.id)), N = { ...P, to: h.to, items: [...stay, ...ev, ...held, ...ml, ...r.placed.map(seat)].sort((a, b) => a.s - b.s), left: r.left.map(spare) };
  /* two pieces of one task never share a name */
  const names = new Set(); for (const b of N.items) { let n = 2; const base = b.i; while (names.has(b.i)) b.i = base + '.' + n++; names.add(b.i); } if (!dry) put('block', N); return { plan: N, pushed: N.left.filter(t => !had.has(t.id)) };
}
export const nowState = (d = today()) => { const P = plan(d); if (!P || d !== today()) return null; const n = nowM(), L = live(P.items, n), late = P.items.filter(b => !b.done && !b.off && (b.k === 'todo' || b.k === 'oh') && b.s + b.m <= n); return { P, n, ...L, late }; };
/* finishing a block finishes the thing itself, and remembers how long it really took */
export function doneBlock(i, d = today()) {
  const P = plan(d), b = P?.items.find(x => x.i === i); if (!b) return; const n = nowM(), last = Math.max(0, ...P.items.filter(x => x.fin && x.fin <= n).map(x => x.fin)); b.done = Date.now(); if (d === today() && n >= b.s) { b.fin = n; const t = n - Math.max(b.s, last); if (t > 1) b.took = t; }
  const more = P.items.some(x => x !== b && x.id && x.id === b.id && !x.done && !x.off); put('block', P); if (b.k === 'ev') { if (!evDone(d)[b.ref]) tickEv(b.ref, d); } if (b.k === 'meal') patch('mealday', d, { [b.ref]: 'ate' }); if (b.k === 'appt' && get('appt', b.ref)) patch('appt', b.ref, { done: true, doneAt: Date.now() }); if (b.k === 'todo' && !more && get('todo', b.ref)) patch('todo', b.ref, { done: true, doneAt: Date.now() }); return { b, more };
}
/* stop here and move on. It stays on the to-do list */
export function park(i, d = today()) { const P = plan(d), b = P?.items.find(x => x.i === i); if (!b) return; b.off = 1; put('block', P); refit(d); }
export function takeOut(i, d = today()) { const P = plan(d), b = P.items.find(x => x.i === i); put('block', { ...P, items: P.items.filter(x => b.id ? x.id !== b.id || x.done : x.i !== i) }); return P; }
export function tomorrow(ids, d = today()) { const P = plan(d); put('block', { ...P, left: P.left.filter(t => !ids.includes(t.id)), items: P.items.filter(b => !ids.includes(b.id) || b.done) }); ids.forEach(id => { if (id[0] === 't' && get('todo', id.slice(2))) patch('todo', id.slice(2), { due: addDays(d, 1) }); }); }

/* keep today's plan honest when something changes elsewhere: a ticked to-do, a moved meeting, a logged meal */
export function tidy() {
  const d = today(), P = plan(d); if (!P) return; const oh = ohsee.rows && ohsee.list('todos'), out = []; for (const b of P.items) {
    if (b.k === 'ev') { if (!cals.ready) out.push(b); continue; } if (b.k === 'appt') continue; const c = { ...b };
    if (b.k === 'todo') { const t = get('todo', b.ref); if (!t) { if (b.done) out.push(c); continue; } if (t.done) c.done ||= t.doneAt || 1; else if (!b.part) delete c.done; }
    if (b.k === 'oh' && oh) { const t = oh.find(x => x.id === b.ref); if (t?.done) c.done ||= t.doneAt || 1; else if (t && !b.part) delete c.done; }
    if (b.k === 'meal') { const m = mealSet(b.ref, d); if (m === 'ate') c.done ||= 1; else delete c.done; if (m === 'skip') c.off = 1; else delete c.off; } out.push(c); }
  out.push(...(cals.ready ? evItems(d) : apptItems(d))); out.sort((a, b) => a.s - b.s || (a.i < b.i ? -1 : 1)); const left = (P.left || []).filter(t => t.k !== 'todo' || (get('todo', t.ref) && !get('todo', t.ref).done)), S = L => JSON.stringify([...L].sort((a, b) => a.s - b.s || (a.i < b.i ? -1 : 1)));
  if (S(out) !== S(P.items) || left.length !== (P.left || []).length) put('block', { ...P, items: out, left });
}
/* anything that now sits on top of a meeting */
export const clash = P => { const E = P.items.filter(b => isFixed(b) && !b.done), n = nowM(); return P.items.filter(b => !isFixed(b) && !b.done && !b.off && b.s + b.m > n && E.some(e => b.s < e.s + e.m && b.s + b.m > e.s)); };
export const evLine = () => { const L = evOn().filter(e => !e.cont), n = nextEv(); if (!L.length) return ''; return n ? { n: L.length, e: n } : { n: L.length }; };
