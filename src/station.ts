// The polar station. Some of the people tied up here are people. The rest are vegetables, and very good at it.
import type { Foe, Game, Hero, Point } from './sim';
export interface StationDef { /** Hatches that open once this many of the real crew have been freed in this scene. */ hatches: { c: number; r: number; w: number; d: number; keys: number }[] }
/** How long somebody lies down for after being shot by mistake. */ export const FAINT = 6;
/** Pretending to be crew, and not caught yet. */
export const posing = (f: Foe) => f.kind === 'pod' && f.asleep;
/** How often a person breathes out, and how often a pod forgets itself, in seconds. */
export const BREATH = 1.9, SPROUT = 3.4, PEEP = 0.75;
export class Station {
  readonly hatches: { def: StationDef['hatches'][number]; on: boolean; k: number }[];
  constructor(def: StationDef) { this.hatches = def.hatches.map(h => ({ def: h, on: false, k: 0 })); }
  surface(c: number, r: number): number | undefined { const h = this.hatches.find(q => c >= q.def.c && c < q.def.c + q.def.w && r >= q.def.r && r < q.def.r + q.def.d); return h && h.k === 1 ? 0 : undefined; }
  /** How far through its leaf a pod is: under 1 while one is showing. No two do it together. */
  static leaf(f: { wander: number }, time: number) { return (time + f.wander * 0.61) % SPROUT / PEEP; }
  static sprouting(f: { wander: number }, time: number) { return Station.leaf(f, time) < 1; }
  step(g: Game, dt: number) {
    const free = g.crew.filter(c => c.free).length; for (const c of g.crew) c.faint -= dt; for (const f of g.foes) if (posing(f)) { f.dazed = 0; f.drop = null; }   // it can sit out a tea break without a flicker
    for (const h of this.hatches) { if (!h.on && free >= h.def.keys) { h.on = true; g.emit('hatch', { x: h.def.c + h.def.w / 2, y: 1.2, z: h.def.r + h.def.d / 2 }); } if (h.on) h.k = Math.min(1, h.k + dt / 0.8); }
  }
  /** Shot, or bumped, or blown up: out it comes, not at its best. */
  static expose(g: Game, f: Foe) { f.asleep = false; f.flash = 0.12; f.dazed = 1.6; g.score += 200; g.emit('podOut', f, 1); }
  /** Untied. It says thank you in its own way. */
  static spring(g: Game, f: Foe, h: Hero) { f.asleep = false; f.timer = 1; g.emit('podOut', f, 0); g.hurt(h, h.x - f.x + 0.01, h.z - f.z); }
  /** A real one has been hit. No harm done, but nobody can untie somebody who is lying on the knots. */
  static oops(g: Game, p: Point): boolean { const c = g.crew.find(q => !q.free && q.faint <= 0 && Math.hypot(p.x - q.x, p.z - q.z) < 0.5 && p.y > q.y && p.y < q.y + 1.5); if (!c) return false; c.faint = FAINT; g.score = Math.max(0, g.score - 250); g.emit('faint', c); return true; }
}
