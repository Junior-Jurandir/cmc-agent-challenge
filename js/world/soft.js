// Versão simplificada para aparelhos sem WebGL: um rasterizador 2.5D em Canvas com buffer de profundidade.
// Desenha a mesma cena do Three.js. O cenário parado fica em cache e só pessoas e objetos móveis são refeitos.
import * as THREE from '../vendor/three.module.min.js';
const LUT = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const l = i / 4095; LUT[i] = Math.round(255 * (l <= .0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - .055)); }
const S = v => LUT[v <= 0 ? 0 : v >= 1 ? 4095 : v * 4095 | 0];

export class SoftRenderer {
  constructor(canvas) { this.soft = true; this.cv = canvas; this.x = canvas.getContext('2d'); this.shadowMap = {}; this.imgs = new Map(); this.key = ''; }
  setPixelRatio() { } getRenderTarget() { return null; }
  setSize(w, h) { const k = Math.min(1, Math.sqrt(620000 / (w * h))); this.w = Math.max(2, w * k | 0); this.h = Math.max(2, h * k | 0); this.cv.width = this.w; this.cv.height = this.h; this.alloc(); }
  alloc() { const n = this.w * this.h; this.im = this.x.createImageData(this.w, this.h); this.px = new Uint32Array(this.im.data.buffer); this.z = new Float32Array(n); this.spx = new Uint32Array(n); this.sz = new Float32Array(n); this.key = ''; }
  lights(scene) { scene.traverse(o => { if (o.isHemisphereLight) this.hemi = [o.color, o.groundColor, o.intensity / Math.PI]; if (o.isDirectionalLight) { const d = o.position.clone().sub(o.target.position).normalize(); this.sun = [d, o.color, o.intensity / Math.PI]; } }); }
  render(scene, cam) {
    scene.updateMatrixWorld(); cam.updateMatrixWorld(); this.lights(scene); const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()), st = [], dy = [], sp = [], inst = []; let key = vp.elements.map(v => v.toFixed(5)).join();
    const walk = (o, dyn) => { if (!o.visible) return; dyn ||= !!o.userData.dyn; if (o.isSprite) sp.push(o); else if (o.isInstancedMesh) inst.push(o); else if (o.isMesh) { (dyn ? dy : st).push(o); if (!dyn) { const e = o.matrixWorld.elements, c = o.material.color; key += `|${o.id},${e[12].toFixed(2)},${e[13].toFixed(2)},${c.r.toFixed(3)},${o.material.map?.version || 0}`; } } for (const c of o.children) walk(c, dyn); }; walk(scene, false);
    if (key !== this.key) { this.key = key; const b = scene.background; this.spx.fill(0xff000000 | S(b.b) << 16 | S(b.g) << 8 | S(b.r)); this.sz.fill(1e9); this.C = this.spx; this.Z = this.sz; st.sort((a, b) => a.material.transparent - b.material.transparent); for (const m of st) this.mesh(m, vp); }
    this.px.set(this.spx); this.z.set(this.sz); this.C = this.px; this.Z = this.z; dy.sort((a, b) => a.material.transparent - b.material.transparent); for (const m of dy) this.mesh(m, vp); this.x.putImageData(this.im, 0, 0);
    const v = new THREE.Vector3(), M = new THREE.Matrix4(), c = new THREE.Color(); for (const q of inst) for (let i = 0; i < q.count; i += 2) { q.getMatrixAt(i, M); v.setFromMatrixPosition(M).applyMatrix4(vp); q.getColorAt(i, c); this.x.fillStyle = '#' + c.getHexString(); this.x.fillRect((v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, 5, 7); }
    for (const s of sp) { v.setFromMatrixPosition(s.matrixWorld).applyMatrix4(vp); const d = s.scale.x * Math.abs(cam.projectionMatrix.elements[0]) * this.w / 2; this.x.drawImage(s.material.map.image, (v.x + 1) / 2 * this.w - d / 2, (1 - v.y) / 2 * this.h - d / 2, d, d); }
  }
  texture(t) { let r = this.imgs.get(t); if (!r || r.v !== t.version) { const i = t.image; r = { v: t.version, w: i.width, h: i.height, d: new Uint32Array(i.getContext('2d').getImageData(0, 0, i.width, i.height).data.buffer) }; this.imgs.set(t, r); } return r; }
  mesh(o, vp) {
    const g = o.geometry, P = g.attributes.position?.array; if (!P) return; const mt = o.material, N = g.attributes.normal?.array, K = mt.vertexColors && g.attributes.color?.array, U = g.attributes.uv?.array, I = g.index?.array, n = I ? I.length : P.length / 3, m = new THREE.Matrix4().multiplyMatrices(vp, o.matrixWorld).elements, w = o.matrixWorld.elements, W = this.w, H = this.h, lit = mt.isMeshLambertMaterial, tex = mt.map && this.texture(mt.map), mc = mt.color, em = lit ? mt.emissive : null, al = mt.transparent ? mt.opacity : 1, two = mt.side === THREE.DoubleSide, C = this.C, Z = this.Z, [hs, hg, hi] = this.hemi, [sd, sc, si] = this.sun; if (al < .02) return;
    for (let t = 0; t < n; t += 3) {
      const a = I ? I[t] : t, b = I ? I[t + 1] : t + 1, c = I ? I[t + 2] : t + 2, pr = i => { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; return [(m[0] * x + m[4] * y + m[8] * z + m[12] + 1) * .5 * W, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13])) * .5 * H, m[2] * x + m[6] * y + m[10] * z + m[14]]; };
      const A = pr(a), B = pr(b), D = pr(c); let ar = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]); if (!two && ar >= 0) continue; if (Math.abs(ar) < 1e-4) continue;
      const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], D[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], D[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], D[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], D[1]))); if (x0 > x1 || y0 > y1) continue;
      let r = mc.r, gr = mc.g, bl = mc.b; if (K) { r *= K[a * 3]; gr *= K[a * 3 + 1]; bl *= K[a * 3 + 2]; } let lr = 1, lg = 1, lb = 1;
      if (lit) { let nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]; const X = w[0] * nx + w[4] * ny + w[8] * nz, Y = w[1] * nx + w[5] * ny + w[9] * nz, Q = w[2] * nx + w[6] * ny + w[10] * nz, L = Math.hypot(X, Y, Q) || 1, k = .5 + Y / L * .5, d = Math.max(0, (X * sd.x + Y * sd.y + Q * sd.z) / L) * si; lr = (hg.r + (hs.r - hg.r) * k) * hi + sc.r * d; lg = (hg.g + (hs.g - hg.g) * k) * hi + sc.g * d; lb = (hg.b + (hs.b - hg.b) * k) * hi + sc.b * d; }
      r *= lr; gr *= lg; bl *= lb; if (em) { r += em.r; gr += em.g; bl += em.b; } const R = S(r), G = S(gr), E = S(bl), col = 0xff000000 | E << 16 | G << 8 | R, q = 1 / ar, Tr = tex && [S(lr * mc.r) / 255, S(lg * mc.g) / 255, S(lb * mc.b) / 255];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const fx = x + .5, fy = y + .5, w0 = ((B[0] - fx) * (D[1] - fy) - (B[1] - fy) * (D[0] - fx)) * q, w1 = ((D[0] - fx) * (A[1] - fy) - (D[1] - fy) * (A[0] - fx)) * q, w2 = 1 - w0 - w1; if (w0 < -.002 || w1 < -.002 || w2 < -.002) continue; const z = A[2] * w0 + B[2] * w1 + D[2] * w2, i = y * W + x; if (z >= Z[i]) continue;
        if (tex) { const u = U[a * 2] * w0 + U[b * 2] * w1 + U[c * 2] * w2, v = U[a * 2 + 1] * w0 + U[b * 2 + 1] * w1 + U[c * 2 + 1] * w2, s = tex.d[Math.min(tex.h - 1, Math.max(0, (1 - v) * tex.h | 0)) * tex.w + Math.min(tex.w - 1, Math.max(0, u * tex.w | 0))]; C[i] = 0xff000000 | Math.min(255, (s >> 16 & 255) * Tr[2]) << 16 | Math.min(255, (s >> 8 & 255) * Tr[1]) << 8 | Math.min(255, (s & 255) * Tr[0]); Z[i] = z; }
        else if (al < 1) { const s = C[i], k = 1 - al; C[i] = 0xff000000 | (s >> 16 & 255) * k + E * al << 16 | (s >> 8 & 255) * k + G * al << 8 | (s & 255) * k + R * al; } else { C[i] = col; Z[i] = z; }
      }
    }
  }
  /** Retrato isolado, em outra tela */
  shot(scene, cam, size) { const c = document.createElement('canvas'), r = new SoftRenderer(c); r.setSize(size, size); r.render(scene, cam); return c.toDataURL('image/png'); }
}
