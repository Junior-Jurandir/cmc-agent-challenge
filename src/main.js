// Ponto de entrada: Three.js com fallback 2.5D em Canvas.
import { Building } from './building.js';
import { initUI, renderHUD, showNPCDialog, showPropDialog, toast } from './ui.js';
import { togglePresenter, isPresenter } from './presenter.js';
import { state, setPlayer, save, resetProgress } from './game.js';
import { sfx, setEnabled } from './audio.js';
import { DEPARTMENTS } from './challenges.js';

let building=null, currentDept=null, soundOn=true;
function deptName(){ const d=DEPARTMENTS.find(x=>x.id===currentDept); return d?`${d.floor}º · ${d.name}`:'Prédio CMC'; }
function goBuilding(){ currentDept=null; building?.showBuilding(); renderHUD(); }
function enterDept(id){ currentDept=id; building?.enterDept(id); renderHUD(); toast(`Você entrou no ${DEPARTMENTS.find(d=>d.id===id).name}. Clique no líder do departamento.`); }

function initFallback(){
  const container=document.getElementById('scene-container');
  const cv=document.createElement('canvas'); cv.id='fallback-canvas'; cv.width=900; cv.height=520; container.appendChild(cv);
  const ctx=cv.getContext('2d');
  function iso(x,y,z){ return [450+(x-z)*28, 300+(x+z)*14-y*28]; }
  function draw(){
    ctx.clearRect(0,0,900,520); ctx.fillStyle='#87b5e0'; ctx.fillRect(0,0,900,520);
    ctx.fillStyle='#7fb069'; ctx.fillRect(0,380,900,140);
    DEPARTMENTS.forEach((d,i)=>{
      const y=i*1.7; const [cx,cy]=iso(0,y,0);
      ctx.fillStyle='#'+d.color.toString(16).padStart(6,'0');
      ctx.beginPath(); ctx.moveTo(cx,cy-40); ctx.lineTo(cx+140,cy+30); ctx.lineTo(cx,cy+100); ctx.lineTo(cx-140,cy+30); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#fff'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
      ctx.fillText(`${d.floor}º ${d.name}`, cx, cy+35);
    });
    ctx.fillStyle='#0f172a'; ctx.font='bold 16px system-ui'; ctx.fillText('Clique em um andar na lista ao lado para entrar', 450, 30);
  }
  draw();
  cv.addEventListener('click', e=>{
    const r=cv.getBoundingClientRect(); const mx=(e.clientX-r.left)*(900/r.width), my=(e.clientY-r.top)*(520/r.height);
    // andar mais proximo do clique, por faixa vertical
    const idx=Math.max(0,Math.min(6, Math.floor((my-80)/55)));
    const dept=[...DEPARTMENTS].reverse()[idx] || DEPARTMENTS[0];
    enterDept(dept.id);
  });
  document.getElementById('fallback-note').classList.remove('hidden');
}
function boot(){
  initUI({
    currentDeptName: deptName,
    onGoBuilding: goBuilding,
    onEnterDept: enterDept,
    onPresenter: ()=>{ const on=togglePresenter(); toast(on?'Modo apresentador ativado. Pontuação oculta.':'Modo apresentador desativado.'); },
    onToggleSound: ()=>{ soundOn=!soundOn; setEnabled(soundOn); return soundOn; },
    onRename: (n)=>{ setPlayer(n); renderHUD(); },
    onReset: ()=>{ resetProgress(); goBuilding(); renderHUD(); },
    onStart: (n)=>{ setPlayer(n); renderHUD(); toast(`Bem-vindo, ${state.player}. Clique em um andar para começar.`); },
    onZoom: (d)=>{ building?.setZoom((building.zoom||1)+d); },
  });
  if(state.player && state.player!=='Consultor'){ document.getElementById('start-modal').classList.add('hidden'); }
  if(window.THREE){
    try{ building=new Building(document.getElementById('scene-container'), enterDept, (npc,dept)=>{ showNPCDialog(npc,dept); }, (label,dept)=>showPropDialog(label)); }
    catch(e){ console.warn('WebGL indisponível, usando fallback 2.5D.', e); initFallback(); }
  } else { initFallback(); }
  renderHUD(); save();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
