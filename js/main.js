// Partida: cria o estado, monta o mundo andar por andar e entrega o controle ao jogo.
import { $ } from './core/util.js';
import { Store } from './core/store.js';
import { Game } from './ui/game.js';
import { World } from './world/world.js';

function hasWebGL() { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; } }

async function boot(saved) {
  const store = new Store(); if (saved?.game) store.load(saved); const game = new Game(store); window.CMC = { store, game };
  window.claude?.hot?.snapshot?.(() => store.dump());
  let soft = !hasWebGL(); try { soft ||= sessionStorage.cmcSoft === '1' || location.hash === '#leve'; } catch { }
  const bar = $('#load i'), txt = $('#load p'); let world;
  await Promise.race([Promise.all([document.fonts?.load('700 74px "Baloo 2"'), document.fonts?.load('800 74px "Baloo 2"')]).catch(() => { }), new Promise(r => setTimeout(r, 1500))]);
  const make = async soft => {
    const renderer = soft ? new (await import('./world/soft.js')).SoftRenderer($('#scene')) : null; world = new World($('#scene'), game.hooks(), renderer); let i = 0;
    for (const name of world.build()) { i++; bar.style.width = i / 8 * 100 + '%'; txt.textContent = i < 8 ? `Mobiliando ${name}` : 'Abrindo as portas'; await new Promise(r => setTimeout(r, 0)); }
  };
  try { await make(soft); } catch (e) { if (soft) throw e; console.warn('3D indisponível, usando a versão simplificada', e); const c = $('#scene'), n = c.cloneNode(); c.replaceWith(n); soft = true; await make(true); }
  game.world = world; window.CMC.world = world; game.ready(world); if (soft) game.toast('Versão simplificada', 'Este aparelho não oferece 3D acelerado. O jogo segue completo, com gráficos mais leves.', 'gear');
}
const hot = window.claude?.hot; const start = d => boot(d).catch(e => { console.error(e); $('#load').innerHTML = '<p>Não foi possível montar o cenário neste navegador. Tente uma versão atualizada do Edge, Chrome, Firefox ou Safari.</p>'; });
hot?.ready ? hot.ready(start) : start(hot?.data);
