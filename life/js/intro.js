/* The opening: C and M swoosh in, loop around each other and land as the logo.
   Plays when the app is opened fresh. Tap to skip. Turn it off in Settings. */
(() => {
'use strict';
const INK = '#160a2c', YE = '#ffe23d', PK = '#ff3d8b', VI = '#5b1fd0', CY = '#9eeafa', DK = '#7d1450';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
/* ---------- the logo, in the same 512 square it was drawn in ---------- */
const CP = new Path2D('M447.6 103.2A160 160 0 1 0 447.6 308.8L383.2 254.9A76 76 0 1 1 383.2 157.1Z'), MP = new Path2D('M82 430V150H168L254 260L340 150H426V430H338V296L254 400L170 296V430Z');
const CC = [325, 206], MC = [197, 330], MS = .85;
const WIN = []; for (const x of [102, 132, 358, 388]) for (let i = 0; i < 5; i++) { const y = 178 + i * 45, k = x + ',' + y; WIN.push([x, y, '102,178 102,268 132,313 358,223 388,178 358,313 388,358'.includes(k) ? YE : '132,223 102,358 388,268'.includes(k) ? CY : null]); }
const ORDER = [7, 0, 13, 4, 16, 10, 2, 15, 8, 19, 5, 11]; /* which window turns on when */
/* ---------- timing, in seconds ---------- */
const T = { land: 1.34, c: 1.5, tile: 1.62, tileEnd: 2.05, title: 1.8, settle: 2.35, out: 2.95, end: 3.45 };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pr = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const io = k => k * k * (3 - 2 * k), out3 = k => 1 - (1 - k) ** 3, back = k => { const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
/* a smooth curve through points */
const curve = (P, u) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i, p = j => P[cl(j, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), f = q => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3); return [f(0), f(1), f(2)]; };

let host = null;
function play(replay) {
  if (host) return; host = document.createElement('div'); host.id = 'intro'; host.setAttribute('aria-hidden', 'true'); const cv = document.createElement('canvas'), x = cv.getContext('2d'); host.append(cv); document.body.append(host);
  let W, H, d, u, ox, oy, bg, tile, page, fs, dark, hw, hh; const L = 'MAIN', R = 'CHARACTER';
  function size() {
    d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; const S = Math.min(W * .64, H * .38, 330); u = S / 512; ox = W / 2 - S / 2; oy = H * .43 - S / 2; hw = W / 2 / u; hh = H / 2 / u; dark = document.documentElement.hasAttribute('data-dark') || (get('mc-look') !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches);
    const mk = f => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.scale(d, d); f(g); return c; };
    /* violet warming to magenta, with the logo's dots climbing up from the bottom: each row smaller and fainter until they melt into the violet */
    const climb = (top, full, glow, peak) => mk(g => {
      const G = g.createLinearGradient(0, 0, 0, H); glow.forEach(([p, c]) => G.addColorStop(p, c)); g.fillStyle = G; g.fillRect(0, 0, W, H); g.translate(ox, oy); g.scale(u, u); g.rotate(24 * Math.PI / 180); g.fillStyle = PK;
      const far = Math.hypot(W, H) / u, N = 24, band = [...Array(N + 1)].map(() => new Path2D()), n = Math.ceil(far / 22);
      for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const X = i * 22 + 11, Y = j * 22 + 11, sy = X * .4067 + Y * .9135, sx = X * .9135 - Y * .4067; if (sy < top || sy > (H - oy) / u + 10 || sx < -ox / u - 10 || sx > (W - ox) / u + 10) continue; const k = cl((sy - top) / (full - top)), r = 7.2 * k ** .85, q = Math.round(k * N); if (r < .5) continue; band[q].moveTo(X + r, Y); band[q].arc(X, Y, r, 0, 7); }
      band.forEach((p, q) => { const k = q / N; g.globalAlpha = peak * k * k * (3 - 2 * k); g.fill(p); });
    });
    bg = climb((H * .1 - oy) / u, Math.max(430, (H * .82 - oy) / u), [[0, '#4d19bd'], [.3, VI], [.56, '#7423ca'], [.8, '#a22bbd'], [1, '#cf329f']], .82); tile = climb(90, 470, [[0, VI], [1, VI]], 1); /* the tile's own fade, so the logo keeps its dots */
    page = mk(g => { /* the app's own sunset, with the halftone scattering up from the corner */
      const G = g.createLinearGradient(0, 0, 0, H); (dark ? ['#120e3c', '#331560', '#74265e', '#9a4a4a', '#b8684a'] : ['#2a1d84', '#8a2ba0', '#f0509a', '#ff8a72', '#ffc07a']).forEach((c, i) => G.addColorStop([0, .2, .46, .78, 1][i], c)); g.fillStyle = G; g.fillRect(0, 0, W, H); let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647, m = Math.min(W, H) * .62, p = 10; g.globalAlpha = .4;
      for (const [cx, cy, c] of [[W * .04, H * .03, '#c936c0'], [W, H * .5, '#7a3be0'], [0, H, '#ff3d8b']]) { g.fillStyle = c; g.beginPath(); for (let i = -m; i < m; i += p) for (let j = -m; j < m; j += p) { const k = 1 - Math.hypot(i, j) / m, z = p * .36 * Math.max(0, k) * (.7 + R() * .5); if (z < .5) continue; const X = cx + i * .87 - j * .5 + R() * 2, Y = cy + i * .5 + j * .87 + R() * 2; for (let n = 0; n < 4; n++) { const t = .52 + n * Math.PI / 2 + (R() - .5) * .5; g[n ? 'lineTo' : 'moveTo'](X + Math.cos(t) * z * 1.2, Y + Math.sin(t) * z * 1.2); } g.closePath(); } g.fill(); } });
    x.font = '400 100px Marker,Dela,Impact,sans-serif'; fs = [100 * S / x.measureText(L).width, 100 * S / x.measureText(R).width];
  }
  size(); Promise.all(['Marker', 'Dela'].map(f => document.fonts?.load('400 100px ' + f))).then(size, () => {});
  /* flight plans: x and y as fractions of the screen from its middle, then size */
  const at = (p, c) => [256 + p[0] * hw, 256 + (p[1] * hh), p[2]], C = () => [[-1.7, .75, .7], [-.7, .15, 1.1], [.15, -.62, 1.35], [.8, -.25, 1.7], [.45, .5, 1.5], [-.5, .42, 1.05], [-.55, -.3, .8]].map(p => at(p)).concat([[...CC, 1]]), M = () => [[1.7, -.8, .7], [.75, .1, 1.2], [.05, .66, 1.6], [-.8, .2, 1.45], [-.5, -.52, 1.05], [.25, -.7, .9]].map(p => at(p)).concat([[MC[0], MC[1] - hh * .95, 1.15]]);
  const cAt = t => curve(C(), io(pr(t, .08, T.c) ** .92)), mAt = t => t < T.land - .16 ? curve(M(), io(pr(t, 0, T.land - .16) ** .92)) : (() => { const k = pr(t, T.land - .16, T.land) ** 2; return [MC[0], mix(MC[1] - hh * .95, MC[1], k), mix(1.15, 1, k)]; })();
  /* a ribbon that follows where the letter has just been */
  function ribbon(f, t, col, col2, w, fade) {
    if (fade <= 0) return; const N = 46, P = [], hd = f(t); let on = false; for (let i = 0; i <= N; i++) { const q = t - i / N * .32; if (q < 0) break; const p = f(q); /* starts behind the letter, never inside it */ if (!on && Math.hypot(p[0] - hd[0], p[1] - hd[1]) < 112 * hd[2]) continue; on = true; p.k = i; P.push(p); } if (P.length < 3) return; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [c, add, off] of [[INK, 15, 0], [col, 0, 0], [col2, 0, 1]]) { x.strokeStyle = c; x.fillStyle = c; for (let i = P.length - 1; i > 0; i--) { const k = (1 - P[i].k / N) ** 1.3 * fade, a = P[i], b = P[i - 1], s = (a[2] + b[2]) / 2, wd = off ? w * .16 * k * s : w * k * s + (k > .02 ? add : 0); if (wd < .6) continue; let ax = a[0], ay = a[1], bx = b[0], by = b[1]; if (off) { const n = Math.atan2(by - ay, bx - ax) + Math.PI / 2, o = w * .24 * k * s; ax += Math.cos(n) * o; bx += Math.cos(n) * o; ay += Math.sin(n) * o; by += Math.sin(n) * o; } x.lineWidth = wd; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); } }
  }
  function drawC(t) { const [cx, cy, s] = cAt(t), k = pr(t, .08, T.c), e = pr(t, T.c - .02, T.c + .45), rot = (1 - io(k)) * -Math.PI * 4 + Math.sin(e * Math.PI * 2.5) * (1 - e) * .16; x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.translate(-CC[0], -CC[1]); x.fillStyle = YE; x.fill(CP); x.strokeStyle = INK; x.lineWidth = 14; x.lineJoin = 'round'; x.stroke(CP); x.restore(); }
  function drawM(t) {
    const [mx, my, s] = mAt(t), p = mAt(Math.max(0, t - .02)), fly = t < T.land - .16, tilt = fly ? cl((mx - p[0]) / 90, -1, 1) * .55 : 0, q = pr(t, T.land, T.land + .42), sq = t >= T.land ? Math.sin(q * Math.PI * 2.6) * (1 - q) ** 1.6 * -.24 : t > T.land - .16 ? .16 : 0;
    x.save(); x.translate(mx, my + 140 * MS * s); x.rotate(tilt); x.scale(s * MS * (1 - sq * .7), s * MS * (1 + sq)); x.translate(-254, -430); x.lineJoin = 'round';
    x.fillStyle = x.strokeStyle = INK; x.lineWidth = 18; for (const o of [16, 8]) { x.save(); x.translate(o, o); x.fill(MP); x.stroke(MP); x.restore(); } x.fillStyle = PK; x.fill(MP); x.lineWidth = 16; x.stroke(MP);
    WIN.forEach(([a, b, c], i) => { const n = ORDER.indexOf(i), on = c && t > T.land + .12 + (n < 0 ? 3 : n) * .045, pop = c ? pr(t, T.land + .12 + (n < 0 ? 3 : n) * .045, T.land + .3 + (n < 0 ? 3 : n) * .045) : 0, g = on ? Math.sin(pop * Math.PI) * 7 : 0; x.fillStyle = on ? c : DK; x.fillRect(a - g, b - g, 20 + g * 2, 28 + g * 2); }); x.restore();
  }
  const star = (cx, cy, r, n, k, rot, sy = 1) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * Math.PI * 2 + rot, q = i % 2 ? r * k : r * (1 + (i * 37 % 11) / 34); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * sy); } x.closePath(); };
  function frame(t) {
    x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); const kt = pr(t, T.tile, T.tileEnd), e = kt ? back(kt) : 0, hit = pr(t, T.land, T.land + .34), sh = t >= T.land && hit < 1 ? (1 - hit) ** 2 * 13 : 0, dx = Math.sin(t * 95) * sh, dy = Math.cos(t * 80) * sh;
    if (kt > 0) x.drawImage(page, 0, 0, W, H);
    x.save(); if (kt > 0) { const S = 512 * u, k = Math.min(1.04, e), X = mix(0, ox, k), Y = mix(0, oy, k), w = mix(W, S, k), h = mix(H, S, k), r = Math.max(0, mix(0, 112 * u, cl(k))); x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); x.clip(); }
    x.drawImage(bg, 0, 0, W, H); if (kt > 0) { x.globalAlpha = cl(kt * 1.7); x.drawImage(tile, 0, 0, W, H); x.globalAlpha = 1; } x.translate(ox + dx, oy + dy); x.scale(u, u);
    /* speed lines while they fly */
    const sp = 1 - pr(t, T.land - .2, T.land); if (sp > 0) { x.save(); x.translate(256, 256); x.globalAlpha = .5 * sp; x.fillStyle = '#8a4bff'; const st = Math.floor(t * 14); for (let i = 0; i < 26; i++) { const a = (i * 137.5 + st * 41) * Math.PI / 180, r0 = 330 + (i * 71 + st * 53) % 260, len = 900; x.rotate(a); x.beginPath(); x.moveTo(r0, 0); x.lineTo(r0 + len, -11); x.lineTo(r0 + len, 11); x.fill(); x.rotate(-a); } x.restore(); }
    /* the hit */
    if (hit > 0 && hit < 1) { const g = out3(hit), by = MC[1] + 60; x.save(); x.globalAlpha = 1 - pr(hit, .72, 1); x.lineJoin = 'round'; star(MC[0] + 40, by - 60, 130 + 300 * g, 15, .66, .15); x.fillStyle = INK; x.fill(); star(MC[0] + 40, by - 60, 112 + 292 * g, 15, .66, .15); x.fillStyle = '#fffdf4'; x.fill(); star(MC[0] + 40, by - 60, 70 + 235 * g, 15, .6, .3); x.fillStyle = CY; x.fill(); x.restore(); }
    ribbon(cAt, t, '#ffb81f', '#fff6bf', 118, 1 - pr(t, T.c - .18, T.c + .1)); if (t < T.land + .1) ribbon(mAt, t, '#d6206e', '#ffb3d3', 150, 1 - pr(t, T.land - .05, T.land + .1));
    /* whoever is closer to you is drawn on top, until the M lands in front */
    if (t < T.land - .3 && cAt(t)[2] > mAt(t)[2]) { drawM(t); drawC(t); } else { drawC(t); drawM(t); }
    if (hit > 0 && hit < 1) { x.fillStyle = '#fffdf4'; x.strokeStyle = INK; x.lineWidth = 7; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, r = 150 + 230 * out3(hit), s = (1 - hit) * (15 + i * 7 % 12); if (s < 1) continue; x.beginPath(); x.arc(MC[0] + Math.cos(a) * r, 462 + Math.sin(a) * r * .32, s, 0, 7); x.fill(); x.stroke(); } }
    x.restore();
    /* the name, painted on in brush letters with a stroke under it */
    if (t > T.title) {
      const S = 512 * u, y1 = S * .07 + fs[0] * .74, y2 = y1 + fs[1] * .98, G = []; x.save(); x.translate(W / 2, oy + S); x.rotate(-.06); x.lineJoin = 'round'; x.textBaseline = 'alphabetic';
      [[L, fs[0], y1, 0], [R, fs[1], y2, 4]].forEach(([s, f, y, o]) => { x.font = `400 ${f}px Marker,Dela,Impact,sans-serif`; let X = -x.measureText(s).width / 2; [...s].forEach((c, i) => { const k = pr(t, T.title + (i + o) * .03, T.title + (i + o) * .03 + .26), w = x.measureText(s.slice(0, i + 1)).width - x.measureText(s.slice(0, i)).width; if (k > 0) G.push([c, f, X, y, w, back(k)]); X += w; }); });
      const put = way => G.forEach(([c, f, X, y, w, b]) => { x.save(); x.font = `400 ${f}px Marker,Dela,Impact,sans-serif`; x.translate(X + w / 2, y + (1 - b) * f * .9); x.rotate((1 - b) * .5); x.scale(cl(b, .01, 1.3), cl(b, .01, 1.3)); way(c, -w / 2, f); x.restore(); });
      const z = io(pr(t, T.title + .3, T.title + .55)); if (z > 0) { const q = S * 1.12 * z, h = S * .034, x0 = -S * .56, y0 = y2 + fs[1] * .24; x.fillStyle = VI; x.beginPath(); x.moveTo(x0, y0 + h * .7); x.quadraticCurveTo(x0 + q * .5, y0 - h * .2, x0 + q, y0 - h * .1); x.lineTo(x0 + q * .93, y0 + h * .35); x.quadraticCurveTo(x0 + q * .5, y0 + h * .75, x0 + q * .06, y0 + h * 1.35); x.closePath(); x.fill(); }
      put((c, X, f) => { x.strokeStyle = INK; x.lineWidth = Math.max(6, S * .045); x.strokeText(c, X, 0); }); put((c, X) => { x.fillStyle = '#fffdf4'; x.fillText(c, X, 0); }); x.restore();
    }
  }
  /* opens onto the app through a comic burst */
  function leave(k) { frame(T.settle + .5); const r = Math.hypot(W, H) * .72 * k ** 1.7, cx = W / 2, cy = oy + 256 * u; x.setTransform(d, 0, 0, d, 0, 0); if (r > 2) { x.lineJoin = 'round'; star(cx, cy, r + 26, 16, .74, k * .5); x.fillStyle = INK; x.fill(); star(cx, cy, r + 14, 16, .74, k * .5); x.fillStyle = YE; x.fill(); star(cx, cy, r, 16, .74, k * .5); x.globalCompositeOperation = 'destination-out'; x.fill(); x.globalCompositeOperation = 'source-over'; } }
  let t0 = 0, go = 0, ready = !!replay, dead = false, tell; const settled = new Promise(r => tell = r);
  const end = () => { if (dead) return; dead = true; host?.remove(); host = null; tell(); removeEventListener('resize', size); clearTimeout(stop); }, stop = setTimeout(end, 8000);
  addEventListener('resize', size); host.addEventListener('pointerdown', e => { e.preventDefault(); tell(); if (!go) go = performance.now(); ready = true; });
  const tick = n => { if (dead) return; t0 ||= n; const t = (n - t0) / 1000; try { if (t > T.settle) tell(); if (!go && t >= T.out && (ready || t > T.out + 2)) go = n; if (go) { host.style.background = 'none'; host.style.pointerEvents = 'none'; const k = (n - go) / 1000 / (T.end - T.out); if (k >= 1) return end(); leave(cl(k)); } else frame(t); } catch (e) { console.warn('intro', e); return end(); } requestAnimationFrame(tick); };
  api.settled = settled; api.done = () => ready = true; api.frame = t => { dead = true; clearTimeout(stop); host.style.background = 'none'; t >= T.out ? leave(cl((t - T.out) / (T.end - T.out))) : frame(t); }; requestAnimationFrame(tick);
}
const api = window.mcIntro = { settled: Promise.resolve(), done() {}, play: () => play(true), T };
/* fresh opens only: not a refresh, not a tap on a reminder, not in calm mode */
let seen = null; try { seen = sessionStorage.getItem('mc-in'); sessionStorage.setItem('mc-in', '1'); } catch { }
const h = location.hash.slice(1); if (!seen && (!h || h === 'home') && get('mc-intro') !== 'off' && get('mc-calm') !== '1' && !matchMedia('(prefers-reduced-motion:reduce)').matches) try { play(); } catch (e) { console.warn('intro', e); host?.remove(); host = null; }
})();
