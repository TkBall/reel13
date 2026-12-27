// Reel 10: the Moon. Cardboard, chrome, and a good deal less gravity than was in the budget.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
import { FLOOR, Selenia } from '../bosses/selenia';
// GROUND: m moon dust, p base plating, h a plateau you cannot jump on to, k a low rock, W painted mountains, f electric fence (nobody gets over it), G airlock in the fence.
// THINGS: S start, D door, s moon spider, u bubble-helmet trooper, c angry crater, C crew, G gem, H popcorn, B bomb, K mic. Buttons are listed with each scene.
const legend: Legend = { m: { h: 0, kind: 'dust' }, p: { h: 0, kind: 'plate' }, h: { h: 3.4, kind: 'plateau' }, k: { h: 1, kind: 'rock' }, W: { h: 9, kind: 'range' }, f: { h: 9, kind: 'fence' }, G: { h: 9, kind: 'airlock' }, '.': { h: -Infinity, kind: 'nothing' } };
const P = (kind: string, x: number, z: number, turn = 0, color?: number): Prop => ({ kind, x, y: 0, z, turn, color }), bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, shop: null, levers: {}, legend, signs: [] };
void P;
const sea: SceneDef = {
  ...bare, name: 'The Sea of Cardboard', boss: null, props: [], moon: { buttons: [{ c: 2, r: 2, id: 1 }, { c: 12, r: 2, id: 1 }], gates: [{ c: 24, r: 5, w: 2, d: 1, id: 1 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh...mmmmm........fpppp', 'Whhhhhh................fGGff', 'W......................mmmmm', 'W......................mmmmm',
    'W......................mmmmm', 'Wmmmmm....mmmm.........mmmmm', 'Wmmmmm....mmmm.........mmmkm', 'Wmmmmm....mmmm.........mmmmm', 'Wmmmmm....mmmm.........mmmmm', 'Wmkmmm....mmmm.........mmmmm', 'Wmmmmm....mmmm.........mmmmm'],
  things: [
    '............................', '........................D...', '............................', '.....C.......C..............', '............................', '............................', '............................', '..........................u.',
    '............................', '...c......s................C', '.........................u..', '...........G................', '....S........K..............', '............................', '.H..........c..........B....'],
  opening: [['vivian', 'You’re on the Moon. You weigh about as much as a sandwich. Jumps go on for ever, so mind the gaps.'], ['vivian', 'And your guns kick. Jump, shoot BEHIND you, and you’ll fly half as far again.'], ['hero', { jet: 'So I aim at where I’ve been to get where I’m going. That’s my whole career.', rosa: 'I punch backwards and go forwards. Finally, a planet that understands me.', arjun: 'Newton’s third law! At last, a law I’m not breaking!', chip: 'My gun does its own stunts! I’m being upstaged by my GUN!', eight: 'Every action has an equal and opposite reaction. So, management, watch out.' }]],
};
const base: SceneDef = {
  ...bare, name: 'Moonbase Vera', boss: null, props: [], moon: { buttons: [{ c: 20, r: 12, id: 1 }, { c: 2, r: 2, id: 2 }], gates: [{ c: 3, r: 6, w: 2, d: 1, id: 1 }, { c: 18, r: 5, w: 2, d: 1, id: 2 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWW', 'Whhhppf.....fpppppppppp', 'Whhhppf.....fpppppppppp', 'Wpppppf.....fpppppppppp', 'Wpppppf.....fpppppppppp', 'Wpppppf.....ffffffGGfff', 'WffGGff.....ppppppppppp', 'Wpppppp.....ppppppppppp',
    'Wpppppp.....ppppppppppp', 'Wpppppp.....ppppkkppppp', 'Wpppppp.....ppppppppppp', 'Wpppppp.....ppppppppppp', 'Wpppppp.....ppppppppppp', 'Wpppppp.....ppppppppppp'],
  things: [
    '.......................', '................D......', '.....................C.', '.C.....................', '....c..............s...', '.......................', '.......................', '..............u.....u..',
    '.C.....................', '.....................H.', '...................u...', '............K..........', '..S....................', '.....G......c........C.'],
  opening: [['zorvane', 'My Moon Troopers are the finest shots in the galaxy! They would be finer still if they stayed on it.'], ['vivian', 'He’s right, their guns kick too. Hit one near a ledge and gravity will do the paperwork.']],
};
const silk: SceneDef = {
  ...bare, name: 'The Silk Works', boss: null, props: [], moon: { buttons: [{ c: 2, r: 2, id: 1 }, { c: 9, r: 15, id: 1 }, { c: 26, r: 13, id: 1 }], gates: [{ c: 24, r: 5, w: 2, d: 1, id: 1 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Whhhhh................fppppp', 'Whhhhh................fppppp', 'Whhhhh................fppppp', 'Whhhhh................fppppp', 'W......mmmmmm.........ffGGff', 'W......mmmmmm.........mmmmmm', 'W......mmmmmm.........mmmmmm',
    'W......mmkmmm.........mmmmmm', 'W......mmmmmm.........mmmmmm', 'W......mmmmmm.........mmmmmm', 'Wmmmm.................mmmmmm', 'Wmmmm.................mmmmmm', 'Wmmmm.................mmmmmm', 'Wmmmm...mmmm..........mmmmmm', 'Wmmmm...mmmm..........mmmmmm'],
  things: [
    '............................', '........................D...', '....C.......................', '.H..........................', '............................', '........c...................', '...........s..............u.', '............................',
    '............................', '.......s..................c.', '...........G................', '..........................s.', '.........................C..', '..S.........................', '..........C.............u...', '...........B................'],
  opening: [['vivian', 'Those webs glue your boots down. You can still jump, just not so as anyone would notice.'], ['selenia', 'Who is walking on my WASHING?']],
};
const throne: SceneDef = {
  ...bare, name: 'The Throne of Selenia', boss: () => new Selenia(), props: [], moon: { buttons: [], gates: [] },
  ground: Array.from({ length: FLOOR.d }, () => 'm'.repeat(FLOOR.w)), things: Array.from({ length: FLOOR.d }, (_, r) => r === 11 ? '........S........' : r === 1 ? 'H...............G' : '.................'),
  opening: [['selenia', 'You may kiss my hand. Do choose which. There are EIGHT, and they are all busy.'], ['vivian', 'Her skirts stop everything from below. Jump! Shoot her from up there! And mind which way it throws you.']],
};
export const scenes = [sea, base, silk, throne];
export const levels = () => scenes.map(parseLevel);
