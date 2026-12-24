// Descricao de cada sala: mobilia e pontos de interesse por departamento.
import { DEPARTMENTS } from './challenges.js';
export const ROOM_PROPS = {
  ti:[['desk',-3,0],['desk',-1,0],['desk',1,0],['server',3.4,-2],['server',3.4,0],['panel',-3.6,-2.4],['desk',0,2]],
  rh:[['desk',-3,0],['desk',-1,0],['table',1.5,1.5],['panel',-3.6,-2.4],['desk',3,0],['plant',3.6,2]],
  fin:[['desk',-3,0],['desk',-1,0],['desk',1,0],['printer',3.4,1],['panel',-3.6,-2.4],['desk',3,-1]],
  mkt:[['desk',-3,0],['table',0,0.5],['panel',-3.6,-2.4],['desk',3,0],['plant',3.6,2],['desk',1,2]],
  pre:[['desk',-3,0],['desk',-1,0],['table',2,1],['panel',-3.6,-2.4],['desk',3,-1]],
  com:[['desk',-3,0],['desk',-1,0],['desk',1,0],['panel',-3.6,-2.4],['table',2.5,1.5],['desk',3,-1]],
  dir:[['table',0,0],['desk',-3,1],['desk',3,1],['panel',-3.6,-2.4],['plant',-3.6,2],['plant',3.6,2]],
};
export const NPC_NAMES = {
  ti:[['Rafael Costa','Analista de Suporte Sênior'],['Ana Paula','Analista de Infraestrutura'],['Lucas Ferreira','Técnico de Suporte'],['Juliana Ramos','Analista de Sistemas'],['Pedro Santos','Estagiário de TI']],
  rh:[['Mariana Silva','Gerente de RH'],['Camila Duarte','Analista de RH'],['Bruno Alves','Recrutador'],['Larissa Melo','Analista de Treinamento']],
  fin:[['Carlos Mendes','Gerente Financeiro'],['Patrícia Gomes','Analista Financeira'],['Diego Torres','Analista de Contas'],['Sofia Ribeiro','Assistente Financeira'],['Marcos Vieira','Analista de Cobrança']],
  mkt:[['Beatriz Lima','Gerente de Marketing'],['Gabriel Nunes','Designer'],['Alice Prado','Analista de Mídia'],['Rafaela Dias','Redatora'],['Caio Martins','Analista de Dados']],
  pre:[['Thiago Almeida','Consultor de Soluções'],['Helena Castro','Arquiteta de Soluções'],['Otávio Pinto','Consultor Técnico'],['Manuela Reis','Analista de Propostas']],
  com:[['Fernanda Rocha','Gerente Comercial'],['André Barbosa','Vendedor'],['Tatiana Lopes','Executiva de Contas'],['Vitor Cardoso','Vendedor'],['Natália Farias','Analista Comercial']],
  dir:[['Ricardo Duarte','Diretor Executivo'],['Eduardo Sampaio','Diretor Financeiro'],['Cláudia Menezes','Diretora de Operações'],['Sérgio Lacerda','Diretor Comercial']],
};
// Decoração extra por sala (não clicável, não muda o jogo): armários, quadros e estantes junto às paredes,
// mais um quadro grande com o tema do departamento na parede do fundo e, na Diretoria, um globo.
export const ROOM_DECOR = {
  ti: [['cabinet', -4.9, 2.4], ['shelf', 4.9, -2.6], ['whiteboard', 4.9, 1.2], ['bigscreen', 0, -3.7, 'Infraestrutura']],
  rh: [['bookshelf', -4.9, -2.6], ['cabinet', 4.9, -2.6], ['whiteboard', -4.9, 2.4], ['bigscreen', 0, -3.7, 'Pessoas']],
  fin: [['bookshelf', 4.9, -2.6], ['cabinet', -4.9, 2.4], ['shelf', 4.9, 2.4], ['bigscreen', 0, -3.7, 'Indicadores']],
  mkt: [['whiteboard', 4.9, -2.6], ['bookshelf', -4.9, -2.6], ['cabinet', 4.9, 2.4], ['bigscreen', 0, -3.7, 'Campanhas']],
  pre: [['whiteboard', 4.9, -2.6], ['cabinet', -4.9, 2.4], ['shelf', -4.9, -2.6], ['bigscreen', 0, -3.7, 'Arquitetura']],
  com: [['bookshelf', -4.9, -2.6], ['whiteboard', 4.9, -2.6], ['cabinet', -4.9, 2.4], ['bigscreen', 0, -3.7, 'Vendas']],
  dir: [['bookshelf', -4.9, -2.6], ['bookshelf', 4.9, -2.6], ['cabinet', -4.9, 2.4], ['bigscreen', 0, -3.7, 'Resultados'], ['globe', 4.9, 2.4]],
};
export function deptById(id){ return DEPARTMENTS.find(d=>d.id===id); }
