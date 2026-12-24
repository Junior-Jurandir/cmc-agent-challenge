// Gera cmc-agent-challenge-offline.html: o jogo inteiro em um único arquivo, sem internet.
// Uso, na raiz do projeto: node tools/gerar-offline.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const js = execFileSync('npx', ['--yes', 'esbuild@0.25.10', 'js/main.js', '--bundle', '--format=iife', '--charset=utf8', '--legal-comments=inline'], { encoding: 'utf8', maxBuffer: 64e6, shell: process.platform === 'win32' });
const css = readFileSync('css/style.css', 'utf8').replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(f).toString('base64')})`);
const troca = (h, a, b) => { if (!h.includes(a)) throw new Error('Trecho não encontrado em index.html: ' + a); return h.replace(a, () => b); };

let html = readFileSync('index.html', 'utf8').replace(/<!-- arquivo-local -->[\s\S]*?<!-- \/arquivo-local -->\n?/, '');
html = troca(html, '<link rel="stylesheet" href="css/style.css">', `<style>\n${css}\n</style>`);
html = troca(html, '<script type="module" src="js/main.js"></script>', `<script>\n${js.replaceAll('</script', '<\\/script')}\n</script>`);
writeFileSync('cmc-agent-challenge-offline.html', html);
console.log(`cmc-agent-challenge-offline.html gerado (${Math.round(html.length / 1024)} KB)`);
