// Interface: HUD, dialogos, fluxo de investigacao, solucao e tela final.
import { state, save, solvedCount, deptSolved, deptDone, progressPct, rank, recordAttempt, allDone } from './game.js';
import { CHALLENGES, DEPARTMENTS, getChallenge, challengesByDept } from './challenges.js';
import { sfx } from './audio.js';

let cb={};
export function initUI(callbacks){ cb=callbacks; bindStatic(); renderHUD(); renderDeptList(); }
function el(id){ return document.getElementById(id); }
function bindStatic(){
  el('btn-building').onclick=()=>{ sfx.click(); cb.onGoBuilding(); };
  el('btn-sound').onclick=()=>{ const on=cb.onToggleSound(); el('btn-sound').textContent=on?'Som: on':'Som: off'; };
  el('btn-fullscreen').onclick=()=>{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
  el('btn-presenter').onclick=()=>{ sfx.click(); cb.onPresenter(); };
  el('btn-settings').onclick=()=>{ el('settings-modal').classList.remove('hidden'); el('settings-name').value=state.player; };
  el('settings-close').onclick=()=>el('settings-modal').classList.add('hidden');
  el('settings-save').onclick=()=>{ cb.onRename(el('settings-name').value); el('settings-modal').classList.add('hidden'); toast('Nome atualizado.'); };
  el('settings-reset').onclick=()=>{ if(confirm('Apagar todo o progresso?')){ cb.onReset(); el('settings-modal').classList.add('hidden'); toast('Progresso apagado.'); } };
  el('dialog-close').onclick=()=>el('dialog').classList.add('hidden');
  el('challenge-close').onclick=()=>{ el('challenge-panel').classList.add('hidden'); renderHUD(); };
  el('solution-close').onclick=()=>el('solution-modal').classList.add('hidden');
  el('final-close').onclick=()=>el('final-screen').classList.add('hidden');
  el('start-form').onsubmit=(e)=>{ e.preventDefault(); const n=el('start-name').value.trim(); cb.onStart(n||'Consultor'); el('start-modal').classList.add('hidden'); };
  el('zoom-in').onclick=()=>cb.onZoom(0.15);
  el('zoom-out').onclick=()=>cb.onZoom(-0.15);
}
export function renderHUD(){
  el('player-name').textContent=state.player;
  el('player-score').textContent=state.score+' pts';
  el('player-rank').textContent=rank();
  el('dept-label').textContent=cb.currentDeptName ? cb.currentDeptName() : 'Prédio CMC';
  el('progress-fill').style.width=progressPct()+'%';
  el('progress-text').textContent=`${solvedCount()}/21 desafios · ${progressPct()}%`;
  renderDeptList();
}
export function renderDeptList(){
  const list=el('dept-list'); if(!list) return; list.innerHTML='';
  DEPARTMENTS.forEach(d=>{
    const b=document.createElement('button'); b.className='dept-item'+(deptDone(d.id)?' done':'');
    b.innerHTML=`<span class="floor">${d.floor}º</span><span class="dept-name">${d.name}</span><span class="dept-count">${deptSolved(d.id)}/3 ${deptDone(d.id)?'✓':''}</span>`;
    b.onclick=()=>{ sfx.open(); cb.onEnterDept(d.id); };
    list.appendChild(b);
  });
}
export function toast(msg){ const t=el('toast'); t.textContent=msg; t.classList.remove('hidden'); setTimeout(()=>t.classList.add('hidden'),3200); }
export function showNPCDialog(npc, deptId){
  sfx.open();
  const d=DEPARTMENTS.find(x=>x.id===deptId);
  el('dialog-name').textContent=`${npc.name} · ${npc.role}`;
  el('dialog-text').textContent = npc.isLead
    ? `Olá, ${state.player}. Sou ${npc.name.split(' ')[0]}. Temos desafios aqui no ${d.name} e preciso de uma recomendação. Quer investigar comigo?`
    : `Olá! Sou ${npc.name}, ${npc.role.toLowerCase()}. Quem cuida dos desafios aqui é ${d.lead}. Fale com essa pessoa para começar.`;
  const actions=el('dialog-actions'); actions.innerHTML='';
  if(npc.isLead){
    const b=document.createElement('button'); b.className='btn primary'; b.textContent='Ver desafios deste departamento';
    b.onclick=()=>{ el('dialog').classList.add('hidden'); openDeptChallenges(deptId); };
    actions.appendChild(b);
  }
  const c=document.createElement('button'); c.className='btn ghost'; c.textContent='Encerrar conversa';
  c.onclick=()=>el('dialog').classList.add('hidden'); actions.appendChild(c);
  el('dialog').classList.remove('hidden');
}
export function openDeptChallenges(deptId){
  const d=DEPARTMENTS.find(x=>x.id===deptId);
  el('challenge-list-title').textContent=d.name;
  const list=el('challenge-list'); list.innerHTML='';
  challengesByDept(deptId).forEach(ch=>{
    const done=!!state.solved[ch.id];
    const b=document.createElement('button'); b.className='challenge-item'+(done?' done':'');
    b.innerHTML=`<strong>${done?'✓ ':''}${ch.title}</strong><span>${ch.short} · ${done?state.solved[ch.id].points+' pts':'não concluído'}</span>`;
    b.onclick=()=>openChallenge(ch.id);
    list.appendChild(b);
  });
  el('challenge-list-view').classList.remove('hidden');
  el('challenge-panel').classList.remove('hidden');
  el('challenge-detail').classList.add('hidden');
}
let current=null, step=0, attempts=0, presenterReveal=false;
export function openChallenge(id, opts={}){
  current=getChallenge(id); step=0; attempts=state.attempts[id]||0; presenterReveal=!!opts.reveal;
  el('challenge-list-view').classList.add('hidden');
  el('challenge-detail').classList.remove('hidden');
  el('challenge-panel').classList.remove('hidden');
  renderStep();
}
function renderStep(){
  const ch=current, d=DEPARTMENTS.find(x=>x.id===ch.dept);
  el('challenge-title').textContent=ch.title;
  el('challenge-dept').textContent=`${d.floor}º andar · ${d.name}`;
  const body=el('challenge-body'); body.innerHTML='';
  const steps=['1 · Conversar','2 · Investigar','3 · Decidir','4 · Aprender'];
  el('challenge-steps').innerHTML=steps.map((s,i)=>`<span class="${i===step?'active':i<step?'done':''}">${s}</span>`).join('');
  if(step===0){
    body.innerHTML=`<p class="lead">${ch.context}</p><p><strong>Problema:</strong> ${ch.problem}</p><p><strong>Objetivo:</strong> ${ch.objective}</p><p class="npc-line"><strong>${ch.npc}:</strong> “Preciso de uma recomendação que funcione de verdade aqui, não de uma ferramenta da moda.”</p>`;
    addNav(body,'Investigar o problema',()=>{ step=1; renderStep(); });
  } else if(step===1){
    ch.investigate.forEach(info=>{ const card=document.createElement('div'); card.className='info-card'; card.innerHTML=`<strong>${info.title}</strong><p>${info.text}</p>`; body.appendChild(card); });
    addNav(body,'Ir para a decisão',()=>{ step=2; renderStep(); });
  } else if(step===2){
    body.innerHTML=`<p>Escolha a melhor abordagem para este contexto. O nome da ferramenta Microsoft só aparece depois da sua decisão.</p>`;
    ch.options.forEach((opt,i)=>{
      const b=document.createElement('button'); b.className='option';
      b.innerHTML=`<strong>${String.fromCharCode(65+i)}.</strong> ${opt.text}`;
      b.onclick=()=>decide(i,b);
      body.appendChild(b);
    });
    if(presenterReveal){ const r=document.createElement('p'); r.className='reveal'; r.textContent=`Modo apresentador: a resposta recomendada é a alternativa ${String.fromCharCode(65+ch.correct)}.`; body.appendChild(r); }
  } else {
    const solved=!!state.solved[ch.id];
    body.innerHTML=`<p class="result">${solved?'Desafio concluído.':'Veja o aprendizado abaixo.'}</p><p><strong>Justificativa:</strong> ${ch.feedback}</p><p><strong>Aprendizado principal:</strong> ${ch.learning}</p>`;
    const b=document.createElement('button'); b.className='btn primary'; b.textContent='Visualizar solução Microsoft';
    b.onclick=()=>showSolution(ch); body.appendChild(b);
    const back=document.createElement('button'); back.className='btn ghost'; back.textContent='Voltar aos desafios';
    back.onclick=()=>openDeptChallenges(ch.dept); body.appendChild(back);
  }
}
function addNav(body,label,fn){ const b=document.createElement('button'); b.className='btn primary'; b.textContent=label; b.onclick=()=>{ sfx.click(); fn(); }; body.appendChild(b); }
function decide(i,btn){
  const ch=current;
  const correct=i===ch.correct;
  if(correct){
    const pts=recordAttempt(ch.id,true);
    sfx.success();
    btn.classList.add('correct');
    toast(pts?`Resposta certa! +${pts} pontos.`:'Desafio já concluído, sem pontos repetidos.');
    if(deptDone(ch.dept)) celebrateDept(ch.dept);
    step=3; setTimeout(renderStep,700);
  } else {
    recordAttempt(ch.id,false); sfx.error();
    btn.classList.add('wrong'); btn.disabled=true;
    const p=document.createElement('p'); p.className='feedback-wrong';
    p.textContent=`Não é a melhor opção aqui. ${ch.options[i].why} Tente outra alternativa.`;
    btn.parentNode.insertBefore(p, btn.nextSibling);
    if((state.attempts[ch.id]||0)>=3){ const hint=document.createElement('p'); hint.className='reveal'; hint.textContent=`Dica: releia a investigação. A resposta certa resolve a causa, não só o sintoma.`; btn.parentNode.appendChild(hint); }
  }
  renderHUD();
}
export function showSolution(ch){
  sfx.open();
  const s=ch.solution;
  el('solution-title').textContent=s.name;
  el('solution-body').innerHTML=`
    <p><strong>Produtos:</strong> ${s.products.join(' · ')}</p>
    <p><strong>Como funciona:</strong> ${s.how}</p>
    <p><strong>Complexidade:</strong> ${s.complexity}</p>
    <div class="flow">${s.flow.map((f,i)=>`<div class="flow-step"><span>${i+1}</span>${f}</div>`).join('<div class="flow-arrow">↓</div>')}</div>
    <p><strong>Benefícios esperados:</strong></p><ul>${s.benefits.map(b=>`<li>${b}</li>`).join('')}</ul>
    <p><strong>Segurança e governança:</strong> ${s.security}</p>
    <p><strong>Cuidados de implementação:</strong> comece pequeno, valide com um grupo piloto, revise permissões e meça o uso antes de ampliar.</p>
    <p><strong>Referências oficiais:</strong></p><ul>${s.learn.map(l=>`<li><a href="${l.url}" target="_blank" rel="noopener">${l.label}</a></li>`).join('')}</ul>
    <p class="note">Referências do Microsoft Learn. Nenhum resultado é garantido: os benefícios dependem da implementação e do contexto de cada empresa.</p>`;
  el('solution-modal').classList.remove('hidden');
}
export function celebrateDept(deptId){
  const d=DEPARTMENTS.find(x=>x.id===deptId);
  sfx.celebrate();
  toast(`Departamento concluído: ${d.name}! +150 pontos.`);
  const c=el('celebration'); c.textContent=`🎉 ${d.name} transformado!`; c.classList.remove('hidden');
  setTimeout(()=>c.classList.add('hidden'),4000);
  if(allDone()) showFinal();
}
export function showFinal(){
  sfx.celebrate();
  el('final-score').textContent=`${state.score} pontos · ${solvedCount()}/21 desafios`;
  el('final-rank').textContent=`Classificação: ${rank()}`;
  el('final-achievements').innerHTML=state.achievements.map(a=>`<li>${a}</li>`).join('') || '<li>Continue jogando para desbloquear conquistas.</li>';
  el('final-screen').classList.remove('hidden');
}
export function showPropDialog(label){
  toast(`Você inspecionou: ${label}. Procure o líder do departamento para começar um desafio.`);
}
