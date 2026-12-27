// Water that rises and falls. A valve turns it one way, and turns it back again.
import type { Point } from './sim';
export interface Water { low: number; high: number; start: 'low' | 'high'; /** Lever ids that are valves. */ valves: number[] }
/** How deep is too deep, and how fast the lagoon moves. */
export const DEEP = 0.45, FLOW = 1.05;

export class Tide {
  y: number; goal: number;
  constructor(readonly def: Water) { this.y = this.goal = def[def.start]; }
  get moving() { return this.y !== this.goal; }
  get up() { return this.goal === this.def.high; }
  flip() { this.goal = this.up ? this.def.low : this.def.high; }
  step(dt: number) { this.y = this.y < this.goal ? Math.min(this.goal, this.y + FLOW * dt) : Math.max(this.goal, this.y - FLOW * dt); }
  /** Over somebody's head? */
  covers(p: Point) { return p.y < this.y - DEEP; }
}
