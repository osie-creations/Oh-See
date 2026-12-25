/* The building: a 3D cutaway where every part of your life is a room.
   Real 3D geometry, then "printed": ink outlines, halftone dots, colours slightly off-register,
   and drawn twelve times a second so it moves like animation on twos. */
import * as T from '../vendor/three.module.min.js';
export const W = 4, H = 2.7, D = 2.3;
const hex = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const INK = '#160a2c';

/* ---------- one big mesh, built from simple parts ---------- */
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.d = []; this.id = 1; this.o = [0, 0, 0]; this.room = 0; }
  put(g, m, col) {
    const a = g.index ? g.toNonIndexed() : g; a.applyMatrix4(m); const P = a.attributes.position.array, N = a.attributes.normal.array, c = Array.isArray(col) ? col : hex(col); if (!this.same) this.id = (this.id * 73 + 41) % 251 + 2;
    for (let i = 0; i < P.length; i += 3) { this.p.push(P[i] + this.o[0], P[i + 1] + this.o[1], P[i + 2] + this.o[2]); this.flat ? this.n.push(...this.flat) : this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(...c); this.d.push(this.id / 255, this.room); }
    a.dispose(); return this;
  }
  m(x, y, z, rx = 0, ry = 0, rz = 0) { return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)); }
  /* box sits on y, centred on x and z */
  box(x, y, z, w, h, d, c, r = {}) { return this.put(new T.BoxGeometry(w, h, d), this.m(x, y + h / 2, z, r.x, r.y, r.z), c); }
  cyl(x, y, z, r, h, c, r2 = r, s = 18, rot = {}) { return this.put(new T.CylinderGeometry(r2, r, h, s), this.m(x, y + h / 2, z, rot.x, rot.y, rot.z), c); }
  ball(x, y, z, r, c, sy = 1, sx = 1) { const g = new T.SphereGeometry(r, 18, 12); g.scale(sx, sy, 1); return this.put(g, this.m(x, y, z), c); }
  disc(x, y, z, r, c, h = .05) { return this.put(new T.CylinderGeometry(r, r, h, 26), this.m(x, y, z, Math.PI / 2), c); }
  torus(x, y, z, r, t, c, rot = {}) { return this.put(new T.TorusGeometry(r, t, 8, 26), this.m(x, y, z, rot.x, rot.y, rot.z), c); }
  mesh(mat) { const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('col', f(this.c, 3)); g.setAttribute('dat', f(this.d, 2)); const m = new T.Mesh(g, mat); m.frustumCulled = false; return m; }
}

/* ---------- the rooms: wall, side, floor, then what's in them ---------- */
const PK = '#ff3d8b', YE = '#ffe23d', CY = '#19c7ea', VI = '#6a34e0', MI = '#2bd48f', CO = '#ff7a4a', PA = '#fffdf4', WO = '#c9713a', DK = '#3a1f7a', RD = '#f0324b';
const plant = (g, x, z, s = 1) => { g.cyl(x, 0, z, .13 * s, .26 * s, CO, .18 * s); for (let i = 0; i < 6; i++) { const a = i * 1.05; g.box(x + Math.cos(a) * .12 * s, .24 * s, z + Math.sin(a) * .12 * s, .09 * s, .55 * s, .03, i % 2 ? MI : '#17a86c', { z: -Math.cos(a) * .55, x: Math.sin(a) * .55 }); } };
const table = (g, x, z, w, d, h, c) => { g.box(x, h, z, w, .09, d, c); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(x + a * (w / 2 - .08), 0, z + b * (d / 2 - .08), .08, h, .08, c); };
const frame = (g, x, y, w, h, c, f = PA) => { g.box(x, y, -D + .04, w, h, .07, f); g.box(x, y + .06, -D + .07, w - .12, h - .12, .06, c); };
const gift = (g, x, y, z, s, c, r) => { g.box(x, y, z, s, s * .8, s, c); g.box(x, y, z, s * .2, s * .82, s * 1.03, r); g.box(x, y, z, s * 1.03, s * .82, s * .2, r); g.ball(x - s * .14, y + s * .9, z, s * .15, r, .7); g.ball(x + s * .14, y + s * .9, z, s * .15, r, .7); };
export const ROOMS = {
  todo: ['#ff8a4a', '#d9563a', '#ffd9a8', g => { /* entry hall: list on the wall, mirror, shoes by the door */
    g.box(-.95, .75, -D + .05, 1.25, 1.6, .08, PA); g.box(-.95, 2.2, -D + .1, .5, .16, .1, VI); for (let i = 0; i < 4; i++) { g.box(-1.35, 1.88 - i * .3, -D + .1, .17, .17, .06, i < 2 ? PK : '#ffffff'); g.box(-.78, 1.92 - i * .3, -D + .1, .72 - (i % 2) * .16, .08, .05, DK); }
    g.disc(.75, 1.55, -D + .08, .5, YE, .1); g.disc(.75, 1.55, -D + .13, .4, '#bff3ff', .06); g.box(.75, .72, -1.85, 1.3, .1, .6, WO); g.box(.25, 0, -1.85, .08, .75, .5, WO); g.box(1.25, 0, -1.85, .08, .75, .5, WO); g.cyl(.45, .82, -1.8, .07, .3, PK); g.cyl(.62, .82, -1.75, .05, .2, CY); g.ball(1.05, .92, -1.8, .11, RD); g.box(1.7, 1.5, -D + .1, .4, .08, .1, WO); g.box(1.7, .95, -D + .22, .4, .5, .16, MI); g.torus(1.7, 1.45, -D + .22, .14, .03, INK); g.box(-1.45, 0, -.7, .16, .13, .4, PK); g.box(-1.2, 0, -.62, .16, .13, .4, PK); }],
  kitchen: ['#2fc9b8', '#168f8c', '#fff1b8', g => {
    g.box(-1.5, 0, -1.85, .85, 1.95, .8, CY); g.box(-1.5, 1.2, -1.44, .87, .04, .04, INK); g.box(-1.18, 1.32, -1.4, .06, .35, .06, PA); g.box(-1.18, .6, -1.4, .06, .4, .06, PA); g.box(.35, 0, -1.9, 2.6, .85, .7, PA); g.box(.35, .85, -1.9, 2.7, .1, .78, WO); for (const x of [-.55, .05, .65, 1.25]) g.box(x, .15, -1.52, .5, .55, .05, '#ffd0de');
    g.box(.05, .95, -1.95, .7, .05, .5, INK); g.cyl(.05, 1, -1.9, .2, .22, RD); g.cyl(.05, 1.22, -1.9, .21, .04, YE); for (const [x, c] of [[-.5, YE], [0, PK], [.5, VI], [1, CO]]) { g.box(x, 1.98, -D + .12, .03, .16, .03, INK); g.disc(x, 1.85, -D + .13, .15, c, .07); } g.box(.25, 2.12, -D + .12, 1.8, .06, .08, INK);
    g.cyl(1.2, .95, -1.8, .2, .1, CY, .27); g.ball(1.12, 1.1, -1.8, .1, RD); g.ball(1.29, 1.1, -1.78, .1, YE); g.ball(1.2, 1.17, -1.85, .1, MI); table(g, .5, -.75, 1.1, .6, .6, YE); g.cyl(.3, .69, -.75, .17, .08, PK, .22); g.cyl(.8, .69, -.7, .07, .18, CY); }],
  cycle: ['#5a35c8', '#3a1f96', '#ffb3d3', g => { /* bedroom: moon phases over the bed */
    for (let i = 0; i < 5; i++) { const x = -1.3 + i * .65, y = 2.05 + Math.sin(i / 4 * Math.PI) * .2; g.disc(x, y, -D + .06, .2, YE, .06); if (i !== 2) g.disc(x + (i < 2 ? .1 - i * .02 + i * .06 : -.1 + (4 - i) * -.06 + .02), y, -D + .1, .185, '#5a35c8', .06); }
    g.box(-.35, .15, -1.35, 2.3, .35, 1.4, WO); g.box(-.35, .45, -1.35, 2.2, .25, 1.35, PA); g.box(.05, .52, -1.3, 1.5, .24, 1.42, PK); g.box(-1.1, .68, -1.4, .5, .16, .9, '#fff'); g.box(-1.55, 0, -1.35, .12, 1.15, 1.5, WO); g.ball(.9, .86, -1.35, .14, RD, 1, 1); table(g, 1.45, -1.75, .55, .5, .6, MI); g.cyl(1.45, .69, -1.75, .05, .3, INK); g.cyl(1.45, .95, -1.75, .22, .28, YE, .12); plant(g, 1.55, -.6, .9); }],
  people: ['#ff6fae', '#d43a86', '#ffe9c2', g => { /* couch, phone, speech bubbles */
    g.box(-.55, .18, -1.6, 2, .32, .8, VI); g.box(-.55, .4, -1.95, 2, .65, .22, VI); g.box(-1.6, .1, -1.6, .22, .68, .85, '#7f4bf0'); g.box(.5, .1, -1.6, .22, .68, .85, '#7f4bf0'); g.box(-1.1, .5, -1.65, .4, .36, .14, YE, { z: .3 }); g.box(.05, .5, -1.65, .4, .36, .14, CY, { z: -.25 });
    g.box(-1, 1.5, -D + .08, .95, .55, .1, PA); g.box(-1.25, 1.36, -D + .08, .18, .2, .1, PA, { z: .5 }); g.box(.2, 1.72, -D + .08, .85, .5, .1, YE); g.box(.45, 1.58, -D + .08, .18, .2, .1, YE, { z: -.5 }); for (let i = 0; i < 3; i++) { g.ball(-1.24 + i * .24, 1.78, -D + .16, .065, INK); g.ball(-.02 + i * .22, 1.97, -D + .16, .06, INK); }
    g.box(1.45, 0, -1.7, .75, 2.15, .75, RD); g.box(1.45, .3, -1.31, .52, 1.45, .04, '#bff3ff'); g.box(1.45, .95, -1.28, .56, .06, .04, RD); g.box(1.45, 1.88, -1.31, .6, .16, .05, PA); table(g, -.4, -.65, .95, .45, .38, WO); g.cyl(-.55, .47, -.65, .08, .14, PA); g.cyl(-.2, .47, -.65, .08, .14, PK); }],
  birthdays: ['#ffc52e', '#e58a1f', '#ff9dc4', g => {
    table(g, 0, -1.3, 1.9, .8, .65, PA); g.box(0, .6, -1.3, 1.95, .12, .85, PK); g.cyl(0, .74, -1.3, .42, .3, '#ffb3d3'); g.cyl(0, 1.04, -1.3, .3, .24, PA); g.cyl(0, 1.02, -1.3, .32, .06, PK); for (const x of [-.2, 0, .2]) { g.cyl(x, 1.28, -1.25, .04, .2, CY); g.same = true; g.box(x, 1.48, -1.25, .11, .14, .08, '#fff27a'); g.same = false; }
    for (let i = 0; i < 9; i++) { const x = -1.75 + i * .44, y = 2.35 - Math.sin(i / 8 * Math.PI) * .28; g.put(new T.ConeGeometry(.17, .3, 4), g.m(x, y, -D + .14, Math.PI, .78), [PK, CY, PA, VI, MI][i % 5]); } gift(g, -1.35, 0, -1, .55, CY, PK); gift(g, 1.4, 0, -1.15, .62, VI, YE); gift(g, 1.1, 0, -.5, .36, RD, PA); gift(g, -.95, 0, -.45, .32, MI, INK); }],
  money: ['#21b978', '#0f7f5a', '#ffe9a0', g => {
    g.box(-1.15, 0, -1.7, 1.15, 1.15, .95, DK); g.box(-1.15, .1, -1.2, .95, .95, .08, '#7f5bf0'); g.torus(-1.15, .58, -1.12, .2, .045, YE); g.box(-1.15, .55, -1.1, .4, .05, .05, YE); g.box(-1.15, .38, -1.1, .05, .4, .05, YE); for (let i = 0; i < 4; i++) g.box(.1 + i * .44, .85, -D + .1, .3, .35 + i * .28, .1, [PK, CY, YE, PA][i]); g.box(.75, .8, -D + .1, 1.9, .06, .1, INK);
    for (const [x, z, n] of [[.2, -1, 4], [.55, -.8, 7], [.95, -1.05, 3]]) for (let i = 0; i < n; i++) g.cyl(x, i * .085, z, .17, .08, i % 2 ? '#ffb81f' : YE); g.ball(1.5, .42, -1.1, .33, PK, .85, 1.15); g.ball(1.14, .5, -1, .15, '#ff8ab8'); for (const x of [1.3, 1.7]) g.box(x, 0, -1.05, .1, .2, .3, PK); g.box(1.5, .7, -1.1, .2, .03, .05, INK); }],
  travel: ['#1fb4e8', '#1277bd', '#ffe0a3', g => {
    g.box(-.7, 1, -D + .05, 1.9, 1.2, .08, PA); for (const [x, y, w, h, c] of [[-1.3, 1.6, .5, .35, MI], [-1.15, 1.2, .25, .4, MI], [-.5, 1.65, .55, .3, CO], [-.45, 1.25, .3, .4, YE], [0, 1.2, .25, .2, PK]]) g.box(x, y, -D + .1, w, h, .05, c); g.ball(-1.3, 1.85, -D + .18, .06, RD); g.ball(-.4, 1.7, -D + .18, .06, RD);
    g.box(.95, 0, -1.2, .95, .75, .4, CO); g.box(.95, .75, -1.2, .3, .14, .08, INK); g.box(.62, 0, -.98, .06, .75, .04, YE); g.box(1.28, 0, -.98, .06, .75, .04, YE); g.box(1.1, .3, -.98, .22, .22, .05, PK, { z: .3 }); g.box(.85, .9, -1.25, .7, .4, .35, VI); table(g, -1.15, -1.1, .8, .6, .55, WO); g.cyl(-1.15, .64, -1.1, .13, .06, INK); g.ball(-1.15, .97, -1.1, .27, CY); g.box(-1.22, .95, -.86, .22, .16, .05, MI); g.torus(-1.15, .97, -1.1, .31, .02, YE, { y: .5 }); plant(g, 1.65, -1.75, 1); }],
  music: ['#a13be0', '#6d1fae', '#ffd0a8', g => {
    g.box(-.75, 0, -1.8, 1.7, 1.25, .5, DK); g.box(-.75, .62, -1.42, 1.7, .12, .42, '#2a1450'); g.box(-.75, .72, -1.36, 1.6, .05, .28, PA); for (let i = 0; i < 9; i++) if (i % 7 !== 2 && i % 7 !== 6) g.box(-1.43 + i * .17, .76, -1.42, .07, .05, .16, INK); g.box(-.75, 1.02, -1.52, .7, .42, .05, PA, { x: -.15 }); g.box(-.75, 0, -.8, .75, .38, .35, PK);
    g.ball(.75, .38, -1.65, .32, CO, 1, 1); g.ball(.75, .75, -1.68, .23, CO); g.disc(.75, .55, -1.36, .12, INK, .05); g.box(.75, .9, -1.7, .1, .95, .07, WO); g.box(.75, 1.82, -1.7, .18, .24, .08, INK); g.disc(1.45, 1.75, -D + .1, .38, INK, .06); g.disc(1.45, 1.75, -D + .14, .14, YE, .06); g.disc(-1.4, 2, -D + .1, .3, PK, .06); g.disc(-1.4, 2, -D + .14, .1, PA, .06); g.box(1.5, 0, -1.3, .5, .8, .45, YE); g.disc(1.5, .25, -1.06, .16, INK); g.disc(1.5, .58, -1.06, .1, INK); }],
  books: ['#e8743b', '#b64a24', '#cfe9ff', g => {
    const c = [PK, YE, CY, MI, VI, PA, RD, CO]; g.box(-.65, 0, -2, 2.35, 2.3, .5, '#7a3a1e'); for (let r = 0; r < 4; r++) { g.box(-.65, .1 + r * .55, -1.8, 2.15, .47, .2, '#4a1f14'); let x = -1.66, i = r * 3; while (x < .3) { const w = .1 + (i * 37 % 9) / 90, h = .3 + (i * 53 % 7) / 55; g.box(x + w / 2, .1 + r * .55, -1.7, w * .92, h, .22, c[(i * 5 + r) % 8], i % 6 === 5 ? { z: .16 } : {}); x += w + .012; i++; } }
    g.box(1.2, .12, -1.35, .95, .35, .85, MI); g.box(1.2, .4, -1.72, .95, .75, .2, MI); g.box(.75, .1, -1.35, .16, .6, .85, '#17a86c'); g.box(1.65, .1, -1.35, .16, .6, .85, '#17a86c'); g.box(1.15, .48, -1.3, .35, .07, .28, YE, { y: .3 }); for (let i = 0; i < 4; i++) g.box(.15, i * .1, -.7, .45, .09, .33, c[i + 1], { y: i * .2 }); g.cyl(1.8, 0, -1.95, .04, 1.75, INK); g.cyl(1.8, 1.65, -1.95, .28, .32, YE, .15); }],
  articles: ['#3f7bff', '#2450c4', '#ffe6c9', g => {
    g.box(-.5, 1.05, -D + .05, 2.1, 1.25, .08, '#e8a45a'); for (const [x, y, w, h, c, r] of [[-1.15, 1.6, .5, .55, PA, .08], [-.45, 1.75, .55, .42, YE, -.06], [.2, 1.55, .42, .58, '#ffd0de', .1], [-.6, 1.15, .6, .42, PA, -.1], [.15, 1.13, .4, .32, '#bff3ff', .05]]) { g.box(x, y, -D + .11, w, h, .04, c, { z: r }); g.box(x, y + h * .62, -D + .14, w * .7, .06, .03, INK, { z: r }); g.ball(x, y + h * .95, -D + .17, .045, RD); }
    table(g, -.45, -1.35, 1.9, .75, .68, WO); g.box(-.6, .78, -1.5, .75, .5, .05, INK, { x: -.15 }); g.box(-.6, .82, -1.46, .67, .42, .04, CY, { x: -.15 }); g.box(-.6, .77, -1.2, .7, .04, .35, '#d8ccf5'); g.cyl(.2, .77, -1.25, .09, .18, PK); for (let i = 0; i < 7; i++) g.box(1.35 + (i % 2) * .05, i * .11, -1.4, .75, .1, .55, i % 3 ? PA : '#d9d2f0', { y: (i % 3 - 1) * .12 }); g.box(1.38, .78, -1.12, .5, .02, .02, INK); }],
  bible: ['#2b3fae', '#1b2678', '#ffdf9e', g => { /* arched stained glass, open book, candles */
    const c = [PK, YE, CY, MI, CO, VI]; g.box(0, .75, -D + .05, 1.25, 1.1, .08, INK); g.disc(0, 1.85, -D + .05, .625, INK, .08); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.box(-.38 + i * .38, .82 + j * .36, -D + .1, .32, .3, .05, c[(i * 2 + j * 3) % 6]); for (let i = 0; i < 5; i++) { const a = Math.PI * (i + .5) / 5; g.disc(Math.cos(a) * .4, 1.9 + Math.sin(a) * .36, -D + .11, .14, c[i], .05); } g.disc(0, 1.98, -D + .12, .16, YE, .05);
    g.box(0, 0, -1.25, .5, .75, .4, WO); g.box(0, .75, -1.2, .95, .09, .6, WO, { x: .2 }); g.box(-.21, .86, -1.18, .4, .07, .48, PA, { x: .2, z: .1 }); g.box(.21, .86, -1.18, .4, .07, .48, PA, { x: .2, z: -.1 }); g.box(.05, .86, -.95, .05, .02, .18, RD); for (const [x, h] of [[-1.35, .8], [-1.05, .55], [1.1, .6], [1.4, .9]]) { g.cyl(x, 0, -1.6, .13, h * .55, YE); g.box(x, h * .55, -1.6, .17, h * .5, .14, PA); g.box(x, h * 1.05, -1.6, .13, .2, .1, '#ffd23a'); } g.box(0, 0, -.45, 1.6, .03, .5, PK); }],
  marketing: ['#ff4f6e', '#c4224f', '#cfe2ff', g => {
    g.box(-.35, 1.2, -D + .1, 2.2, 1, .12, INK); g.box(-.35, 1.28, -D + .15, 2.04, .84, .08, YE); g.put(new T.CylinderGeometry(.27, .27, .06, 3), g.m(-.95, 1.7, -D + .24, Math.PI / 2, Math.PI / 2, 0), PK); for (let i = 0; i < 4; i++) g.box(-.42 + i * .28, 1.4, -D + .22, .19, .16 + i * .15, .06, [CY, VI, PK, RD][i]);
    table(g, -.55, -1.3, 1.7, .7, .66, PA); g.box(-.7, .76, -1.45, .9, .58, .06, INK); g.box(-.7, .82, -1.41, .8, .46, .04, CY); g.box(-.85, .88, -1.38, .2, .34, .03, PK); g.box(-.55, .88, -1.38, .2, .22, .03, YE); g.box(1.2, 0, -1.4, .08, .95, .08, INK); g.put(new T.CylinderGeometry(.36, .12, .6, 18), g.m(1.25, 1.15, -1.25, 1.1, 0, -.5), CY); g.cyl(1.05, .98, -1.45, .13, .2, PK); g.box(1.55, 0, -.85, .5, .5, .4, VI); g.box(1.55, .5, -.85, .4, .06, .3, YE, { y: .3 }); }]
};
export const ORDER = Object.keys(ROOMS);

/* ---------- the main character ---------- */
function hero(mat) {
  const g = new Geo(), SK = '#c98058', HR = '#2a1238'; g.room = 99;
  g.cyl(-.11, 0, 0, .085, .4, CY, .1); g.cyl(.11, 0, 0, .085, .4, CY, .1); g.box(-.11, 0, .05, .17, .1, .3, PA); g.box(.11, 0, .05, .17, .1, .3, PA); g.cyl(0, .36, 0, .25, .5, PK, .18); g.box(0, .52, .2, .24, .14, .06, '#ff8ab8'); g.cyl(0, .82, 0, .07, .1, SK);
  g.ball(0, 1.1, 0, .24, SK); g.ball(0, 1.17, -.07, .29, HR); g.ball(-.2, 1.02, -.1, .19, HR, 1.3); g.ball(.2, 1.02, -.1, .19, HR, 1.3); g.ball(-.12, 1.42, -.05, .15, HR); g.ball(.1, 1.3, .08, .15, HR, .6, 1.2); g.ball(-.095, 1.09, .205, .044, '#fff', 1.3); g.ball(.095, 1.09, .205, .044, '#fff', 1.3); g.same = true; g.ball(-.09, 1.09, .235, .026, INK, 1.4); g.ball(.09, 1.09, .235, .026, INK, 1.4); g.same = false; g.same = true; g.flat = [0, -.4, .9]; for (let i = -3; i <= 3; i++) g.box(i * .014, .968 + i * i * .0022, .222, .018, .017, .02, '#8a1040'); g.flat = null; g.ball(-.15, 1.0, .185, .035, '#ff8a7a', .6); g.ball(.15, 1.0, .185, .035, '#ff8a7a', .6); g.same = false; g.ball(-.25, .97, .05, .04, YE); g.ball(.25, .97, .05, .04, YE);
  const b = g.mesh(mat), arm = s => { const a = new Geo(); a.room = 99; a.cyl(0, -.34, 0, .055, .34, PK, .07); a.box(0, -.43, 0, .12, .11, .12, SK); const m = a.mesh(mat); m.position.set(.2 * s, .8, 0); m.rotation.z = .3 * s; return m; }, o = new T.Group(); o.add(b); const l = arm(-1), r = arm(1); o.add(l, r); o.userData = { l, r }; return o;
}

/* ---------- printing ---------- */
const VS = `attribute vec3 col;attribute vec2 dat;varying vec3 vC,vN,vP;varying vec2 vD;void main(){vC=col;vD=dat;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const colorMat = () => new T.ShaderMaterial({ vertexShader: VS, uniforms: { lit: { value: new Float32Array(12) }, hot: { value: -1 } }, fragmentShader: `uniform float lit[12];uniform float hot;varying vec3 vC,vN,vP;varying vec2 vD;
 void main(){vec3 n=normalize(vN);float d=max(0.,dot(n,normalize(vec3(-.45,.62,.66))));float l=.62+.52*d+.1*n.y;l*=mix(.84,1.,smoothstep(-2.4,-.3,vP.z));
 float on=.35;for(int i=0;i<12;i++){if(abs(vD.y-float(i)-1.)<.5)on=lit[i];}if(vD.y<.5||vD.y>50.)on=.8;vec3 c=vC*l;c=mix(c*vec3(.9,.86,1.03),c*1.1+vC*vec3(.1,.08,.03),on);if(abs(vD.y-hot-1.)<.5)c*=1.12;gl_FragColor=vec4(c,1.);}` });
const infoMat = () => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: `varying vec3 vN,vP;varying vec2 vD;void main(){vec3 n=normalize(vN);gl_FragColor=vec4(n.x*.5+.5,n.y*.5+.5,vD.x,clamp((vP.z+4.)/6.,.02,1.));}` });
const POST = `precision highp float;varying vec2 u;uniform sampler2D tC,tI;uniform vec2 R;uniform float px,T,E;uniform vec2 sun;
 float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
 vec3 sky(vec2 p){vec2 s=(p-sun)*vec2(R.x/R.y,1.);float a=atan(s.y,s.x),r=length(s);vec3 c=mix(vec3(1.,.79,.24),vec3(1.,.46,.29),smoothstep(0.,.2,p.y));c=mix(c,vec3(1.,.2,.53),smoothstep(.14,.46,p.y));c=mix(c,vec3(.42,.16,.8),smoothstep(.42,.86,p.y));c=mix(c,vec3(.2,.1,.52),smoothstep(.84,1.05,p.y));
  float ray=step(.5,fract(a*3.5+T*.01));c=mix(c,c*1.1+.05,ray*smoothstep(.08,.2,r)*smoothstep(1.3,.2,r));c=mix(c,vec3(1.,.95,.7),smoothstep(.092,.088,r));return c;}
 vec4 I(vec2 p){return texture2D(tI,p);}
 float edge(vec2 p,float w){vec2 e=w/R;vec4 a=I(p+vec2(e.x,e.y)),b=I(p-vec2(e.x,e.y)),c=I(p+vec2(e.x,-e.y)),d=I(p+vec2(-e.x,e.y));float n=length(a.xy-b.xy)+length(c.xy-d.xy);float i=step(.004,abs(a.z-b.z))+step(.004,abs(c.z-d.z));float z=abs(a.w-b.w)+abs(c.w-d.w);return clamp(smoothstep(.3,.6,n)*.9+min(i,1.)*.95+smoothstep(.08,.16,z),0.,1.);}
 void main(){vec2 f=u*R;float wob=(h1(floor(f/(26.*px))+floor(T*6.))-.5)*.7*px;vec2 p=u+vec2(wob,wob*.6)/R*.6;float bg=step(I(p).w,.01);
  vec2 o=vec2(1.5,-.7)*px/R;vec3 c;if(bg>.5)c=sky(u);else c=vec3(texture2D(tC,p+o).r,texture2D(tC,p).g,texture2D(tC,p-o).b);
  float l=lum(c);float ca=cos(.42),sa=sin(.42);vec2 g=mat2(ca,-sa,sa,ca)*f/(4.4*px);float r1=length(fract(g)-.5),r2=length(fract(g+.5)-.5);vec3 k=c;
  if(bg<.5){float q=floor(l*5.+.5)/5.;k*=mix(1.,(q+.08)/(l+.08),.45);k=mix(vec3(lum(k)),k,1.24);float ds=sqrt(clamp(.4-l,0.,.4))*.7;k=mix(k,k*vec3(.55,.3,.92)+vec3(.02,0.,.06),smoothstep(ds+.08,ds-.08,r1)*.8);float hl=sqrt(clamp(l-.66,0.,.4))*.6;k=mix(k,vec3(1.,.97,.86),smoothstep(hl+.07,hl-.07,r2)*.4);}
  else{float ds=.18+.3*smoothstep(.2,1.,u.y);k=mix(k,k*vec3(.82,.6,.95),smoothstep(ds+.08,ds-.08,r1)*.55);}
  k=mix(k,vec3(.086,.04,.172),edge(p,E*px));k*=.975+.05*h1(floor(f/px));gl_FragColor=vec4(k,1.);}`;

export class Building {
  constructor() {
    this.cv = document.createElement('canvas'); this.cv.id = 'bldg'; this.cv.setAttribute('aria-hidden', 'true');
    this.r = new T.WebGLRenderer({ canvas: this.cv, antialias: false, powerPreference: 'low-power' }); this.r.outputColorSpace = T.LinearSRGBColorSpace; T.ColorManagement.enabled = false;
    this.cam = new T.PerspectiveCamera(17, 1, 1, 400); this.mat = colorMat(); this.info = infoMat(); this.scene = new T.Scene(); this.lit = this.mat.uniforms.lit.value; this.lit.fill(.35);
    this.post = new T.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: POST, uniforms: { tC: { value: null }, tI: { value: null }, R: { value: new T.Vector2() }, px: { value: 1 }, T: { value: 0 }, E: { value: 1 }, sun: { value: new T.Vector2(.82, .84) } }, depthTest: false });
    this.quad = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.quad.add(q); this.qc = new T.Camera(); this.hero = hero(this.mat); this.scene.add(this.hero);
    this.cols = 0; this.view = { x: 0, y: 0, h: 10 }; this.par = [0, 0]; this.at = 0; this.on = false; this.last = 0; this.t0 = performance.now(); this.loop = this.loop.bind(this); this.still = false;
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') this.par = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.on) this.kick(); });
  }
  build(cols) {
    if (this.cols === cols) return; this.cols = cols; const rows = this.rows = Math.ceil(12 / cols), g = new Geo(), BR = '#e0467e', LT = '#ffc9a8'; if (this.main) { this.scene.remove(this.main); this.main.geometry.dispose(); }
    const bw = cols * W, bh = rows * H; this.bw = bw; this.bh = bh;
    ORDER.forEach((k, i) => { const [wall, side, floor, fill] = ROOMS[k], [x, y] = this.pos(i); g.o = [x, y, 0]; g.room = i + 1; g.box(0, 0, -D - .1, W, H, .2, wall); g.box(-W / 2 + .07, 0, -D / 2, .14, H, D, side); g.box(W / 2 - .07, 0, -D / 2, .14, H, D, side); g.box(0, -.07, -D / 2, W, .14, D, floor); g.box(0, H - .12, -D / 2, W, .1, D, side); g.o = [x, y + .07, 0]; fill(g); });
    g.room = 0; g.o = [0, 0, 0]; for (let c = 0; c <= cols; c++) g.box(-bw / 2 + c * W, 0, .06, .2, bh, .16, BR); for (let r = 0; r <= rows; r++) g.box(0, r * H - .1, .09, bw + .3, .2, .22, LT); g.box(0, bh + .1, -D / 2, bw + .5, .28, D + .5, BR); for (let i = 0; i < cols * 4; i++) g.box(-bw / 2 + .5 + i, bh + .38, .1, .55, .16, .2, LT);
    /* roof: billboard frame, water tank, string of bulbs */
    const sw = Math.min(bw * .7, 10); this.sign = { w: sw, y: bh + .95, h: 1.35 }; g.box(0, bh + .9, -.4, sw + .24, 1.46, .16, INK); g.box(0, bh + .98, -.31, sw, 1.3, .08, YE); for (const s of [-.38, -.13, .13, .38]) g.box(sw * s, bh + .3, -.6, .1, .8, .1, DK); for (let i = 0; i < 7; i++) g.ball(-sw / 2 + .3 + i * (sw - .6) / 6, bh + 2.5, -.3, .09, PA);
    const tx = bw / 2 - .75; for (const a of [-.3, .3]) for (const b of [-1.2, -1.8]) g.box(tx + a, bh + .3, b, .07, .7, .07, INK); g.cyl(tx, bh + .95, -1.5, .5, .8, WO); g.cyl(tx, bh + 1.75, -1.5, .55, .45, RD, .03);
    /* street */ g.box(0, -.5, 1, bw * 4, .4, 9, DK); g.box(0, -.12, .5, bw + 3, .1, 1.6, '#8a5bf0'); for (let i = 0; i < 9; i++) g.box(-bw + i * bw / 4, -.09, 3.4, 1.2, .03, .16, YE);
    /* the block behind */ let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 2.6, h = bh * (.35 + R() * .75), z = -9 - R() * 8, c = ['#7a3ad0', '#a83ab0', '#5a34b8', '#c4408f'][i % 4]; g.box(x, 0, z, 2.2, h, 1.5, c); for (let a = 0; a < Math.floor(h / .8); a++) for (let b = 0; b < 3; b++) if (R() > .45) g.box(x - .65 + b * .65, .4 + a * .8, z + .77, .3, .4, .04, R() > .3 ? YE : PK); }
    this.main = g.mesh(this.mat); this.scene.add(this.main); this.place(this.at);
  }
  pos(i) { return [(i % this.cols - (this.cols - 1) / 2) * W, (this.rows - 1 - Math.floor(i / this.cols)) * H]; }
  place(i) { this.at = i; const [x, y] = this.pos(i); this.hero.position.set(x + 1.02, y + .07, -.42); this.hero.scale.setScalar(1.12); this.kick(); }
  /* framings: the whole building, or one room */
  whole() { const pad = this.cols > 2 ? 1.1 : .28, w = this.bw + pad, top = 2.85, bot = .42; return { x: 0, y: (this.bh + top - bot) / 2, h: this.bh + top + bot, w }; }
  room(i) { const [x, y] = this.pos(i); return { x, y: y + H * .47, h: H * .9 }; }
  aspect() { const v = this.whole(); return v.w / v.h; }
  frame(v) { this.view = { x: v.x, y: v.y, h: v.h }; this.kick(); }
  size(w, h) { const d = Math.min(devicePixelRatio || 1, 2); if (this.w === w && this.h === h && this.d === d) return; this.w = w; this.h = h; this.d = d; this.r.setPixelRatio(d); this.r.setSize(w, h, false); const W2 = Math.round(w * d), H2 = Math.round(h * d); this.tC?.dispose(); this.tI?.dispose(); this.tC = new T.WebGLRenderTarget(W2, H2, { samples: 0 }); this.tI = new T.WebGLRenderTarget(W2, H2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); const U = this.post.uniforms; U.tC.value = this.tC.texture; U.tI.value = this.tI.texture; U.R.value.set(W2, H2); U.px.value = d; this.cam.aspect = w / h; this.kick(); }
  aim(px = 0, py = 0) { const v = this.view, dist = v.h / 2 / Math.tan(this.cam.fov * Math.PI / 360); this.cam.position.set(v.x + px * v.h * .16 + v.h * .05, v.y - py * v.h * .05 + v.h * .07, dist); this.cam.lookAt(v.x, v.y, 0); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); }
  /* where something in the building lands on screen, as fractions of the picture */
  spot(x, y, z = .15) { this.aim(); const p = new T.Vector3(x, y, z).project(this.cam); return [(p.x + 1) / 2, (1 - p.y) / 2]; }
  rect(i) { const [x, y] = this.pos(i), a = this.spot(x - W / 2 + .1, y + H - .1), b = this.spot(x + W / 2 - .1, y + .1); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }
  signRect() { const s = this.sign, a = this.spot(-s.w / 2, s.y + s.h, -.27), b = this.spot(s.w / 2, s.y, -.27); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }
  draw(t) {
    if (!this.w || !this.main) return; const s = (t - this.t0) / 1000, st = Math.floor(s * 12) / 12, h = this.hero; if (!this.still) { const b = Math.sin(st * 3); h.position.y = this.pos(this.at)[1] + .07 + Math.abs(b) * .03; h.rotation.y = Math.sin(st * .8) * .22; h.userData.r.rotation.z = (st % 7 < 1.6) ? 2.5 + Math.sin(st * 12) * .3 : .3 + b * .05; h.userData.l.rotation.z = -.3 - b * .05; }
    this.px = (this.px || 0) + ((this.still ? 0 : this.par[0]) - (this.px || 0)) * .25; this.py = (this.py || 0) + ((this.still ? 0 : this.par[1]) - (this.py || 0)) * .25; this.aim(this.px * (this.free ? .12 : .3), this.py * .3); this.post.uniforms.T.value = this.still ? 0 : st; this.post.uniforms.E.value = this.h / this.view.h > 48 ? 1.05 : this.h / this.view.h > 38 ? .8 : .62;
    const r = this.r; r.setClearColor(0, 0); r.setRenderTarget(this.tC); r.clear(); r.render(this.scene, this.cam); this.scene.overrideMaterial = this.info; r.setRenderTarget(this.tI); r.clear(); r.render(this.scene, this.cam); this.scene.overrideMaterial = null; r.setRenderTarget(null); r.render(this.quad, this.qc);
  }
  start() { this.on = true; this.kick(); if (!this.raf) this.raf = requestAnimationFrame(this.loop); }
  stop() { this.on = false; }
  kick() { this.need = true; if (this.on && !this.raf) this.raf = requestAnimationFrame(this.loop); }
  loop(t) { this.raf = 0; if (!this.on || document.hidden) return; if (t - this.last > (this.move ? 24 : 82) && (!this.still || this.need || this.move)) { this.last = t; this.need = false; if (this.move) this.move(t); this.draw(t); } if (!this.still || this.move) this.raf = requestAnimationFrame(this.loop); }
  zoom(to, ms = 340) { return new Promise(ok => { const a = { ...this.view }, s = performance.now(); if (this.still) { this.frame(to); return ok(); } let end = () => { this.move = null; this.view = { x: to.x, y: to.y, h: to.h }; ok(); end = () => {}; }; this.move = t => { const k = Math.min(1, (t - s) / ms), e = k * k * (3 - 2 * k); this.view = { x: a.x + (to.x - a.x) * e, y: a.y + (to.y - a.y) * e, h: a.h + (to.h - a.h) * e }; if (k >= 1) end(); }; setTimeout(() => end(), ms + 250); this.kick(); }); }
}
