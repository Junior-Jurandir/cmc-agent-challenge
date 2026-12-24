// Modo apresentador: acesso direto, sem travar por progresso, sem pontuacao na tela.
import { DEPARTMENTS, challengesByDept } from './challenges.js';
import { state } from './game.js';
import { openChallenge, renderHUD } from './ui.js';
let active=false;
export function isPresenter(){ return active; }
export function togglePresenter(){
  active=!active;
  document.body.classList.toggle('presenter', active);
  const panel=document.getElementById('presenter-panel');
  if(active){ buildList(); panel.classList.remove('hidden'); } else { panel.classList.add('hidden'); }
  renderHUD();
  return active;
}
export function closePresenter(){ active=false; document.body.classList.remove('presenter'); document.getElementById('presenter-panel').classList.add('hidden'); }
function buildList(){
  const list=document.getElementById('presenter-list'); list.innerHTML='';
  DEPARTMENTS.forEach(d=>{
    const h=document.createElement('h3'); h.textContent=`${d.floor}º · ${d.name}`; list.appendChild(h);
    challengesByDept(d.id).forEach(ch=>{
      const row=document.createElement('div'); row.className='presenter-row';
      row.innerHTML=`<span>${ch.title}</span>`;
      const open=document.createElement('button'); open.className='btn small'; open.textContent='Abrir';
      open.onclick=()=>openChallenge(ch.id);
      const reveal=document.createElement('button'); reveal.className='btn small ghost'; reveal.textContent='Revelar resposta';
      reveal.onclick=()=>openChallenge(ch.id,{reveal:true});
      const restart=document.createElement('button'); restart.className='btn small ghost'; restart.textContent='Reiniciar';
      restart.onclick=()=>{ delete state.attempts[ch.id]; openChallenge(ch.id); };
      row.append(open,reveal,restart); list.appendChild(row);
    });
  });
  document.getElementById('presenter-close').onclick=closePresenter;
  document.getElementById('presenter-fullscreen').onclick=()=>{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
}
