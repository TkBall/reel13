// Reel 11: Station Thirteen, at the bottom of the world. The heating is off, the crew are tied up, and the greenhouse is doing very well.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
const PI = Math.PI;
import { FLOOR, MID, Understudy } from '../bosses/understudy';
// GROUND: s snow, i ice (slippery), b boards, W hut wall at the back, m wire mesh (tall, but you can see through it), H hatch, k a snowbank you can jump on, t a planter you can jump on.
// THINGS: S start, D door, C crew, x a pod pretending to be crew, X a pod that has stopped pretending, y frost hound, w snowdrift, G gem, H popcorn, B bomb, K mic.
const legend: Legend = { s: { h: 0, kind: 'snow' }, i: { h: 0, kind: 'ice' }, b: { h: 0, kind: 'boards' }, W: { h: 5, kind: 'hut' }, m: { h: 3.4, kind: 'mesh' }, H: { h: 3.4, kind: 'hatch' }, k: { h: 1, kind: 'bank' }, t: { h: 0.9, kind: 'planter' }, '.': { h: -Infinity, kind: 'nothing' } };
const P = (kind: string, x: number, z: number, turn = 0, color?: number, h?: number): Prop => ({ kind, x, y: 0, z, turn, color, h });
const bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, shop: null, moon: null, city: null, levers: {}, legend, signs: [] };
const camp: SceneDef = {
  ...bare, name: 'Station Thirteen', boss: null, station: { hatches: [{ c: 19, r: 8, w: 2, d: 1, keys: 2 }] },
  props: [P('pole', 2.2, 11.4), P('sled', 6.4, 21.6, .5), P('heater', 1.9, 17.6), P('lamp', 17.6, 9.6), P('mast', 26.2, 1.9), P('barrel', 1.7, 1.8), P('barrel', 2.6, 1.6), P('snowman', 25.6, 17.6, -.5), P('penguin', 16.7, 2.3, .6, 0xd8403a), P('lamp', 7.4, 1.7), P('penguin', 14.4, 16.4, .9, 0x3f6fc0), P('heater', 26.2, 13.2), P('penguin', 17.4, 21.5, .2), P('barrel', 26.3, 20.8), P('lamp', 18.6, 20.6)],
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wssssssssiiiiiisssssssssssss', 'Wsssssssiiiiiiiisssskkssssss', 'Wssssssiiiiiiiiiisssssssssss',
    'Wsskkssiiiii..iiiissssssssss', 'Wssssssiiiii..iiiissssssssss', 'Wsssssssiiiiiiiiisssssssssss', 'Wssssssssiiiiiisssssssssssss',
    'WmmmmmmmmmmmmmmmmmmHHmmmmmmm', 'Wsssssssssssssssssssssssssss', 'Wssssssssssiiiiiiiiissssssss', 'Wssssssssiiiiiiiiiiiisssssss',
    'Wsskkssiiiiiiiiiiiiiiissssss', 'Wssssssiiii..iiiiiiiiissssss', 'Wssssssiiii..iissiiiiisskkss', 'Wssssssiiiiiiissssiiiissssss',
    'Wssssssiiiiiiisssiii..isssss', 'Wsssssssiiiiiiiiiiii..isssss', 'Wssssssssiiiiiiiiiiiisssssss', 'Wsssssssssssiiiiiiisssssssss',
    'Wsssssssssssssssssssssssssss', 'Wssssssssssss...ssssssssssss', 'Wssssssssssss...ssssssssssss'],
  things: [
    '............................', '....D...x...................', '............................', '........................C...',
    '..............G.............', '.....................w......', '............y.......x.......', '..........................H.',
    '............................', '............................', '.....x......................', '..................y......x..',
    '............................', '............................', '......H.....................', '.........K.....C............',
    '............................', '........y.............w.....', '............................', '.......................C....',
    '...S......x.........B.......', '............................', '..........................G.'],
  opening: [['zorvane', 'My botanists have been BUSY! Some of your precious crew are now SALAD!'], ['vivian', 'Look before you untie anybody! Real people’s breath steams in the cold. Pods don’t breathe, and now and then one sprouts a LEAF.'], ['vivian', 'If you’re sure it’s a pod, shoot it. The hatch opens when enough real crew are free. And that lake is SLIPPERY: let go early, and steer the other way to stop.'], ['hero', { jet: 'So trust nobody, and check for leaves. That’s my agent’s whole contract.', rosa: 'I have wrestled masked men. This is the first time the mask was a CABBAGE.', arjun: 'Respiration as an identity test! Do NOT ask me to hold my breath.', chip: 'How will they know I’M real? …Guys? How will they KNOW?', eight: 'I do not breathe either. Kindly do not shoot me on a technicality.' }]],
};
const kennels: SceneDef = {
  ...bare, name: 'The Kennels', boss: null, station: { hatches: [{ c: 13, r: 7, w: 1, d: 2, keys: 2 }, { c: 22, r: 15, w: 1, d: 2, keys: 3 }] },
  props: [P('lamp', 1.7, 9.4), P('sled', 3, 12.4, 1.2), P('penguin', 6.3, 16.6, 1.2), P('penguin', 5.7, 17.2, .4, 0x3f6fc0), P('barrel', 28.4, 13.4), P('heater', 24.2, 7.4), P('mast', 27.4, 15.4), P('snowman', 1.8, 5.2, .8), P('penguin', 15.4, 7.4, 1.4, 0xd8403a), P('lamp', 19.6, 16.6), P('barrel', 23.8, 1.9), P('lamp', 24, 9.6)],
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wssssiiiiiiiimiiiiiiiimsssssss', 'Wssssiiiiiiiimiiiiiiiimsssssss', 'Wsssiiii..iiimiii..iiimsssssss',
    'Wsssiiii..iiimiii..iiimskkssss', 'Wsssiiiiiiiiimiiiiiiiimssiiiii', 'Wsssiiiiiiiiimssiiiiiimssiiiii', 'WssskkiiiiiiiHsssiiiiimssiiiii',
    'WsssiiiiiiiiiHssiiiiiimssiiiii', 'Wsssii..iiiiimiiiii..imsssssss', 'Wsssii..iiiiimiiiii..imsssssss', 'Wsssiiiiiiiiimiiiiiiiimssskkss',
    'Wsssiiiii..iimii..iiiimsssssss', 'Wsssiiiii..iimii..iiiimsssssss', 'Wssssiiiiiiiimiiiiiiiimsssssss', 'WssssssssssssmiiiiisssHsssssss',
    'WssssssssssssmiiiissssHsssssss', 'Wssssssssssssmsssissssmsssssss'],
  things: [
    '..............................', '............K.G..........D....', '..C.................C......x..', '..............................',
    '..............................', '............................G.', '........y........y............', '..x.......................y...',
    '...........C............w...C.', '..............................', '..............................', '.....H.............y....x.....',
    '..............................', '..............................', '..........y...............X...', '...............x..............',
    '...S......x.................H.', '...............B..............'],
  opening: [['vivian', 'The hounds can’t stop on ice. Stand near a hole and step aside at the last second.'], ['zorvane', 'They have not been FED! They have not been WALKED! They are EXTREMELY CROSS!']],
};
const glass: SceneDef = {
  ...bare, name: 'The Greenhouse', boss: null, station: { hatches: [{ c: 5, r: 13, w: 2, d: 1, keys: 1 }, { c: 19, r: 6, w: 2, d: 1, keys: 2 }] },
  props: [P('bulb', 1.8, 17.4), P('bulb', 25.4, 17.6, 1, undefined, .8), P('bulb', 15.4, 1.8, 0, undefined, 1.15), P('bench', 8.6, 1.7), P('bench', 15.6, 12.4, .1), P('heater', 10.6, 19.8), P('lamp', 7.6, 20), P('bulb', 25.4, 4.6, 2, undefined, .9), P('barrel', 14.6, 20.2), P('bulb', 9.4, 12.5, .5, undefined, .7), P('bench', 14.4, 17.4, .1), P('bulb', 25.3, 12.5, 1, undefined, .8), P('barrel', 1.7, 11.8), P('lamp', 22.4, 5.4)],
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'Wbbttttbbbbttttbbbbttttbbbb',
    'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'WmmmmmmmmmmmmmmmmmmHHmmmmmm', 'Wbbbbbbbbbbbbbbbbbbbbbbbbbb',
    'Wbbiiiiiiiiiiiiiiiiiiiiiibb', 'Wbbiiittttiiiiittttiiiiiibb', 'Wbbiiiiiiiiiiiiiiiiiiiiiibb', 'Wbbiiiiiiiiiiiiiiiiiiiiiibb',
    'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'WmmmmHHmmmmmmmmmmmmmmmmmmmm', 'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'Wbbttttbbbbttttbbbbttttbbbb',
    'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'Wbbbbbbbbbbbbbbbbbbbbbbbbbb', 'Wbbttttbbbbttttbbbbttttbbbb', 'Wbbbbbbbbbbbbbbbbbbbbbbbbbb',
    'Wbbbbbbbbbbbbbbbbbbbbbbbbbb'],
  things: [
    '...........................', '...D.....................H.', '.............X...x.........', '...........................',
    '....................w......', '..x......C.................', '...........................', '............x............B.',
    '.............G......y......', '..x........................', '................X.......C..', '...........................',
    '.G.........................', '...........................', '..x..........C.......x...K.', '...........................',
    '.....X............x........', '........x..................', '...........................', '................w..........',
    '.H.....................S...'],
  opening: [['vivian', 'They’re growing them in here. And a pipe has burst, so mind the ice in the middle.'], ['hero', { jet: 'Hands up if you photosynthesise.', rosa: 'So many vegetables. I will make SOUP.', arjun: 'Technically tomatoes are a fruit. Technically so is that man.', chip: 'Nobody tell my mother I skipped my greens. They’re skipping ME.', eight: 'I have worked with extras for years. This is an improvement.' }]],
};
const stage: SceneDef = {
  ...bare, name: 'The Understudy', boss: () => new Understudy(), station: { hatches: [] },
  props: [P('lamp', .9, 8), P('lamp', 17.4, 8, PI), P('bulb', 1.2, 14.6, 0, undefined, .9), P('bulb', 17.8, 14.6, 0, undefined, .9), P('penguin', 13.4, .7, .1, 0xd8403a), P('penguin', 14.2, .7, 0), P('penguin', 12.6, .7, -.1)],
  ground: Array.from({ length: FLOOR.d }, (_, r) => Array.from({ length: FLOOR.w }, (_, c) => Math.hypot((c + .5 - MID.x) * .85, r + .5 - MID.z) < 5 ? 'i' : 's').join('')), things: Array.from({ length: FLOOR.d }, (_, r) => Array.from({ length: FLOOR.w }, (_, c) => r === 14 && c === 9 ? 'S' : r === 1 && c === 0 ? 'H' : r === 1 && c === 18 ? 'G' : '.').join('')),
  opening: [['understudy', { jet: 'Hello, Jet. I’ve watched every reel. I do you BETTER.', rosa: 'Hello, Rosa. I’ve watched every reel. I do you BETTER.', arjun: 'Hello, Arjun. I’ve watched every reel. I do you BETTER.', chip: 'Hello, Chip. I’ve watched every reel. I do you BETTER.', eight: 'Hello, 88. I’ve watched every reel. I do you BETTER.' }], ['vivian', 'It’s a pod! When it splits, only ONE of them grows a leaf. Shoot that one. Shoot a wrong one and it bursts all over you.']],
};
export const scenes = [camp, kennels, glass, stage];
export const levels = () => scenes.map(parseLevel);
