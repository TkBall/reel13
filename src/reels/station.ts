// Reel 11: Station Thirteen, at the bottom of the world. The heating is off, the crew are tied up, and the greenhouse is doing very well.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
const PI = Math.PI;
import { FLOOR, Understudy } from '../bosses/understudy';
// GROUND: s snow, i ice (slippery), b boards, W hut wall at the back, m wire mesh (tall, but you can see through it), H hatch, k a snowbank you can jump on, t a planter you can jump on.
// THINGS: S start, D door, C crew, x a pod pretending to be crew, X a pod that has stopped pretending, y frost hound, w snowdrift, G gem, H popcorn, B bomb, K mic.
const legend: Legend = { s: { h: 0, kind: 'snow' }, i: { h: 0, kind: 'ice' }, b: { h: 0, kind: 'boards' }, W: { h: 5, kind: 'hut' }, m: { h: 3.4, kind: 'mesh' }, H: { h: 3.4, kind: 'hatch' }, k: { h: 1, kind: 'bank' }, t: { h: 0.9, kind: 'planter' }, '.': { h: -Infinity, kind: 'nothing' } };
const P = (kind: string, x: number, z: number, turn = 0, color?: number, h?: number): Prop => ({ kind, x, y: 0, z, turn, color, h });
const bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, shop: null, moon: null, levers: {}, legend, signs: [] };
const camp: SceneDef = {
  ...bare, name: 'Station Thirteen', boss: null, station: { hatches: [{ c: 14, r: 6, w: 2, d: 1, keys: 2 }] },
  props: [P('pole', 2.2, 8), P('sled', 6.6, 14.2, .5), P('heater', 1.8, 10.6), P('lamp', 12.4, 7.6), P('mast', 18.4, 1.8), P('barrel', 1.7, 1.8), P('barrel', 2.6, 1.6), P('snowman', 18.4, 12.9, -.5), P('penguin', 11.8, 1.8, .6, 0xd8403a), P('lamp', 9.4, 1.6)],
  ground: [
    'WWWWWWWWWWWWWWWWWWWW', 'Wsssssssssssssssssss', 'Wsssssssiiiissssssss', 'Wsssssssiiiissssssss', 'Wssskkssiiiissssssss', 'Wsssssssssssssssssss', 'WmmmmmmmmmmmmmHHmmmm', 'Wsssssssssssssssssss',
    'Wsssssssssssssssssss', 'Wsssssssssssssiiisss', 'Wsssssssskksssiiisss', 'Wsssssssssssssiiisss', 'Wsssssssssssssssssss', 'Wssssssssss...ssssss', 'Wssssssssss...ssssss'],
  things: [
    '....................', '....D............C..', '.......w............', '..............y.....', '.x..................', '..........x.........', '....................', '....................',
    '.....C..x...........', '....................', '.................C..', '.............x......', '..S....K............', '..................x.', '......H..........G..'],
  opening: [['zorvane', 'My botanists have been BUSY! Some of your precious crew are now SALAD!'], ['vivian', 'Look before you untie anybody! Real people’s breath steams in the cold. Pods don’t breathe, and now and then one sprouts a LEAF.'], ['vivian', 'If you’re sure it’s a pod, shoot it. The hatch opens when enough real crew are free.'], ['hero', { jet: 'So trust nobody, and check for leaves. That’s my agent’s whole contract.', rosa: 'I have wrestled masked men. This is the first time the mask was a CABBAGE.', arjun: 'Respiration as an identity test! Do NOT ask me to hold my breath.', chip: 'How will they know I’M real? …Guys? How will they KNOW?', eight: 'I do not breathe either. Kindly do not shoot me on a technicality.' }]],
};
const kennels: SceneDef = {
  ...bare, name: 'The Kennels', boss: null, station: { hatches: [{ c: 16, r: 7, w: 1, d: 2, keys: 3 }] },
  props: [P('lamp', 1.7, 6.4), P('sled', 3.4, 7.6, 1.2), P('penguin', 5.3, 11.6, 1.2), P('penguin', 4.7, 12.4, .4, 0x3f6fc0), P('barrel', 21.2, 12.4), P('heater', 20.8, 6.4), P('mast', 19.2, 13), P('snowman', 1.8, 1.8, .8)],
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWW', 'Wsssssiiiiiiiiiimsssss', 'Wsssssiiiiiiiiiimsssss', 'Wsssssii...iiiiimsssss', 'Wsssssii...iiiiimsssss', 'Wsssssiiiiiiiiiimsssss', 'Wsssssiiiiiiiiiimsssss', 'WsssssiiiiiiiiiiHsssss',
    'WsssssiiiiiiiiiiHsssss', 'Wsssssiiiii...iimsssss', 'Wsssssiiiii...iimsssss', 'Wsssssiiiiiiiiiimsssss', 'Wsssssiiiiiiiiiimsssss', 'Wsssssiiiiiiiiiimsssss'],
  things: [
    '......................', '..................D...', '.C.......y....C......C', '......................', '.x...............x....', '............y.........', '......................', '....................X.',
    '......................', '...............x.....G', '........y.............', '......................', '.K....x......C........', '..S...................'],
  opening: [['vivian', 'The hounds can’t stop on ice. Stand near a hole and step aside at the last second.'], ['zorvane', 'They have not been FED! They have not been WALKED! They are EXTREMELY CROSS!']],
};
const glass: SceneDef = {
  ...bare, name: 'The Greenhouse', boss: null, station: { hatches: [{ c: 9, r: 5, w: 2, d: 1, keys: 2 }] },
  props: [P('bulb', 1.8, 7), P('bulb', 19.6, 12.2, 1, undefined, .8), P('bulb', 12.4, 1.7, 0, undefined, 1.15), P('bench', 6.4, 1.6), P('bench', 13.4, 7, .1), P('heater', 8.4, 12.8), P('lamp', 2.6, 13), P('bulb', 19.4, 3.6, 2, undefined, .9), P('barrel', 11.8, 13.2), P('bulb', 7.6, 7, .5, undefined, .7)],
  ground: [
    'WWWWWWWWWWWWWWWWWWWWW', 'Wbbbbbbbbbbbbbbbbbbbb', 'Wbbbbbbbbbbbbbbbbbbbb', 'Wbbttttbbbbbbbttttbbb', 'Wbbbbbbbbbbbbbbbbbbbb', 'WmmmmmmmmHHmmmmmmmmmm', 'Wbbbbbbbbbbbbbbbbbbbb', 'Wbbbbbbbbbbbbbbbbbbbb',
    'Wbbttttbbbbbbbttttbbb', 'Wbbbbbbbbbbbbbbbbbbbb', 'Wbbbbbbbbbbbbbbbbbbbb', 'Wbbttttbbbbbbbttttbbb', 'Wbbbbbbbbbbbbbbbbbbbb', 'Wbbbbbbbbbbbbbbbbbbbb'],
  things: [
    '.....................', '................D....', '.C.................X.', '...........w.........', '..............x......', '.....................', '.....................', '.x.................x.',
    '..........X..........', '....x..........C.....', '.....................', '.........w...........', '.C..................x', '......B...S......H...'],
  opening: [['vivian', 'They’re growing them in here. Five of these people are vegetables, and one of the snowdrifts just blinked.'], ['hero', { jet: 'Hands up if you photosynthesise.', rosa: 'Five vegetables. I will make SOUP.', arjun: 'Technically tomatoes are a fruit. Technically so is that man.', chip: 'Nobody tell my mother I skipped my greens. They’re skipping ME.', eight: 'I have worked with extras for years. This is an improvement.' }]],
};
const stage: SceneDef = {
  ...bare, name: 'The Understudy', boss: () => new Understudy(), station: { hatches: [] },
  props: [P('lamp', .9, 6.5), P('lamp', 13.4, 6.5, PI), P('bulb', 1.2, 11.8, 0, undefined, .9), P('bulb', 13.9, 11.8, 0, undefined, .9), P('penguin', 10.4, .7, .1, 0xd8403a), P('penguin', 11.2, .7, 0), P('penguin', 9.6, .7, -.1)],
  ground: Array.from({ length: FLOOR.d }, (_, r) => Array.from({ length: FLOOR.w }, (_, c) => Math.hypot(c - 7, r - 6) < 3 ? 'i' : 's').join('')), things: Array.from({ length: FLOOR.d }, (_, r) => r === 11 ? '.......S.......' : r === 1 ? 'H.............G' : '...............'),
  opening: [['understudy', { jet: 'Hello, Jet. I’ve watched every reel. I do you BETTER.', rosa: 'Hello, Rosa. I’ve watched every reel. I do you BETTER.', arjun: 'Hello, Arjun. I’ve watched every reel. I do you BETTER.', chip: 'Hello, Chip. I’ve watched every reel. I do you BETTER.', eight: 'Hello, 88. I’ve watched every reel. I do you BETTER.' }], ['vivian', 'It’s a pod! When it splits, only ONE of them grows a leaf. Shoot that one. Shoot a wrong one and it bursts all over you.']],
};
export const scenes = [camp, kennels, glass, stage];
export const levels = () => scenes.map(parseLevel);
