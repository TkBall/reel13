// Selenia, Queen of the Spiders of the Moon. Eight elbows, no table manners, and skirts that nothing gets through from underneath.
import type { Boss, Foe, Game, Hero, Point, Shot } from '../sim';
const CHUNK = 30, WIDE = 1.15;
/** HIGH: how far off the floor she sits. EYE: how high you must be, feet first, to shoot over her skirts. */
export const FLOOR = { w: 17, d: 13 }, HIGH = 2.9, EYE = 1.1, JAB = 0.95, RING = 5.2, CRATERS = [{ x: 3, z: 3 }, { x: 14, z: 10 }];
export class Selenia implements Boss {
  readonly max = 90; hp = 90; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 0;
  x = 8.5; y = HIGH; z = 3.6; fx = 0; fz = 1; t = 2.4; mode: 'stalk' | 'raise' | 'spin' | 'weave' | 'call' | 'swoon' = 'stalk';
  /** Elbows on their way down. */ jabs: (Point & { t: number })[] = []; /** Rings in the dust. Be in the air when one arrives. */ rings: { x: number; z: number; r: number }[] = []; private craters: Foe[] = [];
  readonly open = true;
  get tip() { return this.mode === 'swoon' ? 'She’s seeing stars. More stars!' : 'Jump! Shoot her from up there!'; }
  marks() { return this.dead > 0 ? [] : [{ x: this.x, y: this.y + 0.1, z: this.z }]; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers in the throne room'); }
  shot(g: Game, s: Shot) {
    if (this.dead > 0 || Math.hypot(s.x - this.x, s.z - this.z) > WIDE + s.size || s.y < 1.6 || s.y > this.y + 1.7) return false; const l = Math.hypot(s.vx, s.vz) || 1;
    // Who fired it, and from how high? Trace it back to whoever is standing nearest the line it came along.
    const back = (h: Hero) => Math.abs((h.x - s.x) * s.vz - (h.z - s.z) * s.vx) / l, from = g.standing().sort((a, b) => back(a) - back(b))[0]; if (!from) return true; const y0 = s.y - s.vy / l * Math.hypot(from.x - s.x, from.z - s.z);
    if (y0 - 0.55 < EYE) g.emit('seleniaSkirt', { x: s.x, y: s.y, z: s.z }); else this.hit(g, s, s.power); return true;
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && p.y > EYE && Math.hypot(p.x - this.x, p.z - this.z) < WIDE + radius) this.hit(g, { x: this.x, y: this.y, z: this.z }, n); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; if (this.dead > 0) { this.dead -= dt; this.y = Math.max(0.4, this.y - dt * 1.4); if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    if (!this.craters.length) this.craters = CRATERS.map((c, i) => { const f = g.addFoe('crater', { x: c.x, y: 0, z: c.z }, 0, i); f.asleep = true; return f; });
    const up = g.standing(), prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1;
    for (const q of this.jabs) { q.t -= dt; if (q.t > 0) continue; g.emit('seleniaJab', q); for (const h of up) if (Math.hypot(h.x - q.x, h.z - q.z) < JAB && h.y < 1.4) this.bump(g, h, q); } this.jabs = this.jabs.filter(q => q.t > 0);
    for (const q of this.rings) { q.r += RING * dt; for (const h of up) if (h.y < 0.5 && Math.abs(Math.hypot(h.x - q.x, h.z - q.z) - q.r) < 0.3) this.bump(g, h, q as unknown as Point); } this.rings = this.rings.filter(q => q.r < 17);
    if (this.mode !== 'swoon') { this.fx = dx / near; this.fz = dz / near; for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < WIDE && h.y > this.y - 1.4 && h.y < this.y + 1.2) this.bump(g, h, this); }
    if (this.mode === 'stalk') { const v = (1 + this.phase * 0.25) * Math.max(-1, Math.min(1, near - 4.2)) * dt; this.x = Math.max(2.5, Math.min(FLOOR.w - 2.5, this.x + (this.fx * v - this.fz * dt * 0.7))); this.z = Math.max(2.5, Math.min(FLOOR.d - 2.5, this.z + (this.fz * v + this.fx * dt * 0.7))); if (this.t <= 0) this.think(g, up); }
    else if (this.mode === 'raise') { if (this.t <= 0) this.rest(1.2); }
    else if (this.mode === 'spin') { if (this.t <= 0) { this.rings.push({ x: this.x, z: this.z, r: 0.8 }); g.emit('seleniaRing', { x: this.x, y: 0, z: this.z }); if (--this.moreRings > 0) this.t = 0.95; else this.rest(1.5); } }
    else if (this.mode === 'weave' || this.mode === 'call') { if (this.t <= 0) this.rest(1.1); }
    else if (this.t <= 0) { g.emit('seleniaRise', this); this.rest(0.6); }
  }
  private moreRings = 0;
  private rest(t: number) { this.mode = 'stalk'; this.t = t + 0.7 - this.phase * 0.15; }
  private think(g: Game, up: Hero[]) {
    this.moves++; const m = this.moves % 4;
    if (m === 1 || m === 3 && this.phase === 1) { this.mode = 'raise'; this.t = 1.1 + this.phase * 0.4; g.emit('seleniaRaise', this); for (let i = 0; i < this.phase + 2; i++) { const h = up[i % up.length], k = i / (this.phase + 2); this.jabs.push({ x: h.x + (i ? Math.cos(i * 2.4 + this.moves) * 1.3 * k : 0) + h.vx * 0.25 * i * 0.4, y: 0, z: h.z + (i ? Math.sin(i * 2.4 + this.moves) * 1.3 * k : 0) + h.vz * 0.25 * i * 0.4, t: 0.95 + i * 0.34 }); } }
    else if (m === 2) { this.mode = 'spin'; this.t = 0.9; this.moreRings = this.phase; g.emit('seleniaSpin', this); }
    else if (m === 3) { this.mode = 'weave'; this.t = 0.9; g.emit('seleniaWeave', this); for (let i = 0; i < this.phase; i++) { const h = up[i % up.length], a = i * 2.1 + this.moves, x = Math.max(1, Math.min(FLOOR.w - 1, h.x + Math.cos(a) * i * 1.8)), z = Math.max(1, Math.min(FLOOR.d - 1, h.z + Math.sin(a) * i * 1.8)); g.lob(this, { x, y: 0, z }, 1.1, true); } }
    else { this.mode = 'call'; this.t = 0.9; g.emit('seleniaCall', this); for (let i = g.foes.filter(f => f.kind === 'spider').length; i < this.phase; i++) g.addFoe('spider', { x: i % 2 ? FLOOR.w - 1.5 : 1.5, y: 0, z: i > 1 ? 1.5 : FLOOR.d - 1.5 }, 1.4 + i * 0.5, i * 2); }
  }
  private bump(g: Game, h: Hero, p: { x: number; z: number }) { if (h.safe > 0) return; g.hurt(h, h.x - p.x + 0.01, h.z - p.z); h.safe = 2.2; h.vx *= 0.75; h.vz *= 0.75; }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('seleniaHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; g.foes = g.foes.filter(f => f.kind === 'crater'); g.shots = g.shots.filter(s => !s.enemy); this.jabs = []; this.rings = []; g.lobs = []; g.score += 10000; g.emit('bossDown', { x: this.x, y: this.y, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; this.mode = 'swoon'; this.t = 1.8; this.jabs = []; g.emit('recover', this); }
  }
}
