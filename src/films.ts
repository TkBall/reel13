// The Emperor's projector. Whatever film is in it is what the room is, until somebody changes the reel.
import { DIRS, type Dir, type FoeKind, type Level } from './level';
import type { Foe, Game, Hero, Point } from './sim';
export type Film = 'factory' | 'ice' | 'moon' | 'city';
export interface FilmDef { /** The reels on the machine, in the order they come round. The first is showing when you arrive. */ order: Film[]; /** Projectors. Working any of them changes the film. */ stands: { c: number; r: number }[]; /** The machine is broken, and also moves on by itself this often. */ jams: number | null }
/** One kind of barrier each. shut: how high it stands the rest of the time. open: how high in its own film. */
const OPENS: Record<string, { film: Film; open: number }> = { fountain: { film: 'ice', open: 0 }, block: { film: 'city', open: 0.9 }, ...Object.fromEntries((['^', 'v', '<', '>'] as Dir[]).map(d => ['shutter' + d, { film: 'factory' as Film, open: 0 }])) };
/** The same tired extras, in whatever costume the film needs. */
export const EXTRAS: Record<Film, FoeKind> = { factory: 'robot', ice: 'hound', moon: 'trooper', city: 'tread' };
export const PLAYERS = new Set(Object.values(EXTRAS)), /** Whatever costume they are in, the extras are the same people, and have seen this picture before. */ TROUPER = 9;
/** Three, two, one. */
export const COUNT = 1.2, BELT = 2.2;
export class Films {
  film: Film; next: Film | null = null; /** Seconds until the film changes, while it is changing. */ count = 0; /** Seconds since it last did. */ since = 0; /** Seconds until a broken machine moves on. */ jam: number; readonly stands: Point[];
  constructor(readonly def: FilmDef, private level: Level) {
    this.film = def.order[0]; this.jam = def.jams ?? 0; this.stands = def.stands.map(s => ({ x: s.c + 0.5, y: level.heights[s.r][s.c], z: s.r + 0.5 }));
    for (const row of level.kinds) for (const k of row) if (OPENS[k] && !def.order.includes(OPENS[k].film)) throw new Error(`Scene "${level.def.name}": nothing ever opens the ${k}, because ${OPENS[k].film} is not on the projector`);
  }
  private kind(c: number, r: number) { return this.level.kinds[r]?.[c] ?? ''; }
  /** What stands here changes with the film, so it is no place to be put back to. */
  shifty(c: number, r: number) { return !!OPENS[this.kind(c, r)]; }
  surface(c: number, r: number): number | undefined { const o = OPENS[this.kind(c, r)]; return o && o.film === this.film ? o.open : undefined; }
  slick(c: number, r: number) { const k = this.kind(c, r); return this.film === 'ice' && (k === 'fountain' || k === 'rink' || k.startsWith('run')); }
  carry(c: number, r: number): [number, number] | undefined { const k = this.kind(c, r); if (this.film !== 'factory' || !/^(shutter|run)./.test(k)) return undefined; const [x, z] = DIRS[k.at(-1) as Dir]; return [x * BELT, z * BELT]; }
  get coming(): Film { const o = this.def.order; return o[(o.indexOf(this.film) + 1) % o.length]; }
  near(h: Hero) { return h.down || this.count > 0 ? undefined : this.stands.find(s => Math.hypot(h.x - s.x, h.z - s.z) < 1.4 && Math.abs(h.y - s.y) < 0.6); }
  /** Threads the next reel, or one somebody insists on. */
  thread(g: Game, at: Point, film = this.coming) { if (this.count > 0) return; this.next = film; this.count = COUNT; g.emit('projector', at, this.def.order.indexOf(film)); g.emit('leader', at, 3); }
  step(g: Game, dt: number) {
    this.since += dt;
    if (this.count > 0) { const was = Math.ceil(this.count / COUNT * 3); this.count -= dt; const now = Math.ceil(this.count / COUNT * 3); if (this.count <= 0) this.change(g); else if (now < was) g.emit('leader', g.standing()[0] ?? g.heroes[0], now); return; }
    if (this.def.jams !== null && (this.jam -= dt) <= 0) this.thread(g, this.stands[0]);
  }
  private change(g: Game) {
    this.count = 0; this.film = this.next!; this.next = null; this.since = 0; this.jam = this.def.jams ?? 0; g.emit('filmChange', g.standing()[0] ?? g.heroes[0], this.def.order.indexOf(this.film));
    for (const f of [...g.foes]) { if (g.surface(f.x, f.z, f.y) > f.y + 1) { g.damage(f, 99); continue; } if (PLAYERS.has(f.kind)) this.recast(f); }
    for (const h of g.standing()) if (g.blocked(h.x, h.z, h.y)) this.eject(g, h);
  }
  private recast(f: Foe) { const kind = EXTRAS[this.film]; if (kind === f.kind) return; Object.assign(f, { kind, warn: 0, charging: false, timer: 1.2 + Math.abs(Math.sin(f.wander)) * 0.8, dazed: 0, leap: 0, sx: 0, sz: 0, vy: 0, air: false }); }
  /** Somebody was standing where a wall has just been. They are not now. */
  private eject(g: Game, h: Hero) { for (let d = 0.2; d < 4; d += 0.2) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d; if (g.groundAt(x, z, h.y) === -Infinity || g.blocked(x, z, h.y)) continue; Object.assign(h, { x, z, vx: 0, vz: 0 }); g.emit('ejected', h); return; } throw new Error('There is nowhere to put somebody the wall has closed on'); }
}
