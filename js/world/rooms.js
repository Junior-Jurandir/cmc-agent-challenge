// As sete salas: arquitetura, mobiliário, pontos de navegação, objetos e elenco.
import { F, WOOD, WOOD2, WHITE, DARK, METAL } from './kit.js';
const P = Math.PI, H = P / 2;
export const W = 18, D = 14, WALL = 3.55;
const S1 = '#f7d3b4', S2 = '#e9b78f', S3 = '#cb8d61', S4 = '#9d6440', S5 = '#70452d';
const BK = '#2a2220', BR = '#5d3b27', BL = '#dfb158', RD = '#b4512d', GR = '#b0b4ba', NV = '#31406a';

export const ROOMS = {
/* ------------------------------------------------------------------ TI */
ti: {
  floor: ['tile', '#dfeef0', '#c3e2e6', '#b3d7dc'], wall: '#eaf6f7', band: '#1aa6b7', backdrop: '#8fd6de',
  build(b, c) {
    for (let i = 0; i < 4; i++) F.rack(b, -8.35, -5.9 + i * 1.12, H, i % 2 ? '#3df2c0' : '#5fd0ff');
    F.glass(b, -6.55, -6.9, -6.55, -2.4, { band: '#1aa6b7' }); b.box(2.4, .02, 5.2, -7.75, .012, -4.3, '#a9c9d0');
    b.box(.34, .1, 4.3, -8.55, 2.36, -4.2, '#ffbe3d', { c: .03 }); b.box(.2, .1, 4.3, -8.15, 2.36, -4.2, '#1aa6b7', { c: .03 });
    c.spot('rack1', -7.25, -4.9, -H); c.spot('rack2', -7.25, -3.1, -H);
    c.screen('infra', -2.9, 1.15, -6.86, 0, 3.7, 1.85); c.screen('kpi', 1.7, 1.15, -6.86, 0, 3.2, 1.85);
    c.spot('wall1', -2.9, -5.6, P); c.spot('wall2', 1.7, -5.6, P);
    const A = '#1aa6b7';
    c.seat('d1', F.desk(b, -4.3, -2.9, P, { monitors: 2, scr: '#7ff0d8', scr2: '#7fc8ff', accent: A, cup: 1 })); c.seat('d2', F.desk(b, -2.1, -2.9, P, { monitors: 2, scr: '#7fc8ff', scr2: '#ffd98a', accent: A, plant: 1 })); c.seat('d3', F.desk(b, .1, -2.9, P, { monitors: 2, scr: '#7ff0d8', accent: A, papers: 1 }));
    c.seat('s1', F.desk(b, 3.9, 1.5, 0, { accent: '#ffbe3d', phone: 1, chair: '#1aa6b7' })); c.seat('s2', F.desk(b, 6.4, 1.5, 0, { accent: '#ffbe3d', phone: 1, chair: '#1aa6b7' }));
    F.rug(b, 5.15, 3, 5.2, 1.7, '#ffbe3d', '#ffe0a0'); c.spot('ask1', 3.9, 2.7, P); c.spot('ask2', 6.4, 2.7, P);
    F.table(b, 6.6, -4, 0, 2.6, 1.1, { top: '#ffffff', leg: DARK }); F.laptop(b, 5.9, .74, -4, .3); F.laptop(b, 6.8, .74, -3.9, -.2, '#ffd98a'); b.box(.4, .26, .3, 7.5, .74, -4.05, '#8b98a5'); b.box(.2, .03, .05, 6.35, .76, -3.7, '#ef5a4c');
    c.spot('bench', 6.4, -2.95, P); F.shelf(b, 5.5, -6.7, 0, { w: 1.8, color: '#5b6876', books: ['#1aa6b7', '#ffbe3d', '#ffffff', '#8fd6de', '#ef5a4c'] }); F.shelf(b, 7.5, -6.7, 0, { w: 1.8, color: '#5b6876', books: ['#ffffff', '#8b98a5', '#1aa6b7', '#ffbe3d'] });
    c.spot('kb', 6.5, -5.6, P); F.whiteboard(b, -8.45, 1.1, H, { notes: ['#ffd84a', '#8fe3ea', '#ffffff', '#ffb4a8'] }); c.spot('rules', -7.3, 1.1, -H);
    F.coffee(b, -8.5, 4.3, H, '#1aa6b7'); c.spot('coffee', -7.4, 4.3, -H);
    F.round(b, -4.6, 3.3, .62, { h: 1.02, top: '#ffffff' }); F.laptop(b, -4.6, 1.01, 3.3, 2.4); c.spot('talk1', -5.6, 3.3, H); c.spot('talk2', -3.65, 3.5, -H); c.spot('talk3', -4.5, 4.35, P);
    F.beanbag(b, -1.4, 5.3, '#ffbe3d'); F.beanbag(b, -.2, 5.7, '#1aa6b7'); F.plant(b, 8.2, -1.1, 1.15); F.plant(b, -6.1, -1.2, .95, '#ffbe3d'); F.plant(b, -8.3, 6.2, 1.1);
    b.box(.9, .06, .5, 1.6, .5, -.2, '#8b98a5'); b.box(.9, .06, .5, 1.6, .2, -.2, '#8b98a5'); for (const x of [1.2, 2]) for (const z of [-.4, 0]) b.box(.05, .55, .05, x, .04, z, DARK); b.box(.4, .2, .3, 1.5, .56, -.2, '#d9a464'); b.at(1.6, 0, -.2, 0, () => b.block(.9, .5));
    c.spot('lead', 1, 3.1, P / 4); c.spot('lead2', 1.3, .95, P); c.spot('player', 7.6, 5.6, -2.4);
    c.obj('objA', 'Painel de infraestrutura', -2.9, 2.05, -6.7, 3.8, 1.95, .3, 'wall1'); c.obj('objB', 'Estante da base técnica', 6.5, 1.05, -6.6, 3.9, 2.1, .6, 'kb'); c.obj('objC', 'Quadro de regras da equipe', -8.4, 1.4, 1.1, .4, 1.3, 2, 'rules');
  },
  cast: [
    { id: 'lead', name: 'Rafael Nakamura', role: 'Coordenador de suporte', look: { skin: S1, hair: BK, style: 'side', top: '#ffffff', jacket: '#157f8c', bottom: '#2f3d4c', glasses: '#22303c', accent: '#ffbe3d' }, routine: [['Thinking', 'lead', [6, 10]], ['Interacting', 'lead2', [3, 5], 'tablet'], ['Idle', 'lead', [5, 8], null]], small: ['O prédio inteiro depende daqui, então respira fundo e vem comigo.'] },
    { id: 'npc2', name: 'Bruna Teles', role: 'Analista de suporte', look: { skin: S4, hair: BK, style: 'afro', top: '#ffbe3d', bottom: '#35506b', headset: '#1aa6b7', earring: '#ffd84a' }, seat: 's1', routine: [['Working', 's1', [10, 16]], ['Talking', 'talk1', [6, 9]], ['Working', 's1', [8, 14]], ['Interacting', 'coffee', [3, 4], 'cup']], small: ['O telefone tocou enquanto a gente conversava. De novo.', 'Hoje já ensinei a mesma configuração várias vezes.'] },
    { id: 'npc3', name: 'Diego Prado', role: 'Gerente de TI', look: { skin: S2, hair: GR, style: 'short', top: '#e7f3f5', jacket: '#3b4a5e', bottom: '#3b4a5e', tie: '#1aa6b7', mustache: 1, height: 1.04 }, routine: [['Interacting', 'wall1', [6, 9]], ['Talking', 'talk2', [7, 10]], ['Thinking', 'wall2', [5, 8]]], small: ['Se der tudo certo, ninguém percebe que a TI existe.'] },
    { id: 'e4', name: 'Kelly Andrade', role: 'Engenheira de infraestrutura', look: { skin: S3, hair: RD, style: 'pony', top: '#1f3b4d', bottom: '#56687a', short: 1, badge: 1, accent: '#1aa6b7' }, seat: 'd1', routine: [['Working', 'd1', [9, 14]], ['Interacting', 'rack1', [5, 8], 'tablet'], ['Interacting', 'rack2', [4, 6]], ['Working', 'd1', [8, 12], null]], small: ['Se a luz do servidor pisca verde, meu dia fica verde também.'] },
    { id: 'e5', name: 'Otávio Reis', role: 'Desenvolvedor', look: { skin: S5, hair: BK, style: 'buzz', top: '#8fd6de', bottom: '#2f3d4c', beard: 1, short: 1, height: 1.03 }, seat: 'd3', routine: [['Working', 'd3', [12, 18]], ['Talking', 'talk3', [6, 9]], ['Interacting', 'bench', [5, 7]], ['Thinking', 'wall2', [4, 6]]], small: ['Funciona na minha máquina. Agora falta convencer as outras.'] },
    { id: 'e6', name: 'Lívia Moura', role: 'Analista de sistemas', look: { skin: S1, hair: BL, style: 'bob', top: '#ef7d6d', bottom: '#35506b', glasses: '#8a3a2f' }, seat: 'd2', routine: [['Working', 'd2', [10, 15]], ['Interacting', 'kb', [4, 6], 'paper'], ['Working', 'd2', [7, 11], null], ['Interacting', 'coffee', [3, 4], 'cup']], small: ['Documentar é um presente para a Lívia do futuro.'] },
    { id: 'e7', name: 'Samuel Costa', role: 'Funcionário com um chamado', look: { skin: S2, hair: BR, style: 'curly', top: '#b7d96a', bottom: '#6a5a4a', scarf: '#f39a1f' }, routine: [['Talking', 'ask1', [8, 12]], ['Idle', 'ask2', [6, 9]], ['Interacting', 'coffee', [3, 5], 'cup']], small: ['Meu notebook está com defeito. Defeito? Não funciona.'] },
  ],
},
/* ------------------------------------------------------------------ RH */
rh: {
  floor: ['wood', '#e9c39b', '#e2b88c', '#eecdaa'], wall: '#fff3ec', band: '#f2705d', backdrop: '#ffb9a6',
  build(b, c) {
    // sala de entrevistas
    F.glass(b, -8.9, -2.3, -5.6, -2.3, { band: '#f2705d' }); F.glass(b, -3.9, -6.9, -3.9, -2.3, { band: '#f2705d' }); F.rug(b, -6.4, -4.7, 3.6, 3, '#f2705d', '#ffd2c6');
    F.table(b, -6.4, -4.7, 0, 1.5, .85, { top: WHITE }); F.chair(b, -6.4, -5.75, 0, '#f2705d'); F.chair(b, -6.9, -3.65, P, '#3aa6a0'); F.chair(b, -5.9, -3.65, P, '#3aa6a0');
    c.seat('int1', { x: -6.4, z: -5.73, ry: 0 }); c.seat('int2', { x: -6.9, z: -3.67, ry: P }); c.seat('int3', { x: -5.9, z: -3.67, ry: P }); b.box(.24, .02, .32, -6.6, .74, -4.8, '#fff', { ry: .2 }); b.cyl(.05, .04, .1, -6, .74, -4.9, '#f2705d', { seg: 8 });
    F.frame(b, -6.4, 1.5, -6.93, 0, 1.5, 1, [WOOD2, '#ffe9df', '#f2705d', '#ffbe3d']);
    // treinamento
    c.screen('training', 4.6, 1.2, -6.86, 0, 3.6, 1.8); F.rug(b, 4.6, -3.1, 6.4, 4.6, '#7cc7bf', '#a5dcd5');
    F.trainingRow(b, 4.6, -3.1, P, 5, '#3aa6a0').forEach((s, i) => c.seat('tr' + i, s)); F.trainingRow(b, 4.6, -1.5, P, 4, '#f2705d').forEach((s, i) => c.seat('tr' + (5 + i), s));
    c.spot('teach', 2, -5.4, .35); c.spot('teach2', 7.2, -5.4, -.35);
    // atendimento
    c.seat('at1', F.desk(b, -5.6, 1.7, 0, { accent: '#f2705d', chair: '#f2705d', plant: 1, papers: 1 })); c.seat('at2', F.desk(b, -2.8, 1.7, 0, { accent: '#f2705d', chair: '#f2705d', cup: 1 }));
    F.chair(b, -5.6, 3.1, P, '#3aa6a0'); F.chair(b, -2.8, 3.1, P, '#3aa6a0'); c.seat('cl1', { x: -5.6, z: 3.08, ry: P }); c.seat('cl2', { x: -2.8, z: 3.08, ry: P });
    // comunicação interna
    c.screen('board', -.9, 1.15, -6.86, 0, 3, 1.7); c.spot('mural', -.9, -5.5, P); c.screen('kpi', -8.86, 1.2, .8, H, 2.4, 1.5);
    F.cabinet(b, -8.5, 3.2, H, '#f2705d', 4); F.cabinet(b, -8.5, 4, H, '#f2705d', 4); F.cabinet(b, -8.5, 4.8, H, '#ffbe3d', 4); c.spot('files', -7.4, 4, -H);
    F.sofa(b, 4.6, 3.3, 0, '#f2705d', 2.4); F.sofa(b, 7.6, 1.7, -H, '#ffbe3d', 1.4); F.round(b, 5.2, 4.9, .5, { h: .45, top: '#fff' }); c.spot('sofaA', 4.1, 3.4, 0, { sit: 1 }); c.spot('sofaB', 5.1, 3.4, 0, { sit: 1 }); c.spot('sofaC', 7.55, 1.7, -H, { sit: 1 });
    F.shelf(b, 1.7, 1.2, H, { w: 1.6, h: 1.3, books: ['#f2705d', '#ffbe3d', '#3aa6a0', '#ffffff'] }); c.spot('chat1', .3, 4.9, H); c.spot('chat2', 1.4, 5.1, -H); F.plant(b, 8.3, 4.6, 1.2); F.plant(b, -4.6, -.7, .9, '#3aa6a0'); F.plant(b, .9, -5.9, 1, '#ffbe3d'); F.plant(b, -8.3, 6.3, 1.1); F.lamp(b, 6.3, 2.6, '#ffd84a'); F.cooler(b, 8.3, -.2, -H); c.spot('water', 7.3, -.2, H);
    c.spot('lead', -.2, 2.5, P / 4); c.spot('lead2', .4, .4, -H); c.spot('player', 7.4, 6, -2.4);
    c.obj('objA', 'Tela de sistemas do RH', -8.7, 1.95, .8, .3, 1.6, 2.5, 'kpiL'); c.spot('kpiL', -7.6, .8, -H); c.obj('objB', 'Arquivo de documentos', -8.45, .75, 4, .8, 1.6, 2.6, 'files'); c.obj('objC', 'Mural de comunicação interna', -.9, 2, -6.7, 3.1, 1.8, .3, 'mural');
  },
  cast: [
    { id: 'lead', name: 'Mariana Lopes', role: 'Gerente de RH', look: { skin: S3, hair: BR, style: 'long', top: '#fff3ec', jacket: '#d9503d', bottom: '#4a3b46', earring: '#ffd84a', accent: '#ffbe3d' }, routine: [['Idle', 'lead', [6, 9]], ['Thinking', 'lead2', [4, 6]], ['Idle', 'lead', [6, 10]]], small: ['Gente é a parte mais bonita e mais complexa de qualquer projeto.'] },
    { id: 'npc2', name: 'Paulo Vieira', role: 'Analista de RH', look: { skin: S5, hair: BK, style: 'short', top: '#7cc7bf', bottom: '#4a4a5a', glasses: '#2a2220', tie: '#d9503d' }, seat: 'at1', routine: [['Working', 'at1', [9, 14]], ['Interacting', 'files', [4, 6], 'paper'], ['Working', 'at1', [8, 12], null], ['Interacting', 'mural', [4, 6]]], small: ['Sabe quantas vezes perguntam sobre emenda de feriado? Todas.'] },
    { id: 'npc3', name: 'Sônia Barreto', role: 'Diretora de Pessoas', look: { skin: S1, hair: GR, style: 'bob', top: '#ffffff', jacket: '#5b4a7a', bottom: '#5b4a7a', scarf: '#ffbe3d', glasses: '#7a3b6a' }, routine: [['Talking', 'chat1', [7, 10]], ['Talking', 'sofaB', [8, 12]], ['Interacting', 'mural', [4, 6]]], small: ['Um bom RH aparece nos detalhes e nas conversas difíceis.'] },
    { id: 'e4', name: 'Fernanda Luz', role: 'Entrevistadora', look: { skin: S2, hair: RD, style: 'bun', top: '#ffe0a0', jacket: '#3aa6a0', bottom: '#3f4c5a' }, seat: 'int1', routine: [['Talking', 'int1', [14, 20]], ['Working', 'at2', [8, 12]], ['Interacting', 'water', [3, 4], 'cup'], ['Talking', 'int1', [10, 14], null]], small: ['Pergunta boa vale mais do que pergunta difícil.'] },
    { id: 'e5', name: 'Ícaro Nunes', role: 'Candidato', look: { skin: S4, hair: BK, style: 'curly', top: '#ffffff', jacket: '#34506e', bottom: '#34506e', tie: '#ffbe3d' }, seat: 'int2', routine: [['Talking', 'int2', [12, 18]], ['Thinking', 'sofaC', [8, 12]], ['Talking', 'int3', [10, 14]]], small: ['Estou calmo. Minhas mãos é que não sabem disso.'] },
    { id: 'e6', name: 'Marta Oliveira', role: 'Instrutora', look: { skin: S3, hair: '#7a4bb0', style: 'hijab', top: '#e24b8b', bottom: '#4a3b46' }, routine: [['Talking', 'teach', [10, 14]], ['Interacting', 'teach2', [6, 9]], ['Talking', 'teach', [8, 12]]], small: ['Hoje a turma está animada. Trouxeram até caderno.'] },
    { id: 'e7', name: 'Renan Dias', role: 'Novo funcionário', look: { skin: S2, hair: BL, style: 'side', top: '#8fc46a', bottom: '#51606e', accent: '#f2705d' }, seat: 'tr1', routine: [['Thinking', 'tr1', [12, 18]], ['Talking', 'chat2', [6, 8]], ['Interacting', 'water', [3, 4], 'cup'], ['Idle', 'tr2', [10, 14], null]], small: ['Primeira semana. Ainda procuro onde fica a impressora.'] },
    { id: 'e8', name: 'Aline Porto', role: 'Participante do treinamento', look: { skin: S5, hair: BK, style: 'pony', top: '#ffd84a', bottom: '#3a4a6a', accent: '#e24b8b' }, seat: 'tr3', routine: [['Idle', 'tr3', [12, 18]], ['Working', 'tr6', [10, 14]], ['Talking', 'cl2', [6, 9]]], small: ['Vim pelo café, fiquei pelo conteúdo.'] },
  ],
},
/* ------------------------------------------------------------------ FINANCEIRO */
fin: {
  floor: ['carpet', '#8fbf9b', '#86b793'], wall: '#f1f8ee', band: '#3aa65a', backdrop: '#a9dba6',
  build(b, c) {
    const A = '#3aa65a';
    c.screen('kpi', -4.6, 1.15, -6.86, 0, 3.4, 1.85); c.screen('goal', -.6, 1.15, -6.86, 0, 2.8, 1.85); c.spot('panel', -4.6, -5.5, P); c.spot('panel2', -.8, -5.5, P);
    [[-5.4, -2.7], [-3.1, -2.7], [-.8, -2.7]].forEach(([x, z], i) => c.seat('a' + i, F.desk(b, x, z, P, { accent: A, papers: 1, lamp: i === 1, monitors: i === 2 ? 2 : 1, scr: '#a5f0b5', scr2: '#ffe08a', chair: '#245f38' })));
    [[-5.4, 1.3], [-3.1, 1.3], [-.8, 1.3]].forEach(([x, z], i) => c.seat('b' + i, F.desk(b, x, z, 0, { accent: A, papers: 1, cup: i === 0, lamp: i === 2, plant: i === 1, chair: '#245f38' })));
    F.printer(b, 3.4, -6.2, 0); F.printer(b, 4.9, -6.2, 0, '#cfe9d3'); c.spot('print1', 3.4, -5, P); c.spot('print2', 4.9, -5, P);
    for (let i = 0; i < 5; i++) F.cabinet(b, -8.5, -5.9 + i * .78, H, i % 2 ? '#3aa65a' : '#2b6b41', 4); c.spot('arch1', -7.4, -5, -H); c.spot('arch2', -7.4, -3.4, -H);
    // cofre original
    b.at(7.6, 0, -5.8, 0, () => { b.box(1.7, 1.9, 1.3, 0, 0, 0, '#46545f', { c: .08 }); b.box(1.4, 1.6, .06, 0, .15, .65, '#5e6e7a', { c: .04 }); b.cyl(.34, .34, .08, 0, .95, .72, '#ffcf4a', { rx: H, seg: 18 }); b.cyl(.22, .22, .06, 0, .95, .78, '#46545f', { rx: H, seg: 14 }); for (let i = 0; i < 4; i++) b.box(.06, .56, .05, 0, .67, .82, '#ffe08a', { rz: i * .785, c: .01 }); b.box(.12, .12, .03, .5, 1.45, .7, '#4be08a', { glow: 1 }); b.block(1.8, 1.4); });
    F.table(b, 5.6, -1.4, 0, 2.6, 1.3, { top: WOOD2, ped: 1 }); [[4.9, -2.45, 0], [6.3, -2.45, 0], [4.9, -.35, P], [6.3, -.35, P]].forEach(([x, z, r], i) => { F.chair(b, x, z, r, '#2b6b41'); c.seat('m' + i, { x, z, ry: r }); }); F.laptop(b, 5, .74, -1.7, P); b.box(.24, .03, .32, 6.2, .74, -1.2, '#fff', { ry: .3 }); b.box(.24, .03, .32, 5.6, .74, -1.3, '#fff', { ry: -.2 });
    c.screen('board', -8.86, 1.2, 2.3, H, 2.6, 1.5); c.spot('policy', -7.5, 2.3, -H);
    F.shelf(b, 3, 4.9, H, { w: 1.7, h: 1.2, books: ['#2b6b41', '#3aa65a', '#ffcf4a', '#ffffff'] }); F.coffee(b, 7.6, 2.6, -H, A); c.spot('coffee', 6.5, 2.6, H); c.spot('chat1', 4.7, 3.9, H); c.spot('chat2', 5.9, 4.1, -H); F.plant(b, 8.2, .6, 1.15); F.plant(b, -8.3, .2, .95, '#ffcf4a'); F.plant(b, 1.4, -6.2, 1.1); F.plant(b, -8.3, 5.9, 1.15); F.rug(b, 5.6, -1.4, 4.2, 3.6, '#2b6b41', '#4d9a66');
    b.box(.5, .44, .4, 2, 0, -1.2, '#d9a464'); b.box(.44, .36, .36, 2.05, .44, -1.18, '#e2b57c'); b.at(2, 0, -1.2, 0, () => b.block(.5, .5));
    c.spot('lead', -.4, 3.6, P / 4); c.spot('lead2', 2.6, .8, P); c.spot('player', 7.4, 6, -2.4);
    c.obj('objA', 'Painel de indicadores', -4.6, 2.05, -6.7, 3.5, 1.95, .3, 'panel'); c.obj('objB', 'Arquivo financeiro', -8.45, .75, -4.35, .8, 1.6, 4, 'arch1'); c.obj('objC', 'Mural de políticas', -8.7, 1.95, 2.3, .3, 1.6, 2.7, 'policy');
  },
  cast: [
    { id: 'lead', name: 'Carlos Meireles', role: 'Controller', look: { skin: S2, hair: BR, style: 'bald', top: '#ffffff', jacket: '#2b6b41', bottom: '#3a4038', tie: '#ffcf4a', glasses: '#2a2220', beard: 1 }, routine: [['Thinking', 'lead', [6, 9], 'paper'], ['Idle', 'lead2', [4, 6]], ['Thinking', 'lead', [6, 9]]], small: ['Número não mente. Mas adora se esconder em planilha.'] },
    { id: 'npc2', name: 'Joana Matos', role: 'Analista financeira', look: { skin: S4, hair: BK, style: 'bun', top: '#ffcf4a', bottom: '#33513d', glasses: '#8a5a10' }, seat: 'a1', routine: [['Working', 'a1', [8, 12]], ['Interacting', 'print1', [4, 5], 'paper', null], ['Working', 'a1', [9, 13], null], ['Interacting', 'arch2', [4, 6], 'paper'], ['Working', 'a1', [6, 9], null]], small: ['Se eu sonhar com planilha hoje, vou cobrar hora extra.'] },
    { id: 'npc3', name: 'Heitor Campos', role: 'Gerente financeiro', look: { skin: S1, hair: GR, style: 'side', top: '#dff0e0', jacket: '#46545f', bottom: '#46545f', tie: '#3aa65a', height: 1.04 }, seat: 'm0', routine: [['Talking', 'm0', [9, 14]], ['Thinking', 'panel2', [5, 8]], ['Interacting', 'panel', [4, 6]]], small: ['Fechamento bom é aquele em que ninguém precisa de herói.'] },
    { id: 'e4', name: 'Tainá Souza', role: 'Analista de contas a pagar', look: { skin: S3, hair: BK, style: 'long', top: '#f2705d', bottom: '#3a4a44' }, seat: 'b0', routine: [['Working', 'b0', [10, 14]], ['Interacting', 'print2', [4, 5], 'paper'], ['Interacting', 'arch1', [3, 5], null], ['Working', 'b0', [8, 12]]], small: ['Acabei de imprimir. A impressora escolheu qual página comer.'] },
    { id: 'e5', name: 'Vitor Hugo Lima', role: 'Analista de tesouraria', look: { skin: S5, hair: BK, style: 'buzz', top: '#ffffff', bottom: '#2f3d36', tie: '#f39a1f', watch: '#ffcf4a' }, seat: 'b2', routine: [['Working', 'b2', [10, 15]], ['Interacting', 'coffee', [3, 4], 'cup'], ['Talking', 'chat1', [6, 9]], ['Working', 'b2', [8, 12], null]], small: ['O cofre? É decorativo. Eu acho.'] },
    { id: 'e6', name: 'Cecília Ramos', role: 'Contadora', look: { skin: S1, hair: RD, style: 'curly', top: '#b7e0bf', jacket: '#7a5a3a', bottom: '#4a3b2e', glasses: '#7a3b2a' }, seat: 'm2', routine: [['Talking', 'm2', [9, 13]], ['Working', 'a0', [9, 13]], ['Interacting', 'policy', [4, 6], 'paper'], ['Talking', 'chat2', [6, 9], null]], small: ['Débito, crédito e um bom café. Nessa ordem ou não.'] },
  ],
},
/* ------------------------------------------------------------------ MARKETING */
mkt: {
  floor: ['blob', '#fff0f6', '#ffd0e2', '#ffe39c'], wall: '#fff4f9', band: '#e24b8b', backdrop: '#ffa9cb',
  build(b, c) {
    const A = '#e24b8b';
    c.screen('campaign', -5, 1.1, -6.86, 0, 3.6, 2); c.screen('campaign', -1, 1.1, -6.86, 0, 2.8, 2); c.screen('kpi', 3, 1.1, -6.86, 0, 3, 2); c.spot('scr1', -5, -5.4, P); c.spot('scr2', -1, -5.4, P); c.spot('scr3', 3, -5.4, P);
    // brainstorm
    F.table(b, -4.6, -1.6, 0, 3.2, 1.3, { top: '#ffd84a', h: 1.02 }); [['br0', -5.6, -.5, P], ['br1', -4.6, -.5, P], ['br2', -3.6, -.5, P], ['br3', -5.1, -2.75, 0], ['br4', -4.1, -2.75, 0]].forEach(([n, x, z, r]) => { c.spot(n, x, z, r); }); for (let i = 0; i < 9; i++) b.box(.2, .012, .2, -5.8 + (i % 5) * .58, 1.02, -1.85 + (i / 5 | 0) * .5, ['#ff8fb8', '#7fe0c0', '#ffffff', '#8fc4ff'][i % 4], { ry: i * .7, c: .002 }); b.cyl(.07, .06, .16, -3.4, 1.02, -1.3, '#4a6fe3', { seg: 8 });
    // estações
    [[2, -2.1, P], [4.6, -2.1, P], [7.1, -2.1, P]].forEach(([x, z, r], i) => { c.seat('g' + i, F.desk(b, x, z, r, { monitors: i === 1 ? 2 : 1, scr: ['#ff9cc4', '#ffd84a', '#8fc4ff'][i], scr2: '#7fe0c0', top: '#ffffff', leg: A, accent: ['#ffd84a', '#7fe0c0', '#ff8fb8'][i], chair: ['#e24b8b', '#f39a1f', '#4a6fe3'][i], cup: 1 })); });
    // estúdio
    b.box(2.6, 2.6, .06, 6.9, 0, -6.8, '#fff'); b.box(2.6, .03, 1.6, 6.9, 0, -6, '#fff'); b.cyl(.35, .35, .7, 6.9, .03, -6.1, '#ffd84a', { seg: 14 }); b.box(.34, .5, .2, 6.9, .73, -6.1, A, { ry: .4, c: .05 }); for (const x of [5.7, 8.2]) { b.cyl(.03, .03, 1.7, x, 0, -4.9, DARK, { seg: 6 }); b.box(.7, .5, .2, x, 1.6, -4.9, '#2b3440', { ry: x < 7 ? .4 : -.4, rx: .3, c: .04 }); b.box(.6, .4, .03, x + (x < 7 ? .05 : -.05), 1.62, -5.03, '#fff8d8', { glow: 1, ry: x < 7 ? .4 : -.4, rx: .3 }); } b.at(6.9, 0, -5.9, 0, () => b.block(2.9, 1.6)); c.spot('photo', 6.9, -4.2, P);
    // mural de referências
    b.at(-8.9, 0, -3, H, () => { b.box(4.2, 2, .06, 0, .7, 0, '#ffe39c', { c: .02 }); const C = ['#ff8fb8', '#8fc4ff', '#ffffff', '#7fe0c0', '#f39a1f', '#a98be0']; for (let i = 0; i < 14; i++) b.box(.44, .34 + (i % 3) * .08, .02, -1.75 + (i % 7) * .58, .95 + (i / 7 | 0) * .85 + (i % 2) * .08, .05, C[(i * 5) % 6], { rz: ((i * 13) % 7 - 3) * .03, c: .004 }); }); c.spot('mood', -7.6, -3, -H);
    F.easel(b, -7.7, 1.3, H * .7); F.easel(b, -6.6, 2.6, H * .5, ['#8fc4ff', '#7fe0c0', '#ffd84a']); c.spot('easel', -6.2, 1.2, -1.9);
    F.shelf(b, -8.55, 4.9, H, { w: 2, h: 1.5, color: '#ffffff', books: ['#e24b8b', '#ffd84a', '#4a6fe3', '#7fe0c0', '#f39a1f'] }); c.spot('ref', -7.4, 4.9, -H);
    F.beanbag(b, 5, 3.1, A); F.beanbag(b, 6.3, 3.6, '#4a6fe3'); F.beanbag(b, 5.2, 4.6, '#ffd84a'); F.round(b, 6.1, 4.8, .35, { h: .4, top: '#fff' }); c.spot('bb1', 3.9, 3.4, H); c.spot('bb2', 4, 4.6, H); c.spot('bb3', 7.2, 2.9, -H); F.plant(b, 8.3, .3, 1.15, '#ffd84a'); F.plant(b, -8.3, 6.4, 1.05, '#e24b8b'); F.plant(b, 1.1, -6.2, 1, '#4a6fe3'); F.lamp(b, 8.2, 4.6, '#ff8fb8'); F.whiteboard(b, 1.4, 1.5, H, { w: 1.7 }); c.spot('rules', 2.6, 1.3, -H);
    for (let i = 0; i < 6; i++) b.ball(.16, -1.9 + i * .9, 2.98 + Math.sin(i) * .1, -6.7, ['#ff8fb8', '#ffd84a', '#7fe0c0', '#8fc4ff', '#f39a1f', '#e24b8b'][i], { seg: 8 });
    c.spot('lead', -1.4, 3.2, P / 4); c.spot('lead2', -.6, 1.2, P); c.spot('player', 7.6, 6.2, -2.4);
    c.obj('objA', 'Tela de canais e ferramentas', 3, 2.1, -6.7, 3.1, 2.1, .3, 'scr3'); c.obj('objB', 'Estante de referências', -8.5, .8, 4.9, .7, 1.7, 2.2, 'ref'); c.obj('objC', 'Quadro de regras da marca', 1.4, 1.3, 1.5, .5, 1.5, 1.9, 'rules');
  },
  cast: [
    { id: 'lead', name: 'Beatriz Falcão', role: 'Gerente de Marketing', look: { skin: S2, hair: '#d0387a', style: 'bob', top: '#ffffff', jacket: '#3f3a5e', bottom: '#3f3a5e', earring: '#ffd84a', accent: '#e24b8b' }, routine: [['Idle', 'lead', [5, 8]], ['Thinking', 'lead2', [4, 7], undefined, 'idea'], ['Talking', 'lead', [5, 8]]], small: ['Briefing de uma linha é poesia. Poesia ruim, mas poesia.'] },
    { id: 'npc2', name: 'Caio Brandão', role: 'Redator', look: { skin: S4, hair: BK, style: 'curly', top: '#ffd84a', bottom: '#4a4a6a', short: 1, beard: 1, stripe: '#2b3440' }, seat: 'g0', routine: [['Working', 'g0', [9, 13]], ['Talking', 'br0', [7, 10]], ['Thinking', 'mood', [4, 6], undefined, 'idea'], ['Working', 'g0', [8, 11]]], small: ['Escrevi "disruptivo" e apaguei. De nada.'] },
    { id: 'npc3', name: 'Yasmin Haddad', role: 'Coordenadora de campanhas', look: { skin: S3, hair: '#2f7f8c', style: 'hijab', top: '#f39a1f', bottom: '#4a3b5a' }, routine: [['Interacting', 'scr1', [6, 9], 'tablet'], ['Talking', 'br3', [8, 12]], ['Interacting', 'scr2', [5, 7]]], small: ['Campanha boa começa com uma pergunta, não com uma fonte bonita.'] },
    { id: 'e4', name: 'Theo Martins', role: 'Designer', look: { skin: S1, hair: '#4a6fe3', style: 'side', top: '#7fe0c0', bottom: '#5a4a6a', glasses: '#e24b8b', short: 1 }, seat: 'g1', routine: [['Working', 'g1', [10, 15]], ['Interacting', 'easel', [6, 9]], ['Talking', 'br1', [6, 9]], ['Working', 'g1', [8, 12]]], small: ['Só mais um pixel. Prometo. Só mais um.'] },
    { id: 'e5', name: 'Rosa Pimentel', role: 'Fotógrafa', look: { skin: S5, hair: BK, style: 'afro', top: '#a98be0', bottom: '#2f3a4a', scarf: '#ffd84a' }, routine: [['Interacting', 'photo', [8, 12]], ['Talking', 'bb1', [6, 9]], ['Interacting', 'scr3', [4, 6]], ['Interacting', 'photo', [7, 10]]], small: ['A luz da tarde neste andar é a melhor funcionária da empresa.'] },
    { id: 'e6', name: 'Igor Sanches', role: 'Analista de mídia', look: { skin: S2, hair: BR, style: 'short', top: '#f2705d', bottom: '#35506b', headset: '#4a6fe3' }, seat: 'g2', routine: [['Working', 'g2', [10, 14]], ['Thinking', 'scr3', [5, 8]], ['Talking', 'bb3', [6, 8]], ['Working', 'g2', [9, 13]]], small: ['Se o gráfico subiu, a ideia foi do time. Se caiu, foi sazonal.'] },
    { id: 'e7', name: 'Nina Torres', role: 'Estagiária criativa', look: { skin: S1, hair: BL, style: 'pony', top: '#ff8fb8', bottom: '#4a6fe3', accent: '#7fe0c0', height: .95 }, routine: [['Talking', 'br2', [7, 10]], ['Interacting', 'ref', [4, 6], 'paper'], ['Talking', 'br4', [7, 10], null], ['Interacting', 'mood', [5, 7]]], small: ['Já colei quarenta e dois post-its hoje. Recorde pessoal.'] },
  ],
},
/* ------------------------------------------------------------------ PRÉ-VENDAS */
pre: {
  floor: ['tile', '#e5eafb', '#cfd9f8', '#bccaf5'], wall: '#f1f4ff', band: '#4a6fe3', backdrop: '#a9bdf7',
  build(b, c) {
    const A = '#4a6fe3';
    c.screen('arch', -4.8, 1.1, -6.86, 0, 4, 2.05); c.spot('arch1', -5.6, -5.4, P); c.spot('arch2', -3.9, -5.4, P);
    // sala de demonstração
    F.glass(b, 1.2, -6.9, 1.2, -3.2, { band: A }); c.screen('campaign', 5.2, 1.05, -6.86, 0, 4.2, 2.1); b.cyl(1.05, 1.15, .16, 5.2, 0, -4.9, '#2a439b', { seg: 24 }); b.cyl(.95, 1.05, .05, 5.2, .16, -4.9, '#7f9cf5', { seg: 24 }); c.spot('demo', 3.5, -4.9, .7); c.spot('demo2', 7, -4.9, -.7);
    b.at(5.2, .21, -4.9, 0, () => { b.box(.5, .5, .5, 0, .12, 0, '#8fd0ff', { glow: 1, ry: .6, c: .05 }); b.ring(.62, .03, 0, .4, 0, '#ffffff', { glow: 1, rx: H }); }); b.at(5.2, 0, -4.9, 0, () => b.block(1.9, 1.9));
    F.trainingRow(b, 5.2, -2.2, P, 5, '#4a6fe3').forEach((s, i) => c.seat('v' + i, s)); F.rug(b, 5.2, -2.2, 5.6, 1.9, '#7f9cf5', '#a9bdf7');
    // consultores
    [[-7, -2.3, P], [-4.8, -2.3, P], [-2.6, -2.3, P]].forEach(([x, z, r], i) => c.seat('k' + i, F.desk(b, x, z, r, { monitors: 2, scr: '#a9c4ff', scr2: '#ffd98a', accent: '#ffcf4a', chair: '#2a439b', papers: i === 1, plant: i === 0 })));
    // reunião
    F.table(b, -5.2, 2.2, 0, 3.2, 1.4, { top: '#ffffff', ped: 1, leg: A }); [[-6.3, 1.1, 0], [-5.2, 1.1, 0], [-4.1, 1.1, 0], [-6.3, 3.3, P], [-5.2, 3.3, P], [-4.1, 3.3, P]].forEach(([x, z, r], i) => { F.chair(b, x, z, r, i % 2 ? '#ffcf4a' : '#4a6fe3'); c.seat('m' + i, { x, z, ry: r }); }); F.laptop(b, -6.1, .74, 1.9, P); F.laptop(b, -4.2, .74, 2.6, 0); b.at(-5.2, .76, 2.2, 0, () => { b.box(.3, .16, .3, 0, 0, 0, '#ffcf4a'); b.box(.2, .3, .2, .3, 0, .05, A); b.box(.2, .22, .2, -.3, 0, -.05, '#3fc47c'); });
    c.screen('arch', -8.86, 1.15, 1.6, H, 2.8, 1.6); c.spot('left', -7.7, .4, -H);
    F.whiteboard(b, 2.2, 1.7, H, { w: 1.9, notes: ['#a9bdf7', '#ffe08a', '#ffffff', '#ffb4a8'] }); c.spot('rules', 3.4, 1.6, -H);
    F.shelf(b, -1, -6.7, 0, { w: 2.2, h: 2, color: '#ffffff', books: ['#4a6fe3', '#ffcf4a', '#e24b8b', '#3fc47c'] }); c.spot('cases', -1, -5.6, P); F.round(b, 7.4, .9, .55, { h: 1.02, top: '#ffcf4a' }); F.stool(b, 6.5, .9, '#4a6fe3'); F.stool(b, 7.4, 1.8, '#4a6fe3'); b.cyl(.05, .04, .12, 7.3, 1.02, .8, '#ffffff', { seg: 8 }); F.laptop(b, 7.55, 1.02, .95, 2.4); F.sofa(b, 6, 4.3, 0, A, 2.2); c.spot('sofaA', 5.6, 4.4, 0, { sit: 1 }); c.spot('sofaB', 6.5, 4.4, 0, { sit: 1 }); F.plant(b, 8.2, 3.2, 1.1); F.plant(b, -8.3, 5, 1.15, '#ffcf4a'); F.plant(b, .7, -6.3, .95); F.cooler(b, -8.4, 3.7, H); c.spot('water', -7.4, 3.9, -H); F.lamp(b, 4.3, 4.7, '#ffcf4a');
    c.spot('lead', -.6, 2.6, P / 4); c.spot('lead2', 0, .3, P); c.spot('player', 3.4, 6, -2.6);
    c.obj('objA', 'Parede de arquiteturas', -4.8, 2.1, -6.7, 4.1, 2.15, .3, 'arch2'); c.obj('objB', 'Estante de casos e métodos', -1, 1.05, -6.6, 2.4, 2.1, .6, 'cases'); c.obj('objC', 'Quadro de premissas', 2.2, 1.3, 1.7, .5, 1.5, 2.1, 'rules');
  },
  cast: [
    { id: 'lead', name: 'Thiago Amaral', role: 'Líder de Pré-vendas', look: { skin: S4, hair: BK, style: 'short', top: '#ffffff', jacket: '#2a439b', bottom: '#2f3a55', beard: 1, accent: '#ffcf4a', height: 1.03 }, routine: [['Idle', 'lead', [5, 8]], ['Interacting', 'lead2', [4, 6], 'tablet'], ['Thinking', 'lead', [5, 8]]], small: ['Desenho bonito ganha aplauso. Desenho certo ganha projeto.'] },
    { id: 'npc2', name: 'Priscila Yamada', role: 'Consultora técnica', look: { skin: S1, hair: BK, style: 'long', top: '#a9bdf7', bottom: '#3a4a6a', glasses: '#2a439b' }, seat: 'k1', routine: [['Working', 'k1', [10, 14]], ['Interacting', 'arch1', [5, 7]], ['Talking', 'm0', [8, 12]], ['Working', 'k1', [8, 12]]], small: ['Ninguém nunca pergunta o que eu ia responder.'] },
    { id: 'npc3', name: 'Augusto Rocha', role: 'Arquiteto de soluções', look: { skin: S2, hair: GR, style: 'curly', top: '#ffffff', jacket: '#6a5a4a', bottom: '#4a4038', mustache: 1, glasses: '#2a2220' }, routine: [['Talking', 'arch2', [8, 12]], ['Talking', 'm4', [9, 13]], ['Thinking', 'left', [5, 8], undefined, 'idea']], small: ['Toda caixinha do diagrama custa dinheiro. Desenhe com carinho.'] },
    { id: 'e4', name: 'Malu Ferraz', role: 'Especialista em demonstrações', look: { skin: S3, hair: RD, style: 'bob', top: '#ffcf4a', jacket: '#4a6fe3', bottom: '#35406a', headset: '#ffcf4a' }, routine: [['Talking', 'demo', [10, 14]], ['Interacting', 'demo2', [6, 9]], ['Talking', 'demo', [8, 12]]], small: ['A demo funciona. Só não encoste em nada. Brincadeira. Mais ou menos.'] },
    { id: 'e5', name: 'Gustavo Pena', role: 'Consultor', look: { skin: S5, hair: BK, style: 'bald', top: '#dfe6fb', bottom: '#2f3a55', tie: '#4a6fe3' }, seat: 'v2', routine: [['Thinking', 'v2', [10, 14]], ['Working', 'k2', [10, 14]], ['Interacting', 'water', [3, 4], 'cup'], ['Idle', 'v3', [9, 12], null]], small: ['Estou anotando tudo. Inclusive as perguntas que ninguém fez.'] },
    { id: 'e6', name: 'Clara Siqueira', role: 'Analista de propostas', look: { skin: S2, hair: BR, style: 'bun', top: '#f2705d', bottom: '#3f4c6a' }, seat: 'k0', routine: [['Working', 'k0', [9, 13]], ['Interacting', 'cases', [4, 6], 'paper'], ['Talking', 'm2', [8, 11], null], ['Working', 'k0', [8, 12]]], small: ['Versão final, final 2, final agora vai. Conhece?'] },
    { id: 'e7', name: 'Dona Olga', role: 'Cliente em visita', look: { skin: S1, hair: '#e6e2da', style: 'bob', top: '#a98be0', jacket: '#5a3d8a', bottom: '#4a3b5a', earring: '#ffffff', scarf: '#ffffff' }, seat: 'v1', routine: [['Idle', 'v1', [12, 16]], ['Talking', 'sofaA', [8, 12]], ['Thinking', 'v1', [10, 14]]], small: ['Muito bonito, meu filho. E resolve o quê?'] },
  ],
},
/* ------------------------------------------------------------------ COMERCIAL */
com: {
  floor: ['check', '#fbe3b8', '#f7d79f'], wall: '#fff8ea', band: '#f39a1f', backdrop: '#ffd28a',
  build(b, c) {
    const A = '#f39a1f';
    c.screen('crm', -4.2, 1.1, -6.86, 0, 4.4, 2.05); c.screen('goal', .4, 1.1, -6.86, 0, 2.8, 2.05); c.spot('crm1', -5.2, -5.4, P); c.spot('crm2', -3.2, -5.4, P); c.spot('goal', .4, -5.4, P);
    const DZ = [[-6.6, -2.5, P], [-4.3, -2.5, P], [-2, -2.5, P], [-6.6, 1.2, 0], [-4.3, 1.2, 0], [-2, 1.2, 0]]; DZ.forEach(([x, z, r], i) => c.seat('v' + i, F.desk(b, x, z, r, { phone: 1, scr: ['#ffd98a', '#a5e8ff', '#ffb9a6'][i % 3], accent: A, chair: i % 2 ? '#c46f0a' : '#34506e', cup: i % 3 === 0, papers: i % 3 === 1, plant: i % 3 === 2 })));
    // sala de negociação
    F.glass(b, 3, -6.9, 3, -3.4, { band: A }); F.glass(b, 4.6, -1.7, 8.8, -1.7, { band: A }); F.rug(b, 6, -4.4, 5, 4, '#c46f0a', '#f7c06a'); F.table(b, 6, -4.4, 0, 2.6, 1.3, { top: WOOD2, ped: 1 }); [[5.3, -5.5, 0], [6.7, -5.5, 0], [5.3, -3.3, P], [6.7, -3.3, P]].forEach(([x, z, r], i) => { F.chair(b, x, z, r, i < 2 ? '#34506e' : '#c46f0a'); c.seat('n' + i, { x, z, ry: r }); }); F.laptop(b, 5.4, .74, -4.7, P); b.box(.3, .02, .4, 6.5, .74, -4.2, '#fff', { ry: .2 }); b.box(.04, .03, .2, 6.75, .75, -4.1, '#34506e', { ry: .8 }); F.frame(b, 6, 1.45, -6.93, 0, 2, 1.1, [WOOD2, '#ffe7bd', '#f2705d', '#34506e']);
    // sino da conquista
    b.at(3, 0, .7, 0, () => { b.cyl(.4, .46, .12, 0, 0, 0, WOOD2, { seg: 16 }); b.cyl(.05, .05, 1.7, -.32, .1, 0, WOOD2, { seg: 8 }); b.cyl(.05, .05, 1.7, .32, .1, 0, WOOD2, { seg: 8 }); b.box(.8, .08, .1, 0, 1.76, 0, WOOD2); b.cyl(.09, .26, .34, 0, 1.3, 0, '#ffcf4a', { seg: 14 }); b.cyl(.28, .28, .05, 0, 1.27, 0, '#ffe08a', { seg: 14 }); b.ball(.07, 0, 1.24, 0, '#c46f0a', { seg: 8 }); b.block(.9, .7); }); c.spot('bell', 3, 1.7, P);
    // troféus
    b.at(-8.6, 0, -4, H, () => { b.box(2.2, .9, .5, 0, 0, 0, WHITE); b.box(2.26, .06, .56, 0, .9, 0, WOOD); [['#ffcf4a', -.7, .5], ['#d5dde3', 0, .4], ['#e0a06a', .7, .34]].forEach(([k, x, h]) => { b.cyl(.09, .13, .08, x, .96, 0, DARK, { seg: 10 }); b.cyl(.03, .03, h * .5, x, 1.04, 0, k, { seg: 8 }); b.cyl(.16, .07, h * .6, x, 1.04 + h * .4, 0, k, { seg: 12 }); }); b.block(2.2, .5); }); c.spot('trophy', -7.5, -4.6, -H);
    c.screen('kpi', -8.86, 1.2, 0, H, 2.6, 1.55); F.shelf(b, -8.55, 4.3, H, { w: 2, h: 1.5, books: ['#f39a1f', '#34506e', '#ffffff', '#f2705d'] }); c.spot('props', -7.4, 4.3, -H);
    F.whiteboard(b, 3.1, 4.6, H * .6, { w: 1.7, notes: ['#ffd84a', '#ffb9a6', '#a5e8ff'] }); c.spot('rules', 4.4, 4.9, -2.2); F.round(b, 6.4, 1.6, .6, { h: 1.02, top: '#fff' }); c.spot('t1', 5.4, 1.6, H); c.spot('t2', 7.4, 1.7, -H); c.spot('t3', 6.4, 2.65, P); F.coffee(b, 8.5, 4, -H, A); c.spot('coffee', 7.4, 4, H); F.plant(b, 8.3, -.8, 1.1); F.plant(b, -8.3, 6.2, 1.15, A); F.plant(b, 2.2, -6.2, 1);
    c.spot('call1', -.3, -.7, -.4); c.spot('call2', -8, -1.5, H); c.spot('lead', -.6, 3.8, P / 4); c.spot('lead2', 1.2, -.4, P); c.spot('player', 7, 6, -2.5);
    c.obj('objA', 'Painel do CRM', -4.2, 2.1, -6.7, 4.5, 2.15, .3, 'crm1'); c.obj('objB', 'Estante de propostas', -8.5, .8, 4.3, .7, 1.7, 2.2, 'props'); c.obj('objC', 'Quadro de regras comerciais', 3.1, 1.3, 4.6, 1.5, 1.5, 1.3, 'rules');
  },
  cast: [
    { id: 'lead', name: 'Renata Queiroz', role: 'Diretora Comercial', look: { skin: S4, hair: BK, style: 'bob', top: '#fff3dc', jacket: '#c9660a', bottom: '#3a3f4c', earring: '#ffd84a', accent: '#34506e' }, routine: [['Idle', 'lead', [5, 8]], ['Interacting', 'lead2', [4, 6], 'phone'], ['Talking', 'lead', [5, 8]]], small: ['Venda boa é a que o cliente agradece depois.'] },
    { id: 'npc2', name: 'Leandro Bastos', role: 'Executivo de contas', look: { skin: S2, hair: BR, style: 'side', top: '#ffffff', bottom: '#34506e', tie: '#f39a1f', headset: '#34506e', watch: '#ffcf4a' }, seat: 'v4', routine: [['Talking', 'v4', [9, 13], undefined, 'phone'], ['Working', 'v4', [7, 10]], ['Talking', 't1', [6, 9]], ['Talking', 'call1', [5, 8], undefined, 'phone']], small: ['Só um minuto, estou esperando o cliente voltar do mudo.'] },
    { id: 'npc3', name: 'Marcelo Pinheiro', role: 'Gerente de vendas', look: { skin: S1, hair: BL, style: 'short', top: '#ffe7bd', jacket: '#34506e', bottom: '#34506e', tie: '#c9660a', height: 1.05 }, routine: [['Interacting', 'crm1', [7, 10]], ['Thinking', 'goal', [5, 8]], ['Interacting', 'crm2', [5, 8]], ['Talking', 't2', [6, 9]]], small: ['Meta é igual a montanha: de longe assusta, de perto dá câimbra.'] },
    { id: 'e4', name: 'Sabrina Couto', role: 'Consultora de vendas', look: { skin: S3, hair: BR, style: 'pony', top: '#f2705d', bottom: '#3a4a5a', headset: '#f39a1f', accent: '#ffffff' }, seat: 'v1', routine: [['Talking', 'v1', [8, 12], undefined, 'phone'], ['Working', 'v1', [7, 10]], ['Interacting', 'props', [4, 6], 'paper'], ['Working', 'v1', [7, 11], null]], small: ['Falei com ele ontem. Ou foi anteontem? Está no CRM. Espero.'] },
    { id: 'e5', name: 'Edson Farias', role: 'Vendedor', look: { skin: S5, hair: BK, style: 'buzz', top: '#a5d8ff', bottom: '#4a4038', mustache: 1, tie: '#34506e' }, seat: 'n0', routine: [['Talking', 'n0', [12, 16]], ['Working', 'v3', [9, 12]], ['Interacting', 'bell', [3, 4]], ['Interacting', 'coffee', [3, 4], 'cup'], ['Working', 'v3', [6, 9], null]], small: ['Toquei o sino uma vez sem fechar nada. Clima estranho.'] },
    { id: 'e6', name: 'Sr. Tadeu', role: 'Cliente em negociação', look: { skin: S2, hair: GR, style: 'bald', top: '#ffffff', jacket: '#6a4a3a', bottom: '#4a3a30', glasses: '#2a2220', beard: 1 }, seat: 'n2', routine: [['Thinking', 'n2', [10, 14]], ['Talking', 'n2', [8, 12]], ['Talking', 'n3', [8, 12]]], small: ['O preço está ótimo. Agora me convence do prazo.'] },
    { id: 'e7', name: 'Bianca Reis', role: 'Assistente comercial', look: { skin: S1, hair: RD, style: 'long', top: '#8fd6a8', bottom: '#4a3b5a' }, seat: 'v2', routine: [['Working', 'v2', [9, 13]], ['Talking', 't3', [6, 9]], ['Interacting', 'trophy', [3, 5]], ['Working', 'v2', [8, 12]]], small: ['Aquele troféu do meio é do campeonato de truco. Ninguém nota.'] },
  ],
},
/* ------------------------------------------------------------------ DIRETORIA */
dir: {
  floor: ['herring', '#a8724a', '#b57e54', '#9b6640'], wall: '#f6f1fb', band: '#8a5bc7', backdrop: '#c9b3ec', windows: true,
  build(b, c) {
    const A = '#8a5bc7', GD = '#ffcf4a';
    // janelas panorâmicas com a cidade
    const sky = (x1, w, y) => { b.box(w, 2.25, .04, x1, .55, -6.94, '#bfe8ff', { glow: 1, c: .01 }); };
    sky(-5.9, 5.6); b.box(5.8, .1, .16, -5.9, .46, -6.88, WHITE); b.box(5.8, .1, .16, -5.9, 2.8, -6.88, WHITE); for (let i = 0; i <= 4; i++) b.box(.08, 2.3, .12, -8.7 + i * 1.4, .5, -6.88, WHITE);
    const CITY = ['#8fc4e8', '#a5d3f0', '#7db4de', '#9dcbe8']; for (let i = 0; i < 12; i++) b.box(.36, .5 + (i * 7 % 5) * .24, .02, -8.5 + i * .47, .56, -6.915, CITY[i % 4], { glow: 1, c: .004 });
    b.at(-8.94, 0, -1.55, H, () => { b.box(6.6, 2.25, .04, 0, .55, 0, '#bfe8ff', { glow: 1, c: .01 }); b.box(6.8, .1, .16, 0, .46, .06, WHITE); b.box(6.8, .1, .16, 0, 2.8, .06, WHITE); for (let i = 0; i <= 4; i++) b.box(.08, 2.3, .12, -3.3 + i * 1.65, .5, .06, WHITE); for (let i = 0; i < 14; i++) b.box(.38, .45 + (i * 5 % 7) * .2, .02, -3.05 + i * .47, .56, .025, CITY[(i * 3) % 4], { glow: 1, c: .004 }); });
    c.screen('world', .1, 1.05, -6.86, 0, 4, 2.1); c.screen('kpi', 4.2, 1.05, -6.86, 0, 3, 2.1); c.spot('w1', -.6, -5.4, P); c.spot('w2', 4.2, -5.4, P);
    // mesa de reuniões
    F.rug(b, -3.2, -1.9, 7.6, 4.8, '#553287', '#7a53b5'); b.at(-3.2, 0, -1.9, 0, () => { b.box(5, .1, 1.7, 0, .7, 0, '#5a3a28', { c: .05 }); b.box(4.6, .03, 1.3, 0, .79, 0, '#7a4f36', { c: .01 }); b.box(.9, .68, .9, -1.4, .02, 0, '#46301f'); b.box(.9, .68, .9, 1.4, .02, 0, '#46301f'); b.block(5, 1.7); for (const x of [-1.6, 0, 1.6]) { b.box(.26, .02, .34, x, .82, .45, '#fff', { c: .003 }); b.box(.26, .02, .34, x, .82, -.45, '#fff', { c: .003 }); } b.cyl(.14, .14, .06, 0, .82, 0, DARK, { seg: 14 }); b.cyl(.05, .05, .02, 0, .88, 0, '#4be08a', { seg: 10, glow: 1 }); });
    [-1.6, 0, 1.6].forEach((x, i) => { F.chair(b, -3.2 + x, -3.25, 0, '#553287'); c.seat('m' + i, { x: -3.2 + x, z: -3.25, ry: 0 }); F.chair(b, -3.2 + x, -.55, P, '#553287'); c.seat('m' + (i + 3), { x: -3.2 + x, z: -.55, ry: P }); }); F.chair(b, -6.25, -1.9, H, GD); c.seat('m6', { x: -6.25, z: -1.9, ry: H });
    // escritórios executivos
    F.glass(b, 2.7, -3.6, 2.7, 1.2, { band: A, frame: GD }); c.seat('ex1', F.desk(b, 6, -2, 0, { w: 2.3, top: '#5a3a28', leg: '#46301f', accent: GD, lamp: 1, chair: '#2b2333', papers: 1 })); F.chair(b, 5.3, -.7, P, A); F.chair(b, 6.7, -.7, P, A); c.seat('g1', { x: 5.3, z: -.72, ry: P }); c.seat('g2', { x: 6.7, z: -.72, ry: P }); F.shelf(b, 7.5, -6.7, 0, { w: 2.2, color: '#5a3a28', books: ['#8a5bc7', '#ffcf4a', '#ffffff', '#553287', '#1aa6b7'] }); c.spot('books', 7.3, -5.6, P); F.rug(b, 6, -1.7, 4.4, 3.6, '#e9ddf7', '#d6c2ef');
    // globo
    b.at(1, 0, 4.6, 0, () => { b.cyl(.3, .36, .1, 0, 0, 0, '#5a3a28', { seg: 14 }); b.cyl(.05, .05, .5, 0, .1, 0, GD, { seg: 8 }); b.ball(.48, 0, 1.08, 0, '#4aa8d8', { seg: 14 }); for (const [x, y, z, r] of [[.2, 1.3, .32, .2], [-.3, 1.1, .3, .22], [.1, .85, .4, .15], [.42, 1.05, .1, .17], [-.1, 1.42, .1, .2]]) b.rock(r, x, y, z, '#57bd72'); b.ring(.56, .025, 0, 1.08, 0, GD, { rz: .4 }); b.block(.9, .9); });
    F.sofa(b, -5, 3.2, 0, A, 2.4); F.sofa(b, -7.9, 4.7, H, '#553287', 1.4); F.round(b, -5.1, 4.8, .55, { h: .42, top: '#5a3a28' }); b.cyl(.09, .07, .16, -5.1, .42, 4.8, GD, { seg: 10 }); c.spot('l1', -5.5, 3.3, 0, { sit: 1 }); c.spot('l2', -4.5, 3.3, 0, { sit: 1 }); c.spot('l3', -7.8, 4.7, H, { sit: 1 });
    F.plant(b, 8.3, 1.5, 1.25, GD); F.plant(b, -8.3, 6.3, 1.2, GD); F.plant(b, 2, -6.2, 1.1, '#fff'); F.plant(b, 3.3, 2.4, .9, '#fff'); F.lamp(b, -3.2, 3, GD); F.cabinet(b, 6, 3.6, 0, '#5a3a28', 2); F.cabinet(b, 6.75, 3.6, 0, '#5a3a28', 2); b.cyl(.12, .09, .22, 6.1, .79, 3.6, A, { seg: 10 }); b.rock(.16, 6.1, 1.12, 3.6, '#ff8fb8'); c.spot('files', 6.3, 4.7, P);
    c.spot('win1', -7.8, .8, -H); c.spot('win2', -7.8, 2.4, -H); c.spot('stand1', .9, -2.6, -H); c.spot('stand2', .9, -1.2, -H); c.spot('lead', .3, 2.6, P / 4); c.spot('lead2', -1, 1.2, P); c.spot('player', 7, 6.2, -2.5);
    c.obj('objA', 'Tela de visão da empresa', .1, 2.1, -6.7, 4.1, 2.2, .3, 'w1'); c.obj('objB', 'Arquivo da diretoria', 6.37, .45, 3.6, 1.6, 1, .8, 'files'); c.obj('objC', 'Estante de governança', 7.5, 1.05, -6.6, 2.4, 2.1, .6, 'books');
  },
  cast: [
    { id: 'lead', name: 'Helena Duarte', role: 'CEO da CMC Corporation', look: { skin: S1, hair: '#8f8a96', style: 'bun', top: '#ffffff', jacket: '#4a2d75', bottom: '#4a2d75', earring: '#ffcf4a', glasses: '#553287', accent: '#ffcf4a' }, routine: [['Idle', 'lead', [5, 8]], ['Thinking', 'lead2', [5, 8]], ['Idle', 'lead', [5, 8]]], small: ['Decidir é a parte fácil. Saber o que decidir é que dá trabalho.'] },
    { id: 'npc2', name: 'Álvaro Teixeira', role: 'Chefe de gabinete', look: { skin: S3, hair: BK, style: 'side', top: '#e9ddf7', jacket: '#3a3550', bottom: '#3a3550', tie: '#8a5bc7' }, routine: [['Interacting', 'files', [4, 6], 'paper'], ['Talking', 'stand1', [6, 9]], ['Interacting', 'w1', [5, 8], 'tablet'], ['Thinking', 'win1', [4, 6], null]], small: ['A agenda dela cabe em um dia. Um dia de quarenta horas.'] },
    { id: 'npc3', name: 'Ricardo Salles', role: 'Diretor de operações', look: { skin: S5, hair: GR, style: 'short', top: '#ffffff', jacket: '#46301f', bottom: '#46301f', tie: '#ffcf4a', beard: 1, height: 1.04 }, seat: 'm1', routine: [['Talking', 'm1', [10, 14]], ['Thinking', 'w2', [6, 9]], ['Talking', 'm1', [9, 13]]], small: ['Reunião boa termina com dono e prazo. A de hoje tem os dois.'] },
    { id: 'e4', name: 'Vera Lúcia Prates', role: 'Diretora financeira', look: { skin: S2, hair: RD, style: 'bob', top: '#ffe08a', jacket: '#245f38', bottom: '#2f3d36', earring: '#ffffff' }, seat: 'm3', routine: [['Talking', 'm3', [9, 13]], ['Thinking', 'm3', [6, 9]], ['Talking', 'win2', [5, 8]]], small: ['Trouxe três cenários. O quarto eu mostro só depois do café.'] },
    { id: 'e5', name: 'Fábio Lacerda', role: 'Diretor jurídico', look: { skin: S1, hair: BK, style: 'bald', top: '#ffffff', jacket: '#2b2f3c', bottom: '#2b2f3c', tie: '#ef5a4c', glasses: '#2a2220' }, seat: 'm5', routine: [['Thinking', 'm5', [9, 12]], ['Talking', 'm5', [8, 12]], ['Interacting', 'books', [5, 7], 'paper'], ['Working', 'm4', [6, 9], null]], small: ['Posso responder sim, não ou depende. Geralmente é depende.'] },
    { id: 'e6', name: 'Luiza Prado', role: 'Assistente executiva', look: { skin: S4, hair: BK, style: 'curly', top: '#f2705d', bottom: '#3a3550', accent: '#ffcf4a' }, seat: 'ex1', routine: [['Working', 'ex1', [10, 14]], ['Talking', 'l1', [6, 9]], ['Interacting', 'files', [3, 5], 'cup'], ['Working', 'ex1', [8, 12], null]], small: ['Sei onde estão todos os documentos. E todos os segredos.'] },
  ],
},
};
