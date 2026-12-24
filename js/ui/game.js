// Controlador: liga estado, mundo 3D e interface.
import { $, $$, esc, icon } from '../core/util.js';
import { sfx, unlock, configure } from '../core/audio.js';
import { ACHIEVEMENTS, MAX_SCORE, rank, nextRank, RANKS } from '../core/store.js';
import { DEPTS, DEPT, TOPICS, MIN_CLUES } from '../data/departments.js';
import { CH, CHALLENGES, byDept } from '../data/challenges.js';
import { AVATARS } from '../data/avatars.js';
import { openModal, closeModal, modalOpen, hookModal } from './modal.js';
import { openArchitecture } from './architecture.js';
import { Presenter } from './presenter.js';

const ORD = ['', '1º', '2º', '3º', '4º', '5º', '6º', '7º'], narrow = () => innerWidth <= 1000;
const OBJ_ICON = { objA: 'screen', objB: 'book', objC: 'flag' };

export class Game {
  constructor(store) {
    this.st = store; this.dept = null; this.faces = {}; this.nbOpen = !narrow(); store.on(() => this.sync()); hookModal(o => { if (this.w) this.w.covered = o; });
    $('#btnBack').innerHTML = icon('back', 24); $('#btnPres').innerHTML = icon('screen'); $('#btnMenu').innerHTML = icon('gear');
    $('#btnBack').onclick = () => this.toBuilding(); $('#btnMenu').onclick = () => this.menu(); $('#btnPres').onclick = () => this.presenter.toggle(); this.presenter = new Presenter(this);
    addEventListener('keydown', e => this.key(e)); addEventListener('resize', () => { this.w?.resize(); this.layout(); }); configure(store.settings);
  }
  hooks() { return { pick: h => this.pick(h), hover: (h, x, y) => this.hover(h, x, y), frame: w => this.placeTags(w), context: s => this.context(s), quality: q => q === 'leve' && this.toast('Gráficos no modo leve', 'Ajustamos a qualidade para manter a fluidez.', 'gear') }; }
  // ---------- início ----------
  ready(world) {
    this.w = world; world.q.fps = this.st.settings.fps; world.auto = this.st.settings.quality === 'auto'; if (!world.auto) world.setQuality(this.st.settings.quality);
    document.body.className = 'intro'; this.avatarFaces = AVATARS.map(a => world.portrait(a, '#ffd873')); this.buildTags(); this.sync(); this.startForm(); this.layout(); world.snap(); world.start();
  }
  startForm() {
    const s = this.st.real, f = $('#startForm'), old = s.started; $('#load').hidden = true; f.hidden = false;
    f.innerHTML = `<div><label for="pname">Seu nome</label><input id="pname" type="text" maxlength="24" autocomplete="off" placeholder="Como quer ser chamado?" value="${esc(s.name)}"></div>
      <div role="radiogroup" aria-label="Seu consultor"><span class="lab">Seu consultor</span><div class="faces">${this.avatarFaces.map((u, i) => `<label><input type="radio" name="face" id="face${i}" value="${i}" ${i === s.look ? 'checked' : ''}><img src="${u}" alt="Consultor ${i + 1}"></label>`).join('')}</div></div>
      <div class="row"><button class="btn go" type="submit">${old ? 'Continuar' : 'Entrar na empresa'}</button><button class="btn flat" type="button" data-pres>${icon('screen', 20)}Apresentar</button></div>
      ${old ? `<p class="note">${this.st.total} de ${CHALLENGES.length} desafios resolvidos, ${s.score} pontos salvos neste navegador.</p>` : ''}`;
    const go = pres => { unlock(); configure(this.st.settings); s.name = $('#pname').value.trim() || s.name || 'Consultor'; s.look = +(f.querySelector('input[name=face]:checked')?.value || 0); if (!pres) s.started = true; this.st.save(); this.enterGame(pres); };
    f.onsubmit = e => { e.preventDefault(); go(false); }; $('[data-pres]', f).onclick = () => go(true);
  }
  enterGame(pres) { document.body.className = ''; $('#start').hidden = true; $('#hud').hidden = false; this.w.setPlayer(AVATARS[this.st.real.look]); $('#meFace').src = this.avatarFaces[this.st.real.look]; sfx('floor'); if (pres) this.presenter.toggle(true); this.sync(); this.hintBuilding(); this.layout(); }
  hintBuilding() {
    if (this.dept) return; const t = this.st.total, next = DEPTS.find(d => this.st.solvedIn(d.id) < 3); if (this.st.s.company) this.hint('A CMC Corporation foi transformada.', 'Ver resultado', () => this.finale());
    else this.hint(t ? 'Escolha o próximo andar para visitar.' : 'Clique em um andar para conhecer a equipe e seus desafios.', next && (t ? `Ir para ${next.short}` : 'Começar pela TI'), next && (() => this.enter(next.id)));
  }
  hint(text, label, fn) { const h = $('#hint'); h.hidden = false; h.innerHTML = `<span>${text}</span>${label ? `<button class="btn go">${label}</button>` : ''}`; if (label) $('button', h).onclick = () => { sfx('click'); fn(); }; this.layout(); }
  noHint() { $('#hint').hidden = true; }
  // ---------- navegação ----------
  enter(id, then) {
    this.closeDialog(true); this.noHint(); $('#notebook').hidden = true; sfx('floor'); document.body.classList.add('moving'); this.w.setMarkers({}); this.pre = id; this.dept = id; this.setDeptVars(id); this.layout(); this.w.mode === 'building' && this.w.snapGoal?.();
    this.w.enter(id, () => { document.body.classList.remove('moving'); document.body.classList.add('inroom'); this.sync(); this.layout(); this.facesFor(id); if (then) then(); else this.welcome(); });
    document.body.classList.add('inroom'); this.sync();
  }
  toBuilding(cb) { if (!this.dept) return; this.closeDialog(true); this.noHint(); sfx('close'); $('#notebook').hidden = true; this.dept = null; this.w.setMarkers({}); document.body.classList.remove('inroom'); document.body.classList.add('moving'); this.sync(); this.layout(); this.w.leave(() => { document.body.classList.remove('moving'); this.setDeptVars(null); this.hintBuilding(); this.layout(); cb?.(); }); }
  setDeptVars(id) { const d = DEPT[id], r = document.documentElement.style; for (const [k, v] of [['--dept', d?.color], ['--deptd', d?.dark], ['--depts', d?.soft]]) v ? r.setProperty(k, v) : r.removeProperty(k); }
  welcome() {
    const a = this.act, lead = this.w.source('lead').data; if (a && !this.st.ch(a.id).solved) { this.refreshMarkers(); this.openNotebook(); this.hintClue(); } else if (this.st.solvedIn(this.dept) === 3) this.hint(`Missão cumprida em ${DEPT[this.dept].short}. Explore a sala à vontade.`, 'Voltar ao prédio', () => this.toBuilding());
    else this.hint(`${lead.name} precisa de você. Procure o sinal amarelo.`, 'Ir até lá', () => this.pick({ type: 'npc', id: 'lead' })); this.refreshMarkers();
  }
  get act() { return this.dept ? this.st.active(this.dept) : null; }
  facesFor(id) { for (const n of this.w.rooms[id].npcs) this.faces[id + n.id] ||= this.w.portrait(n.data.look, DEPT[id].soft); }
  face(id) { const n = this.w.source(id); return this.faces[this.dept + id] ||= this.w.portrait(n.data.look, DEPT[this.dept].soft); }
  // ---------- cliques no mundo ----------
  pick(h) {
    if (modalOpen()) return; if (h.type === 'floor') { if (!document.body.classList.contains('intro')) this.enter(h.id); return; }
    if (h.type === 'ground') { sfx('step'); this.closeDialog(); return; } sfx('click'); $('#tip').hidden = true; this.closeDialog(true); this.w.setHover(null); this.noHint(); this.w.approach(h.id, () => h.type === 'npc' ? this.talk(h.id) : this.inspect(h.id));
  }
  hover(h, x, y) { const t = $('#tip'); $$('#tags button').forEach(b => b.classList.toggle('hov', h?.type === 'floor' && b.dataset.d === h.id)); if (!h || h.type === 'floor' || modalOpen()) { t.hidden = true; return; } t.hidden = false; t.innerHTML = `${h.name}<span>${h.role || 'Clique para examinar'}</span>`; t.style.left = Math.max(90, Math.min(innerWidth - 90, x)) + 'px'; t.style.top = Math.max(70, y) + 'px'; }
  topicOf(src) { return TOPICS.find(t => t.source === src); }
  sourceName(src) { const s = this.w.source(src); return s.data ? s.data.name : s.name; }
  // ---------- diálogos ----------
  dialog({ face, ic, name, role, say, tag, opts, list }) {
    const d = $('#dialog'); d.hidden = false; d.style.animation = 'none'; d.offsetWidth; d.style.animation = ''; const narrowOpts = innerWidth <= 760;
    d.innerHTML = `<div class="face">${face ? `<img src="${face}" alt="">` : icon(ic, 58)}</div><div class="main"><h2>${name}</h2><div class="role">${role}</div>${narrowOpts ? '</div><div class="main2">' : ''}<p class="say">${say}</p>${tag ? `<div style="margin:-6px 0 14px"><span class="tag">${icon('check', 18)}${tag}</span></div>` : ''}<div class="opts ${list ? 'list' : ''}">${opts.map((o, i) => `<button class="btn ${o.k || 'flat'}" data-i="${i}">${o.icon ? icon(o.icon, 20) : ''}<span>${o.t}</span>${o.small ? `<small class="${o.ok ? 'ok' : ''}">${o.small}</small>` : ''}</button>`).join('')}</div></div>`;
    d.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { sfx('click'); opts[b.dataset.i].f(); } }; this.dlg = opts; this.w.close = true; this.w.talking(true); $('.opts .btn', d).focus({ preventScroll: true }); if (narrow()) $('#notebook').hidden = true; this.layout();
  }
  closeDialog(quiet) { const d = $('#dialog'); if (d.hidden) { this.w?.unfocus(); return; } d.hidden = true; this.dlg = null; this.w.close = false; this.w.unfocus(); this.w.talking(false); if (!quiet) { sfx('close'); this.afterDialog(); } this.layout(); }
  afterDialog() { if (!this.dept) return; const a = this.act; if (a && !this.st.ch(a.id).solved) { if (!narrow()) this.openNotebook(); this.hintClue(); } else this.welcome(); this.refreshMarkers(); }
  talk(id) {
    const n = this.w.source(id).data, a = this.act, c = a && this.st.ch(a.id), t = this.topicOf(id); if (id === 'lead') return this.lead();
    if (a && !c.solved && t) { const isNew = this.st.clue(a.id, t.id); if (isNew) sfx('clue'); this.dialog({ face: this.face(id), name: n.name, role: n.role, say: a.clues[t.id], tag: isNew ? `${t.name}: anotado no caderno` : `${t.name}: já está no caderno`, opts: this.afterClue() }); this.refreshMarkers(); return; }
    this.dialog({ face: this.face(id), name: n.name, role: n.role, say: n.small[Math.random() * n.small.length | 0], opts: [...(a && !c.solved ? [] : [{ t: `Falar com ${this.w.source('lead').data.name.split(' ')[0]}`, k: 'go', f: () => this.pick({ type: 'npc', id: 'lead' }) }]), { t: 'Encerrar conversa', f: () => this.closeDialog() }] });
  }
  inspect(id) {
    const o = this.w.source(id), a = this.act, c = a && this.st.ch(a.id), t = this.topicOf(id), d = DEPT[this.dept];
    if (a && !c.solved && t) { const isNew = this.st.clue(a.id, t.id); if (isNew) sfx('clue'); this.dialog({ ic: OBJ_ICON[id], name: o.name, role: d.name, say: a.clues[t.id], tag: isNew ? `${t.name}: anotado no caderno` : `${t.name}: já está no caderno`, opts: this.afterClue() }); this.refreshMarkers(); return; }
    this.dialog({ ic: OBJ_ICON[id], name: o.name, role: d.name, say: 'Há informações importantes aqui. Elas farão mais sentido quando você souber qual problema está investigando.', opts: [{ t: `Falar com ${this.w.source('lead').data.name.split(' ')[0]}`, k: 'go', f: () => this.pick({ type: 'npc', id: 'lead' }) }, { t: 'Fechar', f: () => this.closeDialog() }] });
  }
  afterClue() {
    const a = this.act, c = this.st.ch(a.id), left = TOPICS.filter(t => !c.clues.includes(t.id)), o = []; if (left.length) o.push({ t: `Próxima pista: ${left[0].name.toLowerCase()}`, k: c.clues.length >= MIN_CLUES ? 'flat' : 'go', icon: 'lens', f: () => this.goSource(left[0].source) });
    if (this.st.canDecide(a.id)) o.push({ t: 'Propor solução', k: 'go', f: () => this.decide(a.id) }); o.push({ t: 'Continuar explorando', f: () => this.closeDialog() }); return o;
  }
  goSource(src) { this.pick({ type: src.startsWith('obj') ? 'obj' : 'npc', id: src }); }
  lead(pickList) {
    const n = this.w.source('lead').data, a = this.act, d = this.dept, base = { face: this.face('lead'), name: n.name, role: n.role }, L = byDept(d);
    if (!a || pickList || this.st.ch(a.id).solved) {
      const all = this.st.solvedIn(d) === 3, just = a && this.st.ch(a.id).solved && !pickList;
      this.dialog({ ...base, say: all ? `${n.small[0]} Agradeço tudo o que você fez pela nossa equipe. Quer rever algum caso?` : just ? 'Aquela recomendação fez diferença. Temos outro assunto na mesa, se você topar.' : `Que bom que você chegou! ${n.small[0]} Por onde quer começar?`, list: 1, opts: [...L.map(x => { const s = this.st.ch(x.id).solved; return { t: x.title, small: s ? 'Resolvido' : 'Em aberto', ok: s, k: !s && x === L.find(q => !this.st.ch(q.id).solved) ? 'go' : 'flat', f: () => s ? this.review(x.id) : this.begin(x.id) }; }), { t: 'Encerrar conversa', f: () => this.closeDialog() }] }); return;
    }
    const c = this.st.ch(a.id), k = c.clues.length;
    this.dialog({ ...base, say: `“${a.context}”`, opts: [{ t: 'Investigar problema', icon: 'lens', k: k < MIN_CLUES ? 'go' : 'flat', f: () => { this.closeDialog(); this.openNotebook(true); } }, { t: 'Conhecer o processo atual', icon: 'chat', f: () => this.process() }, { t: 'Propor solução', icon: 'flag', k: k >= MIN_CLUES ? 'go' : 'flat', f: () => this.tryDecide() }, { t: 'Trocar de desafio', f: () => this.lead(true) }, { t: 'Encerrar conversa', f: () => this.closeDialog() }] });
  }
  begin(id) { this.st.setActive(this.dept, id); this.sync(); this.lead(); this.refreshMarkers(); if (!narrow()) this.openNotebook(); }
  process() { const a = this.act, n = this.w.source('lead').data, isNew = this.st.clue(a.id, 'processo'); if (isNew) sfx('clue'); this.dialog({ face: this.face('lead'), name: n.name, role: n.role, say: `“${a.clues.processo}”`, tag: isNew ? 'Processo atual: anotado no caderno' : 'Processo atual: já está no caderno', opts: this.afterClue() }); this.refreshMarkers(); }
  tryDecide() {
    const a = this.act, c = this.st.ch(a.id); if (this.st.canDecide(a.id)) return this.decide(a.id); const n = this.w.source('lead').data, m = MIN_CLUES - c.clues.length;
    sfx('no'); this.dialog({ face: this.face('lead'), name: n.name, role: n.role, say: `Calma, consultor. Ainda ${m === 1 ? 'falta uma pista' : `faltam ${m} pistas`} para você entender o nosso cenário. Converse com a equipe e examine os pontos marcados com a lupa azul.`, opts: this.afterClue().filter(o => o.t !== 'Propor solução') });
  }
  // ---------- caderno ----------
  openNotebook(force) { if (narrow() && !force) return; this.nbOpen = true; this.renderNotebook(); this.layout(); }
  renderNotebook() {
    const el = $('#notebook'), a = this.act; if (!a || !this.dept || this.st.ch(a.id).solved || !this.nbOpen) { el.hidden = true; return; } const c = this.st.ch(a.id), k = c.clues.length, step = k >= MIN_CLUES ? 2 : 1; el.hidden = false;
    el.innerHTML = `<button class="x" aria-label="Fechar caderno">${icon('close', 20)}</button><h2>${a.title}</h2><ol class="steps">${['Conversar', 'Investigar', 'Decidir', 'Aprender'].map((s, i) => `<li class="${i <= step ? 'on' : ''}">${s}</li>`).join('')}</ol>
      ${TOPICS.map(t => { const g = c.clues.includes(t.id); return `<button class="clue ${g ? 'got' : ''}" data-s="${t.source}">${icon(g ? 'check' : 'lens', 20)}<b>${t.name}</b><span>${g ? a.clues[t.id] : `Procure: ${this.sourceName(t.source)}`}</span></button>`; }).join('')}
      <button class="btn go" data-go ${this.st.canDecide(a.id) ? '' : 'disabled'}>${this.st.canDecide(a.id) ? 'Propor solução' : `Reúna mais ${MIN_CLUES - k} ${MIN_CLUES - k === 1 ? 'pista' : 'pistas'}`}</button>`;
    el.onclick = e => { if (e.target.closest('.x')) { this.nbOpen = false; el.hidden = true; sfx('close'); this.hintClue(); this.layout(); return; } if (e.target.closest('[data-go]')) { sfx('click'); this.decide(a.id); return; } const b = e.target.closest('[data-s]'); if (b) { if (narrow()) { this.nbOpen = false; el.hidden = true; } this.goSource(b.dataset.s); } };
  }
  hintClue() { const a = this.act; if (!a || !$('#dialog').hidden) return; const k = this.st.ch(a.id).clues.length; if (!$('#notebook').hidden && !narrow()) { this.hint(k ? `${k} de 6 pistas. Siga as lupas azuis.` : 'As lupas azuis mostram onde há pistas.'); return; } this.hint(`${k} de 6 pistas. Siga as lupas azuis.`, 'Abrir caderno', () => { this.noHint(); this.openNotebook(true); }); }
  refreshMarkers() {
    if (!this.dept) return; const a = this.act, m = {}; if (a && !this.st.ch(a.id).solved) { const c = this.st.ch(a.id); for (const t of TOPICS) if (t.source !== 'lead' && !c.clues.includes(t.id)) m[t.source] = 'clue'; m.lead = 'quest'; } else m.lead = this.st.solvedIn(this.dept) === 3 ? 'done' : 'quest'; this.w.setMarkers(m);
  }
  // ---------- decisão ----------
  decide(id) {
    const c = CH[id], s = this.st.ch(id), d = DEPT[c.dept]; if (s.solved) return this.learn(id); this.closeDialog(true); this.noHint(); let sel = -1; const n = this.w.source?.('lead')?.data;
    const clue = TOPICS.filter(t => s.clues.includes(t.id) || this.st.presenter), P = c.options.map((o, i) => { const b = s.wrong.includes(i); return `<button class="prop ${b ? 'bad' : ''}" data-o="${i}" ${b ? 'disabled' : ''} aria-pressed="false"><strong>${o.t}</strong><span>${o.d}</span>${b ? `<span class="why"><b>Não é a mais adequada</b>${o.why}</span>` : ''}</button>`; }).join('');
    const win = openModal({
      dept: d, title: 'Qual proposta você recomenda?', sub: `${c.title}, ${d.name}`, close: () => this.afterDialog(), body: `<div class="brief"><div><h3>Problema</h3><p>${c.problem}</p></div><div><h3>Objetivo</h3><p>${c.goal}</p></div>${clue.length ? `<details><summary>Rever as ${clue.length} pistas do caderno</summary><dl>${clue.map(t => `<div><dt>${t.name}</dt><dd>${c.clues[t.id]}</dd></div>`).join('')}</dl></details>` : ''}</div>
      ${s.wrong.length ? `<p class="retry"><strong>Ainda não.</strong> Veja o motivo na proposta marcada e tente de novo. Acertando agora, você ganha ${s.wrong.length === 1 ? 50 : 25} pontos.</p>` : `<p>Compare as abordagens com o que você descobriu. Só uma atende melhor a este contexto.</p>`}<div class="props">${P}</div>`,
      foot: `<button class="btn flat" data-x>Voltar à investigação</button><button class="btn go" data-ok disabled>Recomendar esta proposta</button>`,
    });
    win.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b && !b.disabled) { sfx('click'); sel = +b.dataset.o; $$('.prop', win).forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); $('[data-ok]', win).disabled = false; } if (e.target.closest('[data-ok]') && sel >= 0) this.answer(id, sel); });
  }
  answer(id, i) {
    const r = this.st.answer(id, i); if (!r.ok) { sfx('no'); this.w.react('fail'); this.decide(id); $('#modal .retry')?.scrollIntoView({ block: 'start' }); return; }
    sfx('ok'); this.bump(); this.pending = r; closeModal(true); this.sync(); this.refreshMarkers(); this.w.react(r.deptDone ? 'party' : 'ok'); setTimeout(() => this.learn(id, r), r.repeat ? 0 : 1500);
  }
  reveal(id) { const i = CH[id].options.findIndex(o => o.ok); if (this.st.ch(id).solved) return this.learn(id); closeModal(true); this.answer(id, i); }
  learn(id, r) {
    const c = CH[id], s = this.st.ch(id), d = DEPT[c.dept], ok = c.options.find(o => o.ok), won = (r?.ach || []).filter(a => !a.id.startsWith('d-') && a.id !== 'empresa'); if (won.length) sfx('badge'); this.closeDialog(true); this.noHint();
    openModal({
      dept: d, title: 'Boa recomendação', sub: `${c.title}, ${d.name}`, close: () => this.afterLearn(id), body: `<div class="res">${this.st.presenter ? '' : `<div class="pts">+${s.pts}</div>`}<p>${c.result}</p></div>
      ${won.length ? `<div class="won">${won.map(a => `<div><span class="med" style="--c:${a.color}">${icon(a.icon, 21)}</span><span>${a.name}<small>${a.text}</small></span></div>`).join('')}</div>` : ''}
      <div class="two"><section><h3>Por que esta abordagem</h3><p>${c.reason}</p></section><section><h3>Solução recomendada</h3><p><strong>${ok.t}.</strong> ${ok.d}</p></section></div>
      <section><h3>As três propostas comparadas</h3><div class="why3">${c.options.map(o => `<div class="${o.ok ? 'y' : ''}">${icon(o.ok ? 'check' : 'close')}<p><strong>${o.t}.</strong> ${o.why}</p></div>`).join('')}</div></section>
      <div class="two"><section><h3>Benefícios esperados</h3><ul>${c.sol.benefits.map(x => `<li>${x}</li>`).join('')}</ul></section><section><h3>Cuidados de implementação</h3><ul>${c.sol.care.map(x => `<li>${x}</li>`).join('')}</ul></section></div>
      <section><h3>Tecnologia Microsoft que viabiliza</h3><p style="margin-bottom:10px"><strong>${c.sol.name}.</strong> Complexidade ${c.sol.level.toLowerCase()}.</p><ul class="chips">${c.sol.products.map(p => `<li>${p}</li>`).join('')}</ul></section>
      <div class="lesson"><h3>Aprendizado principal</h3><p>${c.lesson}</p></div>`,
      foot: `<button class="btn flat" data-cont>Continuar</button><button class="btn go" data-arch>${icon('nodes', 20)}Visualizar solução Microsoft</button>`,
    }); $('#modal [data-cont]').onclick = () => { sfx('click'); closeModal(); }; $('#modal [data-arch]').onclick = () => { sfx('open'); this.arch(id, () => this.learn(id)); };
  }
  arch(id, back) { openArchitecture(CH[id], { close: () => (back || (() => this.dept && this.afterDialog()))(), foot: back ? '<button class="btn go" data-x>Voltar ao resultado</button>' : '<button class="btn go" data-x>Fechar</button>' }); const a = this.st.seeArch(id); if (a) this.medals([a]); }
  review(id) { this.st.setActive(this.dept, id); this.learn(id); }
  afterLearn(id) { const r = this.pending; this.pending = null; if (r?.deptDone) this.deptDone(CH[id].dept, r); else { this.afterDialog(); if (!r && this.dept && !this.st.presenter) return; } }
  deptDone(id, r) {
    const d = DEPT[id], L = byDept(id); sfx('party'); this.w.react('party');
    openModal({ dept: d, size: 'md', title: `Missão concluída: ${d.name}`, sub: this.st.presenter ? 'Os três desafios foram concluídos' : 'Três desafios resolvidos e 150 pontos de bônus', close: () => r.companyDone ? this.toBuilding(() => this.finale()) : this.toBuilding(), body: `<div class="center" style="display:grid;gap:10px"><div class="medal" style="--c:${d.color}">${d.floor}º</div><h3 style="font-size:28px;margin:8px 0 0">${d.badge}</h3><p>${d.badgeText}</p></div><section><h3>O que você aprendeu aqui</h3><ul class="learn">${L.map(c => `<li><b>${c.title}</b>${c.lesson}</li>`).join('')}</ul></section>`, foot: `<button class="btn go" data-x>${r.companyDone ? 'Ver a empresa transformada' : 'Voltar ao prédio'}</button>` });
  }
  finale() {
    sfx('party'); this.w.finale(); const s = this.st.s, R = rank(s.score), first = CHALLENGES.filter(c => s.ch[c.id]?.solved && !s.ch[c.id].wrong.length).length; this.noHint();
    setTimeout(() => openModal({ size: 'md', title: 'CMC Corporation transformada', sub: `Parabéns, ${esc(s.name || 'consultor')}! Os sete andares agora operam com IA na medida certa.`, close: () => this.hintBuilding(), body: `${this.st.presenter ? '' : `<div class="center" style="display:grid;gap:8px"><div class="medal" style="--c:#ffc62b;color:#17324d">${icon('star', 64)}</div><h3 style="font-size:32px;margin:8px 0 0">${R[1]}</h3><p>${R[2]}</p></div><div class="stats"><div><b>${s.score}</b><span>pontos de ${MAX_SCORE}</span></div><div><b>${this.st.total}</b><span>desafios resolvidos</span></div><div><b>${first}</b><span>acertos de primeira</span></div><div><b>${s.ach.length}</b><span>conquistas de ${ACHIEVEMENTS.length}</span></div></div>`}
      <section><h3>Sete princípios para levar ao trabalho</h3><ul class="learn">${[['Comece pelo problema', 'Processo, dados e restrições vêm antes da ferramenta.'], ['Escolha a menor complexidade que resolve', 'Agente pronto, depois configurado, depois low-code e, por fim, código.'], ['Regra para o que é certo, IA para o que varia', 'Fluxos previsíveis não precisam de raciocínio.'], ['Fonte confiável antes de resposta bonita', 'Sem base organizada, a IA só erra com mais elegância.'], ['Pessoa no comando do que tem risco', 'Dinheiro, acesso, carreira e cliente pedem aprovação humana.'], ['Identidade define o alcance', 'Pergunte sempre com as permissões de quem o agente roda.'], ['Governe desde o primeiro agente', 'Dono, inventário, política e monitoramento.']].map(x => `<li><b>${x[0]}</b>${x[1]}</li>`).join('')}</ul></section>
      <p class="note">A evolução visual da empresa é simbólica. O jogo não apresenta resultados medidos nem se conecta a serviços reais da Microsoft.</p>`, foot: `<button class="btn flat" data-ach>Ver conquistas</button><button class="btn go" data-x>Passear pela empresa</button>` }) && ($('#modal [data-ach]').onclick = () => { closeModal(true); this.menu('ach'); }), 2800);
  }
  medals(L) { L.forEach((a, i) => setTimeout(() => { sfx('badge'); this.toast(a.name, a.text, a.icon, a.color); }, 500 + i * 900)); }
  toast(t, s, ic = 'star', c) { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = `<span class="med" style="--c:${c || '#1b6fe0'}">${icon(ic)}</span><div><strong>${t}</strong>${s}</div>`; $('#toasts').append(e); setTimeout(() => e.remove(), 4600); }
  bump() { const s = $('#score'); s.classList.remove('bump'); s.offsetWidth; s.classList.add('bump'); }
  // ---------- menu ----------
  menu(tab = 'ach') {
    sfx('open'); const s = this.st.real, o = this.st.settings, R = rank(s.score), N = nextRank(s.score);
    const ach = `<section><h3 style="font-size:26px;margin-bottom:2px">${R[1]}</h3><p style="margin-bottom:12px">${R[2]}</p><div class="meter"><i style="width:${s.score / MAX_SCORE * 100}%"></i></div><p class="note" style="margin-top:7px">${s.score} de ${MAX_SCORE} pontos${N ? `. Próximo título: ${N[1]}, com ${N[0]} pontos` : ''}.</p></section><section><h3>Conquistas</h3><div class="badges">${ACHIEVEMENTS.map(a => { const y = s.ach.includes(a.id); return `<div class="bdg ${y ? '' : 'off'}"><span class="med" style="--c:${a.color}">${a.floor ? a.floor + 'º' : icon(a.icon, 26)}</span><div><b>${a.name}</b><span>${y ? a.text : a.floor ? `Conclua ${DEPTS[a.floor - 1].name}.` : a.text}</span></div></div>`; }).join('')}</div></section>`;
    const set = `<div class="set"><label for="oSound">Efeitos sonoros</label><input class="sw" type="checkbox" id="oSound" ${o.sound ? 'checked' : ''}><label for="oMusic">Música ambiente</label><input class="sw" type="checkbox" id="oMusic" ${o.music ? 'checked' : ''}><label for="oVol">Volume</label><input type="range" id="oVol" min="0" max="1" step="0.05" value="${o.volume}"><label for="oQual">Qualidade gráfica<small>Automática ajusta conforme o aparelho</small></label><select id="oQual">${[['auto', 'Automática'], ['alta', 'Alta'], ['media', 'Média'], ['leve', 'Leve']].map(q => `<option value="${q[0]}" ${o.quality === q[0] ? 'selected' : ''}>${q[1]}</option>`).join('')}</select><label for="oFps">Limite de quadros<small>30 economiza bateria</small></label><select id="oFps">${[60, 30].map(q => `<option ${o.fps === q ? 'selected' : ''} value="${q}">${q} por segundo</option>`).join('')}</select></div><div class="row"><button class="btn flat" data-full>${icon('full', 20)}Tela cheia</button><button class="btn flat" data-reset>Recomeçar o jogo</button></div><p class="note">O progresso fica salvo somente neste navegador.</p>`;
    const help = `<section><h3>Como jogar</h3><ul><li>Entre em um andar e procure quem tem o sinal amarelo: é a pessoa responsável pelos desafios.</li><li>Siga as lupas azuis para reunir pistas com pessoas e objetos. Com quatro pistas, você já pode propor uma solução.</li><li>Compare as três propostas. A tecnologia Microsoft só aparece depois da sua decisão.</li><li>Conclua os três desafios de cada andar para transformar o departamento.</li></ul></section><section><h3>Pontuação</h3><ul><li>Primeira tentativa: 100 pontos. Segunda: 50. Terceira: 25.</li><li>Departamento concluído: 150 pontos. Empresa concluída: 500 pontos.</li></ul></section><section><h3>Controles</h3><ul><li>Clique ou toque para conversar, examinar e caminhar.</li><li>Roda do mouse ou pinça para aproximar. Com zoom, arraste para mover a vista.</li><li>Teclas 1 a 7 vão para um andar, B volta ao prédio, C abre o caderno, P liga o modo apresentador e F usa a tela cheia.</li></ul></section>`;
    openModal({ size: 'md', title: s.name ? esc(s.name) : 'Seu progresso', body: `<div class="tabs" role="tablist">${[['ach', 'Progresso'], ['set', 'Configurações'], ['help', 'Como jogar']].map(t => `<button class="btn flat" role="tab" data-tab="${t[0]}" aria-selected="${t[0] === tab}">${t[1]}</button>`).join('')}</div>${{ ach, set, help }[tab]}` });
    const m = $('#modal .win'); m.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) this.menu(t.dataset.tab); if (e.target.closest('[data-full]')) this.fullscreen(); const r = e.target.closest('[data-reset]'); if (r) { if (!r.dataset.sure) { r.dataset.sure = 1; r.textContent = 'Confirmar: apagar progresso'; } else { this.st.reset(); closeModal(true); if (this.st.presenter) this.presenter.toggle(false); this.toBuilding(); this.sync(); this.hintBuilding(); this.toast('Jogo reiniciado', 'A empresa voltou ao ponto de partida.', 'loop'); } } });
    m.addEventListener('change', e => { const x = e.target, k = { oSound: 'sound', oMusic: 'music', oVol: 'volume', oQual: 'quality', oFps: 'fps' }[x.id]; if (!k) return; o[k] = x.type === 'checkbox' ? x.checked : k === 'quality' ? x.value : +x.value; this.st.save(); configure(o); if (k === 'fps') this.w.q.fps = o.fps; if (k === 'quality') { this.w.auto = o.quality === 'auto'; this.w.setQuality(o.quality === 'auto' ? 'alta' : o.quality); } sfx('click'); });
  }
  async fullscreen() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { this.toast('Tela cheia indisponível aqui', 'Use a tecla F11 ou o botão de expandir da página.', 'full'); } }
  key(e) {
    if (modalOpen() || $('#hud').hidden || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
    if (this.dlg) { if (k === 'escape') this.closeDialog(); else if (/^[1-9]$/.test(k) && this.dlg[k - 1]) { sfx('click'); this.dlg[k - 1].f(); } return; }
    if (/^[1-7]$/.test(k) && !this.w.dirE) this.enter(DEPTS[k - 1].id); else if (k === 'b' || k === 'escape') this.toBuilding(); else if (k === 'c') { if (this.act) { if ($('#notebook').hidden) this.openNotebook(true); else { this.nbOpen = false; $('#notebook').hidden = true; this.hintClue(); this.layout(); } } } else if (k === 'p') this.presenter.toggle(); else if (k === 'f') this.fullscreen(); else if (this.st.presenter) this.presenter.key(k);
  }
  // ---------- sincronização visual ----------
  sync() {
    const s = this.st.s, d = this.dept && DEPT[this.dept]; $('#where').innerHTML = d ? innerWidth <= 760 ? `<strong>${d.short}</strong><span>${this.st.solvedIn(d.id)} de 3</span>` : `<strong>${d.name}</strong><span>${d.floor}º andar, ${this.st.solvedIn(d.id)} de 3 resolvidos</span>` : `<strong>CMC Corporation</strong><span>${this.st.total} de ${CHALLENGES.length} desafios</span>`;
    $('#btnBack').hidden = !d; $('#blocks').innerHTML = DEPTS.map(x => { const k = this.st.solvedIn(x.id); return `<i class="${x.id === this.dept ? 'cur' : ''}" style="--c:${x.color}" title="${x.name}: ${k} de 3">${[0, 1, 2].map(i => `<b class="${i < k ? 'on' : ''}"></b>`).join('')}</i>`; }).join('');
    const r = rank(this.st.real.score); $('#me strong').textContent = this.st.real.name || 'Consultor'; $('#me span').textContent = this.st.presenter ? 'Apresentando' : r[1]; $('#score').innerHTML = `${icon('star', 20)}${this.st.real.score}`; $('#btnPres').classList.toggle('go', this.st.presenter);
    for (const x of DEPTS) { const b = $(`#tags [data-d=${x.id}]`); if (!b) break; const k = this.st.solvedIn(x.id); b.classList.toggle('full', k === 3); $$('u', b).forEach((u, i) => u.classList.toggle('on', i < k)); b.setAttribute('aria-label', `${ORD[x.floor]} andar, ${x.name}, ${k} de 3 desafios resolvidos`); }
    if (this.w?.rooms.ti) this.w.setProgress(this.st.progress()); if (this.dept && !this.w.dirE) { this.renderNotebook(); this.refreshMarkers(); } this.presenter?.render();
  }
  buildTags() { $('#tags').innerHTML = [...DEPTS].reverse().map(d => `<button data-d="${d.id}" style="--c:${d.color}"><em>${d.floor}</em><span data-full="${d.name}" data-short="${d.short}"></span><span class="dots"><u></u><u></u><u></u></span></button>`).join(''); $('#tags').onclick = e => { const b = e.target.closest('[data-d]'); if (b) this.enter(b.dataset.d); }; $('#tags').onpointerover = e => { const b = e.target.closest('[data-d]'); if (b && this.w.mode === 'building') this.w.hover = { type: 'floor', id: b.dataset.d }; }; $('#tags').onpointerout = () => { if (this.w.mode === 'building') this.w.hover = null; }; }
  layout() {
    if (!this.w) return; const small = innerWidth <= 760, intro = document.body.classList.contains('intro'), i = { l: 14, t: 14, r: 14, b: 14 }, pr = $('#presenter'), box = s => { const e = $(s); return e.hidden ? null : e.getBoundingClientRect(); };
    $$('#tags [data-full]').forEach(e => e.textContent = innerWidth < 900 ? e.dataset.short : e.dataset.full);
    if (intro) { if (small && innerHeight > 480) { i.t = $('.slogan').getBoundingClientRect().bottom + 8 || 150; i.b = ($('#startForm').offsetHeight || 260) + 24; } else i.l = innerHeight <= 480 ? innerWidth * .62 : Math.min(520, innerWidth * .44) + 10; }
    else {
      i.t = (box('#hud')?.bottom || 60) + (this.dept ? 6 : 12); const d = box('#dialog'), h = box('#hint'), n = box('#notebook'); if (d) i.b = innerHeight - d.top + 6; else if (n && narrow()) i.b = innerHeight - n.top + 6; else if (h) i.b = h.height + 26;
      if (n && !narrow()) i.r = innerWidth - n.left + 8; if (!pr.hidden) { if (small) i.b = innerHeight - pr.getBoundingClientRect().top + 6; else i.l = pr.getBoundingClientRect().right + 8; }
      if (!this.dept) i.l += Math.max(...$$('#tags button').map(b => b.offsetWidth), 80) + (small ? 8 : 16);
      const L = !pr.hidden && !small ? pr.getBoundingClientRect().right : 0, R = n && !narrow() ? n.left : innerWidth, st = document.documentElement.style; st.setProperty('--dx', (L + R) / 2 + 'px'); st.setProperty('--dw', R - L - 32 + 'px');
    } this.w.setInset(i);
  }
  placeTags(w) { if (this.dept || document.body.classList.contains('intro')) return; const B = this.tagEls ||= $$('#tags button').reverse(), off = innerWidth <= 760 ? 7 : 16, h = B[0].offsetHeight + (innerHeight < 480 ? 3 : 5), y0 = w.tagPoint(0).y, y6 = w.tagPoint(6).y, tight = (y0 - y6) / 6 < h, mid = Math.max((y0 + y6) / 2, 64 + h * 3.5); $('#tags').classList.toggle('tight', tight); for (let f = 0; f < 7; f++) { const p = w.tagPoint(f), b = B[f]; b.style.transform = `translate(${Math.round(tight && innerWidth <= 760 ? 8 : p.x - off - b.offsetWidth)}px,${Math.round((tight ? mid + (3 - f) * h : p.y) - b.offsetHeight / 2)}px)`; } }
  context(s) { if (s === 'lost') { this.toast('Recuperando os gráficos', 'O navegador interrompeu o 3D por um instante.', 'loop'); this.ctx = setTimeout(() => openModal({ size: 'sm', title: 'O 3D foi interrompido', locked: true, body: '<p>O navegador não devolveu os recursos gráficos. Seu progresso está salvo. Você pode recarregar ou seguir na versão simplificada.</p>', foot: '<button class="btn flat" onclick="try{sessionStorage.cmcSoft=1}catch{}location.reload()">Versão simplificada</button><button class="btn go" onclick="location.reload()">Recarregar</button>' }), 6000); } else { clearTimeout(this.ctx); closeModal(true); this.toast('Gráficos recuperados', 'Pode continuar de onde parou.', 'check', '#1a8a4c'); } }
}
export { RANKS };
