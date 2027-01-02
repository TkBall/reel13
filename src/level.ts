import type { Boss } from './sim';
import type { Own } from './cast';
import type { HallDef } from './hall';
import type { ShopDef } from './shop';
import type { MoonDef } from './moon';
import type { StationDef } from './station';
import type { CityDef } from './city';
import type { FilmDef } from './films';
import type { HerdDef } from './herd';
import type { OozeDef } from './ooze';
import type { StormDef } from './storm';
import type { Water } from './tide';
// Turns a hand-drawn scene into data. Any mistake stops the game and says where.
export type Dir = '^' | 'v' | '<' | '>';
export const DIRS: Record<Dir, [number, number]> = { '^': [0, -1], v: [0, 1], '<': [-1, 0], '>': [1, 0] };
export interface Cell { c: number; r: number }
export interface Belt { c: number; r: number; w: number; d: number; dir: Dir; speed: number }
/** c,r is the back-left corner. "len" cells long, 2 wide, climbs in "dir" from base to top once its lever is pulled. */
export interface Escalator { c: number; r: number; len: number; dir: '^'; base: number; top: number; lever: number }
export interface Lift { c: number; r: number; base: number; top: number; lever: number }
/** An abduction saucer. It shuttles between a and b, and its beam lifts whoever stands in it from low to top. lever 0: always on. */
export interface Saucer { ax: number; az: number; bx: number; bz: number; low: number; top: number; lever: number }
export interface DronePath { ax: number; az: number; bx: number; bz: number; floor: number }
export interface Sign { text: string; x: number; y: number; z: number; w: number; side: 'front' | 'right' }
export type FoeKind = 'usher' | 'tread' | 'army' | 'plane' | 'robot' | 'trolley' | 'drone' | 'greebly' | 'mower' | 'scout' | 'ant' | 'scorpion' | 'weed' | 'gill' | 'lily' | 'leech' | 'stitch' | 'bat' | 'brain' | 'blob' | 'greaser' | 'jukebox' | 'raptor' | 'ptero' | 'tank' | 'balloon' | 'wax' | 'horse' | 'dummy' | 'mummy' | 'hat' | 'spider' | 'trooper' | 'crater' | 'pod' | 'hound' | 'drift';
export type Speaker = 'dolores' | 'zorvane' | 'vivian' | 'hero' | 'foreman' | 'blorp' | 'queen' | 'gilbert' | 'brayne' | 'splice' | 'dessert' | 'regina' | 'grin' | 'manager' | 'selenia' | 'understudy';
/** What each letter or number on a ground plan means: how high it stands and what it is made of. */
export type Legend = Record<string, { h: number; kind: string; /** There is a tunnel floor below this: thin sand ('crust') or a rock arch. */ under?: number; /** It floats, this far above the water, and sits at h when the water has gone. */ float?: number }>;
/** Rocks in the way until a plunger blows them down to height "to". */
export interface Plug { c: number; r: number; w: number; d: number; to: number; lever: number }
/** Wind, and the tumbleweeds it brings. */
export interface Gusts { dir: Dir; every: number; count: number }
/** Scenery that is only for looking at. */
export interface Prop { kind: string; x: number; y: number; z: number; turn?: number; w?: number; d?: number; h?: number; color?: number; /** Can be shot to bits, and what falls out if it is. */ breaks?: true | 'snack' | 'gem' | 'bomb' | 'pop' | 'padding' | 'double' }
export type Line = [Speaker, string | Own];
export interface SceneDef {
  name: string; legend: Legend; ground: string[]; things: string[]; props: Prop[];
  belts: Belt[]; escalators: Escalator[]; lifts: Lift[]; drones: DronePath[]; saucers: Saucer[]; plugs: Plug[]; gusts: Gusts | null; water: Water | null; storm: StormDef | null; ooze: OozeDef | null; herd: HerdDef | null; hall: HallDef | null; shop: ShopDef | null; moon: MoonDef | null; station: StationDef | null; city: CityDef | null; /** Only the palace has a projector. */ films?: FilmDef; signs: Sign[];
  opening: Line[]; levers: Record<number, Line[]>; boss: (() => Boss) | null;
}
export interface Level {
  def: SceneDef; cols: number; rows: number; heights: number[][]; kinds: string[][]; under: (number | null)[][]; float: (number | null)[][];
  start: Cell; door: Cell | null; levers: (Cell & { id: number })[];
  /** n: counts within its own kind. asleep: pretending to be a garden gnome. size: how much of it there is. */ foes: (Cell & { kind: FoeKind; n: number; asleep: boolean; size: number })[]; crew: Cell[]; gems: Cell[]; snacks: Cell[]; bombs: Cell[]; mics: Cell[]; flats: Cell[];
}

export function parseLevel(def: SceneDef): Level {
  const { ground, things, name } = def, rows = ground.length, cols = ground[0].length;
  const bad = (m: string): never => { throw new Error(`Scene "${name}": ${m}`); };
  if (things.length !== rows) bad(`ground has ${rows} rows but things has ${things.length}`);
  const kinds = ground.map(line => [...line].map(ch => def.legend[ch]?.kind));
  const heights = ground.map((line, r) => {
    if (line.length !== cols) bad(`ground row ${r} is ${line.length} wide, expected ${cols}`);
    return [...line].map((ch, c) => def.legend[ch]?.h ?? bad(`unknown ground "${ch}" at row ${r}, column ${c}`));
  });
  const under = ground.map(line => [...line].map(ch => def.legend[ch].under ?? null));
  const float = ground.map(line => [...line].map(ch => def.legend[ch].float ?? null)); if (!def.water && float.some(r => r.some(f => f !== null))) bad('something floats but there is no water');
  const found: Record<string, Cell[]> = Object.fromEntries([...'SDRTYNMUCGHBKFAaPgLlZVJOoQjrptbqhdmfsucxXywEeiI'].map(k => [k, []]));
  const levers: Level['levers'] = [];
  things.forEach((line, r) => {
    if (line.length !== cols) bad(`things row ${r} is ${line.length} wide, expected ${cols}`);
    [...line].forEach((ch, c) => {
      if (ch === '.') return;
      if (heights[r][c] === -Infinity) bad(`"${ch}" is over empty space at row ${r}, column ${c}`);
      if (/[1-9]/.test(ch)) levers.push({ c, r, id: Number(ch) });
      else if (found[ch]) found[ch].push({ c, r });
      else bad(`unknown thing "${ch}" at row ${r}, column ${c}`);
    });
  });
  if (found.S.length !== 1) bad(`needs exactly one S, found ${found.S.length}`);
  for (const g of def.hall?.gates ?? []) if (!def.hall!.lamps.some(l => l.id === g.id)) bad(`no star opens shutter ${g.id}`); for (const m of [...def.hall?.mirrors ?? [], ...def.hall?.lamps ?? []]) if ((heights[m.r]?.[m.c] ?? 9) > 0) bad(`a mirror or a star is inside a wall at row ${m.r}, column ${m.c}`);
  for (const g of def.shop?.gates ?? []) if (!def.shop!.stands.some(s => s.id === g.id)) bad(`no display stand opens grille ${g.id}`); for (const s of def.shop?.stands ?? []) if (heights[s.r]?.[s.c] !== 0) bad(`a display stand is not on the floor at row ${s.r}, column ${s.c}`); if (def.shop && found.d.length < def.shop.stands.length) bad(`${def.shop.stands.length} display stands but only ${found.d.length} dummies`);
  for (const s of def.films?.stands ?? []) if (heights[s.r]?.[s.c] !== 0) bad(`a projector is not on the floor at row ${s.r}, column ${s.c}`);
  for (const h of def.station?.hatches ?? []) if (h.keys > found.C.length) bad(`a hatch wants ${h.keys} of the crew but there are only ${found.C.length}`); if (found.x.length && !def.station) bad('there are pods but nobody has built the station');
  for (const g of def.moon?.gates ?? []) if (!def.moon!.buttons.some(b => b.id === g.id)) bad(`no button opens airlock ${g.id}`); for (const b of def.moon?.buttons ?? []) if (!(heights[b.r]?.[b.c] >= 0 && heights[b.r][b.c] < 9)) bad(`a button is not on a floor at row ${b.r}, column ${b.c}`); if (found.c.length && !def.moon) bad('there are craters but this is not the Moon');
  for (const b of def.herd?.barriers ?? []) for (let r = b.r; r < b.r + b.d; r++) for (let c = b.c; c < b.c + b.w; c++) if (kinds[r]?.[c] !== 'barrier') bad(`a barrier is listed at row ${r}, column ${c} but the plan does not show one`);
  if (!def.ooze && kinds.some(r => r.some(k => k === 'ooze' || k === 'bulge' || k === 'creep'))) bad('there is ooze on the plan but nobody has said how fast it moves'); for (const q of def.ooze?.cans ?? []) if (!(heights[q.r]?.[q.c] > -Infinity) || ['ooze', 'bulge'].includes(kinds[q.r][q.c])) bad(`a canister has nothing to stand on at row ${q.r}, column ${q.c}`);
  for (const q of def.storm?.coils ?? []) { if (!(heights[q.r]?.[q.c] > -Infinity)) bad(`a ${q.kind} is standing on nothing at row ${q.r}, column ${q.c}`); if ((q.kind === 'socket') !== (q.id !== undefined)) bad(`every socket needs an id, and nothing else does (row ${q.r}, column ${q.c})`); }
  const wired = (id: number) => levers.some(l => l.id === id) || (def.storm?.coils ?? []).some(q => q.id === id); for (const w of def.storm?.gates ?? []) if (!wired(w.socket)) bad(`no socket opens gate ${w.socket}`);
  if (found.D.length !== (def.boss ? 0 : 1)) bad(`has ${found.D.length} doors`);
  for (const m of [...def.escalators, ...def.lifts, ...def.saucers.filter(s => s.lever), ...def.plugs, ...(def.water?.valves ?? []).map(lever => ({ lever }))]) if (!wired(m.lever)) bad(`nothing pulls lever ${m.lever}`);
  const gang = (letter: string, kind: FoeKind, asleep = false, from = 0, size = 1) => found[letter].map((c, i) => ({ ...c, kind, n: i + from, asleep, size }));
  return { def, cols, rows, heights, kinds, under, float, levers, start: found.S[0], door: found.D[0] ?? null, 
    foes: [...gang('R', 'robot'), ...gang('T', 'trolley'), ...gang('Y', 'greebly'), ...gang('N', 'greebly', true, found.Y.length), ...gang('M', 'mower'), ...gang('U', 'scout'), ...gang('A', 'ant'), ...gang('a', 'ant', true, found.A.length), ...gang('P', 'scorpion'), ...gang('g', 'gill'), ...gang('L', 'lily'), ...[0, 1, 2].flatMap(i => gang('l', 'leech', false, i * 20)), ...gang('Z', 'stitch'), ...[0, 1].flatMap(i => gang('V', 'bat', true, i * 20)), ...gang('J', 'brain'), ...gang('O', 'blob', false, 0, 3), ...gang('o', 'blob', false, 10, 2), ...gang('Q', 'greaser'), ...gang('j', 'jukebox'), ...gang('r', 'raptor'), ...gang('p', 'ptero'), ...gang('t', 'tank'), ...gang('b', 'balloon'), ...gang('q', 'wax'), ...gang('h', 'horse'), ...gang('d', 'dummy'), ...gang('m', 'mummy'), ...gang('f', 'hat'), ...gang('s', 'spider'), ...gang('u', 'trooper'), ...gang('c', 'crater'), ...gang('x', 'pod', true), ...gang('X', 'pod', false, 20), ...gang('y', 'hound'), ...gang('w', 'drift', true), ...gang('E', 'tread'), ...gang('e', 'plane', false, 10), ...gang('i', 'army'), ...gang('I', 'usher')], crew: found.C,
    gems: found.G, snacks: found.H, bombs: found.B, mics: found.K, flats: found.F };
}
