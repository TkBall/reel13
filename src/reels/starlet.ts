// Reel 12: the model city, scale one to twenty. For once you are the thing on the poster.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
import { Dolores, FLOOR } from '../bosses/dolores';
// GROUND: r road, p pavement, g park, d a bridge, W painted sky, a house and b shop (land on them), t tower (shoot it down), P power station, z and x pylons (run across, run away from you; nobody gets past), l and v low wires (the same two ways; jump), . nothing at all.
// THINGS: S start, D door, C crew (some are tied to roofs), E toy tank, e biplane, i a very small army, G gem, H popcorn, B bomb, K mic. Anything on a building comes down with it.
const legend: Legend = { r: { h: 0, kind: 'road' }, p: { h: 0, kind: 'pavement' }, g: { h: 0, kind: 'park' }, d: { h: 0, kind: 'bridge' }, W: { h: 5, kind: 'sky' }, a: { h: 0.9, kind: 'house' }, b: { h: 1.25, kind: 'shop' }, t: { h: 3.2, kind: 'tower' }, P: { h: 2, kind: 'power' }, z: { h: 9, kind: 'wirehigh-x' }, x: { h: 9, kind: 'wirehigh-z' }, l: { h: 0, kind: 'wirelow-x' }, v: { h: 0, kind: 'wirelow-z' }, '.': { h: -Infinity, kind: 'nothing' } };
const P = (kind: string, x: number, z: number, turn = 0, color?: number): Prop => ({ kind, x, y: 0, z, turn, color }), bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, shop: null, moon: null, station: null, levers: {}, legend, signs: [] };
const downtown: SceneDef = {
  ...bare, name: 'Downtown, Scale One to Twenty', boss: null, props: [P('mug', 27.4, 20.4, .6), P('paint', 1.7, 10.4, 0, 0x2f9ad0), P('glue', 24.4, 15.4), P('spot', 27.9, 10.5, .4), P('ruler', 9.6, 20.6, .2), P('hydrant', 7.4, 15.3), P('stop', 13.4, 15.4), P('paint', 26.8, 6.8, 1, 0xe4251b), P('hydrant', 16.6, 6.6)], city: { stations: [{ c: 25, r: 17, feeds: [{ c: 1, r: 8, w: 28, d: 1 }, { c: 19, r: 9, w: 1, d: 13 }] }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wrrrrrrrrrrrrrrrrrrrrrrrrgggg', 'Wrrrrrrrrttrrrrrrraarrrrrgggg', 'Wrrrrrrrrttrrrrrrraarrttrrrrr',
    'Wrrrrrrrrttrrbbbrrrrrrttrrrrr', 'Wrrrrlllrrrrrbbbrraarrrrrrrrr', 'Wrrrrrrrrrrrrrrrrraarrrrrrrrr', 'Wrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'Wzzzzzzzzzzzzzzzzzzzzzzzzzzzz', 'Wppppppppppppppppppvppppppppp', 'Wrrrrrrrrrrrrrrrrrrvrrrrrrrrr', 'Wrrrrrrrrrrrrrrrrrrvrrrrrrrrr',
    'Wrrrraarrbbbrrbbbrrvrbbbrrrrr', 'Wgggraarrbbbrrbbbrrvrbbbrrrrr', 'Wgggrrrrrrrrrrrrrrrvrrrrrrrrr', 'Wgggrrrrrrrrrrrrrrrvrrrrrrrrr',
    'Wrrrrrrrrrrrrrttrrrvraarrrrrr', 'WrrrraarraarrrttrrrvraarrPPrr', 'WrrrraarraarrrttrrrvrrrrrPPrr', 'Wrrrrrrrrrrrrrrrrrrvrrrrrrrrr',
    'Wrrrrrrrrrrrrrrrrrrvrrrrrrrrr', 'Wppppppppppppppppppvppppppppp'],
  things: [
    '.............................', '...D................e........', '..........................C..', '.............................',
    '.............................', '..............H..............', '............i....E...E.....G.', '.............................',
    '.............................', '.............................', '.......K....e................', '.............................',
    '.............................', '..........G...........H......', '.................E.....i.E...', '........i...C................',
    '.............................', '...............C.............', '.............................', '...S.........................',
    '..........................B..', '.............................'],
  opening: [['zorvane', 'Behold my MODEL CITY! Every brick a masterpiece! Kindly wipe your ENORMOUS FEET!'], ['vivian', 'You’re the giant this time! Jump on the little houses. Shoot the big towers. It’s only balsa.'], ['vivian', 'But the electricity is REAL. Jump the low wires. To get past the tall pylons, smash the power station that feeds them.'], ['hero', { jet: 'Fifty years of being told I’m too much, and finally somebody’s built a set to match.', rosa: 'I have ALWAYS been this big. The city is only now being honest.', arjun: 'Relative to the traffic lights I weigh nine thousand tonnes. I should have skipped lunch.', chip: 'I’m TALL! Somebody get my mother on the phone! …A normal phone!', eight: 'I have been a crate for thirty years. Today I am a LANDMARK.' }]],
};
const electric: SceneDef = {
  ...bare, name: 'The Electric Company', boss: null, props: [P('spot', 1.6, 2.6, 1), P('mug', 6.4, 13.6, 1.2), P('paint', 21.4, 14.4, 0, 0xffc81f), P('glue', 12.6, 10.4), P('stop', 24.4, 6.4), P('hydrant', 28.4, 10.4), P('paint', 30.4, 13.4, 1, 0x4fae3a), P('ruler', 25.2, 17.4, -.3)], city: { stations: [{ c: 2, r: 3, feeds: [{ c: 11, r: 1, w: 1, d: 18 }] }, { c: 18, r: 1, feeds: [{ c: 22, r: 1, w: 1, d: 18 }, { c: 12, r: 4, w: 10, d: 9 }] }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'WrrrrrrrrrrxrrrrrrPPrrxrrrrrrrrr', 'WrrrrrrrrrrxrrrrrrPPrrxrrrrrrrrr', 'WrPPrrrttrrxrrrrrrrrrrxrrbbbrrrr',
    'WrPPrrrttrrxllllllllllxrrbbbrrrr', 'Wrrrrrrrrrrxrbbrrrraarxrrrrrrrrr', 'Wllllllllllxrbbrrrraarxrrrrrrrrr', 'Wrrrrrrrrrrxrrrrrrrrrrxrrrrrrrrr',
    'Wrraarrbbrrxllllllllllxrrttrraar', 'Wrraarrbbrrxraarrrbbbrxrrttrraar', 'Wrrrrrrbbrrxraarrrbbbrxrrttrrrrr', 'Wrrrrrrrrrrxrrrrrrrrrrxrrrrrrrrr',
    'Wllllllllllxllllllllllxrrrrrrrrr', 'Wrrrrrrrrrrxrrrrrrrrrrxrrrrrrrrr', 'Wraarrrbbbrxrrrrttrrrrxrrbbbrrrr', 'Wraarrrbbbrxrrrrttrrrrxrrbbbrrrr',
    'Wrrrrrrrrrrxraarrrrrrrxrrrrrrrrr', 'Wrrrrrrrrrrxraarrrrrrrxrrrrrrrrr', 'Wrrrrrrrrrrxrrrrrrrrrrxrrrrrrrrr'],
  things: [
    '................................', '.........e.................D..G.', '..............Be..............e.', '................................',
    '.....E..C.......................', '................................', '..............H.E.......E...E...', '................................',
    '................................', '................................', '.....i....K.....i...............', '................................',
    '........................i....i..', '................................', '................................', '........G.................H.....',
    '..............................C.', '.....S...........E..C...........', '................................'],
  opening: [['vivian', 'The tiny army has ropes. If they tie your boots down, JUMP and you’ll snap them.'], ['zorvane', 'Two dozen men, one inch tall, and not one has asked for a dressing room! THAT is loyalty!']],
};
const river: SceneDef = {
  ...bare, name: 'Twenty Thousand Balsa Trees', boss: null, props: [P('mug', 12.7, 20.4, .4), P('paint', 1.7, 9.8, 0, 0x4fae3a), P('glue', 28.4, 9.6), P('spot', 1.7, 17.6, .5), P('stop', 8.4, 13.4), P('hydrant', 21.6, 18.4), P('ruler', 22.4, 21.4, .1), P('paint', 16.7, 6.6, 0, 0xe0488a)], city: { stations: [{ c: 26, r: 10, feeds: [{ c: 1, r: 8, w: 29, d: 1 }, { c: 23, r: 9, w: 1, d: 5 }] }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wrrrrrrrrrrrvrrrrrrrrrrrrrrrrr', 'Wrrrrttrrrrrvrbbbrrrrttrrbbrrr', 'Wrrrrttrrrrrvrbbbrrrrttrrbbrrr',
    'Wrrrrttrraarvrrrrrrrrttrrrrrrr', 'Wrrrrrrrraarvrrrrraarrrrllllll', 'Wrrrrrrrrrrrvrrrrraarrrrrrrrrr', 'Wrrrrrrrrrrrvrrrrrrrrrrrrrrrrr',
    'Wzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', 'Wrrrrrrrrrrrrrrrrrrrrrrvrrrrrr', 'WrrbbbrrrttrrbbbrraarrrvrrPPrr', 'WrrbbbrrrttrrbbbrraarrrvrrPPrr',
    'Wrrrrrrrrttrrrrrrrrrrrrvrrrrrr', 'Wrrrrrrrrrrrrrrrrrrrrrrvrrrrrr', 'W....ddd.............ddd......', 'W....lll.............lll......',
    'W....ddd.............ddd......', 'Wrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', 'Wrraarrrrbbbrrttrrbbbrrraarrrr', 'Wrraarrrrbbbrrttrrbbbrrraarrrr',
    'Wrrrrrrrrrrrrrttrrrrrrrrrrrrrr', 'Wrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', 'Wrrrrrrrrrrrrrrrrrrrrrrrrrrrrr'],
  things: [
    '..............................', '..D......e..............e.....', '..............................', '......................C...H...',
    '..............................', '..............................', '........E......i....E.........', '..........C.................B.',
    '..............................', '..............................', '..............................', '..............G....C..........',
    '.......i....e........E........', '............E.................', '..............................', '..............................',
    '..............................', '............i....E..........G.', '......................K.......', '..........H...................',
    '.......E......................', '..S.............e.....i....C..', '..............................'],
  opening: [['vivian', 'Something just stepped over the river. In heels. Zorvane’s leading lady is Dolores DeVane, and she’s fifty storeys tall.'], ['hero', { jet: 'She was wonderful in The Duchess of Detroit. She was five foot four in it.', rosa: 'At last, somebody in my weight class.', arjun: 'By the square-cube law she can’t stand up. I’ll let somebody else tell her.', chip: 'I had her poster on my wall! Turns out that was ACTUAL SIZE!', eight: 'Fifty storeys, and I’ll bet they still pay her by the foot.' }]],
};
/** Three runs of low wire that nobody can switch off, so there is always one to stand beside. */
const plan = Array.from({ length: FLOOR.d }, (_, r) => Array.from({ length: FLOOR.w }, (_, c) => r === 13 && c > 2 && c < 9 ? 'l' : r === 6 && c > 9 && c < 16 ? 'l' : c === 15 && r > 9 && r < 15 ? 'v' : [[6, 9], [7, 9], [11, 2], [12, 2], [17, 8], [18, 8], [1, 11], [1, 12]].some(q => q[0] === c && q[1] === r) ? 'a' : [[11, 11], [12, 11], [11, 10], [12, 10]].some(q => q[0] === c && q[1] === r) ? 'b' : 'r').join(''));
const dolores: SceneDef = {
  ...bare, name: 'Dolores DeVane', props: [P('mug', 18.6, 15.4, .6), P('spot', 1.4, 15.2, .4), P('stop', 9.4, 12.6), P('hydrant', 4.4, 9.4), P('paint', 18.7, 4.6, 0, 0x2f9ad0)], boss: () => new Dolores(), city: { stations: [] }, ground: plan,
  things: plan.map((_, r) => Array.from({ length: FLOOR.w }, (_, c) => r === 15 && c === 10 ? 'S' : r === 1 && c === 18 ? 'H' : r === 15 && c === 1 ? 'G' : '.').join('')),
  opening: [['dolores', 'Which one of you is from the UNION? No? Then I’m going to need you to hold STILL.'], ['vivian', 'You can’t hurt her from down there! Stand beside a live wire, wait for the shadow of her shoe, and get OUT of the way.']],
};
export const scenes = [downtown, electric, river, dolores];
export const levels = () => scenes.map(parseLevel);
