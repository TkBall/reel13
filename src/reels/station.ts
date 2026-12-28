// Reel 11: Station Thirteen, at the bottom of the world. The heating is off, the crew are tied up, and the greenhouse is doing very well.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
import { FLOOR, Understudy } from '../bosses/understudy';
// GROUND: s snow, i ice (slippery), b boards, W hut wall at the back, m wire mesh (tall, but you can see through it), H hatch, k a snowbank you can jump on, t a planter you can jump on.
// THINGS: S start, D door, C crew, x a pod pretending to be crew, X a pod that has stopped pretending, y frost hound, w snowdrift, G gem, H popcorn, B bomb, K mic.
const legend: Legend = { s: { h: 0, kind: 'snow' }, i: { h: 0, kind: 'ice' }, b: { h: 0, kind: 'boards' }, W: { h: 5, kind: 'hut' }, m: { h: 3.4, kind: 'mesh' }, H: { h: 3.4, kind: 'hatch' }, k: { h: 1, kind: 'bank' }, t: { h: 0.9, kind: 'planter' }, '.': { h: -Infinity, kind: 'nothing' } };
const bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, shop: null, moon: null, levers: {}, legend, signs: [], props: [] as Prop[] };
const camp: SceneDef = {
  ...bare, name: 'Station Thirteen', boss: null, station: { hatches: [{ c: 14, r: 6, w: 2, d: 1, keys: 2 }] },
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
  ground: Array.from({ length: FLOOR.d }, (_, r) => Array.from({ length: FLOOR.w }, (_, c) => Math.hypot(c - 7, r - 6) < 3 ? 'i' : 's').join('')), things: Array.from({ length: FLOOR.d }, (_, r) => r === 11 ? '.......S.......' : r === 1 ? 'H.............G' : '...............'),
  opening: [['understudy', { jet: 'Hello, Jet. I’ve watched every reel. I do you BETTER.', rosa: 'Hello, Rosa. I’ve watched every reel. I do you BETTER.', arjun: 'Hello, Arjun. I’ve watched every reel. I do you BETTER.', chip: 'Hello, Chip. I’ve watched every reel. I do you BETTER.', eight: 'Hello, 88. I’ve watched every reel. I do you BETTER.' }], ['vivian', 'It’s a pod! When it splits, only ONE of them grows a leaf. Shoot that one. Shoot a wrong one and it bursts all over you.']],
};
export const scenes = [camp, kennels, glass, stage];
export const levels = () => scenes.map(parseLevel);
