// Mundo 3D: prédio, salas, câmera isométrica, seleção, transições e evolução visual.
import * as THREE from '../vendor/three.module.min.js';
import { Builder, F, WHITE, DARK, METAL } from './kit.js';
import { NavGrid } from './nav.js';
import { ROOMS, W, D, WALL } from './rooms.js';
import { Character, makeProps, portrait } from './character.js';
import { Npc } from './npc.js';
import { drawScreen, floorCanvas } from './screens.js';
import { emotes, Confetti, makeBot } from './effects.js';
import { DEPTS } from '../data/departments.js';

const SP = 4.05, SLAB = .46, TAU = Math.PI * 2, ELEV = 35 * Math.PI / 180;
const DIR = new THREE.Vector3(Math.cos(ELEV) * Math.SQRT1_2, Math.sin(ELEV), Math.cos(ELEV) * Math.SQRT1_2);
const RIGHT = new THREE.Vector3(1, 0, -1).normalize(), UP = new THREE.Vector3().crossVectors(DIR, RIGHT).normalize();
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SKY = '#a5dbe6';

function extent(x0, x1, y0, y1, z0, z1) {
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9; const v = new THREE.Vector3();
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { v.set(x, y, z); const r = v.dot(RIGHT), u = v.dot(UP); a = Math.min(a, r); b = Math.max(b, r); c = Math.min(c, u); d = Math.max(d, u); }
  return { cx: (a + b) / 2, cy: (c + d) / 2, w: b - a, h: d - c };
}

class Room {
  constructor(dept, world) {
    this.dept = dept; this.world = world; this.cfg = ROOMS[dept.id]; this.y = (dept.floor - 1) * SP; this.g = new THREE.Group(); this.g.position.y = this.y;
    this.nav = new NavGrid(W, D); this.nav.border(.42); this.spots = {}; this.objs = []; this.screens = []; this.npcs = []; this.bots = []; this.p = 0;
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); this.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    const b = new Builder(); b.nav = this.nav; const cfg = this.cfg;
    const c = {
      spot: (n, x, z, ry, o = {}) => { this.spots[n] = { n, x, z, ry, ...o }; }, seat: (n, s) => { this.spots[n] = { n, ...s, sit: 1 }; },
      obj: (id, name, x, y, z, w, h, d, at) => this.objs.push({ id, name, x, y, z, w, h, d, at }),
      screen: (type, x, y, z, ry, w, h) => { b.at(x, y, z, ry, () => { b.box(w + .16, h + .16, .1, 0, -.08, -.02, DARK, { c: .03 }); b.box(.3, .05, .02, 0, -.06, .04, dept.color, { c: .004 }); }); this.screens.push({ type, x, y, z, ry, w, h }); },
    };
    cfg.build(b, c);
    for (const s of Object.values(this.spots)) if (s.sit) this.nav.soften(s.x, s.z);
    // casca: laje, paredes e rodapés
    const s = new Builder(), k = dept.color;
    s.box(W + .5, SLAB - .1, D + .5, 0, -SLAB + .04, 0, '#ffffff', { c: .06 }); s.box(W + .56, .16, D + .56, 0, -.3, 0, k, { c: .03 });
    s.box(W + .24, WALL, .24, 0, 0, -D / 2 - .12, cfg.wall); s.box(.24, WALL, D + .24, -W / 2 - .12, 0, 0, cfg.wall);
    s.box(W, .5, .05, 0, .04, -D / 2 + .02, k, { c: .008 }); s.box(.05, .5, D, -W / 2 + .02, .04, 0, k, { c: .008 }); s.box(W, .05, .06, 0, .54, -D / 2 + .03, '#ffffff', { c: .008 }); s.box(.06, .05, D, -W / 2 + .03, .54, 0, '#ffffff', { c: .008 });
    s.box(W + .24, .1, .3, 0, WALL, -D / 2 - .12, dept.dark, { c: .02 }); s.box(.3, .1, D + .24, -W / 2 - .12, WALL, 0, dept.dark, { c: .02 });
    s.box(.34, WALL + .12, .34, -W / 2 - .08, 0, -D / 2 - .08, dept.dark); for (const [x, z] of [[W / 2 - .02, -D / 2 - .1], [-W / 2 - .1, D / 2 - .02]]) s.box(.3, WALL + .05, .3, x, 0, z, '#ffffff');
    this.mesh(s.geometry('solid'), this.mat, 0, 1); this.mesh(b.geometry('solid'), this.mat, 1, 1); this.mesh(b.geometry('glow'), this.glow, 0, 0); const gl = b.geometry('glass'); if (gl) this.mesh(gl, world.glassMat, 0, 0).renderOrder = 3;
    const ft = new THREE.CanvasTexture(floorCanvas(...cfg.floor)); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 4; this.floorMat = new THREE.MeshLambertMaterial({ map: ft }); const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), this.floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = .01; fl.receiveShadow = true; this.g.add(fl);
    for (const q of this.screens) { const cv = document.createElement('canvas'); cv.width = 320; cv.height = Math.round(320 * q.h / q.w); q.cv = cv; q.tex = new THREE.CanvasTexture(cv); q.tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), new THREE.MeshBasicMaterial({ map: q.tex })); m.position.set(q.x + Math.sin(q.ry) * .05, q.y + q.h / 2, q.z + Math.cos(q.ry) * .05); m.rotation.y = q.ry; this.g.add(m); }
    // placa do departamento e porta na parede esquerda
    const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 128; const sx = sc.getContext('2d'); sx.fillStyle = dept.color; sx.fillRect(0, 0, 1024, 128); sx.fillStyle = '#ffffff'; sx.font = '700 74px "Baloo 2", "Trebuchet MS", sans-serif'; sx.textBaseline = 'middle'; sx.textAlign = 'center'; sx.fillText(dept.name, 512, 70, 960);
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 8; const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, .55), new THREE.MeshBasicMaterial({ map: st })); sg.position.set(-W / 2 + .1, WALL - .62, 4.4); sg.rotation.y = Math.PI / 2; this.g.add(sg); this.sign = { sx, st };
    // fachada de vidro: só no modo prédio
    const f = new Builder(); for (let i = 0; i <= 6; i++) f.box(.07, WALL, .07, -W / 2 + i * 3, 0, D / 2 + .1, '#ffffff', { c: .01 }); for (let i = 0; i < 5; i++) f.box(.07, WALL, .07, W / 2 + .1, 0, -D / 2 + i * 3.5, '#ffffff', { c: .01 }); f.box(W, WALL, .03, 0, 0, D / 2 + .1, '#d4f3ff', { glass: 1, c: .004 }); f.box(.03, WALL, D, W / 2 + .1, 0, 0, '#d4f3ff', { glass: 1, c: .004 });
    this.facade = new THREE.Group(); this.facade.add(new THREE.Mesh(f.geometry('solid'), this.mat), new THREE.Mesh(f.geometry('glass'), world.facadeMat)); this.g.add(this.facade);
    // fitas de luz e luzes de status, que acendem com a evolução
    this.leds = [0, 1, 2].map(i => { const l = new Builder(), w = W / 3; l.box(w - .1, .09, .05, -W / 2 + w * (i + .5), WALL - .16, -D / 2 + .05, k, { glow: 1, c: .01 }); l.box(.05, .09, D / 3 - .1, -W / 2 + .05, WALL - .16, D / 2 - D / 3 * (i + .5), k, { glow: 1, c: .01 }); l.box(w - .1, .11, .06, -W / 2 + w * (i + .5), -.28, D / 2 + .3, '#ffffff', { glow: 1, c: .01 }); l.box(.06, .11, D / 3 - .1, W / 2 + .3, -.28, D / 2 - D / 3 * (i + .5), '#ffffff', { glow: 1, c: .01 }); const m = new THREE.Mesh(l.geometry('glow'), world.ledMat); m.visible = false; this.g.add(m); return m; });
    this.lamps = [0, 1, 2].map(i => { const m = new THREE.Mesh(world.lampGeo, new THREE.MeshBasicMaterial({ color: '#ef5a4c' })); m.position.set(W / 2 - 1.5 + i * .46, WALL - .55, -D / 2 + .1); m.userData.dyn = 1; this.g.add(m); return m; });
    for (const d of cfg.cast) { const n = new Npc({ ...d, routine: d.routine.filter(r => this.spots[r[1]]) }, this, world.props); n.root.position.y = 0; this.g.add(n.root); this.npcs.push(n); }
    // figurantes que circulam perto da fachada quando o prédio é visto de fora
    this.walkers = cfg.cast.slice(-3).map((d, i) => { const ch = new Character({ ...d.look, top: ['#ffffff', dept.color, '#ffe08a'][i], height: 1 }, world.props); ch.setShadow(false); this.g.add(ch.root); const w = { ch, wait: i, path: null }; const p = this.front(); ch.root.position.set(p[0], 0, p[1]); return w; });
    this.busy = 0; this.setProgress(0); this.setMode(false);
  }
  front() { for (let i = 0; i < 40; i++) { const side = Math.random() < .68, x = side ? -7.6 + Math.random() * 15 : 5.4 + Math.random() * 2.6, z = side ? 3.4 + Math.random() * 2.8 : -5.6 + Math.random() * 11; if (this.nav.free(x, z)) return [x, z]; } return [0, 5.8]; }
  walk(dt) {
    for (const w of this.walkers) {
      if (!w.ch.root.visible) continue; const p = w.ch.root.position; if (w.path?.length) { const [x, z] = w.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), m = Math.min(d, 1.5 * dt); if (d > .01) { p.x += dx / d * m; p.z += dz / d * m; const a = Math.atan2(dx, dz) - w.ch.root.rotation.y; w.ch.root.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9); } if (d < .1) w.path.shift(); w.ch.pose('Walking', dt, { pace: .95 }); }
      else { w.wait -= dt; w.ch.pose(w.act || 'Idle', dt); if (w.wait < 0) { const t = this.front(); w.path = this.nav.path(p.x, p.z, t[0], t[1]); w.wait = 1.5 + Math.random() * 3.5; w.act = ['Idle', 'Talking', 'Thinking'][Math.random() * 3 | 0]; } }
    }
  }
  mesh(g, m, cast, recv) { const o = new THREE.Mesh(g, m); o.castShadow = !!cast; o.receiveShadow = !!recv; this.g.add(o); return o; }
  spot(n, who) { const s = this.spots[n]; if (!s) return null; if (s.by && who && s.by !== who) return null; return s; }
  setMode(inside) {
    this.inside = inside; this.facade.visible = !inside; const max = this.world.q.crowd;
    this.crowd = max; this.npcs.forEach(n => { n.root.visible = true; n.ch.setShadow(inside); }); this.walkers.forEach((w, i) => { w.ch.root.visible = !inside && i < Math.ceil(max / 2); });
  }
  setProgress(k) {
    this.k = k; this.p = k / 3; this.leds.forEach((l, i) => l.visible = i < k); this.lamps.forEach((l, i) => l.material.color.set(i < k ? '#35d07f' : '#ef5a4c'));
    const v = mix(.86, 1, this.p); this.mat.color.setRGB(v * mix(.97, 1, this.p), v, v * mix(1.02, 1, this.p)); this.floorMat.color.setScalar(v);
    while (this.bots.length < k) { const b = makeBot(this.dept.color, this.world.propMat, this.world.ledMat); b.userData.a = this.bots.length * 2.1; b.userData.dyn = 1; this.g.add(b); this.bots.push(b); } while (this.bots.length > k) this.g.remove(this.bots.pop());
    this.paint(0);
  }
  paint(t) { for (const q of this.screens) { drawScreen(q.cv, q.type, this.p, t, this.dept.color); q.tex.needsUpdate = true; } }
  update(dt, t) {
    let c = 0; for (const n of this.npcs) { if (!this.inside) { const p = n.root.position; n.root.visible = (p.x > 2.2 || p.z > .4) && c < this.crowd; if (n.root.visible) c++; } n.update(dt, this.npcs); }
    if (!this.inside) this.walk(dt);
    this.lamps.forEach((l, i) => { if (i >= this.k) l.material.color.setRGB(.86 + .1 * Math.sin(t * 5 + i), .1 + .09 * Math.sin(t * 5 + i), .08); });
    this.bots.forEach((b, i) => { const a = t * .32 + b.userData.a, r = 1 + i * .16; const x = Math.sin(a) * 5.2 * r, z = Math.sin(a * 1.7 + i) * 3.6, nx = Math.sin(a + .02) * 5.2 * r, nz = Math.sin((a + .02) * 1.7 + i) * 3.6; b.position.set(clamp(x, -8, 8), 2.55 + Math.sin(t * 2 + i) * .12, z); b.rotation.y = Math.atan2(nx - x, nz - z); b.rotation.z = Math.sin(t * 1.5 + i) * .08; });
    if (this.inside && !this.world.soft) { this.busy -= dt; if (this.busy < 0) { this.busy = .16; this.paint(t); } }
  }
}

export class World {
  constructor(canvas, hooks, renderer) {
    this.canvas = canvas; this.soft = !!renderer; this.hooks = hooks; this.rooms = {}; this.mode = 'building'; this.e = 0; this.dirE = 0; this.t = 0; this.zoom = 1; this.pan = { x: 0, y: 0 }; this.inset = { l: 0, t: 0, r: 0, b: 0 }; this.markers = {}; this.q = { ratio: 2, shadow: 2048, crowd: 5, fps: 60, level: 'alta' };
    this.r = renderer || new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.bg = new THREE.Color(SKY); this.scene.background = this.bg; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 260); this.cam.position.copy(DIR).multiplyScalar(120); this.cam.lookAt(0, 0, 0);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#dfe5f0', 2.3); this.sun = new THREE.DirectionalLight('#fff1d6', 1.62); this.sun.castShadow = true; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .03; this.scene.add(this.hemi, this.sun, this.sun.target);
    this.glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .26, depthWrite: false }); this.facadeMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .13, depthWrite: false }); this.ledMat = new THREE.MeshBasicMaterial({ vertexColors: true });
    const pr = makeProps(); this.props = pr; this.propMat = pr.propMat; const lg = new Builder(); lg.box(.3, .3, .1, 0, -.15, 0, '#fff', { c: .08 }); this.lampGeo = lg.geometry('solid'); this.lampGeo.deleteAttribute('color');
    this.em = emotes(); this.sprites = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(this.em.talk); s.visible = false; s.renderOrder = 10; this.scene.add(s); this.sprites.push(s); }
    this.conf = new Confetti(this.scene); this.ray = new THREE.Raycaster();
    const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)); this.hl = new THREE.Group(); this.hl.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: '#ffc62b' })), new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffc62b', transparent: true, opacity: .2, depthWrite: false }))); this.hl.visible = false; this.scene.add(this.hl);
    this.ringM = new THREE.Mesh(new THREE.RingGeometry(.46, .6, 28), new THREE.MeshBasicMaterial({ color: '#ffc62b', transparent: true, opacity: .9, depthWrite: false })); this.ringM.rotation.x = -Math.PI / 2; this.ringM.visible = false; this.scene.add(this.ringM);
    this.dest = new THREE.Mesh(new THREE.RingGeometry(.16, .24, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); this.dest.rotation.x = -Math.PI / 2; this.dest.visible = false; this.scene.add(this.dest);
    for (const o of [this.hl, this.ringM, this.dest]) o.userData.dyn = 1; this.bindInput(); this.lost = false;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; hooks.context?.('lost'); }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.r.shadowMap.needsUpdate = true; for (const r of Object.values(this.rooms)) r.paint(this.t); hooks.context?.('restored'); });
  }
  /** Constrói um andar por vez para mostrar progresso real de carregamento */
  *build() {
    for (const d of DEPTS) { const r = new Room(d, this); this.rooms[d.id] = r; this.scene.add(r.g); yield d.name; }
    this.buildCity(); yield 'Praça e cobertura';
    this.bExt = extent(-W / 2 - 1.6, W / 2 + 1.6, -1, SP * 7 + 3, -D / 2 - 1.6, D / 2 + 1.6); this.view = { cx: this.bExt.cx, cy: this.bExt.cy, upp: .05 }; this.setSun(); this.setQuality(this.q.level); this.resize(); this.snap();
  }
  buildCity() {
    const b = new Builder(), gy = -SLAB; const G = this.ground = new THREE.Group(), T = this.roof = new THREE.Group();
    b.box(64, .5, 56, 0, gy - .52, 0, '#93d3a0', { c: .1 }); b.box(63.4, 2.2, 55.4, 0, gy - 2.6, 0, '#b98a63', { c: .3 }); b.box(62.6, 1.4, 54.6, 0, gy - 3.8, 0, '#9a6f4d', { c: .3 }); b.box(30, .06, 25, 0, gy - .02, 0, '#f3ead9', { c: .02 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) b.box(3.3, .02, 3.5, -13.3 + i * 3.33, gy + .035, -10.6 + j * 3.55, '#eadfc9', { c: .004 });
    b.box(64, .05, 5, 0, gy - .02, 18.6, '#66727f', { c: .01 }); b.box(5, .05, 56, 20.2, gy - .015, 0, '#66727f', { c: .01 }); for (let i = 0; i < 13; i++) { b.box(1.6, .02, .16, -30 + i * 4.4, gy + .03, 18.6, '#fff', { c: .002 }); if (Math.abs(-26 + i * 4.4 - 18.6) > 3) b.box(.16, .02, 1.6, 20.2, gy + .035, -26 + i * 4.4, '#fff', { c: .002 }); }
    for (let i = 0; i < 6; i++) { b.box(.5, .02, 3, 7.5 + i * .95, gy + .04, 18.6, '#fff', { c: .002 }); }
    for (const [x, z, s] of [[-13, 10.4, 1.1], [-9.5, 11.6, .9], [-14, 5.8, 1], [13.4, 10.6, 1.05], [13.6, 5.4, .95], [13.2, -1, 1.1], [13.4, -7, .95], [-13.6, -2, 1], [-23, 13, 1.3], [-27, 4, 1.4], [25.4, 9, 1.2], [26, -3, 1.3], [-20, 22.5, 1.2], [2, 23, 1.1], [14, 23.6, 1.3], [-8, 23.8, 1]]) F.tree(b, x, gy, z, s);
    for (const [x, z] of [[-4, 11.4], [5.6, 11.4]]) { b.box(3.4, .4, 1.1, x, gy, z, '#ffffff', { c: .06 }); b.box(3, .16, .8, x, gy + .36, z, '#5a4232', { c: .02 }); for (let i = 0; i < 7; i++) b.rock(.24, x - 1.25 + i * .42, gy + .62, z + (i % 2 ? .12 : -.12), ['#ff8fb8', '#ffc62b', '#4fb368', '#ffffff'][i % 4]); }
    const NB = [[-25, -14, 8, 9, 8, '#cfe9ee'], [-26, -5, 6, 5, 6, '#dcebd8'], [-15, -22, 9, 13, 7, '#d9e6f3'], [-3, -23, 8, 8, 7, '#f1dfd2'], [9, -23.5, 9, 11, 7, '#d3e6ea'], [27.5, -15, 7, 7, 8, '#ecdfef'], [27.5, -23, 7, 12, 6, '#d5e4f1']];
    for (const [x, z, w, h, d, c] of NB) { b.box(w, h, d, x, gy, z, c, { c: .12 }); b.box(w + .3, .3, d + .3, x, gy + h, z, '#ffffff', { c: .06 }); for (let j = 0; j < h / 2 - .6; j++) { for (let i = 0; i < w / 1.7 - .8; i++) b.box(.8, .9, .06, x - w / 2 + 1.1 + i * 1.7, gy + 1 + j * 2, z + d / 2, '#a9cfda', { c: .01 }); for (let i = 0; i < d / 1.7 - .8; i++) b.box(.06, .9, .8, x + w / 2, gy + 1 + j * 2, z - d / 2 + 1.1 + i * 1.7, '#9cc4d1', { c: .01 }); } }
    b.box(5, .22, 2.4, 3, SP - 1.1, D / 2 + 1.5, '#17324d', { c: .06 }); for (const x of [.9, 5.1]) b.cyl(.09, .09, SP - 1.1 + SLAB, x, gy, D / 2 + 2.4, METAL, { seg: 8 }); b.box(4.6, .06, 2.2, 3, gy + .04, D / 2 + 1.6, '#ef5a4c', { c: .01 });
    const add = (bb, grp, sh) => { for (const k of ['solid', 'glow', 'glass']) { const g = bb.geometry(k); if (g) { const m = new THREE.Mesh(g, k === 'solid' ? this.cityMat ||= new THREE.MeshLambertMaterial({ vertexColors: true }) : k === 'glow' ? this.ledMat : this.glassMat); m.receiveShadow = k === 'solid'; m.castShadow = sh && k === 'solid'; grp.add(m); } } };
    add(b, G, true); this.cars = [['#ef5a4c', 0], ['#1b6fe0', .37], ['#ffc62b', .7]].map(([c, o]) => { const q = new Builder(); F.car(q, 0, 0, 0, 0, c); const g = new THREE.Group(); add(q, g, false); g.userData.o = o; g.userData.dyn = 1; G.add(g); return g; }); this.gy = gy;
    // cobertura
    const y = SP * 7 - .02, r = new Builder(); r.box(W + .7, .34, D + .7, 0, y - .3, 0, '#ffffff', { c: .06 }); r.box(W - .2, .06, D - .2, 0, y + .04, 0, '#dfe7ea', { c: .02 }); for (const s of [-1, 1]) { r.box(W + .7, .4, .2, 0, y, s * (D / 2 + .25), '#17324d', { c: .04 }); r.box(.2, .4, D + .7, s * (W / 2 + .25), y, 0, '#17324d', { c: .04 }); }
    r.box(4, 1.7, 3, -5.6, y, -4, '#ffffff', { c: .08 }); r.box(4.2, .2, 3.2, -5.6, y + 1.7, -4, '#17324d', { c: .04 }); r.box(1, 1.3, .06, -5.6, y + .05, -2.48, '#1aa6b7'); for (let i = 0; i < 3; i++) { r.box(1.3, .9, 1.1, 1.2 + i * 1.7, y, -5.4, '#cfd8de', { c: .05 }); r.cyl(.4, .4, .08, 1.2 + i * 1.7, y + .9, -5.4, '#8b98a5', { seg: 14 }); }
    r.cyl(2.3, 2.3, .05, 2.6, y + .09, -1.1, '#17324d', { seg: 28 }); r.cyl(2, 2, .05, 2.6, y + .11, -1.1, '#5b7086', { seg: 28 }); for (const s of [-.6, .6]) r.box(.36, .03, 2, 2.6 + s, y + .16, -1.1, '#ffffff', { c: .004 }); r.box(1.2, .03, .36, 2.6, y + .16, -1.1, '#ffffff', { c: .004 });
    r.box(6.6, .3, 3, 4.8, y + .06, 3.8, '#8ccf9a', { c: .06 }); F.tree(r, 2.6, y + .3, 4.2, .6); F.tree(r, 6.8, y + .3, 3.4, .7); r.box(1.8, .1, .5, 4.7, y + .62, 4.2, '#c98f5a'); for (const x of [4, 5.4]) r.box(.1, .3, .4, x, y + .35, 4.2, DARK);
    // letreiro CMC em blocos
    const L = (x, cells) => cells.forEach(([i, j, w, h]) => r.box(w, h, .4, x + i, y + .75 + j, 6.6, '#ffc62b', { c: .05 })); const C = [[0, 0, 1.5, .42], [0, 1.5, 1.5, .42], [-.54, 0, .42, 1.92]]; L(-6.4, C); L(-3.9, [[-.7, 0, .42, 1.92], [.7, 0, .42, 1.92], [-.3, 1, .5, .6], [.3, 1, .5, .6], [0, .72, .46, .6]]); L(-1.4, C); for (const x of [-6.6, -3.9, -1.5]) r.box(.12, .8, .12, x, y, 6.5, DARK, { c: .02 });
    add(r, T, false);
    const st = (fn) => { const q = new Builder(); fn(q); const g = new THREE.Group(); add(q, g, false); g.visible = false; T.add(g); return g; };
    this.stages = [
      [1, st(q => { q.cyl(.07, .07, 3, -5.6, y + 1.9, -4, METAL, { seg: 6 }); q.ball(.16, -5.6, y + 5, -4, '#ef5a4c', { glow: 1 }); for (let i = 0; i < 3; i++) q.ring(.35 + i * .25, .035, -5.6, y + 4.3, -4, '#1b6fe0', { glow: 1, rx: Math.PI / 2 }); })],
      [2, st(q => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { q.box(2, .06, 1.2, -5.8 + i * 2.2, y + .5, 1.2 + j * 1.6, '#17467e', { rx: .45, c: .01 }); q.box(1.8, .02, .04, -5.8 + i * 2.2, y + .57, 1.2 + j * 1.6, '#7fc8ff', { rx: .45, c: .002 }); q.box(.1, .5, .1, -5.8 + i * 2.2, y, 1.2 + j * 1.6, DARK); } })],
      [4, st(q => { q.cyl(.5, .6, .3, 7, y, -1, '#ffffff', { seg: 14 }); q.cyl(.12, .12, .8, 7, y + .3, -1, METAL, { seg: 8 }); q.cyl(1.2, .25, .5, 7, y + 1.1, -1, '#ffffff', { rz: -.6, rx: .3, seg: 18 }); q.ball(.12, 7.3, y + 1.9, -.8, '#1aa6b7', { glow: 1 }); })],
      [6, st(q => { for (let i = 0; i < 12; i++) q.ball(.09, Math.cos(i / 12 * TAU) * 9.6, y + 1.1, Math.sin(i / 12 * TAU) * 7.8, '#ffffff', { glow: 1, seg: 6 }); })],
    ];
    const hb = new Builder(); hb.ball(.8, 0, 0, 0, '#8ff5dc', { glow: 1, seg: 12 }); hb.ring(1.5, .06, 0, 0, 0, '#ffffff', { glow: 1, rx: 1.3 }); hb.ring(1.9, .05, 0, 0, 0, '#ffc62b', { glow: 1, rx: 1.8 }); this.holo = new THREE.Group(); add(hb, this.holo, false); this.holo.scale.setScalar(1.7); this.holo.position.set(0, y + 3.6, 0); this.holo.visible = false; this.holo.userData.dyn = 1; T.add(this.holo);
    this.clouds = [[-20, 22, -30, 1.5], [26, 27, -26, 1.2], [-34, 12, -14, 1.1], [36, 14, -34, 1.6], [-30, 4, 16, 1]].map(([x, yy, z, s2]) => { const q = new Builder(); for (const [a, bb, c2, rr] of [[0, 0, 0, 1.5], [1.6, -.2, .3, 1.15], [-1.6, -.25, .2, 1.2], [2.7, -.5, 0, .75], [-2.7, -.5, 0, .7], [.5, .6, -.2, 1.1]]) q.ball(rr * s2, a * s2, bb * s2, c2 * s2, '#ffffff', { glow: 1, seg: 9, s: [1, .72, 1] }); const g = new THREE.Group(); add(q, g, false); g.position.set(x, yy, z); g.userData.x = x; this.ground.add(g); return g; });
    // linha de dados que sobe pelo prédio
    this.spine = DEPTS.map(d => { const q = new Builder(), yy = (d.floor - 1) * SP; for (const [x, z] of [[W / 2 + .16, -D / 2 - .1], [-W / 2 - .1, D / 2 + .16]]) q.box(.14, SP - .1, .14, x, yy, z, d.color, { glow: 1, c: .02 }); const g = new THREE.Group(); add(q, g, false); g.visible = false; this.rooms[d.id].facade.add(g); g.position.y = -yy; return g; });
    this.scene.add(G, T); this.drones = [0, 1, 2].map(i => { const g = makeBot(['#ffc62b', '#ef5a4c', '#1b6fe0'][i], this.propMat, this.ledMat); g.scale.setScalar(1.9); g.visible = false; g.userData.dyn = 1; this.scene.add(g); return g; });
  }
  setProgress(byDept) {
    let done = 0; for (const d of DEPTS) { const k = byDept[d.id] || 0; if (this.rooms[d.id].k !== k) this.rooms[d.id].setProgress(k); if (k === 3) done++; this.spine[d.floor - 1].visible = k === 3; }
    this.done = done; this.stages.forEach(([n, g]) => g.visible = done >= n); this.holo.visible = done === 7; this.drones.forEach((g, i) => g.userData.on = done >= 2 + i * 2);
  }
  setQuality(level) {
    this.q.level = level; const mob = Math.min(innerWidth, innerHeight) < 600, Q = { leve: { ratio: 1, shadow: 0, crowd: 2 }, media: { ratio: 1.5, shadow: 1024, crowd: 3 }, alta: { ratio: mob ? 2 : 2, shadow: mob ? 1024 : 2048, crowd: mob ? 3 : 5 } }[level];
    Object.assign(this.q, Q); this.r.setPixelRatio(Math.min(devicePixelRatio || 1, Q.ratio)); this.sun.castShadow = Q.shadow > 0; if (Q.shadow) { this.sun.shadow.mapSize.set(Q.shadow, Q.shadow); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } this.r.shadowMap.needsUpdate = true;
    for (const r of Object.values(this.rooms)) r.setMode(r === this.room && this.mode === 'room'); this.resize();
  }
  setSun() {
    const inside = this.mode === 'room', y = inside ? this.room.y : SP * 3.5, s = inside ? 13.5 : 25, c = this.sun.shadow.camera; this.sun.target.position.set(0, y, 0); this.sun.position.set(15, y + 23, 21); c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 1; c.far = 80; c.updateProjectionMatrix(); this.r.shadowMap.autoUpdate = inside; this.r.shadowMap.needsUpdate = true;
  }
  resize() { const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; this.w = w; this.h = h; this.r.setSize(w, h, false); this.dirty = true; }
  setInset(i) { this.inset = { l: 0, t: 0, r: 0, b: 0, ...i }; }
  goal(ext, zoom = 1) {
    const i = this.inset, sw = Math.max(120, this.w - i.l - i.r), sh = Math.max(120, this.h - i.t - i.b), upp = Math.max(ext.w / sw, ext.h / sh) / zoom;
    return { upp, cx: ext.cx - ((i.l + sw / 2) - this.w / 2) * upp + (zoom > 1 ? this.pan.x : 0), cy: ext.cy + ((i.t + sh / 2) - this.h / 2) * upp + (zoom > 1 ? this.pan.y : 0) };
  }
  /** Enquadramento da sala; quando alguém fala, a câmera se aproxima sem perder o contexto */
  roomExt() {
    const f = this.close && (this.focusN?.root.position || this.focusO), e = this.rExt; if (!f || !this.room) return e; const v = new THREE.Vector3(f.x, this.room.y + 1.1, f.z), cx = v.dot(RIGHT), cy = v.dot(UP);
    return { w: e.w * .66, h: e.h * .62, cx: mix(e.cx, cx, .8), cy: mix(e.cy, cy, .85) };
  }
  snap() { const g = this.goal(this.mode === 'room' ? this.rExt : this.bExt, this.zoom); this.view = g; this.bView = this.goal(this.bExt, this.mode === 'building' ? this.zoom : 1); this.rView = this.rExt ? this.goal(this.rExt, this.zoom) : g; }
  enter(id, done) {
    if (this.mode === 'room' && this.room?.dept.id === id && this.dirE >= 0) { done?.(); return; }
    if (this.mode === 'room') { this.leave(() => this.enter(id, done), .55); return; }
    this.room = this.rooms[id]; this.rExt = extent(-W / 2 - .2, W / 2 + .3, this.room.y - .3, this.room.y + WALL, -D / 2 - .2, D / 2 + .3); this.zoom = 1; this.pan = { x: 0, y: 0 }; this.bView = this.goal(this.bExt); this.rView = this.goal(this.rExt); this.mode = 'room'; this.setSun(); this.room.setMode(true); this.r.shadowMap.autoUpdate = true;
    const P = this.room.spots.player; this.player && this.placePlayer(P); this.speed = this.soft ? 99 : 1 / 1.35; this.dirE = 1; this.onE = done; this.hover = null;
  }
  leave(done, dur = 1.15) { if (this.mode === 'building') { done?.(); return; } this.unfocus(); this.zoom = 1; this.bView = this.goal(this.bExt); this.dirE = -1; this.speed = this.soft ? 99 : 1 / dur; this.onE = done; for (const r of Object.values(this.rooms)) r.g.visible = true; this.ground.visible = this.roof.visible = true; }
  /** Quem joga também caminha pela sala */
  setPlayer(look) { const at = this.player?.root; const c = new Character(look, this.props); if (at) { c.root.position.copy(at.position); c.root.rotation.copy(at.rotation); at.removeFromParent(); } this.player = c; this.pState = 'Idle'; this.pPath = null; if (this.room) { this.room.g.add(c.root); if (!at) this.placePlayer(this.room.spots.player); } }
  placePlayer(s) { const p = this.player; this.room.g.add(p.root); p.root.position.set(s.x, 0, s.z); p.root.rotation.y = s.ry; this.pPath = null; this.pState = 'Idle'; }
  walkTo(x, z, look, cb) {
    if (!this.player) { cb?.(); return; } const p = this.player.root.position, path = this.room.nav.path(p.x, p.z, x, z); this.pLook = look; this.pCb = cb; clearTimeout(this.pT);
    if (!path || !path.length) { this.pPath = null; this.pState = 'Idle'; this.finishWalk(); return; } this.pPath = path; this.pState = 'Walking'; const e = path[path.length - 1]; this.dest.position.set(e[0], this.room.y + .04, e[1]); this.dest.visible = !look; this.destT = 1;
    if (cb) this.pT = setTimeout(() => this.finishWalk(), 1500);
  }
  finishWalk() { clearTimeout(this.pT); const f = this.pCb; this.pCb = null; f?.(); }
  source(id) { return this.room?.npcs.find(n => n.id === id) || this.room?.objs.find(o => o.id === id); }
  /** Vai até a pessoa ou o objeto e avisa quando chegar */
  approach(id, cb) {
    const s = this.source(id); if (!s) { cb?.(); return; } this.unfocus(true);
    if (s instanceof Npc) { const a = s.root.position, q = this.player.root.position, N = this.room.nav; let best = null, bs = 1e9; for (let i = 0; i < 16; i++) for (const r of [1.25, 1.6, 2]) { const f = i / 16 * TAU, x = a.x + Math.sin(f) * r, z = a.z + Math.cos(f) * r; if (!N.free(x, z) || this.room.npcs.some(n => n !== s && Math.hypot(n.root.position.x - x, n.root.position.z - z) < .8)) continue; const side = Math.abs(Math.sin(f) - Math.cos(f)) / 1.414, front = (Math.sin(f) + Math.cos(f)) / 1.414, sc = (1 - side) * 5 + Math.max(0, front) * 2 + r + Math.hypot(q.x - x, q.z - z) * .12; if (sc < bs) { bs = sc; best = [x, z]; } }
      best ||= [a.x + 1.2, a.z]; s.hold(true, this.player.root.position); this.focusN = s; this.walkTo(best[0], best[1], a, cb); }
    else { const t = this.room.spots[s.at]; this.focusO = s; this.walkTo(t.x + .5, t.z + .35, { x: s.x, z: s.z }, cb); }
  }
  unfocus(keep) { if (this.focusN) { this.focusN.hold(false); this.focusN.ch.glow(0); } this.focusN = this.focusO = null; if (!keep) { this.pState = this.pPath ? 'Walking' : 'Idle'; } }
  talking(on) { if (!this.pPath) this.pState = on ? 'Talking' : 'Idle'; }
  react(kind) {
    const r = this.room; if (!r) return; if (kind === 'ok') { r.npcs.forEach((n, i) => setTimeout(() => n.react('cheer', 2.6 + Math.random()), i * 70)); this.conf.burst(0, r.y + 1.6, 0, 1); this.pReact = 2.4; this.pMood = 'cheer'; } else if (kind === 'party') { r.npcs.forEach(n => n.react('cheer', 5.5)); this.conf.burst(0, r.y + 1.5, 0, 1.7, 11); this.pReact = 5; this.pMood = 'cheer'; } else { r.npcs.slice(0, 3).forEach(n => n.react('sad', 2)); this.pReact = 1.6; this.pMood = 'sad'; }
  }
  finale() { this.conf.burst(0, SP * 7 + 2, 0, 3.2, 14); }
  setMarkers(m) { this.markers = m || {}; }
  portrait(look, bg) { try { return portrait(this.r, look, bg); } catch { return ''; } }
  project(x, y, z) { const v = new THREE.Vector3(x, y, z); return { x: this.w / 2 + (v.dot(RIGHT) - this.view.cx) / this.view.upp, y: this.h / 2 - (v.dot(UP) - this.view.cy) / this.view.upp }; }
  tagPoint(f) { const r = this.rooms[DEPTS[f].id]; return this.project(-W / 2, r.g.position.y + 1.5, D / 2); }
  labelPoint(id) { const s = this.source(id); if (!s) return null; return s instanceof Npc ? this.project(s.root.position.x, this.room.g.position.y + (s.sit ? 1.85 : 2.15), s.root.position.z) : this.project(s.x, this.room.g.position.y + s.y + s.h / 2 + .1, s.z); }
  // ---------- entrada ----------
  bindInput() {
    const c = this.canvas, P = new Map(); let moved = 0, start = null, pd = 0, pz = 1; c.style.touchAction = 'none';
    const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', e => { P.set(e.pointerId, pos(e)); moved = 0; start = pos(e); try { c.setPointerCapture(e.pointerId); } catch { } if (P.size === 2) { const [a, b] = [...P.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); pz = this.zoom; } });
    c.addEventListener('pointermove', e => {
      const p = pos(e); if (!P.has(e.pointerId)) { if (e.pointerType === 'mouse') this.hoverAt(...p); return; } const o = P.get(e.pointerId); P.set(e.pointerId, p); moved += Math.hypot(p[0] - o[0], p[1] - o[1]);
      if (P.size === 2) { const [a, b] = [...P.values()]; this.setZoom(pz * Math.hypot(a[0] - b[0], a[1] - b[1]) / pd); } else if (this.zoom > 1 && moved > 8) { this.pan.x -= (p[0] - o[0]) * this.view.upp; this.pan.y += (p[1] - o[1]) * this.view.upp; this.clampPan(); }
    });
    const up = e => { const had = P.size; P.delete(e.pointerId); if (e.type === 'pointerup' && had === 1 && moved < 10 && start) this.click(...pos(e), e.pointerType !== 'mouse'); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => { this.setHover(null); });
    c.addEventListener('wheel', e => { e.preventDefault(); this.setZoom(this.zoom * Math.exp(-e.deltaY * .0012)); }, { passive: false });
  }
  setZoom(z) { this.zoom = clamp(z, 1, 2.4); this.clampPan(); }
  clampPan() { const e = this.mode === 'room' ? this.rExt : this.bExt; if (!e) return; const k = (1 - 1 / this.zoom) / 2; this.pan.x = clamp(this.pan.x, -e.w * k, e.w * k); this.pan.y = clamp(this.pan.y, -e.h * k, e.h * k); if (this.zoom <= 1) this.pan = { x: 0, y: 0 }; }
  rayAt(x, y) { const v = this.view, o = new THREE.Vector3().addScaledVector(RIGHT, v.cx + (x - this.w / 2) * v.upp).addScaledVector(UP, v.cy - (y - this.h / 2) * v.upp).addScaledVector(DIR, 120); return new THREE.Ray(o, DIR.clone().negate()); }
  pick(x, y, fat = 0) {
    const ray = this.rayAt(x, y), box = new THREE.Box3(), hit = new THREE.Vector3(), f = fat ? .3 : .08; let best = null, bd = 1e9; const test = (x0, x1, y0, y1, z0, z1, data, bias = 0) => { box.min.set(x0, y0, z0); box.max.set(x1, y1, z1); if (ray.intersectBox(box, hit)) { const d = hit.distanceTo(ray.origin) - bias; if (d < bd) { bd = d; best = data; } } };
    if (this.mode === 'building') { if (this.dirE) return null; for (const d of DEPTS) { const y0 = (d.floor - 1) * SP; test(-W / 2 - .3, W / 2 + .3, y0 - .3, y0 + SP - .3, -D / 2 - .3, D / 2 + .3, { type: 'floor', id: d.id }); } return best; }
    if (this.dirE) return null; const Y = this.room.y; for (const n of this.room.npcs) { const p = n.root.position; test(p.x - .42 - f, p.x + .42 + f, Y, Y + (n.sit ? 1.6 : 1.95), p.z - .42 - f, p.z + .42 + f, { type: 'npc', id: n.id, name: n.data.name, role: n.data.role }, 30); }
    for (const o of this.room.objs) test(o.x - o.w / 2 - f, o.x + o.w / 2 + f, Y + o.y - o.h / 2, Y + o.y + o.h / 2 + f, o.z - o.d / 2 - f, o.z + o.d / 2 + f, { type: 'obj', id: o.id, name: o.name }, 15);
    if (!best && ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -Y), hit) && Math.abs(hit.x) < W / 2 && Math.abs(hit.z) < D / 2) best = { type: 'ground', x: hit.x, z: hit.z }; return best;
  }
  hoverAt(x, y) { const h = this.pick(x, y); this.setHover(h && h.type !== 'ground' ? h : null, x, y); this.canvas.style.cursor = h && h.type !== 'ground' ? 'pointer' : 'default'; }
  setHover(h, x, y) { if (this.hover?.id !== h?.id) { if (this.hoverN && this.hoverN !== this.focusN) this.hoverN.ch.glow(0); this.hoverN = h?.type === 'npc' ? this.source(h.id) : null; } this.hover = h; this.hooks.hover?.(h, x, y); }
  click(x, y, touch) { const h = this.pick(x, y, touch); if (!h) return; if (h.type === 'ground') { if (!this.locked) { this.walkTo(h.x, h.z); this.hooks.pick?.(h); } return; } this.hooks.pick?.(h); }
  // ---------- laço ----------
  start() {
    let last = performance.now(), acc = 0, slow = 0, n = 0; const loop = now => {
      this.raf = requestAnimationFrame(loop); if (document.hidden || this.lost || this.paused) { last = now; return; } const cap = this.soft ? 24 : this.q.fps, min = 1000 / (this.covered ? Math.min(20, cap) : cap) - 2, d = now - last; if (d < min) return; last = now; const dt = Math.min(.05, d / 1000);
      this.frame(dt); if (this.auto && !this.covered && !this.soft) { acc += d; n++; if (n === 90) { const f = acc / n; if (f > 34 && this.q.level !== 'leve') { if (++slow > 1) { this.setQuality(this.q.level === 'alta' ? 'media' : 'leve'); this.hooks.quality?.(this.q.level); slow = 0; } } else slow = 0; acc = n = 0; } }
    }; this.raf = requestAnimationFrame(loop);
  }
  frame(dt) {
    this.t += dt; const t = this.t, inside = this.mode === 'room';
    if (this.dirE) { this.e = clamp(this.e + this.dirE * this.speed * dt, 0, 1); if (this.e === (this.dirE > 0 ? 1 : 0)) { const f = this.onE, back = this.dirE < 0; this.dirE = 0; this.onE = null; if (back) { this.mode = 'building'; this.room.setMode(false); if (this.player) this.player.root.removeFromParent(); this.room = null; this.setSun(); } else for (const r of Object.values(this.rooms)) r.g.visible = r === this.room; if (!back) this.ground.visible = this.roof.visible = false; f?.(); } }
    const e = ease(this.e), k = this.soft ? 1 : 1 - Math.exp(-dt * 7), G1 = this.goal(this.bExt, this.mode === 'building' ? this.zoom : 1); for (const q of ['cx', 'cy', 'upp']) this.bView[q] = mix(this.bView[q], G1[q], k); if (this.rExt && this.room) { const G2 = this.goal(this.roomExt(), this.zoom), k2 = this.soft ? 1 : 1 - Math.exp(-dt * 3.6); for (const q of ['cx', 'cy', 'upp']) this.rView[q] = mix(this.rView[q], G2[q], k2); }
    const A = this.bView, B = this.rView || A, v = this.view; v.upp = Math.exp(mix(Math.log(A.upp), Math.log(B.upp), e)); const u = this.e === 0 ? 0 : this.e === 1 ? 1 : clamp((v.upp - A.upp) / ((B.upp - A.upp) || 1e-9), 0, 1); v.cx = mix(A.cx, B.cx, u); v.cy = mix(A.cy, B.cy, u);
    const c = this.cam; c.left = -this.w / 2 * v.upp; c.right = -c.left; c.top = this.h / 2 * v.upp; c.bottom = -c.top; c.position.copy(DIR).multiplyScalar(120).addScaledVector(RIGHT, v.cx).addScaledVector(UP, v.cy); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const idx = this.room ? this.room.dept.floor : 0, off = 34 * e ** 1.6;
    for (const d of DEPTS) { const r = this.rooms[d.id]; let o = 0; if (this.room && d.floor !== idx) o = (d.floor > idx ? 1 : -1) * off; r.g.position.y = r.y + o; const hv = this.mode === 'building' && !this.dirE && this.hover?.id === d.id && !this.soft ? 1 : 0; r.slide = mix(r.slide || 0, hv, 1 - Math.exp(-dt * 10)); r.g.position.x = r.g.position.z = r.slide * .9; if (r.g.visible) r.update(dt, t); }
    this.roof.position.y = this.room ? off : 0; this.ground.position.y = this.room ? -off * 1.05 : 0; this.bg.set(SKY); if (this.room) this.bg.lerp(this._bc ||= new THREE.Color(), 0), this.bg.lerp(this._bc.set(this.room.cfg.backdrop), e);
    if (this.ground.visible) for (const g of this.cars) { const s = ((t * .035 + g.userData.o) % 1) * 2; if (s < 1) { g.position.set(-31 + s * 50, this.gy + .02, 19.7); g.rotation.y = Math.PI / 2; } else { g.position.set(21.3, this.gy + .02, 17 - (s - 1) * 44); g.rotation.y = Math.PI; } }
    if (this.ground.visible && !this.soft) this.clouds.forEach((g, i) => { g.position.x = g.userData.x + Math.sin(t * .05 + i) * 3; });
    if (this.holo.visible) { this.holo.rotation.y = t * .6; this.holo.position.y = SP * 7 + 4.4 + Math.sin(t) * .2; } this.stages[0][1].rotation.y = 0; this.drones.forEach((g, i) => { g.visible = !!g.userData.on && this.e < .3; if (g.visible) { const a = t * .28 + i * 2.1; g.position.set(Math.cos(a) * 14.5, 6 + i * 8 + Math.sin(t * .8 + i) * 1.1, Math.sin(a) * 12.5); g.rotation.y = -a; } });
    if (this.player && this.room) this.updatePlayer(dt);
    if (this.hoverN && this.hoverN !== this.focusN) this.hoverN.ch.glow(.4); if (this.focusN) { this.focusN.ch.glow(.05 + .04 * Math.sin(t * 4)); const p = this.focusN.root.position; this.ringM.position.set(p.x, this.room.g.position.y + .035, p.z); this.ringM.scale.setScalar(1 + Math.sin(t * 4) * .06); } this.ringM.visible = !!this.focusN && inside;
    const ho = this.focusO || (this.hover?.type === 'obj' ? this.source(this.hover.id) : null); this.hl.visible = !!ho && inside; if (ho) { this.hl.position.set(ho.x, this.room.g.position.y + ho.y, ho.z); this.hl.scale.set(ho.w + .12, ho.h + .12, ho.d + .12); this.hl.children[1].material.opacity = .13 + .09 * Math.sin(t * 5); }
    if (this.dest.visible) { this.destT -= dt * 1.4; this.dest.material.opacity = Math.max(0, this.destT); this.dest.scale.setScalar(1 + (1 - this.destT) * 1.6); if (this.destT <= 0) this.dest.visible = false; }
    this.drawSprites(t); this.conf.update(dt); if (!this.r.shadowMap.autoUpdate && this.mode === 'building' && this.dirE) this.r.shadowMap.needsUpdate = true;
    this.hooks.frame?.(this); this.r.render(this.scene, c);
  }
  updatePlayer(dt) {
    const p = this.player, r = p.root, turn = (a, k) => { const d = a - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * k)); };
    if (this.pPath) { const [x, z] = this.pPath[0], dx = x - r.position.x, dz = z - r.position.z, d = Math.hypot(dx, dz), m = Math.min(d, 4.4 * dt); if (d > .01) { r.position.x += dx / d * m; r.position.z += dz / d * m; turn(Math.atan2(dx, dz), 14); } if (d < .1) { this.pPath.shift(); if (!this.pPath.length) { this.pPath = null; this.pState = 'Idle'; this.finishWalk(); } } }
    else if (this.pLook) turn(Math.atan2(this.pLook.x - r.position.x, this.pLook.z - r.position.z), 9);
    if (this.pReact > 0) this.pReact -= dt; p.pose(this.pReact > 0 && !this.pPath ? 'Reacting' : this.pState, dt, { mood: this.pMood, pace: 1.7 });
  }
  drawSprites(t) {
    let i = 0; const S = this.sprites, px = this.view.upp, put = (kind, x, y, z, size) => { const s = S[i++]; if (!s) return; s.material = this.em[kind]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(size); };
    if (this.room && this.e > .75) {
      const Y = this.room.g.position.y, m = clamp(36 * px, .75, 1.9), e = clamp(24 * px, .55, 1.15);
      for (const n of this.room.npcs) { const p = n.root.position, y = Y + (n.sit ? 1.75 : 2.08); const mk = this.markers[n.id]; if (mk) put(mk, p.x, y + m * .55 + Math.sin(t * 3.2) * .09, p.z, m); else if (n.emote && n.emote !== 'none') put(n.emote, p.x, y + e * .5, p.z, e); }
      for (const o of this.room.objs) { const mk = this.markers[o.id]; if (mk) put(mk, o.x + (o.x < -8 ? .6 : 0), Y + o.y + o.h / 2 + m * .3 + Math.sin(t * 3 + o.x) * .08, o.z + (o.z < -6 ? .6 : 0), m); }
    }
    for (; i < S.length; i++) S[i].visible = false;
  }
}
