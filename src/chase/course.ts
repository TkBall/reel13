// The road, drawn as rows of seven lanes. Read each block from the top: the first row reaches you first.
//   c film cans (jump or dodge)   F set flat (shoot it or dodge)   = a hole right across (jump)   L or R giant clapperboard, blocks that half
//   r reel rolling at you (dodge or jump)   s flying scout   p stagehand on a sled   t ticket   T ticket in the air   h popcorn   b bomb
export const LANES = 7, LANE = 1.15, ROW = 15;
export type Mark = 'c' | 'F' | '=' | 'L' | 'R' | 'r' | 's' | 'p' | 't' | 'T' | 'h' | 'b';
export interface Item { s: number; x: number; kind: Mark }
export interface Act { name: string; /** The road ahead looks like this. */ look: 'backlot' | 'canyon' | 'tunnel' | 'drivein'; from: number; to: number }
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
};
/** An exclamation mark flips a block left to right. */
const ACTS: { name: string; look: Act['look']; blocks: string[] }[] = [
  { name: 'The Backlot', look: 'backlot', blocks: ['ease', 'cans', 'hop', 'scout', 'flats', 'door', 'gift'] },
  { name: 'Canyon of Cans', look: 'canyon', blocks: ['cans!', 'hole', 'chaser', 'reels', 'hole!', 'slalom', 'bang'] },
  { name: 'The Projector Tunnel', look: 'tunnel', blocks: ['scouts', 'steps', 'short', 'pinch', 'chaser!', 'maze', 'slalom!', 'gift!'] },
  { name: 'The Last Drive-In', look: 'drivein', blocks: ['rest', 'cans', 'hop', 'rest', 'flats!', 'hole', 'rest', 'rest'] },
];
export const acts: Act[] = [], items: Item[] = [];
let row = 3;
for (const a of ACTS) { const from = row * ROW; for (const word of a.blocks) { const flip = word.endsWith('!'), rows = BLOCKS[flip ? word.slice(0, -1) : word]; if (!rows) throw new Error(`The road has no block called "${word}"`);
  for (const text of rows) { if (text.length !== LANES) throw new Error(`Block "${word}": "${text}" is not ${LANES} lanes wide`); const lanes = flip ? [...text].reverse().map(c => c === 'L' ? 'R' : c === 'R' ? 'L' : c) : [...text];
    if (lanes[0] === '=') items.push({ s: row * ROW, x: 0, kind: '=' }); else lanes.forEach((ch, i) => { if (ch !== '.') items.push({ s: row * ROW, x: ch === 'L' ? -2.1 : ch === 'R' ? 2.1 : (i - 3) * LANE, kind: ch as Mark }); }); row++; } }
  acts.push({ name: a.name, look: a.look, from, to: row * ROW }); }
export const LENGTH = (row + 2) * ROW;
/** Where Zorvane's flagship drops in. */
export const SHIP_AT = acts[3].from + ROW;
