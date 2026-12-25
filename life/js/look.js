/* Every room is the same neon city under its own sky, with its own buttons and highlight, so moving feels like going somewhere.
   sky: top of the page to the horizon. flat: the chosen tab. go: main buttons (goi is their text). hi: highlights.
   page: the room's own colour, for tiles and soft cards. dot: the two halftone colours. cloud: brush strokes in the sky. */
const INK = '#160a2c', PA = '#fffdf4';
/* the phone's own top bar. Every sky starts from this colour and fades into the room's, so there's never a line under the clock. Keep it the same in index.html, app.css, intro.js and the manifest. */
export const BAR = '#1d1a6e'; const phone = () => innerWidth < 900;
export const HUE = {
  home:      { page: '#5b1fd0', flat: '#3a1f96', go: '#ff3d8b', hi: '#ffe23d', sky: ['#1d1a6e', '#3b2494', '#8a2ba0', '#f0509a', '#ffa066'], cloud: '#ff5fa8', dot: ['#c936c0', '#7a3be0'], sun: .8 },
  todo:      { page: '#ff9a62', flat: '#a82a2a', go: '#5b2bd6', goi: PA, hi: '#ffe23d', sky: ['#3a1244', '#8c1f4c', '#dc4340', '#ff8248', '#ffc56a'], cloud: '#ffb05e', dot: ['#ff5a4a', '#c22f6e'], sun: .2 },
  kitchen:   { page: '#3cc9bf', flat: '#0b6f78', go: '#ff7a45', hi: '#fff07a', sky: ['#08294e', '#0a5270', '#0f8a8c', '#3fc4a8', '#c6ec9a'], cloud: '#7af0d0', dot: ['#19c7c0', '#1f7fb8'] },
  cycle:     { page: '#a384f7', flat: '#3a1f96', go: '#ff8cc4', hi: '#ffd86b', sky: ['#17114e', '#33218a', '#6a45cf', '#a57af2', '#f0b4ff'], cloud: '#c9a2ff', dot: ['#8f5cf0', '#4a3fd0'], moon: 1 },
  people:    { page: '#ff8fc3', flat: '#a81a66', go: '#2bcdf0', hi: '#d9f7ff', sky: ['#35104f', '#741a7c', '#c92a8c', '#ff5f9c', '#ffb0a0'], cloud: '#ff9ac6', dot: ['#ff4fa6', '#9a3bd8'], sun: .7 },
  birthdays: { page: '#ffc845', flat: '#a83a1c', go: '#c9127a', goi: PA, hi: '#8ff2e6', sky: ['#4c1450', '#a32a50', '#ec5a3a', '#ff9a3a', '#ffd968'], cloud: '#ffd27a', dot: ['#ff9a3a', '#e0407a'], sun: .5 },
  privacy:   { page: '#6f9bff', flat: '#16297a', go: '#ffd23a', hi: '#9ff0ff', sky: ['#070b2e', '#0e1d5c', '#1f43a8', '#3f7fe0', '#8fe3ff'], cloud: '#a6d8ff', dot: ['#3f7fe0', '#7a4bff'], stars: 1 },
  money:     { page: '#4fd39a', flat: '#0b5a49', go: '#ffcf33', hi: '#e2ff8a', sky: ['#062a3c', '#085048', '#0f7f5a', '#34b86a', '#d0ea70'], cloud: '#8ff0a8', dot: ['#25c987', '#0f8a9a'] },
  travel:    { page: '#5bbff7', flat: '#0f4fa8', go: '#ff5a68', hi: '#ffd84d', sky: ['#0d1a5c', '#173f9c', '#2478d0', '#4fb8f0', '#ffd9b0'], cloud: '#bfeaff', dot: ['#37a6f5', '#4a5ce8'], sun: .3 },
  music:     { page: '#bf73f3', flat: '#4a1296', go: '#2ee6d0', hi: '#ffa8dc', sky: ['#1c0a48', '#481490', '#8a24c8', '#d048e0', '#ff86c8'], cloud: '#f07af0', dot: ['#c23af0', '#2f6bf0'] },
  books:     { page: '#e67c63', flat: '#6b1b38', go: '#ffc23d', hi: '#ffe0bd', sky: ['#260c34', '#5c1a42', '#9c3446', '#d96a4c', '#f8b870'], cloud: '#f59a70', dot: ['#d9505a', '#8a2f8a'], sun: .85 },
  articles:  { page: '#8b9fff', flat: '#2a3bb0', go: '#ff9142', hi: '#d3f1ff', sky: ['#121a5a', '#2a389c', '#4f62d8', '#8a96f8', '#ffc9c0'], cloud: '#c3ccff', dot: ['#6a80ff', '#7a4ae0'] },
  bible:     { page: '#4a36b0', flat: '#2a1f7a', go: '#2ee6d0', hi: '#ffc857', on: PA, sky: ['#0b0a38', '#18145c', '#33207c', '#6e3296', '#ff9a62'], cloud: '#8a4ac0', dot: ['#4a3cc0', '#a03ab0'], sun: .5, stars: 1 },
  calendar:  { page: '#cfe95a', flat: '#3a2a9c', go: '#c2f542', hi: '#ffc4e6', sky: ['#141a5e', '#2f3fa6', '#7a6fe0', '#f07fc0', '#ffd08a'], cloud: '#ffa8d8', dot: ['#8a6cf0', '#ff6fb8'], sun: .35 },
  lang:      { page: '#ffd6b0', flat: '#7a2456', go: '#2f6bff', goi: PA, hi: '#ffe08a', sky: ['#1a1350', '#4a2a86', '#a8589c', '#f59a98', '#ffe0a8'], cloud: '#ffd0b8', dot: ['#ff8f9a', '#6f6fe0'], sun: .62 },
  marketing: { page: '#ff6b82', flat: '#8f0f3a', go: '#241563', goi: PA, hi: '#ffe23d', sky: ['#280a34', '#6e0f44', '#c41c50', '#ff4a5e', '#ff9f70'], cloud: '#ff8a90', dot: ['#ff3a6a', '#a02ac0'] }
};
const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;

/* ---------- the pieces of the picture ---------- */
/* halftone: rough little chips on a slanted grid, packed in one spot and scattering into specks */
function chips(x, cx, cy, rad, color, p, r, alpha = 1) {
  x.fillStyle = color; x.strokeStyle = color; x.lineJoin = 'round'; x.lineWidth = p * .16; x.globalAlpha = alpha; const a = .52, c = Math.cos(a), s = Math.sin(a), n = Math.ceil(rad * 1.25 / p); x.beginPath();
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const jx = (r() - .5) * p * .22, jy = (r() - .5) * p * .22, u = i * p + jx, v = j * p + jy, X = cx + u * c - v * s, Y = cy + u * s + v * c, d = Math.hypot(u, v * 1.18) / rad, k = cl(1.02 - d) ** .8 * (.72 + r() * .5) - (d > .6 && r() < (d - .5) * 1.4 ? .5 : 0); if (k < .1) { if (d < 1.2 && r() > .93) { const q = p * .07; x.rect(X - q, Y - q, q * 2, q * 2); } continue; } const q = p * .37 * Math.min(1, k); for (let m = 0; m < 4; m++) { const b = a + m * Math.PI / 2 + (r() - .5) * .55, e = q * (.82 + r() * .42); x[m ? 'lineTo' : 'moveTo'](X + Math.cos(b) * e, Y + Math.sin(b) * e); } x.closePath(); }
  x.fill(); x.stroke(); x.globalAlpha = 1;
}
/* one dry brush stroke: a bundle of bristles that start and stop raggedly */
function brush(x, x0, y0, len, ang, thick, color, r, alpha = 1) {
  const n = Math.max(5, Math.round(thick / 2.6)), c = Math.cos(ang), s = Math.sin(ang), bend = (r() - .5) * len * .1; x.strokeStyle = color; x.lineCap = 'round'; x.globalAlpha = alpha;
  for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5, body = 1 - Math.abs(t) * 1.5, a = len * (.02 + (1 - body) * .24 * r() + r() * .05), b = len * (1 - (1 - body) * .42 * r() - r() * .16), v = t * thick, P = d => { const k = d / len, y = v * (1 - .35 * k) + bend * 4 * k * (1 - k); return [x0 + d * c - y * s, y0 + d * s + y * c]; }; x.lineWidth = thick / n * (1 + r() * .9); x.beginPath(); x.moveTo(...P(a)); x.quadraticCurveTo(...P((a + b) / 2), ...P(b)); x.stroke(); for (let q = b + 3 + r() * 14, m = 0; m < 3 && r() > .42; m++) { x.lineWidth = thick / n * (.5 + r() * .6); x.beginPath(); x.moveTo(...P(q)); x.lineTo(...P(q += 3 + r() * len * .05)); x.stroke(); q += 5 + r() * 12; } }
  x.globalAlpha = 1;
}
const mix = (a, b, k) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/* a row of buildings standing on the bottom edge */
function city(x, W, base, min, max, wide, color, rim, win, r, lit) {
  let X = -r() * wide; const lights = [], edges = []; x.fillStyle = color; while (X < W + 10) { const w = wide * (.6 + r() * .9), h = min + (max - min) * r() ** 1.5, y = base - h; x.fillRect(X, y, w, h + 400); if (r() > .45) x.fillRect(X + w * .2, y - w * .14, w * .34, w * .15); if (r() > .7) x.fillRect(X + w * (.3 + r() * .4), y - w * (.5 + r() * .5), Math.max(1.5, w * .03), w); edges.push([X, y, h]); if (lit) { const g = Math.max(6, wide * .13), cols = Math.floor((w - g) / g), d = lit * (.3 + r()); for (let i = 0; i < cols; i++) for (let j = 0; j < (h - g) / (g * 1.25); j++) if (r() < d) lights.push([X + g * .7 + i * g, y + g + j * g * 1.25, g * .46, g * .6, r()]); } X += w + (r() > .75 ? wide * .3 * r() : 0); }
  if (rim) { x.fillStyle = rim; for (const [a, y, h] of edges) if (r() > .35) { x.globalAlpha = .8; x.fillRect(a, y, 2.2, h * (.3 + r() * .5)); x.fillRect(a, y, wide * .3 * r(), 2.2); } } for (const [a, b, w, h, k] of lights) { x.fillStyle = k > .82 ? '#fff3cf' : win; x.globalAlpha = .35 + k * .6; x.fillRect(a, b, w, h); } x.globalAlpha = 1;
}
/* ---------- one page ---------- */
function paint(k, W, H, dark) {
  const cv = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (W * H))), x = cv.getContext('2d'), t = HUE[k], S = t.sky, r = rnd(k.length * 7919 + k.charCodeAt(0) * 131 + 5), wide = W > 700, m = Math.min(W, H), foot = innerWidth >= 900 ? 0 : 62; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.scale(d, d);
  const hz = H * .83, g = x.createLinearGradient(0, 0, 0, hz); [0, .34, .62, .86, 1].forEach((p, i) => g.addColorStop(p, S[i])); x.fillStyle = g; x.fillRect(0, 0, W, H);
  /* the whole sky leans a little brighter on one side, like the light coming round a building */
  const lean = x.createRadialGradient(W * .9, H * .2, 0, W * .9, H * .2, m * 1.1); lean.addColorStop(0, S[1] + 'aa'); lean.addColorStop(1, S[1] + '00'); x.fillStyle = lean; x.fillRect(0, 0, W, H);
  if (t.stars) for (let i = 0; i < (wide ? 130 : 60); i++) { const a = r() * W, b = r() ** 1.4 * H * .6, q = .6 + r() * 1.5; x.globalAlpha = .35 + r() * .6; x.fillStyle = i % 5 ? '#ffffff' : t.hi; if (i % 9) { x.fillRect(a, b, q, q); continue; } const e = 3 + r() * 5; x.beginPath(); x.moveTo(a, b - e); x.quadraticCurveTo(a, b, a + e, b); x.quadraticCurveTo(a, b, a, b + e); x.quadraticCurveTo(a, b, a - e, b); x.quadraticCurveTo(a, b, a, b - e); x.fill(); } x.globalAlpha = 1;
  if (t.sun != null) { const a = W * t.sun, b = hz - m * .05, q = m * .055, G = x.createRadialGradient(a, b, q * .4, a, b, m * .5); G.addColorStop(0, S[4] + 'ee'); G.addColorStop(.3, S[4] + '66'); G.addColorStop(1, S[4] + '00'); x.fillStyle = G; x.fillRect(0, 0, W, H); x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(a, b, q, 0, TAU); x.fill(); }
  if (t.moon) { const a = W * (wide ? .5 : .16), b = H * (wide ? .2 : .36), q = m * .05, G = x.createRadialGradient(a, b, q, a, b, q * 5); G.addColorStop(0, t.hi + '55'); G.addColorStop(1, t.hi + '00'); x.fillStyle = G; x.fillRect(0, 0, W, H); x.fillStyle = t.hi; x.beginPath(); x.arc(a, b, q, .6, TAU - 1.9); x.quadraticCurveTo(a - q * .2, b - q * .1, a + Math.cos(.6) * q, b + Math.sin(.6) * q); x.fill(); }
  /* brushed clouds, all blowing the same way */
  const side = r() > .5 ? 1 : -1, N = wide ? 15 : 9; for (let i = 0; i < N; i++) { const y = H * (.2 + .56 * (i + r()) / N), low = y / H, L = (wide ? W * .3 : W * .62) * (.45 + r()), at = r() > .5 ? -L * .3 + r() * W * .3 : W * (.55 + r() * .4); brush(x, at, y, L, side * (.1 + .3 * (1 - low) + r() * .08), (5 + r() * 15) * (wide ? 1.35 : 1), mix(S[2], t.cloud, cl(low * 1.5 - .15)), r, .16 + low * .42); }
  /* the city, hazy behind and dark in front */
  const base = H - foot, u = wide ? Math.min(1.5, W / 1100) : .82; city(x, W, base, H * .05, H * .2, 46 * u, mix(S[3], S[0], .46), '', S[4], r, .16); const haze = x.createLinearGradient(0, base - H * .16, 0, base); haze.addColorStop(0, S[3] + '00'); haze.addColorStop(1, S[3] + '88'); x.fillStyle = haze; x.fillRect(0, base - H * .16, W, H); city(x, W, base, H * .015, H * .12, 74 * u, mix(S[0], '#05030f', .5), t.dot[0], t.hi, r, .4);
  /* halftone, tucked into the corners */
  const p = wide ? 11 : 9; chips(x, W * .06, H * .04, m * (wide ? .42 : .5), t.dot[0], p, r, .34); chips(x, W * 1.0, H * .42, m * (wide ? .3 : .42), t.dot[1], p * 1.1, r, .36); chips(x, 0, H * .97, m * (wide ? .32 : .4), t.dot[0], p * 1.1, r, .34); if (wide) chips(x, W * .62, 0, m * .26, t.dot[1], p, r, .26);
  /* a flick of paint */
  x.fillStyle = t.dot[0]; for (let i = 0; i < (wide ? 90 : 46); i++) { const a = r() * TAU, q = (r() ** 2) * m * .5; x.globalAlpha = .18 + r() * .32; x.beginPath(); x.arc(W * .1 + Math.cos(a) * q, H * .1 + Math.sin(a) * q * .8, .5 + r() ** 3 * 2.4, 0, TAU); x.fill(); } x.globalAlpha = 1;
  if (dark) { x.fillStyle = '#07031a66'; x.fillRect(0, 0, W, H); }
  if (phone()) { const h = 190, G = x.createLinearGradient(0, 0, 0, h); [1, .86, .62, .36, .14, 0].forEach((k, i) => G.addColorStop(i / 5, BAR + Math.round(k * 255).toString(16).padStart(2, '0'))); x.fillStyle = G; x.fillRect(0, 0, W, h); } return cv;
}
const kept = new Map(); let showing = null;
/* a phone's address bar and keyboard change the height all the time; only repaint when the page really changes shape */
let seen = [0, 0]; const box = () => { const W = document.documentElement.clientWidth - (innerWidth >= 900 ? 212 : 0), H = Math.max(innerHeight, 480); return seen = [W, W === seen[0] && innerWidth < 900 ? Math.max(H, seen[1]) : H]; };
export function ready(k, dark) { if (!HUE[k]) k = 'home'; const [W, H] = box(), key = [k, W, H, !!dark].join(); let c = kept.get(key); if (!c) { c = paint(k, W, H, dark); if (kept.size > 3) kept.delete(kept.keys().next().value); } else kept.delete(key); kept.set(key, c); return c; }
/* a brush line for under a title */
const SW = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M2 15Q60 9 118 6T198 1Q199 4 190 5L166 8L183 8Q150 11 118 12T40 18L58 15Q28 17 6 19Q0 18 2 15Z"/><path d="M20 12Q70 6 122 4L96 7Q56 9 20 12Z" opacity=".7"/></svg>')}")`;
/* dress the page for home or for a room */
export function dress(k, dark, fade) {
  const home = !HUE[k] || k === 'home', t = HUE[home ? 'home' : k], s = document.documentElement.style, host = document.getElementById('sky'), c = ready(k, dark);
  for (const [a, b] of Object.entries({ '--pg': t.page, '--dk': mix(t.sky[1], '#0c0424', .35), '--top0': phone() ? BAR : t.sky[0], '--flat': t.flat, '--go': t.go, '--goi': t.goi || INK, '--hi': t.hi, '--ul': t.goi ? t.hi : t.go, '--sw': SW })) s.setProperty(a, b);
  document.documentElement.classList.toggle('at-home', home); document.querySelectorAll('meta[name=theme-color]').forEach(m => m.content = phone() ? BAR : t.sky[0]);
  if (host && showing !== c) { const old = showing; showing = c; host.append(c); if (old && fade) c.animate([{ opacity: 0 }, { opacity: 1 }], 420).finished.then(() => old !== showing && old.remove(), () => { }); else for (const e of [...host.children]) if (e !== c) e.remove(); }
}
