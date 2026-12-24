import a from './challenges-ti-rh.js';
import b from './challenges-fin-mkt.js';
import c from './challenges-pre-com-dir.js';
export const CHALLENGES = [...a, ...b, ...c];
export const CH = Object.fromEntries(CHALLENGES.map(x => [x.id, x]));
export const byDept = id => CHALLENGES.filter(x => x.dept === id);
