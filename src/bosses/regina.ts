// Tyrannosaurus Regina. Shots tickle. What she minds is being hit in the ankles by three tons of somebody else's dinner.
import type { Boss, Game, Hero, Point, Shot } from '../sim';
const CHUNK = 30, LUNGE = 11, WIDE = 1.15;
export const NEST = { w: 15, d: 13, rim: 1.6 }, FLOORED = 5.4, SWEEP = 2.7;
export class Regina implements Boss {
  readonly max = 90; hp = 90; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 0; private seed = 0;
  x = 7.5; z = 2.6; fx = 0; fz = 1; t = 2.6; mode: 'stalk' | 'mark' | 'lunge' | 'wind' | 'roar' | 'floored' | 'rise' = 'stalk'; /** Where the lunge ends. */ goal = { x: 7.5, z: 6 };
  get open() { return this.mode === 'floored'; }
  get tip() { return this.open ? 'She’s down! Everything you’ve got!' : this.mode === 'mark' ? 'She’s going to lunge!' : this.mode === 'wind' ? 'The tail! Jump!' : 'Make a club-tail run her over!'; }
  marks() { return this.open ? [{ x: this.x, y: 0.9, z: this.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers in a nest'); }
  shot(g: Game, s: Shot) { if (Math.hypot(s.x - this.x, s.z - this.z) > WIDE || s.y > 3) return false; this.hit(g, s, s.power); return true; }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < WIDE + radius) this.hit(g, { x: this.x, y: 1, z: this.z }, n); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    const up = g.standing(); if (!up.length) return; const ram = g.foes.find(f => f.kind === 'tank' && f.charging && Math.hypot(f.x - this.x, f.z - this.z) < 1.7);
    if (ram && !this.open && this.mode !== 'rise') { ram.charging = false; ram.air = true; ram.timer = 1.6; this.mode = 'floored'; this.t = FLOORED; g.emit('reginaDown', { x: this.x, y: 0, z: this.z }); return; }
    const prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1;
    if (this.mode === 'stalk') {
      this.fx = dx / near; this.fz = dz / near; const v = near > 2.4 ? (1.5 + this.phase * 0.3) * dt : 0; Object.assign(this, this.keep(this.x + this.fx * v, this.z + this.fz * v)); this.bump(g);
      if (this.t <= 0) { this.moves++; if (near < SWEEP) { this.mode = 'wind'; this.t = 0.75; g.emit('reginaWind', this.at()); } else if (this.phase > 1 && this.moves % 3 === 0) { this.mode = 'roar'; this.t = 0.9; g.emit('reginaRoar', this.at()); } else { this.mode = 'mark'; this.t = 0.95 - this.phase * 0.08; g.emit('reginaMark', this.at()); } }
    } else if (this.mode === 'mark') { if (this.t > 0.3) { this.fx = dx / near; this.fz = dz / near; this.goal = this.keep(this.x + this.fx * (near + 1.6), this.z + this.fz * (near + 1.6)); } if (this.t <= 0) { this.mode = 'lunge'; this.t = 1.2; g.emit('reginaLunge', this.at()); } }
    else if (this.mode === 'lunge') { const x = this.goal.x - this.x, z = this.goal.z - this.z, l = Math.hypot(x, z); if (l < 0.2 || this.t <= 0) this.rest(1.3); else { const v = Math.min(l, LUNGE * dt); this.x += x / l * v; this.z += z / l * v; this.bump(g); } }
    else if (this.mode === 'wind') { if (this.t <= 0) { g.emit('reginaSweep', this.at()); for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < SWEEP && h.y < 0.45 && h.safe <= 0) this.bite(g, h); this.rest(2); } }
    else if (this.mode === 'roar') { if (this.t <= 0) { for (let i = 0; i < 2 + this.phase; i++) { const h = up[i % up.length], a = ++this.seed * 2.4, p = this.keep(h.x + Math.cos(a) * i * 0.8, h.z + Math.sin(a) * i * 0.8); g.lob({ x: p.x, y: 7, z: p.z }, { x: p.x, y: 0, z: p.z }, 1 + i * 0.16); } if (this.phase > 2 && g.foes.filter(f => f.kind === 'raptor').length < 2) g.addFoe('raptor', { x: this.x, y: 0, z: this.z }, 1.2, this.seed); this.rest(1.2); } }
    else if (this.t <= 0) { if (this.open) { this.mode = 'rise'; this.t = 1.1; g.emit('reginaRise', this.at()); } else this.rest(0.4); }
  }
  private at() { return { x: this.x, y: 0, z: this.z }; }
  private rest(t: number) { this.mode = 'stalk'; this.t = t - this.phase * 0.1; }
  private keep(x: number, z: number) { return { x: Math.max(NEST.rim, Math.min(NEST.w - NEST.rim, x)), z: Math.max(NEST.rim, Math.min(NEST.d - NEST.rim, z)) }; }
  /** One bite at a time, then room to run. */
  private bump(g: Game) { for (const h of g.standing()) if (h.safe <= 0 && Math.hypot(h.x - this.x, h.z - this.z) < WIDE && h.y < 2) this.bite(g, h); }
  private bite(g: Game, h: Hero) { g.hurt(h, h.x - this.x + 0.01, h.z - this.z); h.safe = 2.4; h.vx *= 1.7; h.vz *= 1.7; }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; if (!this.open) { this.flash = 0.04; g.emit('clang', { x: p.x, y: p.y - 0.3, z: p.z }); return; } this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('reginaHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; for (const f of g.foes) g.damage(f, 9); g.shots = g.shots.filter(s => !s.enemy); g.lobs = []; g.score += 9500; g.emit('bossDown', { x: this.x, y: 1.2, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; this.mode = 'rise'; this.t = 1.1; g.emit('recover', this.at()); }
  }
}
