// Baroness Brayne: the finest mind in the galaxy, in a jar, on a throne, on legs. Nothing gets through the glass while the throne has power.
import type { Boss, Game, Point, Shot } from '../sim';
const CHUNK = 30, WIDE = 1.15;
/** Her laboratory floor, and how close to the edge she goes. */
export const LAB = { w: 15, d: 13, rim: 1.4 }, SHORTED = 5.6, DASH = 8.5, STRIKE = 1.05;
export class Brayne implements Boss {
  readonly max = 90; hp = 90; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 0; /** Charges through lightning she will think better of before the next one. She learns. */ private wary = 0; private lessons = 0;
  x = 11.5; readonly y = 0; z = 2.6; fx = -0.7; fz = 0.7; t = 2.6; mode: 'walk' | 'mark' | 'charge' | 'volley' | 'call' | 'storm' | 'short' | 'rise' = 'walk';
  /** Where the charge will end. */ goal = { x: 7.5, z: 6.5 }; /** The corner she backs off to. */ private lair = { x: 11.5, z: 2.6 }; /** Lightning on its way down. */ strikes: { x: number; z: number; t: number }[] = [];
  get open() { return this.mode === 'short'; }
  get tip() { return this.open ? 'Her fuse has gone! Shoot the jar!' : this.mode === 'mark' ? 'She’s about to charge!' : 'Get the lightning between you, or turn it on her!'; }
  marks() { return this.open ? [{ x: this.x, y: 1, z: this.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('The Baroness has coils, not levers'); }
  shot(g: Game, s: Shot) { if (Math.hypot(s.x - this.x, s.z - this.z) > WIDE || s.y > 3) return false; this.hit(g, s, s.power); return true; }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < WIDE + radius) this.hit(g, { x: this.x, y: 1.2, z: this.z }, n); }

  private keep() { this.x = Math.max(LAB.rim, Math.min(LAB.w - LAB.rim, this.x)); this.z = Math.max(LAB.rim, Math.min(LAB.d - LAB.rim, this.z)); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; const storm = g.storm!;
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    for (const s of this.strikes) { s.t -= dt; if (s.t <= 0) { g.emit('strike', { x: s.x, y: 0, z: s.z }); for (const h of g.standing()) if (Math.hypot(h.x - s.x, h.z - s.z) < 1 && h.y < 2) g.hurt(h, h.x - s.x + 0.01, h.z - s.z); } } this.strikes = this.strikes.filter(s => s.t > 0);
    if (!this.open && this.mode !== 'rise' && storm.touches(this.x, this.z, 0.75)) { this.mode = 'short'; this.t = SHORTED; this.strikes = []; storm.fuse = SHORTED + 2; g.emit('brayneShort', this); return; }
    const up = g.standing(), prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1;
    if (!this.open && this.mode !== 'charge') { this.fx = dx / near; this.fz = dz / near; }
    if (!this.open) for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < WIDE + 0.15 && h.y < 1.8) g.hurt(h, h.x - this.x, h.z - this.z);
    if (this.mode === 'walk') {
      const v = (1.25 + this.phase * 0.3) * dt, x = this.x, z = this.z; if (near > 1) { this.x += this.fx * v; this.z += this.fz * v; } this.keep(); if (storm.touches(this.x, this.z, 1)) { this.x = x; this.z = z; }   // she can see it perfectly well
      if (this.t <= 0) this.think(g, prey);
    } else if (this.mode === 'mark') { if (this.t > 0.3) { const l = Math.min(near + 2.4, 9); this.goal = { x: this.x + this.fx * l, z: this.z + this.fz * l }; this.goal.x = Math.max(LAB.rim, Math.min(LAB.w - LAB.rim, this.goal.x)); this.goal.z = Math.max(LAB.rim, Math.min(LAB.d - LAB.rim, this.goal.z)); } if (this.t <= 0) { if (this.wary > 0 && this.risky(g, this.goal)) { this.balk(g); return; } this.mode = 'charge'; this.t = 2; const l = Math.hypot(this.goal.x - this.x, this.goal.z - this.z) || 1; this.fx = (this.goal.x - this.x) / l; this.fz = (this.goal.z - this.z) / l; g.emit('brayneCharge', this); } }
    else if (this.mode === 'charge') { const l = Math.hypot(this.goal.x - this.x, this.goal.z - this.z); if (l < DASH * dt || this.t <= 0) this.rest(1.5); else { this.x += this.fx * DASH * dt; this.z += this.fz * DASH * dt; } }
    else if (this.mode === 'volley') { if (this.t <= 0) { g.emit('brayneVolley', this); const a = Math.atan2(this.fz, this.fx); for (let i = 0; i < 1 + this.phase; i++) { const q = a + (i - this.phase / 2) * 0.7; g.shots.push({ x: this.x, y: 0.6, z: this.z, vx: Math.cos(q) * 3.4, vy: 0, vz: Math.sin(q) * 3.4, life: 3.6, enemy: true, power: 1, size: 0, kind: 'thought' }); } this.rest(1.7); } }
    else if (this.mode === 'call') { if (this.t <= 0) { for (const i of [-1, 1]) if (g.foes.length < 4) g.addFoe('bat', { x: this.x + i, y: 2.4, z: this.z }, 0.8 + i * 0.4, i * 2); this.rest(1.6); } }
    else if (this.mode === 'storm') { if (this.t <= 0) { for (const h of up) this.strikes.push({ x: h.x, z: h.z, t: STRIKE }, { x: h.x + h.vx * 0.5, z: h.z + h.vz * 0.5, t: STRIKE + 0.3 }); for (let i = 0; i < 3; i++) this.strikes.push({ x: prey.x + Math.cos(this.moves + i * 2.1) * 2.6, z: prey.z + Math.sin(this.moves + i * 2.1) * 2.6, t: STRIKE + 0.15 * i }); this.rest(1.9); } }
    else if (this.mode === 'short') { if (this.t <= 0) this.rise(g); }
    else { const c = this.lair, l = Math.hypot(c.x - this.x, c.z - this.z); if (l > 0.2) { this.x += (c.x - this.x) / l * 6 * dt; this.z += (c.z - this.z) / l * 6 * dt; } if (this.t <= 0) this.rest(1.2); }
  }
  private rest(t: number) { this.mode = 'walk'; this.t = t - this.phase * 0.15; }
  private think(g: Game, prey: Point) {
    this.moves++; const turn = this.moves % 4; if (turn % 2 === 1 && this.wary > 0 && this.risky(g, prey)) { this.balk(g); return; }
    if (turn === 2) { this.mode = 'volley'; this.t = 0.7; g.emit('brainWarn', this); }
    else if (turn === 0 && this.phase > 1) { if (this.phase === 3 && this.moves % 8 >= 4) { this.mode = 'storm'; this.t = 0.8; g.emit('brayneStorm', this); } else { this.mode = 'call'; this.t = 0.8; g.emit('brayneCall', this); } }
    else { this.mode = 'mark'; this.t = 1.15 - this.phase * 0.1; this.goal = { x: prey.x, z: prey.z }; g.emit('brayneMark', this); }
  }
  /** Is there lightning between her and there? */
  private risky(g: Game, p: Point) { const x = p.x - this.x, z = p.z - this.z, n = Math.ceil(Math.hypot(x, z) / 0.3); for (let i = 1; i <= n; i++) if (g.storm!.touches(this.x + x * i / n, this.z + z * i / n, 0.75)) return true; return false; }
  /** Has a better idea. */
  private balk(g: Game) { this.wary--; if (this.phase === 3 && this.wary % 2) { this.mode = 'storm'; this.t = 0.8; g.emit('brayneStorm', this); } else { this.mode = 'volley'; this.t = 0.7; g.emit('brainWarn', this); } }
  /** Back in business: away to the corner furthest from everybody, with the generator turned the other way. */
  private rise(g: Game) {
    this.mode = 'rise'; this.t = 1.7; this.moves = 0; this.wary = Math.min(4, ++this.lessons); const up = g.standing(), far = (c: { x: number; z: number }) => Math.min(...up.map(h => Math.hypot(h.x - c.x, h.z - c.z)));
    this.lair = [[3, 2.6], [12, 2.6], [3, 10.4], [12, 10.4]].map(([x, z]) => ({ x, z })).reduce((a, b) => far(a) >= far(b) ? a : b); const s = g.storm!; s.fuse = 1.7;
    for (const q of s.coils) if (q.def.kind === 'source') while (q.dir !== (this.phase % 2 ? (this.lair.x > 7.5 ? '<' : '>') : (this.lair.z > 6.5 ? '^' : 'v'))) s.turn(q); g.emit('brayneRise', this);
  }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; if (!this.open) { g.emit('clang', p); return; }
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('brayneHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; for (const f of g.foes) g.damage(f, 9); g.shots = g.shots.filter(s => !s.enemy); this.strikes = []; g.storm!.fuse = 99; g.score += 8000; g.emit('bossDown', { x: this.x, y: 1.4, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; g.emit('recover', this); this.rise(g); }
  }
}
