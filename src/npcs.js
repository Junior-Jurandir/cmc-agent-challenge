// NPCs low-poly com maquina de estados: idle, walking, working, talking, thinking, reacting.
const PALETTE = [0x2563eb,0xe11d48,0x059669,0xd97706,0x7c3aed,0x0891b2,0xdb2777,0x65a30d];
const SKIN = [0xf2c89b,0xe8b07d,0xc98d5f,0x8d5a3b];
export function makeNPC(THREE, name, role, colorIdx, x, z, isLead){
  const g = new THREE.Group();
  const skin = SKIN[colorIdx % SKIN.length];
  const shirt = PALETTE[colorIdx % PALETTE.length];
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.34,0.75,8), new THREE.MeshStandardMaterial({color: shirt}));
  body.position.y=0.75; body.castShadow=true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26,10,8), new THREE.MeshStandardMaterial({color: skin}));
  head.position.y=1.42; head.castShadow=true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.27,10,6,0,Math.PI*2,0,Math.PI/2), new THREE.MeshStandardMaterial({color:0x2b2118}));
  hair.position.y=1.48; g.add(hair);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.4,0.16), new THREE.MeshStandardMaterial({color:0x1e293b}));
  legL.position.set(-0.12,0.2,0); g.add(legL);
  const legR = legL.clone(); legR.position.x=0.12; g.add(legR);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13,0.55,0.13), new THREE.MeshStandardMaterial({color: shirt}));
  armL.position.set(-0.38,0.85,0); g.add(armL);
  const armR = armL.clone(); armR.position.x=0.38; g.add(armR);
  if(isLead){
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.2,0.12,0.05), new THREE.MeshStandardMaterial({color:0xfacc15, emissive:0x664400}));
    badge.position.set(0,1.05,0.32); g.add(badge);
  }
  g.position.set(x,0,z);
  g.userData = { name, role, isLead, state:'idle', t:0, wp:[{x,z}], wpi:0, speed:0.9, home:{x,z}, body, head, armL, armR, legL, legR, target:null };
  return g;
}
export function setWaypoints(npc, points){ npc.userData.wp = points; }
export function updateNPC(npc, dt, time){
  const u=npc.userData; u.t+=dt;
  const bob = Math.sin(time*2 + u.home.x)*0.03;
  if(u.state==='walking' && u.wp.length){
    const target=u.wp[u.wpi];
    const dx=target.x-npc.position.x, dz=target.z-npc.position.z;
    const d=Math.hypot(dx,dz);
    if(d<0.15){ u.wpi=(u.wpi+1)%u.wp.length; if(Math.random()<0.35) u.state='idle'; }
    else {
      npc.position.x += dx/d*u.speed*dt; npc.position.z += dz/d*u.speed*dt;
      npc.rotation.y = Math.atan2(dx,dz);
      u.legL.rotation.x=Math.sin(time*8)*0.6; u.legR.rotation.x=-Math.sin(time*8)*0.6;
      u.armL.rotation.x=-Math.sin(time*8)*0.4; u.armR.rotation.x=Math.sin(time*8)*0.4;
      return;
    }
  }
  if(u.state==='idle'){
    u.body.position.y=0.75+bob*0.3;
    if(u.t>3+((u.home.x*7)%3)){ u.t=0; u.state = Math.random()<0.6 ? 'walking' : 'working'; }
  } else if(u.state==='working'){
    u.armL.rotation.x=-0.9+Math.sin(time*3)*0.15; u.armR.rotation.x=-0.9+Math.sin(time*3+1)*0.15;
    u.head.rotation.x=0.15;
    if(u.t>5){ u.t=0; u.state='idle'; u.armL.rotation.x=0; u.armR.rotation.x=0; u.head.rotation.x=0; }
  } else if(u.state==='talking'){
    u.armR.rotation.x=-1.1+Math.sin(time*5)*0.3; u.head.rotation.y=Math.sin(time*1.5)*0.3;
    if(u.t>4){ u.t=0; u.state='idle'; u.armR.rotation.x=0; u.head.rotation.y=0; }
  } else if(u.state==='thinking'){
    u.head.rotation.x=-0.2; u.armL.rotation.x=-0.4;
    if(u.t>3){ u.t=0; u.state='idle'; u.head.rotation.x=0; u.armL.rotation.x=0; }
  } else if(u.state==='reacting'){
    u.body.position.y=0.75+Math.abs(Math.sin(time*6))*0.15;
    if(u.t>1.2){ u.t=0; u.state='idle'; }
  }
  if(u.state!=='walking'){ u.legL.rotation.x=0; u.legR.rotation.x=0; }
}
export function npcReact(npc){ npc.userData.state='reacting'; npc.userData.t=0; }
export function npcTalk(npc){ npc.userData.state='talking'; npc.userData.t=0; }
