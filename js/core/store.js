// Estado do jogo, pontuação e salvamento local. Nada aqui conhece o 3D nem a interface.
import { CHALLENGES, CH, byDept } from '../data/challenges.js';
import { DEPTS, TOPICS, MIN_CLUES } from '../data/departments.js';
const KEY = 'cmc-agent-challenge-v1';
export const POINTS = [100, 50, 25], DEPT_BONUS = 150, COMPANY_BONUS = 500, MAX_SCORE = CHALLENGES.length * 100 + DEPTS.length * DEPT_BONUS + COMPANY_BONUS;

export const RANKS = [
  [0, 'Observador digital', 'Está aprendendo a enxergar o problema antes da ferramenta.'],
  [500, 'Analista de processos', 'Já reconhece onde a IA ajuda e onde ela atrapalha.'],
  [1200, 'Consultor de IA', 'Conecta necessidade, dado e arquitetura com segurança.'],
  [2200, 'Arquiteto de soluções', 'Escolhe a complexidade certa para cada cenário.'],
  [3200, 'Estrategista agêntico', 'Transforma a empresa com método, governança e bom senso.'],
];
export const rank = s => RANKS.filter(r => s >= r[0]).pop();
export const nextRank = s => RANKS.find(r => s < r[0]);

export const ACHIEVEMENTS = [
  { id: 'primeiro', name: 'Primeira recomendação', text: 'Resolveu o primeiro desafio.', color: '#1b6fe0', icon: 'flag' },
  { id: 'detetive', name: 'Investigação completa', text: 'Reuniu as seis pistas antes de decidir.', color: '#17324d', icon: 'lens' },
  { id: 'certeiro', name: 'Três de primeira', text: 'Acertou três desafios seguidos na primeira tentativa.', color: '#ef5a4c', icon: 'target' },
  { id: 'arquiteto', name: 'Olhar de arquiteto', text: 'Explorou sete soluções Microsoft.', color: '#1aa6b7', icon: 'nodes' },
  { id: 'persistente', name: 'Aprende com o erro', text: 'Acertou depois de errar.', color: '#f39a1f', icon: 'loop' },
  ...DEPTS.map(d => ({ id: 'd-' + d.id, name: d.badge, text: d.badgeText, color: d.color, icon: 'floor', floor: d.floor })),
  { id: 'empresa', name: 'Empresa transformada', text: 'Concluiu os sete departamentos da CMC Corporation.', color: '#ffc62b', icon: 'star' },
];

const blank = () => ({ v: 1, name: '', look: 0, score: 0, ch: {}, active: {}, depts: [], company: false, ach: [], streak: 0, arch: [], started: false });
const defaults = { sound: true, music: true, quality: 'auto', fps: 60, volume: .7 };

export class Store {
  constructor() { this.real = blank(); this.settings = { ...defaults }; this.demo = null; this.subs = []; this.load(); }
  load(data) { let raw = data; try { raw ||= JSON.parse(localStorage.getItem(KEY)); } catch { } if (raw?.game?.v === 1) { this.real = { ...blank(), ...raw.game }; this.settings = { ...defaults, ...raw.settings }; } }
  dump() { return { game: this.real, settings: this.settings }; }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.dump())); } catch { } this.subs.forEach(f => f(this)); }
  on(f) { this.subs.push(f); }
  reset() { const { name, look } = this.real; this.real = { ...blank(), name, look }; this.save(); }
  /** O modo apresentador usa um estado à parte: explora tudo sem alterar pontos nem progresso */
  setPresenter(on) { this.demo = on ? { ...blank(), name: this.real.name, look: this.real.look } : null; this.subs.forEach(f => f(this)); }
  get s() { return this.demo || this.real; }
  get presenter() { return !!this.demo; }
  ch(id) { return this.s.ch[id] ||= { clues: [], wrong: [], solved: false, pts: 0, tries: 0 }; }
  solvedIn(d) { return byDept(d).filter(c => this.s.ch[c.id]?.solved).length; }
  progress() { return Object.fromEntries(DEPTS.map(d => [d.id, this.solvedIn(d.id)])); }
  get total() { return CHALLENGES.filter(c => this.s.ch[c.id]?.solved).length; }
  clue(id, topic) { const c = this.ch(id); if (c.clues.includes(topic)) return false; c.clues.push(topic); this.save(); return true; }
  canDecide(id) { return this.presenter || this.ch(id).clues.length >= MIN_CLUES; }
  active(d) { const id = this.s.active[d]; return id ? CH[id] : null; }
  setActive(d, id) { this.s.active[d] = id; this.save(); }
  grant(id) { if (this.presenter || this.s.ach.includes(id)) return null; this.s.ach.push(id); return ACHIEVEMENTS.find(a => a.id === id); }
  /** Registra uma escolha. Pontos só na primeira conclusão de cada desafio. */
  answer(id, index) {
    const def = CH[id], c = this.ch(id), ok = !!def.options[index].ok, out = { ok, pts: 0, bonus: 0, ach: [], deptDone: false, companyDone: false, repeat: c.solved };
    if (c.solved) return out;
    if (!ok) { if (!c.wrong.includes(index)) c.wrong.push(index); c.tries = c.wrong.length; this.s.streak = 0; this.save(); return out; }
    c.solved = true; c.tries = c.wrong.length + 1; const push = a => a && out.ach.push(a);
    if (!this.presenter) { out.pts = POINTS[Math.min(2, c.wrong.length)]; c.pts = out.pts; this.s.score += out.pts; }
    this.s.streak = c.wrong.length ? 0 : this.s.streak + 1; push(this.grant('primeiro')); if (c.clues.length === TOPICS.length) push(this.grant('detetive')); if (this.s.streak >= 3) push(this.grant('certeiro')); if (c.wrong.length) push(this.grant('persistente'));
    if (this.solvedIn(def.dept) === 3 && !this.s.depts.includes(def.dept)) { this.s.depts.push(def.dept); out.deptDone = true; if (!this.presenter) { out.bonus += DEPT_BONUS; this.s.score += DEPT_BONUS; } push(this.grant('d-' + def.dept)); }
    if (this.s.depts.length === DEPTS.length && !this.s.company) { this.s.company = true; out.companyDone = true; if (!this.presenter) { out.bonus += COMPANY_BONUS; this.s.score += COMPANY_BONUS; } push(this.grant('empresa')); }
    this.save(); return out;
  }
  seeArch(id) { if (!this.s.arch.includes(id)) { this.s.arch.push(id); this.save(); if (this.s.arch.length >= 7) return this.grant('arquiteto'); } return null; }
  /** Só para o modo apresentador: reabre um desafio do zero */
  restart(id) { if (!this.presenter) return; const d = CH[id].dept; delete this.s.ch[id]; this.s.depts = this.s.depts.filter(x => x !== d); this.s.company = false; this.save(); }
  demoAll(on) { if (!this.presenter) return; for (const c of CHALLENGES) this.ch(c.id).solved = on; this.s.depts = on ? DEPTS.map(d => d.id) : []; this.save(); }
}
