// Thin sand over hollow ground. Step on it and the whole patch caves in a moment later.
import type { Game } from './sim';
import type { Level } from './level';
export const HOLD = 0.75, RIPPLE = 0.07;
export interface Patch { cells: { c: number; r: number; /** Seconds until this cell drops, once the patch gives way. */ t: number; gone: boolean }[]; cracked: boolean; /** Seconds since the first step. */ age: number; falling: boolean }

export class Sand {
  readonly patches: Patch[] = []; private grid = new Map<number, { p: Patch; i: number }>();
  /** tough: sand that cracks under a hero but only breaks under a Queen. */
  constructor(private level: Level, private tough: boolean) {
    const { rows, cols, under, kinds } = level, key = (c: number, r: number) => r * 100 + c, seen = new Set<number>();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (under[r][c] === null || kinds[r][c] !== 'crust' || seen.has(key(c, r))) continue;
      const p: Patch = { cells: [], cracked: false, age: 0, falling: false }, todo = [[c, r]]; seen.add(key(c, r)); this.patches.push(p);
      while (todo.length) { const [a, b] = todo.pop()!; if (kinds[b][a] === 'crust') { this.grid.set(key(a, b), { p, i: p.cells.length }); p.cells.push({ c: a, r: b, t: 0, gone: false }); }
        for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (under[y]?.[x] != null && !seen.has(key(x, y))) { seen.add(key(x, y)); todo.push([x, y]); } }   // a patch carries on underneath an arch
    }
  }
  at(c: number, r: number) { return this.grid.get(r * 100 + c); }
  gone(c: number, r: number) { const s = this.at(c, r); return !!s && s.p.cells[s.i].gone; }
  /** Starts a cave-in at a cell, spreading outwards. */
  collapse(g: Game, p: Patch, c: number, r: number) {
    if (p.falling) return; p.falling = true; for (const q of p.cells) q.t = (Math.abs(q.c - c) + Math.abs(q.r - r)) * RIPPLE;
    g.emit('cavein', { x: c + 0.5, y: this.level.heights[r][c], z: r + 0.5 }, p.cells.length);
  }
  heal(p: Patch) { p.cracked = p.falling = false; p.age = 0; for (const q of p.cells) q.gone = false; }
  step(g: Game, dt: number) {
    if (!this.patches.length) return;
    for (const h of g.standing()) {
      const c = Math.floor(h.x), r = Math.floor(h.z), on = this.at(c, r);
      if (on && !on.p.falling && h.grounded && h.y > this.level.under[r][c]! + 0.5) this.crack(g, on.p, c, r);
      // Shoulder a wall of sand from inside a tunnel and that gives way too
      for (const [a, b] of [[h.x + 0.5, h.z], [h.x - 0.5, h.z], [h.x, h.z + 0.5], [h.x, h.z - 0.5]].map(q => q.map(Math.floor))) { const s = this.at(a, b); if (s && !s.p.falling && Math.abs(this.level.under[b][a]! - h.y) < 0.4) this.crack(g, s.p, a, b); }
    }
    for (const p of this.patches) {
      if (p.cracked && !p.falling && !this.tough) { p.age += dt; if (p.age > HOLD) { const f = p.cells[this.first.get(p) ?? 0]; this.collapse(g, p, f.c, f.r); } }
      if (p.cracked && !p.falling && this.tough) { p.age += dt; if (p.age > 8) this.heal(p); }
      if (p.falling) for (const q of p.cells) if (!q.gone) { q.t -= dt; if (q.t <= 0) q.gone = true; }
    }
  }
  private first = new Map<Patch, number>();
  private crack(g: Game, p: Patch, c: number, r: number) { if (this.tough) p.age = 0; if (p.cracked) return; p.cracked = true; p.age = 0; this.first.set(p, this.at(c, r)!.i); g.emit('crack', { x: c + 0.5, y: this.level.heights[r][c], z: r + 0.5 }); }
}
