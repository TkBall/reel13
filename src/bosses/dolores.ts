// Dolores DeVane, fifty storeys in her stockinged feet. You cannot shoot her down. You can get her to tread on something.
import type { Boss, Game, Hero, Point, Shot } from '../sim';
const CHUNK = 20;
/** SHOE: how much floor one of them covers. HEEL: how near a live wire it has to come down. FACE: where her chin rests when she is on her knees. PALM: how wide a hand is, and how high you must jump to clear it. */
export const FLOOR = { w: 20, d: 17 }, SHOE = 1.45, HEEL = 1.3, FACE = { x: 3.4, z: 3.4 }, PALM = 0.9, OVER = 0.75, DOWN = 7.2, SETTLE = 6;
export class Dolores implements Boss {
  readonly max = 60; hp = 60; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 0; private left = 0;
  mode: 'loom' | 'aim' | 'stamp' | 'hop' | 'kneel' | 'reach' | 'sweep' | 'lift' = 'loom'; t = 2.4;
  /** Where the shoe is, or is going to be, and how high up. */ shoe = { x: 10, z: 8, y: 9 }; /** Which foot. */ foot: 0 | 1 = 0;
  /** A hand on its way across. along x at this z, or along z at this x. */ hand: { along: 'x' | 'z'; at: number; k: number; from: 1 | -1 } | null = null;
  get open() { return this.mode === 'kneel'; }
  get tip() { return this.dead > 0 ? 'She’s reading her contract!' : this.open ? 'She’s down! Shoot!' : 'Stand by a wire, then MOVE!'; }
  marks() { return this.open ? [{ x: FACE.x, y: 0.9, z: FACE.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers in this city'); }
  shot(g: Game, s: Shot) {
    if (this.dead > 0) return false; if (this.open && Math.hypot(s.x - FACE.x, s.z - FACE.z) < 1.5 + s.size) { this.hit(g, s, s.power); return true; }
    if ((this.mode === 'stamp' || this.mode === 'aim') && this.shoe.y < 2.4 && s.y > this.shoe.y && Math.hypot(s.x - this.shoe.x, s.z - this.shoe.z) < 1 + s.size) { g.emit('doloresShoe', { x: s.x, y: s.y, z: s.z }); return true; } return false;
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - FACE.x, p.z - FACE.z) < 1.5 + radius) this.hit(g, { x: FACE.x, y: 1.2, z: FACE.z }, n); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt;
    if (this.dead > 0) { const was = this.dead; this.dead -= dt; if (was > SETTLE - 2.6 && this.dead <= SETTLE - 2.6) g.emit('doloresSwat', { x: 6, y: 5, z: 4 }); if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    const up = g.standing(), prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], keep = (v: number, most: number) => Math.max(1, Math.min(most - 1, v)), s = this.shoe;
    if (this.mode === 'loom') { s.y = Math.min(9, s.y + dt * 9); if (this.t <= 0) this.think(g); }
    else if (this.mode === 'aim') {   // it follows you about, stops, and then you have a moment
      s.y += (4 - s.y) * Math.min(1, dt * 5); if (this.t > 0.42) { const x = keep(prey.x, FLOOR.w) - s.x, z = keep(prey.z, FLOOR.d) - s.z, l = Math.hypot(x, z) || 1, v = Math.min(l, 7 * dt); s.x += x / l * v; s.z += z / l * v; }
      if (this.t <= 0) { this.mode = 'stamp'; this.t = 0.85; s.y = 0; this.land(g, up); }
    }
    else if (this.mode === 'stamp') { if (this.t <= 0) { if (--this.left > 0) this.aim(g, 0.95); else this.rest(1.1); } }
    else if (this.mode === 'hop') { s.y = 1.6 + Math.abs(Math.sin(this.t * 9)) * 0.8; if (this.t <= 0) { this.mode = 'kneel'; this.t = DOWN; g.emit('doloresKneel', { x: FACE.x, y: 0, z: FACE.z }); for (const h of up) if (Math.hypot(h.x - FACE.x, h.z - FACE.z) < 1.7) this.bump(g, h, FACE); } }
    else if (this.mode === 'kneel') { s.y = Math.min(9, s.y + dt * 9); if (this.t <= 0) { g.emit('doloresRise', { x: FACE.x, y: 1, z: FACE.z }); this.rest(0.8); } }
    else if (this.mode === 'reach') { if (this.t <= 0) { this.mode = 'sweep'; g.emit('doloresSweep', this.palm()); } }
    else if (this.mode === 'sweep') { const q = this.hand!; q.k += dt / (1.75 - this.phase * 0.15); const p = this.palm(); for (const h of up) if (Math.abs(h.x - p.x) < (q.along === 'x' ? 0.6 : PALM) && Math.abs(h.z - p.z) < (q.along === 'x' ? PALM : 0.6) && h.y < OVER) this.bump(g, h, { x: p.x - (q.along === 'x' ? q.from : 0), z: p.z - (q.along === 'z' ? q.from : 0) }); g.city!.blast(g, { x: p.x, y: 0.5, z: p.z }, 0.7, 9); if (q.k >= 1) { this.hand = null; if (--this.left > 0) this.reach(g, prey); else this.rest(0.9); } }
    else if (this.t <= 0) { g.emit('doloresThrow', { x: 2, y: 6, z: 2 }); for (let i = 0; i < 1 + this.phase; i++) { const h = up[i % up.length]; g.lob({ x: 1, y: 7, z: 1 }, { x: keep(h.x + (i ? Math.cos(i * 2.4) * 2.3 : 0), FLOOR.w), y: 0, z: keep(h.z + (i ? Math.sin(i * 2.4) * 2.3 : 0), FLOOR.d) }, 1.15 + i * 0.22); } this.rest(1.4); }
  }
  /** Where the middle of the hand is just now. */
  palm(): Point { const q = this.hand!, k = q.from > 0 ? q.k : 1 - q.k, long = q.along === 'x' ? FLOOR.w : FLOOR.d, at = -1 + k * (long + 2); return q.along === 'x' ? { x: at, y: 0, z: q.at } : { x: q.at, y: 0, z: at }; }
  private land(g: Game, up: Hero[]) {
    const s = this.shoe; g.emit('doloresStamp', { x: s.x, y: 0, z: s.z }); for (const h of up) if (Math.hypot(h.x - s.x, h.z - s.z) < SHOE && h.y < 1.6) this.bump(g, h, s); for (const f of g.foes) if (f.kind !== 'plane' && Math.hypot(f.x - s.x, f.z - s.z) < SHOE) g.damage(f, 9); g.city!.blast(g, { x: s.x, y: 0, z: s.z }, SHOE, 9);
    const w = g.city!.touching(s.x, s.z, 0, HEEL); if (!w) return; g.city!.trip(w); this.mode = 'hop'; this.t = 1.5; this.left = 0; g.emit('doloresShock', { x: s.x, y: 1, z: s.z });
  }
  private rest(t: number) { this.mode = 'loom'; this.t = t + 0.6 - this.phase * 0.15; this.hand = null; }
  private aim(g: Game, t: number) { this.mode = 'aim'; this.t = t; this.foot = this.foot ? 0 : 1; g.emit('doloresAim', { x: this.shoe.x, y: 0, z: this.shoe.z }); }
  private reach(g: Game, p: Point) { const along = this.moves % 2 ? 'x' : 'z', from = Math.sin(g.time * 7) > 0 ? 1 : -1; this.mode = 'reach'; this.t = 0.95 - this.phase * 0.08; this.hand = { along, at: Math.max(1, Math.min((along === 'x' ? FLOOR.d : FLOOR.w) - 1, along === 'x' ? p.z : p.x)), k: 0, from }; g.emit('doloresReach', this.palm()); }
  private think(g: Game) {
    const m = this.moves++ % 4, up = g.standing(), prey = up[Math.floor(g.time / 6) % up.length]; if (this.phase > 1 && !g.foes.some(f => f.kind === 'plane')) g.addFoe('plane', { x: FLOOR.w - 1, y: 3, z: 1 }, 2, this.moves);
    if (m === 0 || m === 2) { this.left = this.phase + 1; this.shoe = { x: prey.x, z: prey.z, y: 9 }; this.aim(g, 1.5); }
    else if (m === 1) { this.left = this.phase > 2 ? 2 : 1; this.reach(g, prey); }
    else { this.mode = 'lift'; this.t = 1; g.emit('doloresLift', { x: 2, y: 3, z: 2 }); }
  }
  private bump(g: Game, h: Hero, p: { x: number; z: number }) { if (h.safe > 0) return; g.hurt(h, h.x - p.x + 0.01, h.z - p.z); h.safe = 2; }
  private hit(g: Game, p: Point, n: number) {
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('doloresHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = SETTLE; this.mode = 'kneel'; g.foes = []; g.shots = g.shots.filter(s => !s.enemy); g.lobs = []; g.score += 10000; g.emit('bossDown', { x: FACE.x, y: 2, z: FACE.z }); g.emit('doloresPay', { x: FACE.x, y: 2, z: FACE.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; g.emit('recover', { x: FACE.x, y: 1, z: FACE.z }); this.rest(1.2); }
  }
}
