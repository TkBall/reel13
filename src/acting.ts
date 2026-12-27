// How each member of the cast moves. Used by the game and by the comic page.
import * as THREE from 'three';
import type { HeroName } from './heroes';
import { euler, V3, walk, type Figure, type Move } from './figure';
const still: Move = { fwd: 0, side: 0, grounded: true, vy: 0, t: 0, stride: 0, arms: 'hips' }, HIDE = .0001;

export function actJet(f: Figure, m: Partial<Move>) {
  const v = { ...still, arms: 'guns' as const, ...m }, { lean, run } = walk(f, v), air = v.grounded ? 0 : 1, wind = Math.min(1, run + air * .6), up = air * Math.max(-.6, Math.min(1.1, -v.vy * .16));
  [-.25, -.55, -.8, -.9].forEach((droop, i) => f.set(`scarf${i + 1}`, euler((droop + up) * (1 - wind * .72) + up * .5 + lean * .3 + Math.sin(v.t * (5 + wind * 9) - i * 1.15) * (.05 + wind * .2) * (.5 + i * .35), Math.sin(v.t * 4.1 - i) * .16 * (.4 + i * .3))));
  f.set('flame', euler(lean * .5)); const s = v.hover ? .8 + Math.random() * .5 : HIDE; f.bone.flame.scale.set(v.hover ? 1 : HIDE, s, v.hover ? 1 : HIDE);
}
/** Cloth, hair and coat-tails that hang down and stream behind. */
const stream = (f: Figure, names: string[], t: number, wind: number, up: number, stiff: number[]) => names.forEach((n, i) => f.set(n, euler(stiff[i] * wind + up * .5 + Math.sin(t * (3 + wind * 8) - i * 1.1) * (.04 + wind * .13) * (.6 + i * .3), Math.sin(t * 2.6 - i) * .08)));
const air = (v: Move) => v.grounded ? 0 : Math.max(-.5, Math.min(1.3, -v.vy * .16));
export function actRosa(f: Figure, m: Partial<Move>) { const v = { ...still, arms: 'box' as const, ...m }, { run } = walk(f, v), wind = Math.min(1, run + (v.grounded ? 0 : .5)); stream(f, ['cape1', 'cape2', 'cape3'], v.t, wind, air(v), [.55, .9, 1.15]); stream(f, ['braid1', 'braid2'], v.t + 1, wind, air(v), [.7, 1]); }
export function actArjun(f: Figure, m: Partial<Move>) { const v = { ...still, arms: 'projector' as const, ...m }, { run } = walk(f, v), wind = Math.min(1, run + (v.grounded ? 0 : .5)); for (const [n, s] of [['L', 1], ['R', -1]] as const) f.set('tail' + n, euler(.34 * wind + air(v) * .5 + Math.sin(v.t * 11 + s) * .07 * wind, 0, s * (.05 + .1 * wind))); f.set('spark'); }
export function actChip(f: Figure, m: Partial<Move>) { const v = { ...still, arms: 'pistol' as const, ...m }; walk(f, v); f.set('tag1', euler(Math.sin(v.t * 7) * .3, 0, Math.sin(v.t * 5.3) * .4)); f.set('quiff', f.world('head').clone().multiply(euler(Math.sin(v.t * 9) * .05 - (v.grounded ? 0 : .12)))); }
/** Built wider than the others, so nothing folds quite the way it was designed to. */
export function actEight(f: Figure, m: Partial<Move>) { const v = { ...still, arms: 'pistol' as Move['arms'], ...m }; if (v.arms === 'hips' || v.arms === 'rest') v.arms = 'brute'; if (v.arms === 'cheer') v.arms = 'raise'; walk(f, v, 1.12); f.set('jaw', f.world('head').clone().multiply(euler(Math.max(0, Math.sin(v.t * 2.2) - .8) * 1.2 + (v.kick ?? 0) * .15))); }
export const ACT: Record<HeroName, (f: Figure, m: Partial<Move>) => void> = { jet: actJet, rosa: actRosa, arjun: actArjun, chip: actChip, eight: actEight };
/** The bike under its riders. lean: which way it is being steered. puff: how long the flames are. */
export function actBike(f: Figure, roll: number, lean: number, puff: number) { f.set('body'); f.set('bars', euler(0, -lean * .5)); f.set('wheelF', f.world('bars').clone().multiply(euler(roll))); f.set('wheelB', euler(roll)); for (const n of ['flameL', 'flameR']) { f.set(n); f.bone[n].scale.set(1 + puff * .12, 1 + puff * .12, puff * (.9 + Math.random() * .2)); } }
/** Where the gunner sits, up and back from the driver. */
export const PILLION = { y: .15, z: .48 };
/** warn: 0..1, how close it is to firing. */
export function actStagehand(f: Figure, m: Partial<Move>, warn = 0) {
  const v = { ...still, arms: 'brute' as const, ...m }; if (warn > 0) { v.arms = 'aim'; v.fwd = v.side = 0; v.lean = .1; }
  walk(f, v, 1.15); f.set('jaw', euler(warn > 0 ? .42 + Math.sin(v.t * 40) * .1 : Math.max(0, Math.sin(v.t * 2.2) - .86) * 1.6)); f.bone.chest.scale.setScalar(warn > 0 ? 1.04 + Math.sin(v.t * 50) * .025 : 1);
}
export function actCrew(f: Figure, t: number, freed: boolean, seed: number) {
  const hop = freed ? Math.max(0, Math.sin(t * 9 + seed)) : 0;
  walk(f, { ...still, t: t + seed, arms: freed ? 'cheer' : 'bound', grounded: hop < .1, vy: 1, look: freed ? 0 : Math.sin(t * 2.3 + seed) * .5, nod: freed ? -.15 : .12, lean: freed ? 0 : .14 + Math.sin(t * 7 + seed) * .04 });
  if (f.bone.tail1) { f.set('tail1', euler(0, Math.sin(t * 5) * .4)); f.set('tail2', euler(0, Math.sin(t * 5 - 1) * .7)); } f.root.position.y += hop * .34;
}
export function actTrolley(f: Figure, t: number, roll: number, mood: 'wait' | 'rattle' | 'charge' | 'fall') {
  const r = mood === 'rattle' ? 1 : mood === 'charge' ? .55 : .06; f.set('body', euler(mood === 'charge' ? -.08 : mood === 'fall' ? t * 7 : 0, 0, Math.sin(t * 58) * .07 * r)); f.set('wheelA', euler(roll)); f.set('wheelB', euler(roll));
  f.set('pot', euler(mood === 'charge' ? .22 : mood === 'rattle' ? -.16 : Math.sin(t * 1.7) * .03, mood === 'wait' ? Math.sin(t * .9) * .5 : 0, Math.sin(t * 47) * .1 * r)); f.set('lid', euler(-.1 - r * .3 * Math.abs(Math.sin(t * 33)))); f.bone.lid.position.y = .42 + r * .09 * Math.abs(Math.sin(t * 33));
}
export function actDrone(f: Figure, t: number, warn: boolean, seed: number) {
  const sway = Math.sin(t * 2.4 + seed); f.set('body', euler(Math.sin(t * 1.9 + seed) * .06, 0, sway * .1)); f.set('rotor', euler(0, t * 24)); const blink = Math.max(0, Math.sin(t * 1.3 + seed * 3) - .97) * 30, shut = warn ? -.75 : -.35 + blink;
  f.set('lidA', euler(-shut * .9)); f.set('lidB', euler(shut * .9)); for (let i = 0; i < 4; i++) f.set(`door${i}`, new THREE.Quaternion().setFromAxisAngle(V3(Math.cos(i * Math.PI / 2), 0, -Math.sin(i * Math.PI / 2)), (warn ? -.75 : -.3) + Math.sin(t * 3 + i) * .05));
  f.set('tail1', euler(sway * .2, 0, Math.sin(t * 2.4 - .8) * .25)); f.set('tail2', euler(0, 0, Math.sin(t * 2.4 - 1.5) * .45)); f.set('tail3', euler(0, 0, Math.sin(t * 2.4 - 2.2) * .7));
}
/** look: -1..1, where the claw is. dizzy: 0 or 1. */
export function actForeman(f: Figure, t: number, look: number, dizzy: boolean, slam = false) {
  f.set('base'); const heave = Math.sin(t * 3) * .02; f.set('body', euler(dizzy ? .12 : 0, look * .08, dizzy ? Math.sin(t * 4) * .06 : 0)); f.set('head', euler(dizzy ? .2 : slam ? .12 : -.02 + heave, look * .32, dizzy ? Math.sin(t * 5) * .2 : Math.sin(t * 1.7) * .03));
  f.set('jaw', euler(dizzy ? .3 : slam ? .26 : Math.max(0, Math.sin(t * 9)) * .07)); f.set('lidL', euler(dizzy ? .55 : -.05)); f.set('lidR', euler(dizzy ? .1 : -.05));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('pupil' + n); const b = f.bone['pupil' + n], h = f.homeOf('pupil' + n).clone().sub(f.homeOf('head')); b.position.set(h.x + (dizzy ? Math.cos(t * 11 * s) * .1 : look * .09), h.y + (dizzy ? Math.sin(t * 11) * .1 : -.05), h.z + .02); }
  f.set('armL', euler(Math.sin(t * 2) * .05 - (slam ? .25 : 0), 0, dizzy ? -.25 : 0)); f.set('clip', euler(Math.sin(t * 2 + 1) * .06)); f.set('armR', euler(slam ? -1.1 : Math.sin(t * 1.6) * .1, 0, dizzy ? .2 : 0)); f.set('fistR', euler(slam ? -1.2 : 0));
}

/** gnome: a garden ornament. crouch: about to jump. */
export function actGreebly(f: Figure, mood: 'gnome' | 'run' | 'crouch' | 'leap', t: number, stride: number, speed: number, vy: number) {
  const still_ = mood === 'gnome', arms = mood === 'leap' || mood === 'crouch' ? 'raise' as const : 'brute' as const, low = mood === 'crouch' ? .3 + Math.sin(t * 60) * .04 : 0;
  walk(f, { ...still, t: still_ ? 0 : t, arms, fwd: mood === 'run' ? speed * 1.4 : 0, stride, grounded: mood !== 'leap', vy, lean: mood === 'leap' ? .35 : low, nod: still_ ? 0 : -.12 - low * .6, look: mood === 'run' ? Math.sin(t * 3) * .25 : 0 }, .46);
  if (!still_) f.set('head', euler(-.12 - low * .5, 0, Math.sin(t * 11) * .12)); f.set('jaw', euler(still_ ? 0 : mood === 'run' ? .2 + Math.sin(t * 17) * .16 : .55)); f.set('hat', euler(still_ ? 0 : -.22 + Math.sin(t * 11 - 1) * .1, 0, still_ ? 0 : .22 + Math.sin(t * 11 - .6) * .12)); f.set('tip', euler(still_ ? 0 : -.5 + Math.sin(t * 11 - 1.6) * .3, 0, still_ ? 0 : .5 + Math.sin(t * 11 - 1.2) * .3));
  f.set('beard', euler(still_ ? 0 : .5, 0, still_ ? 0 : Math.sin(t * 13) * .2)); f.bone.beard.position.y = f.homeOf('beard').y - f.homeOf('head').y - (still_ ? 0 : .17);   // the elastic has gone
}
export function actMower(f: Figure, t: number, roll: number, mood: 'mow' | 'rev' | 'chase' | 'stall') {
  const r = { mow: .25, rev: 1.3, chase: .8, stall: .1 }[mood], dead = mood === 'stall'; f.set('body', euler(mood === 'rev' ? -.12 : dead ? .06 : 0, 0, Math.sin(t * 62) * .03 * r)); f.set('engine', euler(0, 0, Math.sin(t * 55) * .06 * r)); f.set('bars', euler(Math.sin(t * 43) * .03 * r + (mood === 'chase' ? .1 : 0)));
  f.set('blades', euler(dead ? .3 : t * (mood === 'mow' ? 14 : 34))); f.set('jaw', euler(mood === 'rev' || mood === 'chase' ? .18 + Math.sin(t * 24) * .14 : 0)); f.set('wheelA', euler(roll * 1.2)); f.set('wheelB', euler(roll)); for (const [n, s] of [['L', 1], ['R', -1]] as const) f.set('lid' + n, euler(dead ? .5 : 0, 0, dead ? s * .75 : mood === 'mow' ? s * .15 : -s * .1));
}
export function actScout(f: Figure, t: number, warn: boolean) {
  f.set('body', euler(.1 + Math.sin(t * 2.3) * .07, 0, Math.sin(t * 1.9) * .13)); f.set('ring', new THREE.Quaternion().copy(f.world('body')).multiply(euler(0, t * (warn ? 9 : 2.4)))); f.set('head', euler(warn ? .12 : 0, warn ? 0 : Math.sin(t * 1.4) * .5, Math.sin(t * 5) * .06)); f.set('jaw', euler(warn ? .5 : Math.max(0, Math.sin(t * 7)) * .15, 0)); f.set('gun', euler(.1 + (warn ? Math.sin(t * 60) * .06 : 0))); f.bone.gun.scale.setScalar(warn ? 1.25 + Math.sin(t * 40) * .12 : 1);
}
export function actAbductor(f: Figure, t: number, vx: number, vz: number) {
  f.set('body', euler(vz * .05 + Math.sin(t * 1.7) * .03, 0, -vx * .05 + Math.sin(t * 2.1) * .03)); f.set('ring', new THREE.Quaternion().copy(f.world('body')).multiply(euler(0, t * 1.6))); f.set('dish', new THREE.Quaternion().copy(f.world('body')).multiply(euler(0, t * 2.2))); for (let i = 0; i < 3; i++) f.set('leg' + i, f.world('body'));
}
/** look: which way the Admiral is glaring. */
export function actMothership(f: Figure, t: number, look: number, hit: boolean, panic: boolean) {
  f.set('body'); f.set('ring', euler(0, t * .5)); f.set('cannon', euler(0, t)); f.set('arm'); const g = euler(0, look), mad = hit || panic ? 1 : 0;
  f.set('blorp', euler(0, look + Math.sin(t * 1.1) * .05, Math.sin(t * (panic ? 14 : 2)) * (panic ? .16 : .04))); f.set('head', g.clone().multiply(euler(hit ? -.25 : Math.sin(t * 2.4) * .06, Math.sin(t * .8) * .2, Math.sin(t * (panic ? 17 : 1.7)) * (panic ? .2 : .06)))); f.set('jaw', g.clone().multiply(euler(mad ? .5 : Math.max(0, Math.sin(t * 8) * Math.sin(t * 1.3)) * .35)));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { const a = g.clone().multiply(euler(panic ? -1.4 + Math.sin(t * 16 + s) * .4 : Math.sin(t * 3 + s) * .12, 0, 0)); f.set('arm' + n, a); f.set('elbow' + n, a.clone().multiply(euler(panic ? -.4 : Math.sin(t * 5 + s * 2) * .15))); f.set('hand' + n); }
}

/** Tripod gait: front and back of one side move with the middle of the other. Works for eight legs too. */
function scuttle(f: Figure, body: THREE.Quaternion, names: string[], stride: number, go: number, splay = 0, twitch = 0) {
  names.forEach((n, i) => { for (const [side, s] of [['L', 1], ['R', -1]] as const) { const p = ((stride + (i + (s > 0 ? 0 : 1)) % 2 * .5) % 1 + 1) % 1, up = p > .5 ? Math.sin((p - .5) * 6.2832) : 0, swing = p < .5 ? 1 - p * 4 : (p - .5) * 4 - 1; const q = body.clone().multiply(euler(0, -s * swing * .34 * go, s * (up * .3 * go + splay) + Math.sin(twitch * 23 + i * 2 + s) * (twitch ? .16 : 0))); f.set('hip' + n + side, q); f.set('shin' + n + side, q.clone().multiply(euler(0, 0, -s * (up * .25 * go + splay * 1.4)))); } });
}
export function actAnt(f: Figure, t: number, stride: number, mood: 'buried' | 'run' | 'chitter' | 'lunge') {
  const chew = mood === 'chitter' ? .5 + Math.sin(t * 55) * .3 : mood === 'lunge' ? .75 : .1 + Math.sin(t * 5) * .1, b = euler(mood === 'chitter' ? -.24 : mood === 'lunge' ? .14 : mood === 'buried' ? -.5 : 0, 0, Math.sin(stride * 6.28) * .05); f.set('body', b); scuttle(f, b, ['A', 'B', 'C'], stride, mood === 'buried' ? 0 : 1);
  const h = euler(mood === 'chitter' ? -.35 : mood === 'lunge' ? -.1 : mood === 'buried' ? -.3 : Math.sin(t * 3) * .05, mood === 'buried' ? Math.sin(t * 1.3) * .5 : Math.sin(t * 2.1) * .14); f.set('head', h); for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('jaw' + n, h.clone().multiply(euler(0, s * chew))); f.set('ant' + n, h.clone().multiply(euler(Math.sin(t * 7 + s) * .22, Math.sin(t * 5 + s * 2) * .2))); } f.set('tail', b.clone().multiply(euler(mood === 'chitter' ? .4 : -.06 + Math.sin(t * 4) * .06)));
}
export function actScorpion(f: Figure, t: number, stride: number, warn: number) {
  const w = warn > 0 ? 1 : 0, b = euler(-.1 * w); f.set('body', b); scuttle(f, b, ['A', 'B', 'C', 'D'], stride, 1); const h = euler(-.12 * w, Math.sin(t * 1.2) * .16 * (1 - w)); f.set('head', h); f.set('jaw', h.clone().multiply(euler(w ? Math.sin(t * 40) * .16 : 0))); f.set('hat', h.clone().multiply(euler(w * -.16)));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { const a = b.clone().multiply(euler(-.1 - w * .5 + Math.sin(t * 2.4 + s) * .1, s * (.1 + w * .3))); f.set('arm' + n, a); const c = a.clone().multiply(euler(0, Math.sin(t * 1.9 + s) * .14)); f.set('claw' + n, c); f.set('pinch' + n, c.clone().multiply(euler(0, -s * (.12 + Math.max(0, Math.sin(t * (w ? 22 : 3) + s * 2)) * .35)))); }
  let q = b; for (let i = 0; i < 5; i++) { q = q.clone().multiply(euler(w ? -.13 : Math.sin(t * 2 - i * .6) * .05, 0, Math.sin(t * 1.6 - i * .5) * .06)); f.set('tail' + i, q); } f.set('sting', q); f.bone.sting.scale.setScalar(1 + w * (.35 + Math.sin(t * 45) * .12));
}
export function actQueen(f: Figure, t: number, stride: number, mood: 'stalk' | 'roar' | 'charge' | 'stuck', hit: boolean) {
  const stuck = mood === 'stuck', b = euler(mood === 'roar' ? -.2 : mood === 'charge' ? .1 : stuck ? -.1 : 0, 0, stuck ? Math.sin(t * 13) * .06 : Math.sin(stride * 6.28) * .04); f.set('body', b); scuttle(f, b, ['A', 'B', 'C'], stride, stuck ? 0 : 1, stuck ? .32 : 0, stuck ? t : 0);
  const h = euler(mood === 'roar' ? -.42 : mood === 'charge' ? .16 : stuck ? -.25 + (hit ? .2 : 0) : Math.sin(t * 1.4) * .05, stuck ? Math.sin(t * 9) * .3 : Math.sin(t * .9) * .16, stuck ? Math.sin(t * 7) * .12 : 0), chew = mood === 'roar' ? .55 + Math.sin(t * 50) * .15 : mood === 'charge' ? .4 : stuck ? .3 + Math.sin(t * 18) * .3 : .08 + Math.sin(t * 3) * .08; f.set('head', h);
  f.set('hive', h.clone().multiply(euler(Math.sin(t * (stuck ? 14 : 4)) * (stuck ? .16 : .04) - (mood === 'charge' ? .14 : 0), 0, Math.sin(t * (stuck ? 11 : 3)) * (stuck ? .2 : .04)))); for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('jaw' + n, h.clone().multiply(euler(0, s * chew))); f.set('ant' + n, h.clone().multiply(euler(mood === 'charge' ? -.5 : Math.sin(t * 6 + s) * .16, Math.sin(t * 4 + s * 2) * .16))); }
  f.set('tail', b.clone().multiply(euler(mood === 'roar' ? .35 : -.04 + Math.sin(t * 2.6) * .05, 0, Math.sin(stride * 6.28) * .08))); const throb = 1 + Math.sin(t * (stuck ? 16 : 5)) * .025; f.bone.tail.scale.setScalar(throb);
}

/** Swimming, he is a head and a rubber ring. On land, he waddles like a man looking for his towel. */
export function actGill(f: Figure, mood: 'swim' | 'walk' | 'gather' | 'leap' | 'flop', t: number, stride: number, speed: number, vy: number) {
  const up = mood === 'leap' || mood === 'gather'; walk(f, { ...still, t, arms: up ? 'raise' : 'brute', fwd: mood === 'walk' ? Math.max(.5, speed) * 1.5 : mood === 'swim' ? 1 : 0, stride: mood === 'swim' ? t * .7 : stride, grounded: mood !== 'leap', vy, lean: mood === 'leap' ? .5 : mood === 'swim' ? .3 : mood === 'gather' ? .25 : 0, nod: mood === 'swim' ? -.4 : 0 }, .64);
  const side = mood === 'walk' ? Math.sin(stride * 6.28) * .16 : mood === 'flop' ? Math.sin(t * 13) * .3 : 0, h = euler(mood === 'swim' ? -.35 : up ? -.3 : mood === 'flop' ? -.5 : 0, Math.sin(t * 1.7) * .14, side); f.set('head', h); f.set('jaw', h.clone().multiply(euler(up ? .5 : mood === 'flop' ? .2 + Math.max(0, Math.sin(t * 7)) * .3 : Math.max(0, Math.sin(t * 3)) * .16))); f.set('crest', euler(up ? -.4 : Math.sin(t * 5) * .12, 0, side));
}
export function actLily(f: Figure, t: number, open: number, chew: boolean) {
  const sway = Math.sin(t * 1.3) * .05; f.set('body'); const b = euler(sway + (open > .5 ? .22 : 0), 0, Math.cos(t * 1.1) * .05); f.set('bud', b); const gnash = chew ? Math.sin(t * 16) * .16 + .2 : 0, a = open * 1.05 - gnash * open;
  for (let i = 0; i < 7; i++) { const q = i / 7 * Math.PI * 2; f.set('petal' + i, b.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V3(Math.cos(q), 0, -Math.sin(q)), a + Math.sin(t * 2 + i) * .025))); } f.set('tongue', b.clone().multiply(euler(chew ? Math.sin(t * 9) * .3 : 0, Math.sin(t * 6) * .3))); f.bone.tongue.scale.setScalar(open > .3 ? 1 : .05); for (const [n, s] of [['L', 1], ['R', -1]] as const) f.set('eye' + n, b.clone().multiply(euler(Math.sin(t * 2 + s) * .1, 0, -s * (open * .5 + Math.sin(t * 1.6) * .06))));
}
export function actLeech(f: Figure, t: number, seed: number, mood: 'swim' | 'inch' | 'leap' | 'dry') {
  const w = mood === 'dry' ? 22 : mood === 'swim' ? 11 : 7, k = mood === 'dry' ? .5 : .3, inch = mood === 'inch' ? Math.max(0, Math.sin(t * 7 + seed)) : 0; f.set('a', euler(mood === 'leap' ? -.5 : -inch * .3, Math.sin(t * w + seed) * k * .5)); f.set('b', euler(inch * .4, Math.sin(t * w + seed - .9) * k)); f.set('c', euler(-inch * .5 + (mood === 'leap' ? .4 : 0), Math.sin(t * w + seed - 1.8) * k * 1.5));
}
export function actGilbert(f: Figure, t: number, mood: 'swim' | 'lunge' | 'call' | 'beached', hit: boolean) {
  const sad = mood === 'beached', w = sad ? 11 : mood === 'lunge' ? 9 : 4, k = sad ? .3 : .2, b = euler(mood === 'lunge' ? .05 : mood === 'call' ? -.3 : sad ? Math.sin(t * 6) * .05 : Math.sin(t * 1.6) * .05, Math.sin(t * w) * .05, sad ? .14 + Math.sin(t * 8) * .1 : Math.sin(t * 1.3) * .05), B = (x: number, y = 0, z = 0) => b.clone().multiply(euler(x, y, z)); f.set('body', b);
  f.set('jaw', B(mood === 'lunge' ? .62 : mood === 'call' ? .5 + Math.sin(t * 20) * .06 : hit ? .4 : sad ? .12 + Math.max(0, Math.sin(t * 5)) * .25 : .03 + Math.max(0, Math.sin(t * 2)) * .06)); f.set('tail1', B(sad ? -.2 : 0, Math.sin(t * w - .7) * k)); f.set('tail2', B(sad ? -.35 - Math.max(0, Math.sin(t * 9)) * .4 : 0, Math.sin(t * w - 1.5) * k * 2)); f.set('hat', B(sad ? Math.sin(t * 8 - .6) * .1 : mood === 'lunge' ? -.12 : 0, 0, Math.sin(t * w - .5) * .05)); const r = f.world('hat').clone().multiply(euler(Math.sin(t * w * .7) * .1 - (mood === 'lunge' ? .3 : 0), Math.sin(t * 2) * .1)); f.set('rod', r); f.set('lure', euler(Math.sin(t * 3) * .2, 0, Math.sin(t * 2.4) * .25)); f.set('pipe', B(0, 0, Math.sin(t * 3) * .05));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('whisk' + n, B(Math.sin(t * 2.6 + s) * .12 - (mood === 'lunge' ? .3 : 0), Math.sin(t * 2 + s) * .12, s * (sad ? -.25 : mood === 'call' ? .4 : 0))); f.set('chin' + n, f.world('jaw').clone().multiply(euler(Math.sin(t * 3 + s) * .2))); f.set('fin' + n, B(0, s * Math.sin(t * w * .8) * .2, s * (sad ? -Math.abs(Math.sin(t * 11)) * .7 : Math.sin(t * w * .8 + 1) * .25))); }
}

/** live: how much lightning is in him, 0 to 1. warn: about to bring both fists down. */
export function actStitch(f: Figure, t: number, stride: number, speed: number, warn: boolean, live: number, seed: number) {
  const jig = live * Math.sin(t * 38 + seed) * .06; walk(f, { ...still, t, arms: warn ? 'raise' : speed > .3 ? 'aim' : 'brute', fwd: Math.min(4, speed * (live ? 1 : 2.2)), stride, lean: warn ? -.12 : .1 + live * .12, nod: warn ? -.2 : .08 }, .98);
  const h = euler(jig + (warn ? -.2 : .06), Math.sin(t * .9 + seed) * .22, Math.sin(stride * 6.28) * .16 + jig * 2); f.set('head', h); f.set('jaw', h.clone().multiply(euler(warn ? .4 : Math.max(0, Math.sin(t * 2 + seed)) * .14 + live * Math.abs(Math.sin(t * 25)) * .3))); f.set('bulb', h); f.bone.bulb.scale.setScalar(1 + live * (.35 + Math.sin(t * 45) * .2));
}
export function actBat(f: Figure, t: number, mood: 'hang' | 'fly' | 'gather' | 'dive', seed: number) {
  const beat = mood === 'dive' ? .35 + Math.sin(t * 5) * .08 : mood === 'hang' ? 0 : Math.sin(t * (mood === 'gather' ? 32 : 17) + seed) * .75, hang = mood === 'hang'; const b = hang ? euler(Math.sin(t * 1.4 + seed) * .06, 0, Math.PI) : euler(mood === 'dive' ? .8 : mood === 'gather' ? -.5 : .22, 0, Math.sin(t * 3 + seed) * .12); f.set('body', b);
  const h = b.clone().multiply(euler(hang ? .3 : -.2)); f.set('head', h); f.set('jaw', h.clone().multiply(euler(mood === 'fly' ? Math.max(0, Math.sin(t * 6 + seed)) * .2 : hang ? 0 : .5)));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { const w = b.clone().multiply(hang ? euler(0, -s * .55, -s * 1.15) : euler(0, mood === 'dive' ? s * .5 : 0, s * beat)); f.set('wing' + n, w); f.set('tip' + n, w.clone().multiply(hang ? euler(0, -s * 1.1, -s * 1.5) : euler(0, mood === 'dive' ? s * .5 : 0, s * Math.sin(t * 17 + seed - .9) * (mood === 'dive' ? .1 : .5)))); }
}
export function actBrain(f: Figure, t: number, stride: number, mood: 'think' | 'ward' | 'gather', seed: number) {
  const hot = mood === 'gather', k = hot ? 26 : 2; f.set('body', euler(0, 0, Math.sin(stride * 6.28) * .06)); const b = euler(Math.sin(t * 1.3 + seed) * .06, Math.sin(t * .8 + seed) * .12, Math.sin(t * k) * (hot ? .05 : .04)); f.set('brain', b); f.bone.brain.scale.setScalar(1 + (hot ? .07 + Math.sin(t * 30) * .04 : mood === 'ward' ? Math.sin(t * 9) * .03 : Math.sin(t * 2.2) * .012));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) f.set('eye' + n, b.clone().multiply(hot ? euler(0, -s * .3) : euler(Math.sin(t * 1.7 + s) * .15, Math.sin(t * 1.1 + seed) * .4))); for (let i = 0; i < 3; i++) f.set('leg' + i, euler(Math.sin((stride + i / 3) * 6.28) * .35, 0, Math.cos((stride + i / 3) * 6.28) * .2));
}
/** The Baroness and her furniture. */
export function actBrayne(f: Figure, t: number, stride: number, mood: 'walk' | 'mark' | 'charge' | 'cast' | 'short' | 'rise', hit: boolean) {
  const down = mood === 'short', run = mood === 'charge', B = euler(run ? .16 : mood === 'mark' ? -.14 : down ? .1 + Math.sin(t * 40) * .015 : Math.sin(t * 2) * .02, 0, down ? .13 : Math.sin(stride * 6.28) * .035), at = (x: number, y = 0, z = 0) => B.clone().multiply(euler(x, y, z)); f.set('body', B, V3(0, down ? -.42 : mood === 'mark' ? -.12 : Math.abs(Math.sin(stride * 6.28)) * .06, 0));
  const b = at(down ? .2 : Math.sin(t * 1.5) * .05, down ? Math.sin(t * 7) * .3 : Math.sin(t * .9) * .14, down ? Math.sin(t * 5) * .2 : Math.sin(t * 1.2) * .04); f.set('brain', b); f.bone.brain.scale.setScalar(mood === 'cast' ? 1.06 + Math.sin(t * 30) * .03 : hit ? .94 : 1 + Math.sin(t * 2.3) * .01); const M = down || mood === 'mark' || run ? .5 : Math.max(0, Math.sin(t * 8) * Math.sin(t * 1.4)) * .4; f.set('mouth', b); f.bone.mouth.scale.set(1 - M * .3, 1 + M * 1.3, 1);
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('eye' + n, b.clone().multiply(down ? euler(Math.sin(t * 9 + s) * .5, Math.cos(t * 9 + s) * .5) : euler(.05, Math.sin(t * 1.1) * .18))); const up = mood === 'cast' || mood === 'mark' ? -.55 : down ? .9 : Math.sin(t * 1.9 + s) * .14; f.set('arm' + n, at(0, 0, s * (down ? -.5 : .08))); f.set('elbow' + n, at(up + (run ? .9 : 0), s * Math.sin(t * 1.3 + s) * .15, 0)); f.set('hand' + n, at(up + Math.sin(t * (down ? 14 : 4) + s) * (down ? .5 : .25), 0, 0)); }
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([s, q], i) => { const p = (stride + (i === 0 || i === 3 ? 0 : .5)) * 6.28, lift = down ? 0 : Math.max(0, Math.sin(p)), swing = down ? 0 : Math.cos(p) * (run ? .5 : .3); f.set('leg' + i, B.clone().multiply(euler(0, swing * s, s * (lift * .5 + (down ? .45 : mood === 'mark' ? .15 : 0))))); f.set('shin' + i, euler(swing * .5, 0, s * (down ? .38 : lift * .25)));void q; });
}

// ---------- Reel 6 ----------
/** Everything it feels, it feels by changing shape. */
export function actBlob(f: Figure, t: number, seed: number, mood: 'ooze' | 'gather' | 'air', vy: number) {
  const w = Math.sin(t * 5 + seed), y = mood === 'gather' ? .62 + Math.sin(t * 40) * .02 : mood === 'air' ? Math.min(1.35, 1.05 + Math.abs(vy) * .045) : 1 + w * .045, x = 1 / Math.sqrt(y); f.set('body', euler(0, 0, 0)); f.bone.body.scale.set(x, y, x);
  const lag = euler(mood === 'air' ? -vy * .035 : Math.sin(t * 5 + seed - .8) * .06, 0, Math.sin(t * 3.4 + seed) * .08); f.set('top', lag); f.set('hat', lag.clone().multiply(euler(mood === 'air' ? -.2 : 0, 0, Math.sin(t * 3.4 + seed - .9) * .1))); f.set('jaw', euler(mood === 'gather' ? -.1 : mood === 'air' ? .45 : Math.max(0, Math.sin(t * 3 + seed)) * .25));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) f.set('eye' + n, lag.clone().multiply(euler(Math.sin(t * 1.3 + seed * s) * .2, Math.sin(t * .9 + s) * .3)));
}
/** Nothing bothers him. He has practised. */
export function actGreaser(f: Figure, t: number, stride: number, speed: number, mood: 'cool' | 'snap' | 'comb', seed: number) {
  walk(f, { ...still, t, fwd: Math.min(3, speed), stride, arms: mood === 'snap' ? 'raise' : mood === 'comb' ? 'aim' : 'hips', lean: mood === 'comb' ? .16 : mood === 'snap' ? -.12 : -.06, look: Math.sin(t * .8 + seed) * .15, nod: mood === 'cool' ? Math.sin(t * 6.5 + seed) * .07 : -.1 });
  f.set('quiff', f.world('head').clone().multiply(euler(Math.sin(t * 6.5 + seed - .8) * .08 + (mood === 'comb' ? .2 : 0), 0, Math.sin(t * 3 + seed) * .05)));
}
export function actJukebox(f: Figure, t: number, stride: number, mood: 'walk' | 'pick' | 'bass', seed: number) {
  const beat = Math.abs(Math.sin(t * 6.5 + seed)), bass = mood === 'bass', B = euler(mood === 'pick' ? -.12 : 0, 0, Math.sin(stride * 6.28) * .12 + (bass ? Math.sin(t * 40) * .03 : 0)); f.set('body', B, V3(0, bass ? -.05 : beat * .03, 0)); f.bone.body.scale.set(1 + (bass ? .08 : beat * .015), 1 - (bass ? .1 : beat * .02), 1); f.set('top', B);
  f.set('jaw', B.clone().multiply(euler(bass ? .5 : mood === 'pick' ? .65 : beat * .2))); for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('eye' + n, B.clone().multiply(euler(0, 0, -s * t * (mood === 'walk' ? 3.4 : 11)))); f.set('arm' + n, B.clone().multiply(euler(mood === 'pick' ? -1.1 : bass ? -.5 : Math.sin(t * 6.5 + s) * .2, 0, s * (bass ? .7 : .1 + beat * .08)))); f.set('foot' + n, euler(Math.sin(stride * 6.28 + (s > 0 ? 0 : Math.PI)) * .3)); }
}
/** The boss, in every consistency. melt: 0 whole, 1 a puddle. */
export function actDessert(f: Figure, t: number, mood: 'sit' | 'crouch' | 'up' | 'down' | 'land' | 'gurgle' | 'frozen' | 'wobble', hit: boolean, melt: number) {
  const ice = mood === 'frozen', T = ice ? 0 : t, big = mood === 'wobble' ? 2.6 : 1; let y = mood === 'crouch' ? .7 + Math.sin(t * 34) * .015 : mood === 'up' ? 1.22 : mood === 'down' ? 1.1 : mood === 'land' ? .66 : mood === 'gurgle' ? 1.08 + Math.sin(t * 24) * .04 : 1 + Math.sin(T * 4) * .025 * big; y *= 1 - melt * .86; const x = (1 / Math.sqrt(Math.max(.4, y))) * (1 + melt * .25);
  f.set('body', euler(0)); f.bone.body.scale.set(x, y, x); const k = ice ? 0 : big * .05, m = euler(Math.sin(T * 4 - .7) * k + (mood === 'gurgle' ? -.16 : mood === 'crouch' ? .08 : 0), 0, Math.sin(T * 3.1) * k), top = m.clone().multiply(euler(Math.sin(T * 4 - 1.4) * k * 1.3, 0, Math.sin(T * 3.1 - .8) * k * 1.4)); f.set('mid', m); f.set('top', top); f.set('cherry', top.clone().multiply(euler(Math.sin(T * 4 - 2) * k * 2, 0, Math.sin(T * 3.1 - 1.4) * k * 2)));
  f.set('jaw', euler(ice ? .3 : mood === 'gurgle' || mood === 'wobble' ? .55 : mood === 'up' || mood === 'down' ? .5 : hit ? .3 : Math.max(0, Math.sin(T * 2.6)) * .22)); for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('eye' + n, m.clone().multiply(euler(ice ? 0 : Math.sin(T * 1.7) * .12, ice ? 0 : Math.sin(T * 1.1) * .25 + (mood === 'wobble' ? s * Math.sin(t * 12) * .6 : 0)))); f.set('arm' + n, m.clone().multiply(euler(ice ? -.3 : mood === 'gurgle' ? -.5 : mood === 'up' ? -.8 : mood === 'crouch' ? .3 : Math.sin(T * 2.4 + s) * .2, 0, s * (mood === 'up' || mood === 'down' ? .5 : Math.sin(T * 2.4) * .12)))); }
}

// ---------- Reel 7: moved by hand, a frame at a time ----------
/** The tick of a man with a rubber dinosaur and all night. */
export const byHand = (t: number, rate = 12) => Math.floor(t * rate) / rate;
const strut = (f: Figure, stride: number, k: number, up: number) => { for (const [n, o] of [['L', 0], ['R', .5]] as const) { const p = (stride + o) * 6.28, s = Math.sin(p), lift = Math.max(0, Math.cos(p)); f.set('leg' + n, euler(-s * k - lift * .3 * k - up * .5)); f.set('shin' + n, euler(-s * k * .7 + lift * k * 1.1 + up * .7)); f.set('foot' + n, euler(lift * k * .7 + up * .5)); } };
export function actRaptor(f: Figure, t: number, stride: number, mood: 'run' | 'call' | 'air', seed: number) {
  const call = mood === 'call', air = mood === 'air', B = euler(call ? -.18 : air ? -.35 : .06, 0, Math.sin(stride * 6.28) * .05); f.set('body', B, V3(0, call ? -.08 : air ? .05 : Math.abs(Math.sin(stride * 6.28)) * .05, 0)); const N = euler(call ? -.35 : air ? .3 : Math.sin(stride * 12.56) * .08, Math.sin(t * 1.7 + seed) * .16); f.set('neck', N); f.set('head', euler(call ? -.3 : air ? .15 : 0, Math.sin(t * 1.7 + seed) * .3, call ? .1 : 0)); f.set('jaw', f.world('head').clone().multiply(euler(call ? .55 : air ? .7 : Math.max(0, Math.sin(t * 3 + seed)) * .12)));
  f.set('tail1', euler(call ? .25 : -.05, Math.sin(stride * 6.28 + 1) * .22 + Math.sin(t * 2 + seed) * .08)); f.set('tail2', euler(call ? .35 : -.1, Math.sin(stride * 6.28) * .4 + Math.sin(t * 2 + seed - .8) * .16)); for (const [n, s] of [['L', 1], ['R', -1]] as const) f.set('arm' + n, B.clone().multiply(euler(air ? -.9 : call ? -.6 : Math.sin(stride * 6.28 + s) * .2, 0, s * (air ? .4 : 0)))); strut(f, stride, air ? .1 : .65, air ? 1.1 : 0);
}
export function actPtero(f: Figure, t: number, mood: 'fly' | 'warn', seed: number) {
  const beat = Math.sin(t * (mood === 'warn' ? 15 : 7.5) + seed) * (mood === 'warn' ? .65 : .45), B = euler(mood === 'warn' ? -.35 : .12, 0, Math.sin(t * 1.4 + seed) * .12); f.set('body', B); f.set('head', euler(mood === 'warn' ? .35 : .1, Math.sin(t * 1.2 + seed) * .2)); f.set('jaw', f.world('head').clone().multiply(euler(mood === 'warn' ? .5 : 0))); for (const [n, s] of [['L', 1], ['R', -1]] as const) { const w = B.clone().multiply(euler(0, 0, s * beat)); f.set('wing' + n, w); f.set('tip' + n, w.clone().multiply(euler(0, 0, s * Math.sin(t * 7.5 + seed - .9) * .4))); }
}
export function actTank(f: Figure, t: number, stride: number, mood: 'graze' | 'snort' | 'charge' | 'walk' | 'dazed', seed: number) {
  const mad = mood === 'snort', run = mood === 'charge', d = mood === 'dazed', B = euler(run ? .07 : mad ? .1 : 0, 0, Math.sin(stride * 6.28) * .06 + (d ? Math.sin(t * 5) * .06 : 0)); f.set('body', B, V3(0, run ? Math.abs(Math.sin(stride * 12.56)) * .07 : mad ? -.04 : 0, 0)); const h = euler(run ? .35 : mad ? .3 + Math.sin(t * 20) * .06 : d ? .15 : mood === 'graze' ? .28 + Math.sin(t * 1.1 + seed) * .1 : .05, d ? Math.sin(t * 6) * .35 : Math.sin(t * .8 + seed) * .14, d ? Math.sin(t * 5) * .2 : 0); f.set('head', h); f.set('jaw', h.clone().multiply(euler(mood === 'graze' ? Math.max(0, Math.sin(t * 6 + seed)) * .2 : mad || run ? .25 : 0)));
  const w = mad ? Math.sin(t * 14) * .5 : Math.sin(t * 1.5 + seed) * .22; f.set('tail1', euler(mad ? .3 : 0, w)); f.set('tail2', euler(mad ? .5 : 0, w * 1.8)); for (let i = 0; i < 4; i++) f.set('leg' + i, euler(mad && i === 0 ? -Math.abs(Math.sin(t * 13)) * .6 : Math.sin((stride + (i === 0 || i === 3 ? 0 : .5)) * 6.28) * (run ? .6 : .32)));
}
export function actRegina(f: Figure, t: number, stride: number, mood: 'stalk' | 'mark' | 'lunge' | 'wind' | 'sweep' | 'roar' | 'floored', hit: boolean) {
  const down = mood === 'floored', roar = mood === 'roar', lunge = mood === 'lunge', B = euler(lunge ? .4 : mood === 'mark' ? -.16 : roar ? -.24 : mood === 'wind' ? .1 : .03, mood === 'wind' ? -.5 : 0, Math.sin(stride * 6.28) * .07); f.set('body', B, V3(0, mood === 'mark' ? -.12 : Math.abs(Math.sin(stride * 6.28)) * .09, 0));
  f.set('neck', euler(lunge ? .55 : mood === 'mark' ? -.3 : roar ? -.4 : Math.sin(t * 1.6) * .05, mood === 'wind' ? .4 : Math.sin(t * .9) * .12)); const h = euler(lunge ? .1 : roar ? -.45 : down ? Math.sin(t * 7) * .1 : Math.sin(t * 1.6 - .6) * .07, Math.sin(t * .9 - .4) * .22, down ? Math.sin(t * 5) * .14 : Math.sin(t * 1.1) * .05); f.set('head', h); f.set('jaw', h.clone().multiply(euler(roar ? .75 + Math.sin(t * 30) * .05 : lunge ? .7 : mood === 'mark' ? .4 : hit ? .5 : down ? .3 : Math.max(0, Math.sin(t * 2.4)) * .14)));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('eye' + n, h.clone().multiply(down ? euler(Math.sin(t * 9 + s) * .6, Math.cos(t * 9 + s) * .6) : euler(0, Math.sin(t * 1.3) * .2))); f.set('arm' + n, B.clone().multiply(euler(down || roar ? -.7 + Math.sin(t * 16 + s) * .4 : Math.sin(t * 2.6 + s) * .16))); }
  const w = mood === 'wind' ? 1 : Math.sin(stride * 6.28 + 1) * .2 + Math.sin(t * 1.4) * .1; f.set('tail1', euler(roar ? .2 : 0, w)); f.set('tail2', euler(roar ? .3 : -.05, w * 1.7)); strut(f, stride, lunge ? .75 : .42, down ? .5 + Math.sin(t * 8) * .3 : 0);
}

// ---------- Reel 8 ----------
export function actBalloon(f: Figure, t: number, swell: number, seed: number) { const b = euler(Math.sin(t * 1.4 + seed) * .1, 0, Math.sin(t * 1.9 + seed) * .14 + (swell ? Math.sin(t * 40) * .05 : 0)); f.set('body', b); f.bone.body.scale.setScalar(1 + swell * .65 + Math.sin(t * 2.4 + seed) * .02); f.set('jaw', b.clone().multiply(euler(swell ? .5 : Math.max(0, Math.sin(t * 3 + seed)) * .2))); const s = euler(Math.sin(t * 2.2 + seed) * .25, 0, Math.sin(t * 1.9 + seed - .8) * .35); f.set('string1', s); f.set('string2', euler(Math.sin(t * 2.2 + seed - 1) * .4, 0, Math.sin(t * 1.9 + seed - 1.7) * .6)); }
export function actWax(f: Figure, t: number, stride: number, speed: number, aiming: boolean, kick: boolean, seed: number) { walk(f, { ...still, t, fwd: Math.min(2, speed), stride, arms: aiming ? 'pistol' : 'rest', kick: kick ? 1 : 0, lean: aiming ? -.03 : .05, look: aiming ? 0 : Math.sin(t * .7 + seed) * .3, nod: .05 }); }
export function actHorse(f: Figure, t: number, a: number) { const p = a * 2, B = euler(-Math.cos(p) * .16, 0, 0); f.set('body', B); f.set('neck', B.clone().multiply(euler(Math.sin(p) * .16))); f.set('head', B.clone().multiply(euler(Math.sin(p - .5) * .24 + .05, Math.sin(t * 2.3) * .1))); f.set('jaw', f.world('head').clone().multiply(euler(Math.max(0, Math.sin(t * 5)) * .45))); f.set('tail', euler(Math.sin(p - 1) * .4 + .2, Math.sin(t * 3) * .3)); for (let i = 0; i < 4; i++) f.set('leg' + i, B.clone().multiply(euler(Math.sin(p + i * 1.4) * .3))); }
/** The dummy does the acting. The puppet does as it is told, slightly late. */
export function actGrin(f: Figure, t: number, mood: 'sit' | 'mark' | 'juggle' | 'laugh' | 'hop' | 'reeling' | 'rise', slam: number, hit: boolean) {
  const limp = mood === 'reeling', ha = mood === 'laugh', chat = Math.max(0, Math.sin(t * 9) * Math.sin(t * 1.7)); f.set('base', euler(mood === 'hop' ? Math.sin(t * 9) * .06 : 0, 0, mood === 'rise' ? Math.sin(t * 24) * .03 : 0)); const D = euler(ha ? -.25 + Math.sin(t * 18) * .08 : limp ? .15 : Math.sin(t * 2) * .04, limp ? Math.sin(t * 14) * .35 : 0, Math.sin(t * 2.7) * .08); f.set('dummy', D); const H = euler(ha ? -.4 : limp ? -.2 : Math.sin(t * 2.1) * .08, limp ? Math.sin(t * 11) * .7 : Math.sin(t * 1.1) * .35, Math.sin(t * 3) * .12); f.set('dhead', H); f.set('djaw', H.clone(), undefined); f.bone.djaw.position.y -= ha ? .05 + Math.abs(Math.sin(t * 18)) * .05 : limp ? .07 : chat * .08; f.set('darmL', D.clone().multiply(euler(0, 0, ha || limp ? Math.sin(t * 16) * .7 : Math.sin(t * 5) * .3)));
  const P = euler(limp ? .75 : hit ? -.12 : Math.sin(t * 1.6) * .03, 0, limp ? .2 : Math.sin(t * 1.3) * .04); f.set('puppet', P); const h = P.clone().multiply(euler(limp ? .7 : mood === 'mark' ? -.2 : .08, limp ? 0 : Math.sin(t * 1.1 - .5) * .25, limp ? .3 : Math.sin(t * 1.4) * .1)); f.set('phead', h); f.set('pjaw', h.clone().multiply(euler(limp ? .3 : chat * .5 + (ha ? .4 : 0))));
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { const up = limp ? .5 : mood === 'mark' ? -2.1 + slam * 2.2 : mood === 'juggle' ? -.7 + Math.sin(t * 13 + s * 1.6) * .5 : ha ? -.3 + Math.sin(t * 18 + s) * .2 : Math.sin(t * 1.8 + s) * .1, a = P.clone().multiply(euler(up, 0, s * (mood === 'mark' ? .25 : 0))); f.set('parm' + n, a); f.set('pfore' + n, a.clone().multiply(euler(mood === 'juggle' ? -.5 : mood === 'mark' ? -.3 : 0))); }
}

// ---------- Reel 9 ----------
const WINDOW: Partial<Move>[] = [{ arms: 'hips', look: .35 }, { arms: 'raise', look: -.2, nod: -.1 }, { arms: 'aim', look: .1 }, { arms: 'rest', look: -.45, nod: .05 }, { arms: 'cheer', look: .2, nod: -.12 }, { arms: 'brute', look: -.3 }];
/** Never seen moving. Only seen to have moved. */
export function actDummy(f: Figure, t: number, going: boolean, seed: number) { const beat = Math.floor(t * 8 + seed), pose = WINDOW[(going ? beat * 5 + 1 : Math.floor(seed)) % WINDOW.length]; walk(f, { ...still, ...pose, t: 0, fwd: going ? 3.4 : 0, stride: going ? (beat % 4) / 4 + .1 : 0, lean: going ? .28 : 0, arms: going ? beat % 2 ? 'aim' : 'raise' : pose.arms! }, 1.05); if (going) f.set('head', euler(.1, Math.sin(beat * 2.3) * .6, Math.sin(beat * 1.7) * .3)); }
export function actMummy(f: Figure, t: number, stride: number, speed: number, mood: 'shop' | 'wind' | 'lash', seed: number) { walk(f, { ...still, t, fwd: Math.min(1.6, speed * 1.3), stride, arms: mood === 'wind' ? 'raise' : mood === 'lash' ? 'aim' : 'brute', lean: mood === 'wind' ? -.18 : mood === 'lash' ? .3 : .1, nod: .06, look: mood === 'shop' ? Math.sin(t * .8 + seed) * .45 : 0 }); f.set('head', f.world('head').clone().multiply(euler(0, 0, Math.sin(t * 1.7 + seed) * .14))); }
export function actHat(f: Figure, t: number, biting: boolean, worn: boolean, seed: number) { const b = euler(worn ? .06 : Math.sin(t * 3 + seed) * .14 - .1, 0, worn ? .12 : Math.sin(t * 2.2 + seed) * .2); f.set('body', b); f.set('jaw', b.clone().multiply(euler(worn ? 0 : biting ? Math.abs(Math.sin(t * 14)) * .6 : Math.max(0, Math.sin(t * 2 + seed)) * .2))); f.set('feather', b.clone().multiply(euler(Math.sin(t * 5 + seed) * .16, 0, Math.sin(t * 4 + seed) * .12))); }
export function actManager(f: Figure, t: number, stride: number, mood: 'browse' | 'receipt' | 'lash' | 'sale' | 'bell' | 'spun' | 'rewrap', phase: number) {
  const dizzy = mood === 'spun', arms: Move['arms'] = mood === 'sale' || dizzy ? 'raise' : mood === 'receipt' || mood === 'lash' ? 'aim' : mood === 'bell' ? 'cheer' : 'brute'; walk(f, { ...still, t, fwd: mood === 'browse' ? .9 + phase * .3 : 0, stride, arms, lean: mood === 'lash' ? .3 : mood === 'receipt' ? -.15 : dizzy ? Math.sin(t * 7) * .16 : 0, nod: .04, look: mood === 'browse' ? Math.sin(t * .9) * .2 : 0 }, 1.25);
  const h = f.world('head').clone().multiply(euler(dizzy ? Math.sin(t * 6) * .25 : 0, dizzy ? Math.sin(t * 9) * .6 : 0, dizzy ? Math.sin(t * 8) * .3 : Math.sin(t * 1.3) * .06)); f.set('head', h); f.set('jaw', h.clone().multiply(euler(mood === 'sale' || mood === 'bell' || dizzy ? .25 + Math.sin(t * 16) * .15 : Math.max(0, Math.sin(t * 5) * Math.sin(t * 1.3)) * .25))); f.set('mink', f.world('chest').clone().multiply(euler(Math.sin(t * 4) * .2 + (mood === 'lash' ? -.6 : 0), Math.sin(t * 2.3) * .5)));
}

// ---------- Reel 10 ----------
export function actSpider(f: Figure, t: number, stride: number, mood: 'run' | 'hiss' | 'leap') {
  const up = mood === 'leap', b = euler(mood === 'hiss' ? -.42 + Math.sin(t * 50) * .03 : up ? -.12 : Math.sin(t * 3) * .03, 0, Math.sin(stride * 6.28) * .05); f.set('body', b); scuttle(f, b, ['A', 'B', 'C', 'D'], up ? 0 : stride, up || mood === 'hiss' ? .2 : 1, up ? .34 : 0, up ? t : 0);
  const h = b.clone().multiply(euler(mood === 'hiss' ? -.1 : Math.sin(t * 2.1) * .08, Math.sin(t * 1.7) * (mood === 'run' ? .2 : 0))); f.set('head', h); for (const [n, s] of [['L', 1], ['R', -1]] as const) f.set('jaw' + n, h.clone().multiply(euler(mood === 'run' ? Math.sin(t * 6 + s) * .12 : -.35 + Math.sin(t * 40) * .1, 0, s * (mood === 'run' ? .05 : .45)))); f.set('tail', b.clone().multiply(euler(mood === 'hiss' ? .5 : up ? -.3 : Math.sin(t * 4) * .07)));
}
/** sliding: going backwards faster than he can walk. */
export function actTrooper(f: Figure, t: number, m: Partial<Move>, mood: 'patrol' | 'aim' | 'sliding' | 'falling') { walk(f, { ...still, t, arms: mood === 'falling' ? 'raise' : mood === 'patrol' ? 'brute' : 'aim', ...m, ...(mood === 'sliding' ? { fwd: -2.4, lean: -.42 } : mood === 'falling' ? { grounded: false, vy: -4, lean: -.5 } : mood === 'aim' ? { fwd: 0, lean: .14 } : {}) }, 1.1); }
export function actCrater(f: Figure, t: number, mood: 'idle' | 'sulk' | 'pucker' | 'open' | 'aim') {
  f.set('body', euler(0), V3(0, mood === 'pucker' ? Math.sin(t * 70) * .02 : 0, 0)); f.set('lips'); const k = mood === 'pucker' ? .52 + Math.sin(t * 60) * .03 : mood === 'open' ? 1.22 : mood === 'aim' ? .75 : mood === 'sulk' ? .82 : 1 + Math.sin(t * 1.6) * .03; f.bone.lips.scale.set(k, mood === 'pucker' ? 1.9 : mood === 'sulk' ? .7 : 1, k);
  for (const [n, s] of [['L', 1], ['R', -1]] as const) { f.set('eye' + n, euler(mood === 'open' ? -.4 : mood === 'pucker' ? .35 : .15, mood === 'idle' ? Math.sin(t * .8) * .4 : mood === 'pucker' ? -s * .4 : 0)); f.set('brow' + n, euler(0, 0, mood === 'sulk' || mood === 'aim' ? -s * .3 : mood === 'open' ? s * .3 : 0), undefined); f.bone['brow' + n].position.y = f.homeOf('brow' + n).y + (mood === 'open' ? .16 : mood === 'pucker' ? .08 : mood === 'sulk' || mood === 'aim' ? -.07 : Math.sin(t * 1.1) * .015); }
}
/** Where Selenia's eight hands stand when nobody has upset her. */
export const STANCE = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2; return V3(Math.sin(a) * 2.55, .16, Math.cos(a) * 2.55); });
/** The body turns; the hands stay where they were put. feet: measured from the spot below her. busy: arms being used elsewhere. */
export function actSelenia(f: Figure, t: number, o: { yaw?: number; drop?: number; feet?: THREE.Vector3[]; busy?: number; mood?: 'stalk' | 'raise' | 'spin' | 'weave' | 'call' | 'swoon' | 'down'; hit?: boolean } = {}) {
  const { yaw = 0, drop = 0, feet = STANCE, busy = 0, mood = 'stalk', hit = false } = o, dizzy = mood === 'swoon' || mood === 'down', Y = euler(0, yaw + (mood === 'spin' ? t * 9 : 0)), turn = (x = 0, y = 0, z = 0) => Y.clone().multiply(euler(x, y, z));
  f.set('hub', euler(0), V3(Math.sin(t * 1.3) * .04, drop + Math.sin(t * 2.1) * .06 - (dizzy ? .35 : 0), 0)); f.set('body', turn(dizzy ? Math.sin(t * 5) * .12 : mood === 'raise' ? -.1 : .03, 0, dizzy ? Math.cos(t * 5) * .14 : Math.sin(t * 1.1) * .03)); f.set('skirt', turn(Math.sin(t * 2.6) * .05, 0, Math.sin(t * 2.1 + 1) * .06)); if (mood === 'spin') f.bone.skirt.scale.set(1.25, .82, 1.25); else f.bone.skirt.scale.set(1, 1, 1);
  f.set('chest', turn(hit ? -.12 : mood === 'weave' ? .16 : .02, 0, Math.sin(t * 1.4) * .04)); f.set('neck', turn(.05)); const h = turn(mood === 'raise' ? -.2 : dizzy ? .2 : .16 + Math.sin(t * 1.2) * .05, dizzy ? Math.sin(t * 6) * .5 : Math.sin(t * .8) * .16, dizzy ? Math.sin(t * 7) * .3 : Math.sin(t * .9) * .09); f.set('head', h); f.set('hair', h.clone().multiply(euler(Math.sin(t * 2.6) * .05 + (dizzy ? .2 : 0), 0, Math.sin(t * 2.2 - .6) * .06)));
  for (let i = 0; i < 8; i++) { const n = String(i), out = V3(STANCE[i].x, 0, STANCE[i].z).normalize(), used = i < busy, pole = out.clone().multiplyScalar(.45).add(V3(0, 1, 0)); f.bone['arm' + n].scale.setScalar(used ? HIDE : 1); f.reach('arm' + n, 'elbow' + n, 'hand' + n, feet[i], pole, pole, euler(0)); }
}
