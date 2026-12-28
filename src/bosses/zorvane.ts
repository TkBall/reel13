// Emperor Zorvane, in his own picture at last. Nothing touches him until he is in the wrong one.
import type { Boss, Game, Hero, Point, Shot } from '../sim';
import type { Film } from '../films';
const CHUNK = 44;
export const FLOOR = { w: 22, d: 18 }, /** How high the throne flies. */ HIGH = 3, /** How big he makes himself. */ BIG = 2.5, SHOCK = 6.5, RING = 7.5, LANE = 0.8, TRIPPED = 4.6, SETTLE = 7;
/** The film that ruins each act for him. */
export const RUIN: Record<number, Film> = { 1: 'moon', 2: 'city', 3: 'ice' };
/** How long he puts up with it before he cuts back to a film he likes. */
const CUT: Record<number, number> = { 1: 11, 2: 5.5, 3: 15 };
type Mode = 'reign' | 'order' | 'ray' | 'grow' | 'stride' | 'lift' | 'flee' | 'stalk' | 'coil' | 'lunge' | 'slip' | 'trip' | 'last';
export class Zorvane implements Boss {
  readonly max = CHUNK * 3; hp = CHUNK * 3; phase = 1; flash = 0; dead = 0; mode: Mode = 'reign'; t = 2.2; x = 11; y = HIGH; z = 5; /** Which way he faces. */ fx = 0; fz = 1; /** 1 is life size. */ size = 1; private chunk = CHUNK; private moves = 0; private bump = 0;
  /** A lane he is about to burn, and then does. */ ray: { along: 'x' | 'z'; at: number; warn: number; on: number } | null = null; /** What a big foot sends across the floor. */ rings: { x: number; z: number; r: number }[] = [];
  get burning() { return !!this.ray && this.ray.on > 0; }
  /** Showing the film he least wants to be in. */
  ruined(g: Game) { return g.films!.film === RUIN[this.phase]; }
  get open() { return this.mode === 'trip' || this.mode === 'flee' || this.weightless; }
  private weightless = false; private warned = false;
  get tip() { if (this.dead > 0) return 'Mind the CAPE!'; if (this.phase === 1) return this.weightless ? 'You can jump up there now! Shoot him!' : 'He’s too high! Which film lets you JUMP?'; if (this.phase === 2) return this.mode === 'flee' ? 'Look how small he is! Stamp on him!' : 'He’s a giant! Which film makes YOU one?'; return this.mode === 'trip' ? 'He tripped! Let him have it!' : this.warned ? 'Now make him LUNGE!' : 'He never misses a step! Which film is SLIPPERY?'; }
  marks() { return this.open ? [{ x: this.x, y: this.phase === 1 ? this.y : 0.7, z: this.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers in the throne room'); }
  shot(g: Game, s: Shot) {
    if (this.dead > 0) return false; const wide = this.phase === 1 ? 1.1 : 0.55 * this.size, low = this.phase === 1 ? this.y - 0.75 : 0, high = this.phase === 1 ? this.y + 1.2 : 1.7 * this.size; if (Math.hypot(s.x - this.x, s.z - this.z) > wide + s.size || s.y < low || s.y > high) return false;
    if (this.open) this.hit(g, s, s.power); else g.emit('zorShield', { x: s.x, y: s.y, z: s.z }); return true;
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.dead <= 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < radius + 0.6) this.hit(g, { x: this.x, y: this.y + 0.6, z: this.z }, n); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; this.bump -= dt; const ruined = this.ruined(g), films = g.films!; this.warned = this.phase === 3 && ruined; this.weightless = this.phase === 1 && ruined;
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    const up = g.standing(), prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, l = Math.hypot(dx, dz) || 1, k = dx / l, m = dz / l;
    if (ruined && films.since > CUT[this.phase] && films.count <= 0 && this.mode !== 'trip' && this.mode !== 'slip') { g.emit('zorCut', this.here()); films.thread(g, this.here(), films.def.order[0]); }
    this.burn(g, dt, up); this.shake(g, dt, up);
    if (this.phase === 1) this.reign(g, dt, prey, k, m, l); else if (this.phase === 2) this.loom(g, dt, k, m, l, up, ruined); else this.duel(g, dt, k, m, l, up, ruined);
  }
  private here(): Point { return { x: this.x, y: this.y, z: this.z }; }
  private go(vx: number, vz: number, dt: number, edge = 1.2) { this.x = Math.max(edge, Math.min(FLOOR.w - 0.8, this.x + vx * dt)); this.z = Math.max(edge, Math.min(FLOOR.d - 0.8, this.z + vz * dt)); }
  // ---------- Act one: the throne ----------
  private reign(g: Game, dt: number, prey: Point, k: number, m: number, l: number) {
    const v = this.weightless ? 0.9 : 1.2, a = g.time * 0.75; this.fx = k; this.fz = m; this.y += (HIGH + Math.sin(g.time * 1.7) * 0.12 - this.y) * Math.min(1, dt * 3); this.go((11 + Math.cos(a) * 6.5 - this.x) * v, (8.5 + Math.sin(a) * 4.5 - this.z) * v, dt);
    if (this.t > 0) return; const n = this.moves++ % 3;
    if (n === 0) { this.volley(g, prey, l, this.weightless ? 5 : 3); this.t = this.weightless ? 1.6 : 2; } else if (n === 1) { this.lane(g, prey); this.t = 2; } else { this.call(g, 1); this.t = 1.6; }
  }
  /** Lines, delivered at speed. */
  private volley(g: Game, prey: Point, l: number, n: number) { g.emit('zorOrder', this.here()); const y = this.y + 0.7; for (let i = 0; i < n; i++) { const a = Math.atan2(prey.z - this.z, prey.x - this.x) + (i - (n - 1) / 2) * 0.3; g.shots.push({ x: this.x + Math.cos(a) * 0.6, y, z: this.z + Math.sin(a) * 0.6, vx: Math.cos(a) * 6.2, vy: (prey.y + 0.5 - y) / l * 6.2, vz: Math.sin(a) * 6.2, life: 3, enemy: true, power: 1, size: 0, kind: 'spit' }); } }
  private lane(g: Game, prey: Point) { const along = this.moves % 2 ? 'x' : 'z'; this.ray = { along, at: along === 'x' ? prey.z : prey.x, warn: 1, on: 0 }; g.emit('zorRayWarn', this.here()); }
  private burn(g: Game, dt: number, up: Hero[]) { const r = this.ray; if (!r) return; if (r.warn > 0) { r.warn -= dt; if (r.warn <= 0) { r.on = 0.7; g.emit('zorRay', this.here()); } return; } r.on -= dt; for (const h of up) if (Math.abs((r.along === 'x' ? h.z : h.x) - r.at) < LANE) g.hurt(h, r.along === 'x' ? 0 : h.x - r.at + 0.01, r.along === 'x' ? h.z - r.at + 0.01 : 0); if (r.on <= 0) this.ray = null; }
  private call(g: Game, most: number) { if (g.foes.filter(f => f.kind === 'usher').length >= most) return; g.emit('zorCall', this.here()); const far = g.standing()[0].x < FLOOR.w / 2 ? FLOOR.w - 2 : 2; g.addFoe('usher', { x: far, y: 3, z: 2.5 }, 1.6, this.moves); }
  // ---------- Act two: the colossus ----------
  private loom(g: Game, dt: number, k: number, m: number, l: number, up: Hero[], ruined: boolean) {
    this.size += ((ruined ? 0.85 : BIG) - this.size) * Math.min(1, dt * 3); this.y = 0;
    if (this.mode === 'grow') { if (this.t <= 0) { this.mode = 'stride'; this.t = 0.5; } return; }
    if (ruined && this.mode !== 'flee') { this.mode = 'flee'; this.t = 2; g.emit('zorShrink', this.here()); } if (!ruined && this.mode === 'flee') { this.mode = 'stride'; this.t = 0.9; g.emit('zorGrow', this.here()); }
    if (this.mode === 'flee') {   // away from you, and round the furniture
      const cx = 11 - this.x, cz = 9 - this.z, near = Math.max(0, 1 - l / 7), tx = -k * near * 1.6 - m * 0.7 + cx * 0.09, tz = -m * near * 1.6 + k * 0.7 + cz * 0.09, q = Math.hypot(tx, tz) || 1; this.fx = tx / q; this.fz = tz / q; this.go(this.fx * 4.1, this.fz * 4.1, dt); if (this.t <= 0) { this.t = 1.7; this.volley(g, { x: this.x + k * l, y: 0, z: this.z + m * l }, l, 3); }
      for (const h of up) if (this.bump <= 0 && !h.grounded && h.vy < 0 && h.y > 0.35 && h.y < 1.5 && Math.hypot(h.x - this.x, h.z - this.z) < 0.95) { this.bump = 0.7; h.vy = 9; h.safe = Math.max(h.safe, 0.5); g.emit('zorBonk', this.here()); this.hit(g, { x: this.x, y: 1, z: this.z }, 9); return; } return;
    }
    this.fx = k; this.fz = m; for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < 0.5 * this.size && h.y < 4) g.hurt(h, h.x - this.x + 0.01, h.z - this.z);
    if (this.mode === 'stride') { if (Math.floor(g.time / 0.6) !== Math.floor((g.time - dt) / 0.6)) g.emit('zorStep', this.here()); this.go(k * 2, m * 2, dt, 1.8); if (this.t <= 0) { if (this.moves++ % 4 === 3) { this.call(g, 1); this.t = 0.8; } else { this.mode = 'lift'; this.t = 0.75; } } return; }
    if (this.t <= 0) { this.mode = 'stride'; this.t = 1.9; this.rings.push({ x: this.x + k * 1.2, z: this.z + m * 1.2, r: 0.5 }); g.emit('zorStomp', { x: this.x + k * 1.2, y: 0, z: this.z + m * 1.2 }); }
  }
  /** A ripple in the carpet. Jump it. */
  private shake(g: Game, dt: number, up: Hero[]) { for (const q of this.rings) { q.r += SHOCK * dt; for (const h of up) if (h.y < 0.45 && Math.abs(Math.hypot(h.x - q.x, h.z - q.z) - q.r) < 0.35) g.hurt(h, h.x - q.x + 0.01, h.z - q.z); } this.rings = this.rings.filter(q => q.r < RING); }
  // ---------- Act three: the duel ----------
  private duel(g: Game, dt: number, k: number, m: number, l: number, up: Hero[], ruined: boolean) {
    this.size += (1 - this.size) * Math.min(1, dt * 4); this.y = 0; const touch = (reach: number) => { for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < reach && h.y < 1.5) g.hurt(h, h.x - this.x + 0.01, h.z - this.z); };
    if (this.mode === 'stalk') { this.fx = k; this.fz = m; const pull = Math.max(-1.5, Math.min(2.8, (l - 4) * 1.6)); this.go(k * pull - m * 1.4, m * pull + k * 1.4, dt); touch(0.7); if (this.t > 0) return; const n = this.moves++ % 4; if (n === 1) { this.volley(g, { x: this.x + k * l, y: 0, z: this.z + m * l }, l, 5); this.t = 1.5; } else if (n === 3) { this.call(g, 1); this.lane(g, up[0]); this.t = 1.7; } else { this.mode = 'coil'; this.t = 0.7; g.emit('zorLunge', this.here()); } return; }
    if (this.mode === 'coil') { if (this.t > 0.16) { this.fx = k; this.fz = m; } if (this.t <= 0) { this.mode = 'lunge'; this.t = 0.6; g.emit('zorSwish', this.here()); } return; }
    if (this.mode === 'lunge' || this.mode === 'slip') {
      const v = 12.5, x = this.x, z = this.z; this.go(this.fx * v, this.fz * v, dt); touch(0.95); const wall = Math.hypot(this.x - x, this.z - z) < v * dt * 0.8;
      if (this.mode === 'slip') { if (wall || this.t <= 0) { this.mode = 'trip'; this.t = TRIPPED; g.emit('zorTrip', this.here()); } } else if (this.t <= 0 || wall) { if (ruined) { this.mode = 'slip'; this.t = 0.55; g.emit('zorSlip', this.here()); } else { this.mode = 'stalk'; this.t = 1.1; } } return;
    }
    if (this.t <= 0) { this.mode = 'stalk'; this.t = 0.9; g.emit('zorUp', this.here()); }
  }
  private hit(g: Game, p: Point, n: number) {
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('zorHit', p); if (this.chunk > 0 && this.hp > 0) return;
    this.rings = []; this.ray = null; g.shots = g.shots.filter(s => !s.enemy); const at = this.here();
    if (this.phase === 3) { this.hp = 0; this.dead = SETTLE; this.mode = 'last'; g.foes = []; g.score += 25000; g.emit('bossDown', at); g.emit('zorLast', at); return; }
    this.chunk = CHUNK; this.phase++; this.hp = CHUNK * (4 - this.phase); this.moves = 0; g.emit('recover', at); g.emit('zorNext', at, this.phase); this.mode = this.phase === 2 ? 'grow' : 'stalk'; this.t = 1.8; this.y = 0; if (this.phase === 2) g.emit('zorGrow', at);
    if (g.films!.count <= 0) g.films!.thread(g, at, g.films!.def.order[0]);
  }
}
