// NPCs low-poly com maquina de estados: idle, walking, working, talking, thinking, reacting.
// Personagens estilizados: tons de pele, penteados e roupas corporativas variados.
const SHIRTS = [0x2f6fb2, 0x0f766e, 0x7c3aed, 0xb45309, 0xbe185d, 0x15803d, 0x334155, 0x9a3412];
const JACKETS = [0x1e3a5f, 0x134e4a, 0x3b0764, 0x78350f, 0x500724, 0x14532d, 0x1e293b, 0x7c2d12];
const TIES = [0xdc2626, 0xfacc15, 0x0ea5e9, 0x22c55e, 0xe879f9, 0xfb923c, 0x94a3b8, 0x991b1b];
const SKIN = [0xf2c89b, 0xe8b07d, 0xc98d5f, 0x8d5a3b, 0xf7d7b0];
const HAIR_COLORS = [0x2b2118, 0x111827, 0x4a2c14, 0x6b7280, 0x3f2d20];
const PANTS = [0x1e293b, 0x334155, 0x3f3f46, 0x1c1917];

function std(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...opts });
}

export function makeNPC(THREE, name, role, colorIdx, x, z, isLead) {
  const g = new THREE.Group();
  const skin = SKIN[colorIdx % SKIN.length];
  const shirt = SHIRTS[colorIdx % SHIRTS.length];
  const jacket = JACKETS[colorIdx % JACKETS.length];
  const tie = TIES[colorIdx % TIES.length];
  const hairColor = HAIR_COLORS[(colorIdx + 1) % HAIR_COLORS.length];
  const pants = PANTS[colorIdx % PANTS.length];
  const style = colorIdx % 3; // 0 curto, 1 repartido, 2 coque/longo
  const hasJacket = isLead || colorIdx % 2 === 0;

  // Pernas e sapatos
  const legGeo = new THREE.BoxGeometry(0.16, 0.42, 0.16);
  const legL = new THREE.Mesh(legGeo, std(pants)); legL.position.set(-0.12, 0.21, 0); g.add(legL);
  const legR = new THREE.Mesh(legGeo, std(pants)); legR.position.set(0.12, 0.21, 0); g.add(legR);
  const shoeGeo = new THREE.BoxGeometry(0.17, 0.08, 0.28);
  const shoeMat = std(0x111827, { roughness: 0.4 });
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat); shoeL.position.set(-0.12, 0.04, 0.05); g.add(shoeL);
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat); shoeR.position.set(0.12, 0.04, 0.05); g.add(shoeR);

  // Tronco: camisa; paletó em painéis laterais quando houver
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.33, 0.72, 10), std(shirt));
  body.position.y = 0.78; body.castShadow = true; g.add(body);
  if (hasJacket) {
    const panelGeo = new THREE.BoxGeometry(0.13, 0.6, 0.06);
    const jm = std(jacket, { roughness: 0.85 });
    const pL = new THREE.Mesh(panelGeo, jm); pL.position.set(-0.16, 0.8, 0.28); pL.rotation.y = 0.12; g.add(pL);
    const pR = new THREE.Mesh(panelGeo, jm); pR.position.set(0.16, 0.8, 0.28); pR.rotation.y = -0.12; g.add(pR);
    const shGeo = new THREE.BoxGeometry(0.62, 0.1, 0.36);
    const sh = new THREE.Mesh(shGeo, jm); sh.position.y = 1.1; g.add(sh);
  }
  // Gravata
  const tieMesh = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.04), std(tie, { roughness: 0.5 }));
  tieMesh.position.set(0, 0.88, 0.3); g.add(tieMesh);

  // Braços com mãos
  const armGeo = new THREE.BoxGeometry(0.13, 0.52, 0.13);
  const armL = new THREE.Mesh(armGeo, std(hasJacket ? jacket : shirt)); armL.position.set(-0.38, 0.86, 0); armL.castShadow = true; g.add(armL);
  const armR = new THREE.Mesh(armGeo, std(hasJacket ? jacket : shirt)); armR.position.set(0.38, 0.86, 0); armR.castShadow = true; g.add(armR);
  const handGeo = new THREE.SphereGeometry(0.07, 8, 6);
  const handMat = std(skin);
  const handL = new THREE.Mesh(handGeo, handMat); handL.position.set(-0.38, 0.57, 0); g.add(handL);
  const handR = new THREE.Mesh(handGeo, handMat); handR.position.set(0.38, 0.57, 0); g.add(handR);

  // Cabeça, olhos e cabelo
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), std(skin, { roughness: 0.6 }));
  head.position.y = 1.44; head.castShadow = true; g.add(head);
  const eyeGeo = new THREE.SphereGeometry(0.032, 6, 5);
  const eyeMat = std(0x111827, { roughness: 0.3 });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat); eyeL.position.set(-0.09, 1.47, 0.23); g.add(eyeL);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat); eyeR.position.set(0.09, 1.47, 0.23); g.add(eyeR);
  const hairMat = std(hairColor, { roughness: 0.9 });
  if (style === 0) {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hairMat);
    hair.position.y = 1.5; hair.scale.set(1, 0.85, 1); g.add(hair);
  } else if (style === 1) {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hairMat);
    hair.position.set(0.03, 1.5, -0.02); hair.scale.set(1, 0.8, 1); g.add(hair);
    const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.12), hairMat);
    fringe.position.set(-0.05, 1.62, 0.2); fringe.rotation.z = 0.25; g.add(fringe);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hair.position.y = 1.5; g.add(hair);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), hairMat);
    bun.position.set(0, 1.62, -0.26); g.add(bun);
  }

  if (isLead) {
    // Balão "!" acima do líder, como no build estático
    const bc = document.createElement('canvas'); bc.width = 160; bc.height = 160;
    const bg = bc.getContext('2d');
    bg.fillStyle = '#ffffff'; bg.beginPath(); bg.arc(80, 70, 56, 0, 7); bg.fill();
    bg.beginPath(); bg.moveTo(62, 116); bg.lineTo(52, 150); bg.lineTo(92, 120); bg.fill();
    bg.fillStyle = '#d97706'; bg.font = 'bold 62px sans-serif'; bg.textAlign = 'center'; bg.fillText('!', 80, 92);
    const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
    const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: btex, transparent: true, depthWrite: false }));
    bubble.scale.set(0.7, 0.7, 1); bubble.position.set(0, 2.2, 0); g.add(bubble);
    // Distintivo dourado no peito
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.05), std(0xfacc15, { emissive: 0x664400, roughness: 0.3, metalness: 0.6 }));
    badge.position.set(0, 1.06, 0.33); g.add(badge);
    // Anel dourado no chão marcando o líder
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 24), std(0xfacc15, { emissive: 0x553300, roughness: 0.3, metalness: 0.7 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  }
  g.position.set(x, 0, z);
  g.userData = { name, role, isLead, state: 'idle', t: 0, wp: [{ x, z }], wpi: 0, speed: 0.9, home: { x, z }, body, head, armL, armR, legL, legR, handL, handR, target: null };
  return g;
}
export function setWaypoints(npc, points) { npc.userData.wp = points; }
export function updateNPC(npc, dt, time) {
  const u = npc.userData; u.t += dt;
  const bob = Math.sin(time * 2 + u.home.x) * 0.03;
  if (u.state === 'walking' && u.wp.length) {
    const target = u.wp[u.wpi];
    const dx = target.x - npc.position.x, dz = target.z - npc.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.15) { u.wpi = (u.wpi + 1) % u.wp.length; if (Math.random() < 0.35) u.state = 'idle'; }
    else {
      npc.position.x += dx / d * u.speed * dt; npc.position.z += dz / d * u.speed * dt;
      npc.rotation.y = Math.atan2(dx, dz);
      u.legL.rotation.x = Math.sin(time * 8) * 0.6; u.legR.rotation.x = -Math.sin(time * 8) * 0.6;
      u.armL.rotation.x = -Math.sin(time * 8) * 0.45; u.armR.rotation.x = Math.sin(time * 8) * 0.45;
      u.body.position.y = 0.78 + Math.abs(Math.sin(time * 8)) * 0.04;
      return;
    }
  }
  if (u.state === 'idle') {
    u.body.position.y = 0.78 + bob * 0.3;
    u.head.rotation.y = Math.sin(time * 0.7 + u.home.z) * 0.25;
    if (u.t > 3 + ((u.home.x * 7) % 3)) { u.t = 0; u.state = Math.random() < 0.6 ? 'walking' : 'working'; u.head.rotation.y = 0; }
  } else if (u.state === 'working') {
    u.armL.rotation.x = -0.9 + Math.sin(time * 3) * 0.15; u.armR.rotation.x = -0.9 + Math.sin(time * 3 + 1) * 0.15;
    u.head.rotation.x = 0.18;
    if (u.t > 5) { u.t = 0; u.state = 'idle'; u.armL.rotation.x = 0; u.armR.rotation.x = 0; u.head.rotation.x = 0; }
  } else if (u.state === 'talking') {
    u.armR.rotation.x = -1.1 + Math.sin(time * 5) * 0.3; u.head.rotation.y = Math.sin(time * 1.5) * 0.3;
    if (u.t > 4) { u.t = 0; u.state = 'idle'; u.armR.rotation.x = 0; u.head.rotation.y = 0; }
  } else if (u.state === 'thinking') {
    u.head.rotation.x = -0.2; u.armL.rotation.x = -0.4; u.handL.position.y = 1.15;
    if (u.t > 3) { u.t = 0; u.state = 'idle'; u.head.rotation.x = 0; u.armL.rotation.x = 0; u.handL.position.y = 0.57; }
  } else if (u.state === 'reacting') {
    u.body.position.y = 0.78 + Math.abs(Math.sin(time * 6)) * 0.15;
    u.armL.rotation.z = 0.7; u.armR.rotation.z = -0.7;
    if (u.t > 1.2) { u.t = 0; u.state = 'idle'; u.armL.rotation.z = 0; u.armR.rotation.z = 0; }
  }
  if (u.state !== 'walking') { u.legL.rotation.x = 0; u.legR.rotation.x = 0; }
}
export function npcReact(npc) { npc.userData.state = 'reacting'; npc.userData.t = 0; }
export function npcTalk(npc) { npc.userData.state = 'talking'; npc.userData.t = 0; }
