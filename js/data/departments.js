// Ordem do prédio: andar 1 (TI) até andar 7 (Diretoria).
export const DEPTS = [
  { id:'ti',  floor:1, name:'Tecnologia da Informação', short:'TI', color:'#1aa6b7', dark:'#0b6672', soft:'#d3f1f3',
    badge:'Guardião do Suporte', badgeText:'Você mostrou que nem todo problema de TI pede um agente e que investigar vem antes de corrigir.' },
  { id:'rh',  floor:2, name:'Recursos Humanos', short:'RH', color:'#f2705d', dark:'#a83a2b', soft:'#fde1db',
    badge:'Embaixador das Pessoas', badgeText:'Você colocou a IA a serviço das pessoas, sem entregar a ela decisões sobre as pessoas.' },
  { id:'fin', floor:3, name:'Financeiro', short:'Financeiro', color:'#3aa65a', dark:'#1f6a37', soft:'#d9f0dd',
    badge:'Mestre da Conciliação', badgeText:'Você combinou regra, exceção e aprovação humana, o trio que sustenta a automação financeira.' },
  { id:'mkt', floor:4, name:'Marketing', short:'Marketing', color:'#e24b8b', dark:'#97215a', soft:'#fbdce9',
    badge:'Estrategista Criativo', badgeText:'Você acelerou a criação sem abrir mão da marca, dos dados e das fontes.' },
  { id:'pre', floor:5, name:'Pré-vendas', short:'Pré-vendas', color:'#4a6fe3', dark:'#2a439b', soft:'#dde5fc',
    badge:'Arquiteto de Respostas', badgeText:'Você soube a hora de usar low-code, a hora de usar pro-code e a hora de só reaproveitar.' },
  { id:'com', floor:6, name:'Comercial', short:'Comercial', color:'#f39a1f', dark:'#9c5b06', soft:'#fdeccf',
    badge:'Parceiro de Vendas', badgeText:'Você devolveu tempo ao vendedor e manteve com ele a palavra final sobre o cliente.' },
  { id:'dir', floor:7, name:'Diretoria Executiva', short:'Diretoria', color:'#8a5bc7', dark:'#553287', soft:'#e9ddf7',
    badge:'Conselheiro Executivo', badgeText:'Você tratou informação executiva com fonte, permissão e governança.' },
];
export const DEPT = Object.fromEntries(DEPTS.map(d => [d.id, d]));

// As seis frentes da investigação e quem ou o que revela cada uma na sala.
export const TOPICS = [
  { id:'processo',     name:'Processo atual',      source:'lead' },
  { id:'dificuldades', name:'Dificuldades',        source:'npc2' },
  { id:'sistemas',     name:'Sistemas envolvidos', source:'objA' },
  { id:'dados',        name:'Dados disponíveis',   source:'objB' },
  { id:'restricoes',   name:'Restrições',          source:'objC' },
  { id:'objetivos',    name:'Objetivos',           source:'npc3' },
];
export const MIN_CLUES = 4;
