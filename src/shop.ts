// The department store. Shop dummies move only while nobody is looking, and stop for good when they reach a display stand.
import type { Foe, Game, Point } from './sim';
export interface ShopDef { /** Display stands, waiting for something to display. */ stands: { c: number; r: number; id: number }[]; /** Grilles that rise when every stand with their number is taken. */ gates: { c: number; r: number; w: number; d: number; id: number }[] }
/** Half the width of a stare, as a cosine, and how far it carries. */
export const STARE = 0.5, FAR = 20, PULL = 1.5;
export class Shop {
  readonly stands: (Point & { id: number; on: boolean })[]; readonly gates: { def: ShopDef['gates'][number]; on: boolean; k: number }[];
  constructor(def: ShopDef) { this.stands = def.stands.map(s => ({ id: s.id, on: false, x: s.c + 0.5, y: 0, z: s.r + 0.5 })); this.gates = def.gates.map(g => ({ def: g, on: false, k: 0 })); }
  surface(c: number, r: number): number | undefined { const g = this.gates.find(q => c >= q.def.c && c < q.def.c + q.def.w && r >= q.def.r && r < q.def.r + q.def.d); return g && g.k === 1 ? 0 : undefined; }
  /** Is anybody looking at this? Shelves and walls get in the way. */
  static watched(g: Game, p: Point): boolean {
    return g.standing().some(h => { const x = p.x - h.x, z = p.z - h.z, d = Math.hypot(x, z); if (d > FAR || Math.abs(p.y - h.y) > 2.5) return false; if (d > 0.3 && (x * h.fx + z * h.fz) / d < STARE * Math.hypot(h.fx, h.fz)) return false; return Shop.clear(g, h, p); });
  }
  /** Nothing taller than a counter in between. */
  static clear(g: Game, a: Point, b: Point): boolean { const x = b.x - a.x, z = b.z - a.z, d = Math.hypot(x, z); for (let k = 0.4; k < d - 0.3; k += 0.4) if (g.surface(a.x + x / d * k, a.z + z / d * k, a.y) > a.y + 1.6) return false; return true; }
  step(g: Game, dt: number) {
    for (const q of this.gates) if (q.on) q.k = Math.min(1, q.k + dt / 0.8);
    for (const s of this.stands) { if (s.on) continue; const f = g.foes.find(d => d.kind === 'dummy' && !d.asleep && Math.hypot(d.x - s.x, d.z - s.z) < 0.4); if (f) this.show(g, s, f); }
  }
  private show(g: Game, s: Shop['stands'][number], f: Foe) {
    s.on = true; Object.assign(f, { asleep: true, x: s.x, z: s.z, warn: 0, charging: false }); for (const h of g.foes) if (h.on === f) g.damage(h, 9); g.score += 300; g.emit('display', s);
    for (const q of this.gates) if (!q.on && q.def.id === s.id && this.stands.every(o => o.id !== s.id || o.on)) { q.on = true; g.emit('grille', { x: q.def.c + q.def.w / 2, y: 1.2, z: q.def.r + q.def.d / 2 }); }
  }
}
