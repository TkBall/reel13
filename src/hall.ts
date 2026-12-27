// The Hall of Mirrors. A shot that meets one goes out again square, from the middle, whoever fired it.
import type { Game, Point, Shot } from './sim';
export type Slant = '/' | '\\';
/** fixed: nobody can get at it to turn it. */
export interface Mirror { c: number; r: number; slant: Slant; fixed?: boolean }
export interface HallDef { mirrors: Mirror[]; /** Stars to shoot. */ lamps: { c: number; r: number; id: number }[]; /** Shutters that drop when every star with their number is lit. */ gates: { c: number; r: number; w: number; d: number; id: number }[] }
export const SILVER = 0.47, AGAIN = 0.95, MOST = 9;
export class Hall {
  readonly mirrors: (Point & { def: Mirror; slant: Slant; /** Flashes when hit. */ ping: number })[]; readonly lamps: (Point & { id: number; on: boolean })[]; readonly gates: { def: HallDef['gates'][number]; on: boolean; k: number }[];
  constructor(def: HallDef) { this.mirrors = def.mirrors.map(m => ({ def: m, slant: m.slant, x: m.c + 0.5, y: 0, z: m.r + 0.5, ping: 0 })); this.lamps = def.lamps.map(l => ({ id: l.id, on: false, x: l.c + 0.5, y: 0, z: l.r + 0.5 })); this.gates = def.gates.map(g => ({ def: g, on: false, k: 0 })); }
  surface(c: number, r: number): number | undefined { if (this.mirrors.some(m => m.def.c === c && m.def.r === r) || this.lamps.some(l => Math.floor(l.x) === c && Math.floor(l.z) === r)) return 6; const g = this.gates.find(q => c >= q.def.c && c < q.def.c + q.def.w && r >= q.def.r && r < q.def.r + q.def.d); return g && g.k === 1 ? 0 : undefined; }
  turn(m: Hall['mirrors'][number]) { m.slant = m.slant === '/' ? '\\' : '/'; }
  /** Which way out. */
  static bounce(slant: Slant, x: number, z: number): [number, number] { const along = Math.abs(x) >= Math.abs(z), dx = along ? Math.sign(x) : 0, dz = along ? 0 : Math.sign(z); return slant === '/' ? [-dz + 0, -dx + 0] : [dz, dx]; }
  mirrorAt(x: number, z: number) { return this.mirrors.find(m => m.def.c === Math.floor(x) && m.def.r === Math.floor(z)); }
  /** Turns a shot that has reached a mirror. True if it did. */
  reflect(g: Game, s: Shot): boolean {
    const m = this.mirrorAt(s.x, s.z); if (!m || s.y < 0 || s.y > 2.2) return false; const v = Math.hypot(s.vx, s.vz), [x, z] = Hall.bounce(m.slant, s.vx, s.vz); s.bounced = (s.bounced ?? 0) + 1; if (s.bounced > MOST) { s.life = 0; return true; }
    s.x = m.x + x * (SILVER + 0.05); s.z = m.z + z * (SILVER + 0.05); s.y = 0.55; s.vx = x * v; s.vz = z * v; s.vy = 0; s.life = AGAIN; m.ping = 0.2; g.emit('ping', { x: m.x, y: 0.8, z: m.z }); return true;
  }
  light(g: Game, x: number, y: number, z: number): boolean {
    const l = this.lamps.find(q => Math.hypot(q.x - x, q.z - z) < 0.72 && y < 2); if (!l) return false; if (l.on) return true; l.on = true; g.score += 200; g.emit('lampOn', { x: l.x, y: 0.8, z: l.z });
    for (const q of this.gates) if (!q.on && q.def.id === l.id && this.lamps.every(o => o.id !== l.id || o.on)) { q.on = true; g.emit('shutter', { x: q.def.c + q.def.w / 2, y: 1.2, z: q.def.r + q.def.d / 2 }); } return true;
  }
  step(dt: number) { for (const m of this.mirrors) m.ping -= dt; for (const g of this.gates) if (g.on) g.k = Math.min(1, g.k + dt / 0.7); }
}
