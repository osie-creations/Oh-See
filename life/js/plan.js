/* Time blocking, worked out on its own so it can be tested: minutes in, a day that fits out.
   All times are minutes since midnight. */
export const hm = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(Math.round(n) % 60).padStart(2, '0');
export const up5 = n => Math.ceil(n / 5) * 5;
export const span = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; };

/* a first guess at how long something takes, from its words */
const GUESS = [
  [/\b(edit|cut|render)\b.*\b(video|reel|trailer|clip|teaser|footage|podcast)|\b(video|reel|trailer|teaser)\b.*\bedit/i, 90], [/\b(design|flyer|poster|graphic|logo|slides?|deck|presentation|website)\b/i, 75], [/\b(write|draft|essay|script|report|proposal|press release|newsletter|blog)\b/i, 60],
  [/\b(grocer|shopping|errands?|costco|target|walmart|store|mall)/i, 60], [/\b(workout|gym|run|yoga|pilates|walk|hike|swim)\b/i, 45], [/\b(cook|bake|meal prep|make (dinner|lunch))\b/i, 45], [/\b(deep clean|declutter|organi[sz]e|garage|closet|move|pack|unpack)\b/i, 60], [/\b(clean|vacuum|mop|bathroom|kitchen|dishes|tidy)\b/i, 30], [/\b(laundry|fold|iron)\b/i, 25],
  [/\b(meeting|appointment|interview|class|lesson|dentist appointment|doctor)\b/i, 60], [/\b(study|homework|research|read|practice)\b/i, 45], [/\b(shower|get ready|makeup|hair|dress)\b/i, 30], [/\b(return|pick ?up|drop ?off|mail|post office|bank|pharmacy)\b/i, 30],
  [/\b(call|text|email|reply|message|pay|book|schedule|renew|order|cancel|confirm|send|submit|sign|rsvp|check|water)\b/i, 10]
];
export const guess = t => (GUESS.find(([re]) => re.test(t || '')) || [0, 30])[1];

/* how your real times compare with your guesses, once there are a few to go on */
export function pace(done) { const r = done.filter(b => b.took > 2 && b.est > 2).slice(-20).map(b => Math.min(4, Math.max(.4, b.took / b.est))).sort((a, b) => a - b); return r.length < 4 ? null : Math.round(r[Math.floor(r.length / 2)] * 20) / 20; }

export const breather = m => m >= 50 ? 10 : m >= 20 ? 5 : 0;
/* the open stretches between fixed things */
export function gaps(busy, from, to) { const B = busy.map(b => [Math.max(from, b[0]), Math.min(to, b[1])]).filter(b => b[1] > b[0]).sort((a, b) => a[0] - b[0]), G = []; let c = from; for (const [a, b] of B) { if (a > c) G.push([c, a]); c = Math.max(c, b); } if (c < to) G.push([c, to]); return G; }

/* Put a list of tasks into the open time, in the order given.
   tasks: { id, m (minutes), at (fixed start, optional) }. busy: [[from, to]].
   Long tasks split around whatever's in the way. Whatever doesn't fit comes back in `left`, never squeezed in. */
export function fit(tasks, busy, from, to) {
  from = up5(from); const placed = [], left = [], fixed = [...busy]; const seat = (t, s, m, part) => { placed.push({ ...t, s, m, ...(part ? { part } : {}) }); fixed.push([s, s + m + breather(m)]); };
  for (const t of tasks.filter(t => t.at != null)) { const s = Math.max(t.at, from), g = gaps(fixed, s, Math.max(to, s + t.m)).find(([a, b]) => b - a >= t.m); if (g && (g[0] === t.at || g[0] + t.m <= to)) seat(t, g[0], t.m); else left.push(t); }
  for (const t of tasks.filter(t => t.at == null)) {
    let G = gaps(fixed, from, to); const g = G.find(([a, b]) => b - up5(a) >= t.m); if (g) { seat(t, up5(g[0]), t.m); continue; }
    /* no single stretch is long enough: split it, but never into crumbs */
    const parts = []; let need = t.m; if (t.m >= 45) for (const [a, b] of G) { const s = up5(a); let room = Math.floor((b - s) / 5) * 5; if (room < 25) continue; let m = Math.min(room, need); if (need - m > 0 && need - m < 20) m = need - 20; if (m < 20) continue; parts.push([s, m]); need -= m; if (need <= 0) break; }
    if (need <= 0 && parts.length && parts.length < 4) parts.forEach(([s, m], i) => seat(t, s, m, `${i + 1} of ${parts.length}`)); else left.push(t);
  }
  return { placed: placed.sort((a, b) => a.s - b.s), left };
}
/* one honest number each way: what the list needs, and what the day has */
export const need = tasks => tasks.reduce((n, t) => n + t.m + breather(t.m), 0);
export const free = (busy, from, to) => gaps(busy, up5(from), to).reduce((n, [a, b]) => n + b - a, 0);
/* meals get half an hour inside their window, wherever it's quiet */
export function mealTime(a, b, busy, from, len = 30) { const g = gaps(busy, Math.max(a, from), b).find(([x, y]) => y - up5(x) >= len); return g ? up5(g[0]) : null; }

/* what's going on right now */
export function live(items, now) { const O = items.filter(b => !b.done && !b.off).sort((a, b) => a.s - b.s), cur = O.filter(b => b.s <= now && now < b.s + b.m).pop() || null, over = cur ? null : O.filter(b => b.k !== 'ev' && b.k !== 'meal' && b.s + b.m <= now).pop() || null, next = O.find(b => b.s > now) || null; return { cur, over, next }; }
