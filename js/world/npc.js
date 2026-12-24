// Máquina de estados dos personagens: Idle, Walking, Working, Talking, Interacting, Thinking, Reacting.
import { Character } from './character.js';
export const STATES = ['Idle', 'Walking', 'Working', 'Talking', 'Interacting', 'Thinking', 'Reacting'];
const rnd = (a, b) => a + Math.random() * (b - a);
const angle = d => Math.atan2(Math.sin(d), Math.cos(d));

export class Npc {
  constructor(data, room, shared) {
    this.id = data.id; this.data = data; this.room = room; this.ch = new Character(data.look, shared);
    this.root = this.ch.root; this.root.userData.npc = this; this.state = 'Idle'; this.i = Math.random() * data.routine.length | 0; this.path = null; this.spot = null; this.timer = 0; this.held = false; this.stuck = 0; this.emote = null; this.history = {};
    const s = room.spot(data.seat || data.routine[0][1]); this.place(s); this.next(true);
  }
  place(s) { this.claim(s); this.root.position.set(s.x, 0, s.z); this.root.rotation.y = s.ry; this.sit = !!s.sit; }
  claim(s) { if (this.spot) this.spot.by = null; this.spot = s; if (s) s.by = this; }
  set(state, time) { if (state !== this.state) { this.state = state; this.history[state] = (this.history[state] || 0) + 1; } if (time !== undefined) this.timer = time; }
  /** Passo da rotina: [estado, ponto, duração, objeto na mão ao sair, emote] */
  next(first) {
    const R = this.data.routine; this.i = (this.i + 1) % R.length; const st = R[this.i]; this.step = st;
    const s = this.room.spot(st[1], this); if (!s) { this.set('Idle', 1.5); return; }
    if (s === this.spot || first) { if (first) this.place(s); this.arrive(); return; }
    this.go(s);
  }
  go(s) {
    const p = this.room.nav.path(this.root.position.x, this.root.position.z, s.x, s.z); this.claim(s);
    this.path = p ? [...p, [s.x, s.z]] : [[s.x, s.z]]; this.sit = false; this.set('Walking'); this.show(null);
  }
  arrive() {
    const [state, , time, prop, emote] = this.step, s = this.spot; this.path = null; this.sit = !!s.sit; this.face = s.ry;
    this.set(state, (Array.isArray(time) ? rnd(...time) : time) * rnd(.85, 1.2)); if (prop !== undefined) this.after = prop; else this.after = undefined;
    this.show(emote || (state === 'Talking' ? 'talk' : state === 'Thinking' ? 'think' : null));
  }
  show(e) { this.emote = e; }
  hold(on, look) { this.held = on; if (on) { this.keep = this.state === 'Walking' ? null : this.state; this.look = look; this.set('Talking'); this.show(null); } else { this.look = null; if (this.path) this.set('Walking'); else { this.sit = !!this.spot?.sit; this.set(this.keep || 'Idle', rnd(2, 4)); } } }
  react(mood, time = 3) { this.mood = mood; this.reactT = time; this.was = this.state === 'Reacting' ? this.was : this.state; this.set('Reacting'); this.show(mood === 'sad' ? 'doubt' : mood === 'wave' ? null : 'heart'); }
  update(dt, others) {
    const p = this.root.position;
    if (this.state === 'Reacting') { this.reactT -= dt; if (this.reactT <= 0) { this.show(null); if (this.held) this.set('Talking'); else if (this.path) this.set('Walking'); else this.set(this.was === 'Walking' || this.was === 'Reacting' ? 'Idle' : this.was, Math.max(this.timer, 1.5)); } }
    else if (this.held) { if (this.look && !this.sit) this.turn(Math.atan2(this.look.x - p.x, this.look.z - p.z), dt, 6); }
    else if (this.path) {
      const [x, z] = this.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), last = this.path.length === 1; let sp = 1.55 * (this.data.pace || 1);
      if (d > .01) { this.turn(Math.atan2(dx, dz), dt, 9);
        for (const o of others) if (o !== this && o.path) { const ox = o.root.position.x - p.x, oz = o.root.position.z - p.z, q = Math.hypot(ox, oz); if (q < .75 && (ox * dx + oz * dz) > 0 && o.id > this.id) { this.stuck += dt; if (this.stuck < 1.2) sp *= .12; } else if (q > 1) this.stuck = Math.max(0, this.stuck - dt * .3); } }
      const m = Math.min(d, sp * dt); if (d > .001) { p.x += dx / d * m; p.z += dz / d * m; } this.walkPace = sp / 1.55;
      if (d <= (last ? .02 : .12)) { this.path.shift(); if (!this.path.length) this.arrive(); }
    } else {
      this.turn(this.face ?? this.spot.ry, dt, 8); this.timer -= dt;
      if (this.state === 'Talking' && !this.sit) { let b = null, bd = 2.6; for (const o of others) if (o !== this && !o.path) { const q = Math.hypot(o.root.position.x - p.x, o.root.position.z - p.z); if (q < bd) { bd = q; b = o; } } if (b) this.face = Math.atan2(b.root.position.x - p.x, b.root.position.z - p.z); }
      if (this.timer <= 0) { if (this.after !== undefined) this.ch.hold(this.after); this.next(); }
    }
    this.ch.pose(this.state, dt, { sit: this.sit, mood: this.mood, pace: this.walkPace });
  }
  turn(a, dt, k) { this.root.rotation.y += angle(a - this.root.rotation.y) * (1 - Math.exp(-dt * k)); }
}
