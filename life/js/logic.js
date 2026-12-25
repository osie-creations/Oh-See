/* The rules, kept apart from the screens so they can be tested on their own. */
import { addDays, diff, at } from './core.js';
const avg = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : 0;

/* ---------- cycle: days = [{ id:'2026-12-01', flow:0-4, sym:[], focus:1-5 }], flow 1 = spotting ---------- */
export function cycles(days, today) {
  const bleed = days.filter(d => d.flow >= 2).map(d => d.id).sort(), P = [];
  for (const d of bleed) { const p = P[P.length - 1]; if (p && diff(d, p.end) <= 3) { p.end = d; p.len = diff(d, p.start) + 1; } else P.push({ start: d, end: d, len: 1 }); }
  P.forEach((p, i) => { if (P[i + 1]) p.cycle = diff(P[i + 1].start, p.start); });
  const done = P.filter(p => p.cycle && p.cycle <= 90).slice(-6), len = Math.round(avg(done.map(p => p.cycle))) || 28, plen = Math.round(avg(P.slice(-7).filter(p => p.cycle || diff(today, p.end) > 3).map(p => p.len))) || 5, last = P[P.length - 1];
  const next = last ? addDays(last.start, len) : null, day = last ? diff(today, last.start) + 1 : null, sp = done.length > 1 ? Math.max(...done.map(p => p.cycle)) - Math.min(...done.map(p => p.cycle)) : 0;
  return { periods: P, done, len, plen, last, next, day, spread: sp, phase: last ? phaseOn(today, P, len, plen) : null, enough: done.length >= 2 };
}
/* an estimate: ovulation tends to sit about 14 days before the next period */
export function phaseOn(d, P, len, plen) {
  let p = null; for (const x of P) if (x.start <= d) p = x; if (!p) return null; const L = p.cycle || len, n = diff(d, p.start) + 1, ov = Math.max(L - 14, plen + 2);
  if (n > L + 7 && !p.cycle) return 'late'; if (d <= p.end || (!p.cycle && n <= 1)) return 'period'; if (n < ov - 1) return 'follicular'; if (n <= ov + 1) return 'ovulation'; if (n > L - 6) return 'premenstrual'; return 'luteal';
}
export const PHASES = { period: ['Period', '#ff8aa6'], follicular: ['Follicular', '#8ff0c6'], ovulation: ['Ovulation', '#ffe23d'], luteal: ['Luteal', '#9eeafa'], premenstrual: ['Premenstrual', '#d9c8ff'], late: ['Late', '#ffb38a'] };
/* what to flag. Ranges: US Office on Women's Health (24-38 days, 3 months missed), NICHD (over 8 days, over 20 days apart) */
export function flags(days, today) {
  const c = cycles(days, today), F = [], done = c.done, add = (t, s) => F.push([t, s]);
  const sh = done.filter(p => p.cycle < 24), lo = done.filter(p => p.cycle > 38), long = c.periods.slice(-6).filter(p => p.len > 8), last = c.last;
  if (sh.length) add(sh.length > 1 ? sh.length + ' short cycles' : 'A short cycle', `${sh.map(p => p.cycle).join(', ')} days. The usual range is 24 to 38.`);
  if (lo.length) add(lo.length > 1 ? lo.length + ' long cycles' : 'A long cycle', `${lo.map(p => p.cycle).join(', ')} days. The usual range is 24 to 38.`);
  if (c.spread > 20) add('Your cycle length jumps around', `The gap between your shortest and longest is ${c.spread} days. More than 20 counts as irregular.`);
  if (long.length) add('A long period', `${long.map(p => p.len).join(', ')} days of bleeding. More than 8 days is worth mentioning to a doctor.`);
  if (last && c.day > 90) add('No period in three months', 'If you’re not pregnant, breastfeeding or in menopause, this is a reason to see a doctor.'); else if (last && c.enough && c.day > c.len + 7) add(`Period is ${c.day - 1 - c.len} days late`, `Based on your usual ${c.len}-day cycle. Stress, travel and illness can all shift it.`);
  const from = addDays(today, -120), hv = days.filter(d => d.flow === 4 && d.id >= from), pain = days.filter(d => (d.sym || []).includes('Severe pain') && d.id >= from), spot = days.filter(d => d.flow === 1 && d.id >= from && !c.periods.some(p => Math.abs(diff(d.id, p.start)) <= 3 || (d.id >= p.start && diff(d.id, p.end) <= 3)));
  if (hv.length >= 3) add('Very heavy days', `${hv.length} in the last four months. Soaking a pad or tampon every hour or two is a reason to call.`);
  if (pain.length >= 3) add('Severe pain keeps showing up', `${pain.length} days in the last four months. Pain that stops your day deserves a real look.`);
  if (spot.length >= 3) add('Spotting between periods', `${spot.length} days in the last four months.`);
  return F;
}
/* how often each symptom lands in each phase, as a share of the days you logged */
export function heat(days, today) {
  const c = cycles(days, today), seen = {}, hit = {}, foc = {}; for (const d of days) { const ph = phaseOn(d.id, c.periods, c.len, c.plen); if (!ph || ph === 'late') continue; seen[ph] = (seen[ph] || 0) + 1; if (d.focus) (foc[ph] ||= []).push(+d.focus); for (const s of d.sym || []) { (hit[s] ||= {})[ph] = (hit[s][ph] || 0) + 1; } }
  return { seen, focus: Object.fromEntries(Object.entries(foc).map(([k, v]) => [k, avg(v)])), rows: Object.entries(hit).map(([s, h]) => [s, h, Object.values(h).reduce((a, b) => a + b, 0)]).sort((a, b) => b[2] - a[2]).slice(0, 7) };
}

/* ---------- food score out of 100: 60 nutrition, 30 additives, 10 organic (the weighting Yuka publishes) ---------- */
const step = (v, T) => T.filter(t => v > t).length;
export function nutri(n, drink) {
  const e = step(n.kj, [335, 670, 1005, 1340, 1675, 2010, 2345, 2680, 3015, 3350]), su = step(n.sugar, drink ? [.5, 2, 3.5, 5, 6, 7, 8, 9, 10, 11] : [3.4, 6.8, 10, 14, 17, 20, 24, 27, 31, 34, 37, 41, 44, 48, 51]), sf = step(n.sat, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), sa = Math.min(20, Math.max(0, Math.ceil((n.salt || 0) / .2 - 1.0001))), N = e + su + sf + sa, fi = step(n.fiber, [3, 4.1, 5.2, 6.3, 7.4]), pr = step(n.protein, [2.4, 4.8, 7.2, 9.6, 12, 14, 17]);
  return N - fi - (N >= 11 && !drink ? 0 : pr);
}
export const curve = s => { const P = [[-8, 100], [0, 82], [2, 68], [6, 56], [10, 45], [14, 34], [18, 24], [30, 6], [40, 0]]; if (s <= -8) return 100; if (s >= 40) return 0; for (let i = 1; i < P.length; i++) if (s <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (s - a) / (c - a); } };
export function foodScore({ points, adds = [], organic }) { if (points == null) return null; const worst = Math.max(0, ...adds.map(a => a[1])), A = worst === 3 ? 0 : worst === 2 ? 16 : adds.length ? 27 : 30; let t = Math.round(curve(points) * .6 + A + (organic ? 10 : 0)); if (worst === 3) t = Math.min(49, t); return Math.min(100, t); }
export const verdict = s => s >= 75 ? ['Excellent', '#2bd48f'] : s >= 50 ? ['Good', '#a8e85a'] : s >= 25 ? ['Not great', '#ffab4a'] : ['Skip it most days', '#ff6b7d'];

/* ---------- estimate food from words, on this device ---------- */
export function estimate(text, FOODS) {
  const parts = String(text).toLowerCase().split(/,|\+|&|\band\b|\bwith\b|\n/).map(s => s.trim()).filter(Boolean), out = [], miss = [], words = { half: .5, one: 1, a: 1, an: 1, two: 2, three: 3, four: 4 };
  const names = [...FOODS].sort((a, b) => b.n.length - a.n.length);
  for (const p of parts) { const m = p.match(/^(\d+(?:\.\d+)?|half|one|an?|two|three|four)\b\s*/), q = m ? words[m[1]] ?? +m[1] : 1, f = names.find(f => new RegExp('\\b' + f.n.replace(/s$/, '') + '(s|es)?\\b').test(p)); if (f) out.push({ name: f.n, qty: q, serving: f.s, v: f.v.map(x => Math.round(x * q)) }); else miss.push(p); }
  return { items: out, miss, v: [0, 1, 2, 3, 4, 5, 6].map(i => out.reduce((t, x) => t + x.v[i], 0)) };
}
const sing = s => s.toLowerCase().trim().replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/s$/, '');
export const sameFood = (a, b) => { a = sing(a); b = sing(b); return a === b || a.split(' ').includes(b) || b.split(' ').includes(a); };
export const canMake = (EASY, have, slot) => EASY.filter(m => !slot || m.slots.includes(slot)).map(m => { const miss = m.ing.filter(i => !have.some(h => sameFood(h, i))); return { ...m, miss, got: m.ing.length - miss.length }; }).sort((a, b) => a.miss.length - b.miss.length || a.e - b.e || a.m - b.m);

/* ---------- birthdays ---------- */
export function nextBday(md, today) { const y = +today.slice(0, 4), mk = y => { const [m, d] = md.split('-'); return md === '02-29' && !(y % 4 === 0 && (y % 100 || y % 400 === 0)) ? y + '-02-28' : `${y}-${m}-${d}`; }; const a = mk(y); return a >= today ? a : mk(y + 1); }

/* ---------- Bible plans: spread whole chapters across the days, with room to catch up ---------- */
export function plan(refs, days, catchUp) {
  const slots = []; for (let i = 0; i < days; i++) slots.push(catchUp && i % 7 === 6 && days > 7 ? null : []); const R = slots.map((s, i) => s && i).filter(i => i !== null), n = refs.length, k = R.length;
  if (n >= k) refs.forEach((r, i) => slots[R[Math.floor(i * k / n)]].push(r)); else refs.forEach((r, i) => slots[R[Math.floor(i * k / n)]].push(r));
  return slots.map(s => s || []);
}
export const chapters = (BIBLE, from, to) => BIBLE.slice(from, to + 1).flatMap(([b, n]) => Array.from({ length: n }, (_, i) => n === 1 ? b : `${b} ${i + 1}`));
/* "Genesis 1, Genesis 2, Genesis 3" reads better as "Genesis 1-3" */
export function squash(refs) { const out = []; for (const r of refs) { const m = r.match(/^(.*) (\d+)$/), l = out[out.length - 1]; if (m && l && l.b === m[1] && l.e === +m[2] - 1) l.e = +m[2]; else out.push(m ? { b: m[1], s: +m[2], e: +m[2] } : { t: r }); } return out.map(x => x.t || (x.s === x.e ? `${x.b} ${x.s}` : `${x.b} ${x.s}-${x.e}`)); }

/* ---------- music ---------- */
export const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'], MINOR = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];
export const pc = n => { const b = 'C D EF G A B'.indexOf(n[0].toUpperCase()); return (b + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12) % 12; };
export function scale(key) {
  const m = key.endsWith('m'), root = key.replace(/m$/, ''), L = 'CDEFGAB', st = m ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], r = pc(root), li = L.indexOf(root[0]);
  const notes = st.map((s, i) => { const l = L[(li + i) % 7], want = (r + s) % 12, have = pc(l), d = ((want - have + 18) % 12) - 6; return l + (d === 1 ? '#' : d === -1 ? 'b' : d === 2 ? '##' : d === -2 ? 'bb' : ''); });
  const q = m ? ['m', 'dim', '', 'm', 'm', '', ''] : ['', 'm', 'm', '', '', 'm', 'dim'], rn = m ? ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'] : ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  return { notes, pcs: st.map(s => (r + s) % 12), root: r, chords: notes.map((n, i) => [n + q[i], rn[i]]), rel: m ? notes[2] : notes[5] + 'm', pent: (m ? [0, 2, 3, 4, 6] : [0, 1, 2, 4, 5]).map(i => notes[i]) };
}
const flatKey = k => /^(F|Bb|Eb|Ab|Db|Gb|Dm|Gm|Cm|Fm|Bbm|Ebm)$/.test(k);
export function moveChord(ch, by, key) { const N = flatKey(key) ? FLAT : SHARP; return String(ch).replace(/(^|\/)([A-G][#b]?)/g, (_, s, n) => s + N[(pc(n) + by + 120) % 12]); }
export const between = (a, b) => (pc(b.replace(/m$/, '')) - pc(a.replace(/m$/, '')) + 12) % 12;
const FL = /^[A-G](#|b)?(m|maj|min|dim|aug|sus|add|M)?\d*(sus\d|add\d+|b\d|#\d|maj\d)*(\/[A-G](#|b)?)?$/;
/* moves chords typed above or inside lyrics: a line made only of chords, or [G] in brackets */
export const moveSheet = (txt, by, key) => String(txt).split('\n').map(l => { const w = l.trim().split(/\s+/).filter(Boolean); if (w.length && w.every(x => FL.test(x) || x === '|')) return l.replace(/[A-G][^\s|]*/g, c => moveChord(c, by, key)); return l.replace(/\[([A-G][^\]]*)\]/g, (_, c) => FL.test(c) ? '[' + moveChord(c, by, key) + ']' : `[${c}]`); }).join('\n');
/* notes you tapped in -> sheet music text. notes: [{ p: midi or null, d: eighths, c: chord }] */
export function toABC(notes, key, meter = '4/4', title = '') {
  const [a, b] = meter.split('/').map(Number), per = a * 8 / b, sc = scale(key), sig = {}; sc.notes.forEach(n => sig[n[0]] = n.slice(1)); let out = '', fill = 0, bars = 0, acc = {}; const N = flatKey(key) ? FLAT : SHARP;
  const nm = p => { const c = p % 12, i = sc.pcs.indexOf(c), n = i >= 0 ? sc.notes[i] : N[c], l = n[0], ac = n.slice(1); let oct = Math.floor(p / 12) - 1; if (l === 'B' && ac === '#') oct--; if (l === 'C' && ac === 'b') oct++; const cur = acc[l + oct] ?? sig[l] ?? ''; let pre = ''; if (cur !== ac) { pre = { '#': '^', b: '_', '': '=', '##': '^^', bb: '__' }[ac]; acc[l + oct] = ac; } return pre + (oct >= 5 ? l.toLowerCase() + "'".repeat(oct - 5) : l + ','.repeat(4 - oct)); };
  for (const n of notes) { let d = n.d, first = true; while (d > 0) { const t = Math.min(d, per - fill), len = t === 1 ? '' : t; out += (first && n.c ? `"${n.c}"` : '') + (n.p == null ? 'z' : nm(n.p)) + len + (d > t && n.p != null ? '-' : ''); fill += t; d -= t; first = false; if (fill >= per) { out += '|'; fill = 0; acc = {}; if (++bars % 4 === 0) out += '\n'; } else out += t >= 2 || fill % 2 === 0 ? ' ' : ''; } }
  return `X:1\n${title ? 'T:' + title + '\n' : ''}M:${meter}\nL:1/8\nK:${key}\n${out || 'z8'}${fill || !out ? '|]' : ']'}`;
}
/* a chord chart -> a lead sheet with slashes to play from */
export const leadABC = (c) => `X:1\nT:${c.title}\nM:${c.meter || '4/4'}\nL:1/4\nK:${c.key} style=rhythm\n` + c.sections.map(s => { const n = +(c.meter || '4/4').split('/')[0]; return `P:${s.name}\n` + s.bars.map((b, i) => { const ch = b.split(/\s+/).filter(Boolean); let o = ''; for (let k = 0; k < n; k++) { const j = ch.length === 1 ? (k === 0 ? 0 : -1) : ch.findIndex((_, q) => Math.round(q * n / ch.length) === k); o += (j >= 0 && ch[j] ? `"${ch[j]}"` : '') + 'B'; } return o + '|' + (i % 4 === 3 ? '\n' : ''); }).join('') + (s.bars.length % 4 ? '\n' : ''); }).join('');
