// Old Gilbert: a catfish the size of a bus, who was fishing here first. Pull the plug on him and he is only a very large fish on some mud.
import type { Boss, Game, Point, Shot } from '../sim';
const CHUNK = 30;
/** The jetty he circles: x from, z from, x to, z to. */
export const JETTY = [4, 4, 11, 9] as const, OUT = 1.75, LANE = 1.25, JAM = 6, BEACHED = 6.2;

export class Gilbert implements Boss {
  readonly max = 90; hp = 90; phase = 1; flash = 0; dead = 0; readonly burning = false; private chunk = CHUNK;
  /** Where he is on his lap of the jetty, and which way he is heading. */ lap = 0; way = 1; x = 7.5; readonly y = 0; z = 2.3; fx = 1; fz = 0; t = 3;
  mode: 'swim' | 'mark' | 'lunge' | 'back' | 'call' | 'beached' = 'swim'; /** The strip of jetty he is about to land on: along x or z, and where. */ lane = { alongX: false, at: 7.5, from: -1 };
  /** Waves crossing the jetty. Jump them. */ waves: { alongX: boolean; at: number; way: number }[] = []; private moves = 0;
  get open() { return this.mode === 'beached'; }
  get tip() { return this.open ? 'He’s aground! Shoot him!' : this.mode === 'mark' ? 'Get off the shadow!' : this.jam > 0 ? 'Valves are jammed. Keep moving!' : 'He’s safe in the water. Turn a valve!'; }
  /** Seconds until the valves can be turned again. */ jam = 4;
  marks() { return this.open ? [{ x: this.x, y: 0.6, z: this.z }] : []; }
  floor() { return null; }
  beam() { return null; }
  lever() { throw new Error('Gilbert’s valves are water valves'); }
  shot(g: Game, s: Shot) { if (this.mode === 'swim' || this.mode === 'mark' || Math.hypot(s.x - this.x, s.z - this.z) > 1.7 || s.y > 2.6) return false; this.hit(g, s, s.power); return true; }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0 && this.open && Math.hypot(p.x - this.x, p.z - this.z) < 1.6 + radius) this.hit(g, { x: this.x, y: 1, z: this.z }, n); }

  /** A point on the ring of water round the jetty. */
  private ring(lap: number): [number, number, number, number] {
    const [a, b, c, d] = JETTY, x0 = a - OUT, z0 = b - OUT, w = c - a + OUT * 2, h = d - b + OUT * 2; let s = ((lap % (2 * (w + h))) + 2 * (w + h)) % (2 * (w + h));
    if (s < w) return [x0 + s, z0, 1, 0]; s -= w; if (s < h) return [x0 + w, z0 + s, 0, 1]; s -= h; if (s < w) return [x0 + w - s, z0 + h, -1, 0]; s -= w; return [x0, z0 + h - s, 0, -1];
  }
  private swim(speed: number, dt: number) { this.lap += speed * this.way * dt; const [x, z, fx, fz] = this.ring(this.lap); this.x = x; this.z = z; this.fx = fx * this.way; this.fz = fz * this.way; }
  step(g: Game, dt: number) {
    this.flash -= dt; this.t -= dt; const tide = g.tide!;
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) { g.won = true; g.emit('win', g.standing()[0]); } return; }
    if (this.jam > 0 && this.mode !== 'beached') this.jam -= dt;
    for (const l of g.levers) l.on = this.jam > 0 || this.open;
    for (const w of this.waves) { w.at += w.way * 5.2 * dt; for (const h of g.standing()) if (Math.abs((w.alongX ? h.x : h.z) - w.at) < 0.42 && h.y < 0.55) g.hurt(h, w.alongX ? w.way : 0, w.alongX ? 0 : w.way); } this.waves = this.waves.filter(w => w.at > 1 && w.at < 14);
    // Somebody has turned a valve
    if (!tide.up && !this.open && tide.y < tide.def.high - 0.35) { const [x, z] = this.ring(this.lap); this.x = x; this.z = z; this.mode = 'beached'; this.t = BEACHED; this.waves = []; g.emit('gilBeached', this); }
    const up = g.standing(), prey = g.lure ?? up[Math.floor(g.time / 5) % up.length], [a, b, c, d] = JETTY;
    if (this.mode === 'swim') {
      this.swim(3 + this.phase * 0.5, dt);
      if (this.t <= 0) { this.moves++; if (this.phase > 1 && this.moves % 2 === 0) { this.mode = 'call'; this.t = 0.9; g.emit('gilCall', this); }
        else { const alongX = this.fx === 0, from = alongX ? Math.sign(this.x - 7.5) : Math.sign(this.z - 6.5), at = alongX ? Math.max(b + 1, Math.min(d - 1, prey.z)) : Math.max(a + 1, Math.min(c - 1, prey.x)); this.lane = { alongX, at, from }; if (alongX) this.z = at; else this.x = at; this.relap(); this.mode = 'mark'; this.t = 1.15 - this.phase * 0.1; g.emit('gurgle', { x: this.x, y: tide.y, z: this.z }, 2); } }
    } else if (this.mode === 'mark') { this.fx = this.lane.alongX ? -this.lane.from : 0; this.fz = this.lane.alongX ? 0 : -this.lane.from; if (this.t <= 0) { this.mode = 'lunge'; this.t = 0.75; g.emit('gilLunge', this.lane.alongX ? { x: 7.5, y: 0, z: this.lane.at } : { x: this.lane.at, y: 0, z: 6.5 }); } }
    else if (this.mode === 'lunge') { const reach = Math.min(1, (0.75 - this.t) * 5); for (const h of up) { const side = this.lane.alongX ? h.z - this.lane.at : h.x - this.lane.at, along = this.lane.alongX ? (7.5 - h.x) * -this.lane.from : (6.5 - h.z) * -this.lane.from, half = this.lane.alongX ? 3.5 : 2.5; if (Math.abs(side) < LANE && along > half - reach * 2 * half && h.y < 1.7) g.hurt(h, this.lane.alongX ? 0 : Math.sign(side || 1), this.lane.alongX ? Math.sign(side || 1) : 0); } if (this.t <= 0) { this.mode = 'back'; this.t = 0.6; } }
    else if (this.mode === 'back') { if (this.t <= 0) { this.mode = 'swim'; this.t = [2.4, 2, 1.6][this.phase - 1]; if (this.moves % 2) this.way *= -1; } }
    else if (this.mode === 'call') { if (this.t <= 0) { this.mode = 'swim'; this.t = 2.2; if (this.phase === 3 && this.moves % 4 !== 0) this.wave(g); else this.spit(g); } }
    else if (this.t <= 0) this.refloat(g);
  }
  /** Finds his lap again after going sideways to line up. */
  private relap() { let best = 99, at = this.lap; for (let s = 0; s < 38; s += 0.2) { const [x, z] = this.ring(s), q = Math.hypot(x - this.x, z - this.z); if (q < best) { best = q; at = s; } } this.lap = at; const [x, z] = this.ring(at); this.x = x; this.z = z; }
  private refloat(g: Game) { if (!g.tide!.up) g.tide!.flip(); this.mode = 'swim'; this.t = 2.8; this.jam = JAM; g.emit('gilBack', this); }
  private spit(g: Game) { const up = g.standing(); g.emit('gilSpit', this); for (let i = 0; i < 2 + this.phase; i++) { const h = up[i % up.length], a = i * 2.1; g.lob({ x: this.x, y: 1.4, z: this.z }, { x: Math.max(4.4, Math.min(10.6, h.x + Math.cos(a) * i * 0.75)), y: 0, z: Math.max(4.4, Math.min(8.6, h.z + Math.sin(a) * i * 0.75)) }, 1.1 + i * 0.14); } for (let i = g.foes.filter(f => f.kind === 'leech').length; i < 3; i++) g.addFoe('leech', { x: this.x, y: -0.6, z: this.z }, 1 + i * 0.5, i * 2); }
  private wave(g: Game) { const alongX = this.fx === 0, from = alongX ? Math.sign(this.x - 7.5) : Math.sign(this.z - 6.5); this.waves.push({ alongX, at: alongX ? 7.5 + from * 5 : 6.5 + from * 4, way: -from }); g.emit('gilWave', this); }
  private hit(g: Game, p: Point, n: number) {
    if (this.dead > 0) return; if (!this.open) { g.emit('clang', p); return; }
    this.hp -= n; this.chunk -= n; this.flash = 0.1; g.emit('gilHit', p);
    if (this.hp <= 0) { this.hp = 0; this.dead = 3; for (const f of g.foes) g.damage(f, 9); g.shots = g.shots.filter(s => !s.enemy); g.lobs = []; this.waves = []; g.score += 7000; g.emit('bossDown', { x: this.x, y: 1, z: this.z }); return; }
    if (this.chunk <= 0) { this.chunk = CHUNK; this.phase++; this.moves = 1; g.emit('recover', this); this.refloat(g); }
  }
}
