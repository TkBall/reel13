// Who shouts, and when. The voices go over the ordinary effects, never instead of them.
import type { RideEvent } from './chase/rules';
import type { HeroName } from './heroes';
import type { EventName } from './sim';
import { cry } from './sound';
type Act = 'jump' | 'special' | 'hurt' | 'fall' | 'down' | 'cheer';
/** What each happening is worth shouting about: the act, how much it matters, and how often. */
const LINES: Partial<Record<EventName | RideEvent, [Act, number, number]>> = {
  jump: ['jump', 1, .34], bikeJump: ['jump', 1, .4], ramp: ['special', 2, .7],
  charge: ['special', 2, .5], blink: ['special', 2, .34], roll: ['special', 2, .4], crate: ['special', 2, .5], boost: ['special', 2, 1],
  bomb: ['special', 3, 1], meteor: ['special', 3, 1], gravity: ['special', 3, 1], stuntDouble: ['special', 3, 1], teaBreak: ['special', 3, 1],
  free: ['cheer', 3, 1], hurt: ['hurt', 4, 1], bikeHit: ['hurt', 4, 1], fall: ['fall', 5, 1], bikeFall: ['fall', 5, 1], down: ['down', 6, 1],
};
/** A hero with something to say. */
export function heroSays(name: EventName | RideEvent, who: HeroName, pan: number, far: number) { const l = LINES[name]; if (l && Math.random() < l[2]) cry(`${who}-${l[0]}`, who, l[1], pan, far); }
/** A monster that has been hit, or finished. Only so many of them get to complain at once. */
export function monsterSays(kind: string, dead: boolean, pan: number, far: number) { return cry(`${kind}-${dead ? 'die' : 'hit'}`, 'monster', dead ? 2 : 1, pan, far); }
