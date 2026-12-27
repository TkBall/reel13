// The ooze. It sits in pools, it eats the floor next to it, it bulges, and it cannot stand the cold.
import type { Level } from './level';
import type { Game, Point } from './sim';
/** pace: seconds for the ooze to eat one more square of floor. cans: ice canisters. tall: how high the bulges come up. */
export interface OozeDef { pace: number; cans: { c: number; r: number }[]; tall: number }
export const CHILL = 3.2, ICE = 8, REFILL = 5.5, THAW = 2, SINK = -1.2, STATUE = 4.6, SWELL = 3.6;
interface Cell { c: number; r: number; pool: boolean; bulge: boolean; /** Ooze here? Otherwise it is still floor. */ goo: boolean; /** Seconds of ice left. */ ice: number; /** How high it froze. */ held: number; /** Being eaten: 0 to 1. */ bite: number; /** Spilt by somebody: seconds until it soaks away. */ spill: number }

export class Ooze {
  readonly cells: Cell[] = []; private grid = new Map<number, Cell>(); readonly cans: (Point & { c: number; r: number; full: number })[]; /** Cold blasts for the boss to feel this step. */ puffs: Point[] = []; private fresh: Point[] = []; private time = 0;
  constructor(readonly def: OozeDef, readonly level: Level) {
    level.kinds.forEach((row, r) => row.forEach((k, c) => { if (k !== 'ooze' && k !== 'bulge' && k !== 'creep') return; const pool = k !== 'creep', q: Cell = { c, r, pool, bulge: k === 'bulge', goo: pool, ice: 0, held: 0, bite: 0, spill: 0 }; this.cells.push(q); this.grid.set(r * 100 + c, q); }));
    this.cans = def.cans.map(({ c, r }) => ({ c, r, x: c + 0.5, y: level.heights[r][c], z: r + 0.5, full: 1 }));
  }
  at(c: number, r: number) { return this.grid.get(r * 100 + c); }
  canAt(c: number, r: number) { return this.cans.find(q => q.c === c && q.r === r); }
  /** How far a bulge is up just now. Neighbours go together. */
  swell(q: Cell) { return q.bulge ? Math.max(0, Math.sin(this.time * Math.PI * 2 / SWELL + Math.floor(q.r / 3)) * 0.75 + 0.25) * this.def.tall : 0; }
  /** The top of whatever is here: floor, ice or ooze. */
  top(q: Cell) { return q.ice > 0 ? q.held : this.swell(q); }
  /** Loose ooze, with nothing between you and it. */
  loose(c: number, r: number) { const q = this.at(c, r); return !!q && q.goo && q.ice <= 0; }
  /** Somewhere it will never be safe to come back to. */
  risky(c: number, r: number) { return this.grid.has(r * 100 + c); }
  icy(c: number, r: number) { return (this.at(c, r)?.ice ?? 0) > 0; }
  surface(c: number, r: number): number | undefined { if (this.canAt(c, r)) return this.level.heights[r][c] + 6; const q = this.at(c, r); return !q ? undefined : q.goo && q.ice <= 0 ? SINK : this.top(q); }
  /** Up to the waist in it? */
  covers(p: Point) { const c = Math.floor(p.x), r = Math.floor(p.z), q = this.at(c, r); return !!q && this.loose(c, r) && p.y < this.swell(q) - 0.45; }
  /** Everything within reach goes solid, monsters included. */
  freeze(g: Game, p: Point) {
    this.fresh.push({ x: p.x, y: p.y, z: p.z }); g.emit('freeze', p);
    for (const q of this.cells) if (Math.hypot(q.c + 0.5 - p.x, q.r + 0.5 - p.z) < CHILL && (q.goo || q.bite > 0)) { if (q.ice <= 0) q.held = q.goo ? this.swell(q) : 0; q.ice = ICE; q.bite = 0; }
    // Ice coming up under somebody's toes lifts them on to it
    for (const h of g.standing()) for (const x of [-0.28, 0.28]) for (const z of [-0.28, 0.28]) { const q = this.at(Math.floor(h.x + x), Math.floor(h.z + z)); if (q && q.ice > 0 && q.held > h.y && q.held < h.y + 2) h.y = q.held; }
    for (const f of g.foes) if (Math.hypot(f.x - p.x, f.z - p.z) < CHILL && Math.abs(f.y - p.y) < 2.5) { f.ice = f.dazed = STATUE; f.warn = 0; f.charging = false; f.air = false; f.y = Math.max(f.y, g.surface(f.x, f.z, 9) > -1 && g.surface(f.x, f.z, 9) < 2.1 ? g.surface(f.x, f.z, 9) : f.y); }
  }
  /** Sets off a canister, if it has had time to fill. */
  burst(g: Game, q: Ooze['cans'][number]) { if (q.full < 1) { g.emit('clang', { x: q.x, y: q.y + 0.6, z: q.z }); return; } q.full = 0; this.freeze(g, q); }
  /** Makes a mess that soaks away. Pools and safe floor take no notice. */
  spill(p: Point, radius: number, sec: number) { for (const q of this.cells) if (!q.pool && q.ice <= 0 && Math.hypot(q.c + 0.5 - p.x, q.r + 0.5 - p.z) < radius) { q.goo = true; q.spill = sec; q.bite = 0; } }
  step(g: Game, dt: number) {
    this.time += dt; this.puffs = this.fresh; this.fresh = []; for (const q of this.cans) if (q.full < 1) { q.full = Math.min(1, q.full + dt / REFILL); if (q.full === 1) g.emit('canFull', q); }
    for (const q of this.cells) {
      if (q.ice > 0) { q.ice -= dt; if (q.ice <= 0) { q.held = 0; if (!q.pool) { q.goo = false; q.spill = 0; q.bite = 0; } g.emit('thaw', { x: q.c + 0.5, y: 0, z: q.r + 0.5 }); } continue; }   // the cold puts floor back where there was floor
      if (q.spill > 0) { q.spill -= dt; if (q.spill <= 0) q.goo = false; continue; } if (q.goo || !this.def.pace) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => this.loose(q.c + a, q.r + b)); if (!near) { q.bite = Math.max(0, q.bite - dt); continue; }
      q.bite += dt / (this.def.pace * (0.75 + (q.c * 7 + q.r * 13) % 6 * 0.1)); if (q.bite >= 1) { q.goo = true; q.bite = 0; g.emit('eaten', { x: q.c + 0.5, y: 0, z: q.r + 0.5 }); }
    }
  }
}
