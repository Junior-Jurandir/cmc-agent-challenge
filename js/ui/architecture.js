// Painel "Solução Microsoft": diagrama em raias, animado passo a passo.
import { $, $$, icon, calm } from '../core/util.js';
import { REFS } from '../data/refs.js';
import { DEPT } from '../data/departments.js';
import { openModal } from './modal.js';
export const LANES = [['Pessoas', '#ffc62b'], ['Agente e orquestração', '#6fa8f5'], ['Dados e sistemas', '#5fd0c5'], ['Controle humano e governança', '#f59a8c']];
const NS = 'http://www.w3.org/2000/svg';

export function openArchitecture(c, { close, foot = '' } = {}) {
  const s = c.sol, d = DEPT[c.dept], lv = { Baixa: 1, 'Média': 2, Alta: 3 }[s.level]; let cur = 0, timer, raf, ro;
  const win = openModal({
    dept: d, title: s.name, sub: c.title, close: () => { clearInterval(timer); cancelAnimationFrame(raf); ro.disconnect(); close?.(); }, foot,
    body: `<ul class="chips" aria-label="Produtos envolvidos">${s.products.map(p => `<li>${p}</li>`).join('')}</ul>
    <section><h3>Como funciona</h3><p>${s.how}</p></section>
    <section><h3>Arquitetura conceitual</h3>
      <div class="lanes"><div class="arch">${LANES.map(([n, k], i) => `<div class="lane" style="--l:${k};grid-row:${i + 1}"><b>${n}</b></div>`).join('')}<svg aria-hidden="true"></svg>
      ${s.flow.map(([l, t, p], i) => `<button class="node" data-i="${i}" data-lane="${LANES[l][0]}" style="--l:${LANES[l][1]};grid-row:${l + 1};grid-column:${i + 2}"><i>${i + 1}</i><b>${t}</b><span>${p}</span></button>`).join('')}</div></div>
      <div class="player" style="margin-top:16px"><button class="btn round flat" data-prev aria-label="Passo anterior">${icon('back')}</button><p aria-live="polite"></p><button class="btn round flat" data-next aria-label="Próximo passo">${icon('next')}</button></div>
    </section>
    <div class="two"><section><h3>Benefícios esperados</h3><ul>${s.benefits.map(x => `<li>${x}</li>`).join('')}</ul></section><section><h3>Segurança e governança</h3><ul>${s.security.map(x => `<li>${x}</li>`).join('')}</ul></section>
    <section><h3>Cuidados de implementação</h3><ul>${s.care.map(x => `<li>${x}</li>`).join('')}</ul></section>
    <section><h3>Complexidade</h3><div class="level">${[1, 2, 3].map(i => `<u class="${i <= lv ? 'on' : ''}"></u>`).join('')}<span>${s.level}</span></div><p style="margin-top:8px">${s.levelWhy}</p></section></div>
    <section><h3>Critérios que pesaram na escolha</h3><dl class="prof">${Object.entries(s.profile).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
    <section><h3>Referências oficiais Microsoft</h3><ul class="refs">${s.refs.map(r => `<li><a href="${REFS[r][1]}" target="_blank" rel="noopener">${icon('out', 18)}${REFS[r][0]}</a></li>`).join('')}</ul><p class="note">Representação conceitual para fins educativos. Recursos, disponibilidade e licenciamento mudam com frequência: confirme na documentação antes de propor a um cliente. Páginas sem tradução abrem em inglês.</p></section>`,
  });
  const A = $('.arch', win), svg = $('svg', A), N = $$('.node', A), P = $('.player p', win); let paths = [], dot;
  const draw = () => {
    const R = A.getBoundingClientRect(); svg.innerHTML = '<defs><marker id="ah" viewBox="0 0 8 8" refX="6.500" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" fill="#17324d"/></marker></defs>'; const col = getComputedStyle(A).display === 'flex'; paths = [];
    for (let i = 0; i < N.length - 1; i++) {
      const a = N[i].getBoundingClientRect(), b = N[i + 1].getBoundingClientRect(), p = document.createElementNS(NS, 'path'); let q;
      if (col) q = [a.left + 34 - R.left, a.bottom - R.top, a.left + 34 - R.left, b.top - 2 - R.top]; else q = [a.right - R.left, a.top + a.height / 2 - R.top, b.left - 3 - R.left, b.top + b.height / 2 - R.top];
      const [x1, y1, x2, y2] = q; let k; if (col || Math.abs(y1 - y2) < 3) k = `M${x1} ${y1}L${x2} ${y2}`; else { const down = y2 > y1 ? 1 : -1, ax = a.left + a.width * .62 - R.left, ay = (down > 0 ? a.bottom : a.top) - R.top; k = `M${ax} ${ay}L${ax} ${y2 - down * 14}Q${ax} ${y2} ${ax + 14} ${y2}L${x2} ${y2}`; }
      p.setAttribute('d', k); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#17324d'); p.setAttribute('stroke-width', '3'); p.setAttribute('marker-end', 'url(#ah)'); svg.append(p); paths.push(p);
    }
    dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 7); dot.setAttribute('fill', '#ffc62b'); dot.setAttribute('stroke', '#17324d'); dot.setAttribute('stroke-width', 3); dot.setAttribute('opacity', 0); svg.append(dot);
  };
  const show = (i, user) => {
    if (user) clearInterval(timer); const from = cur; cur = (i + N.length) % N.length; N.forEach((n, k) => n.classList.toggle('cur', k === cur)); P.innerHTML = `<b>${cur + 1}. ${s.flow[cur][1]}</b>${s.flow[cur][3]}`; cancelAnimationFrame(raf);
    if (cur === from + 1 && paths[from] && !calm()) { const p = paths[from], L = p.getTotalLength(), t0 = performance.now(); const go = t => { const k = Math.min(1, (t - t0) / 520), q = p.getPointAtLength(L * k); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); dot.setAttribute('opacity', k < 1 ? 1 : 0); if (k < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); } else dot?.setAttribute('opacity', 0);
  };
  ro = new ResizeObserver(draw); ro.observe(A); win.addEventListener('animationend', e => e.target === win && draw()); draw(); show(0); if (!calm()) timer = setInterval(() => show(cur + 1), 4200);
  A.addEventListener('click', e => { const n = e.target.closest('.node'); if (n) show(+n.dataset.i, true); }); $('[data-prev]', win).onclick = () => show(cur - 1, true); $('[data-next]', win).onclick = () => show(cur + 1, true); return win;
}
