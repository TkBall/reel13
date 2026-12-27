// Mr. Grin. The one on the knee is in charge. The big fellow in front is only there to be shot at.
import type { Boss, Game, Hero, Point, Shot } from '../sim';
const CHUNK = 28, WIDE = 1.25, HOPS = 0.75;
export const RING = { w: 15, d: 13 }, SPOTS = [{ x: 7.5, z: 3.5 }, { x: 11.5, z: 6.5 }, { x: 7.5, z: 9.5 }, { x: 3.5, z: 6.5 }], REEL = 4.8, SLAM = 1.5;
/** How many bounced shots, or how hard, before he drops the puppet. */
const NERVE = 8;
export class Grin implements Boss {
  readonly max = 84; hp = 84; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 0; nerve = NERVE; at = 0; from = SPOTS[0]; hop = 0;
  x = 7.5; y = 0; z = 3.5; fx = 0; fz = 1; t = 2.6; mode: 'sit' | 'mark' | 'juggle' | 'laugh' | 'hop' | 'reeling' | 'rise' = 'sit'; /** Where the big hands are coming down. */ hands: (Point & { t: number })[] = [];
  get open() { return this.mode === 'reeling'; }
  get tip() { return this.open ? 'He’s dropped the puppet! Shoot him!' : 'The puppet stops everything. Bounce shots round it!'; }
  marks() { return this.open ? [{ x: this.x, y: 0.8, z: this.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers in a sideshow'); }
  shot(g: Game, s: Shot) {
    if (this.mode === 'hop' || Math.hypot(s.x - this.x, s.z - this.z) > WIDE || s.y > 3) return false; if (this.open) { this.hit(g, s, s.power); return true; } if (this.dead > 0) return true;
    if (!s.bounced) { g.emit('clang', { x: s.x, y: s.y - 0.3, z: s.z }); return true; } this.flash = 0.1; this.nerve -= s.power; g.emit('grinCrack', s); if (this.nerve <= 0) { this.mode = 'reeling'; this.t = REEL; this.hands = []; g.emit('grinOpen', this); } return true;
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < WIDE + radius) this.hit(g, { x: this.x, y: 1, z: this.z }, n); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    const up = g.standing(), prey: Point = g.lure ?? up[Math.floor(g.time / 5) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1; if (!this.open) { this.fx = dx / near; this.fz = dz / near; }
    for (const q of this.hands) { q.t -= dt; if (q.t > 0) continue; g.emit('grinSlam', q); for (const h of up) if (Math.hypot(h.x - q.x, h.z - q.z) < SLAM && h.y < 0.6) this.bump(g, h, q); } this.hands = this.hands.filter(q => q.t > 0);
    if (this.mode !== 'hop' && !this.open) for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < WIDE && h.y < 2) this.bump(g, h, this);
    if (this.mode === 'sit') { if (this.t <= 0) this.think(g, up); }
    else if (this.mode === 'mark') { if (this.t <= 0) this.rest(1.1); }
    else if (this.mode === 'juggle') { if (this.t <= 0) { g.emit('grinJuggle', this); const n = 2 + this.phase, a = Math.atan2(this.fz, this.fx); for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * 0.34; g.shots.push({ x: this.x + Math.cos(q) * 1.3, y: 0.55, z: this.z + Math.sin(q) * 1.3, vx: Math.cos(q) * 5, vy: 0, vz: Math.sin(q) * 5, life: 2.4, enemy: true, power: 1, size: 0, kind: 'spit' }); } this.rest(1.4); } }
    else if (this.mode === 'laugh') { if (this.t <= 0) { for (let i = g.foes.length; i < this.phase; i++) g.addFoe('balloon', { x: this.x + (i % 2 ? 1.6 : -1.6), y: 1.6, z: this.z }, 1, i * 2); if (this.phase > 2) for (const m of g.hall!.mirrors) { g.hall!.turn(m); g.emit('mirrorTurn', { x: m.x, y: 0.8, z: m.z }); } this.rest(1.2); } }
    else if (this.mode === 'hop') { this.hop = Math.min(1, this.hop + dt / HOPS); const to = SPOTS[this.at], k = this.hop; this.x = this.from.x + (to.x - this.from.x) * k; this.z = this.from.z + (to.z - this.from.z) * k; this.y = Math.sin(k * Math.PI) * 2.6; if (k === 1) { this.y = 0; g.emit('grinHop', this); for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < SLAM + 0.3 && h.y < 0.6) this.bump(g, h, this); this.rest(1.6); } }
    else if (this.t <= 0) { if (this.open) { this.mode = 'rise'; this.t = 0.9; this.nerve = NERVE + this.phase; g.emit('grinRise', this); } else this.leap(); }
  }
  private rest(t: number) { this.mode = 'sit'; this.t = t - this.phase * 0.12; }
  private leap() { this.mode = 'hop'; this.hop = 0; this.from = SPOTS[this.at]; this.at = (this.at + 1 + this.moves % 3) % 4; }
  private think(g: Game, up: Hero[]) { this.moves++; const m = this.moves % 4; if (m === 1) { this.mode = 'mark'; this.t = 1.1 + this.phase * 0.25; g.emit('grinMark', this); for (let i = 0; i < this.phase + 1; i++) { const h = up[i % up.length], a = i * 2.3 + this.moves; this.hands.push({ x: Math.max(0.8, Math.min(RING.w - 0.8, h.x + Math.cos(a) * i * 1.1)), y: 0, z: Math.max(0.8, Math.min(RING.d - 0.8, h.z + Math.sin(a) * i * 1.1)), t: 1 + i * 0.32 }); } } else if (m === 2) { this.mode = 'juggle'; this.t = 0.8; } else if (m === 3) { this.mode = 'laugh'; this.t = 0.9; g.emit('grinLaugh', this); } else { this.leap(); g.emit('grinTurn', this); } }
  private bump(g: Game, h: Hero, p: Point) { if (h.safe > 0) return; g.hurt(h, h.x - p.x + 0.01, h.z - p.z); h.safe = 2.2; h.vx *= 1.5; h.vz *= 1.5; }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('grinHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; for (const f of g.foes) g.damage(f, 9); g.shots = g.shots.filter(s => !s.enemy); this.hands = []; g.score += 10000; g.emit('bossDown', { x: this.x, y: 1.2, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; this.nerve = NERVE + this.phase; this.mode = 'rise'; this.t = 0.9; g.emit('recover', this); }
  }
}
