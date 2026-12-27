// The herd. Nothing you own will hurt them, and nothing in their way will stop them. So choose what is in their way.
import type { Foe, Game } from './sim';
/** Something solid until it is run into often enough. */
export interface Barrier { c: number; r: number; w: number; d: number; to: number; /** How many good hits it takes. */ hits: number }
export interface HerdDef { barriers: Barrier[] }
export class Herd {
  readonly left: number[];
  constructor(readonly def: HerdDef) { this.left = def.barriers.map(b => b.hits); }
  private index(c: number, r: number) { return this.def.barriers.findIndex(b => c >= b.c && c < b.c + b.w && r >= b.r && r < b.r + b.d); }
  /** Undefined while it stands: then the plan's own height counts. */
  surface(c: number, r: number): number | undefined { const i = this.index(c, r); return i >= 0 && this.left[i] <= 0 ? this.def.barriers[i].to : undefined; }
  /** Hits whatever is standing here. 'wall': nothing to break. 'held': it cracked. 'gone': straight through. */
  ram(g: Game, x: number, z: number): 'wall' | 'held' | 'gone' {
    const i = this.index(Math.floor(x), Math.floor(z)); if (i < 0 || this.left[i] <= 0) return 'wall'; const b = this.def.barriers[i], at = { x: b.c + b.w / 2, y: 0.8, z: b.r + b.d / 2 };
    if (--this.left[i] > 0) { g.emit('barrierCrack', at); return 'held'; } g.score += 300; g.emit('barrierSmash', at); return 'gone';
  }
}
/** Everybody in the same herd who is close enough to panic when one of them does. */
export const herdOf = (g: Game, f: Foe) => g.foes.filter(q => q.kind === 'tank' && q.hp > 0 && Math.hypot(q.x - f.x, q.z - f.z) < 3.2);
