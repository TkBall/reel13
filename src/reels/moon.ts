// Reel 10: the Moon. Cardboard, chrome, and a good deal less gravity than was in the budget.
import { parseLevel, type Legend, type Line, type Prop, type SceneDef } from '../level';
const PI = Math.PI;
import { FLOOR, Selenia } from '../bosses/selenia';
// GROUND: m moon dust, p base plating, h a plateau you cannot jump on to, k a low rock, W painted mountains, H the hull of the base, f electric fence (nobody gets over it), G airlock in the fence.
// THINGS: S start, D door, s moon spider, u bubble-helmet trooper, c angry crater, C crew, G gem, H popcorn, B bomb, K mic. Buttons are listed with each scene.
const legend: Legend = { m: { h: 0, kind: 'dust' }, p: { h: 0, kind: 'plate' }, h: { h: 3.4, kind: 'plateau' }, k: { h: 1, kind: 'rock' }, W: { h: 9, kind: 'range' }, H: { h: 9, kind: 'hull' }, f: { h: 9, kind: 'fence' }, G: { h: 9, kind: 'airlock' }, '.': { h: -Infinity, kind: 'nothing' } };
const P = (kind: string, x: number, z: number, turn = 0, color?: number): Prop => ({ kind, x, y: 0, z, turn, color }), bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, shop: null, station: null, city: null, levers: {}, legend, signs: [] };
const sea: SceneDef = {
  ...bare, name: 'The Sea of Cardboard', boss: null, props: [P('flag', 1.7, 9.5), P('rocket', 26.9, 6.7), P('light', 13.4, 14.2, 2.6), { kind: 'dish', x: 6.3, y: 3.4, z: 5.2, turn: .6 }, P('strut', 14.3, 1.6)], moon: { buttons: [{ c: 2, r: 2, id: 1 }, { c: 12, r: 2, id: 1 }], gates: [{ c: 24, r: 5, w: 2, d: 1, id: 1 }], leaps: [{ c: 14, r: 11, w: 9 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh................fGGff', 'W......................mmmmm', 'W......................mmmmm',
    'W......................mmmmm', 'Wmmmmm....mmmm.........mmmmm', 'Wmmmmm....mmmm.........mmmkm', 'Wmmmmm....mmmm.........mmmmm', 'Wmmmmm....mmmm.........mmmmm', 'Wmkmmm....mmmm.........mmmmm', 'Wmmmmm....mmmm.........mmmmm'],
  things: [
    '............................', '........................D...', '............................', '.....C.......C..............', '............................', '............................', '............................', '..........................u.',
    '............................', '...c......s................C', '.........................u..', '...........G................', '....S........K..............', '............................', '.H..........c..........B....'],
  opening: [['vivian', 'You’re on the Moon. You weigh about as much as a sandwich. Jumps go on for ever, so mind the gaps.']],
};
const base: SceneDef = {
  ...bare, name: 'Moonbase Vera', boss: null, props: [P('air', 1.7, 9.6), P('dish', 21.3, 1.7), P('light', 13.6, 13.4, 2.4), P('air', 13.7, 1.8), P('rocket', 5.3, 1.7)], moon: { buttons: [{ c: 20, r: 12, id: 1 }, { c: 2, r: 2, id: 2 }], gates: [{ c: 3, r: 6, w: 2, d: 1, id: 1 }, { c: 18, r: 5, w: 2, d: 1, id: 2 }], leaps: [] },
  ground: [
    'HHHHHHHHHHHHHHHHHHHHHHH', 'Hhhhppf.....fpppppppppp', 'Hhhhppf.....fpppppppppp', 'Hpppppf.....fpppppppppp', 'Hpppppf.....fpppppppppp', 'Hpppppf.....ffffffGGfff', 'HffGGff.....ppppppppppp', 'Hpppppp.....ppppppppppp',
    'Hpppppp.....ppppppppppp', 'Hpppppp.....ppppkkppppp', 'Hpppppp.....ppppppppppp', 'Hpppppp.....ppppppppppp', 'Hpppppp.....ppppppppppp', 'Hpppppp.....ppppppppppp'],
  things: [
    '.......................', '................D......', '.....................C.', '.C.....................', '....c..............s...', '.......................', '.......................', '..............u.....u..',
    '.C.....................', '.....................H.', '...................u...', '............K..........', '..S....................', '.....G......c........C.'],
  opening: [['zorvane', 'My Moon Troopers are the finest shots in the galaxy! They would be finer still if they stayed on it.'], ['vivian', 'He’s right, their guns kick too. Hit one near a ledge and gravity will do the paperwork.']],
};
const silk: SceneDef = {
  ...bare, name: 'The Silk Works', boss: null, props: [P('light', 1.8, 11.6, .6), P('flag', 26.8, 6.8), P('air', 23, 15.3), { kind: 'light', x: 1.8, y: 3.4, z: 4.4, turn: .8 }, P('rocket', 22.8, 10.6)], moon: { buttons: [{ c: 2, r: 2, id: 1 }, { c: 9, r: 15, id: 1 }, { c: 26, r: 13, id: 1 }], gates: [{ c: 24, r: 5, w: 2, d: 1, id: 1 }], leaps: [{ c: 13, r: 8, w: 9 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Whhhhh................fppppp', 'Whhhhh................fppppp', 'Whhhhh................fppppp', 'Whhhhh................fppppp', 'W......mmmmmm.........ffGGff', 'W......mmmmmm.........mmmmmm', 'W......mmmmmm.........mmmmmm',
    'W......mmkmmm.........mmmmmm', 'W......mmmmmm.........mmmmmm', 'W......mmmmmm.........mmmmmm', 'Wmmmm.................mmmmmm', 'Wmmmm.................mmmmmm', 'Wmmmm.................mmmmmm', 'Wmmmm...mmmm..........mmmmmm', 'Wmmmm...mmmm..........mmmmmm'],
  things: [
    '............................', '........................D...', '....C.......................', '.H..........................', '............................', '........c...................', '...........s..............u.', '............................',
    '............................', '.......s..................c.', '...........G................', '..........................s.', '.........................C..', '..S.........................', '..........C.............u...', '...........B................'],
  opening: [['vivian', 'Those webs glue your boots down. You can still jump, just not so as anyone would notice.'], ['selenia', 'Who is walking on my WASHING?']],
};
const throne: SceneDef = {
  ...bare, name: 'The Throne of Selenia', boss: () => new Selenia(), props: [P('light', .9, 6.5, PI / 2), P('light', 16.1, 6.5, -PI / 2), P('flag', 4.4, .7), P('dish', 12.6, .9)], moon: { buttons: [], gates: [], leaps: [] },
  ground: Array.from({ length: FLOOR.d }, () => 'm'.repeat(FLOOR.w)), things: Array.from({ length: FLOOR.d }, (_, r) => r === 11 ? '........S........' : r === 1 ? 'H...............G' : '.................'),
  opening: [['selenia', 'You may kiss my hand. Do choose which. There are EIGHT, and they are all busy.'], ['vivian', 'Her skirts stop everything from below. Jump! Shoot her from up there! And mind which way it throws you.']],
};
/** Said the first time somebody stands at the edge of a gap too wide to jump. Not before: nobody listens before. */
export const LESSON: Line[] = [['vivian', 'STOP! That’s too far to jump. But your gun KICKS. Jump, turn round and shoot back the way you came!'], ['hero', { jet: 'So I aim at where I’ve been to get where I’m going. That’s my whole career.', rosa: 'I punch backwards and go forwards. Finally, a planet that understands me.', arjun: 'Newton’s third law! At last, a law I’m not breaking!', chip: 'My gun does its own stunts! I’m being upstaged by my GUN!', eight: 'Every action has an equal and opposite reaction. So, management, watch out.' }]];
export const scenes = [sea, base, silk, throne];
export const levels = () => scenes.map(parseLevel);
