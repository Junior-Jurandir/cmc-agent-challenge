// Construtor de geometria: junta centenas de peças low-poly em poucas malhas com cor por vértice.
import * as THREE from '../vendor/three.module.min.js';

const col = new THREE.Color();
const cache = new Map();
const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();

/** Caixa com quinas chanfradas: 44 triângulos e um brilho de brinquedo de montar. */
function chamferBox(w, h, d, c) {
  const key = `b${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${c}`;
  if (cache.has(key)) return cache.get(key);
  const hx = w / 2, hy = h / 2, hz = d / 2;
  c = Math.min(c, hx * .9, hy * .9, hz * .9);
  const V = (a, sx, sy, sz) => a === 0 ? [sx * hx, sy * (hy - c), sz * (hz - c)]
    : a === 1 ? [sx * (hx - c), sy * hy, sz * (hz - c)] : [sx * (hx - c), sy * (hy - c), sz * hz];
  const P = [], N = [];
  const tri = (a, b, e) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = e[0] - a[0], wy = e[1] - a[1], wz = e[2] - a[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (nx * a[0] + ny * a[1] + nz * a[2] < 0) { [b, e] = [e, b]; nx = -nx; ny = -ny; nz = -nz; }
    P.push(...a, ...b, ...e); for (let i = 0; i < 3; i++) N.push(nx, ny, nz);
  };
  const quad = (a, b, e, f) => { tri(a, b, e); tri(a, e, f); };
  for (const s of [-1, 1]) {
    quad(V(0, s, -1, -1), V(0, s, 1, -1), V(0, s, 1, 1), V(0, s, -1, 1));
    quad(V(1, -1, s, -1), V(1, 1, s, -1), V(1, 1, s, 1), V(1, -1, s, 1));
    quad(V(2, -1, -1, s), V(2, 1, -1, s), V(2, 1, 1, s), V(2, -1, 1, s));
    for (const t of [-1, 1]) {
      quad(V(0, s, t, -1), V(0, s, t, 1), V(1, s, t, 1), V(1, s, t, -1));
      quad(V(0, s, -1, t), V(0, s, 1, t), V(2, s, 1, t), V(2, s, -1, t));
      quad(V(1, -1, s, t), V(1, 1, s, t), V(2, 1, s, t), V(2, -1, s, t));
      for (const u of [-1, 1]) tri(V(0, s, t, u), V(1, s, t, u), V(2, s, t, u));
    }
  }
  const g = { p: P, n: N }; cache.set(key, g); return g;
}
function fromThree(key, make) {
  if (cache.has(key)) return cache.get(key);
  let g = make(); if (g.index) g = g.toNonIndexed(); const r = { p: Array.from(g.attributes.position.array), n: Array.from(g.attributes.normal.array) };
  g.dispose(); cache.set(key, r); return r;
}

export class Builder {
  constructor() { this.L = { solid: this._l(), glow: this._l(), glass: this._l() }; this.m = new THREE.Matrix4(); this.stack = []; this.nav = null; }
  _l() { return { p: [], n: [], c: [] }; }
  at(x, y, z, ry, fn) {
    this.stack.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z));
    fn(this); this.m = this.stack.pop(); return this;
  }
  world(x, z, ry = 0) {
    v.set(x, 0, z).applyMatrix4(this.m); const e = this.m.elements; return { x: v.x, z: v.z, ry: Math.atan2(e[8], e[10]) + ry };
  }
  put(g, x, y, z, color, o = {}) {
    const L = this.L[o.glow ? 'glow' : o.glass ? 'glass' : 'solid'];
    const m = new THREE.Matrix4();
    if (o.rx || o.ry || o.rz) m.makeRotationFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'));
    if (o.s) m.scale(new THREE.Vector3(...o.s));
    m.setPosition(x, y, z); m.premultiply(this.m); nm.getNormalMatrix(m);
    col.set(color);
    for (let i = 0; i < g.p.length; i += 3) {
      v.set(g.p[i], g.p[i + 1], g.p[i + 2]).applyMatrix4(m); n.set(g.n[i], g.n[i + 1], g.n[i + 2]).applyMatrix3(nm).normalize();
      L.p.push(v.x, v.y, v.z); L.n.push(n.x, n.y, n.z); L.c.push(col.r, col.g, col.b);
    }
    return this;
  }
  /** Caixa apoiada em y (base), centro em x,z */
  box(w, h, d, x, y, z, color, o = {}) { return this.put(chamferBox(w, h, d, o.c ?? .025), x, y + h / 2, z, color, o); }
  cyl(rt, rb, h, x, y, z, color, o = {}) {
    const s = o.seg || 12; return this.put(fromThree(`c${rt}|${rb}|${h}|${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s)), x, y + h / 2, z, color, o);
  }
  ball(r, x, y, z, color, o = {}) {
    const s = o.seg || 10; return this.put(fromThree(`s${r}|${s}`, () => new THREE.SphereGeometry(r, s, Math.max(5, s * .7 | 0))), x, y, z, color, o);
  }
  rock(r, x, y, z, color, o = {}) { return this.put(fromThree(`i${r}`, () => new THREE.IcosahedronGeometry(r, 0)), x, y, z, color, o); }
  ring(r, t, x, y, z, color, o = {}) {
    return this.put(fromThree(`t${r}|${t}|${o.arc || 0}`, () => new THREE.TorusGeometry(r, t, 6, 24, o.arc || Math.PI * 2)), x, y, z, color, o);
  }
  /** Marca área bloqueada para a navegação (coordenadas locais) */
  block(w, d, x = 0, z = 0) {
    if (!this.nav) return this;
    const p = this.world(x, z), a = Math.abs(Math.cos(p.ry)), s = Math.abs(Math.sin(p.ry));
    this.nav.block(p.x, p.z, w * a + d * s, w * s + d * a); return this;
  }
  geometry(kind) {
    const L = this.L[kind]; if (!L.p.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(L.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3));
    g.computeBoundingSphere(); return g;
  }
}

const WOOD = '#c98f5a', WOOD2 = '#a56f41', WHITE = '#f6f7f4', GREY = '#aab4bd', DARK = '#2b3440', METAL = '#8b98a5';

/** Catálogo de mobiliário original. Cada peça olha para +z no próprio espaço. */
export const F = {
  chair(b, x, z, ry, color = '#3c4a5a') {
    b.at(x, 0, z, ry, () => {
      b.box(.5, .1, .5, 0, .43, 0, color, { c: .04 }); b.box(.48, .55, .09, 0, .55, -.25, color, { c: .04 });
      b.cyl(.04, .04, .3, 0, .13, 0, METAL, { seg: 6 });
      for (let i = 0; i < 5; i++) b.box(.05, .05, .28, Math.sin(i * 1.257) * .14, .07, Math.cos(i * 1.257) * .14, DARK, { ry: i * 1.257, c: .01 });
    });
  },
  stool(b, x, z, color) { b.cyl(.2, .2, .08, x, .62, z, color, { seg: 10 }); b.cyl(.04, .04, .55, x, .08, z, METAL, { seg: 6 }); b.cyl(.2, .22, .05, x, .02, z, METAL, { seg: 10 }); },
  monitor(b, x, y, z, ry, scr = '#7fe0ff', w = .72) {
    b.at(x, y, z, ry, () => {
      b.box(.24, .03, .16, 0, 0, 0, DARK, { c: .01 }); b.box(.05, .16, .04, 0, .02, 0, DARK, { c: .01 });
      b.box(w, .44, .05, 0, .16, 0, DARK, { c: .02 }); b.box(w - .07, .36, .012, 0, .2, .028, scr, { glow: 1, c: .004 });
      b.box((w - .2) * .6, .035, .008, -.08, .47, .038, '#ffffff', { glow: 1, c: .001 }); b.box((w - .2) * .4, .035, .008, -.14, .4, .038, '#ffffff', { glow: 1, c: .001 });
      b.box(.12, .16, .008, w / 2 - .14, .24, .038, '#ffffff', { glow: 1, c: .001 });
    });
  },
  /** Mesa de trabalho: quem senta fica em -z olhando para +z. Devolve o assento em coordenadas do mundo. */
  desk(b, x, z, ry, o = {}) {
    let seat;
    b.at(x, 0, z, ry, () => {
      const w = o.w || 1.7, top = o.top || WOOD;
      b.box(w, .08, .8, 0, .72, 0, top, { c: .03 });
      b.box(.08, .72, .7, -w / 2 + .1, 0, 0, o.leg || WHITE); b.box(.08, .72, .7, w / 2 - .1, 0, 0, o.leg || WHITE);
      b.box(w - .2, .4, .04, 0, .3, .3, o.leg || WHITE);
      if (o.drawer !== 0) { b.box(.4, .5, .56, w / 2 - .36, .1, 0, o.accent || GREY); b.box(.16, .03, .02, w / 2 - .36, .45, -.29, DARK, { c: .005 }); }
      if (o.pc !== 0) {
        const m = o.monitors || 1;
        if (m === 1) F.monitor(b, 0, .8, .18, Math.PI, o.scr); else { F.monitor(b, -.38, .8, .2, Math.PI + .22, o.scr, .66); F.monitor(b, .38, .8, .2, Math.PI - .22, o.scr2 || o.scr, .66); }
        b.box(.46, .025, .16, 0, .8, -.18, '#e8ecef', { c: .008 }); b.box(.08, .03, .12, .34, .8, -.18, '#e8ecef', { c: .01 });
      }
      if (o.cup) { b.cyl(.05, .04, .11, -w / 2 + .22, .8, -.12, o.accent || '#ffffff', { seg: 8 }); }
      if (o.papers) { b.box(.24, .03, .32, -w / 2 + .3, .8, .1, '#ffffff', { ry: .2, c: .004 }); b.box(.24, .03, .32, -w / 2 + .32, .83, .1, '#fdf6e3', { ry: -.1, c: .004 }); }
      if (o.plant) F.potSmall(b, w / 2 - .2, .8, .18);
      if (o.lamp) { b.cyl(.09, .1, .03, w / 2 - .2, .8, .22, DARK, { seg: 8 }); b.box(.03, .36, .03, w / 2 - .2, .82, .22, DARK, { rz: .2, c: .005 }); b.cyl(.05, .1, .1, w / 2 - .3, 1.12, .22, o.accent || '#ffcf4a', { seg: 8 }); }
      if (o.phone) { b.box(.2, .06, .22, w / 2 - .26, .8, .08, DARK, { c: .02 }); b.box(.06, .05, .24, w / 2 - .33, .86, .08, '#4a5665', { c: .02 }); }
      if (o.chair !== 0) F.chair(b, 0, -.72, 0, o.chair || '#3c4a5a');
      b.block(w, .8); seat = b.world(0, -.7);
    });
    return seat;
  },
  potSmall(b, x, y, z) { b.cyl(.07, .05, .1, x, y, z, '#ffffff', { seg: 8 }); b.rock(.1, x, y + .16, z, '#4fb368'); b.rock(.07, x + .05, y + .22, z + .02, '#6cc77f'); },
  plant(b, x, z, s = 1, pot = '#ffffff') {
    b.at(x, 0, z, x * 3 + z, () => {
      b.cyl(.24 * s, .17 * s, .36 * s, 0, 0, 0, pot, { seg: 10 }); b.cyl(.2 * s, .2 * s, .03, 0, .35 * s, 0, '#5a4232', { seg: 10 });
      const G = ['#2f9e5a', '#46b56c', '#268a4c', '#5fc582'];
      for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 + (i % 3) * .08; b.box(.13 * s, .6 * s, .03 * s, Math.sin(a) * r * s, (.42 + (i % 4) * .12) * s, Math.cos(a) * r * s, G[i % 4], { ry: a, rx: .5, c: .02 }); }
      b.block(.5 * s, .5 * s);
    });
  },
  tree(b, x, y, z, s = 1, c = ['#3da364', '#55bb78', '#2f8a50']) {
    b.cyl(.12 * s, .17 * s, 1.1 * s, x, y, z, '#8a5f3e', { seg: 7 }); b.rock(.85 * s, x, y + 1.7 * s, z, c[0], { ry: x }); b.rock(.62 * s, x + .4 * s, y + 2.25 * s, z + .2 * s, c[1], { ry: z }); b.rock(.55 * s, x - .45 * s, y + 2.05 * s, z - .1 * s, c[2], { ry: x + z });
  },
  rack(b, x, z, ry, led = '#3df2c0') {
    b.at(x, 0, z, ry, () => {
      b.box(.95, 2.3, .9, 0, 0, 0, '#27313d', { c: .04 }); b.box(.8, 2.08, .03, 0, .12, .45, '#151c24', { c: .01 });
      for (let i = 0; i < 9; i++) { b.box(.74, .17, .03, 0, .18 + i * .22, .465, i % 3 === 1 ? '#3a4756' : '#303c49', { c: .01 }); for (let k = 0; k < 4; k++) b.box(.04, .04, .02, -.28 + k * .09, .25 + i * .22, .49, (i * 3 + k) % 5 === 0 ? '#ffb13d' : led, { glow: 1, c: .004 }); b.box(.2, .02, .02, .2, .26 + i * .22, .485, '#4f5e6e', { c: .003 }); }
      b.block(.95, .9);
    });
  },
  cabinet(b, x, z, ry, color = '#7d8b99', n = 4) {
    b.at(x, 0, z, ry, () => {
      b.box(.7, n * .36 + .06, .62, 0, 0, 0, color, { c: .03 });
      for (let i = 0; i < n; i++) { b.box(.62, .31, .03, 0, .06 + i * .36, .31, '#ffffff', { c: .015 }); b.box(.2, .04, .05, 0, .24 + i * .36, .34, DARK, { c: .01 }); b.box(.16, .07, .01, 0, .13 + i * .36, .33, color, { c: .002 }); }
      b.block(.7, .62);
    });
  },
  shelf(b, x, z, ry, o = {}) {
    const w = o.w || 1.6, h = o.h || 2, c = o.color || WOOD, P = o.books || ['#e24b8b', '#f39a1f', '#1aa6b7', '#4a6fe3', '#3aa65a', '#f6f7f4'];
    b.at(x, 0, z, ry, () => {
      b.box(w, h, .06, 0, 0, -.17, c); b.box(.06, h, .4, -w / 2, 0, 0, c); b.box(.06, h, .4, w / 2, 0, 0, c);
      const k = Math.round(h / .5);
      for (let i = 0; i <= k; i++) b.box(w, .05, .4, 0, Math.min(i * h / k, h - .05), 0, c, { c: .01 });
      for (let i = 0; i < k; i++) { let px = -w / 2 + .12; let j = i * 5; while (px < w / 2 - .16) { const bw = .06 + (j * 7 % 5) * .012, bh = .24 + (j * 3 % 4) * .035; if (j % 7 !== 5) b.box(bw, bh, .24, px, i * h / k + .05, .02, P[j % P.length], { c: .008 }); px += bw + .02; j++; } }
      b.block(w, .45);
    });
  },
  printer(b, x, z, ry, color = '#e9edf0') {
    b.at(x, 0, z, ry, () => {
      b.box(.86, .5, .66, 0, 0, 0, '#5b6876', { c: .03 }); b.box(.9, .4, .7, 0, .5, 0, color, { c: .05 }); b.box(.8, .1, .6, 0, .9, -.02, '#5b6876', { c: .03 });
      b.box(.6, .03, .34, 0, .62, .42, '#cfd6dc', { c: .01, rx: .12 }); b.box(.42, .02, .3, 0, .66, .42, '#ffffff', { c: .003, rx: .12 });
      b.box(.24, .12, .02, .24, .74, .36, '#7fe0ff', { glow: 1, c: .004 }); b.box(.05, .05, .02, -.3, .78, .36, '#4be08a', { glow: 1, c: .004 }); b.block(.9, .75);
    });
  },
  table(b, x, z, ry, w, d, o = {}) {
    b.at(x, 0, z, ry, () => {
      const h = o.h || .74; b.box(w, .09, d, 0, h - .09, 0, o.top || WOOD, { c: .04 });
      if (o.ped) { b.box(w * .5, h - .08, d * .25, 0, .02, 0, o.leg || WHITE); } else for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(.08, h - .05, .08, sx * (w / 2 - .12), 0, sz * (d / 2 - .12), o.leg || WHITE, { c: .015 });
      b.block(w, d);
    });
  },
  round(b, x, z, r, o = {}) { const h = o.h || .74; b.cyl(r, r, .08, x, h - .08, z, o.top || WOOD, { seg: 18 }); b.cyl(.07, .07, h - .08, x, .03, z, o.leg || METAL, { seg: 8 }); b.cyl(r * .5, r * .55, .05, x, 0, z, o.leg || METAL, { seg: 14 }); b.at(x, 0, z, 0, () => b.block(r * 1.7, r * 1.7)); },
  laptop(b, x, y, z, ry, scr = '#9fe8ff') { b.at(x, y, z, ry, () => { b.box(.36, .025, .26, 0, 0, 0, '#c5ced6', { c: .008 }); b.box(.36, .25, .02, 0, .02, .14, '#c5ced6', { rx: .25, c: .008 }); b.box(.31, .2, .01, 0, .045, .122, scr, { glow: 1, rx: .25, c: .003 }); }); },
  sofa(b, x, z, ry, color, w = 2) {
    b.at(x, 0, z, ry, () => {
      b.box(w, .34, .86, 0, .1, 0, color, { c: .08 }); b.box(w, .5, .24, 0, .36, -.34, color, { c: .08 }); b.box(.22, .36, .86, -w / 2 + .1, .3, 0, color, { c: .08 }); b.box(.22, .36, .86, w / 2 - .1, .3, 0, color, { c: .08 });
      const k = w > 1.5 ? 2 : 1; for (let i = 0; i < k; i++) b.box((w - .5) / k - .04, .12, .58, (i - (k - 1) / 2) * (w - .5) / k, .42, .08, '#ffffff', { c: .05 }); b.block(w, .9);
    });
  },
  beanbag(b, x, z, color) { b.ball(.44, x, .24, z, color, { s: [1, .62, 1], seg: 10 }); b.ball(.3, x - .1, .46, z - .12, color, { s: [1, .8, .8], seg: 8 }); b.at(x, 0, z, 0, () => b.block(.7, .7)); },
  /** Divisória de vidro reta de (x1,z1) até (x2,z2) */
  glass(b, x1, z1, x2, z2, o = {}) {
    const len = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(-(z2 - z1), x2 - x1), h = o.h || 2.1;
    b.at((x1 + x2) / 2, 0, (z1 + z2) / 2, a, () => {
      b.box(len, .12, .1, 0, 0, 0, o.frame || WHITE); b.box(len, .07, .08, 0, h, 0, o.frame || WHITE);
      b.box(len - .06, h - .12, .03, 0, .12, 0, o.tint || '#bfe9ff', { glass: 1, c: .005 });
      const k = Math.max(1, Math.round(len / 1.6)); for (let i = 0; i <= k; i++) b.box(.07, h, .08, -len / 2 + i * len / k, 0, 0, o.frame || WHITE, { c: .015 });
      if (o.band) b.box(len - .1, .14, .036, 0, 1.15, 0, o.band, { c: .004 }); b.block(len, .12);
    });
  },
  cooler(b, x, z, ry) { b.at(x, 0, z, ry, () => { b.box(.42, .95, .42, 0, 0, 0, WHITE, { c: .05 }); b.cyl(.17, .17, .42, 0, .98, 0, '#7fd0f5', { seg: 10 }); b.box(.2, .16, .04, 0, .62, .2, DARK); b.box(.05, .05, .05, -.05, .72, .23, '#ef5a4c', { c: .01 }); b.box(.05, .05, .05, .06, .72, .23, '#3f8ff0', { c: .01 }); b.block(.45, .45); }); },
  coffee(b, x, z, ry, accent = '#f39a1f') {
    b.at(x, 0, z, ry, () => { b.box(1.5, .88, .6, 0, 0, 0, WHITE, { c: .03 }); b.box(1.56, .07, .66, 0, .88, 0, WOOD2, { c: .02 }); b.box(.42, .5, .4, -.38, .95, 0, DARK, { c: .04 }); b.box(.3, .12, .02, -.38, 1.24, .21, accent, { glow: 1, c: .004 }); b.box(.16, .16, .1, -.38, 1.02, .2, '#4a5665'); for (let i = 0; i < 4; i++) b.cyl(.05, .04, .1, .12 + (i % 2) * .16, .95, -.08 + (i > 1 ? .18 : 0), ['#ffffff', accent, '#ffffff', '#7fd0f5'][i], { seg: 8 }); b.cyl(.13, .1, .1, .55, .95, 0, accent, { seg: 10 }); b.block(1.56, .66); });
  },
  whiteboard(b, x, z, ry, o = {}) {
    b.at(x, 0, z, ry, () => {
      const w = o.w || 1.9; b.box(w, 1.15, .06, 0, .85, 0, WHITE, { c: .02 }); for (const s of [-1, 1]) { b.box(.05, 2, .05, s * (w / 2 - .06), .02, -.02, METAL, { c: .01 }); b.box(.05, .05, .6, s * (w / 2 - .06), .02, 0, METAL, { c: .01 }); }
      const C = o.notes || ['#ffd84a', '#ff8fb8', '#7fe0c0', '#8fc4ff']; for (let i = 0; i < 9; i++) b.box(.2, .2, .012, -w / 2 + .3 + (i % 5) * (w - .6) / 4, 1.5 - (i / 5 | 0) * .34, .036, C[(i * 3) % C.length], { rz: ((i * 37) % 10 - 5) * .02, c: .002 }); b.block(w, .4);
    });
  },
  easel(b, x, z, ry, C = ['#ff8fb8', '#ffd84a', '#4a6fe3']) { b.at(x, 0, z, ry, () => { b.box(.05, 1.6, .05, -.3, 0, 0, WOOD2, { rz: -.12, c: .01 }); b.box(.05, 1.6, .05, .3, 0, 0, WOOD2, { rz: .12, c: .01 }); b.box(.05, 1.5, .05, 0, 0, -.28, WOOD2, { rx: .2, c: .01 }); b.box(.9, .7, .05, 0, .75, .06, '#ffffff', { rx: -.08, c: .01 }); b.box(.34, .34, .02, -.18, .98, .1, C[0], { rx: -.08, c: .003 }); b.box(.3, .2, .02, .2, 1.12, .1, C[1], { rx: -.08, c: .003 }); b.cyl(.12, .12, .02, .2, .86, .1, C[2], { rx: 1.5, seg: 12 }); b.block(.8, .6); }); },
  trainingRow(b, x, z, ry, n, color) { const S = []; b.at(x, 0, z, ry, () => { for (let i = 0; i < n; i++) { const px = (i - (n - 1) / 2) * .95; F.chair(b, px, 0, 0, color); b.box(.4, .04, .28, px, .74, .42, WHITE, { c: .01 }); b.box(.04, .3, .04, px + .22, .46, .3, METAL, { c: .01 }); S.push(b.world(px, 0)); } }); return S; },
  counter(b, x, z, ry, w, color) { b.at(x, 0, z, ry, () => { b.box(w, 1, .6, 0, 0, 0, WHITE, { c: .04 }); b.box(w + .1, .08, .72, 0, 1, 0, WOOD, { c: .03 }); b.box(w - .1, .5, .03, 0, .28, .3, color, { c: .01 }); for (let i = 0; i < w * 3; i++) b.box(.03, .5, .02, -w / 2 + .2 + i * .33, .28, .32, WHITE, { c: .004 }); b.block(w, .7); }); },
  lamp(b, x, z, color = '#ffd84a') { b.cyl(.2, .22, .05, x, 0, z, DARK, { seg: 10 }); b.cyl(.025, .025, 1.55, x, .05, z, METAL, { seg: 6 }); b.cyl(.14, .26, .3, x, 1.55, z, color, { seg: 12 }); b.cyl(.12, .2, .05, x, 1.52, z, '#fff6d6', { seg: 12, glow: 1 }); b.at(x, 0, z, 0, () => b.block(.3, .3)); },
  frame(b, x, y, z, ry, w, h, C) { b.at(x, y, z, ry, () => { b.box(w, h, .05, 0, 0, 0, C[0], { c: .015 }); b.box(w - .12, h - .12, .02, 0, .06, .025, C[1], { c: .003 }); if (C[2]) b.cyl(h * .22, h * .22, .02, -w * .14, h * .4, .035, C[2], { rx: Math.PI / 2, seg: 14 }); if (C[3]) b.box(w * .34, h * .3, .02, w * .16, h * .2, .035, C[3], { rz: .3, c: .003 }); }); },
  rug(b, x, z, w, d, c1, c2) { b.box(w, .02, d, x, .012, z, c1, { c: .008 }); if (c2) b.box(w - .3, .022, d - .3, x, .014, z, c2, { c: .008 }); },
  car(b, x, y, z, ry, c) { b.at(x, y, z, ry, () => { b.box(.9, .4, 1.9, 0, .18, 0, c, { c: .12 }); b.box(.78, .36, 1, 0, .52, -.1, c, { c: .12 }); b.box(.8, .24, .84, 0, .58, -.1, '#25323f', { c: .06 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(.18, .18, .12, sx * .42, .02, sz * .6, '#222a33', { rz: Math.PI / 2, seg: 10 }); b.box(.2, .1, .03, -.28, .32, .95, '#fff3c0', { glow: 1, c: .01 }); b.box(.2, .1, .03, .28, .32, .95, '#fff3c0', { glow: 1, c: .01 }); }); },
};
export { WOOD, WOOD2, WHITE, GREY, DARK, METAL };
