// The Moon. Everything weighs less here, including you, and every shot pushes the person who fired it.
import type { Foe, Game, Hero, Point, Shot } from './sim';
export interface MoonDef { /** Big buttons on the floor. Stand on them. */ buttons: { c: number; r: number; id: number }[]; /** Airlocks in the electric fence, which open when every button with their number is down. */ gates: { c: number; r: number; w: number; d: number; id: number }[] }
/** gravity in tiles per second per second; how high a jump goes; how well you can change your mind in mid-air. */
export const MOON = { gravity: 12, jump: 2.6, steer: 3.5, /** What firing without a pause pushes you with, in the same units as gravity. */ kick: 17 };
export const MOUTH = 0.85, SPIT = 10.3, WEB = 1.05, WEB_TIME = 5;
export class Moon {
  readonly buttons: (Point & { id: number; on: boolean })[]; readonly gates: { def: MoonDef['gates'][number]; on: boolean; k: number }[]; webs: (Point & { t: number })[] = [];
  constructor(def: MoonDef, heights: number[][], private kinds: string[][]) { this.buttons = def.buttons.map(b => ({ id: b.id, on: false, x: b.c + 0.5, y: heights[b.r][b.c], z: b.r + 0.5 })); this.gates = def.gates.map(g => ({ def: g, on: false, k: 0 })); }
  /** Past the edge of the map the fence carries on, or everybody would simply jump round the end of it. */
  surface(c: number, r: number): number | undefined { const R = Math.max(0, Math.min(this.kinds.length - 1, r)), K = Math.max(0, Math.min(this.kinds[0].length - 1, c)); if ((R !== r || K !== c) && this.kinds[R][K] === 'fence') return 9; const g = this.gates.find(q => c >= q.def.c && c < q.def.c + q.def.w && r >= q.def.r && r < q.def.r + q.def.d); return g && g.k === 1 ? 0 : undefined; }
  /** Every action, Mr. Newton, has you going backwards off a ledge. */
  static kick(h: Hero, dx: number, dz: number, rate: number) { const l = Math.hypot(dx, dz) || 1, v = MOON.kick / rate; h.vx -= dx / l * v; h.vz -= dz / l * v; }
  /** The same goes for whoever you hit. */
  static push(f: Foe, s: Shot) { const l = Math.hypot(s.vx, s.vz) || 1, v = Math.min(6.5, 2.8 + s.power * 0.8); f.sx += s.vx / l * v; f.sz += s.vz / l * v; }
  spin(g: Game, p: Point) { this.webs.push({ x: p.x, y: p.y, z: p.z, t: WEB_TIME }); g.emit('web', p); }
  stuck(p: Point) { return this.webs.some(w => Math.abs(w.y - p.y) < 0.4 && Math.hypot(w.x - p.x, w.z - p.z) < WEB); }
  step(g: Game, dt: number) {
    this.webs = this.webs.filter(w => (w.t -= dt) > 0);
    for (const q of this.gates) if (q.on) q.k = Math.min(1, q.k + dt / 0.8);
    for (const b of this.buttons) if (!b.on && g.standing().some(h => h.grounded && Math.abs(h.y - b.y) < 0.3 && Math.hypot(h.x - b.x, h.z - b.z) < 0.7)) {
      b.on = true; g.score += 200; g.emit('button', b); for (const q of this.gates) if (!q.on && q.def.id === b.id && this.buttons.every(o => o.id !== b.id || o.on)) { q.on = true; g.emit('airlock', { x: q.def.c + q.def.w / 2, y: 1.2, z: q.def.r + q.def.d / 2 }); }
    }
  }
}
