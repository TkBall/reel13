// The Understudy. It knows every line, every jump and every punch. The only thing it cannot do is stop growing.
import type { HeroName } from '../heroes';
import type { Boss, Game, Hero, Point, Shot } from '../sim';
import { PEEP } from '../station';
const CHUNK = 24, WIDE = 0.6;
export const FLOOR = { w: 19, d: 16 }, MID = { x: FLOOR.w / 2, z: FLOOR.d / 2 }, LEAP = 0.95, LAND = 1.35, PICK = 6;
/** One of several people who all look like you. */
export interface Copy extends Point { fx: number; fz: number; real: boolean; gone: boolean }
export class Understudy implements Boss {
  readonly max = 72; hp = 72; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 1; private burst = 0; private rounds = 0;
  /** Whose part it has learned. */ who: HeroName = 'jet'; x = MID.x; y = 0; z = 3.4; fx = 0; fz = 1; t = 2; stride = 0;
  mode: 'duel' | 'aim' | 'fire' | 'crouch' | 'leap' | 'sow' | 'cast' | 'wilt' = 'duel'; copies: Copy[] = []; /** Where it is coming down. */ spot = { x: 0, z: 0 }; private from = { x: 0, z: 0 };
  get open() { return this.mode === 'wilt'; }
  get tip() { return this.open ? 'It’s wilting! Shoot it!' : this.mode === 'cast' ? 'Which one has the leaf?' : 'Dodge! It’ll split up soon'; }
  /** While there are several, it is not for the gun to say which. */
  marks() { return this.mode === 'cast' ? this.copies.filter(c => !c.gone).map(c => ({ x: c.x, y: 0.55, z: c.z })) : this.open ? [{ x: this.x, y: 0.55, z: this.z }] : []; }
  /** The leaf comes up now and then, on the right one only. */
  sprouting(time: number) { return time % 1.7 < PEEP; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers on this stage'); }
  shot(g: Game, s: Shot) {
    if (this.dead > 0 || s.y > this.y + 1.7) return false;
    if (this.mode === 'cast') { const c = this.copies.find(q => !q.gone && Math.hypot(s.x - q.x, s.z - q.z) < WIDE + s.size); if (!c) return false; this.choose(g, c); return true; }
    if (Math.hypot(s.x - this.x, s.z - this.z) > WIDE + s.size) return false; if (this.open) this.hit(g, s, s.power); else g.emit('studyBlock', { x: s.x, y: s.y, z: s.z }); return true;
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < WIDE + radius) this.hit(g, { x: this.x, y: 0.8, z: this.z }, n); }
  private choose(g: Game, c: Copy) {
    if (c.real) { this.x = c.x; this.z = c.z; this.copies = []; this.mode = 'wilt'; this.t = 5.6; g.emit('studyWilt', this); return; }
    c.gone = true; g.emit('studyWrong', c); const n = 5 + this.phase; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + c.x; this.spit(g, c, Math.cos(a), Math.sin(a), 4.6); }
  }
  private spit(g: Game, p: Point, x: number, z: number, v = 6.6) { g.shots.push({ x: p.x + x * 0.6, y: p.y + 0.55, z: p.z + z * 0.6, vx: x * v, vy: 0, vz: z * v, life: 2, enemy: true, power: 1, size: 0, kind: 'spit' }); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    const up = g.standing(); this.who = g.heroes[Math.min(g.heroes.length, this.phase) - 1].who; const prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1, look = () => { if (dx || dz) { this.fx = dx / near; this.fz = dz / near; } }, keep = (v: number, most: number) => Math.max(1, Math.min(most - 1, v));
    if (this.mode === 'duel') { look(); const v = (2.6 + this.phase * 0.35) * dt, side = Math.sin(g.time * 0.9 + this.moves * 2) > 0 ? 1 : -1, pull = Math.max(-1, Math.min(1, near - 4.6)); this.x = keep(this.x + (this.fx * pull - this.fz * side) * v, FLOOR.w); this.z = keep(this.z + (this.fz * pull + this.fx * side) * v, FLOOR.d); for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < 0.7 && h.y < 1) this.bump(g, h, this); if (this.t <= 0) this.think(g); }
    else if (this.mode === 'aim') { if (this.t > 0.18) look(); if (this.t <= 0) { this.mode = 'fire'; this.burst = 2 + this.phase; this.t = 0; } }
    else if (this.mode === 'fire') { if (this.t <= 0) { look(); this.spit(g, this, this.fx, this.fz); if (this.phase === 3) for (const a of [-0.3, 0.3]) this.spit(g, this, this.fx * Math.cos(a) - this.fz * Math.sin(a), this.fz * Math.cos(a) + this.fx * Math.sin(a)); g.emit('studyShoot', this); this.t = 0.3; if (--this.burst <= 0) this.rest(0.9); } }
    else if (this.mode === 'crouch') { if (this.t <= 0) { this.mode = 'leap'; this.t = LEAP; this.from = { x: this.x, z: this.z }; this.spot = { x: keep(prey.x, FLOOR.w), z: keep(prey.z, FLOOR.d) }; look(); g.emit('studyLeap', this); } }
    else if (this.mode === 'leap') { const k = Math.min(1, 1 - this.t / LEAP); this.x = this.from.x + (this.spot.x - this.from.x) * k; this.z = this.from.z + (this.spot.z - this.from.z) * k; this.y = Math.sin(k * Math.PI) * 2.6; if (k === 1) { this.y = 0; g.emit('studyLand', this); for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < LAND && h.y < 0.6) this.bump(g, h, this); this.rest(0.9); } }
    else if (this.mode === 'sow') { if (this.t <= 0) this.rest(0.9); }
    else if (this.mode === 'cast') { for (const c of this.copies) { const x = prey.x - c.x, z = prey.z - c.z, l = Math.hypot(x, z) || 1; c.fx = x / l; c.fz = z / l; } if (this.t <= 0) { for (const c of this.copies) if (!c.gone) this.spit(g, c, c.fx, c.fz); g.emit('studyShoot', this); if (++this.rounds > 1) { this.gather(); this.rest(0.8); } else this.deal(g); } }
    else if (this.t <= 0) { g.emit('studyRise', this); this.rest(0.7); }
  }
  private rest(t: number) { this.mode = 'duel'; this.t = t + 0.5 - this.phase * 0.12; }
  private gather() { const c = this.copies.find(q => q.real)!; this.x = c.x; this.z = c.z; this.copies = []; }
  /** Everybody take your places. */
  private deal(g: Game) { const n = 2 + this.phase, turn = g.time * 1.3, lucky = Math.floor(Math.abs(Math.sin(g.time * 12.9898 + this.moves)) * n); this.mode = 'cast'; this.t = PICK; this.copies = Array.from({ length: n }, (_, i) => { const a = turn + i / n * Math.PI * 2; const wide = Math.cos(a) * 2.9, deep = Math.sin(a) * 3.7; return { x: MID.x + deep + wide, y: 0, z: MID.z + deep - wide, fx: 0, fz: 1, real: i === lucky, gone: false }; }); g.emit('studySplit', { x: MID.x, y: 0, z: MID.z }); }
  private think(g: Game) {
    this.moves++; const m = this.moves % 4;
    if (m === 0) { this.rounds = 0; this.deal(g); }
    else if (m === 1 || m === 3 && this.phase > 1 && this.moves % 8 === 7) { this.mode = 'aim'; this.t = 0.7; g.emit('studyAim', this); }
    else if (m === 2) { this.mode = 'crouch'; this.t = 0.55; g.emit('studyAim', this); }
    else { this.mode = 'sow'; this.t = 0.9; g.emit('studySow', this); for (let i = g.foes.filter(f => f.kind === 'pod').length; i < this.phase; i++) g.addFoe('pod', { x: i % 2 ? 1.2 : FLOOR.w - 1.2, y: 0, z: i > 1 ? FLOOR.d - 1.4 : 3 }, 1.4 + i * 0.5, i * 2); }
  }
  private bump(g: Game, h: Hero, p: Point) { if (h.safe > 0) return; g.hurt(h, h.x - p.x + 0.01, h.z - p.z); h.safe = 2; }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('studyHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; g.foes = []; g.shots = g.shots.filter(s => !s.enemy); g.lobs = []; g.score += 10000; g.emit('bossDown', { x: this.x, y: 0.9, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; g.emit('recover', this); this.rest(1.1); }
  }
}
