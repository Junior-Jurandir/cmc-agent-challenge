// Cena 3D: predio isometrico de 7 andares e salas internas.
// Visual premium: fachada com vidros e letreiro, praça com paisagismo, salas
// detalhadas (mesas com monitores acesos, cadeiras, quadros, servidores com
// luzes piscando) e iluminação quente com tone mapping.
import { DEPARTMENTS } from './challenges.js';
import { ROOM_PROPS, ROOM_DECOR, NPC_NAMES } from './departments.js';
import { makeNPC, setWaypoints, updateNPC } from './npcs.js';
import { deptDone } from './game.js';

const SCREEN_COLORS = [0x38bdf8, 0x34d399, 0xfbbf24, 0xa78bfa, 0x60a5fa, 0xf472b6];
const WOOD = 0x9a6b3f, WOOD_LIGHT = 0xc89b6a, WOOD_DARK = 0x6b4423;

function canvasTexture(draw, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ---- texturas de tela e tábuas, portadas do build estático ----
// Tela de monitor: fundo escuro, faixa colorida com "CMC", linhas de gráfico e selo verde.
const _screenCache = new Map();
function screenTexture(colorCss) {
  if (_screenCache.has(colorCss)) return _screenCache.get(colorCss);
  const t = canvasTexture((g, w, h) => {
    g.fillStyle = '#0b1e33'; g.fillRect(0, 0, w, h);
    g.fillStyle = colorCss; g.fillRect(0, 0, w, 22);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 13px sans-serif'; g.fillText('CMC', 10, 16);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = 'rgba(160,210,255,' + (0.35 + Math.random() * 0.5) + ')';
      g.fillRect(14, 36 + i * 19, 60 + Math.random() * 150, 9);
    }
    g.fillStyle = '#34d399'; g.beginPath(); g.arc(222, 128, 17, 0, 7); g.fill();
    g.fillStyle = '#06263f'; g.font = 'bold 15px sans-serif'; g.fillText('✓', 215, 134);
  }, 256, 160);
  _screenCache.set(colorCss, t); return t;
}
// Quadro de indicadores: título, barras e "✓ Transformado" quando o departamento está pronto.
function boardTexture(title, colorCss, done) {
  return canvasTexture((g, w, h) => {
    g.fillStyle = done ? '#ecfdf5' : '#f4f8ff'; g.fillRect(0, 0, w, h);
    g.fillStyle = colorCss; g.fillRect(0, 0, w, 52);
    g.fillStyle = '#fff'; g.font = 'bold 25px sans-serif'; g.fillText(title, 22, 36);
    const vals = done ? [0.45, 0.6, 0.72, 0.85, 0.95] : [0.8, 0.55, 0.7, 0.4, 0.52];
    vals.forEach((v, i) => {
      g.fillStyle = done ? '#10b981' : colorCss;
      g.fillRect(45 + i * 88, h - 35 - v * 170, 52, v * 170);
    });
    g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, h - 35); g.lineTo(w - 25, h - 35); g.stroke();
    if (done) { g.fillStyle = '#059669'; g.font = 'bold 30px sans-serif'; g.fillText('✓ Transformado', 270, 95); }
  }, 512, 300);
}
// Piso de madeira em tábuas.
let _woodTex = null;
function woodTexture() {
  if (_woodTex) return _woodTex;
  _woodTex = canvasTexture((g, w, h) => {
    g.fillStyle = '#c99a67'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      g.fillStyle = (y / 64) % 2 ? '#bf8f5c' : '#d2a26f'; g.fillRect(0, y, w, 64);
      g.fillStyle = 'rgba(90,55,25,.35)'; g.fillRect(0, y, w, 3);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = 'rgba(120,75,35,.16)';
        g.fillRect(Math.random() * w, y + 8 + Math.random() * 48, 30 + Math.random() * 70, 2);
      }
    }
  }, 512, 512);
  _woodTex.wrapS = _woodTex.wrapT = THREE.RepeatWrapping; _woodTex.repeat.set(3, 2);
  return _woodTex;
}
// Balão de selo (✓) flutuante, como no build estático.
function bubbleSprite(text, color) {
  const tex = canvasTexture((g, w, h) => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(80, 70, 56, 0, 7); g.fill();
    g.beginPath(); g.moveTo(62, 116); g.lineTo(52, 150); g.lineTo(92, 120); g.fill();
    g.fillStyle = color; g.font = 'bold 62px sans-serif'; g.textAlign = 'center'; g.fillText(text, 80, 92);
  }, 160, 160);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(0.85, 0.85, 1); return sp;
}

export class Building {
  constructor(container, onFloorClick, onNPCClick, onPropClick) {
    this.container = container; this.onFloorClick = onFloorClick; this.onNPCClick = onNPCClick; this.onPropClick = onPropClick;
    this.mode = 'building'; this.currentDept = null; this.npcs = []; this.clickables = []; this.zoom = 1;
    this._mats = new Map(); this.blinkMats = []; this.clouds = [];
    this.initThree();
  }
  // ---- materiais e geometrias compartilhadas ----
  mat(color, opts = {}) {
    const key = color + '|' + (opts.roughness ?? 0.8) + '|' + (opts.metalness ?? 0) + '|' + (opts.emissive ?? 0) + '|' + (opts.emissiveIntensity ?? 1);
    if (!this._mats.has(key)) this._mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.8, metalness: opts.metalness ?? 0, emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.emissiveIntensity ?? 1, transparent: !!opts.transparent, opacity: opts.opacity ?? 1 }));
    return this._mats.get(key);
  }
  geo(kind) {
    if (!this._geo) this._geo = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
      sph: new THREE.SphereGeometry(0.5, 12, 9),
      cone: new THREE.ConeGeometry(0.5, 1, 10),
    };
    return this._geo[kind];
  }
  // Caixa a partir da geometria unitária (escala) — barato e reutilizável.
  ubox(w, h, d, material, x, y, z, parent, shadow = true) {
    const m = new THREE.Mesh(this.geo('box'), material);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true; (parent || this.scene).add(m); return m;
  }
  box(w, h, d, color, x, y, z, parent, shadow = true) { return this.ubox(w, h, d, this.mat(color), x, y, z, parent, shadow); }
  cyl(rt, rb, h, material, x, y, z, parent, seg = 12) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || this.scene).add(m); return m;
  }
  sph(r, material, x, y, z, parent) {
    const m = new THREE.Mesh(this.geo('sph'), material);
    m.scale.setScalar(r * 2); m.position.set(x, y, z); m.castShadow = true; (parent || this.scene).add(m); return m;
  }

  initThree() {
    const THREE = window.THREE;
    this.THREE = THREE;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9fd4f2);
    this.scene.fog = new THREE.Fog(0x9fd4f2, 55, 120);
    this.camera = new THREE.OrthographicCamera(-14, 14, 10, -10, 0.1, 200);
    this.setIsoCamera(0, 0, 0, 14);
    // Céu em gradiente (dome) + luzes
    const skyTex = canvasTexture((ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7fb3e8'); g.addColorStop(0.55, '#a8cdee'); g.addColorStop(1, '#e8f3fd');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }, 16, 256);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 16, 12), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    this.scene.add(sky);
    this.scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x8a7a5f, 0.95));
    const amb = new THREE.AmbientLight(0xffffff, 0.12); this.scene.add(amb);
    const sun = new THREE.DirectionalLight(0xfff2d9, 2.1); sun.position.set(14, 22, 10); sun.castShadow = true;
    const fill = new THREE.DirectionalLight(0xbfe3ff, 0.55); fill.position.set(-10, 12, -8); this.scene.add(fill);
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -22; sun.shadow.camera.right = 22; sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
    this.scene.add(sun); this.sun = sun;
    this.roomLight = new THREE.PointLight(0xffe9b8, 0, 18); this.roomLight.position.set(0, 3.2, 0); this.scene.add(this.roomLight);
    this.buildGround();
    this.buildingGroup = new THREE.Group(); this.scene.add(this.buildingGroup);
    this.roomGroup = new THREE.Group(); this.roomGroup.visible = false; this.scene.add(this.roomGroup);
    this.buildFloors();
    this.raycaster = new THREE.Raycaster(); this.pointer = new THREE.Vector2();
    this.renderer.domElement.addEventListener('pointerdown', e => this.handleClick(e));
    this.renderer.domElement.addEventListener('wheel', e => { e.preventDefault(); this.setZoom(this.zoom + (e.deltaY < 0 ? 0.1 : -0.1)); }, { passive: false });
    this.resize(); window.addEventListener('resize', () => this.resize());
    this.clock = new THREE.Clock();
    const loop = () => {
      requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05); const t = this.clock.elapsedTime;
      this.npcs.forEach(n => updateNPC(n, dt, t));
      this.clouds.forEach((c, i) => { c.position.x += dt * (0.25 + i * 0.08); if (c.position.x > 30) c.position.x = -30; });
      this.blinkMats.forEach((b, i) => { b.material.emissiveIntensity = 0.5 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.5 + b.phase)); });
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }
  setIsoCamera(x, y, z, half) {
    this.camera.position.set(x + 14, y + 14, z + 14);
    this.camera.lookAt(x, y, z);
    this.camera.left = -half; this.camera.right = half; this.camera.top = half * 0.7; this.camera.bottom = -half * 0.7;
    this.camera.updateProjectionMatrix();
  }
  setZoom(z) { this.zoom = Math.max(0.7, Math.min(1.6, z)); const base = this.mode === 'building' ? 14 : 9; this.setIsoCamera(this.camTarget?.x || 0, this.camTarget?.y || 0, this.camTarget?.z || 0, base / this.zoom); }
  resize() { const w = this.container.clientWidth || 800, h = this.container.clientHeight || 500; this.renderer.setSize(w, h); }

  // ---- terreno / praça ----
  makeTree(x, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    this.cyl(0.12 * s, 0.16 * s, 0.9 * s, this.mat(0x6b4423, { roughness: 0.95 }), 0, 0.45 * s, 0, g);
    const greens = [0x2f9e44, 0x37b24d, 0x2b8a3e];
    this.sph(0.85 * s, this.mat(greens[0]), 0, 1.35 * s, 0, g);
    this.sph(0.6 * s, this.mat(greens[1]), 0.45 * s, 1.05 * s, 0.2 * s, g);
    this.sph(0.55 * s, this.mat(greens[2]), -0.4 * s, 1.1 * s, -0.15 * s, g);
    this.scene.add(g); return g;
  }
  makeLamp(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    this.cyl(0.05, 0.07, 2.2, this.mat(0x334155, { metalness: 0.5, roughness: 0.4 }), 0, 1.1, 0, g);
    this.sph(0.22, this.mat(0xfff7cc, { emissive: 0xffdf80, emissiveIntensity: 0.9 }), 0, 2.3, 0, g);
    this.scene.add(g);
  }
  makeCloud(x, y, z, s) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const m = this.mat(0xffffff, { roughness: 1, transparent: true, opacity: 0.92 });
    this.sph(1.4 * s, m, 0, 0, 0, g); this.sph(1.0 * s, m, 1.3 * s, -0.15 * s, 0.2 * s, g); this.sph(0.9 * s, m, -1.2 * s, -0.2 * s, -0.1 * s, g);
    g.children.forEach(c => { c.castShadow = false; });
    this.scene.add(g); this.clouds.push(g);
  }
  buildGround() {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 48), this.mat(0x7fb069, { roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.32; ground.receiveShadow = true; this.scene.add(ground);
    // Praça com paginação em dois tons
    this.box(20, 0.22, 15, 0xd8d3c8, 0, 0.06, 0, this.scene);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
      if ((i + j) % 2 === 0) this.ubox(2.3, 0.04, 2.3, this.mat(0xc9c2b2, { roughness: 0.95 }), -8.75 + i * 2.5, 0.19, -6.25 + j * 2.5, this.scene, false);
    }
    // Caminhos de acesso
    this.box(3, 0.06, 9, 0xe8e2d4, 0, 0.2, 11.5, this.scene, false);
    this.box(9, 0.06, 3, 0xe8e2d4, -13, 0.2, 0, this.scene, false);
    // Paisagismo
    this.makeTree(-10, 5, 1.15); this.makeTree(10.5, 5, 0.95); this.makeTree(-11, -5, 1.05); this.makeTree(11, -5.5, 1.2); this.makeTree(-13.5, 0, 0.85);
    [[-4, 0.6], [4, -0.4]].forEach(([x, z]) => {
      this.box(1.6, 0.5, 0.8, 0x8a7a5a, x, 0.45, 8.2, this.scene);
      this.sph(0.5, this.mat(0x37b24d), x - 0.4, 0.9, 8.2, this.scene); this.sph(0.45, this.mat(0x2f9e44), x + 0.4, 0.85, 8.2, this.scene);
    });
    // Bancos da praça
    [[-5.5, 6.8], [5.5, 6.8]].forEach(([bx, bz]) => {
      this.box(1.7, 0.14, 0.55, 0x9a6a3f, bx, 0.55, bz, this.scene);
      this.box(0.12, 0.55, 0.5, 0x5b4632, bx - 0.7, 0.28, bz, this.scene);
      this.box(0.12, 0.55, 0.5, 0x5b4632, bx + 0.7, 0.28, bz, this.scene);
    });
    this.makeLamp(-8, 6.5); this.makeLamp(8, 6.5); this.makeLamp(-8, -6.5); this.makeLamp(8, -6.5);
    this.makeCloud(-18, 16, -12, 1.4); this.makeCloud(10, 19, -18, 1.1); this.makeCloud(20, 15, 8, 1.25);
  }

  // ---- prédio ----
  deptPlate(dept) {
    const tex = canvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#0f2040'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, 10, h);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 44px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(dept.floor + 'º  ' + dept.name.toUpperCase(), 28, h / 2 + 2);
    }, 640, 72);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.38), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
    return m;
  }
  buildFloors() {
    this.floorMeshes = [];
    DEPARTMENTS.forEach((dept, i) => {
      const y = i * 1.7;
      const done = deptDone(dept.id);
      const floor = new THREE.Group(); floor.position.y = y; this.buildingGroup.add(floor);
      // Laje + faixa separadora
      const slab = this.box(11, 0.35, 8, 0xe9e4d8, 0, 0, 0, floor);
      this.box(11.2, 0.12, 8.2, 0x9a8f7a, 0, -0.2, 0, floor);
      // Paredes: fundo em tom quente, faixa de destaque do departamento, laterais claras
      this.box(11, 1.5, 0.3, 0xf3efe6, 0, 0.9, -3.85, floor);
      this.box(11, 0.28, 0.34, done ? 0x22c55e : dept.color, 0, 1.52, -3.85, floor);
      this.box(0.3, 1.5, 8, 0xefe9dc, -5.35, 0.9, 0, floor);
      // Faixa de vidro com montantes na parede do fundo (material físico translúcido)
      const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.13, roughness: 0.08, metalness: 0.1, depthWrite: false });
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.95, 0.08), glass);
      glassPane.position.set(0, 1.0, -3.68); glassPane.renderOrder = 5; floor.add(glassPane);
      for (let k = -4; k <= 4; k += 1.15) this.ubox(0.09, 0.95, 0.1, this.mat(0xffffff, { roughness: 0.5 }), k, 1.0, -3.66, floor, false);
      // Janela lateral
      this.ubox(0.08, 0.9, 5.5, glass, -5.18, 1.0, 0, floor, false);
      // Piso interno em madeira + mini mobília com telas acesas
      this.box(10, 0.1, 7, WOOD_LIGHT, 0, 0.25, 0, floor);
      [[-3, -1], [0, 1], [3, -1]].forEach(([mx, mz], di) => {
        this.box(2, 0.08, 1, WOOD, mx, 0.62, mz, floor);
        this.box(0.9, 0.6, 0.06, 0x1e293b, mx, 1.0, mz - 0.3, floor);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: screenTexture('#' + SCREEN_COLORS[di].toString(16).padStart(6, '0')) }));
        scr.position.set(mx, 1.0, mz - 0.26); floor.add(scr);
      });
      // Mini NPCs
      for (let n = 0; n < 3; n++) {
        const px = -3 + n * 3;
        this.cyl(0.22, 0.26, 0.8, this.mat([0x2563eb, 0xe11d48, 0xd97706][n % 3]), px, 0.7, 1.8, floor);
        this.sph(0.26, this.mat(0xf2c89b), px, 1.3, 1.8, floor);
      }
      // Placa com o nome do departamento na borda frontal
      const plate = this.deptPlate(dept); plate.position.set(0, 0.35, 4.02); floor.add(plate);
      slab.userData = { type: 'floor', dept: dept.id };
      this.clickables.push(slab); this.floorMeshes.push({ dept, group: floor, y });
      if (done) {
        const star = this.box(0.8, 0.8, 0.2, 0xfacc15, 5.8, 1.2, 0, floor); star.rotation.z = 0.6;
        const chk = bubbleSprite('✓', '#059669'); chk.position.set(5.6, 1.2, 3.4); floor.add(chk);
        this.ubox(10.2, 0.1, 7.2, this.mat(0x22c55e, { emissive: 0x14532d, emissiveIntensity: 0.4 }), 0, 0.32, 0, floor, false);
      }
    });
    // Entrada térrea: degraus, marquise e portas de vidro
    this.box(5, 0.15, 1.2, 0xd8d3c8, 0, 0.28, 4.6, this.buildingGroup);
    this.box(5, 0.15, 1.2, 0xc9c2b2, 0, 0.14, 5.2, this.buildingGroup);
    this.box(4.6, 0.18, 1.8, 0x1e3a5f, 0, 2.15, 4.6, this.buildingGroup);
    this.cyl(0.07, 0.07, 2.0, this.mat(0x94a3b8, { metalness: 0.6, roughness: 0.35 }), -2, 1.1, 5.2, this.buildingGroup);
    this.cyl(0.07, 0.07, 2.0, this.mat(0x94a3b8, { metalness: 0.6, roughness: 0.35 }), 2, 1.1, 5.2, this.buildingGroup);
    const doorGlass = this.mat(0xbae6fd, { roughness: 0.1, metalness: 0.5, emissive: 0x0c4a6e, emissiveIntensity: 0.3 });
    this.ubox(1.3, 1.6, 0.08, doorGlass, -0.7, 1.0, 4.02, this.buildingGroup, false);
    this.ubox(1.3, 1.6, 0.08, doorGlass, 0.7, 1.0, 4.02, this.buildingGroup, false);
    // Telhado com parapeito e letreiro CMC
    const roofY = 7 * 1.7 + 0.2;
    this.box(11.5, 0.4, 8.5, 0x475569, 0, roofY, 0, this.buildingGroup);
    this.box(11.5, 0.5, 0.25, 0x334155, 0, roofY + 0.4, -4.1, this.buildingGroup);
    this.box(11.5, 0.5, 0.25, 0x334155, 0, roofY + 0.4, 4.1, this.buildingGroup);
    this.box(0.25, 0.5, 8.5, 0x334155, -5.6, roofY + 0.4, 0, this.buildingGroup);
    this.box(0.25, 0.5, 8.5, 0x334155, 5.6, roofY + 0.4, 0, this.buildingGroup);
    const signTex = canvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#0b2547'; ctx.fillRect(0, 0, w, h);
      const gr = ctx.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#38bdf8'); gr.addColorStop(1, '#34d399');
      ctx.fillStyle = gr; ctx.font = '800 92px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('CMC CORPORATION', w / 2, 128);
    }, 1024, 200);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.9, 0.35), [
      this.mat(0x0b2547), this.mat(0x0b2547), this.mat(0x0b2547), this.mat(0x0b2547),
      new THREE.MeshBasicMaterial({ map: signTex }), this.mat(0x0b2547)]);
    sign.position.set(0, roofY + 1.45, -3.6); sign.castShadow = true; this.buildingGroup.add(sign);
    this.box(5.8, 0.12, 0.5, 0xfacc15, 0, roofY + 2.45, -3.6, this.buildingGroup);
    // Antena com ponta luminosa
    this.cyl(0.07, 0.07, 2.6, this.mat(0x64748b, { metalness: 0.5, roughness: 0.4 }), 5.6, roofY + 1.6, -2.5, this.buildingGroup);
    this.sph(0.22, this.mat(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 1.4, roughness: 0.3 }), 5.6, roofY + 3.0, -2.5, this.buildingGroup);
  }
  showBuilding() {
    this.mode = 'building'; this.currentDept = null; this.roomGroup.visible = false; this.buildingGroup.visible = true;
    this.roomLight.intensity = 0;
    this.npcs = []; this.camTarget = { x: 0, y: 5, z: 0 }; this.setIsoCamera(0, 5, 0, 14 / this.zoom);
  }

  // ---- mobília de sala ----
  buildChair(x, z, ry, parent) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    this.ubox(0.55, 0.08, 0.55, this.mat(0x334155, { roughness: 0.6 }), 0, 0.48, 0, g);
    this.ubox(0.55, 0.6, 0.08, this.mat(0x334155, { roughness: 0.6 }), 0, 0.85, -0.26, g);
    this.cyl(0.04, 0.04, 0.48, this.mat(0x64748b, { metalness: 0.5, roughness: 0.4 }), 0, 0.24, 0, g);
    return g;
  }
  buildMonitor(x, y, z, parent, colorIdx) {
    const c = SCREEN_COLORS[colorIdx % SCREEN_COLORS.length];
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    this.ubox(0.08, 0.35, 0.08, this.mat(0x475569, { metalness: 0.4, roughness: 0.5 }), 0, 0.18, 0, g);
    this.ubox(0.95, 0.62, 0.06, this.mat(0x1e293b, { roughness: 0.4 }), 0, 0.62, 0, g);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.52), new THREE.MeshBasicMaterial({ map: screenTexture('#' + c.toString(16).padStart(6, '0')) }));
    scr.position.set(0, 0.62, 0.05); g.add(scr);
    return g;
  }
  buildDesk(x, z, parent, colorIdx) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    this.ubox(2.1, 0.1, 1.05, this.mat(WOOD, { roughness: 0.55 }), 0, 0.78, 0, g);
    [[-0.95, -0.42], [0.95, -0.42], [-0.95, 0.42], [0.95, 0.42]].forEach(([lx, lz]) => this.ubox(0.09, 0.74, 0.09, this.mat(WOOD_DARK), lx, 0.39, lz, g));
    this.buildMonitor(0, 0.83, -0.28, g, colorIdx);
    this.ubox(0.55, 0.03, 0.2, this.mat(0x1e293b, { roughness: 0.6 }), 0, 0.85, 0.12, g, false);
    const p1 = this.ubox(0.4, 0.02, 0.3, this.mat(0xffffff, { roughness: 0.9 }), -0.6, 0.85, 0.18, g, false); p1.rotation.y = 0.3;
    const p2 = this.ubox(0.4, 0.02, 0.3, this.mat(0xfef9c3, { roughness: 0.9 }), -0.55, 0.87, 0.22, g, false); p2.rotation.y = -0.2;
    this.buildChair(0, 1.05, Math.PI, g);
    return g;
  }
  buildTable(x, z, parent) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    this.ubox(3.1, 0.12, 1.7, this.mat(0x7c4a1e, { roughness: 0.5 }), 0, 0.78, 0, g);
    [[-1.4, -0.7], [1.4, -0.7], [-1.4, 0.7], [1.4, 0.7]].forEach(([lx, lz]) => this.ubox(0.1, 0.74, 0.1, this.mat(WOOD_DARK), lx, 0.39, lz, g));
    this.ubox(0.5, 0.02, 0.35, this.mat(0xffffff, { roughness: 0.9 }), -0.7, 0.85, 0, g, false);
    this.ubox(0.5, 0.02, 0.35, this.mat(0xffffff, { roughness: 0.9 }), 0.7, 0.85, 0.1, g, false);
    this.sph(0.28, this.mat(0x37b24d), 0, 1.0, 0, g);
    this.buildChair(-0.8, 1.25, Math.PI, g); this.buildChair(0.8, 1.25, Math.PI, g);
    this.buildChair(-0.8, -1.25, 0, g); this.buildChair(0.8, -1.25, 0, g);
    return g;
  }
  buildServer(x, z, parent) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    this.ubox(0.95, 1.9, 0.9, this.mat(0x1f2937, { roughness: 0.45, metalness: 0.3 }), 0, 0.95, 0, g);
    this.ubox(0.8, 0.06, 0.06, this.mat(0x475569, { metalness: 0.5, roughness: 0.4 }), 0, 1.86, 0.46, g, false);
    for (let r = 0; r < 4; r++) {
      this.ubox(0.8, 0.04, 0.04, this.mat(0x475569), 0, 0.5 + r * 0.35, 0.46, g, false);
      const dotColor = [0x22c55e, 0x38bdf8, 0xfacc15][r % 3];
      const dotMat = new THREE.MeshStandardMaterial({ color: dotColor, emissive: dotColor, emissiveIntensity: 1 });
      const dot = new THREE.Mesh(this.geo('box'), dotMat);
      dot.scale.set(0.12, 0.1, 0.04); dot.position.set(-0.25 + (r % 2) * 0.5, 0.5 + r * 0.35, 0.48); g.add(dot);
      this.blinkMats.push({ material: dotMat, phase: r * 1.3 + x });
    }
    return g;
  }
  buildPanel(x, z, parent, done) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    this.ubox(0.1, 1.5, 2.3, this.mat(0x334155, { roughness: 0.5 }), 0, 1.4, 0, g);
    const boardColor = done ? 0x16a34a : 0xb91c1c;
    this.ubox(0.06, 1.3, 2.1, this.mat(boardColor, { emissive: boardColor, emissiveIntensity: 0.25 }), 0.03, 1.4, 0, g, false);
    [0.5, 0.9, 0.65, 1.05].forEach((bh, i) => this.ubox(0.05, bh, 0.28, this.mat(0xffffff, { roughness: 0.6 }), 0.07, 0.95 + bh / 2, -0.7 + i * 0.48, g, false));
    this.ubox(0.05, 0.06, 2.0, this.mat(0xfacc15), 0.07, 0.85, 0, g, false);
    return g;
  }
  // Tela grande com gráfico do departamento (textura de quadro, como no build estático).
  buildBigScreen(x, y, z, ry, dept, done) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; this.roomGroup.add(g);
    this.ubox(2.8, 1.6, 0.12, this.mat(0x1e293b, { roughness: 0.4 }), 0, 0, 0, g);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), new THREE.MeshBasicMaterial({ map: boardTexture(dept.short, dept.css, done) }));
    scr.position.set(0, 0, 0.07); g.add(scr);
    return g;
  }
  buildPrinter(x, z, parent) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    this.ubox(1.0, 0.65, 0.85, this.mat(0xe2e8f0, { roughness: 0.5 }), 0, 0.55, 0, g);
    this.ubox(0.8, 0.1, 0.6, this.mat(0x94a3b8), 0, 0.92, 0, g);
    const sheet = this.ubox(0.5, 0.02, 0.6, this.mat(0xffffff, { roughness: 0.9 }), 0, 0.35, 0.55, g, false); sheet.rotation.x = -0.5;
    this.ubox(0.3, 0.18, 0.03, this.mat(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.7 }), 0.2, 0.72, 0.44, g, false);
    return g;
  }
  buildPlant(x, z, parent) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    this.cyl(0.28, 0.2, 0.45, this.mat(0xb45309, { roughness: 0.85 }), 0, 0.22, 0, g);
    this.sph(0.42, this.mat(0x2f9e44), 0, 0.75, 0, g);
    this.sph(0.3, this.mat(0x37b24d), 0.22, 0.6, 0.12, g);
    this.sph(0.28, this.mat(0x2b8a3e), -0.2, 0.62, -0.1, g);
    return g;
  }
  buildDecor(kind, x, z, parent, extra) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    if (kind === 'cabinet') {
      this.ubox(0.9, 1.8, 0.5, this.mat(0x64748b, { roughness: 0.6, metalness: 0.2 }), 0, 0.9, 0, g);
      this.ubox(0.04, 1.6, 0.02, this.mat(0x334155), 0.46, 0.9, 0, g, false);
      this.ubox(0.06, 0.3, 0.04, this.mat(0x94a3b8, { metalness: 0.6, roughness: 0.3 }), 0.48, 0.95, 0, g, false);
    } else if (kind === 'shelf') {
      this.ubox(1.6, 0.08, 0.4, this.mat(WOOD), 0, 1.5, 0, g);
      this.ubox(1.6, 0.08, 0.4, this.mat(WOOD), 0, 0.9, 0, g);
      [0x2563eb, 0xe11d48, 0xd97706, 0x059669, 0x7c3aed].forEach((c, i) => this.ubox(0.18, 0.5, 0.3, this.mat(c, { roughness: 0.7 }), -0.6 + i * 0.3, 1.2, 0, g, false));
      this.ubox(0.5, 0.35, 0.3, this.mat(0x94a3b8), 0.4, 0.6, 0, g, false);
    } else if (kind === 'whiteboard') {
      this.ubox(0.08, 1.3, 2.0, this.mat(0x94a3b8, { metalness: 0.4, roughness: 0.4 }), 0, 1.5, 0, g);
      this.ubox(0.05, 1.1, 1.8, this.mat(0xffffff, { roughness: 0.25 }), 0.05, 1.5, 0, g, false);
      this.ubox(0.05, 0.04, 0.5, this.mat(0x2563eb), 0.08, 1.7, -0.4, g, false);
      this.ubox(0.05, 0.04, 0.35, this.mat(0xdc2626), 0.08, 1.4, 0.3, g, false);
      this.ubox(0.05, 0.05, 0.3, this.mat(0x334155), 0.08, 1.0, 0.5, g, false);
    } else if (kind === 'bookshelf') {
      this.ubox(1.4, 2.0, 0.45, this.mat(0x6b4423, { roughness: 0.7 }), 0, 1.0, 0, g);
      [0.55, 1.1, 1.65].forEach(y => this.ubox(1.2, 0.06, 0.4, this.mat(WOOD_LIGHT), 0, y, 0, g, false));
      [0x2563eb, 0xe11d48, 0xd97706, 0x059669, 0x7c3aed, 0x0891b2].forEach((c, i) => this.ubox(0.16, 0.42, 0.32, this.mat(c, { roughness: 0.7 }), -0.5 + (i % 3) * 0.32, 0.8 + Math.floor(i / 3) * 0.55, 0, g, false));
    } else if (kind === 'bigscreen') {
      // Quadro grande na parede do fundo com o tema do departamento.
      this.ubox(2.6, 1.5, 0.1, this.mat(0x1e293b, { roughness: 0.4 }), 0, 1.6, 0, g);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.35), new THREE.MeshBasicMaterial({ map: boardTexture(extra || 'CMC', '#2563eb', false) }));
      scr.position.set(0, 1.6, 0.06); g.add(scr);
    } else if (kind === 'globe') {
      this.cyl(0.07, 0.3, 0.95, this.mat(0x8a5a33, { roughness: 0.7 }), 0, 0.48, 0, g);
      this.sph(0.62, this.mat(0x38bdf8, { roughness: 0.4 }), 0, 1.55, 0, g);
    } else if (kind === 'roundtable') {
      this.cyl(1.0, 1.0, 0.13, this.mat(0xfff7ed, { roughness: 0.6 }), 0, 0.95, 0, g, 26);
      this.cyl(0.12, 0.16, 0.9, this.mat(0x94a3b8, { metalness: 0.4, roughness: 0.4 }), 0, 0.48, 0, g);
      [0xf97316, 0xdb2777, 0x2563eb, 0x34d399].forEach((c, i) => {
        const sw = this.ubox(0.4, 0.04, 0.3, this.mat(c, { roughness: 0.6 }), -0.35 + (i % 2) * 0.7, 1.05, -0.25 + Math.floor(i / 2) * 0.5, g, false);
        sw.rotation.y = i * 0.4;
      });
    }
    return g;
  }

  enterDept(deptId) {
    const dept = DEPARTMENTS.find(d => d.id === deptId); if (!dept) return;
    this.mode = 'room'; this.currentDept = deptId;
    this.buildingGroup.visible = false; this.roomGroup.visible = true;
    while (this.roomGroup.children.length) this.roomGroup.remove(this.roomGroup.children[0]);
    this.npcs = []; this.clickables = []; this.blinkMats = [];
    const done = deptDone(deptId);
    // Piso de madeira quente (textura de tábuas, como no build estático) + tapete da cor do departamento
    this.box(11.4, 0.3, 8.4, 0x8a7a5a, 0, -0.05, 0, this.roomGroup);
    const woodFloor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.22, 8), new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.8 }));
    woodFloor.position.set(0, 0.12, 0); woodFloor.receiveShadow = true; this.roomGroup.add(woodFloor);
    this.ubox(6.5, 0.04, 4.2, this.mat(dept.color, { roughness: 1 }), 0, 0.26, 0.3, this.roomGroup, false);
    // Paredes: fundo no tom escuro do departamento com faixa clara, lateral clara com rodapé
    this.box(11, 2.4, 0.3, dept.wall ?? dept.color, 0, 1.35, -3.85, this.roomGroup);
    this.box(11, 0.5, 0.34, 0xffffff, 0, 2.35, -3.85, this.roomGroup);
    this.box(0.3, 2.4, 8, 0xf3efe6, -5.35, 1.35, 0, this.roomGroup);
    this.box(0.34, 0.18, 8, 0xffffff, -5.35, 0.32, 0, this.roomGroup);
    this.box(11, 0.18, 0.34, 0xffffff, 0, 0.32, -3.85, this.roomGroup);
    // Janelas com vidro físico translúcido e montantes na parede do fundo
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.13, roughness: 0.08, metalness: 0.1, depthWrite: false });
    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.0, 0.08), glass);
    glassPane.position.set(0, 1.55, -3.68); glassPane.renderOrder = 5; this.roomGroup.add(glassPane);
    for (let k = -4; k <= 4; k += 1.15) this.ubox(0.09, 1.0, 0.1, this.mat(0xffffff, { roughness: 0.5 }), k, 1.55, -3.66, this.roomGroup, false);
    // Tela grande na parede lateral com o gráfico do departamento (como no build estático)
    this.buildBigScreen(-5.18, 1.6, 0, Math.PI / 2, dept, done);
    // Barras de luz no teto (emissivas)
    const lightBar = this.mat(0xfff7cc, { emissive: 0xffe9a8, emissiveIntensity: 1.4 });
    this.ubox(4.5, 0.08, 0.35, lightBar, -2, 2.45, -1, this.roomGroup, false);
    this.ubox(4.5, 0.08, 0.35, lightBar, 2, 2.45, 1, this.roomGroup, false);
    // Mobília principal (mesmas posições e tipos de antes)
    (ROOM_PROPS[deptId] || []).forEach(([kind, x, z], i) => {
      if (kind === 'desk') this.buildDesk(x, z, this.roomGroup, i);
      if (kind === 'table') this.buildTable(x, z, this.roomGroup);
      if (kind === 'server') this.buildServer(x, z, this.roomGroup);
      if (kind === 'panel') this.buildPanel(x, z, this.roomGroup, done);
      if (kind === 'printer') this.buildPrinter(x, z, this.roomGroup);
      if (kind === 'plant') this.buildPlant(x, z, this.roomGroup);
      const label = ['Mesa', 'Mesa', 'Servidor', 'Painel', 'Impressora', 'Planta'][['desk', 'table', 'server', 'panel', 'printer', 'plant'].indexOf(kind)] || kind;
      const hit = this.box(2, 1.6, 1.4, 0xffffff, x, 0.8, z, this.roomGroup, false); hit.visible = false; hit.userData = { type: 'prop', label, dept: deptId }; this.clickables.push(hit);
    });
    // Decoração extra (não clicável)
    (ROOM_DECOR[deptId] || []).forEach(([kind, x, z, extra]) => this.buildDecor(kind, x, z, this.roomGroup, extra));
    // NPCs
    const names = NPC_NAMES[deptId] || [];
    names.forEach(([name, role], i) => {
      const x = -3.5 + i * 1.7, z = (i % 2 ? 1.8 : -1.5);
      const npc = makeNPC(this.THREE, name, role, i, x, z, name === dept.lead);
      npc.userData.type = 'npc'; npc.userData.dept = deptId;
      setWaypoints(npc, [{ x, z }, { x: x + 1.2, z: z + 0.8 }, { x: x - 0.8, z: z - 0.5 }]);
      this.roomGroup.add(npc); this.npcs.push(npc); this.clickables.push(npc);
      npc.traverse(o => { o.userData.npcRef = npc; });
    });
    this.camTarget = { x: 0, y: 0, z: 0 }; this.setIsoCamera(0, 0, 0, 9 / this.zoom);
    this.roomLight.intensity = done ? 1.4 : 0.9;
    this.sun.intensity = done ? 2.3 : 2.1;
  }
  handleClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickables, true);
    if (!hits.length) return;
    let obj = hits[0].object;
    while (obj && !obj.userData.type && !obj.userData.npcRef) obj = obj.parent;
    if (!obj) return;
    if (obj.userData.npcRef) this.onNPCClick(obj.userData.npcRef.userData, this.currentDept);
    else if (obj.userData.type === 'floor') this.onFloorClick(obj.userData.dept);
    else if (obj.userData.type === 'prop') this.onPropClick(obj.userData.label, this.currentDept);
  }
}
