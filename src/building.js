// Cena 3D: predio isometrico de 7 andares e salas internas.
import { DEPARTMENTS } from './challenges.js';
import { ROOM_PROPS, NPC_NAMES } from './departments.js';
import { makeNPC, setWaypoints, updateNPC } from './npcs.js';
import { state, deptDone } from './game.js';

export class Building {
  constructor(container, onFloorClick, onNPCClick, onPropClick){
    this.container=container; this.onFloorClick=onFloorClick; this.onNPCClick=onNPCClick; this.onPropClick=onPropClick;
    this.mode='building'; this.currentDept=null; this.npcs=[]; this.clickables=[]; this.zoom=1;
    this.initThree();
  }
  initThree(){
    const THREE = window.THREE;
    this.THREE=THREE;
    this.renderer = new THREE.WebGLRenderer({antialias:true});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    this.renderer.shadowMap.enabled=true; this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87b5e0);
    this.scene.fog = new THREE.Fog(0x87b5e0, 40, 90);
    this.camera = new THREE.OrthographicCamera(-14,14,10,-10,0.1,100);
    this.setIsoCamera(0,0,0,14);
    const amb = new THREE.AmbientLight(0xffffff,0.75); this.scene.add(amb);
    const sun = new THREE.DirectionalLight(0xfff2d9,1.4); sun.position.set(12,20,8); sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-20; sun.shadow.camera.right=20; sun.shadow.camera.top=20; sun.shadow.camera.bottom=-20;
    this.scene.add(sun); this.sun=sun;
    const ground = new THREE.Mesh(new THREE.BoxGeometry(34,0.5,26), new THREE.MeshStandardMaterial({color:0x7fb069}));
    ground.position.y=-0.25; ground.receiveShadow=true; this.scene.add(ground);
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(16,0.2,12), new THREE.MeshStandardMaterial({color:0xd6d3d1}));
    plaza.position.set(0,0.05,0); plaza.receiveShadow=true; this.scene.add(plaza);
    this.buildingGroup = new THREE.Group(); this.scene.add(this.buildingGroup);
    this.roomGroup = new THREE.Group(); this.roomGroup.visible=false; this.scene.add(this.roomGroup);
    this.buildFloors();
    this.raycaster=new THREE.Raycaster(); this.pointer=new THREE.Vector2();
    this.renderer.domElement.addEventListener('pointerdown', e=>this.handleClick(e));
    this.renderer.domElement.addEventListener('wheel', e=>{ e.preventDefault(); this.setZoom(this.zoom + (e.deltaY<0?0.1:-0.1)); }, {passive:false});
    this.resize(); window.addEventListener('resize', ()=>this.resize());
    this.clock=new THREE.Clock();
    const loop=()=>{ requestAnimationFrame(loop); const dt=Math.min(this.clock.getDelta(),0.05); const t=this.clock.elapsedTime; this.npcs.forEach(n=>updateNPC(n,dt,t)); this.renderer.render(this.scene,this.camera); };
    loop();
  }
  setIsoCamera(x,y,z,half){
    this.camera.position.set(x+14, y+14, z+14);
    this.camera.lookAt(x,y,z);
    this.camera.left=-half; this.camera.right=half; this.camera.top=half*0.7; this.camera.bottom=-half*0.7;
    this.camera.updateProjectionMatrix();
  }
  setZoom(z){ this.zoom=Math.max(0.7,Math.min(1.6,z)); const base=this.mode==='building'?14:9; this.setIsoCamera(this.camTarget?.x||0, this.camTarget?.y||0, this.camTarget?.z||0, base/this.zoom); }
  resize(){ const w=this.container.clientWidth||800, h=this.container.clientHeight||500; this.renderer.setSize(w,h); }
  mat(color){ return new THREE.MeshStandardMaterial({color}); }
  box(w,h,d,color,x,y,z,parent,shadow=true){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), this.mat(color));
    m.position.set(x,y,z); m.castShadow=shadow; m.receiveShadow=true; (parent||this.scene).add(m); return m;
  }
  buildFloors(){
    this.floorMeshes=[];
    DEPARTMENTS.forEach((dept,i)=>{
      const y=i*1.7;
      const done=deptDone(dept.id);
      const floor=new THREE.Group(); floor.position.y=y; this.buildingGroup.add(floor);
      const slab=this.box(11,0.35,8,0xe7e5e4,0,0,0,floor);
      const wallsColor=done?0x86efac:dept.color;
      this.box(11,1.5,0.3,wallsColor,0,0.9,-3.85,floor);
      this.box(0.3,1.5,8,wallsColor,-5.35,0.9,0,floor);
      // janelas na parede do fundo
      for(let k=-4;k<=4;k+=2) this.box(1.1,0.8,0.1,0xbae6fd,k,1.0,-3.7,floor);
      // piso interno e mobilia miniatura
      this.box(10,0.1,7,0xf5f5f4,0,0.25,0,floor);
      this.box(2,0.7,1,0xffffff,-3,0.6,-1,floor); this.box(2,0.7,1,0xffffff,0,0.6,1,floor); this.box(2,0.7,1,0xffffff,3,0.6,-1,floor);
      // mini NPCs no predio
      for(let n=0;n<3;n++){ const p=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.26,0.8,8), this.mat([0x2563eb,0xe11d48,0xd97706][n%3])); p.position.set(-3+n*3,0.7,1.8); p.castShadow=true; floor.add(p); }
      slab.userData={type:'floor', dept:dept.id};
      this.clickables.push(slab); this.floorMeshes.push({dept, group:floor, y});
      if(done){ const star=this.box(0.8,0.8,0.2,0xfacc15,5.8,1.2,0,floor); star.rotation.z=0.6; }
    });
    // telhado e letreiro
    this.box(11.5,0.4,8.5,0x334155,0,7*1.7+0.2,0,this.buildingGroup);
    const sign=this.box(6,1,0.3,0x0f172a,0,7*1.7+1, -3.8, this.buildingGroup);
    // arvores
    [[-8,4],[8,4],[-8,-4]].forEach(([x,z])=>{ const tr=new THREE.Mesh(new THREE.ConeGeometry(1,2.5,8), this.mat(0x16a34a)); tr.position.set(x,1.5,z); tr.castShadow=true; this.scene.add(tr); });
  }
  showBuilding(){
    this.mode='building'; this.currentDept=null; this.roomGroup.visible=false; this.buildingGroup.visible=true;
    this.npcs=[]; this.camTarget={x:0,y:5,z:0}; this.setIsoCamera(0,5,0,14/this.zoom);
  }
  enterDept(deptId){
    const dept=DEPARTMENTS.find(d=>d.id===deptId); if(!dept) return;
    this.mode='room'; this.currentDept=deptId;
    this.buildingGroup.visible=false; this.roomGroup.visible=true;
    // limpa sala
    while(this.roomGroup.children.length) this.roomGroup.remove(this.roomGroup.children[0]);
    this.npcs=[]; this.clickables=[];
    const done=deptDone(deptId);
    const floorColor=done?0xdcfce7:0xf5f5f4;
    this.box(11,0.3,8,floorColor,0,0,0,this.roomGroup);
    this.box(11,2.2,0.3,dept.color,0,1.2,-3.85,this.roomGroup);
    this.box(0.3,2.2,8,dept.color,-5.35,1.2,0,this.roomGroup);
    for(let k=-4;k<=4;k+=2) this.box(1.2,1,0.1,0xbae6fd,k,1.4,-3.7,this.roomGroup);
    // mobilia
    (ROOM_PROPS[deptId]||[]).forEach(([kind,x,z],i)=>{
      if(kind==='desk'){ this.box(2,0.15,1,0xffffff,x,0.8,z,this.roomGroup); this.box(0.9,0.7,0.08,0x0f172a,x,1.25,z-0.3,this.roomGroup); this.box(0.15,0.7,0.9,0x94a3b8,x-0.8,0.4,z,this.roomGroup); }
      if(kind==='table'){ this.box(3,0.15,1.6,0x92400e,x,0.8,z,this.roomGroup); }
      if(kind==='server'){ this.box(0.8,1.8,0.8,0x334155,x,1,z,this.roomGroup); this.box(0.6,0.2,0.1,0x22c55e,x,1.4,z+0.42,this.roomGroup); }
      if(kind==='panel'){ this.box(0.15,1.4,2.2,done?0x16a34a:0xef4444,x,1.4,z,this.roomGroup); }
      if(kind==='printer'){ this.box(1,0.7,0.8,0xe2e8f0,x,0.7,z,this.roomGroup); }
      if(kind==='plant'){ const c=new THREE.Mesh(new THREE.ConeGeometry(0.5,1.2,8), this.mat(0x16a34a)); c.position.set(x,1,z); c.castShadow=true; this.roomGroup.add(c); }
      const label=['Mesa','Mesa','Servidor','Painel','Impressora','Planta'][['desk','table','server','panel','printer','plant'].indexOf(kind)]||kind;
      const hit=this.box(2,1.6,1.4,0xffffff,x,0.8,z,this.roomGroup,false); hit.visible=false; hit.userData={type:'prop', label, dept:deptId}; this.clickables.push(hit);
    });
    // NPCs
    const names=NPC_NAMES[deptId]||[];
    names.forEach(([name,role],i)=>{
      const x=-3.5+i*1.7, z=(i%2?1.8:-1.5);
      const npc=makeNPC(this.THREE,name,role,i,x,z, name===dept.lead);
      npc.userData.type='npc'; npc.userData.dept=deptId;
      setWaypoints(npc,[{x,z},{x:x+1.2,z:z+0.8},{x:x-0.8,z:z-0.5}]);
      this.roomGroup.add(npc); this.npcs.push(npc); this.clickables.push(npc);
      npc.traverse(o=>{ o.userData.npcRef=npc; });
    });
    this.camTarget={x:0,y:0,z:0}; this.setIsoCamera(0,0,0,9/this.zoom);
    if(done){ this.sun.intensity=1.8; } else { this.sun.intensity=1.4; }
  }
  handleClick(e){
    const rect=this.renderer.domElement.getBoundingClientRect();
    this.pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
    this.pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
    this.raycaster.setFromCamera(this.pointer,this.camera);
    const hits=this.raycaster.intersectObjects(this.clickables,true);
    if(!hits.length) return;
    let obj=hits[0].object;
    while(obj && !obj.userData.type && !obj.userData.npcRef) obj=obj.parent;
    if(!obj) return;
    if(obj.userData.npcRef) this.onNPCClick(obj.userData.npcRef.userData, this.currentDept);
    else if(obj.userData.type==='floor') this.onFloorClick(obj.userData.dept);
    else if(obj.userData.type==='prop') this.onPropClick(obj.userData.label, this.currentDept);
  }
}
