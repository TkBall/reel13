// The posters won so far on this device, and who was starring at the time.
import type { HeroName } from './heroes';
import { memory } from './memory';
const KEY = 'reel13-posters', won: Record<string, HeroName> = JSON.parse(memory?.getItem(KEY) ?? '{}');
/** Win it again with somebody else and it is reprinted with their face on. */
export function award(poster: string, star: HeroName) { won[poster] = star; memory?.setItem(KEY, JSON.stringify(won)); }
export const starOf = (poster: string): HeroName | undefined => won[poster];
