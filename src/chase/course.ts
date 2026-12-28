// The road, drawn as rows of seven lanes. Read each block from the top: the first row reaches you first.
//   c film cans (jump or dodge)   F set flat (shoot it or dodge)   = a hole right across (jump)   L or R giant clapperboard, blocks that half
//   ~ a hole too long to jump: hit a ramp ^, or boost across   w low wires right across (do NOT be in the air)   o balloon ghoul, bursts if you brush past (shoot it or stay clear)   H carousel horse from behind
//   [ or ] that half of the road has been cut away, and a bit over (be on the other)   m a popcorn meteor, landing just as you get there (dodge, jump or shoot)   M the same, but it picks your lane when it starts to fall   G a rocket guard, who picks a lane and dives down it
//   r reel rolling at you (dodge or jump)   s flying scout   p stagehand on a bike   t ticket   T ticket in the air   h popcorn   b bomb
export const LANES = 7, LANE = 1.15, ROW = 17;
export type Mark = 'c' | 'F' | '=' | 'L' | 'R' | 'r' | 's' | 'p' | 't' | 'T' | 'h' | 'b' | '~' | '^' | 'w' | 'o' | 'H' | 'g' | '[' | ']' | 'm' | 'M' | 'G';
export interface Item { s: number; x: number; kind: Mark }
/** A whole road. boss: who turns up, and where. */
export interface Course { acts: Act[]; items: Item[]; length: number; cruise: number; /** Metres between rows. Faster roads need longer ones. */ row: number; boss: 'flagship' | 'wheel' | 'shears'; bossAt: number }
export interface Act { name: string; /** The road ahead looks like this. */ look: 'backlot' | 'canyon' | 'tunnel' | 'drivein' | 'fair' | 'ghost' | 'dipper' | 'pier' | 'launch' | 'belt' | 'cutting' | 'palace'; /** Out in space, where a jump hangs. */ light?: true; from: number; to: number }
const BLOCKS: Record<string, string[]> = {
  ease: ['...t...', '...t...', '..t....', '.t.....', '..t....', '...t...'],
  cans: ['.......', 'ccc.t..', '....t..', '...t...', '..t.ccc', '..t....'],
  hop: ['...t...', '...T...', 'ccccccc', '...T...', '.......', '.......'],
  hole: ['.......', '...t...', '...T...', '=======', '...T...', '.......'],
  flats: ['.......', 'FF.t.FF', '...t...', '.tFFFFF', '.t.....', '.......'],
  door: ['.......', '.....t.', 'L....t.', '.....t.', '...t...', '.......'],
  slalom: ['L....t.', '.......', '.t....R', '.......', 'L....t.', '.......'],
  scout: ['...s...', '..t....', '..t....', '....t..', '....t..', '.......'],
  scouts: ['.s...s.', '.......', 'cc...cc', '...t...', '...t...', '.......'],
  chaser: ['p......', '....t..', '.....t.', '.....t.', '....t..', '.......'],
  reels: ['.......', 'r..t..r', '.......', '..t.r..', '..t....', '.r...r.'],
  gift: ['...t...', '..tht..', '...t...', '.......', '.......', '.......'],
  bang: ['...t...', '..tbt..', '...t...', '.......', '.......', '.......'],
  steps: ['.......', '..T....', 'ccccccc', '....t..', '....T..', '======='],
  maze: ['ccccF.t', '.......', '.t.Fccc', '.......', 'ccF.tcc', '.......'],
  pinch: ['.......', 'L....t.', '.....T.', '....ccc', '.t.....', '.t....R'],
  rest: ['.......', '.......', '.......', '.......', '.......', '.......'],
  short: ['.......', '.......'],
  leap: ['...t...', '.^...^.', '~~~~~~~', '.T...T.', '.......', '.......'],
  bigleap: ['.t...t.', '^..^..^', '~~~~~~~', '...T...', '..t....', '.......'],
  wires: ['.......', '..t....', 'wwwwwww', '..t....', '...t...', '.......'],
  limbo: ['ccccccc', '.......', '.......', 'wwwwwww', '...t...', '.......'],
  trap: ['.......', 'cc.t.cc', '...t...', 'wwwwwww', '...t...', 'ccccccc'],
  balloons: ['.......', 'o.....o', '...t...', '...o...', '.t.....', '.o....t'],
  bunch: ['.......', 'ooooot.', '.......', '.tooooo', '.......', 'oo.t.oo'],
  horse: ['H......', '....t..', '.....t.', '...t...', '..t....', '.......'],
  horses: ['H.....H', '...t...', '.......', '.t...t.', '.......', '.......'],
  narrow: ['FF..FFF', 'FF.TFFF', 'FFF..FF', 'FFFT.FF', 'FF..FFF', '.......'],
  mob: ['oo...oo', '...t...', 'o.ooo.o', '.t...t.', 'ooo.o.o', '...t...'],
  stampede: ['H..H..H', '...t...', 'cc...cc', '...t...', 'o..o..o', '.t.....'],
  derby: ['H.....H', '..t....', 'r..r...', '....t..', '...r..r', '.......'],
  half: ['...t...', '[...t..', '[....t.', '...t...', '.......', '.......'],
  zigzag: ['.......', '[....t.', '[...t..', '...t...', '..t...]', '.t....]', '.......', '.......'],
  ledge: ['.......', '[...t..', '[..cc..', '[....t.', '...t...', '.......'],
  shower: ['.......', '.m.M...', '....t.m', '..m.t..', '..tM...', '.......'],
  storm: ['..m.m..', '...M...', 'm..t..m', '...M...', '.m..tm.', '...M...', '.......'],
  hail: ['...M...', '..t....', '...M...', '....t..', '...M...', '.......'],
  combo: ['...G...', '[....t.', '.......', '..t...]', '.......', 'ccccccc', '.......', '.......'],
  guard: ['...G...', '..t....', '..t....', '....t..', '....t..', '.......'],
  guards: ['.G...G.', '...t...', '...t...', 'm.....m', '...t...', '.......'],
  planks: ['.......', '=======', '...t...', '...t...', '=======', '...T...'],
};
/** An exclamation mark flips a block left to right. */
type Plan = { name: string; look: Act['look']; light?: true; blocks: string[] }[];
const FLIGHT: { name: string; look: Act['look']; blocks: string[] }[] = [
  { name: 'The Backlot', look: 'backlot', blocks: ['ease', 'cans', 'hop', 'scout', 'flats', 'door', 'gift'] },
  { name: 'Canyon of Cans', look: 'canyon', blocks: ['cans!', 'hole', 'chaser', 'reels', 'hole!', 'slalom', 'bang'] },
  { name: 'The Projector Tunnel', look: 'tunnel', blocks: ['scouts', 'steps', 'short', 'pinch', 'chaser!', 'maze', 'slalom!', 'gift!'] },
  { name: 'The Last Drive-In', look: 'drivein', blocks: ['rest', 'cans', 'hop', 'rest', 'flats!', 'hole', 'rest', 'rest'] },
];
const RUNAWAY: Plan = [
  { name: 'The Fairground Road', look: 'fair', blocks: ['ease', 'balloons', 'wires', 'horse', 'mob', 'leap', 'limbo', 'gift'] },
  { name: 'The Ghost Train', look: 'ghost', blocks: ['narrow', 'trap', 'stampede', 'slalom', 'mob!', 'wires', 'derby', 'bunch', 'bang'] },
  { name: 'The Big Dipper', look: 'dipper', blocks: ['bigleap', 'stampede!', 'planks', 'mob', 'leap', 'derby!', 'pinch', 'limbo', 'gift!'] },
  { name: 'The End of the Pier', look: 'pier', blocks: ['rest', 'hop', 'balloons', 'wires', 'rest', 'hole', 'balloons!', 'leap', 'rest', 'hop', 'rest', 'rest'] },
];
const CUT: Plan = [
  { name: 'The Launching Lot', look: 'launch', blocks: ['ease', 'half', 'cans', 'guard', 'zigzag', 'flats', 'hop', 'half!', 'gift', 'bigleap'] },
  { name: 'The Popcorn Belt', look: 'belt', light: true, blocks: ['short', 'shower', 'guards', 'hole', 'storm', 'zigzag', 'hail', 'gift!', 'guard', 'shower!', 'bang'] },
  { name: 'The Cutting Room', look: 'cutting', light: true, blocks: ['zigzag!', 'guards', 'ledge', 'storm!', 'combo', 'hail', 'ledge!', 'leap', 'gift!', 'combo!'] },
  { name: 'The Gates of the Palace', look: 'palace', light: true, blocks: ['rest', 'rest', 'hail', 'rest', 'hop', 'rest', 'hail', 'rest', 'hop', 'rest', 'rest', 'rest', 'rest'] },
];
function lay(plan: Plan, cruise: number, boss: Course['boss'], gap = ROW): Course {
const acts: Act[] = [], items: Item[] = [];
let row = 3;
for (const a of plan) { const from = row * gap; for (const word of a.blocks) { const flip = word.endsWith('!'), rows = BLOCKS[flip ? word.slice(0, -1) : word]; if (!rows) throw new Error(`The road has no block called "${word}"`);
  for (const text of rows) { if (text.length !== LANES) throw new Error(`Block "${word}": "${text}" is not ${LANES} lanes wide`); const lanes = flip ? [...text].reverse().map(c => ({ L: 'R', R: 'L', '[': ']', ']': '[' } as Record<string, string>)[c] ?? c) : [...text];
    if ('=~w'.includes(lanes[0])) items.push({ s: row * gap, x: 0, kind: lanes[0] as Mark }); else lanes.forEach((ch, i) => { if (ch !== '.') items.push({ s: row * gap, x: ch === 'L' || ch === '[' ? -2.1 : ch === 'R' || ch === ']' ? 2.1 : (i - 3) * LANE, kind: ch as Mark }); }); row++; } }
  acts.push({ name: a.name, look: a.look, light: a.light, from, to: row * gap }); }
return { acts, items, length: (row + 2) * gap, cruise, row: gap, boss, bossAt: acts[3].from + gap };
}
export const flight = lay(FLIGHT, 30, 'flagship'), runaway = lay(RUNAWAY, 38, 'wheel', 19), finalCut = lay(CUT, 46, 'shears', 21);
