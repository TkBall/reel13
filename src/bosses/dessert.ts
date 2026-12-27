// The Big Dessert: nine hundred servings of jelly that nobody finished. Shots go straight in and stay there, unless it is frozen.
import type { Boss, Game, Hero, Point, Shot } from '../sim';
import { CHILL } from '../ooze';
const CHUNK = 32, GRAVITY = 20;
/** The car park, and how close to the edge it goes. */
export const LOT = { w: 15, d: 13, rim: 1.7 }, FROZEN = 5.2, WIDE = 1.35, SPLAT = 2.1;
export class Dessert implements Boss {
  readonly max = 96; hp = 96; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK; private moves = 0; private hops = 0; private vy = 0; private wise = 0;
  x = 7.5; y = 0; z = 3; fx = 0; fz = 1; t = 3.4; mode: 'sit' | 'crouch' | 'jump' | 'spit' | 'frozen' | 'wobble' = 'sit'; /** Where it is going to land. */ goal = { x: 7.5, z: 6.5 };
  get open() { return this.mode === 'frozen'; }
  get tip() { return this.open ? 'It’s set solid! Smash it!' : this.mode === 'crouch' || this.mode === 'jump' ? 'Get off its shadow!' : 'Too soft to shoot. Freeze it!'; }
  marks() { return this.open ? [{ x: this.x, y: this.y + 1, z: this.z }] : []; }   // no use aiming at it until it is solid
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('There are no levers in a car park'); }
  shot(g: Game, s: Shot) { if (Math.hypot(s.x - this.x, s.z - this.z) > WIDE || s.y > this.y + 2.8 || s.y < this.y - 0.2) return false; this.hit(g, s, s.power); return true; }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < WIDE + radius) this.hit(g, { x: this.x, y: 1.2, z: this.z }, n); }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; const ooze = g.ooze!;
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    if (!this.open && this.mode !== 'wobble' && this.y < 1.6 && ooze.puffs.some(p => Math.hypot(p.x - this.x, p.z - this.z) < CHILL + 0.5)) { this.mode = 'frozen'; this.t = FROZEN; this.y = 0; this.vy = 0; g.emit('dessertFrozen', this); return; }
    const up = g.standing(); if (!up.length) return; const prey: Point = g.lure ?? up[Math.floor(g.time / 6) % up.length], dx = prey.x - this.x, dz = prey.z - this.z, near = Math.hypot(dx, dz) || 1; if (!this.open && this.mode !== 'jump') { this.fx = dx / near; this.fz = dz / near; }
    if (!this.open) for (const h of up) if (Math.hypot(h.x - this.x, h.z - this.z) < WIDE + 0.1 && h.y < this.y + 1.8 && h.y > this.y - 1) this.bump(g, h);
    if (this.mode === 'sit') { if (this.t <= 0) this.think(g); }
    else if (this.mode === 'crouch') { if (this.t > 0.25) this.aim(prey, ooze); if (this.t <= 0) this.leap(g); }
    else if (this.mode === 'jump') { this.x += this.fx * dt; this.z += this.fz * dt; this.vy -= GRAVITY * dt; this.y += this.vy * dt; if (this.y <= 0 && this.vy < 0) this.land(g); }
    else if (this.mode === 'spit') { if (this.t <= 0) { g.emit('dessertSpit', this); for (let i = 0; i < 2 + this.phase; i++) { const h = up[i % up.length], a = i * 2.2 + this.moves; g.lob({ x: this.x, y: 2.4, z: this.z }, { x: Math.max(0.6, Math.min(LOT.w - 0.6, h.x + Math.cos(a) * i * 0.9)), y: 0, z: Math.max(0.6, Math.min(LOT.d - 0.6, h.z + Math.sin(a) * i * 0.9)) }, 1.05 + i * 0.15); } if (this.phase > 1) for (let i = g.foes.length; i < this.phase + 1; i++) Object.assign(g.addFoe('blob', { x: this.x + (i % 2 ? 1.4 : -1.4), y: 0, z: this.z + 1 }, 1 + i * 0.4, i * 2), { size: 1, hp: 2 }); this.rest(1.5); } }
    else if (this.mode === 'frozen') { if (this.t <= 0) this.thaw(g); }
    else if (this.t <= 0) this.rest(0.5);
  }
  /** Being sat on is bad enough once. Bounces you clear, with time to get up. */
  private bump(g: Game, h: Hero) { if (h.safe > 0) return; g.hurt(h, h.x - this.x + 0.01, h.z - this.z); h.safe = 2.6; h.vx *= 1.7; h.vz *= 1.7; }
  private rest(t: number) { this.mode = 'sit'; this.t = t - this.phase * 0.12; }
  private keep(x: number, z: number) { return { x: Math.max(LOT.rim, Math.min(LOT.w - LOT.rim, x)), z: Math.max(LOT.rim, Math.min(LOT.d - LOT.rim, z)) }; }
  /** On top of you, unless it has learnt what the canisters are for. Then it hangs back from full ones for a while. */
  private aim(prey: Point, ooze: Game['ooze']) { const g = this.keep(prey.x, prey.z), can = ooze!.cans.find(q => q.full === 1 && Math.hypot(q.x - g.x, q.z - g.z) < CHILL + 0.4); if (can && this.wise > 0) { const l = Math.hypot(7.5 - can.x, 6.5 - can.z) || 1; Object.assign(g, this.keep(can.x + (7.5 - can.x) / l * (CHILL + 1), can.z + (6.5 - can.z) / l * (CHILL + 1))); } this.goal = g; }
  private leap(g: Game) { const time = 1.05 - this.phase * 0.06; this.mode = 'jump'; this.vy = GRAVITY * time / 2; this.y = 0.01; this.fx = (this.goal.x - this.x) / time; this.fz = (this.goal.z - this.z) / time; g.emit('dessertJump', this); }
  private land(g: Game) {
    this.y = 0; this.vy = 0; Object.assign(this, this.keep(this.x, this.z)); if (this.wise > 0) this.wise--; g.emit('dessertLand', this); g.ooze!.spill(this, 1.9 + this.phase * 0.3, 7); for (const h of g.standing()) if (Math.hypot(h.x - this.x, h.z - this.z) < SPLAT && h.y < 0.9) this.bump(g, h);
    if (--this.hops > 0) { this.mode = 'crouch'; this.t = 0.75; this.aim(g.standing()[0], g.ooze); } else this.rest(1.7);
  }
  private think(g: Game) { this.moves++; if (this.moves % 3 === 0) { this.mode = 'spit'; this.t = 0.8; g.emit('dessertGurgle', this); } else { this.mode = 'crouch'; this.t = 1.05; this.hops = this.phase; g.emit('dessertCrouch', this); } }
  private thaw(g: Game) { this.mode = 'wobble'; this.t = 1.2; this.moves = 0; this.wise = this.phase + 1; g.emit('dessertThaw', this); g.blast(this, 0.1, 0, false); for (const h of g.standing()) if (Math.hypot(h.x - this.x, h.z - this.z) < 2.4) this.bump(g, h); }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; if (!this.open) { this.flash = 0.05; g.emit('glorp', p); return; }
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('dessertHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; for (const f of g.foes) { f.size = 1; g.damage(f, 9); } g.shots = g.shots.filter(s => !s.enemy); g.lobs = []; g.score += 9000; g.emit('bossDown', { x: this.x, y: 1.4, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; g.emit('recover', this); this.thaw(g); }
  }
}
