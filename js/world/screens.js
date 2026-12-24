// Telas das salas. Desenham símbolos, nunca métricas: p = 0 (problema) até 1 (organizado).
const R = (x, a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const seed = s => { let v = s; return () => (v = (v * 16807) % 2147483647) / 2147483647; };
const OK = '#3fc47c', BAD = '#ef5a4c', WARN = '#ffbe3d';
const check = (x, cx, cy, r) => { x.fillStyle = OK; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .28; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - r * .42, cy); x.lineTo(cx - r * .08, cy + r * .34); x.lineTo(cx + r * .45, cy - r * .36); x.stroke(); };
const alert = (x, cx, cy, r, on) => { x.fillStyle = on ? BAD : '#b8382c'; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy + r * .8); x.lineTo(cx - r, cy + r * .8); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.fillRect(cx - r * .1, cy - r * .35, r * .2, r * .6); x.fillRect(cx - r * .1, cy + r * .4, r * .2, r * .2); };

const DRAW = {
  infra(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#10222e'); const q = seed(7);
    const N = []; for (let i = 0; i < 9; i++) N.push([40 + (i % 3) * ((W - 80) / 2) + (1 - p) * (q() - .5) * 46, 46 + (i / 3 | 0) * ((H - 92) / 2) + (1 - p) * (q() - .5) * 40]);
    x.lineWidth = 4; for (let i = 0; i < 9; i++) for (const j of [i + 1, i + 3]) if (j < 9 && (j !== i + 1 || i % 3 < 2)) { const bad = (i * 5 + j) % 4 === 0 && p < .99 && (i / 9 >= p); x.strokeStyle = bad ? BAD : '#3f6f86'; x.setLineDash(bad ? [8, 8] : []); x.beginPath(); x.moveTo(...N[i]); x.lineTo(...N[j]); x.stroke(); } x.setLineDash([]);
    N.forEach((n, i) => { const ok = i < 9 * p || i % 2; R(x, n[0] - 19, n[1] - 15, 38, 30, 6, ok ? c : ((t * 2 | 0) + i) % 2 ? BAD : '#8f2f26'); R(x, n[0] - 12, n[1] - 7, 24, 4, 2, '#fff'); R(x, n[0] - 12, n[1] + 2, 15, 4, 2, 'rgba(255,255,255,.6)'); });
    const k = (t * .5) % 1; x.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(N[i][0] + (N[i + 3][0] - N[i][0]) * k, N[i][1] + (N[i + 3][1] - N[i][1]) * k, 4, 0, 7); x.fill(); }
  },
  kpi(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#ffffff'); R(x, 0, 0, W, 30, 0, c); R(x, 12, 11, 90, 8, 4, 'rgba(255,255,255,.9)'); const q = seed(11), n = 7, bw = (W * .56 - 40) / n;
    for (let i = 0; i < n; i++) { const tidy = 26 + i * 15, mess = 20 + q() * 100, h = mess + (tidy - mess) * p; R(x, 18 + i * (bw + 3), H - 20 - h, bw - 3, h, 4, p > .9 ? c : i % 3 === 0 ? BAD : i % 3 === 1 ? WARN : '#b6c2cc'); }
    const cx = W * .79, cy = H * .42; x.lineWidth = 17; x.strokeStyle = '#e4e9ed'; x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.stroke(); x.strokeStyle = p > .9 ? OK : WARN; x.beginPath(); x.arc(cx, cy, 34, -1.57, -1.57 + 6.28 * (.22 + p * .74)); x.stroke();
    if (p > .9) check(x, cx, cy, 14); else alert(x, cx, cy, 14, (t * 2 | 0) % 2); for (let i = 0; i < 3; i++) R(x, W * .64, H - 46 + i * 13, W * .3 * (1 - i * .2), 7, 3, '#ccd5dc');
  },
  crm(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#fff7ea'); const q = seed(5), k = 4, cw = (W - 24) / k;
    for (let i = 0; i < k; i++) { R(x, 12 + i * cw, 12, cw - 8, H - 24, 8, '#f3e4c8'); R(x, 18 + i * cw, 18, cw - 20, 9, 4, i === 3 ? OK : c); const m = p > .9 ? [4, 3, 3, 3][i] : [6, 1, 2, 0][i]; for (let j = 0; j < m; j++) { const o = (1 - p) * (q() - .5) * 12; R(x, 18 + i * cw + o, 34 + j * 24 + o * .5, cw - 20, 19, 4, '#fff'); R(x, 22 + i * cw + o, 39 + j * 24 + o * .5, 5, 9, 2, p > .9 ? OK : j % 2 ? BAD : WARN); R(x, 31 + i * cw + o, 41 + j * 24 + o * .5, cw - 44, 5, 2, '#ccd5dc'); } }
  },
  campaign(x, W, H, p, t, c) {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, c); g.addColorStop(1, '#ffb13d'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const k = (t * .25 | 0) % 3; x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(W * (.2 + k * .3), H * .3, 70, 0, 7); x.fill(); x.beginPath(); x.arc(W * .85, H, 90, 0, 7); x.fill();
    R(x, 22, H * .3, W * .5, 18, 9, '#fff'); R(x, 22, H * .3 + 28, W * .36, 12, 6, 'rgba(255,255,255,.8)'); R(x, 22, H * .3 + 54, 74, 22, 11, '#2b3440'); if (p > .9) check(x, W - 40, 38, 18); else if ((t * 1.6 | 0) % 2) alert(x, W - 40, 36, 18, 1);
    for (let i = 0; i < 3; i++) { x.fillStyle = i === k ? '#fff' : 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(26 + i * 16, H - 20, 5, 0, 7); x.fill(); }
  },
  arch(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#f4f7ff'); x.strokeStyle = '#dbe3f8'; x.lineWidth = 1; for (let i = 0; i < W; i += 20) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let i = 0; i < H; i += 20) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    const B = [[20, H / 2 - 18, '#ffcf4a'], [W * .33, 24, c], [W * .33, H - 60, c], [W * .62, H / 2 - 18, '#3fc47c'], [W - 66, 24, '#e24b8b'], [W - 66, H - 60, '#1aa6b7']]; const E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]];
    x.lineWidth = 4; E.forEach(([a, b], i) => { const on = i < 6 * (p * .8 + .2); x.strokeStyle = on ? '#6d7f9b' : '#d3dae6'; x.setLineDash(on ? [] : [6, 6]); x.beginPath(); x.moveTo(B[a][0] + 46, B[a][1] + 18); x.lineTo(B[b][0], B[b][1] + 18); x.stroke(); if (on) { const k = (t * .6 + i * .17) % 1; x.fillStyle = '#2b3440'; x.beginPath(); x.arc(B[a][0] + 46 + (B[b][0] - B[a][0] - 46) * k, B[a][1] + 18 + (B[b][1] - B[a][1]) * k, 4, 0, 7); x.fill(); } }); x.setLineDash([]);
    B.forEach((b, i) => { R(x, b[0], b[1], 46, 36, 8, i < 6 * (p * .8 + .25) ? b[2] : '#cfd8e6'); R(x, b[0] + 9, b[1] + 11, 28, 5, 2, '#fff'); R(x, b[0] + 9, b[1] + 20, 18, 5, 2, 'rgba(255,255,255,.7)'); });
  },
  board(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#d9a873'); R(x, 8, 8, W - 16, H - 16, 4, '#e8bd8c'); const q = seed(3), C = ['#ffffff', '#ffe07a', '#ffb4cd', '#b5e8d5', '#bcd6ff'];
    for (let i = 0; i < 10; i++) { const gx = 24 + (i % 5) * ((W - 48) / 5), gy = 20 + (i / 5 | 0) * ((H - 36) / 2), w = (W - 48) / 5 - 10, h = (H - 36) / 2 - 12; x.save(); x.translate(gx + w / 2 + (1 - p) * (q() - .5) * 26, gy + h / 2 + (1 - p) * (q() - .5) * 20); x.rotate((1 - p) * (q() - .5) * .7); R(x, -w / 2, -h / 2, w, h, 3, C[i % 5]); R(x, -w / 2 + 6, -h / 2 + 12, w - 12, 4, 2, c); R(x, -w / 2 + 6, -h / 2 + 21, w - 18, 3, 1, 'rgba(43,52,64,.35)'); R(x, -w / 2 + 6, -h / 2 + 28, w - 14, 3, 1, 'rgba(43,52,64,.35)'); x.fillStyle = '#ef5a4c'; x.beginPath(); x.arc(0, -h / 2 + 4, 4, 0, 7); x.fill(); x.restore(); }
  },
  training(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#fff'); R(x, 0, 0, W * .36, H, 0, c); x.fillStyle = '#fff'; x.beginPath(); x.arc(W * .18, H * .36, 24, 0, 7); x.fill(); x.beginPath(); x.arc(W * .18, H * .92, 42, Math.PI, 0); x.fill(); const k = 1 + (t * .5 | 0) % 4;
    for (let i = 0; i < 4; i++) { const on = i < k; R(x, W * .43, 24 + i * ((H - 40) / 4), 22, 22, 6, on ? OK : '#dde4ea'); R(x, W * .55, 30 + i * ((H - 40) / 4), W * (.36 - i % 2 * .08), 9, 4, on ? '#5b6876' : '#dde4ea'); }
  },
  world(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#1f1836'); x.fillStyle = '#3a2d5e'; for (const [a, b, w, h] of [[.08, .2, .2, .22], [.16, .45, .1, .34], [.4, .16, .16, .2], [.42, .38, .16, .36], [.58, .14, .3, .32], [.76, .56, .13, .18]]) R(x, a * W, b * H, w * W, h * H, 16, '#4a3a78');
    const P = [[.18, .3], [.21, .6], [.48, .25], [.5, .52], [.72, .3], [.82, .64]]; x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(P[i][0] * W, P[i][1] * H); x.quadraticCurveTo((P[i][0] + P[i + 1][0]) / 2 * W, P[i][1] * H - 40, P[i + 1][0] * W, P[i + 1][1] * H); x.stroke(); }
    P.forEach((q, i) => { const ok = i < 6 * p + .01; const r = 6 + Math.sin(t * 3 + i) * 2; x.fillStyle = ok ? OK : i % 2 ? WARN : BAD; x.beginPath(); x.arc(q[0] * W, q[1] * H, r, 0, 7); x.fill(); x.strokeStyle = x.fillStyle; x.beginPath(); x.arc(q[0] * W, q[1] * H, r + 6, 0, 7); x.stroke(); });
  },
  goal(x, W, H, p, t, c) {
    R(x, 0, 0, W, H, 0, '#fff'); x.lineWidth = 8; x.strokeStyle = '#f3e4c8'; x.lineCap = 'round'; const S = [[20, H - 24], [W * .28, H * .62], [W * .5, H * .7], [W * .74, H * .36], [W - 40, 34]]; x.beginPath(); S.forEach((s, i) => i ? x.lineTo(...s) : x.moveTo(...s)); x.stroke();
    const n = 1 + p * 3; x.strokeStyle = c; x.beginPath(); S.forEach((s, i) => { if (!i) x.moveTo(...s); else if (i <= n) x.lineTo(...s); }); x.stroke(); S.forEach((s, i) => { x.fillStyle = i <= n ? c : '#e3d6bd'; x.beginPath(); x.arc(...s, 8, 0, 7); x.fill(); });
    x.fillStyle = p > .9 ? OK : '#cfd8e0'; x.fillRect(W - 42, 8, 5, 30); x.beginPath(); x.moveTo(W - 37, 8); x.lineTo(W - 12, 16); x.lineTo(W - 37, 25); x.fill();
  },
};
export function drawScreen(cv, type, p, t, color) { const x = cv.getContext('2d'); x.lineCap = 'butt'; DRAW[type](x, cv.width, cv.height, p, t, color); }

/** Pisos: textura por departamento */
export function floorCanvas(kind, a, b, c) {
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 560; const x = cv.getContext('2d'), U = 40; x.fillStyle = a; x.fillRect(0, 0, 720, 560); const q = seed(9);
  if (kind === 'wood') { for (let j = 0; j < 14; j++) { let i = -(j * 53 % 120); while (i < 720) { const w = 120 + (j * 7 + i) % 40; x.fillStyle = [a, b, c][Math.floor(q() * 3)]; x.fillRect(i, j * U, w - 2, U - 2); i += w; } } }
  else if (kind === 'check') { for (let j = 0; j < 14; j++) for (let i = 0; i < 18; i++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * U, j * U, U, U); } }
  else if (kind === 'tile') { for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { x.fillStyle = (i * 7 + j * 3) % 5 === 0 ? b : (i * 3 + j) % 7 === 0 ? c : a; x.fillRect(i * 80 + 1.5, j * 80 + 1.5, 77, 77); } }
  else if (kind === 'carpet') { for (let j = 0; j < 14; j++) for (let i = 0; i < 18; i++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * U, j * U, U, U); x.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 0; k < 4; k++) (i + j) % 2 ? x.fillRect(i * U + k * 10, j * U, 4, U) : x.fillRect(i * U, j * U + k * 10, U, 4); } }
  else if (kind === 'blob') { for (const [px, pz, r, k] of [[150, 420, 130, b], [560, 150, 150, c], [390, 470, 90, b], [90, 110, 90, c], [650, 480, 80, b]]) { x.fillStyle = k; x.beginPath(); x.arc(px, pz, r, 0, 7); x.fill(); } }
  else if (kind === 'herring') { x.strokeStyle = 'rgba(0,0,0,.08)'; for (let j = -2; j < 18; j++) for (let i = -2; i < 14; i++) { const X = i * 56 + (j % 2) * 28, Y = j * 34; x.save(); x.translate(X, Y); x.rotate((i + j) % 2 ? .785 : -.785); x.fillStyle = [a, b, c][(i * 3 + j * 5 + 60) % 3]; x.fillRect(0, 0, 58, 18); x.strokeRect(0, 0, 58, 18); x.restore(); } }
  return cv;
}
