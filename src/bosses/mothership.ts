// The Mothership: nothing on the ground can touch it. Let it abduct you, then shoot its pilot from the top deck.
import type { Boss, Game, Hero, Point, Shot } from '../sim';
export const DECK = 3.6, HULL = 2.9, DOME = 1, RAY = 0.75; const CHUNK = 30, TOP = 1.5;

export class Mothership implements Boss {
  readonly max = 90; hp = 90; phase = 1; flash = 0; dead = 0; chunk = CHUNK;
  x = 7; readonly z = 4.6; vx = 0; t = 5; tilt = 0;
  /** hunt: burning the lawn. lure: blue beam on. aboard: someone is on deck. toss: shaking them off. */ mode: 'hunt' | 'lure' | 'aboard' | 'toss' = 'hunt';
  /** The red ray. warn counts down before it burns, on counts down while it does. */ ray = { x: 7, z: 9, warn: 0, on: 0, next: 2 };
  /** Rings of sparks running out across the deck. */ sparks: number[] = []; private nextSpark = 1.6; private fan = 3;
  get burning() { return this.mode === 'hunt' && this.ray.on > 0; }
  get open() { return this.mode === 'aboard'; }
  get tip() { return { hunt: 'Shields up. Dodge the ray!', lure: 'Get in the blue beam!', aboard: 'Shoot the Admiral! Jump the sparks!', toss: 'Hold on to something!' }[this.mode]; }
  marks() { return this.open ? [{ x: this.x, y: DECK + 0.75, z: this.z }] : []; }
  lever() { throw new Error('The town square has no levers'); }
  /** The top deck, with the glass dome standing on it like a wall. Only there for people already up there. */
  floor(x: number, z: number, y: number) {
    if (this.mode === 'toss' || this.dead > 0 || y < DECK - 0.35) return null;
    const d = Math.hypot(x - this.x, z - this.z); return d < DOME ? DECK + TOP : d < HULL ? DECK : null;
  }
  beam() { return this.mode === 'lure' ? { x: this.x, z: this.z + HULL + 0.75, vx: 0, vz: 0, low: 0, hold: DECK + 0.45 } : null; }
  aboard(h: Hero) { return !h.down && h.y > DECK - 0.35 && Math.hypot(h.x - this.x, h.z - this.z) < HULL + 0.1; }
  shot(g: Game, s: Shot) {
    if (s.y < DECK || s.y > DECK + TOP || Math.hypot(s.x - this.x, s.z - this.z) > DOME + 0.12) return false;
    this.hit(g, s, s.power); return true;
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (p.y > DECK - 0.5 && Math.hypot(p.x - this.x, p.z - this.z) < DOME + radius) this.hit(g, { x: this.x, y: DECK + 1, z: this.z + 1 }, n); }

  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; this.vx = 0;
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    const riders = g.standing().filter(h => this.aboard(h) && h.grounded);
    if (this.mode === 'hunt') {
      const to = 7 + Math.sin(g.time * 0.5) * 2.4; this.vx = Math.max(-1.4, Math.min(1.4, (to - this.x) * 2)); this.x += this.vx * dt;
      this.burn(g, dt); this.spit(g, dt);
      if (this.t <= 0 && this.ray.on <= 0) { this.mode = 'lure'; this.t = 7; this.ray.warn = 0; g.emit('beamOn', { x: this.x, y: 0, z: this.z + HULL + 0.75 }); }
    } else if (this.mode === 'lure') {
      if (riders.length) this.board(); else if (this.t <= 0) this.hunt();
    } else if (this.mode === 'aboard') {
      this.crackle(g, dt); if (this.t <= 0 || !g.standing().some(h => this.aboard(h))) this.shake(g);
    } else {
      this.tilt = Math.min(1, this.tilt + dt * 4); if (this.t <= 0) this.hunt();
    }
    if (this.mode !== 'toss') this.tilt = Math.max(0, this.tilt - dt * 2);
  }
  private board() { this.mode = 'aboard'; this.t = [10, 9.5, 9][this.phase - 1]; this.sparks = []; this.nextSpark = 1.8; }
  private hunt() { this.mode = 'hunt'; this.t = [8, 9, 10][this.phase - 1]; this.ray.next = 1; this.fan = 3; }
  /** Rolls over and tips everyone into the street. It does not hurt. It is only undignified. */
  private shake(g: Game) {
    for (const h of g.standing()) if (this.aboard(h)) { h.vy = 8; h.cx = (h.x - this.x) * 0.8; h.cz = 5.5; h.grounded = false; h.safe = Math.max(h.safe, 1.2); }
    this.mode = 'toss'; this.t = 1.3; this.sparks = []; g.emit('toss', { x: this.x, y: DECK, z: this.z });
  }
  private burn(g: Game, dt: number) {
    const r = this.ray, up = g.standing(), prey = g.lure ?? up[Math.floor(g.time / 5) % up.length];
    if (r.on > 0) {
      r.on -= dt; const d = Math.hypot(prey.x - r.x, prey.z - r.z), v = [2.9, 3.4, 3.9][this.phase - 1] * dt; if (d > v) { r.x += (prey.x - r.x) / d * v; r.z += (prey.z - r.z) / d * v; }
      for (const h of up) if (h.y < 2.5 && Math.hypot(h.x - r.x, h.z - r.z) < RAY + 0.15) g.hurt(h, h.x - r.x + 0.01, h.z - r.z);
      for (const f of g.foes) if (Math.hypot(f.x - r.x, f.z - r.z) < RAY) g.damage(f, 9);
      if (r.on <= 0) r.next = [1.6, 1.3, 1][this.phase - 1];
    } else if (r.warn > 0) { r.warn -= dt; if (r.warn <= 0) { r.on = 2.4; g.emit('ray', { x: r.x, y: 0, z: r.z }); } }
    else { r.next -= dt; if (r.next <= 0) { r.warn = 0.9; r.x = prey.x; r.z = prey.z; g.emit('rayWarn', { x: r.x, y: 0, z: r.z }); } }
  }
  /** From the second phase it also spits plasma, which you must sidestep while the ray is on you. */
  private spit(g: Game, dt: number) {
    if (this.phase === 1) return; this.fan -= dt; if (this.fan > 0) return;
    this.fan = this.phase === 2 ? 4 : 3; const h = g.lure ?? g.standing()[0], z = this.z + HULL, a = Math.atan2(h.z - z, h.x - this.x);
    for (const k of this.phase === 2 ? [-0.3, 0, 0.3] : [-0.5, -0.25, 0, 0.25, 0.5]) g.shots.push({ x: this.x, y: 0.6, z, vx: Math.cos(a + k) * 5, vy: 0, vz: Math.sin(a + k) * 5, life: 2.6, enemy: true, power: 1, size: 0, kind: 'spit' });
    g.emit('scoutShoot', { x: this.x, y: 1, z });
  }
  private crackle(g: Game, dt: number) {
    this.nextSpark -= dt; if (this.nextSpark <= 0) { this.sparks.push(DOME); this.nextSpark = [2.6, 2.1, 1.6][this.phase - 1]; g.emit('sparks', { x: this.x, y: DECK, z: this.z }); }
    this.sparks = this.sparks.map(r => r + 1.9 * dt).filter(r => r < HULL);
    for (const r of this.sparks) for (const h of g.standing()) if (this.aboard(h) && h.y < DECK + 0.35 && Math.abs(Math.hypot(h.x - this.x, h.z - this.z) - r) < 0.2) g.hurt(h, (h.x - this.x) * 0.3, (h.z - this.z) * 0.3);
  }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; if (!this.open) { g.emit('clang', p); return; }
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('dome', p);
    if (this.hp <= 0) { this.hp = 0; this.shake(g); this.dead = 3; for (const f of g.foes) g.damage(f, 9); g.shots = g.shots.filter(s => !s.enemy); g.score += 4000; g.emit('bossDown', { x: this.x, y: DECK, z: this.z }); return; }
    if (this.chunk <= 0) {
      this.chunk = CHUNK; this.phase++; this.shake(g); g.emit('recover', { x: this.x, y: DECK, z: this.z }); g.emit('pods', { x: this.x, y: 3, z: 8 });
      for (let i = 0; i < 2 + this.phase; i++) { const f = g.addFoe('greebly', { x: 3 + i * 2, y: 4 + i * 0.5, z: 9.5 - i % 2 }, 1 + i * 0.3, 0); f.air = true; }
      if (this.phase === 3) g.addFoe('scout', { x: 11.5, y: 1.2, z: 6 }, 2, 0);
    }
  }
}
