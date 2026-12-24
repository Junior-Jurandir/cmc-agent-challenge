// Confere a integridade dos 21 desafios. Uso: node tools/checar-desafios.mjs
import { CHALLENGES } from '../js/data/challenges.js';
import { REFS } from '../js/data/refs.js';
import { TOPICS, DEPT } from '../js/data/departments.js';

const erros = [], falta = (id, o) => erros.push(`${id}: ${o}`), produto = /Copilot|Power Automate|Foundry|SharePoint|Dataverse|Agent 365|Agent Builder/;
for (const c of CHALLENGES) {
  for (const k of ['title', 'context', 'problem', 'goal', 'result', 'reason', 'lesson']) if (!c[k]) falta(c.id, k);
  for (const k of ['name', 'products', 'how', 'level', 'levelWhy', 'profile', 'benefits', 'security', 'care', 'flow', 'refs']) if (!c.sol[k]) falta(c.id, 'sol.' + k);
  if (!DEPT[c.dept]) falta(c.id, 'departamento');
  for (const t of TOPICS) if (!c.clues[t.id]) falta(c.id, 'pista ' + t.id);
  if (c.options.length !== 3 || c.options.filter(o => o.ok).length !== 1) falta(c.id, 'precisa de 3 alternativas e 1 correta');
  if (c.options.some(o => produto.test(o.t + o.d))) falta(c.id, 'alternativa revela a ferramenta Microsoft');
  if (c.sol.flow.length !== 6) falta(c.id, 'fluxo precisa de 6 passos');
  for (const r of c.sol.refs) if (!REFS[r]) falta(c.id, 'referência ' + r);
}
console.log(erros.length ? erros.join('\n') : `${CHALLENGES.length} desafios íntegros`);
process.exit(erros.length ? 1 : 0);
