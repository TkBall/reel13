// How the player likes the picture shown. Remembered on this device.
import { shared } from './ink';
const KEY = 'reel13-comfort', memory = (() => { try { return localStorage; } catch { return null; } })(), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export type Comfort = 'shake' | 'flashes' | 'aim' | 'slow' | 'words';
/** What each switch says about itself, in the order they appear. */
export const COMFORTS: { key: Comfort; name: string; note: string }[] = [
  { key: 'shake', name: 'Screen shake', note: 'Explosions rattle the camera.' },
  { key: 'flashes', name: 'Flashing lights', note: 'Turn off and warnings glow, not blink.' },
  { key: 'aim', name: 'Easier aiming', note: 'Shots find monsters from further off your line.' },
  { key: 'slow', name: 'Slower action', note: 'Everything runs at three-quarter speed.' },
  { key: 'words', name: 'Bigger words', note: 'Larger talking, hints and captions.' },
];
/** A device that asks for less motion gets less from the start. */
export const comfort: Record<Comfort, boolean> = { shake: !still, flashes: !still, aim: false, slow: false, words: false, ...JSON.parse(memory?.getItem(KEY) ?? '{}') as Partial<Record<Comfort, boolean>> };
/** How much wider the aim help is, and how fast time goes. */
export const helping = () => comfort.aim ? 2.4 : 1, pace = () => comfort.slow ? 0.75 : 1;
export function apply() { shared.uCalm.value = comfort.flashes ? 1 : 0.4; document.body.classList.toggle('words', comfort.words); document.body.classList.toggle('still', !comfort.shake); }
export function setComfort(key: Comfort, on: boolean) { comfort[key] = on; memory?.setItem(KEY, JSON.stringify(comfort)); apply(); }
/** A warning light: blinks, or simply stays on for anyone who would rather it did. */
export const blink = (t: number, rate: number, above = 0) => !comfort.flashes || Math.sin(t * rate) > above;
