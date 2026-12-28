// Fetches the sculptures once, with progress for the title card.
import { Figure, type Sculpture } from './figure';
const LEADS = ['jet', 'rosa', 'arjun', 'chip', 'eight'] as const, EXTRAS = ['gaffer', 'makeup', 'runner', 'lizard'] as const;
export type CastName = typeof LEADS[number] | typeof EXTRAS[number] | 'stagehand' | 'trolley' | 'drone' | 'foreman' | 'greebly' | 'mower' | 'scout' | 'abductor' | 'mothership' | 'ant' | 'scorpion' | 'weed' | 'queen' | 'gill' | 'lily' | 'leech' | 'gilbert' | 'stitch' | 'bat' | 'brain' | 'brayne' | 'blob' | 'greaser' | 'jukebox' | 'dessert' | 'raptor' | 'ptero' | 'tank' | 'regina' | 'balloon' | 'wax' | 'horse' | 'grin' | 'dummy' | 'mummy' | 'hat' | 'manager' | 'spider' | 'trooper' | 'crater' | 'selenia' | 'pod' | 'hound' | 'drift' | 'dolores' | 'shoe' | 'palm' | 'tread' | 'plane' | 'army' | 'usher' | 'bike' | 'skiff' | 'flagship' | 'zorvane';
export const CREW: readonly CastName[] = EXTRAS;
/** The people in every reel. Each reel brings its own monsters. */
export const COMPANY: readonly CastName[] = [...LEADS, ...EXTRAS];
const shelf = new Map<CastName, Sculpture>(), coming = new Map<CastName, Promise<void>>();
const fetchOne = async (n: CastName) => { const r = await fetch(`cast/${n}.json`); if (!r.ok) throw new Error(`Could not load the ${n} (${r.status})`); shelf.set(n, await r.json()); };
/** Fetches sculptures that are not here yet. Asking twice costs nothing. */
export async function loadCast(names: readonly CastName[], progress: (part: number) => void = () => {}) { let done = 0; await Promise.all(names.map(async n => { let p = coming.get(n); if (!p) coming.set(n, p = fetchOne(n)); await p; progress(++done / names.length); })); }
export const arrived = (names: readonly CastName[]) => names.every(n => shelf.has(n));
export function figure(n: CastName) { const s = shelf.get(n); if (!s) throw new Error(`The ${n} is not on set yet`); return new Figure(n, s); }
