// The Floor Manager. Four thousand years in retail, and every one of them wrapped round him. Only his own dummies can get hold of an end.
import type { Boss, Foe, Game, Hero, Point, Shot } from '../sim';
const CHUNK = 28, WIDE = 0.95;
export const FLOOR = { w: 15, d: 13 }, CORNERS = [{ x: 1.7, z: 1.7 }, { x: 13.3, z: 1.7 }, { x: 13.3, z: 11.3 }, { x: 1.7, z: 11.3 }], LASH = 9.5, TAG = 1.15, SPUN = 5;
export class Manager implements Boss {
  readonly max = 84; hp = 84; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 0; /** Turns of bandage left. */ wraps = 2;
  x = 7.5; y = 0; z = 3.2; fx = 0; fz = 1; t = 2.4; mode: 'browse' | 'receipt' | 'lash' | 'sale' | 'bell' | 'spun' | 'rewrap' = 'browse'; /** Price tags on their way down. */ tags: (Point & { t: number })[] = []; private staff: Foe[] = [];
  get open() { return this.mode === 'spun'; }
  get tip() { return this.open ? 'He’s unwound! Shoot him!' : 'Turn your back. Let the dummies grab his bandages!'; }
  marks() { return this.open ? [{ x: this.x, y: 0.8, z: this.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers on the sales floor'); }
  shot(g: Game, s: Shot) { if (this.dead > 0 || Math.hypot(s.x - this.x, s.z - this.z) > WIDE || s.y > 3) return false; if (this.open) this.hit(g, s, s.power); else g.emit('managerWrap', { x: s.x, y: s.y, z: s.z }); return true; }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < WIDE + radius) this.hit(g, { x: this.x, y: 1, z: this.z }, n); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    if (!this.staff.length) this.staff = CORNERS.map((c, i) => { const f = g.addFoe('dummy', { x: c.x, y: 0, z: c.z }, 2 + i * 0.6, i * 2); return f; });
    for (const [i, f] of this.staff.entries()) if (this.open || i > this.phase) f.timer = Math.max(f.timer, 0.8);   // two on the first shift, one more each phase, and nobody works while he is indisposed
    const up = g.standing(), prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1;
    for (const q of this.tags) { q.t -= dt; if (q.t > 0) continue; g.emit('managerTag', q); for (const h of up) if (Math.hypot(h.x - q.x, h.z - q.z) < TAG && h.y < 0.6) this.bump(g, h, q); } this.tags = this.tags.filter(q => q.t > 0);
    if (!this.open) { for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < WIDE && h.y < 2) this.bump(g, h, this); this.snag(g); }
    if (this.mode === 'browse') { this.fx = dx / near; this.fz = dz / near; const v = (0.9 + this.phase * 0.25) * dt; if (near > 1.2) { this.x += this.fx * v; this.z += this.fz * v; } if (this.t <= 0) this.think(g, up); }
    else if (this.mode === 'receipt') { if (this.t > 0.35) { this.fx = dx / near; this.fz = dz / near; } if (this.t <= 0) { this.mode = 'lash'; this.t = 0.5; g.emit('managerLash', this); } }
    else if (this.mode === 'lash') { for (const h of up) { const ax = h.x - this.x, az = h.z - this.z, along = ax * this.fx + az * this.fz, off = Math.abs(ax * this.fz - az * this.fx); if (along > 0 && along < LASH && off < 0.55 && h.y < 0.7) this.bump(g, h, this); } if (this.t <= 0) this.rest(1.5); }
    else if (this.mode === 'sale' || this.mode === 'bell') { if (this.t <= 0) this.rest(1.3); }
    else if (this.mode === 'spun') { const a = g.time * 1.6; this.x = Math.max(1.5, Math.min(FLOOR.w - 1.5, this.x + Math.cos(a) * dt * 1.1)); this.z = Math.max(1.5, Math.min(FLOOR.d - 1.5, this.z + Math.sin(a) * dt * 1.1)); if (this.t <= 0) this.wrap(g); }
    else if (this.t <= 0) this.rest(0.8);
  }
  /** A dummy in a hurry catches on whatever is trailing. It goes back to its corner with a yard of him. */
  private snag(g: Game) {
    for (const f of this.staff) { if (f.timer > 0 || f.dazed > 0 || Math.hypot(f.x - this.x, f.z - this.z) > WIDE + 0.45) continue; const home = CORNERS[this.staff.indexOf(f)]; Object.assign(f, { x: home.x, z: home.z, timer: 2.6 }); this.wraps--; this.flash = 0.15; g.emit('managerSnag', this, this.wraps); if (this.wraps <= 0) { this.mode = 'spun'; this.t = SPUN; this.tags = []; g.emit('managerSpun', this); return; } }
  }
  private wrap(g: Game) { this.mode = 'rewrap'; this.t = 0.9; this.wraps = 1 + this.phase; g.emit('managerRewrap', this); }
  private rest(t: number) { this.mode = 'browse'; this.t = t + 0.9 - this.phase * 0.15; }
  private think(g: Game, up: Hero[]) {
    this.moves++; const m = this.moves % 3; if (m === 1) { this.mode = 'receipt'; this.t = 1.05; g.emit('managerWarn', this); }
    else if (m === 2) { this.mode = 'sale'; this.t = 1 + this.phase * 0.3; g.emit('managerSale', this); for (let i = 0; i < this.phase + 2; i++) { const h = up[i % up.length], a = i * 2.4 + this.moves; this.tags.push({ x: Math.max(0.8, Math.min(FLOOR.w - 0.8, h.x + Math.cos(a) * i * 0.95)), y: 0, z: Math.max(0.8, Math.min(FLOOR.d - 0.8, h.z + Math.sin(a) * i * 0.95)), t: 1.05 + i * 0.28 }); } }
    else { this.mode = 'bell'; this.t = 0.8; g.emit('managerBell', this); const extra = g.foes.filter(f => f.kind !== 'dummy').length; for (let i = extra; i < this.phase; i++) g.addFoe(i % 2 ? 'hat' : 'mummy', i % 2 ? { x: 7.5, y: 2.4, z: 0.9 } : { x: i ? 1.2 : 13.8, y: 0, z: 6.5 }, 1.2, i * 2); }
  }
  private bump(g: Game, h: Hero, p: Point) { if (h.safe > 0) return; g.hurt(h, h.x - p.x + 0.01, h.z - p.z); h.safe = 2.2; h.vx *= 1.4; h.vz *= 1.4; }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('managerHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; g.foes = g.foes.filter(f => f.kind === 'dummy'); for (const f of g.foes) f.asleep = true; g.shots = g.shots.filter(s => !s.enemy); this.tags = []; g.score += 10000; g.emit('bossDown', { x: this.x, y: 1.2, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; g.emit('recover', this); this.wrap(g); }
  }
}
