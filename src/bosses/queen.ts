// Queen Megatherma: too well armoured to shoot and too heavy for sand. Crack a patch, stand behind it and look delicious.
import type { Boss, Game, Point, Shot } from '../sim';
export const BODY = 1.35; const CHUNK = 30;

export class Queen implements Boss {
  readonly max = 90; hp = 90; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK;
  x = 7.5; y = 0; z = 4.6; fx = 0; fz = 1; t = 2.6; /** Charges left before she has to think again. */ private runs = 1; private spat = false; private out = [0, 0];
  mode: 'stalk' | 'roar' | 'charge' | 'stuck' | 'climb' = 'stalk';
  get open() { return this.mode === 'stuck'; }
  get tip() { return { stalk: 'Too tough to shoot. Crack some thin sand!', roar: 'She’s going to charge. Get behind the cracks!', charge: 'RUN!', stuck: 'She’s stuck! Shoot her!', climb: 'Here she comes again!' }[this.mode]; }
  marks() { return this.open ? [{ x: this.x, y: 0.7, z: this.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('The Queen’s chamber has no plungers'); }
  shot(g: Game, s: Shot) { if (Math.hypot(s.x - this.x, s.z - this.z) > BODY + 0.15 || s.y > 3) return false; this.hit(g, s, s.power); return true; }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && Math.hypot(p.x - this.x, p.z - this.z) < BODY + radius) this.hit(g, { x: this.x, y: 1, z: this.z + 1 }, n); }

  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt;
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    const up = g.standing(), prey = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1;
    const turn = (rate: number) => { const a = Math.atan2(this.fx, this.fz); let d = Math.atan2(dx, dz) - a; d -= Math.round(d / 6.2832) * 6.2832; const b = a + Math.max(-rate * dt, Math.min(rate * dt, d)); this.fx = Math.sin(b); this.fz = Math.cos(b); };
    if (this.mode === 'stalk') {
      turn(2.6); if (near > 3) this.walk(g, 1.6, dt);
      if (this.phase > 1 && !this.spat && this.t < 1.4) { this.spat = true; this.spit(g); }
      if (this.t <= 0) { this.runs = this.phase === 3 ? 2 : 1; this.roar(g, 1); }
    } else if (this.mode === 'roar') { if (this.t > 0.3) turn(4); if (this.t <= 0) { this.mode = 'charge'; this.t = 2.4; g.emit('queenRun', this); } }
    else if (this.mode === 'charge') {
      const c = Math.floor(this.x + this.fx * 0.4), r = Math.floor(this.z + this.fz * 0.4), sand = g.sand.at(c, r);
      if (sand?.p.cracked && !sand.p.falling) { g.sand.collapse(g, sand.p, c, r); const k = sand.p.cells; this.x = k.reduce((s, q) => s + q.c + 0.5, 0) / k.length; this.z = k.reduce((s, q) => s + q.r + 0.5, 0) / k.length; this.mode = 'stuck'; this.t = 5.8; g.emit('queenStuck', this); return; }
      if (!this.walk(g, 7.6 + this.phase * 0.7, dt)) { g.emit('queenWall', { x: this.x + this.fx, y: 0, z: this.z + this.fz }); this.next(g); } else if (this.t <= 0) this.next(g);
    } else if (this.mode === 'stuck') { this.y = Math.max(-0.9, this.y - 7 * dt); if (this.t <= 0) this.climb(); }
    else { this.y = Math.min(0, this.y + 1.6 * dt); this.x += this.out[0] * dt; this.z += this.out[1] * dt; if (this.t <= 0) { this.y = 0; this.stalk(); } }
    if (this.mode !== 'stuck' && this.mode !== 'climb') {
      for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < BODY + 0.2 && h.y < 2.2) g.hurt(h, h.x - this.x, h.z - this.z);
      if (this.mode === 'charge') for (const f of g.foes) if (Math.hypot(f.x - this.x, f.z - this.z) < BODY + 0.2) g.damage(f, 9);
      for (const p of g.sand.patches) if (p.falling && p.cells.every(q => q.gone && Math.hypot(q.c + 0.5 - this.x, q.r + 0.5 - this.z) > 1.9 && g.heroes.every(h => Math.max(Math.abs(h.x - q.c - 0.5), Math.abs(h.z - q.r - 0.5)) > 0.85))) { g.sand.heal(p); g.emit('refill', { x: p.cells[4].c + 0.5, y: 0, z: p.cells[4].r + 0.5 }); }
    }
  }
  private stalk() { this.mode = 'stalk'; this.t = [2.8, 2.6, 2.2][this.phase - 1]; this.spat = false; }
  private roar(g: Game, t: number) { this.mode = 'roar'; this.t = t; g.emit('queenRoar', this); }
  private next(g: Game) { if (--this.runs > 0) this.roar(g, 0.65); else this.stalk(); }
  /** Hauls herself out towards the middle of the room, clear of the hole. */
  private climb() { this.mode = 'climb'; this.t = 0.75; const dx = 7.5 - this.x, dz = 7 - this.z, l = Math.hypot(dx, dz), k = l < 1 ? 0 : Math.min(l, 3.4) / l / 0.75; this.out = [dx * k, dz * k]; }
  /** Moves if all of her would still be on the floor. Holes she has already made count as walls. */
  private walk(g: Game, speed: number, dt: number) {
    const x = this.x + this.fx * speed * dt, z = this.z + this.fz * speed * dt, free = (a: number, b: number) => { for (let i = 0; i < 8; i++) { const h = g.surface(a + Math.cos(i * 0.785) * 1.15, b + Math.sin(i * 0.785) * 1.15, 0); if (h > 0.3 || h === -Infinity) return false; } return !g.sand.gone(Math.floor(a), Math.floor(b)); };
    if (free(x, z)) { this.x = x; this.z = z; return true; }
    if (this.mode === 'stalk') { if (free(x, this.z)) this.x = x; else if (free(this.x, z)) this.z = z; } return false;
  }
  private spit(g: Game) {
    const a = Math.atan2(this.fz, this.fx), n = this.phase === 2 ? 2 : 3; for (let i = -n; i <= n; i++) g.shots.push({ x: this.x + this.fx, y: 0.6, z: this.z + this.fz, vx: Math.cos(a + i * 0.24) * 5.2, vy: 0, vz: Math.sin(a + i * 0.24) * 5.2, life: 2.6, enemy: true, power: 1, size: 0, kind: 'spit' });
    g.emit('queenSpit', this);
  }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; if (!this.open) { g.emit('clang', p); return; }
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('queenHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; for (const f of g.foes) g.damage(f, 9); g.shots = g.shots.filter(s => !s.enemy); g.lobs = []; g.score += 6000; g.emit('bossDown', { x: this.x, y: 1, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; this.climb(); g.emit('recover', this); for (let i = 0; i < this.phase; i++) { const f = g.addFoe('ant', { x: 3 + i * 4, y: 6, z: 2.5 }, 1 + i * 0.4, i); f.air = true; } }
  }
}
