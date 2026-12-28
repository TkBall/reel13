// The model city. You are enormous, it is made of balsa, and the electricity is real.
import type { Level } from './level';
import type { Game, Hero, Point } from './sim';
/** A power station stands at (c, r) and feeds every wire inside these boxes. A wire nobody feeds is always live. */
export interface CityDef { stations: { c: number; r: number; feeds: { c: number; r: number; w: number; d: number }[] }[] }
export type BlockKind = 'house' | 'shop' | 'tower' | 'power';
/** How much shooting each kind takes: so much to start with, and so much again for every square it covers. squash: goes flat if you land on it. */
export const BLOCKS: Record<BlockKind, { hp: number; each: number; score: number; squash: boolean }> = { house: { hp: 2, each: 0.5, score: 50, squash: true }, shop: { hp: 3, each: 0.7, score: 100, squash: true }, tower: { hp: 7, each: 1, score: 250, squash: false }, power: { hp: 9, each: 0.5, score: 500, squash: false } };
export interface Block { kind: BlockKind; cells: { c: number; r: number }[]; x: number; z: number; h: number; hp: number; max: number; flash: number; down: boolean; /** Seconds since it came down. */ t: number }
/** A run of wire. low: strung at knee height, so jump it. high: strung between pylons, and nobody gets past. along: which way it runs. */
export interface Wire { low: boolean; along: 'x' | 'z'; cells: { c: number; r: number }[]; live: boolean; /** The boss has trodden on it: seconds until the men come and mend it. */ mend: number; feeds: number }
/** How high a low wire is, how near counts as touching, and how long you are tied down for by the army before it hurts. */
export const KNEE = 0.62, NEAR = 0.24, TIED = 2.2, MEND = 7;
export class City {
  readonly blocks: Block[] = []; readonly wires: Wire[] = []; /** Parked where they should not be. */ readonly cars: { x: number; z: number; turn: number; flat: boolean }[] = []; private at = new Map<string, Block | Wire>();
  constructor(readonly def: CityDef, level: Level) {
    const { kinds, heights } = level, key = (c: number, r: number) => `${c},${r}`, bad = (m: string): never => { throw new Error(`Scene "${level.def.name}": ${m}`); };
    const spread = (c: number, r: number, dirs: [number, number][]) => { const k = kinds[r][c], cells: { c: number; r: number }[] = [], todo = [{ c, r }], seen = new Set<string>(); while (todo.length) { const q = todo.pop()!; if (seen.has(key(q.c, q.r)) || kinds[q.r]?.[q.c] !== k) continue; seen.add(key(q.c, q.r)); cells.push(q); for (const [a, b] of dirs) todo.push({ c: q.c + a, r: q.r + b }); } return cells; };
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) {
      const k = kinds[r][c]; if (this.at.has(key(c, r))) continue; if (k === 'road' && (c * 7 + r * 13) % 19 === 4 && level.def.things[r][c] === '.') this.cars.push({ x: c + 0.5, z: r + 0.5, turn: (c + r) % 2 ? 0 : Math.PI / 2, flat: false });
      if (k in BLOCKS) { const kind = k as BlockKind, cells = spread(c, r, [[1, 0], [-1, 0], [0, 1], [0, -1]]), n = cells.length, hp = BLOCKS[kind].hp + BLOCKS[kind].each * n, b: Block = { kind, cells, x: cells.reduce((s, q) => s + q.c + 0.5, 0) / n, z: cells.reduce((s, q) => s + q.r + 0.5, 0) / n, h: heights[r][c], hp, max: hp, flash: 0, down: false, t: 0 }; this.blocks.push(b); for (const q of cells) this.at.set(key(q.c, q.r), b); }
      else if (k.startsWith('wire')) { const along = k.endsWith('x') ? 'x' : 'z', cells = spread(c, r, along === 'x' ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]]), feeds = def.stations.findIndex(s => s.feeds.some(f => c >= f.c && c < f.c + f.w && r >= f.r && r < f.r + f.d)), w: Wire = { low: k.startsWith('wirelow'), along, cells, live: true, mend: 0, feeds }; if (!w.low && feeds < 0) bad(`nothing ever turns off the pylons at row ${r}, column ${c}`); this.wires.push(w); for (const q of cells) this.at.set(key(q.c, q.r), w); }
    }
    for (const s of def.stations) if ((this.at.get(key(s.c, s.r)) as Block | undefined)?.kind !== 'power') bad(`there is no power station at row ${s.r}, column ${s.c}`);
  }
  private block(c: number, r: number) { const b = this.at.get(`${c},${r}`); return b && 'kind' in b ? b : undefined; }
  private wire(c: number, r: number) { const w = this.at.get(`${c},${r}`); return w && 'low' in w ? w : undefined; }
  /** Rubble is flat, and so is the road under a dead wire. */
  surface(c: number, r: number): number | undefined { const b = this.block(c, r); if (b) return b.down ? 0 : undefined; const w = this.wire(c, r); return w && !w.low && !w.live ? 0 : undefined; }
  /** The live wire within reach of here, if there is one. */
  touching(x: number, z: number, y: number, near = NEAR): Wire | undefined {
    for (const w of this.wires) if (w.live) for (const q of w.cells) { if (y > (w.low ? KNEE : 9)) break; const dx = w.along === 'x' ? Math.max(0, Math.abs(x - q.c - 0.5) - 0.5) : Math.abs(x - q.c - 0.5), dz = w.along === 'z' ? Math.max(0, Math.abs(z - q.r - 0.5) - 0.5) : Math.abs(z - q.r - 0.5); if (Math.hypot(dx, dz) < (w.low ? near : near + 0.6)) return w; }
    return undefined;
  }
  /** Something has hit the building in this square. Returns whether there was one. */
  hit(g: Game, c: number, r: number, n: number, p: Point): boolean { const b = this.block(c, r); if (!b || b.down) return false; b.hp -= n; b.flash = 0.12; if (b.hp > 0) g.emit('chip', p); else this.fall(g, b); return true; }
  private fall(g: Game, b: Block) {
    b.down = true; b.t = 0; g.score += BLOCKS[b.kind].score; g.emit(b.kind === 'house' || b.kind === 'shop' ? 'crunch' : 'topple', { x: b.x, y: b.h / 2, z: b.z }, b.cells.length);
    for (const q of [...g.crew, ...g.pickups]) if (b.cells.some(s => s.c === Math.floor(q.x) && s.r === Math.floor(q.z))) q.y = 0;   // everything on the roof comes down with it, a little surprised
    const i = this.def.stations.findIndex(s => b.cells.some(q => q.c === s.c && q.r === s.r)); if (i >= 0) { for (const w of this.wires) if (w.feeds === i) w.live = false; g.emit('blackout', { x: b.x, y: 1, z: b.z }, i); }
  }
  /** Both feet, from a height. */
  stomp(g: Game, h: Hero) {
    const under = new Set([-0.28, 0.28].flatMap(a => [-0.28, 0.28].map(b => this.block(Math.floor(h.x + a), Math.floor(h.z + b))))); for (const b of under) if (b && !b.down && BLOCKS[b.kind].squash && Math.abs(h.y - b.h) < 0.1) this.fall(g, b);
    for (const f of g.foes) if ((f.kind === 'tread' || f.kind === 'army') && Math.hypot(f.x - h.x, f.z - h.z) < 0.95 && Math.abs(f.y - h.y) < 0.8) { h.safe = Math.max(h.safe, 0.3); g.damage(f, 9); }
  }
  blast(g: Game, p: Point, radius: number, n: number) { if (n > 0) for (const b of this.blocks) if (!b.down && b.cells.some(q => Math.hypot(q.c + 0.5 - p.x, q.r + 0.5 - p.z) < radius)) this.hit(g, b.cells[0].c, b.cells[0].r, n * 2, { x: b.x, y: b.h * 0.6, z: b.z }); }
  /** Rosa does not go round houses. */
  barge(g: Game, x: number, z: number, y: number) { const b = this.block(Math.floor(x), Math.floor(z)); if (b && !b.down && BLOCKS[b.kind].squash && y < b.h) this.fall(g, b); }
  /** The boss's shoe has found a live one. */
  trip(w: Wire) { w.live = false; w.mend = MEND; }
  step(g: Game, dt: number) {
    for (const b of this.blocks) { b.flash -= dt; if (b.down) b.t += dt; }
    for (const w of this.wires) if (w.mend > 0 && (w.mend -= dt) <= 0) { w.live = true; g.emit('mended', { x: w.cells[0].c + 0.5, y: 0.6, z: w.cells[0].r + 0.5 }); }
    for (const h of g.standing()) {
      if (h.grounded) for (const q of this.cars) if (!q.flat && h.y < 0.1 && Math.hypot(q.x - h.x, q.z - h.z) < 0.45) { q.flat = true; g.score += 10; g.emit('honk', { x: q.x, y: 0, z: q.z }); }
      if (h.tied > 0) { if (!h.grounded || h.dash > 0) { h.tied = 0; g.emit('snapRope', h); } else if ((h.tied -= dt) <= 0) { h.tied = 0; g.hurt(h, h.fx, h.fz); } }
      if (h.safe > 0 && h.dash <= 0) continue; const w = this.touching(h.x, h.z, h.y); if (!w || h.safe > 0) continue; const q = w.cells[0], side = w.along === 'x' ? Math.sign(h.z - q.r - 0.5) || 1 : Math.sign(h.x - q.c - 0.5) || 1; g.emit('buzz', { x: h.x, y: h.y + 0.5, z: h.z }); h.dash = 0; g.hurt(h, w.along === 'x' ? 0 : side, w.along === 'x' ? side : 0);
    }
    for (const f of g.foes) if ((f.kind === 'tread' || f.kind === 'army') && this.touching(f.x, f.z, f.y)) { g.emit('buzz', f); g.damage(f, 9); }
  }
}
