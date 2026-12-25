/* The building: a 3D cutaway where every part of your life is a room.
   Real 3D geometry, then "printed": ink outlines and halftone dots on a see-through background,
   so it stands on whatever the page is. Nothing moves unless you do. */
import * as T from '../vendor/three.module.min.js';
export const W = 4, H = 2.7, D = 2.3, AT = { w: 5, in: .6, h: 2, y: .42 }, VB = { w: 5, h: 2.1, y: -2.5 }; /* AT: the attic, one big slanted roof split into two rooms. VB: the vault, one room under the building */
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
  todo: ['#ff8f55', '#d14a30', '#ffd9a8', g => { /* entry hall: list on the wall, mirror, shoes by the door */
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
  travel: ['#38b0f2', '#1763b8', '#ffe0a3', g => {
    g.box(-.7, 1, -D + .05, 1.9, 1.2, .08, PA); for (const [x, y, w, h, c] of [[-1.3, 1.6, .5, .35, MI], [-1.15, 1.2, .25, .4, MI], [-.5, 1.65, .55, .3, CO], [-.45, 1.25, .3, .4, YE], [0, 1.2, .25, .2, PK]]) g.box(x, y, -D + .1, w, h, .05, c); g.ball(-1.3, 1.85, -D + .18, .06, RD); g.ball(-.4, 1.7, -D + .18, .06, RD);
    g.box(.95, 0, -1.2, .95, .75, .4, CO); g.box(.95, .75, -1.2, .3, .14, .08, INK); g.box(.62, 0, -.98, .06, .75, .04, YE); g.box(1.28, 0, -.98, .06, .75, .04, YE); g.box(1.1, .3, -.98, .22, .22, .05, PK, { z: .3 }); g.box(.85, .9, -1.25, .7, .4, .35, VI); table(g, -1.15, -1.1, .8, .6, .55, WO); g.cyl(-1.15, .64, -1.1, .13, .06, INK); g.ball(-1.15, .97, -1.1, .27, CY); g.box(-1.22, .95, -.86, .22, .16, .05, MI); g.torus(-1.15, .97, -1.1, .31, .02, YE, { y: .5 }); plant(g, 1.65, -1.75, 1); }],
  music: ['#ac4be6', '#5f1aa8', '#ffd0a8', g => {
    g.box(-.75, 0, -1.8, 1.7, 1.25, .5, DK); g.box(-.75, .62, -1.42, 1.7, .12, .42, '#2a1450'); g.box(-.75, .72, -1.36, 1.6, .05, .28, PA); for (let i = 0; i < 9; i++) if (i % 7 !== 2 && i % 7 !== 6) g.box(-1.43 + i * .17, .76, -1.42, .07, .05, .16, INK); g.box(-.75, 1.02, -1.52, .7, .42, .05, PA, { x: -.15 }); g.box(-.75, 0, -.8, .75, .38, .35, PK);
    g.ball(.75, .38, -1.65, .32, CO, 1, 1); g.ball(.75, .75, -1.68, .23, CO); g.disc(.75, .55, -1.36, .12, INK, .05); g.box(.75, .9, -1.7, .1, .95, .07, WO); g.box(.75, 1.82, -1.7, .18, .24, .08, INK); g.disc(1.45, 1.75, -D + .1, .38, INK, .06); g.disc(1.45, 1.75, -D + .14, .14, YE, .06); g.disc(-1.4, 2, -D + .1, .3, PK, .06); g.disc(-1.4, 2, -D + .14, .1, PA, .06); g.box(1.5, 0, -1.3, .5, .8, .45, YE); g.disc(1.5, .25, -1.06, .16, INK); g.disc(1.5, .58, -1.06, .1, INK); }],
  books: ['#dd6650', '#8a2a3e', '#ffd9b0', g => {
    const c = [PK, YE, CY, MI, VI, PA, RD, CO]; g.box(-.65, 0, -2, 2.35, 2.3, .5, '#7a3a1e'); for (let r = 0; r < 4; r++) { g.box(-.65, .1 + r * .55, -1.8, 2.15, .47, .2, '#4a1f14'); let x = -1.66, i = r * 3; while (x < .3) { const w = .1 + (i * 37 % 9) / 90, h = .3 + (i * 53 % 7) / 55; g.box(x + w / 2, .1 + r * .55, -1.7, w * .92, h, .22, c[(i * 5 + r) % 8], i % 6 === 5 ? { z: .16 } : {}); x += w + .012; i++; } }
    g.box(1.2, .12, -1.35, .95, .35, .85, MI); g.box(1.2, .4, -1.72, .95, .75, .2, MI); g.box(.75, .1, -1.35, .16, .6, .85, '#17a86c'); g.box(1.65, .1, -1.35, .16, .6, .85, '#17a86c'); g.box(1.15, .48, -1.3, .35, .07, .28, YE, { y: .3 }); for (let i = 0; i < 4; i++) g.box(.15, i * .1, -.7, .45, .09, .33, c[i + 1], { y: i * .2 }); g.cyl(1.8, 0, -1.95, .04, 1.75, INK); g.cyl(1.8, 1.65, -1.95, .28, .32, YE, .15); }],
  articles: ['#6a86ff', '#2f45c0', '#ffe6c9', g => {
    g.box(-.5, 1.05, -D + .05, 2.1, 1.25, .08, '#e8a45a'); for (const [x, y, w, h, c, r] of [[-1.15, 1.6, .5, .55, PA, .08], [-.45, 1.75, .55, .42, YE, -.06], [.2, 1.55, .42, .58, '#ffd0de', .1], [-.6, 1.15, .6, .42, PA, -.1], [.15, 1.13, .4, .32, '#bff3ff', .05]]) { g.box(x, y, -D + .11, w, h, .04, c, { z: r }); g.box(x, y + h * .62, -D + .14, w * .7, .06, .03, INK, { z: r }); g.ball(x, y + h * .95, -D + .17, .045, RD); }
    table(g, -.45, -1.35, 1.9, .75, .68, WO); g.box(-.6, .78, -1.5, .75, .5, .05, INK, { x: -.15 }); g.box(-.6, .82, -1.46, .67, .42, .04, CY, { x: -.15 }); g.box(-.6, .77, -1.2, .7, .04, .35, '#d8ccf5'); g.cyl(.2, .77, -1.25, .09, .18, PK); for (let i = 0; i < 7; i++) g.box(1.35 + (i % 2) * .05, i * .11, -1.4, .75, .1, .55, i % 3 ? PA : '#d9d2f0', { y: (i % 3 - 1) * .12 }); g.box(1.38, .78, -1.12, .5, .02, .02, INK); }],
  bible: ['#3d2b96', '#20165e', '#ffdf9e', g => { /* arched stained glass, open book, candles */
    const c = [PK, YE, CY, MI, CO, VI]; g.box(0, .75, -D + .05, 1.25, 1.1, .08, INK); g.disc(0, 1.85, -D + .05, .625, INK, .08); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.box(-.38 + i * .38, .82 + j * .36, -D + .1, .32, .3, .05, c[(i * 2 + j * 3) % 6]); for (let i = 0; i < 5; i++) { const a = Math.PI * (i + .5) / 5; g.disc(Math.cos(a) * .4, 1.9 + Math.sin(a) * .36, -D + .11, .14, c[i], .05); } g.disc(0, 1.98, -D + .12, .16, YE, .05);
    g.box(0, 0, -1.25, .5, .75, .4, WO); g.box(0, .75, -1.2, .95, .09, .6, WO, { x: .2 }); g.box(-.21, .86, -1.18, .4, .07, .48, PA, { x: .2, z: .1 }); g.box(.21, .86, -1.18, .4, .07, .48, PA, { x: .2, z: -.1 }); g.box(.05, .86, -.95, .05, .02, .18, RD); for (const [x, h] of [[-1.35, .8], [-1.05, .55], [1.1, .6], [1.4, .9]]) { g.cyl(x, 0, -1.6, .13, h * .55, YE); g.box(x, h * .55, -1.6, .17, h * .5, .14, PA); g.box(x, h * 1.05, -1.6, .13, .2, .1, '#ffd23a'); } g.box(0, 0, -.45, 1.6, .03, .5, PK); }],
  marketing: ['#ff5f78', '#b01845', '#cfe2ff', g => {
    g.box(-.35, 1.2, -D + .1, 2.2, 1, .12, INK); g.box(-.35, 1.28, -D + .15, 2.04, .84, .08, YE); g.put(new T.CylinderGeometry(.27, .27, .06, 3), g.m(-.95, 1.7, -D + .24, Math.PI / 2, Math.PI / 2, 0), PK); for (let i = 0; i < 4; i++) g.box(-.42 + i * .28, 1.4, -D + .22, .19, .16 + i * .15, .06, [CY, VI, PK, RD][i]);
    table(g, -.55, -1.3, 1.7, .7, .66, PA); g.box(-.7, .76, -1.45, .9, .58, .06, INK); g.box(-.7, .82, -1.41, .8, .46, .04, CY); g.box(-.85, .88, -1.38, .2, .34, .03, PK); g.box(-.55, .88, -1.38, .2, .22, .03, YE); g.box(1.2, 0, -1.4, .08, .95, .08, INK); g.put(new T.CylinderGeometry(.36, .12, .6, 18), g.m(1.25, 1.15, -1.25, 1.1, 0, -.5), CY); g.cyl(1.05, .98, -1.45, .13, .2, PK); g.box(1.55, 0, -.85, .5, .5, .4, VI); g.box(1.55, .5, -.85, .4, .06, .3, YE, { y: .3 }); }],
  calendar: ['#c9ea54', '#7fb32c', '#ffd9ec', g => { /* the attic: a big wall calendar, a clock, an hourglass, boxes */
    g.box(-.62, .42, -D + .06, 1.85, 1.36, .08, PA); g.box(-.62, 1.46, -D + .1, 1.85, .32, .08, PK); for (const x of [-1.25, -.83, -.41, .01]) g.box(x, 1.68, -D + .16, .07, .22, .06, INK); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) g.box(-1.33 + c * .355, .52 + r * .31, -D + .11, .28, .24, .05, ({ 3: CY, 6: YE, 8: PK, 12: VI, 14: CO })[r * 5 + c] || '#e9dcf7'); g.torus(-.62, .95, -D + .18, .2, .03, RD);
    g.disc(1.12, 1.36, -D + .08, .42, INK, .1); g.disc(1.12, 1.36, -D + .13, .34, PA, .08); g.box(1.12, 1.36, -D + .2, .05, .24, .04, INK); g.box(1.2, 1.33, -D + .2, .2, .05, .04, PK); g.ball(1.12, 1.36, -D + .22, .045, RD);
    table(g, 1.2, -1.3, 1.25, .62, .52, WO); g.cyl(1, .61, -1.25, .2, .05, VI); g.put(new T.ConeGeometry(.16, .24, 16), g.m(1, .78, -1.25), CY); g.put(new T.ConeGeometry(.16, .24, 16), g.m(1, 1, -1.25, Math.PI), YE); g.cyl(1, 1.12, -1.25, .2, .05, VI); g.box(1.5, .61, -1.25, .34, .07, .4, RD, { y: .2 }); g.box(1.5, .68, -1.25, .3, .07, .36, MI, { y: -.1 });
    g.box(-1.75, 0, -1.25, .85, .52, .6, CO); g.box(-1.75, .5, -1.25, .9, .1, .64, '#d14a30'); g.box(-1.75, .22, -.93, .16, .18, .05, YE); g.box(-1.72, .6, -1.35, .5, .34, .42, WO, { y: .15 }); g.box(-1.72, .72, -1.12, .52, .07, .03, PA, { y: .15 }); g.box(-.1, 0, -.62, 1.7, .03, .55, VI); g.box(-.1, .01, -.62, 1.4, .03, .36, PK); }],
  lang: ['#ffdcb4', '#c98a5a', '#ffe9c2', g => { /* a little language café: speech bubbles, postcards from five places, a globe, two cups */
    for (const [x, y, w, h, c, t] of [[-1.55, 1.12, 1.05, .56, PK, -1], [-.3, 1.38, .8, .42, '#2f6bff', 1]]) { g.box(x, y, -D + .07, w, h, .1, c); g.box(x + t * w * .24, y - .12, -D + .07, .17, .2, .1, c, { z: t * -.55 }); for (let i = 0; i < 2; i++) g.box(x - w * .1 * (1 - i), y + h * (.58 - i * .28), -D + .15, w * (.62 - i * .22), .07, .05, PA); }
    const R = '#e0202f', B2 = '#1f3fb8'; for (const [x, y, z, S] of [[.7, 1.42, .06, 's'], [1.36, 1.36, -.07, 'f'], [.42, .92, -.05, 'r'], [1.05, .87, .08, 'n'], [1.69, .9, -.06, 'u']]) { g.box(x, y, -D + .06, .56, .4, .05, PA, { z }); const q = (dx, dy, w, h, c) => g.box(x + dx, y + .2 + dy - h / 2, -D + .1, w, h, .04, c, { z }); g.same = true; if (S === 's') { q(0, .11, .48, .09, R); q(0, 0, .48, .14, YE); q(0, -.11, .48, .09, R); } if (S === 'f') { q(-.16, 0, .16, .32, B2); q(0, 0, .16, .32, PA); q(.16, 0, .16, .32, R); } if (S === 'r') { q(0, .11, .48, .1, '#ffffff'); q(0, 0, .48, .11, B2); q(0, -.11, .48, .1, R); } if (S === 'u') { q(0, .08, .48, .16, '#2f6bff'); q(0, -.08, .48, .16, YE); } if (S === 'n') { q(0, 0, .48, .32, R); g.box(x - .08, y + .04, -D + .125, .1, .32, .04, PA, { z }); g.box(x, y + .15, -D + .125, .48, .1, .04, PA, { z }); g.box(x - .08, y + .04, -D + .15, .05, .32, .04, B2, { z }); g.box(x, y + .175, -D + .15, .48, .05, .04, B2, { z }); } g.same = false; }
    g.cyl(-1.75, 0, -1.35, .3, .06, WO); g.cyl(-1.75, .05, -1.35, .05, .3, WO); g.ball(-1.75, .66, -1.35, .33, CY); g.box(-1.85, .6, -1.04, .26, .2, .05, MI); g.box(-1.6, .78, -1.06, .16, .1, .05, MI); g.torus(-1.75, .66, -1.35, .38, .025, YE, { y: .5 });
    g.cyl(-.15, 0, -1.15, .07, .56, INK); g.cyl(-.15, .56, -1.15, .52, .07, PA); g.cyl(-.33, .63, -1.05, .1, .15, PK, .13); g.cyl(.08, .63, -1.2, .1, .15, '#2f6bff', .13); for (const x of [-.95, .65]) { g.cyl(x, 0, -1, .05, .38, INK); g.cyl(x, .38, -1, .24, .1, RD); } for (let i = 0; i < 4; i++) g.box(1.45, i * .1, -1.15, .5, .09, .36, [VI, YE, MI, PK][i], { y: (i % 2 - .5) * .24 }); }],
  privacy: ['#3d6fe0', '#1f3f9e', '#dbe9ff', g => { /* the vault under the building: a round safe door, a filing cabinet, a shield, a shredder, a padlock */
    g.disc(-.55, 1.02, -D + .06, .84, INK, .1); g.disc(-.55, 1.02, -D + .14, .74, '#c9d6f2', .08); g.disc(-.55, 1.02, -D + .2, .52, '#9fb2de', .06); g.torus(-.55, 1.02, -D + .27, .3, .05, YE); g.box(-.55, .72, -D + .27, .06, .6, .05, YE); g.box(-.55, .99, -D + .27, .6, .06, .05, YE); g.ball(-.55, 1.02, -D + .31, .1, PK); for (const y of [.62, 1.3]) g.box(.2, y, -D + .14, .14, .22, .12, INK);
    g.box(-1.95, 0, -1.65, .62, 1.25, .58, VI); for (let i = 0; i < 3; i++) { g.box(-1.95, .18 + i * .38, -1.35, .5, .05, .03, PA); g.box(-1.95, .3 + i * .38, -1.35, .14, .05, .04, YE); }
    g.box(1.15, 1.2, -D + .08, .72, .66, .08, PK); g.put(new T.ConeGeometry(.42, .42, 3), g.m(1.15, 1.03, -D + .12, Math.PI, 0, 0), PK); g.box(1.15, 1.28, -D + .14, .1, .42, .05, PA); g.box(1.15, 1.42, -D + .14, .36, .1, .05, PA);
    g.box(1.75, 0, -1.4, .75, .62, .55, DK); g.box(1.75, .62, -1.4, .58, .05, .12, INK); for (let i = 0; i < 5; i++) g.box(1.51 + i * .12, .64, -1.4, .06, .26 + (i % 2) * .12, .02, PA);
    table(g, .35, -.85, .95, .55, .55, WO); g.box(.35, .64, -.85, .34, .3, .2, YE); g.torus(.35, .99, -.85, .12, .035, '#c9d6f2'); g.box(.35, .74, -.74, .06, .1, .02, INK); g.box(0, 0, -.55, 2.4, .03, .75, CY); }]
};
/* A to Z from the top floor down, then the two attic rooms. Keep it the same as IDS in app.js */
export const ORDER = ['articles', 'bible', 'birthdays', 'books', 'cycle', 'kitchen', 'marketing', 'money', 'music', 'people', 'todo', 'travel', 'calendar', 'lang', 'privacy']; /* privacy is the vault under the building */

/* ---------- printing ---------- */
const VS = `attribute vec3 col;attribute vec2 dat;varying vec3 vC,vN,vP;varying vec2 vD;void main(){vC=col;vD=dat;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
/* colour, with the room number kept in alpha (0 is empty sky, 1 the building itself, then the rooms) */
const colorMat = () => new T.ShaderMaterial({ blending: T.NoBlending, vertexShader: VS, uniforms: { lit: { value: new Float32Array(15) }, hot: { value: -9 } }, fragmentShader: `uniform float lit[15];uniform float hot;varying vec3 vC,vN,vP;varying vec2 vD;
 void main(){vec3 n=normalize(vN);float d=max(0.,dot(n,normalize(vec3(-.45,.62,.66))));float l=.62+.52*d+.1*n.y;l*=mix(.86,1.,smoothstep(-2.4,-.3,vP.z));
 float on=.35;for(int i=0;i<15;i++){if(abs(vD.y-float(i)-1.)<.5)on=lit[i];}if(vD.y<.5)on=.85;if(abs(vD.y-hot-1.)<.5)on=1.15;vec3 c=vC*l;c=mix(c*vec3(.9,.86,1.03),c*1.1+vC*vec3(.1,.08,.03),on);gl_FragColor=vec4(c,(vD.y+1.)/20.);}` });
const infoMat = () => new T.ShaderMaterial({ blending: T.NoBlending, vertexShader: VS, fragmentShader: `varying vec3 vN,vP;varying vec2 vD;void main(){vec3 n=normalize(vN);gl_FragColor=vec4(n.x*.5+.5,n.y*.5+.5,vD.x,clamp((vP.z+4.)/6.,.02,1.));}` });
/* flood: everything that isn't the room you're in turns into one flat colour.
   fade: that colour breaks up into dots that shrink away to nothing, between two heights on the page, and leaves the room standing in the sky. */
const POST = `precision highp float;varying vec2 u;uniform sampler2D tC,tI;uniform vec2 R,solo,fade;uniform vec3 flat_,low_;uniform float px,E,flood,pit;
 float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}vec4 I(vec2 p){return texture2D(tI,p);}float rm(vec2 p){return floor(texture2D(tC,p).a*20.+.5);}float so(float r){return min(1.,step(abs(r-solo.x),.5)+step(abs(r-solo.y),.5));}
 float dotAt(vec2 g,vec2 o){vec2 c=(floor(g-o)+.5+o)*pit;float q=(c.y-fade.x)/(fade.y-fade.x),r=pit*.6*clamp(1.-q,0.,1.);return q>=1.?0.:smoothstep(r+.7*px,r-.7*px,distance(g*pit,c));}
 float hs(float n){return fract(sin(n*91.7+3.1)*4375.5);}
 void main(){vec2 f=u*R,o=vec2(.9,-.45)*px/R,w=E*px/R;vec4 C=texture2D(tC,u),A=texture2D(tC,u+o),B=texture2D(tC,u-o);float r0=floor(C.a*20.+.5),on=step(.5,r0);
  vec3 c=vec3(A.a>.01?A.r:C.r,C.g,B.a>.01?B.b:C.b);
  /* ink */
  vec2 p1=u+w,p2=u-w,p3=u+vec2(w.x,-w.y),p4=u+vec2(-w.x,w.y);vec4 a=I(p1),b=I(p2),g1=I(p3),d=I(p4);float n=length(a.xy-b.xy)+length(g1.xy-d.xy),id=step(.004,abs(a.z-b.z))+step(.004,abs(g1.z-d.z)),z=abs(a.w-b.w)+abs(g1.w-d.w),ed=clamp(smoothstep(.3,.6,n)*.9+min(id,1.)*.95+smoothstep(.08,.16,z),0.,1.);
  float me=so(r0),near=max(me,max(max(so(rm(p1)),so(rm(p2))),max(so(rm(p3)),so(rm(p4)))));
  /* halftone, light touch */
  float l=lum(c);float ca=cos(.42),sa=sin(.42);vec2 g=mat2(ca,-sa,sa,ca)*f/(4.4*px);float h1=length(fract(g)-.5),h2=length(fract(g+.5)-.5);vec3 k=c;float qz=floor(l*5.+.5)/5.;k*=mix(1.,(qz+.08)/(l+.08),.4);k=mix(vec3(lum(k)),k,1.22);
  float ds=sqrt(clamp(.38-l,0.,.4))*.66;k=mix(k,k*vec3(.55,.32,.9),smoothstep(ds+.08,ds-.08,h1)*.62*step(.01,ds));float hl=sqrt(clamp(l-.68,0.,.4))*.55;k=mix(k,vec3(1.,.97,.86),smoothstep(hl+.07,hl-.07,h2)*.3*step(.01,hl));
  vec3 ink=vec3(.086,.04,.172);vec4 P=on>.5?vec4(mix(k,ink,ed),1.):vec4(ink*ed,ed),Q=vec4(mix(mix(low_,flat_,smoothstep(.1,1.,u.y)),ink,ed*near),1.);
  if(fade.y<90000.){vec2 t=vec2(f.x,R.y-f.y);float cov=t.y<fade.x-pit?1.:0.;if(t.y<fade.y+pit){vec2 q=t/pit;cov=max(cov,max(dotAt(q,vec2(0.)),dotAt(q,vec2(.5))));}Q=vec4(mix(ink,Q.rgb,cov),1.)*max(cov,ed*near);}
  gl_FragColor=me>.5?P:mix(P,Q,flood);}`;

/* ---------- the camera ----------
   A view says which point in the building (px, py) sits at which spot on the picture (cx, cy), how big (ppu, pixels per unit)
   and how far back the camera stands (dist). The same view on a bigger or smaller picture draws the same thing in the same place,
   which is what lets a room grow out of the building and settle at the top of its page without a jump. */
const NUM = ['px', 'py', 'cx', 'cy', 'ppu', 'dist', 'flood', 'f0', 'f1', 'r', 'g', 'b', 'r2', 'g2', 'b2'], FAR = 99999;
const inOut = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, out = k => 1 - (1 - k) ** 3.2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const EASE = { inOut, out };

export class Building {
  constructor() {
    this.cv = document.createElement('canvas'); this.cv.id = 'bldg'; this.cv.setAttribute('aria-hidden', 'true');
    this.r = new T.WebGLRenderer({ canvas: this.cv, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'default' }); this.r.outputColorSpace = T.LinearSRGBColorSpace; T.ColorManagement.enabled = false; this.r.setClearColor(0, 0);
    this.cam = new T.PerspectiveCamera(17, 1, .5, 400); this.mat = colorMat(); this.info = infoMat(); this.scene = new T.Scene(); this.lit = this.mat.uniforms.lit.value; this.lit.fill(.35);
    this.post = new T.ShaderMaterial({ blending: T.NoBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: POST, uniforms: { tC: { value: null }, tI: { value: null }, R: { value: new T.Vector2() }, solo: { value: new T.Vector2(-9, -9) }, fade: { value: new T.Vector2(FAR, FAR) }, flat_: { value: new T.Vector3() }, low_: { value: new T.Vector3() }, px: { value: 1 }, E: { value: 1 }, flood: { value: 0 }, pit: { value: 12 } }, depthTest: false });
    this.quad = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.quad.add(q); this.qc = new T.Camera();
    this.cols = 0; this.v = null; this.want = [0, 0]; this.lean = [0, 0]; this.still = false; this.free = false; this.slow = 0; this.tick = this.tick.bind(this);
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || this.still || !this.free) return; this.want = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; this.kick(); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.skip(); else this.kick(); });
  }
  build(cols) {
    if (this.cols === cols) return; this.cols = cols; const rows = this.rows = Math.ceil(12 / cols), g = new Geo(), BR = '#ff4f94', LT = '#ffc9a8'; if (this.main) { this.scene.remove(this.main); this.main.geometry.dispose(); }
    const bw = cols * W, bh = rows * H; this.bw = bw; this.bh = bh;
    ORDER.forEach((k, i) => { if (i === 14) return this.vault(g, i); if (i > 11) return this.attic(g, bh, i); const [wall, side, floor, fill] = ROOMS[k], [x, y] = this.pos(i); g.o = [x, y, 0]; g.room = i + 1; g.box(0, 0, -D - .1, W, H, .2, wall); g.box(-W / 2 + .07, 0, -D / 2, .14, H, D, side); g.box(W / 2 - .07, 0, -D / 2, .14, H, D, side); g.box(0, -.07, -D / 2, W, .14, D, floor); g.box(0, H - .12, -D / 2, W, .1, D, side); g.o = [x, y + .07, 0]; fill(g); });
    g.room = 0; g.o = [0, 0, 0]; for (let c = 0; c <= cols; c++) g.box(-bw / 2 + c * W, 0, .06, .2, bh, .16, BR); for (let r = 0; r <= rows; r++) g.box(0, r * H - .1, .09, bw + .3, .2, .22, LT); g.box(0, bh + .1, -D / 2, bw + .5, .28, D + .5, BR); for (let i = 0; i < cols * 4; i++) if (Math.abs(-bw / 2 + .5 + i) > AT.w + .45) g.box(-bw / 2 + .5 + i, bh + .38, .1, .55, .16, .2, LT);
    /* the sign, on top of the attic */
    const sw = cols > 3 ? 7.6 : 8.2, sy = bh + AT.y + AT.h + .02; this.sign = { w: sw, y: sy, h: 1.1 }; g.box(0, sy - .05, .2, sw + .24, 1.22, .16, INK); g.box(0, sy + .03, .29, sw, 1.06, .08, YE);
    /* a step to stand on */ g.box(0, -.34, -.4, bw + .7, .24, D + 1.1, '#8a5bf0');
    this.main = g.mesh(this.mat); this.scene.add(this.main);
  }
  /* the vault: one wide room under the step, with earth on either side */
  vault(g, i) {
    const [wall, side, floor, fill] = ROOMS[ORDER[i]], { w, h, y } = VB; g.room = i + 1; g.o = [0, y, 0];
    g.box(0, 0, -D - .1, w, h, .2, wall); g.box(-w / 2 + .07, 0, -D / 2, .14, h, D, side); g.box(w / 2 - .07, 0, -D / 2, .14, h, D, side); g.box(0, -.07, -D / 2, w, .14, D, floor); g.box(0, h - .12, -D / 2, w, .1, D, side); g.o = [0, y + .07, 0]; fill(g);
    g.room = 0; g.o = [0, 0, 0]; const bw = this.bw + .7, ew = (bw - w) / 2 - .1, eh = -.34 - (y - .3);
    for (const s of [-1, 1]) { g.box(s * (w / 2 + .1 + ew / 2), y - .3, -D / 2 + .05, ew, eh, D + .2, '#3b1d78'); for (let k = 0; k < 7; k++) g.disc(s * (w / 2 + .45 + (k * 37 % 10) / 10 * (ew - .7)), y + .1 + (k * 53 % 9) / 9 * (h - .4), .16, .07 + (k % 3) * .03, '#5a35c8', .04); }
    for (const s of [-1, 1]) g.box(s * w / 2, y, .06, .2, h, .16, '#ff4f94'); g.box(0, y - .1, .09, w + .3, .2, .22, '#ffc9a8'); g.box(0, y - .34, -D / 2, bw, .24, D + .4, '#8a5bf0');
  }
  /* one half of the attic: slanted on its outer side, straight where the two rooms meet, with a flat top for the sign to stand on */
  attic(g, bh, i) {
    const k = ORDER[i], [wall, side, floor, fill] = ROOMS[k], { w, in: dx, h } = AT, y = bh + AT.y, s = i === 12 ? -1 : 1, X0 = s * w / 2, a = Math.atan(dx / h), L = Math.hypot(dx, h), mx = w / 2 - dx / 2; g.room = i + 1; g.o = [X0, y, 0];
    const P = s < 0 ? [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2 + dx, h]] : [[-w / 2, 0], [w / 2, 0], [w / 2 - dx, h], [-w / 2, h]]; g.put(new T.ShapeGeometry(new T.Shape(P.map(p => new T.Vector2(...p)))), g.m(0, 0, -D), wall); g.box(s * mx, h / 2 - L / 2, -D / 2, .14, L, D, side, { z: s * a }); g.box(-s * (w / 2 - .07), 0, -D / 2, .14, h, D, side); g.box(-s * dx / 2, h - .1, -D / 2, w - dx, .1, D, side); g.box(0, -.07, -D / 2, w, .14, D, floor); g.o = [X0, y + .07, 0]; fill(g);
    /* the roof itself, in rows of shingles */
    g.room = 0; g.o = [X0, y, 0]; g.box(s * (mx + .24), h / 2 - L / 2 - .06, -D / 2 + .12, .34, L + .12, D + .3, '#6a34e0', { z: s * a }); for (let n = 0; n < 6; n++) { const q = (n + .5) / 6; g.box(s * (w / 2 - dx * q + .24), h * q - .13, .3, .42, .26, .1, n % 2 ? '#ff4f94' : '#8a5bf0', { z: s * a }); }
    if (s > 0) { g.o = [0, y, 0]; g.box(0, 0, .06, .2, h, .16, '#ff4f94'); g.box(0, -.14, .06, w * 2 + .9, .16, .3, '#ffc9a8'); g.box(0, h - .02, -D / 2 + .1, (w - dx) * 2 + .5, .16, D + .3, '#ffc9a8'); }
  }
  dim(i) { return i === 14 ? { w: VB.w, h: VB.h } : i > 11 ? { w: AT.w, h: AT.h } : { w: W, h: H }; }
  pos(i) { if (i === 14) return [0, VB.y]; if (i > 11) return [(i === 12 ? -.5 : .5) * AT.w, this.bh + AT.y]; return [(i % this.cols - (this.cols - 1) / 2) * W, (this.rows - 1 - Math.floor(i / this.cols)) * H]; }

  /* ---------- views ---------- */
  whole() { const w = this.bw + (this.cols > 3 ? .9 : .75), top = AT.y + AT.h + 1.27, bot = .42 + (ORDER.length > 14 ? .64 - VB.y : 0); return { w, h: this.bh + top + bot, y: (this.bh + top - bot) / 2 }; }
  aspect() { const v = this.whole(); return v.w / v.h; }
  /* the whole building, fitted in a box on the picture */
  home(x, y, w, h) { const v = this.whole(), ppu = Math.min(w / v.w, h / v.h); return { px: 0, py: v.y, cx: x + w / 2, cy: y + h / 2, ppu, dist: 40, flood: 0, f0: FAR, f1: FAR, r: 0, g: 0, b: 0, r2: 0, g2: 0, b2: 0 }; }
  /* one room, everything around it flat */
  room(i, cx, cy, ppu, [top, low], f0 = FAR, f1 = FAR) { const [x, y] = this.pos(i), [r, g, b] = hex(top), [r2, g2, b2] = hex(low); return { px: x, py: y + this.dim(i).h * .47, cx, cy, ppu, dist: 8.5, flood: 1, f0, f1, r, g, b, r2, g2, b2 }; }
  solo(a, b = a) { this.post.uniforms.solo.value.set(a + 2, b + 2); }
  size(w, h, moving) {
    const cap = moving ? [2.6e6, 1.5e6, .8e6][this.slow] : 6e6, d = Math.min(moving ? Math.max(1, Math.min(devicePixelRatio || 1, 2)) : 2, Math.sqrt(cap / (w * h))); if (this.w === w && this.h === h && this.d === d) return; this.w = w; this.h = h; this.d = d; this.r.setPixelRatio(d); this.r.setSize(w, h); const W2 = this.cv.width, H2 = this.cv.height, o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }; this.tC?.dispose(); this.tI?.dispose(); this.tC = new T.WebGLRenderTarget(W2, H2, o); this.tI = new T.WebGLRenderTarget(W2, H2, o); const U = this.post.uniforms; U.tC.value = this.tC.texture; U.tI.value = this.tI.texture; U.R.value.set(W2, H2); U.px.value = d; U.pit.value = 12 * d;
  }
  aim(v, lx = 0, ly = 0) { const c = this.cam, k = v.dist / 40, w = this.w, h = this.h; c.aspect = w / h; c.fov = 2 * Math.atan(h / v.ppu / 2 / v.dist) * 180 / Math.PI; c.position.set(v.px + v.dist * (.014 + .02 * lx), v.py + v.dist * (.021 - .008 * ly) * (1 + (1 - k) * .8), v.dist); c.lookAt(v.px, v.py, 0); c.setViewOffset(w, h, w / 2 - v.cx, h / 2 - v.cy, w, h); c.updateMatrixWorld(); }
  /* where a point of the building lands on the picture */
  spot(x, y, z = .15) { this.aim(this.v); const p = new T.Vector3(x, y, z).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }
  rect(i) { const [x, y] = this.pos(i), { w, h } = this.dim(i), l = i === 12 ? AT.in : 0, r = i === 13 ? AT.in : 0, a = this.spot(x - w / 2 + .1 + l, y + h - .1), b = this.spot(x + w / 2 - .1 - r, y + .1); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }
  signRect() { const s = this.sign, a = this.spot(-s.w / 2, s.y + s.h, .33), b = this.spot(s.w / 2, s.y, .33); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }

  /* ---------- drawing ---------- */
  draw() {
    const v = this.v; if (!this.w || !this.main || !v) return; this.aim(v, ...this.lean); const U = this.post.uniforms, d = this.d; U.flood.value = v.flood; U.flat_.value.set(v.r, v.g, v.b); U.low_.value.set(v.r2, v.g2, v.b2); U.fade.value.set(v.f0 >= FAR ? FAR : v.f0 * d, v.f1 >= FAR ? FAR : v.f1 * d); U.E.value = cl(.5 + v.ppu / 95, .62, 2.1);
    const r = this.r; r.setRenderTarget(this.tC); r.clear(); r.render(this.scene, this.cam); this.scene.overrideMaterial = this.info; r.setRenderTarget(this.tI); r.clear(); r.render(this.scene, this.cam); this.scene.overrideMaterial = null; r.setRenderTarget(null); r.clear(); r.render(this.quad, this.qc);
  }
  show(v) { this.v = v; this.draw(); }
  kick() { if (!this.raf) this.raf = requestAnimationFrame(this.tick); }
  tick(t) {
    this.raf = 0; if (document.hidden) return; const f = this.fl;
    if (f) { f.t0 ??= t; f.n++; const k = cl((t - f.t0) / f.ms); this.v = this.between(f.a, f.b, k, f); this.draw(); if (k >= 1) { const ms = (t - f.t0) / f.n; if (ms > 26 && this.slow < 2) this.slow++; this.fl = null; f.ok(); } else this.kick(); return; }
    const L = this.lean, W2 = this.free && !this.still ? this.want : [0, 0]; L[0] += (W2[0] - L[0]) * .14; L[1] += (W2[1] - L[1]) * .14; this.draw(); if (Math.abs(W2[0] - L[0]) + Math.abs(W2[1] - L[1]) > .004) this.kick();
  }
  between(a, b, k, f) {
    const e = f.ease(k), o = {}, m = (x, y, q) => x + (y - x) * q; for (const n of NUM) o[n] = m(a[n], b[n], e); o.ppu = a.ppu * (b.ppu / a.ppu) ** e; o.dist = a.dist * (b.dist / a.dist) ** e;
    /* travel in a straight line toward the room, instead of swinging past it */
    if (Math.abs(b.ppu / a.ppu - 1) > .25) { const q = (1 / o.ppu - 1 / b.ppu) / (1 / a.ppu - 1 / b.ppu); o.px = m(b.px, a.px, q); o.py = m(b.py, a.py, q); }
    if (f.flood) o.flood = m(a.flood, b.flood, cl((k - f.flood[0]) / (f.flood[1] - f.flood[0]))); for (const n of ['r', 'g', 'b', 'r2', 'g2', 'b2']) { if (!a.flood) o[n] = b[n]; if (!b.flood) o[n] = a[n]; } for (const n of ['f0', 'f1']) if (a[n] >= FAR || b[n] >= FAR) o[n] = FAR; return o;
  }
  /* move from where we are to another view */
  fly(to, ms, ease = inOut, flood) { this.skip(); if (this.still) { this.show(to); return Promise.resolve(); } this.lean = [0, 0]; return new Promise(ok => { this.fl = { a: { ...this.v }, b: to, ms, ease, flood, ok, n: 0 }; clearTimeout(this.guard); this.guard = setTimeout(() => this.skip(), ms + 700); this.kick(); }); }
  skip() { const f = this.fl; if (!f) return; this.fl = null; this.v = f.b; this.draw(); f.ok(); }
}
