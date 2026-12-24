// Modo apresentador: acesso direto a tudo, sem tocar na pontuação do jogador.
import { $, icon } from '../core/util.js';
import { DEPTS } from '../data/departments.js';
import { byDept, CH } from '../data/challenges.js';
import { sfx } from '../core/audio.js';
import { closeModal, modalOpen } from './modal.js';

export class Presenter {
  constructor(g) { this.g = g; this.el = $('#presenter'); this.open = 'ti'; this.min = false; this.hide = true; this.evo = false; this.el.addEventListener('click', e => this.click(e)); }
  toggle(on = !this.g.st.presenter) {
    const g = this.g; if (on === g.st.presenter) return; sfx('open'); g.st.setPresenter(on); this.evo = false; this.hide = on; document.body.classList.toggle('hidescore', on); this.el.hidden = !on; this.min = false; $('.flag')?.remove();
    if (g.dept) { g.closeDialog(true); g.sync(); g.welcome(); } else g.hintBuilding(); g.sync(); g.layout();
    g.toast(on ? 'Modo apresentador ligado' : 'Modo apresentador desligado', on ? 'Seu progresso e seus pontos ficam protegidos.' : 'Seu jogo continua de onde parou.', 'screen');
  }
  get cur() { return this.g.act?.id; }
  render() {
    const g = this.g; if (!g.st.presenter) return; if (g.dept) this.open = g.dept; const c = this.cur, has = !!c, sv = c && g.st.ch(c).solved; this.el.hidden = this.min;
    if (this.min) { if (!$('.flag')) { const b = document.createElement('button'); b.className = 'flag btn go'; b.style.pointerEvents = 'auto'; b.innerHTML = `${icon('screen', 20)}Painel`; b.onclick = () => { this.min = false; b.remove(); this.render(); this.g.layout(); }; document.body.append(b); } return; }
    this.el.innerHTML = `<h2>Apresentação <button data-a="min" aria-label="Recolher painel" title="Recolher painel">${icon('close', 20)}</button></h2>
      <div class="tools"><button data-a="reveal" ${has ? '' : 'disabled'} title="Tecla R">${icon('eye', 19)}${sv ? 'Ver resultado' : 'Revelar'}</button><button data-a="arch" ${has ? '' : 'disabled'} title="Tecla A">${icon('nodes', 19)}Arquitetura</button><button data-a="ask" ${has ? '' : 'disabled'} title="Tecla D">${icon('flag', 19)}Alternativas</button><button data-a="restart" ${has ? '' : 'disabled'} title="Tecla Z">${icon('loop', 19)}Reiniciar</button><button data-a="home" ${g.dept ? '' : 'disabled'} title="Tecla B">${icon('floor', 19)}Prédio</button><button data-a="full" title="Tecla F">${icon('full', 19)}Tela cheia</button><button data-a="score" aria-pressed="${this.hide}">${icon('star', 19)}Sem pontos</button><button data-a="evo" aria-pressed="${this.evo}">${icon('trophy', 19)}Evoluída</button></div>
      <div class="deps">${[...DEPTS].reverse().map(d => `<div class="dep" style="--c:${d.color}"><button data-d="${d.id}" aria-expanded="${this.open === d.id}"><em>${d.floor}</em>${d.name}</button>${this.open === d.id ? `<ul>${byDept(d.id).map(x => `<li><button data-c="${x.id}" class="${x.id === c ? 'cur' : ''}">${x.title}${g.st.ch(x.id).solved ? icon('check', 18) : ''}</button></li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`;
  }
  click(e) {
    const g = this.g, b = e.target.closest('button'); if (!b || b.disabled) return; sfx('click'); if (b.dataset.a) return this.act(b.dataset.a);
    if (b.dataset.d) { const d = b.dataset.d; if (g.dept !== d) { this.open = d; g.enter(d); } else { this.open = this.open === d ? null : d; this.render(); } return; } if (b.dataset.c) this.go(b.dataset.c);
  }
  go(id) { const g = this.g, d = CH[id].dept, start = () => { g.st.setActive(d, id); g.sync(); if (innerWidth <= 760) { this.min = true; this.render(); g.layout(); } if (g.st.ch(id).solved) g.learn(id); else g.w.approach('lead', () => g.lead()); }; closeModal(true); if (g.dept === d && !g.w.dirE) { g.closeDialog(true); start(); } else g.enter(d, start); }
  act(a) {
    const g = this.g, c = this.cur; ({
      min: () => { this.min = true; this.render(); g.layout(); }, reveal: () => c && g.reveal(c), arch: () => { if (c) { g.closeDialog(true); g.noHint(); g.arch(c); } }, ask: () => { if (c) { if (g.st.ch(c).solved) g.st.restart(c); g.decide(c); } }, home: () => g.toBuilding(), full: () => g.fullscreen(),
      restart: () => { if (!c) return; const d = CH[c].dept; g.st.restart(c); g.st.setActive(d, c); g.nbOpen = innerWidth > 1000; g.closeDialog(true); g.sync(); g.welcome(); g.layout(); g.toast('Desafio reiniciado', CH[c].title, 'loop'); },
      score: () => { this.hide = !this.hide; document.body.classList.toggle('hidescore', this.hide); this.render(); g.layout(); }, evo: () => { this.evo = !this.evo; g.st.demoAll(this.evo); g.closeDialog(true); if (g.dept) g.welcome(); else g.hintBuilding(); if (this.evo) { sfx('party'); g.dept ? g.w.react('party') : g.w.finale(); } g.layout(); },
    })[a]?.();
  }
  key(k) { const m = { r: 'reveal', a: 'arch', d: 'ask', z: 'restart' }[k]; if (m && this.cur && !modalOpen()) this.act(m); }
}
