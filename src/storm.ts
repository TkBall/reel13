// Tesla coils. A bolt leaves the generator in a straight line, and every coil it meets sends it on whichever way that coil is pointing.
import type { Dir } from './level';
import { DIRS } from './level';
import type { Foe, Game } from './sim';
/** source: where the lightning comes from. socket: where it is wanted. id: what a socket switches on. fixed: bolted down. */
export interface Coil { kind: 'source' | 'coil' | 'socket'; c: number; r: number; dir: Dir; id?: number; fixed?: boolean }
/** A portcullis that sinks into the floor, or a drawbridge that swings up out of nothing. Either way it ends at height "to", and stays there. */
export interface Gate { c: number; r: number; w: number; d: number; to: number; socket: number }
/** pulse: seconds of lightning, then seconds without. */
export interface StormDef { coils: Coil[]; gates: Gate[]; pulse: { on: number; off: number } | null }
export interface Bolt { x: number; z: number; tx: number; tz: number; y: number }
/** Height of the lightning above the floor. A jump clears it. Coils are too tall to land on. */
export const WAIST = 0.62, TALL = 6, CHARGE = 0.45, WARNING = 0.6;
const CLOCK: Dir[] = ['^', '>', 'v', '<'], REACH = 0.32, FAR = 22, OPENING = 0.8, ALIVE = 5;

export class Storm {
  readonly coils: { def: Coil; x: number; y: number; z: number; dir: Dir; /** Quarter turns so far, for whoever draws it. */ turns: number; lit: boolean; /** Sockets: how full, 0 to 1. */ full: number; on: boolean }[];
  readonly gates: { def: Gate; from: number; k: number; on: boolean }[]; bolts: Bolt[] = []; /** Seconds until the lights come back on. */ fuse = 0; private clock = 0;
  constructor(readonly def: StormDef, heights: number[][]) {
    this.coils = def.coils.map(q => ({ def: q, x: q.c + 0.5, y: heights[q.r][q.c], z: q.r + 0.5, dir: q.dir, turns: CLOCK.indexOf(q.dir), lit: false, full: 0, on: false }));
    this.gates = def.gates.map(q => ({ def: q, from: heights[q.r][q.c], k: 0, on: false }));
  }
  /** Seconds until the next bolt, or 0 while it is live. */
  get wait() { const p = this.def.pulse, w = p ? Math.max(0, this.clock % (p.on + p.off) - p.on) : 0; return Math.max(this.fuse, w > 0 ? p!.on + p!.off - this.clock % (p!.on + p!.off) : 0); }
  coilAt(c: number, r: number) { return this.coils.find(q => q.def.c === c && q.def.r === r); }
  /** The floor here, if a coil or a gate has anything to do with it. */
  surface(c: number, r: number): number | undefined {
    const coil = this.coilAt(c, r); if (coil) return coil.y + TALL;
    const g = this.gates.find(({ def: d }) => c >= d.c && c < d.c + d.w && r >= d.r && r < d.r + d.d); if (!g || !g.on) return undefined;
    return g.from === -Infinity ? (g.k === 1 ? g.def.to : undefined) : g.from + (g.def.to - g.from) * g.k;
  }
  turn(q: Storm['coils'][number]) { q.turns++; q.dir = CLOCK[q.turns % 4]; }
  /** Is this point in the lightning? wide: how fat whoever is asking is. */
  touches(x: number, z: number, wide: number) { return this.bolts.find(b => { const dx = b.tx - b.x, dz = b.tz - b.z, l = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((x - b.x) * dx + (z - b.z) * dz) / l)); return Math.hypot(x - b.x - dx * k, z - b.z - dz * k) < wide; }); }
  private trace(g: Game) {
    this.bolts = []; for (const q of this.coils) q.lit = false; if (this.wait > 0) return;
    for (const s of this.coils) { let at = s; if (s.def.kind !== 'source') continue; s.lit = true;
      for (;;) { const [dx, dz] = DIRS[at.dir], y = at.y + WAIST; let x = at.x, z = at.z, next: typeof at | undefined;
        for (let d = 1; d <= FAR; d++) { const c = Math.floor(at.x + dx * d), r = Math.floor(at.z + dz * d), q = this.coilAt(c, r); if (r < 0 || c < 0 || r >= g.level.rows || c >= g.level.cols) { x += dx * 0.5; z += dz * 0.5; break; }
          if (q) { if (Math.abs(q.y - at.y) < 0.5) next = q; x = q.x - (next ? 0 : dx * 0.5); z = q.z - (next ? 0 : dz * 0.5); break; }
          if (g.level.kinds[r][c] !== 'slit' && g.surface(c + 0.5, r + 0.5, y) > y) { x += dx * 0.5; z += dz * 0.5; break; } x = c + 0.5; z = r + 0.5; }
        this.bolts.push({ x: at.x, z: at.z, tx: x, tz: z, y }); if (!next || next.lit) break; next.lit = true; if (next.def.kind !== 'coil') break; at = next; } }
  }
  step(g: Game, dt: number) {
    const dark = this.wait; this.clock += dt; if (this.fuse > 0) this.fuse -= dt; const wait = this.wait; if (dark > WARNING && wait <= WARNING && wait > 0) for (const q of this.coils) if (q.def.kind === 'source') g.emit('stormWarn', q);
    this.trace(g); for (const q of this.gates) if (q.on) q.k = Math.min(1, q.k + dt / OPENING);
    for (const q of this.coils) { if (q.def.kind !== 'socket' || q.on) continue; q.full = Math.max(0, Math.min(1, q.full + (q.lit ? dt / CHARGE : -dt / CHARGE))); if (q.full < 1) continue; q.on = true; g.emit('power', q, q.def.id); g.power(q.def.id!); for (const w of this.gates) if (w.def.socket === q.def.id) { w.on = true; g.emit('gateOpen', { x: w.def.c + w.def.w / 2, y: w.def.to, z: w.def.r + w.def.d / 2 }, w.from === -Infinity ? 1 : 0); } }
    if (!this.bolts.length) return;
    for (const h of g.standing()) { const b = this.touches(h.x, h.z, REACH); if (!b || h.y > b.y + 0.12 || h.y + 1.1 < b.y || g.through(h)) continue; const along = b.x !== b.tx, side = along ? h.z - b.z : h.x - b.x; if (h.safe <= 0) g.emit('shock', h); g.hurt(h, along ? 0 : Math.sign(side || 1), along ? Math.sign(side || 1) : 0); }
    for (const f of g.foes) if (f.hp > 0 && this.jolts(f)) { if (f.kind === 'stitch') { if (f.charge <= 0) g.emit('alive', f); f.charge = ALIVE; } else if (f.flash < -0.2) g.damage(f, 2); }
  }
  private jolts(f: Foe) { const b = this.touches(f.x, f.z, REACH + 0.12); return !!b && (f.kind === 'bat' ? Math.abs(f.y - b.y) < 0.7 : f.y < b.y && f.y + 1.2 > b.y); }
}
