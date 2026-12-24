/* Oh-See world engine.
   Draws the street your clients live on. Every client is a building; each theme in worlds.js
   supplies its own sky, buildings, weather and drawing style. Plain WebGL2, no libraries. */
(() => {
'use strict';
const PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;

/* ---------- colour and random ---------- */
const cc = {};
const C = h => cc[h] || (cc[h] = [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)));
const mx = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));
const mul = (a, k) => a.map(v => v * k);
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- matrices (column major) ---------- */
const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(f, asp, n, fr, sx, sy) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, -sx, -sy, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]); },
  ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); },
  look(e, t, u) { let z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nrm(crs(u, z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1]); },
  trs(x, y, z, ry, s) { const c = Math.cos(ry || 0) * (s || 1), n = Math.sin(ry || 0) * (s || 1), k = s || 1; return new Float32Array([c, 0, -n, 0, 0, k, 0, 0, n, 0, c, 0, x, y, z, 1]); }
};
const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/* ---------- materials ---------- */
const MAT = { plain: 0, win: 1, glow: 2, sign: 3, bulb: 4, water: 5, brick: 6, leaf: 7, plank: 8, thatch: 9, stone: 10, snow: 11, road: 12, grass: 13, sand: 14, rock: 15, stripe: 16, far: 17, metal: 18 };

/* ---------- geometry builder ---------- */
class Geo {
  constructor() { this.v = []; this.ix = []; this.n = 0; this.st = []; this.t = [0, 0, 0, 1, 0, 1, 1, 1]; this.id = 31; this.rnd = 0; this.glows = []; this.lights = []; }
  /* run fn with a local origin, turn and scale */
  at(x, y, z, ry, s, fn) {
    if (typeof s === 'function') { fn = s; s = 1; } if (typeof ry === 'function') { fn = ry; ry = 0; s = 1; }
    const p = this.t, k = Array.isArray(s) ? s : [s, s, s], c = Math.cos(ry), n = Math.sin(ry), o = this.pt(x, y, z);
    this.st.push(p); this.t = [o[0], o[1], o[2], p[3] * c - p[4] * n, p[4] * c + p[3] * n, p[5] * k[0], p[6] * k[1], p[7] * k[2]]; fn(this); this.t = this.st.pop();
  }
  pt(x, y, z) { const t = this.t; x *= t[5]; y *= t[6]; z *= t[7]; return [t[0] + x * t[3] + z * t[4], t[1] + y, t[2] - x * t[4] + z * t[3]]; }
  nv(x, y, z) { const t = this.t; return nrm([(x / t[5]) * t[3] + (z / t[7]) * t[4], y / t[6], -(x / t[5]) * t[4] + (z / t[7]) * t[3]]); }
  vx(p, n, c, m, u, v, r) { const q = this.pt(p[0], p[1], p[2]), w = this.nv(n[0], n[1], n[2]); this.v.push(q[0], q[1], q[2], w[0], w[1], w[2], c[0], c[1], c[2], m, this.id, r, u, v); return this.n++; }
  quad(a, b, c, d, col, o) {
    o = o || 0; const n = nrm(crs([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])), m = o.m || 0, r = o.r == null ? this.rnd : o.r, ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
    const uv = o.uv || [a, b, c, d].map(p => az >= ax && az >= ay ? [p[0], p[1]] : ax >= ay ? [p[2], p[1]] : [p[0], p[2]]);
    const i = [a, b, c, d].map((p, k) => this.vx(p, o.n ? o.n[k] : n, o.c4 ? o.c4[k] : col, m, uv[k][0], uv[k][1], r)); this.ix.push(i[0], i[1], i[2], i[0], i[2], i[3]);
  }
  tri(a, b, c, col, o) { o = o || 0; const n = nrm(crs([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])), i = [a, b, c].map((p, k) => this.vx(p, o.n ? o.n[k] : n, col, o.m || 0, p[0], p[1], o.r == null ? this.rnd : o.r)); this.ix.push(...i); }
  box(x0, y0, z0, x1, y1, z1, col, o) {
    o = o || 0; const s = o.skip || '', top = o.top || col, to = o.topM != null ? { ...o, m: o.topM } : o;
    if (!s.includes('f')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, o);
    if (!s.includes('k')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, o);
    if (!s.includes('l')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, o);
    if (!s.includes('r')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, o);
    if (!s.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top, to);
    if (s.includes('B')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, o);
  }
  /* centred box: cx, y0, cz, width, height, depth */
  bx(x, y, z, w, h, d, col, o) { this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, col, o); }
  /* front-facing outline, fanned from a middle point, with thickness */
  slab(pts, z0, z1, col, o) {
    o = o || 0; let cx = 0, cy = 0; pts.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length; if (o.mid) [cx, cy] = o.mid;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; this.tri([cx, cy, z1], [a[0], a[1], z1], [b[0], b[1], z1], col, o); if (z0 !== z1) this.quad([a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], o.edge || col, o.edgeM != null ? { m: o.edgeM } : o); }
  }
  cyl(x, y, z, r0, r1, h, seg, col, o) {
    o = o || 0; const P = (a, r, yy) => [x + Math.cos(a) * r, yy, z + Math.sin(a) * r], sl = (r0 - r1) / (h || 1);
    for (let i = 0; i < seg; i++) { const a = i / seg * 2 * PI, b = (i + 1) / seg * 2 * PI, na = nrm([Math.cos(a), sl, Math.sin(a)]), nb = nrm([Math.cos(b), sl, Math.sin(b)]), u0 = i / seg * r0 * 6.28, u1 = (i + 1) / seg * r0 * 6.28;
      this.quad(P(b, r0, y), P(a, r0, y), P(a, r1, y + h), P(b, r1, y + h), col, { m: o.m, r: o.r, n: o.flat ? 0 : [nb, na, na, nb], uv: [[u1, y], [u0, y], [u0, y + h], [u1, y + h]] });
      if (r1 > .001 && !o.open) this.tri([x, y + h, z], P(b, r1, y + h), P(a, r1, y + h), o.top || col, { m: o.topM != null ? o.topM : o.m }); }
  }
  sph(x, y, z, r, seg, col, o) {
    o = o || 0; const sy = o.sy || 1, y0 = o.from == null ? -1 : o.from, rows = Math.max(3, Math.round(seg * .5 * (1 - y0) / 2)), jit = o.jit || 0, R = o.R || (() => .5);
    const g = []; for (let j = 0; j <= rows; j++) { const s = lerp(y0, 1, j / rows), ph = Math.asin(clamp(s, -1, 1)), row = []; const off = jit ? 0 : 0; for (let i = 0; i <= seg; i++) { const a = i / seg * 2 * PI + off, k = i === seg ? row[0].k : 1 + (R() - .5) * jit; const n = [Math.cos(ph) * Math.cos(a), Math.sin(ph), Math.cos(ph) * Math.sin(a)]; row.push({ p: [x + n[0] * r * k, y + n[1] * r * sy * k, z + n[2] * r * k], n, k }); } g.push(row); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = g[j][i + 1], b = g[j][i], c = g[j + 1][i], d = g[j + 1][i + 1]; this.quad(a.p, b.p, c.p, d.p, col, { m: o.m, r: o.r, n: o.flat ? 0 : [a.n, b.n, c.n, d.n], uv: [[(i + 1) / seg, j / rows], [i / seg, j / rows], [i / seg, (j + 1) / rows], [(i + 1) / seg, (j + 1) / rows]] }); }
  }
  /* thin rod between two points */
  rod(a, b, r, col, o) { const d = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = nrm(crs(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), w = crs(d, u), K = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => [0, 1, 2].map(k => (u[k] * i + w[k] * j) * r)); for (let i = 0; i < 4; i++) { const p = K[i], q = K[(i + 1) % 4], A = (s, k) => [s[0] + k[0], s[1] + k[1], s[2] + k[2]]; this.quad(A(a, p), A(a, q), A(b, q), A(b, p), col, o); } }
  /* soft light: kind 0 halo, 1 pool on the ground, 2 long reflection on wet ground, 3 sparkle, 4 smoke */
  glow(x, y, z, size, col, kind, sy) { const p = this.pt(x, y, z); this.glows.push(p[0], p[1], p[2], size, col[0], col[1], col[2], kind || 0, (this.glows.length * .137) % 1, sy || 1); }
  light(x, y, z, r, col) { this.lights.push({ p: this.pt(x, y, z), r, c: col }); }
}

/* ---------- shaders ---------- */
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
vec3 hex(int h){return pow(vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.,vec3(2.2));}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
float star(vec2 q,float th){vec2 f=fract(q)-.5;float h=h21(floor(q));return step(th,h)*smoothstep(.4,.05,length(f-(vec2(fract(h*71.),fract(h*37.))-.5)*.4));}`;
const VS_GEO = `#version 300 es
in vec3 aP,aN,aC;in vec3 aM;in vec2 aU;uniform mat4 uVP,uM,uLS;uniform float uT;
out vec3 vP,vN,vC;out vec2 vU;out vec4 vS;flat out vec3 vM;
void main(){vec3 p=(uM*vec4(aP,1.)).xyz,n=normalize(mat3(uM)*aN);
 if(aM.x==7.){float s=sin(uT*1.1+p.x*.6+p.z*.4)+.5*sin(uT*2.3+p.x*1.7);p.x+=s*.035*max(p.y-1.,0.);}
 vP=p;vN=n;vC=aC;vM=aM;vU=aU;vS=uLS*vec4(p+n*.05,1.);gl_Position=uVP*vec4(p,1.);}`;
const VS_SH = `#version 300 es
in vec3 aP;uniform mat4 uLS;void main(){gl_Position=uLS*vec4(aP,1.);}`;
const FS_SH = `#version 300 es
precision highp float;void main(){}`;
const FS_GEO = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vP,vN,vC;in vec2 vU;in vec4 vS;flat in vec3 vM;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform sampler2D uAtlas;uniform sampler2DShadow uSh;
uniform vec3 uSun,uSunC,uSkyC,uGndC,uFogC,uFogC2,uEye;uniform vec3 uFog;
uniform float uT,uLit[12],uNight,uSignE,uWet,uExp;uniform int uNL;uniform vec4 uL[14];uniform vec3 uLC[14];
${NOISE}
float shd(vec3 q){vec3 c=q*.5+.5;if(any(lessThan(c.xy,vec2(0)))||any(greaterThan(c.xy,vec2(1)))||c.z>1.)return 1.;float s=0.;
 for(int i=0;i<8;i++){float a=float(i)*2.4+.4,r=sqrt(float(i)+.5)*.62;s+=texture(uSh,vec3(c.xy+vec2(cos(a),sin(a))*r/2048.*1.9,c.z-.0012));}return s/8.;}
vec3 refl(vec3 R){return mix(uFogC,uSkyC*1.2,clamp(R.y*1.4,0.,1.));}
void main(){
 int m=int(vM.x+.5),id=int(vM.y+.5);float rnd=vM.z;vec3 N=normalize(vN),V=normalize(uEye-vP);if(!gl_FrontFacing)N=-N;
 vec3 al=vC,em=vec3(0);float sp=0.,gl=30.,wrap=0.,flagv=0.;
 if(m==1){float lit=step(rnd,id<12?uLit[id]:.5);vec2 u=vU;
  if(lit>.5){vec3 w=mix(vec3(1.,.36,.09),vec3(1.,.56,.2),fract(rnd*7.3));float cur=smoothstep(.45+.3*fract(rnd*3.7),.98,abs(u.x-.5)*2.);
   float ob=smoothstep(.02,.0,u.y-.14-.12*fract(rnd*5.1)*step(.35,fract(u.x*1.7+rnd*9.)));em=w*(.75+.75*u.y)*(1.-.5*cur)*(1.-.55*ob)*uNight;al=vec3(.03);}
  else{al=vec3(.02,.03,.045);em=refl(reflect(-V,N))*.45*(.7+.5*u.y);}sp=.6;gl=90.;}
 else if(m==2)em=vC*uNight*1.5;
 else if(m==3){vec4 t=texture(uAtlas,vU);al=pow(t.rgb,vec3(2.2));em=al*uSignE;flagv=.25;}
 else if(m==4){float tw=.35+.65*smoothstep(.2,.8,sin(uT*3.+rnd*39.)*.5+.5);em=vC*tw*2.2;al=vC*.2;}
 else if(m==5){vec2 q=vP.xz*vec2(.35,.8);float a=fbm(q+vec2(uT*.12,uT*.2)),b=fbm(q*1.7-vec2(uT*.1,.0));N=normalize(vec3((a-.5)*.7,1.,(b-.5)*.7));float fr=pow(1.-max(dot(N,V),0.),3.);al=vC*(.8+.5*a);em=refl(reflect(-V,N))*(.15+.6*fr);sp=1.4;gl=120.;}
 else if(m==6){vec2 b=vU/vec2(.6,.2);float r=floor(b.y);b.x+=mod(r,2.)*.5;vec2 f=fract(b);float hb=h21(floor(b)+rnd*17.),fd=1.-smoothstep(.2,.65,fwidth(vU.y)/.2);
  float mo=max(1.-smoothstep(.02,.07,f.x),1.-smoothstep(.06,.17,f.y));al*=mix(1.,.8+.38*hb,fd);al=mix(al,al*1.35+.012,mo*.6*fd);al*=.88+.24*vn(vU*.7);}
 else if(m==7){wrap=.45;al*=.75+.5*vn(vP.xy*2.+vP.z*2.);}
 else if(m==8){float r=vU.y/.44,f=fract(r),fd=1.-smoothstep(.15,.6,fwidth(r));al*=mix(1.,.82+.36*h21(vec2(floor(r),floor(rnd*50.))),fd);al*=1.-.45*fd*(1.-smoothstep(.0,.16,f));al*=.86+.28*vn(vU*vec2(.8,14.));}
 else if(m==9){float r=vU.y/.34;float x=vU.x/.3+mod(floor(r),2.)*.5;float f=fract(r),h=h21(vec2(floor(x),floor(r))),fd=1.-smoothstep(.2,.7,fwidth(r));al*=mix(1.,.72+.5*h,fd);al*=1.-.4*fd*(1.-smoothstep(0.,.22,f));al*=.85+.3*vn(vU*vec2(9.,1.4));}
 else if(m==10){vec2 b=vU/vec2(1.05,.5);float r=floor(b.y);b.x+=mod(r,2.)*.5;vec2 f=fract(b);float fd=1.-smoothstep(.1,.5,fwidth(vU.y)/.5);float mo=max(1.-smoothstep(.0,.03,f.x),1.-smoothstep(.0,.06,f.y));al*=mix(1.,.93+.14*h21(floor(b)+rnd),fd);al*=1.-.3*mo*fd;al*=.9+.2*fbm(vU*.9+rnd);}
 else if(m==11){al*=.95+.08*vn(vP.xz*1.6);float g=h21(floor(vP.xz*26.)+floor(vP.y*20.));em+=vec3(1.)*step(.9965,g)*pow(max(sin(uT*1.3+g*900.),0.),8.)*.8*uNight;wrap=.25;}
 else if(m==12){float a=fbm(vP.xz*vec2(.35,.9));al*=.75+.5*a+.2*vn(vP.xz*9.);float pu=smoothstep(.46,.62,a)*uWet;N=normalize(mix(N,vec3((vn(vP.xz*3.+uT*.2)-.5)*.05,1.,0.),pu));em=refl(reflect(-V,N))*pu*(.12+.5*pow(1.-max(dot(N,V),0.),3.));al*=1.-.4*pu;sp=.9*uWet;gl=40.;}
 else if(m==13){float a=fbm(vP.xz*.55),b=vn(vP.xz*vec2(16.,7.));al*=.62+.6*a+.3*b;al=mix(al,al*vec3(1.25,1.12,.55),smoothstep(.5,.75,vn(vP.xz*.23+9.))*.6);wrap=.25;}
 else if(m==14){float a=fbm(vP.xz*vec2(.8,1.9));al*=.86+.26*a+.06*vn(vP.xz*24.);}
 else if(m==15){float a=fbm(vP.xz*.5),b=fbm(vP.xz*2.2);N=normalize(N+vec3(b-.5,0.,vn(vP.xz*2.2+4.)-.5)*.7);al*=.6+.6*a+.3*b;}
 else if(m==16){al=mod(floor(vU.x/.52+.5),2.)<1.?vC:vec3(.86,.83,.76);}
 else if(m==17){vec2 g=vU/vec2(1.05,1.35),f=fract(g);float hw=h21(floor(g)+floor(rnd*97.)),fd=1.-smoothstep(.25,.9,fwidth(g.x)+fwidth(g.y));float w=smoothstep(.2,.26,f.x)*smoothstep(.8,.74,f.x)*smoothstep(.22,.28,f.y)*smoothstep(.8,.74,f.y);float L=id<12?uLit[id]*.8:.34;float on=step(hw,L);vec3 wc=mix(vec3(1.,.42,.12),vec3(1.,.74,.42),fract(hw*17.));if(abs(N.y)<.5){al=mix(al,al*.35,w*fd);em=wc*(on*w*fd+.18*L*(1.-fd))*uNight;}}
 else if(m==18){sp=1.2;gl=60.;em=refl(reflect(-V,N))*al*.9;}
 float nl=dot(N,uSun);float d=max(mix(nl,1.,wrap)*1.,0.)*(nl>-.3||wrap>0.?1.:0.);float s=nl>0.||wrap>0.?shd(vS.xyz/vS.w):0.;
 float ao=(m==11||m==12||m==13||m==14||m==15||m==5)?1.:mix(.5,1.,smoothstep(-.1,1.7,vP.y));
 vec3 L=uSunC*d*s+mix(uGndC,uSkyC,N.y*.5+.5)*ao;
 for(int i=0;i<uNL;i++){vec3 q=uL[i].xyz-vP;float r=length(q);float at=max(1.-r/uL[i].w,0.);L+=uLC[i]*at*at*(.25+.75*max(dot(N,q/r),0.));}
 vec3 col=al*L+em;vec3 H=normalize(uSun+V);col+=uSunC*s*sp*pow(max(dot(N,H),0.),gl)*.35;
 float ds=length(uEye-vP);float f=1.-exp(-pow(max(ds-uFog.y,0.)*uFog.x,1.35));f*=exp(-max(vP.y,0.)*uFog.z);
 col=mix(col,mix(uFogC,uFogC2,clamp(vP.x*.02+.5,0.,1.)),clamp(f,0.,1.));
 col=1.-exp(-col*uExp);o0=vec4(pow(col,vec3(1./2.2)),1.);o1=vec4(N.xy*.5+.5,(float(id)+.5)/32.,flagv+float(N.z>0.)*.5);}`;
const VS_FS = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,1.,1.);}`;
const FS_SKY = src => `#version 300 es
precision highp float;precision highp int;in vec2 uv;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform mat4 uIVP;uniform vec3 uEye;uniform float uT,uAsp,uExp;
${NOISE}
${src}
void main(){vec4 p=uIVP*vec4(uv*2.-1.,1.,1.);vec3 d=normalize(p.xyz/p.w-uEye);vec3 c=sky(d,uv);c=1.-exp(-c*uExp);o0=vec4(pow(max(c,0.),vec3(1./2.2)),1.);o1=vec4(.5,.5,1.,0.);}`;
const VS_GL = `#version 300 es
in vec4 aA;in vec4 aB;in vec2 aD;uniform mat4 uVP;uniform vec3 uR,uU,uEye;uniform float uT;out vec2 q;out vec4 col;flat out float kd;
void main(){vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);q=c;kd=aB.w;vec3 p=aA.xyz;float s=aA.w;float a=1.;
 if(kd==1.){p+=vec3(c.x*s,0.,c.y*s*aD.y);}
 else if(kd==2.){vec3 f=normalize(vec3(uEye.x-p.x,0.,uEye.z-p.z));vec3 r=vec3(f.z,0.,-f.x);p+=r*c.x*s*.32+f*(c.y+.7)*s*aD.y;}
 else if(kd==4.){float l=fract(uT*.09+aD.x);p.y+=l*s*3.2;p.x+=sin(l*5.+aD.x*30.)*s*.5+l*s*.9;float z=s*(.35+l*1.1);p+=(uR*c.x+uU*c.y)*z;a=smoothstep(0.,.15,l)*(1.-l)*(1.-l);}
 else p+=(uR*c.x+uU*c.y)*s;
 if(kd==0.)a=.88+.12*sin(uT*(1.5+aD.x*3.)+aD.x*50.);
 if(kd==3.)a=pow(max(sin(uT*(.6+aD.x)+aD.x*60.),0.),6.);
 col=vec4(aB.rgb*a,a);gl_Position=uVP*vec4(p,1.);}`;
const FS_GL = `#version 300 es
precision highp float;in vec2 q;in vec4 col;flat in float kd;uniform sampler2D uD;uniform vec2 uRes;out vec4 o;
void main(){float z=texelFetch(uD,ivec2(gl_FragCoord.xy),0).r;float r=length(q);float a;
 if(kd==3.){a=max(0.,1.-abs(q.x)*abs(q.y)*60.)*pow(max(1.-r,0.),2.);}else if(kd==2.){a=pow(max(1.-abs(q.x),0.),2.)*pow(max(1.-abs(q.y),0.),1.2);}
 else a=pow(max(1.-r,0.),kd==1.?1.6:2.4);
 if(gl_FragCoord.z>z+(kd==1.||kd==2.?.0004:.0000))a*=0.;o=vec4(col.rgb*a,0.);}`;
const VS_PT = `#version 300 es
in vec4 aR;uniform mat4 uVP;uniform vec3 uMin,uSize,uEye;uniform vec4 uPv;uniform float uT,uPx,uPs;out vec4 r;out float fa;
void main(){vec3 p=uMin+aR.xyz*uSize;float sp=uPv.x*(.6+.8*aR.w);p.y=uMin.y+mod(aR.y*uSize.y-uT*sp,uSize.y);p.x+=sin(uT*(.4+aR.w)+aR.x*40.)*uPv.y+uT*uPv.z*(.5+aR.w);p.x=uMin.x+mod(p.x-uMin.x,uSize.x);p.z+=cos(uT*(.3+aR.w*.6)+aR.z*40.)*uPv.y;
 vec4 c=uVP*vec4(p,1.);gl_Position=c;gl_PointSize=clamp(uPs*uPx*(.5+aR.w)/c.w,1.,64.*uPx/900.+18.);r=aR;fa=smoothstep(0.,.08,(p.y-uMin.y)/uSize.y)*smoothstep(1.,.9,(p.y-uMin.y)/uSize.y)*smoothstep(1.5,5.,c.w);}`;
const FS_PT = `#version 300 es
precision highp float;in vec4 r;in float fa;uniform sampler2D uD;uniform float uT,uKind;uniform vec3 uC1,uC2,uC3;out vec4 o;
void main(){float z=texelFetch(uD,ivec2(gl_FragCoord.xy),0).r;if(gl_FragCoord.z>z)discard;vec2 q=gl_PointCoord*2.-1.;float a;vec3 c=r.x<.34?uC1:r.x<.67?uC2:uC3;
 if(uKind<.5){a=smoothstep(1.,.25,length(q));}
 else if(uKind<1.5){float t=uT*(1.+r.w*2.)+r.z*20.;q=mat2(cos(t),sin(t),-sin(t),cos(t))*q;q.y*=1.2+1.6*abs(sin(t*.7+r.y*9.));a=smoothstep(.95,.8,length(q*vec2(1.,1.7)));c*=.85+.3*q.x;}
 else if(uKind<2.5){float t=uT*(1.4+r.w*2.)+r.z*20.;q=mat2(cos(t),sin(t),-sin(t),cos(t))*q;q.y*=1.+1.4*abs(sin(t*.8+r.y*9.));float w=.52*(1.-q.x*q.x)*(1.-.35*q.x);a=smoothstep(w,w-.12,abs(q.y));c*=.75+.35*smoothstep(.0,.08,abs(q.y));}
 else if(uKind<3.5){a=smoothstep(1.,0.,length(q));a=a*a*(.3+.7*pow(max(sin(uT*(.5+r.w)+r.x*50.),0.),3.));}
 else if(uKind<4.5){a=step(length(q),.8);}
 else {a=step(max(abs(q.x),abs(q.y)),.7);}
 a*=fa;o=vec4(c*a,uKind>2.5&&uKind<3.5?0.:a);}`;
/* glass domes and other see-through shells */
const VS_GS = `#version 300 es
in vec3 aP,aN,aC;in vec3 aM;in vec2 aU;uniform mat4 uVP;out vec3 vP,vN,vC;void main(){vP=aP;vN=aN;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const FS_GS = `#version 300 es
precision highp float;in vec3 vP,vN,vC;uniform sampler2D uD;uniform vec3 uEye,uSun,uSkyC,uFogC;uniform float uT;out vec4 o;
void main(){float z=texelFetch(uD,ivec2(gl_FragCoord.xy),0).r;if(gl_FragCoord.z>z)discard;vec3 N=normalize(vN),V=normalize(uEye-vP);float nv=abs(dot(N,V));float fr=pow(1.-nv,1.9);
 vec3 R=reflect(-V,N);float sp=pow(max(dot(R,normalize(vec3(-.45,.75,.6))),0.),70.)+.5*pow(max(dot(R,normalize(vec3(.6,.35,.7))),0.),140.);float win=smoothstep(.93,.96,dot(N,normalize(vec3(-.52,.55,.66))))*.5;
 vec3 c=vC*(.1+fr*1.1)+vec3(1.)*(sp*1.1+win*.6);float a=clamp(.045+fr*.72+sp*.9+win*.42,0.,1.);o=vec4(pow(c,vec3(1./2.2))*a,a);}`;
const FS_DN = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D uA;uniform vec2 uPx;uniform float uTh;out vec4 o;
void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*uPx;c+=texture(uA,uv+d).rgb;}c*=.25;if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,1.,l);}o=vec4(c,1.);}`;
const FS_BL = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D uA;uniform vec2 uPx;out vec4 o;
void main(){vec3 c=texture(uA,uv).rgb*.196;vec2 d=uPx;c+=(texture(uA,uv+d*1.41).rgb+texture(uA,uv-d*1.41).rgb)*.297;c+=(texture(uA,uv+d*3.29).rgb+texture(uA,uv-d*3.29).rgb)*.0945;c+=(texture(uA,uv+d*5.18).rgb+texture(uA,uv-d*5.18).rgb)*.0104;o=vec4(c,1.);}`;
const FS_PO = src => `#version 300 es
precision highp float;precision highp int;in vec2 uv;out vec4 o;
uniform sampler2D uA,uN,uD,uB,uF;uniform vec2 uRes;uniform float uT,uBlur,uPx,uDim;uniform vec2 uNF,uFoc;
${NOISE}
float ld(vec2 p){float z=texture(uD,p).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
int idAt(vec2 p){return int(texture(uN,p).z*32.);}
bool isSky(vec2 p){return texture(uN,p).z>.995;}
bool isSign(vec2 p){float w=texture(uN,p).w;return w>.6&&w<.9;}
float edge(vec2 p,float w){vec2 d=w/uRes;float a=ld(p);vec4 n=texture(uN,p);float e=0.;
 for(int i=0;i<4;i++){vec2 k=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);vec2 q=p+k*d;float b=ld(q);vec4 m=texture(uN,q);e=max(e,smoothstep(.02,.07,abs(a-b)/min(a,b)));e=max(e,smoothstep(.22,.6,length(m.xy-n.xy)));e=max(e,step(.02,abs(m.z-n.z))*.9);}return e;}
vec3 scene(vec2 p){return texture(uA,p).rgb;}
float grain(vec2 p){return h21(p*uRes+fract(uT)*91.7)-.5;}
${src}
void main(){vec3 c=post(uv,scene(uv));vec3 f=texture(uF,uv).rgb;f=mix(vec3(lum(f)),f,1.1);float bk=uBlur*smoothstep(uFoc.x,uFoc.y,1.-uv.y);c=mix(c,f,bk);c*=mix(1.,uDim,bk/max(uBlur,.001));o=vec4(c+(h21(uv*uRes+3.)-.5)/255.,1.);}`;

/* ---------- engine ---------- */
function create(cv, opts) {
  opts = opts || {}; const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.keep }); if (!gl) return null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  /* no working graphics card: hold still pictures instead of animating, so taps stay quick */
  const soft = !opts.trust && (() => { try { const x = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); } catch (e) { return false; } })();
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const ATTR = ['aP', 'aN', 'aC', 'aM', 'aU'];
  function prog(v, f, at) { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); (at || ATTR).forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const m = gl.getShaderInfoLog(b) || gl.getShaderInfoLog(a) || gl.getProgramInfoLog(p); console.error('shader', m); throw new Error('shader: ' + m); }
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const x = gl.getActiveUniform(p, i), k = x.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, x.name); } return { p, u }; }
  let P, themeP = {}, skyP = null, postP = null;
  const quadVAO = gl.createVertexArray();
  let T = null, mesh = null, glass = null, glowB = null, ptB = null, atlas = null, shadowT = null, shadowF = null, LS = null, movers = [];
  let W = 0, H = 0, dpr = 1, q = soft ? .7 : 1, targets = null, clients = [], next = -1, dead = false;
  const cam = { tx: 0, ty: 5, tz: 0, yaw: 0, pitch: .12, d: 40, fov: .56, sx: 0, sy: 0, blur: 0, dim: 1 }, goal = { ...cam }; let settled = false, first = true;
  let view = 'home', viewI = 0, pan = null, rect = null, foc = null, softV = 0, sparkT = 0, ptr = { x: 0, y: 0, ex: 0, ey: 0 }, meek = { x: 0, y: 9, z: 4, gx: 0, gy: 9, gz: 4, s: 1 }, trail = [];
  let force = null, raf = 0, last = 0, time = soft ? 13 : 0, lite = soft ? 2 : 0, chained = false, heavy = 0, paused = false, hidden = false, quiet = false, lastPan = 0, slow = 0, vp = null, eye = [0, 0, 0], basis = null, needs = true, idleAt = 0;

  function init() {
    P = { geo: prog(VS_GEO, FS_GEO), sh: prog(VS_SH, FS_SH), gl: prog(VS_GL, FS_GL, ['aA', 'aB', 'aD']), pt: prog(VS_PT, FS_PT, ['aR']), gs: prog(VS_GS, FS_GS), dn: prog(VS_FS, FS_DN, []), bl: prog(VS_FS, FS_BL, []) }; themeP = {};
    shadowT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shadowT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    shadowF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowT, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    atlas = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  }
  const tex = (w, h, ifmt, filt) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, ifmt, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const fbo = (...cols) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); cols.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(cols.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  function freeTargets() { if (!targets) return; targets.t.forEach(t => gl.deleteTexture(t)); targets.f.forEach(f => gl.deleteFramebuffer(f)); targets.r.forEach(r => gl.deleteRenderbuffer(r)); targets = null; }
  function makeTargets(w, h) {
    freeTargets(); const S = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), a = tex(w, h, gl.RGBA8, gl.LINEAR), n = tex(w, h, gl.RGBA8, gl.NEAREST), d = tex(w, h, gl.DEPTH_COMPONENT24, gl.NEAREST), f = fbo(a, n); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
    let ms = null, r = [], r0 = null, r1 = null, d0 = null, d1 = null; const only = fbo(a);
    if (S > 1 && !opts.noMSAA) { const rb = fm => { const b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, fm, w, h); r.push(b); return b; }; const c0 = rb(gl.RGBA8), c1 = rb(gl.RGBA8), dp = rb(gl.DEPTH_COMPONENT24); ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, c1); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dp); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteFramebuffer(ms); ms = null; } }
    const w4 = Math.max(2, w >> 2), h4 = Math.max(2, h >> 2), w8 = Math.max(2, w >> 3), h8 = Math.max(2, h >> 3);
    const b0 = tex(w4, h4, gl.RGBA8, gl.LINEAR), b1 = tex(w4, h4, gl.RGBA8, gl.LINEAR), f0 = tex(w8, h8, gl.RGBA8, gl.LINEAR), f1 = tex(w8, h8, gl.RGBA8, gl.LINEAR);
    targets = { w, h, w4, h4, w8, h8, a, n, d, ms, main: f, only, b0, b1, f0, f1, fb0: fbo(b0), fb1: fbo(b1), ff0: fbo(f0), ff1: fbo(f1), t: [a, n, d, b0, b1, f0, f1], r, f: [f, only, ms].filter(Boolean) }; targets.f.push(targets.fb0, targets.fb1, targets.ff0, targets.ff1);
  }
  function size() {
    W = force ? force.w : cv.clientWidth || innerWidth; H = force ? force.h : cv.clientHeight || innerHeight; dpr = force ? 1 : Math.min(devicePixelRatio || 1, opts.maxDpr || 2); const cap = opts.maxPx || 2.6e6; let s = force ? 1 : dpr * q; const px = W * H * s * s; if (px > cap) s *= Math.sqrt(cap / px); if (goal.blur > .9 && cam.blur > .97 && !foc) s *= .5;
    const w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } if (!targets || targets.w !== w || targets.h !== h) makeTargets(w, h); return s;
  }
  const buf = (d, t) => { const b = gl.createBuffer(); gl.bindBuffer(t || gl.ARRAY_BUFFER, b); gl.bufferData(t || gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  function upload(g) {
    const a = gl.createVertexArray(); gl.bindVertexArray(a); const vb = buf(new Float32Array(g.v)), ib = buf(new Uint32Array(g.ix), gl.ELEMENT_ARRAY_BUFFER), S = 56; [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 3, 36], [4, 2, 48]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, S, o); }); gl.bindVertexArray(null);
    return { a, n: g.ix.length, free() { gl.deleteVertexArray(a); gl.deleteBuffer(vb); gl.deleteBuffer(ib); } };
  }
  function atlasDraw() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 2048; const x = c.getContext('2d'), rows = 8, h = 256; const all = clients.concat([{ name: 'New client', lot: 1 }]);
    all.slice(0, rows).forEach((k, i) => { x.save(); x.beginPath(); x.rect(0, i * h, 1024, h); x.clip(); x.translate(0, i * h); T.sign(x, k, 1024, h, i); x.restore(); });
    gl.bindTexture(gl.TEXTURE_2D, atlas); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  function build() {
    if (!T) return; [mesh, glass].forEach(m => m && m.free()); movers.forEach(m => m.mesh.free()); if (glowB) { gl.deleteBuffer(glowB.b); gl.deleteVertexArray(glowB.a); } if (ptB) { gl.deleteBuffer(ptB.b); gl.deleteVertexArray(ptB.a); } glass = null; movers = [];
    const g = new Geo(), gs = new Geo(), R = rng(T.seed || 7), n = clients.length, gap = T.gap || 9.2, xs = []; for (let i = 0; i <= n; i++) xs.push((i - n / 2) * gap); g.gs = gs;
    const mv = []; const ctx = { g, gs, R, xs, n, clients, next, C, mx, mul, MAT, uv: (i, asp) => { const a = i / 8 + .0012, b = (i + 1) / 8 - .0012, f = Math.min(1, (asp || 4) / 4) / 2; return [[.5 - f, b], [.5 + f, b], [.5 + f, a], [.5 - f, a]]; }, mover(fn, path) { const m = new Geo(); fn(m); mv.push([m, path]); } };
    T.build(ctx); mesh = upload(g); if (gs.n) glass = upload(gs); movers = mv.map(([m, path]) => ({ mesh: upload(m), path, gl: m.glows }));
    T._xs = xs; T._lights = g.lights.slice(0, 14);
    { const a = gl.createVertexArray(); gl.bindVertexArray(a); const b = buf(new Float32Array(g.glows.length ? g.glows : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0])); [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([i, k, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); glowB = { a, b, n: g.glows.length / 10 }; }
    { const pn = (T.parts && T.parts.n) || 0, d = new Float32Array(Math.max(1, pn) * 4), r = rng(99); for (let i = 0; i < d.length; i++) d[i] = r(); const a = gl.createVertexArray(); gl.bindVertexArray(a); const b = buf(d); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null); ptB = { a, b, n: pn }; }
    /* the scenery doesn't move, so its shadows are drawn once */
    const sd = nrm(T.sun), ex = Math.max(24, (n + 1) * gap / 2 + 8), top = T.top || 24; LS = M.mul(M.ortho(-ex, ex, -ex * .75, ex * .75, 1, 120), M.look([sd[0] * 55, sd[1] * 55 + top * .25, sd[2] * 55], [0, top * .25, 0], [0, 1, 0]));
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowF); gl.viewport(0, 0, 2048, 2048); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.useProgram(P.sh.p); gl.uniformMatrix4fv(P.sh.u.uLS, false, LS); gl.bindVertexArray(mesh.a); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindVertexArray(null);
    atlasDraw(); needs = true;
  }
  function useTheme() {
    const k = T.id; if (!themeP[k]) themeP[k] = { sky: prog(VS_FS, FS_SKY(T.sky), []), post: prog(VS_FS, FS_PO(T.post), []) }; skyP = themeP[k].sky; postP = themeP[k].post;
  }

  /* ---------- camera ---------- */
  function aim() {
    if (!T || !T._xs) return; W = force ? force.w : cv.clientWidth || innerWidth || 1; H = force ? force.h : cv.clientHeight || innerHeight || 1; const xs = T._xs, n = clients.length, asp = W / H, wide = asp > 1.05 && !force, V = Object.assign({ yaw: 0, pitch: .1, fov: .5, y: 5.4, hh: 7.2, one: 5.6 }, T.cam), r = rect || { l: 0, t: 0, r: 1, b: 1 };
    const rw = Math.max(.15, r.r - r.l), rh = Math.max(.15, r.b - r.t), cx = (r.l + r.r) - 1, cy = 1 - (r.t + r.b), tan = Math.tan(V.fov / 2); let t = { tx: 0, ty: V.y, tz: 0, yaw: V.yaw, pitch: V.pitch, fov: V.fov, sx: cx, sy: cy, blur: 0, dim: 1 };
    const fit = (hw, hh) => Math.max(hh / (rh * tan), hw / (rw * asp * tan));
    const nY = i => { if (!T.eye || wide) return null; const a = clamp(Math.floor(i), 0, n), b = Math.min(n, a + 1); return lerp(T.eye(a, n), T.eye(b, n), i - a); };
    const nX = i => { const a = clamp(Math.floor(i), 0, n), b = Math.min(n, a + 1); return lerp(xs[a], xs[b], i - a); };
    if (view === 'home') { if (wide) { t.tx = (xs[0] + xs[n]) / 2; t.ty = V.wy || V.y; t.d = fit((xs[n] - xs[0]) / 2 + V.one * .92, V.wh || V.hh); } else { const at = pan == null ? Math.max(0, next) : pan, ey = nY(at); t.tx = nX(at); if (ey != null) t.ty = ey; t.d = fit(V.one, V.hs || V.hh); } }
    else if (view === 'clients') { if (wide) { t.tx = pan == null ? (xs[0] + xs[n]) / 2 : nX(pan); t.d = fit((xs[n] - xs[0]) / 2 + V.one * 1.1, V.wh || V.hh * .9); t.pitch = V.pitch * .5; t.ty = V.wy || V.y * .92; } else { const at = pan == null ? 0 : pan, ey = nY(at); t.tx = nX(at); if (ey != null) t.ty = ey; t.d = fit(V.one * .92, (V.hs || V.hh) * .94); t.pitch = V.pitch * .6; } }
    else if (view === 'client') { const sg = T.signAt ? T.signAt(viewI) : [3.5, .4]; t.tx = nX(viewI) + (sg[4] || 0); t.ty = sg[0]; t.tz = sg[1]; t.pitch = V.pitch * .5; t.d = Math.max((sg[2] || 5.4) / ((wide ? .3 : .66) * 2 * tan * asp), (sg[3] || 1.6) / (rh * 2 * tan) * 1.5); t.blur = 1; t.dim = T.dim || 1; }
    else if (view === 'calendar') { t.tx = 0; t.ty = V.y + 13; t.pitch = -.16; t.d = 44; t.blur = 1; t.dim = T.dim || 1; }
    else if (view === 'todo') { t.tx = nX(Math.max(0, next)) + 3; t.ty = 2.4; t.d = 15; t.pitch = .05; t.yaw = V.yaw + .5; t.blur = 1; t.dim = T.dim || 1; }
    else if (view === 'meeks') { t.tx = nX(n / 2) - 4; t.ty = 6.5; t.d = 19; t.yaw = V.yaw - .55; t.blur = 1; t.dim = (T.dim || 1) * .92; }
    else { t.tx = 4; t.ty = V.y + 3; t.d = 66; t.pitch = V.pitch + .22; t.yaw = V.yaw + .25; t.blur = 1; t.dim = T.dim || 1; }
    if (view === 'home' || view === 'clients') { t.blur = softV; t.dim = lerp(1, T.dim || 1, softV); }
    if (T.views && T.views[view]) Object.assign(t, T.views[view](t, { wide, xs, nX, viewI, next: Math.max(0, next), n }));
    Object.assign(goal, t); if (first || lite > 1) { Object.assign(cam, goal); first = false; } settled = false; needs = true;
    const ni = view === 'client' ? viewI : view === 'clients' && pan != null ? Math.round(pan) : next; const s = T.meek ? T.meek(ni < 0 ? 0 : ni, xs) : [xs[Math.max(0, ni)], V.y + 6.4, 3]; if (!sparkT) { meek.gx = s[0]; meek.gy = s[1]; meek.gz = s[2]; } meek.on = ni >= 0;
  }
  function camera(dtm) {
    const k = 1 - Math.exp(-dtm * 3.6), kp = 1 - Math.exp(-dtm * (pan != null && (view === 'home' || view === 'clients') ? 14 : 3.6)); let mv = 0;
    for (const a in goal) { const kk = a === 'tx' ? kp : k, v = (goal[a] - cam[a]) * kk; cam[a] += v; mv += Math.abs(v) * (a === 'd' ? .1 : 1); } settled = mv < .0006;
    ptr.x += (ptr.ex - ptr.x) * k * .7; ptr.y += (ptr.ey - ptr.y) * k * .7; const live = 1 - cam.blur, dr = reduced.matches ? 0 : 1, yaw = cam.yaw + (ptr.x * .05 + Math.sin(time * .11) * .018 * dr) * live, pitch = cam.pitch + (ptr.y * .018 + Math.sin(time * .083 + 1) * .006 * dr) * live;
    eye = [cam.tx + Math.sin(yaw) * Math.cos(pitch) * cam.d, cam.ty + Math.sin(pitch) * cam.d, cam.tz + Math.cos(yaw) * Math.cos(pitch) * cam.d]; if (eye[1] < .6) eye[1] = .6; const nr = Math.max(.5, cam.d * .06), fr = T.far || 420; const V = M.look(eye, [cam.tx, cam.ty, cam.tz], [0, 1, 0]), Pm = M.persp(cam.fov, W / H, nr, fr, cam.sx, cam.sy); vp = M.mul(Pm, V); basis = { r: [V[0], V[4], V[8]], u: [V[1], V[5], V[9]], n: nr, f: fr };
  }
  const inv = m => { const o = new Float32Array(16), a = m, b = []; b[0] = a[0] * a[5] - a[1] * a[4]; b[1] = a[0] * a[6] - a[2] * a[4]; b[2] = a[0] * a[7] - a[3] * a[4]; b[3] = a[1] * a[6] - a[2] * a[5]; b[4] = a[1] * a[7] - a[3] * a[5]; b[5] = a[2] * a[7] - a[3] * a[6]; b[6] = a[8] * a[13] - a[9] * a[12]; b[7] = a[8] * a[14] - a[10] * a[12]; b[8] = a[8] * a[15] - a[11] * a[12]; b[9] = a[9] * a[14] - a[10] * a[13]; b[10] = a[9] * a[15] - a[11] * a[13]; b[11] = a[10] * a[15] - a[11] * a[14]; const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
    o[0] = (a[5] * b[11] - a[6] * b[10] + a[7] * b[9]) * d; o[1] = (a[2] * b[10] - a[1] * b[11] - a[3] * b[9]) * d; o[2] = (a[13] * b[5] - a[14] * b[4] + a[15] * b[3]) * d; o[3] = (a[10] * b[4] - a[9] * b[5] - a[11] * b[3]) * d; o[4] = (a[6] * b[8] - a[4] * b[11] - a[7] * b[7]) * d; o[5] = (a[0] * b[11] - a[2] * b[8] + a[3] * b[7]) * d; o[6] = (a[14] * b[2] - a[12] * b[5] - a[15] * b[1]) * d; o[7] = (a[8] * b[5] - a[10] * b[2] + a[11] * b[1]) * d; o[8] = (a[4] * b[10] - a[5] * b[8] + a[7] * b[6]) * d; o[9] = (a[1] * b[8] - a[0] * b[10] - a[3] * b[6]) * d; o[10] = (a[12] * b[4] - a[13] * b[2] + a[15] * b[0]) * d; o[11] = (a[9] * b[2] - a[8] * b[4] - a[11] * b[0]) * d; o[12] = (a[5] * b[7] - a[4] * b[9] - a[6] * b[6]) * d; o[13] = (a[0] * b[9] - a[1] * b[7] + a[2] * b[6]) * d; o[14] = (a[13] * b[1] - a[12] * b[3] - a[14] * b[0]) * d; o[15] = (a[8] * b[3] - a[9] * b[1] + a[10] * b[0]) * d; return o; };

  /* ---------- one frame ---------- */
  function draw() {
    const s = size(), t = targets, L = T.light; const tt = T.fps ? Math.floor(time * T.fps) / T.fps : time;
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.ms || t.main); gl.viewport(0, 0, t.w, t.h); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(skyP.p); gl.depthMask(false); gl.bindVertexArray(quadVAO); gl.uniformMatrix4fv(skyP.u.uIVP, false, inv(vp)); gl.uniform3fv(skyP.u.uEye, eye); gl.uniform1f(skyP.u.uT, tt); gl.uniform1f(skyP.u.uAsp, W / H); gl.uniform1f(skyP.u.uExp, L.exp || 1.2); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); const G = P.geo, u = G.u; gl.useProgram(G.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLS, false, LS); gl.uniformMatrix4fv(u.uM, false, M.trs(0, 0, 0)); gl.uniform1f(u.uT, tt); gl.uniform3fv(u.uSun, nrm(T.sun)); gl.uniform3fv(u.uSunC, L.sun); gl.uniform3fv(u.uSkyC, L.sky); gl.uniform3fv(u.uGndC, L.gnd); gl.uniform3fv(u.uFogC, L.fog); gl.uniform3fv(u.uFogC2, L.fog2 || L.fog); gl.uniform3fv(u.uFog, [L.fogk[0], Math.max(L.fogk[1], cam.d + 4), L.fogk[2]]); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uNight, L.night == null ? 1 : L.night); gl.uniform1f(u.uSignE, L.sign == null ? .7 : L.sign); gl.uniform1f(u.uWet, L.wet || 0); gl.uniform1f(u.uExp, L.exp || 1.2);
    const lit = new Float32Array(12).fill(.4); clients.forEach((c, i) => { if (i < 12) lit[i] = .22 + .7 * clamp(c.busy || 0, 0, 1); }); gl.uniform1fv(u.uLit, lit); const ls = T._lights; gl.uniform1i(u.uNL, ls.length); if (ls.length) { gl.uniform4fv(u.uL, ls.flatMap(l => [...l.p, l.r])); gl.uniform3fv(u.uLC, ls.flatMap(l => l.c)); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.uAtlas, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shadowT); gl.uniform1i(u.uSh, 1);
    gl.bindVertexArray(mesh.a); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); for (const m of movers) { const mt = m.path(tt, M); if (!mt) continue; gl.uniformMatrix4fv(u.uM, false, mt); gl.bindVertexArray(m.mesh.a); gl.drawElements(gl.TRIANGLES, m.mesh.n, gl.UNSIGNED_INT, 0); }
    if (t.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.main); for (let i = 0; i < 2; i++) { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.drawBuffers(i ? [gl.NONE, gl.COLOR_ATTACHMENT1] : [gl.COLOR_ATTACHMENT0, gl.NONE]); gl.blitFramebuffer(0, 0, t.w, t.h, 0, 0, t.w, t.h, gl.COLOR_BUFFER_BIT | (i ? 0 : gl.DEPTH_BUFFER_BIT), gl.NEAREST); } gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.readBuffer(gl.COLOR_ATTACHMENT0); }
    /* light, glass and weather go on top, checking depth themselves */
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.only); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.d);
    if (glowB.n) { const p = P.gl; gl.useProgram(p.p); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1i(p.u.uD, 0); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform3fv(p.u.uR, basis.r); gl.uniform3fv(p.u.uU, basis.u); gl.uniform3fv(p.u.uEye, eye); gl.uniform1f(p.u.uT, tt); gl.bindVertexArray(glowB.a); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, glowB.n); }
    if (glass) { const p = P.gs; gl.useProgram(p.p); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(p.u.uD, 0); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform3fv(p.u.uEye, eye); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CW); gl.bindVertexArray(glass.a); gl.drawElements(gl.TRIANGLES, glass.n, gl.UNSIGNED_INT, 0); gl.disable(gl.CULL_FACE); gl.frontFace(gl.CCW); }
    if (ptB.n) { const p = P.pt, k = T.parts, sets = k.sets || [k]; gl.useProgram(p.p); gl.uniform1i(p.u.uD, 0); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform1f(p.u.uT, reduced.matches ? 4 : tt); gl.uniform1f(p.u.uPx, t.h); gl.bindVertexArray(ptB.a); let off = 0; for (const e of sets) { const c = Math.min(e.n, ptB.n - off); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const mn = e.min || [-30, 0, -14], sz = e.size || [60, 26, 40]; gl.uniform3fv(p.u.uMin, [mn[0] + (e.follow === false ? 0 : cam.tx), mn[1], mn[2]]); gl.uniform3fv(p.u.uSize, sz); gl.uniform4fv(p.u.uPv, [e.fall || 1, e.sway || .4, e.wind || 0, 0]); gl.uniform1f(p.u.uPs, e.px || .1); gl.uniform1f(p.u.uKind, e.kind || 0); const cs = e.cols || ['#ffffff'], cg = i => { const h = cs[i % cs.length]; return [1, 3, 5].map(j => parseInt(h.slice(j, j + 2), 16) / 255); }; gl.uniform3fv(p.u.uC1, cg(0)); gl.uniform3fv(p.u.uC2, cg(1)); gl.uniform3fv(p.u.uC3, cg(2)); gl.drawArrays(gl.POINTS, off, c); off += c; } }
    sprites(tt);
    gl.disable(gl.BLEND); gl.bindVertexArray(quadVAO); const pass = (p, f, w, h, src, px, th) => { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(p.u.uA, 0); gl.uniform2fv(p.u.uPx, px); if (p.u.uTh) gl.uniform1f(p.u.uTh, th || 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    pass(P.dn, t.fb0, t.w4, t.h4, t.a, [1 / t.w, 1 / t.h], L.bloomT || .72); pass(P.bl, t.fb1, t.w4, t.h4, t.b0, [1.3 / t.w4, 0]); pass(P.bl, t.fb0, t.w4, t.h4, t.b1, [0, 1.3 / t.h4]); pass(P.bl, t.fb1, t.w4, t.h4, t.b0, [3 / t.w4, 0]); pass(P.bl, t.fb0, t.w4, t.h4, t.b1, [0, 3 / t.h4]);
    if (cam.blur > .01) { pass(P.dn, t.ff0, t.w8, t.h8, t.a, [2 / t.w, 2 / t.h], 0); for (const r of [1.1]) { pass(P.bl, t.ff1, t.w8, t.h8, t.f0, [r / t.w8, 0]); pass(P.bl, t.ff0, t.w8, t.h8, t.f1, [0, r / t.h8]); } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, t.w, t.h); const o = postP; gl.useProgram(o.p);[['uA', t.a], ['uN', t.n], ['uD', t.d], ['uB', t.b0], ['uF', t.f0]].forEach(([k, x], i) => { if (!o.u[k]) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(o.u[k], i); });
    gl.uniform2f(o.u.uRes, t.w, t.h); gl.uniform1f(o.u.uT, tt); gl.uniform1f(o.u.uBlur, clamp(cam.blur, 0, 1)); gl.uniform1f(o.u.uPx, t.h / H); gl.uniform1f(o.u.uDim, cam.dim); if (o.u.uFoc) gl.uniform2f(o.u.uFoc, foc ? foc[0] : -1, foc ? foc[1] : -.5); gl.uniform2f(o.u.uNF, basis.n, basis.f); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }
  /* Meeks: the little light that waits over whoever needs you next */
  let mkB = null; function sprites(tt) {
    if (!mkB) { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, 40 * 80, gl.DYNAMIC_DRAW); [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([i, k, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); mkB = { a, b }; }
    const c = C(T.meekC || '#ffd27a'), x = meek.x, y = meek.y, z = meek.z, d = []; for (const m of movers) { if (!m.gl.length) continue; const mt = m.path(tt, M); if (!mt) continue; for (let i = 0; i < m.gl.length && d.length < 600; i += 10) { const a = m.gl.slice(i, i + 10), k = Math.hypot(mt[0], mt[2]); d.push(mt[0] * a[0] + mt[4] * a[1] + mt[8] * a[2] + mt[12], mt[1] * a[0] + mt[5] * a[1] + mt[9] * a[2] + mt[13], mt[2] * a[0] + mt[6] * a[1] + mt[10] * a[2] + mt[14], a[3] * k, ...a.slice(4)); } } if (meek.on && !T.noMeek) { trail.forEach((p, i) => { const k = 1 - i / trail.length; d.push(p[0], p[1], p[2], .5 * k * (T.meekS || 1), c[0] * .5 * k, c[1] * .5 * k, c[2] * .5 * k, 0, .1, 1); }); const S = (T.meekS || 1) * meek.s; d.push(x, y, z, 2.1 * S, c[0] * .75, c[1] * .75, c[2] * .75, 0, .3, 1, x, y, z, .62 * S, 1.6, 1.5, 1.3, 0, .7, 1, x, y, z, 1.7 * S, c[0] * 1.4, c[1] * 1.4, c[2] * 1.4, 3, .02, 1); } if (!d.length) return;
    const p = P.gl; gl.useProgram(p.p); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1i(p.u.uD, 0); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform3fv(p.u.uR, basis.r); gl.uniform3fv(p.u.uU, basis.u); gl.uniform3fv(p.u.uEye, eye); gl.uniform1f(p.u.uT, tt); gl.bindVertexArray(mkB.a); gl.bindBuffer(gl.ARRAY_BUFFER, mkB.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(d)); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, d.length / 10);
  }
  function step(now) {
    raf = 0; if (dead || !T || !mesh) return; const run = chained, real = (now - last) / 1000 || .016, held = reduced.matches || lite > 1; chained = false; let d = Math.min(.1, real); const still = cam.blur > .985 && settled && !(foc && !quiet); const fpsCap = still ? 0 : foc && settled ? 24 : opts.calm && settled && pan == null || opts.calm && settled && performance.now() - lastPan > 700 ? 30 : (T.fps ? 30 : 60);
    if (hidden) return; if (still && !needs) { return; } if (now - last < 1000 / fpsCap - 3 && !needs) { chained = run; queue(); return; }
    last = now; if (!held) time += d; W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; camera(d);
    { const k = lite > 1 ? 1 : 1 - Math.exp(-d * 2.6); meek.x += (meek.gx - meek.x) * k; meek.y += (meek.gy + (held ? 0 : Math.sin(time * 1.4) * .35) - meek.y) * k; meek.z += (meek.gz - meek.z) * k; meek.s += (1 - meek.s) * (1 - Math.exp(-d * 1.8)); const p = trail[0]; if (!p || Math.hypot(p[0] - meek.x, p[1] - meek.y) > .16) { trail.unshift([meek.x, meek.y, meek.z]); trail.length = Math.min(trail.length, 12); } }
    const t0 = performance.now(); try { draw(); } catch (e) { console.error(e); dead = true; opts.onDead && opts.onDead(); return; } needs = false; opts.onFrame && opts.onFrame(); cv.dataset.on = '1';
    /* how long frames really take: lower the detail, then hold still, then give up and show a picture */
    if (run && real > Math.max(.046, 1 / (fpsCap || 60) + .024)) slow += real > .25 ? 14 : real > .1 ? 4 : 1; else slow = Math.max(0, slow - .5);
    if (slow > 40) { slow = 0; if (q > .5 && real < .25) q *= .8; else if (lite < 2) { lite = 2; q = Math.min(q, .6); needs = true; } }
    if (lite > 1 && performance.now() - t0 > 900 && ++heavy > 3) { dead = true; opts.onDead && opts.onDead(); return; }
    if (!(held && settled) || needs) { chained = true; queue(); }
  }
  function queue() { if (!raf && !dead && !paused && !hidden) raf = requestAnimationFrame(step); }
  const kick = () => { needs = true; queue(); };
  addEventListener('resize', () => { aim(); kick(); }); document.addEventListener('visibilitychange', () => { hidden = document.hidden; last = performance.now(); if (!hidden) kick(); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ptr.ex = e.clientX / innerWidth * 2 - 1; ptr.ey = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); mesh = null; targets = null; mkB = null; glowB = null; ptB = null; glass = null; movers = []; });
  cv.addEventListener('webglcontextrestored', () => { init(); useTheme(); build(); kick(); });
  init();
  return {
    set(o) {
      let re = false; if (o.theme && (!T || o.theme !== T.id)) { T = Worlds[o.theme] || Worlds.manhattan; useTheme(); re = true; slow = -28; first = first || !!o.cut; }
      if (o.clients) { const key = JSON.stringify(o.clients.map(c => [c.id, c.name, c.color])); if (key !== this._k) { this._k = key; re = true; } clients = o.clients.slice(0, 7); } if (o.next != null) next = o.next; if (!T) return; if (re) build(); aim(); kick();
    },
    view(v, o) { o = o || {}; view = v; viewI = o.i || 0; pan = o.pan == null ? null : o.pan; if (o.rect !== undefined) rect = o.rect; foc = o.focus || null; quiet = false; if (o.cut) first = true; aim(); kick(); },
    pan(p) { pan = p; lastPan = performance.now(); aim(); kick(); }, rect(r) { rect = r; aim(); kick(); },
    at(i, dy) { if (!vp || !T || !T._xs) return null; const x = T._xs[i], y = (T.label == null ? -1 : T.label) + (dy || 0), z = T.labelZ == null ? 5 : T.labelZ, w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return { x: ((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * .5 + .5) * W, y: (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * .5) * H }; },
    meek() { if (!vp) return null; const { x, y, z } = meek, w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return { x: ((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * .5 + .5) * W, y: (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * .5) * H }; },
    quiet(v) { if (v !== quiet) { quiet = v; if (!v) kick(); } },
    /* a still of one building, for paper */
    shot(i, w, h) { if (!T || !mesh || dead) return null; const keep = { view, viewI, pan, rect, foc, softV, cam: { ...cam }, goal: { ...goal } }, c = document.createElement('canvas'); c.width = w; c.height = h; try { force = { w, h }; view = 'home'; pan = Math.max(0, i); rect = { l: 0, t: .06, r: 1, b: .94 }; foc = null; softV = 0; aim(); Object.assign(cam, goal); camera(.0001); draw(); c.getContext('2d').drawImage(cv, 0, 0, w, h); } catch (e) { console.warn(e); } force = null; ({ view, viewI, pan, rect, foc, softV } = keep); Object.assign(cam, keep.cam); Object.assign(goal, keep.goal); kick(); return c; },
    /* page content sliding over the street softens it */
    soft(v) { v = clamp(v, 0, 1); if (Math.abs(v - softV) < .02 && v !== 0 && v !== 1) return; if (v === softV) return; softV = v; aim(); kick(); },
    /* something got done: Meeks flies over and the light flares */
    spark(i) { if (!T || !T._xs || i < 0) return; const s = T.meek ? T.meek(i, T._xs) : [T._xs[i], 11, 3]; meek.gx = s[0]; meek.gy = s[1] - 1.4; meek.gz = s[2]; meek.on = true; meek.s = 2.2; clearTimeout(sparkT); sparkT = setTimeout(() => { sparkT = 0; aim(); kick(); }, 1500); kick(); },
    /* which building is under this point: index, or -1 */
    hit(px, py) { if (!vp || !T || !T._xs) return -1; const g = (T.gap || 9.2) / 2, z = T.labelZ == null ? 5 : T.labelZ; const X = (x, y) => { const w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return [((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * .5 + .5) * W, (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * .5) * H]; }; for (let i = 0; i < T._xs.length; i++) { const a = X(T._xs[i] - g, 0), b = X(T._xs[i] + g, T.tall || 13); if (px >= a[0] && px <= b[0] && py <= a[1] + 12 && py >= b[1]) return i; } return -1; },
    refreshSigns() { if (T && mesh) { atlasDraw(); kick(); } }, get theme() { return T && T.id; }, stats: () => ({ tris: mesh ? mesh.n / 3 : 0, w: targets && targets.w, h: targets && targets.h, ms: !!(targets && targets.ms), q, lite, slow }), get lite() { return lite > 1; }, kick,
    jump(t) { time = t; Object.assign(cam, goal); meek.x = meek.gx; meek.y = meek.gy; meek.z = meek.gz; settled = false; last = performance.now(); W = cv.clientWidth; H = cv.clientHeight; camera(.0001); draw(); }
  };
}
const Worlds = {};
self.OhWorld = { create, Worlds, Geo, C, mx, mul, MAT, rng, lerp, clamp, nrm };
})();
