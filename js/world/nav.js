// Grade de navegação + A* com suavização. Evita que alguém atravesse uma mesa.
export class NavGrid {
  constructor(w, d, cell = .36) { this.c = cell; this.w = w; this.d = d; this.nx = Math.ceil(w / cell); this.nz = Math.ceil(d / cell); this.cost = new Uint8Array(this.nx * this.nz).fill(1); }
  ix(x) { return Math.min(this.nx - 1, Math.max(0, Math.floor((x + this.w / 2) / this.c))); }
  iz(z) { return Math.min(this.nz - 1, Math.max(0, Math.floor((z + this.d / 2) / this.c))); }
  px(i) { return (i + .5) * this.c - this.w / 2; }
  pz(j) { return (j + .5) * this.c - this.d / 2; }
  block(x, z, w, d, m = .2) {
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) if (Math.abs(this.px(i) - x) < w / 2 + m && Math.abs(this.pz(j) - z) < d / 2 + m) this.cost[j * this.nx + i] = 0;
  }
  /** Beiradas livres para ninguém caminhar em cima do rodapé */
  border(m = .45) { for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) if (Math.abs(this.px(i)) > this.w / 2 - m || Math.abs(this.pz(j)) > this.d / 2 - m) this.cost[j * this.nx + i] = 0; }
  soften(x, z, r = .5, c = 9) { for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const k = j * this.nx + i; if (this.cost[k] && Math.hypot(this.px(i) - x, this.pz(j) - z) < r) this.cost[k] = c; } }
  free(x, z) { return this.cost[this.iz(z) * this.nx + this.ix(x)] > 0; }
  nearest(x, z) {
    let b = -1, bd = 1e9;
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const k = j * this.nx + i; if (!this.cost[k]) continue; const q = (this.px(i) - x) ** 2 + (this.pz(j) - z) ** 2; if (q < bd) { bd = q; b = k; } }
    return b;
  }
  clear(x1, z1, x2, z2) {
    const l = Math.hypot(x2 - x1, z2 - z1), s = Math.ceil(l / (this.c * .4));
    for (let i = 0; i <= s; i++) { const t = s ? i / s : 0; const c = this.cost[this.iz(z1 + (z2 - z1) * t) * this.nx + this.ix(x1 + (x2 - x1) * t)]; if (c !== 1) return false; } return true;
  }
  path(x1, z1, x2, z2) {
    const nx = this.nx, N = nx * this.nz, s = this.nearest(x1, z1), e = this.nearest(x2, z2); if (s < 0 || e < 0) return null;
    const g = new Float32Array(N).fill(1e9), f = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), open = [s];
    const ex = e % nx, ez = e / nx | 0, H = k => Math.hypot(k % nx - ex, (k / nx | 0) - ez); g[s] = 0; f[s] = H(s);
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
      const k = open[bi]; open[bi] = open[open.length - 1]; open.pop(); if (k === e) break; if (done[k]) continue; done[k] = 1;
      const x = k % nx, z = k / nx | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= nx || Z >= this.nz) continue; const q = Z * nx + X; if (!this.cost[q] || done[q]) continue;
        if (dx && dz && (!this.cost[z * nx + X] || !this.cost[Z * nx + x])) continue;
        const c = g[k] + (dx && dz ? 1.414 : 1) * this.cost[q]; if (c < g[q]) { g[q] = c; f[q] = c + H(q); from[q] = k; open.push(q); }
      }
    }
    if (e !== s && from[e] < 0) return null;
    const P = []; let k = e; while (k !== -1 && k !== s) { P.push([this.px(k % nx), this.pz(k / nx | 0)]); k = from[k]; } P.reverse();
    const out = []; let cx = x1, cz = z1, i = 0; // puxa a corda
    while (i < P.length) { let j = P.length - 1; while (j > i && !this.clear(cx, cz, P[j][0], P[j][1])) j--; out.push(P[j]); [cx, cz] = P[j]; i = j + 1; }
    return out;
  }
}
