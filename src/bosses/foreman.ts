// The Foreman: armoured until a barrel rides the belt into him.
import { type Boss, type Game, type Point, type Shot } from '../sim';
import type { FoeKind } from '../level';
import { tuning } from '../tuning';
export const CLAW = 1.15; const CHUNK = 16;

export class Foreman implements Boss {
  readonly max = 48; hp = 48; stun = 0; chunk = 0; phase = 1; timer = 2.5; memo = 5; flash = 0; dead = 0;
  claw: Point & { state: 'follow' | 'lock' | 'drop' | 'rest' | 'up'; t: number } = { x: 7, y: 5, z: 7, state: 'up', t: 0 }; barrel: (Point & { vy: number }) | null = null; barrelTimer = 3;
  readonly burning = false;
  get open() { return this.stun > 0; }
  get tip() { return this.open ? 'He’s dizzy. Shoot him!' : 'Armoured. Send him a barrel.'; }
  marks() { return this.stun > 0 ? [{ x: 7, y: 1.4, z: 4 }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever(g: Game) { g.reverse = 4.5; for (const l of g.levers) l.on = true; }
  shot(g: Game, s: Shot) {
    if (this.barrel && Math.hypot(s.x - this.barrel.x, s.z - this.barrel.z) < 0.5 && this.barrel.y < 1) { const k = this.barrel; this.barrel = null; this.barrelTimer = 2.5; g.emit('blast', { x: k.x, y: 0.4, z: k.z }); g.blast(k, 1.8, 3, true); return true; }
    if (s.z < 4.25 && s.x > 4.7 && s.x < 9.3) { this.hit(g, s, s.power); return true; }
    return false;
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (this.stun > 0 && p.z < 4 + radius && Math.abs(p.x - 7) < 2 + radius) this.hit(g, { x: 7, y: 1, z: 4 }, n); }

  step(g: Game, dt: number) {
    this.flash -= dt;
    if (g.reverse > 0) { g.reverse -= dt; if (g.reverse <= 0) for (const l of g.levers) l.on = false; }
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    // Barrel: falls, rides the belt, explodes under him or in the furnace
    if (this.barrel) {
      const k = this.barrel, floor = g.surface(k.x, k.z, k.y);
      if (k.y > floor) { k.vy -= tuning.gravity * dt; k.y = Math.max(floor, k.y + k.vy * dt); if (k.y === floor) { k.vy = 0; g.emit('drop', k); } } else k.z += g.carry(k.x, k.z)[1] * dt;
      if (k.z < 4.35) { this.barrel = null; this.barrelTimer = 5; this.stun = 5.5; this.chunk = CHUNK; this.claw.state = 'up'; this.claw.t = 0; g.emit('blast', { x: k.x, y: 0.5, z: k.z }); g.emit('stun', { x: 7, y: 2.5, z: 4 }); }
      else if (k.z > 12.8) { this.barrel = null; this.barrelTimer = 2.2; g.emit('blast', { x: k.x, y: 0.2, z: 13 }); }
    } else if (this.stun <= 0) { this.barrelTimer -= dt; if (this.barrelTimer <= 0) this.barrel = { x: 7, y: 5, z: 7.5, vy: 0 }; }
    if (this.stun > 0) { this.stun -= dt; if (this.stun <= 0) { this.barrelTimer = 2; this.timer = 1; g.emit('recover', { x: 7, y: 2.5, z: 4 }); } this.liftClaw(dt); return; }
    // Memos: a fan of red shots, from the second phase
    if (this.phase > 1) {
      this.memo -= dt;
      if (this.memo <= 0) {
        this.memo = this.phase === 2 ? 4.5 : 3.4; const h = g.lure ?? g.standing()[0], a = Math.atan2(h.z - 4.3, h.x - 7), n = this.phase === 2 ? 1 : 2;
        for (let i = -n; i <= n; i++) g.shots.push({ x: 7, y: 0.6, z: 4.4, vx: Math.cos(a + i * 0.3) * 5, vy: 0, vz: Math.sin(a + i * 0.3) * 5, life: 2.6, enemy: true, power: 1, size: 0, kind: 'spit' });
        g.emit('robotShoot', { x: 7, y: 1.5, z: 4 });
      }
    }
    // Claw: follows, stops, slams, rests
    const w = this.claw, pick = g.lure ?? g.standing()[Math.floor(g.time / 4) % g.standing().length];
    this.timer -= dt; w.t -= dt;
    if (w.state === 'up') { this.liftClaw(dt); if (this.timer <= 0) { w.state = 'follow'; w.t = 1.1; } }
    else if (w.state === 'follow') { const k = 1 - Math.exp(-dt * 7); w.x += (pick.x - w.x) * k; w.z += (Math.max(5, pick.z) - w.z) * k; if (w.t <= 0) { w.state = 'lock'; w.t = 0.5 - this.phase * 0.05; } }
    else if (w.state === 'lock') { if (w.t <= 0) w.state = 'drop'; }
    else if (w.state === 'drop') {
      w.y -= 26 * dt;
      if (w.y <= 0) { w.y = 0; w.state = 'rest'; w.t = 0.6; g.emit('slam', w); for (const h of g.standing()) if (Math.hypot(h.x - w.x, h.z - w.z) < CLAW && h.y < 1.2) g.hurt(h, h.x - w.x + 0.01, h.z - w.z); }
    } else if (w.t <= 0) { w.state = 'up'; this.timer = [2.2, 1.6, 1.1][this.phase - 1]; }
  }
  private liftClaw(dt: number) { this.claw.state = 'up'; this.claw.y = Math.min(5, this.claw.y + 7 * dt); }
  hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return;
    if (this.stun <= 0) { g.emit('clang', p); return; }
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('hit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 2.6; this.barrel = null; g.foes.forEach(f => g.damage(f, 9)); g.shots = g.shots.filter(s => !s.enemy); g.score += 3000; g.emit('bossDown', { x: 7, y: 2, z: 3.5 }); return; }
    if (this.chunk <= 0) {
      this.stun = 0; this.phase++; this.barrelTimer = 3; this.timer = 1.6; g.emit('recover', { x: 7, y: 2.5, z: 4 });
      const add = (kind: FoeKind, x: number, z: number, i: number) => g.addFoe(kind, { x, y: 0, z }, 1.5 + i, i);
      add('robot', 2.5, 2.5, 0); add('robot', 11.5, 2.5, 1); if (this.phase === 3) add('trolley', 11.5, 5.5, 0);
    }
  }
}
