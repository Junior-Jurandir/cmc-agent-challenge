// Personagem low-poly articulado: 10 peças, poses procedurais e transição suave entre elas.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './kit.js';

const geoCache = new Map();
const LIP = '#a8544a';

function hair(b, s) {
  const h = s.hair, c = .06;
  switch (s.style) {
    case 'short': b.box(.55, .2, .52, 0, .4, -.02, h, { c }); b.box(.56, .26, .16, 0, .22, -.2, h, { c }); b.box(.3, .1, .1, .08, .42, .23, h, { c: .03 }); break;
    case 'side': b.box(.56, .19, .54, 0, .41, -.01, h, { c }); b.box(.56, .3, .18, 0, .2, -.2, h, { c }); b.box(.36, .13, .14, -.1, .4, .22, h, { c: .04, rz: .18 }); break;
    case 'long': b.box(.58, .2, .56, 0, .41, -.02, h, { c }); b.box(.58, .62, .2, 0, -.1, -.2, h, { c }); for (const x of [-.265, .265]) b.box(.09, .48, .3, x, 0, -.06, h, { c: .035 }); b.box(.3, .1, .1, -.1, .41, .24, h, { c: .03, rz: .15 }); break;
    case 'bob': b.box(.6, .2, .56, 0, .41, -.02, h, { c }); b.box(.6, .42, .24, 0, .08, -.18, h, { c }); for (const x of [-.27, .27]) b.box(.1, .36, .34, x, .1, 0, h, { c: .04 }); b.box(.5, .09, .08, 0, .42, .25, h, { c: .03 }); break;
    case 'bun': b.box(.55, .18, .53, 0, .41, -.02, h, { c }); b.box(.55, .3, .16, 0, .18, -.2, h, { c }); b.ball(.15, 0, .66, -.12, h, { seg: 8 }); break;
    case 'pony': b.box(.55, .19, .53, 0, .41, -.02, h, { c }); b.box(.55, .28, .16, 0, .2, -.2, h, { c }); b.box(.16, .46, .14, 0, -.02, -.34, h, { c: .05, rx: .2 }); b.box(.18, .06, .12, 0, .42, -.3, s.accent || '#ffd84a', { c: .02 }); break;
    case 'afro': b.ball(.4, 0, .42, -.05, h, { s: [1, .88, .95], seg: 10 }); b.box(.56, .2, .2, 0, .18, -.2, h, { c }); break;
    case 'curly': for (const [x, y, z, r] of [[0, .53, 0, .2], [-.2, .47, .08, .16], [.2, .47, .08, .16], [-.22, .44, -.14, .18], [.22, .44, -.14, .18], [0, .47, -.2, .2], [-.25, .28, -.16, .14], [.25, .28, -.16, .14], [0, .5, .18, .13]]) b.rock(r, x, y, z, h, { ry: x * 9 }); break;
    case 'buzz': b.box(.535, .12, .5, 0, .42, -.01, h, { c }); b.box(.535, .24, .1, 0, .24, -.215, h, { c: .04 }); break;
    case 'bald': b.box(.545, .16, .1, 0, .16, -.215, h, { c: .04 }); for (const x of [-.255, .255]) b.box(.05, .14, .2, x, .18, -.08, h, { c: .02 }); break;
    case 'hijab': b.box(.62, .22, .6, 0, .38, -.02, h, { c: .09 }); b.box(.62, .56, .26, 0, -.06, -.2, h, { c: .08 }); for (const x of [-.27, .27]) b.box(.12, .5, .5, x, -.04, 0, h, { c: .05 }); b.box(.5, .14, .5, 0, -.1, .02, h, { c: .05 }); break;
  }
}

function parts(s) {
  const key = JSON.stringify(s); if (geoCache.has(key)) return geoCache.get(key);
  const mk = fn => { const b = new Builder(); fn(b); return b.geometry('solid'); };
  const skin = s.skin, top = s.top, bot = s.bottom, sleeve = s.short ? skin : (s.jacket || top), body = s.jacket || top;
  const G = {
    torso: mk(b => {
      b.box(.44, .2, .28, 0, -.06, 0, bot, { c: .05 }); b.box(.5, .44, .3, 0, .08, 0, body, { c: .07 });
      b.box(.16, .12, .16, 0, .48, 0, skin, { c: .03 });
      if (s.jacket) { b.box(.17, .38, .03, 0, .13, .143, top, { c: .01 }); for (const x of [-1, 1]) b.box(.07, .3, .03, x * .1, .2, .152, body, { c: .01, rz: x * -.2 }); }
      else { b.box(.24, .07, .06, 0, .47, .1, s.collar || '#ffffff', { c: .02 }); }
      if (s.tie) { b.box(.06, .07, .03, 0, .43, .155, s.tie, { c: .01 }); b.box(.075, .24, .025, 0, .19, .162, s.tie, { c: .02 }); }
      if (s.stripe) for (let i = 0; i < 3; i++) b.box(.505, .035, .305, 0, .16 + i * .1, 0, s.stripe, { c: .07 });
      if (s.badge !== 0) { b.box(.02, .22, .01, .13, .28, .155, s.accent || '#ffd84a', { c: .002 }); b.box(.1, .12, .015, .13, .17, .163, '#ffffff', { c: .006 }); b.box(.06, .04, .01, .13, .23, .172, s.accent || '#1aa6b7', { c: .002 }); }
      if (s.scarf) b.box(.34, .1, .3, 0, .47, 0, s.scarf, { c: .04 });
    }),
    head: mk(b => {
      b.box(.52, .5, .48, 0, 0, 0, skin, { c: .11 }); for (const x of [-.27, .27]) if (s.style !== 'hijab' && s.style !== 'long' && s.style !== 'bob') b.box(.05, .13, .1, x, .18, .0, skin, { c: .02 });
      b.box(.07, .07, .05, 0, .17, .245, skin, { c: .02 }); b.box(.13, .03, .012, 0, .085, .24, LIP, { c: .005 });
      for (const x of [-.12, .12]) b.box(.12, .03, .012, x, .34, .242, s.brow || s.hair, { c: .005, rz: x * .5 });
      for (const x of [-.17, .17]) b.box(.08, .05, .008, x, .12, .24, '#f08f80', { c: .003 });
      hair(b, s);
      if (s.beard) { b.box(.44, .16, .1, 0, -.02, .19, s.hair, { c: .04 }); for (const x of [-.23, .23]) b.box(.07, .24, .16, x, .02, .1, s.hair, { c: .02 }); b.box(.13, .03, .02, 0, .085, .24, LIP, { c: .005 }); }
      if (s.mustache) b.box(.2, .05, .03, 0, .115, .245, s.hair, { c: .015 });
      if (s.glasses) { for (const x of [-.125, .125]) { b.box(.19, .025, .02, x, .305, .262, s.glasses, { c: .004 }); b.box(.19, .025, .02, x, .165, .262, s.glasses, { c: .004 }); b.box(.025, .16, .02, x - .085, .168, .262, s.glasses, { c: .004 }); b.box(.025, .16, .02, x + .085, .168, .262, s.glasses, { c: .004 }); } b.box(.06, .025, .02, 0, .245, .262, s.glasses, { c: .004 }); }
      if (s.headset) { b.ring(.3, .025, 0, .24, 0, '#2b3440', { arc: Math.PI }); for (const x of [-.29, .29]) b.box(.07, .17, .16, x, .14, 0, s.headset, { c: .03 }); b.box(.02, .02, .24, -.29, .11, .15, '#2b3440', { c: .004 }); b.box(.05, .05, .05, -.27, .09, .27, '#2b3440', { c: .015 }); }
      if (s.earring) for (const x of [-.285, .285]) b.ball(.03, x, .08, .02, s.earring, { seg: 6 });
    }),
    eyes: mk(b => { for (const x of [-.12, .12]) { b.box(.075, .11, .012, x, -.055, .002, '#22262e', { c: .02 }); b.box(.025, .03, .006, x + .015, .008, .01, '#ffffff', { c: .004 }); } }),
    armU: mk(b => { b.box(.145, .3, .17, 0, -.27, 0, s.short ? top : sleeve, { c: .045 }); if (s.short) b.box(.12, .12, .14, 0, -.3, 0, skin, { c: .03 }); }),
    armL: mk(b => { b.box(.125, .22, .145, 0, -.21, 0, sleeve, { c: .035 }); if (s.jacket) b.box(.13, .03, .15, 0, -.22, 0, top, { c: .02 }); b.box(.12, .11, .13, 0, -.31, 0, skin, { c: .04 }); if (s.watch) b.box(.135, .035, .15, 0, -.2, 0, s.watch, { c: .01 }); }),
    legU: mk(b => { b.box(.185, .34, .22, 0, -.32, 0, bot, { c: .045 }); }),
    legL: mk(b => { b.box(.165, .28, .19, 0, -.27, 0, bot, { c: .035 }); b.box(.18, .1, .3, 0, -.345, .045, s.shoe || '#2b3440', { c: .035 }); }),
  };
  geoCache.set(key, G); return G;
}

const damp = (a, b, k) => a + (b - a) * k;
const HIP = .68;

export class Character {
  constructor(spec, shared) {
    this.spec = spec; const G = parts(spec);
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const M = g => { const m = new THREE.Mesh(g, this.mat); m.castShadow = true; m.receiveShadow = false; return m; };
    this.root = new THREE.Group(); this.root.userData.dyn = 1; this.body = new THREE.Group(); this.root.add(this.body);
    this.hip = new THREE.Group(); this.hip.position.y = HIP; this.body.add(this.hip);
    this.torso = M(G.torso); this.hip.add(this.torso);
    this.head = new THREE.Group(); this.head.position.y = .57; this.hip.add(this.head); this.headMesh = M(G.head); this.head.add(this.headMesh);
    this.eyes = M(G.eyes); this.eyes.castShadow = false; this.eyes.position.set(0, .235, .243); this.head.add(this.eyes);
    const limb = (gu, gl, x, y, ly, parent) => { const u = new THREE.Group(); u.position.set(x, y, 0); u.add(M(gu)); const l = new THREE.Group(); l.position.y = ly; l.add(M(gl)); u.add(l); parent.add(u); return [u, l]; };
    [this.aL, this.fL] = limb(G.armU, G.armL, .325, .47, -.27, this.hip); [this.aR, this.fR] = limb(G.armU, G.armL, -.325, .47, -.27, this.hip);
    [this.lL, this.sL] = limb(G.legU, G.legL, .12, -.0, -.32, this.hip); [this.lR, this.sR] = limb(G.legU, G.legL, -.12, 0, -.32, this.hip);
    const h = spec.height || 1; this.root.scale.setScalar(h);
    this.prop = null; this.phase = Math.random() * 10; this.blink = 2 + Math.random() * 3; this.seated = 0; this.t = Math.random() * 20;
    this.shared = shared; this.all = []; this.root.traverse(o => o.isMesh && this.all.push(o));
  }
  setShadow(on) { for (const m of this.all) if (m !== this.eyes) m.castShadow = on; }
  glow(v) { this.mat.emissive.setRGB(v * .55, v * .4, v * .08); }
  hold(kind) {
    if (this.prop?.kind === kind) return; if (this.prop) { this.fR.remove(this.prop.mesh); this.prop = null; }
    if (!kind) return; const g = this.shared.props[kind]; if (!g) return;
    const m = new THREE.Mesh(g, this.shared.propMat); m.position.set(0, -.34, .09); this.fR.add(m); this.prop = { kind, mesh: m };
  }
  /** Interpola todas as articulações na direção da pose do estado atual */
  pose(state, dt, o = {}) {
    this.t += dt; const t = this.t, p = this.phase, k = 1 - Math.exp(-dt * 11), sit = o.sit ? 1 : 0;
    const S = Math.sin; let aLx = 0, aRx = 0, aLz = .07, aRz = -.07, fL = -.12, fR = -.12, lL = 0, lR = 0, sL = 0, sR = 0, hx = 0, hy = 0, hz = 0, tx = 0, tz = 0, bob = 0, ty = 0;
    if (sit) { lL = lR = -1.5; sL = sR = 1.45; }
    const breathe = S(t * 1.8 + p) * .012;
    switch (state) {
      case 'Walking': { const w = t * 8.2 * (o.pace || 1), a = .62; lL = S(w) * a; lR = -S(w) * a; sL = Math.max(0, S(w + 2.1)) * .9; sR = Math.max(0, -S(w + 2.1)) * .9; aLx = -S(w) * .5; aRx = S(w) * .5; fL = fR = -.4; bob = Math.abs(S(w)) * .045; tx = .05; tz = S(w) * .02; if (this.prop) { aRx = -.7; fR = -.9; } break; }
      case 'Working': if (sit) { aLx = -.62 + S(t * 9 + p) * .03; aRx = -.62 + S(t * 10.5 + p) * .03; fL = -.95 + S(t * 13 + p) * .07; fR = -.95 + S(t * 11 + p * 2) * .07; hx = .1 + S(t * .7 + p) * .05; hy = S(t * .45 + p) * .28; tx = .06; } else { aRx = -1.5 + S(t * 3 + p) * .25; fR = -.5 + S(t * 4.4) * .22; aRz = -.1 + S(t * 2.1) * .2; aLx = -.25; fL = -.9; hx = -.08; } break;
      case 'Talking': { const g = S(t * 3.1 + p), q = S(t * 2.3 + p * 1.7); aRx = -.75 + g * .3; fR = -.95 + q * .35; aRz = -.16 - Math.max(0, q) * .25; aLx = -.35 + q * .22; fL = -.8 + g * .3; aLz = .14; hx = S(t * 4.4 + p) * .07; hy = S(t * 1.1 + p) * .14; hz = S(t * 1.7) * .05; break; }
      case 'Interacting': aLx = -1.15 + S(t * 5 + p) * .1; aRx = -1.2 + S(t * 6.2) * .14; fL = -.45; fR = -.4; hx = .14; tx = .09; break;
      case 'Thinking': aRx = -1.05; aRz = .28; fR = -1.95; aLx = -.55; aLz = -.2; fL = -1.45; hx = .08 + S(t * .9) * .05; hz = .1; hy = S(t * .6 + p) * .22; break;
      case 'Reacting': if (o.mood === 'sad') { aLx = -.2; aRx = -2.1; aRz = .2; fR = -1.7; hx = .22; hy = S(t * 6) * .16; } else if (o.mood === 'wave') { aRx = -2.7; aRz = -.25 + S(t * 9) * .3; fR = -.2; hz = .08; } else { const j = Math.abs(S(t * 6.5 + p)); aLx = aRx = -2.75; aLz = .35 + S(t * 13) * .12; aRz = -.35 - S(t * 13) * .12; fL = fR = -.25; bob = sit ? j * .05 : j * .24; hx = -.15; if (!sit) { sL = sR = (1 - j) * .4; lL = lR = -(1 - j) * .2; } } break;
      default: aLx = S(t * 1.3 + p) * .05; aRx = -S(t * 1.3 + p) * .05; hy = S(t * .5 + p) * .32 * (S(t * .21 + p) > -.2 ? 1 : 0); tz = S(t * .8 + p) * .018; if (sit) { aLx = aRx = -.5; fL = fR = -.75; } if (this.prop) { aRx = -.55; fR = -1.3; }
    }
    if (o.hx !== undefined) hx += o.hx;
    const D = (g, x, z) => { g.rotation.x = damp(g.rotation.x, x, k); if (z !== undefined) g.rotation.z = damp(g.rotation.z, z, k); };
    D(this.aL, aLx, aLz); D(this.aR, aRx, aRz); D(this.fL, fL); D(this.fR, fR); D(this.lL, lL); D(this.lR, lR); D(this.sL, sL); D(this.sR, sR);
    this.torso.rotation.x = damp(this.torso.rotation.x, tx, k); this.hip.rotation.z = damp(this.hip.rotation.z, tz, k); this.hip.rotation.y = damp(this.hip.rotation.y, ty, k);
    this.head.rotation.x = damp(this.head.rotation.x, hx, k); this.head.rotation.y = damp(this.head.rotation.y, hy, k); this.head.rotation.z = damp(this.head.rotation.z, hz, k);
    this.seated = damp(this.seated, sit, k); this.hip.position.y = HIP + (.56 - HIP) * this.seated + bob + breathe;
    this.blink -= dt; if (this.blink < 0) this.blink = 2.2 + Math.random() * 3.5; this.eyes.scale.y = this.blink < .12 ? .12 : 1;
  }
}

/** Objetos que cabem na mão */
export function makeProps() {
  const mk = fn => { const b = new Builder(); fn(b); return b.geometry('solid'); };
  return {
    props: {
      paper: mk(b => { b.box(.24, .02, .32, 0, 0, .08, '#ffffff', { c: .004 }); b.box(.16, .008, .03, 0, .02, .16, '#8fa3b5', { c: .001 }); b.box(.16, .008, .03, 0, .02, .1, '#8fa3b5', { c: .001 }); b.box(.1, .008, .03, -.03, .02, .04, '#f2705d', { c: .001 }); }),
      tablet: mk(b => { b.box(.24, .025, .34, 0, 0, .08, '#2b3440', { c: .01 }); b.box(.2, .008, .28, 0, .024, .08, '#7fe0ff', { c: .002 }); }),
      cup: mk(b => { b.cyl(.055, .045, .13, 0, 0, .06, '#ffffff', { seg: 8 }); b.cyl(.058, .058, .03, 0, .1, .06, '#f39a1f', { seg: 8 }); }),
      phone: mk(b => { b.box(.08, .02, .16, 0, 0, .05, '#2b3440', { c: .01 }); }),
      box: mk(b => { b.box(.4, .28, .34, .2, -.08, .16, '#d9a464', { c: .02 }); b.box(.08, .285, .345, .2, -.082, .16, '#f6e3bd', { c: .01 }); }),
    },
    propMat: new THREE.MeshLambertMaterial({ vertexColors: true }),
  };
}

/** Retrato em PNG para os diálogos, renderizado com o mesmo motor */
export function portrait(renderer, spec, bg, size = 192) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(bg);
  const c = new Character(spec, null); c.pose('Idle', 1, {}); c.head.rotation.set(0, .1, 0); c.eyes.scale.y = 1; sc.add(c.root); c.root.rotation.y = -.35; c.root.scale.setScalar(1);
  sc.add(new THREE.HemisphereLight('#ffffff', '#c9d2dc', 2.2)); const d = new THREE.DirectionalLight('#fff4e0', 1.9); d.position.set(-2, 3, 4); sc.add(d);
  const cam = new THREE.OrthographicCamera(-.56, .56, .56, -.56, .1, 20); cam.position.set(0, 1.86, 3.5); cam.lookAt(0, 1.48, 0);
  if (renderer.soft) return renderer.shot(sc, cam, size);
  const rt = new THREE.WebGLRenderTarget(size, size, { samples: 4 }); const old = renderer.getRenderTarget();
  renderer.setRenderTarget(rt); renderer.render(sc, cam); const px = new Uint8Array(size * size * 4); renderer.readRenderTargetPixels(rt, 0, 0, size, size, px); renderer.setRenderTarget(old); rt.dispose(); c.mat.dispose();
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d'), im = x.createImageData(size, size);
  const lut = new Uint8Array(256); for (let i = 0; i < 256; i++) { const l = i / 255; lut[i] = 255 * (l <= .0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - .055); }
  for (let y = 0; y < size; y++) for (let i = 0; i < size; i++) { const a = ((size - 1 - y) * size + i) * 4, o = (y * size + i) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = lut[px[a + q]]; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); return cv.toDataURL('image/png');
}
