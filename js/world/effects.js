// Confete, balões de emoção, marcadores e os robozinhos que simbolizam os agentes em operação.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './kit.js';

function sprite(draw, s = 128) { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true }); }
const bubble = (x, s, fill = '#ffffff') => { x.fillStyle = 'rgba(20,35,55,.22)'; x.beginPath(); x.roundRect(12, 20, s - 24, s * .62, 30); x.fill(); x.fillStyle = fill; x.beginPath(); x.roundRect(12, 12, s - 24, s * .62, 30); x.fill(); x.beginPath(); x.moveTo(s * .4, s * .66); x.lineTo(s * .5, s * .88); x.lineTo(s * .62, s * .66); x.fill(); };
export function emotes() {
  return {
    talk: sprite((x, s) => { bubble(x, s); x.fillStyle = '#4a5a6c'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(s * (.3 + i * .2), s * .41, 9, 0, 7); x.fill(); } }),
    think: sprite((x, s) => { x.fillStyle = '#fff'; for (const [a, b, r] of [[.5, .36, .24], [.3, .4, .17], [.7, .4, .17], [.42, .72, .07], [.36, .86, .045]]) { x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.fill(); } x.fillStyle = '#7a8a9b'; x.font = '800 54px sans-serif'; x.textAlign = 'center'; x.fillText('...', s * .5, s * .44); }),
    idea: sprite((x, s) => { bubble(x, s, '#fff4c9'); x.fillStyle = '#ffb91f'; x.beginPath(); x.arc(s * .5, s * .35, 21, 0, 7); x.fill(); x.fillRect(s * .5 - 9, s * .47, 18, 10); x.fillStyle = '#6d7b88'; x.fillRect(s * .5 - 9, s * .56, 18, 6); }),
    phone: sprite((x, s) => { bubble(x, s, '#dff6e6'); x.save(); x.translate(s * .5, s * .41); x.rotate(-.7); x.fillStyle = '#2f9e5a'; x.beginPath(); x.roundRect(-8, -28, 14, 56, 7); x.fill(); x.beginPath(); x.roundRect(-2, -30, 22, 17, 7); x.fill(); x.beginPath(); x.roundRect(-2, 13, 22, 17, 7); x.fill(); x.restore(); }),
    heart: sprite((x, s) => { bubble(x, s, '#e4f9ea'); x.strokeStyle = '#2fae66'; x.lineWidth = 13; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(s * .34, s * .42); x.lineTo(s * .46, s * .54); x.lineTo(s * .68, s * .28); x.stroke(); }),
    doubt: sprite((x, s) => { bubble(x, s, '#ffe5df'); x.fillStyle = '#dd4a3b'; x.font = '800 66px sans-serif'; x.textAlign = 'center'; x.fillText('?', s * .5, s * .58); }),
    quest: sprite((x, s) => { x.fillStyle = 'rgba(20,35,55,.25)'; x.beginPath(); x.roundRect(26, 20, 76, 88, 22); x.fill(); x.fillStyle = '#ffc62b'; x.beginPath(); x.roundRect(26, 12, 76, 88, 22); x.fill(); x.fillStyle = '#4b3400'; x.beginPath(); x.roundRect(56, 26, 16, 40, 8); x.fill(); x.beginPath(); x.arc(64, 82, 9, 0, 7); x.fill(); }),
    clue: sprite((x, s) => { x.fillStyle = 'rgba(20,35,55,.25)'; x.beginPath(); x.arc(64, 68, 46, 0, 7); x.fill(); x.fillStyle = '#1b6fe0'; x.beginPath(); x.arc(64, 60, 46, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.arc(58, 54, 17, 0, 7); x.stroke(); x.beginPath(); x.moveTo(71, 67); x.lineTo(84, 80); x.stroke(); }),
    done: sprite((x, s) => { x.fillStyle = 'rgba(20,35,55,.25)'; x.beginPath(); x.arc(64, 68, 40, 0, 7); x.fill(); x.fillStyle = '#2fae66'; x.beginPath(); x.arc(64, 60, 40, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(46, 61); x.lineTo(59, 74); x.lineTo(83, 47); x.stroke(); }),
  };
}

export class Confetti {
  constructor(scene, n = 170) {
    this.n = n; this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .24), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n); this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m);
    this.p = Array.from({ length: n }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, a: 0, b: 0, s: 0 })); this.life = 0; this.o = new THREE.Object3D(); const c = new THREE.Color(), C = ['#ffc62b', '#ef5a4c', '#2fae66', '#1b6fe0', '#e24b8b', '#ffffff', '#8a5bc7']; for (let i = 0; i < n; i++) this.m.setColorAt(i, c.set(C[i % C.length]));
  }
  burst(x, y, z, spread = 1, up = 9) { this.floor = y - 1.4; this.life = 4.5; this.m.visible = true; for (const p of this.p) { const a = Math.random() * 6.28, r = Math.random() * 4.6 * spread; Object.assign(p, { x: x + (Math.random() - .5) * 3 * spread, y: y + Math.random(), z: z + (Math.random() - .5) * 3 * spread, vx: Math.cos(a) * r, vz: Math.sin(a) * r, vy: up * (.45 + Math.random() * .7), a: Math.random() * 6, b: Math.random() * 6, s: 3 + Math.random() * 7 }); } }
  update(dt) { if (this.life <= 0) return; this.life -= dt; if (this.life <= 0) { this.m.visible = false; return; } this.p.forEach((p, i) => { p.vy -= 9 * dt; p.vx *= 1 - dt * 1.1; p.vz *= 1 - dt * 1.1; if (p.vy < -2.4) p.vy = -2.4; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < this.floor) { p.y = this.floor; p.vx = p.vz = 0; } else { p.a += p.s * dt; p.b += p.s * .7 * dt; } this.o.position.set(p.x, p.y, p.z); this.o.rotation.set(p.a, p.b, 0); this.o.scale.setScalar(Math.min(1, this.life)); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
}

/** Robô ajudante: aparece na sala a cada desafio resolvido */
export function makeBot(color, solidMat, glowMat) {
  const b = new Builder(); b.box(.46, .4, .4, 0, -.2, 0, '#ffffff', { c: .12 }); b.box(.36, .24, .04, 0, -.1, .19, '#22303c', { c: .06 }); b.box(.5, .09, .44, 0, -.27, 0, color, { c: .04 }); for (const s of [-1, 1]) { b.box(.08, .16, .16, s * .26, -.08, 0, color, { c: .03 }); b.box(.07, .16, .08, s * .29, -.32, .06, '#ffffff', { c: .03 }); } b.cyl(.015, .015, .14, 0, .18, 0, '#7a8896', { seg: 5 }); b.ball(.05, 0, .35, 0, '#ffc62b', { seg: 7, glow: 1 });
  for (const s of [-1, 1]) b.box(.06, .09, .02, s * .08, -.01, .215, '#8ff5dc', { glow: 1, c: .02 }); b.cyl(.12, .05, .05, 0, -.4, 0, '#8ff5dc', { glow: 1, seg: 10 });
  const g = new THREE.Group(), a = new THREE.Mesh(b.geometry('solid'), solidMat); a.castShadow = true; g.add(a, new THREE.Mesh(b.geometry('glow'), glowMat)); return g;
}
