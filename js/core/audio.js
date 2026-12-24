// Som sintetizado com Web Audio: nenhum arquivo externo.
let ac, master, musicBus, timer, opt = { sound: true, music: true, volume: .7 }, step = 0;
const f = n => 440 * 2 ** ((n - 69) / 12);
function tone(freq, t, d, type = 'sine', g = .2, bus = master, slide) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(bus); o.start(t); o.stop(t + d + .05); }
export function unlock() { if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); const c = ac.createDynamicsCompressor(); master.connect(c).connect(ac.destination); musicBus = ac.createGain(); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; musicBus.connect(lp).connect(master); apply(); music(); } catch { ac = null; } }
export function configure(o) { Object.assign(opt, o); apply(); }
function apply() { if (!ac) return; master.gain.setTargetAtTime(opt.volume, ac.currentTime, .05); musicBus.gain.setTargetAtTime(opt.music ? .34 : 0, ac.currentTime, .3); }
const CH = [[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 60, 64]];
function music() { clearInterval(timer); let next = ac.currentTime + .1; timer = setInterval(() => { if (!opt.music || document.hidden) { next = ac.currentTime + .1; return; } while (next < ac.currentTime + .5) { const bar = (step >> 3) % 4, c = CH[bar], s = step & 7; if (s === 0) { c.forEach(n => tone(f(n - 12), next, 2.6, 'triangle', .045, musicBus)); tone(f(c[0] - 24), next, 1.4, 'sine', .16, musicBus); } if ([0, 3, 5, 6].includes(s) || Math.random() < .18) tone(f(c[(step * 3 + bar) % 4] + (Math.random() < .3 ? 12 : 0)), next, .5, 'sine', .085, musicBus); if (s === 4) tone(f(c[0] - 12), next, .5, 'sine', .09, musicBus); step++; next += .29; } }, 120); }
export function sfx(k) {
  if (!ac || !opt.sound) return; const t = ac.currentTime; ({
    click: () => tone(620, t, .07, 'triangle', .14), open: () => { tone(420, t, .1, 'triangle', .12); tone(630, t + .06, .12, 'triangle', .12); }, close: () => tone(480, t, .1, 'triangle', .1, master, 300),
    clue: () => [76, 81, 83].forEach((n, i) => tone(f(n), t + i * .07, .22, 'triangle', .15)), step: () => tone(180, t, .05, 'sine', .08),
    ok: () => [60, 64, 67, 72, 76].forEach((n, i) => { tone(f(n), t + i * .085, .45, 'triangle', .19); tone(f(n + 12), t + i * .085, .3, 'sine', .07); }), no: () => { tone(f(55), t, .22, 'triangle', .18); tone(f(51), t + .16, .34, 'triangle', .18); },
    floor: () => { tone(260, t, .9, 'sine', .14, master, 620); tone(f(79), t + .85, .5, 'sine', .12); tone(f(84), t + 1, .6, 'sine', .1); }, party: () => [60, 64, 67, 72, 67, 72, 76, 79, 84].forEach((n, i) => { tone(f(n), t + i * .11, .5, 'triangle', .19); tone(f(n - 12), t + i * .11, .4, 'square', .03); }), badge: () => [84, 88, 91].forEach((n, i) => tone(f(n), t + i * .06, .5, 'sine', .13)),
  })[k]?.();
}
