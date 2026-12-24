// Estado, pontuacao e progresso (localStorage)
import { CHALLENGES, DEPARTMENTS } from './challenges.js';
const KEY = 'cmc-agent-challenge-v1';
export const ACHIEVEMENTS = [
  { id:'first', name:'Primeira solução', desc:'Conclua seu primeiro desafio.' },
  { id:'dept', name:'Departamento transformado', desc:'Conclua um departamento inteiro.' },
  { id:'half', name:'Meio caminho', desc:'Conclua 11 desafios.' },
  { id:'perfect', name:'Na primeira', desc:'Acerte um desafio na primeira tentativa.' },
  { id:'all', name:'Consultor CMC', desc:'Conclua os 21 desafios.' },
];
function fresh(){ return { player:'Consultor', score:0, solved:{}, attempts:{}, achievements:[], startedAt:Date.now() }; }
export const state = load();
function load(){ try{ const raw=localStorage.getItem(KEY); if(raw){ const s=JSON.parse(raw); return Object.assign(fresh(), s); } }catch(e){} return fresh(); }
export function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} }
export function setPlayer(name){ state.player = (name||'Consultor').trim().slice(0,30) || 'Consultor'; save(); }
export function solvedCount(){ return CHALLENGES.filter(c=>state.solved[c.id]).length; }
export function deptSolved(dept){ return CHALLENGES.filter(c=>c.dept===dept && state.solved[c.id]).length; }
export function deptDone(dept){ return deptSolved(dept)===3; }
export function allDone(){ return solvedCount()===21; }
export function rank(){ const n=solvedCount(); if(n===0) return 'Estagiário de transformação'; if(n<5) return 'Analista júnior'; if(n<11) return 'Consultor'; if(n<18) return 'Consultor sênior'; if(n<21) return 'Especialista em agentes'; return 'Consultor CMC'; }
export function recordAttempt(challengeId, correct){
  const att = (state.attempts[challengeId]||0)+1;
  state.attempts[challengeId]=att;
  if(!correct){ save(); return 0; }
  if(state.solved[challengeId]){ save(); return 0; }
  const pts = att===1?100 : att===2?50 : 25;
  state.score += pts;
  state.solved[challengeId]={ points:pts, attempts:att, at:Date.now() };
  const dept = CHALLENGES.find(c=>c.id===challengeId).dept;
  let bonus = 0;
  if(deptDone(dept) && !state.solved[challengeId+'-bonus']) { /* bonus aplicado abaixo */ }
  // Bonus de departamento: aplicado uma vez quando o 3o desafio do dept e resolvido
  if(deptDone(dept)){
    const key='bonus-'+dept;
    if(!state.solved[key]){ state.solved[key]={points:150, attempts:0, at:Date.now()}; state.score+=150; bonus=150; }
  }
  if(allDone() && !state.solved['bonus-empresa']){ state.solved['bonus-empresa']={points:500, attempts:0, at:Date.now()}; state.score+=500; bonus+=500; }
  if(att===1) unlock('perfect');
  unlock('first');
  if(deptDone(dept)) unlock('dept');
  if(solvedCount()>=11) unlock('half');
  if(allDone()) unlock('all');
  save();
  return pts + bonus;
}
export function unlock(id){ if(!state.achievements.includes(id)){ state.achievements.push(id); save(); return true; } return false; }
export function resetProgress(){ const p=state.player; Object.assign(state, fresh()); state.player=p; save(); }
export function progressPct(){ return Math.round(solvedCount()/21*100); }
export { DEPARTMENTS };
