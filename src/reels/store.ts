// Reel 9: Gimble and Tomb, a department store, some hours after closing. The stock has been here longer than the building.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
const PI = Math.PI;
import { FLOOR, Manager } from '../bosses/manager';
// GROUND: c carpet, p parquet, W wall at the back, r brass trellis (tall, but you can see through it), G a grille, k a counter you can jump on.
// THINGS: S start, D door, d shop dummy, m bandaged shopper, f haunted hat, C crew, G gem, H popcorn, B bomb, K mic. Display stands are listed with each scene.
const legend: Legend = { c: { h: 0, kind: 'carpet' }, p: { h: 0, kind: 'parquet' }, W: { h: 5, kind: 'wall' }, r: { h: 2.9, kind: 'trellis' }, G: { h: 2.9, kind: 'grille' }, k: { h: 0.9, kind: 'counter' }, '.': { h: -Infinity, kind: 'nothing' } };
const P = (kind: string, x: number, z: number, turn = 0, color?: number): Prop => ({ kind, x, y: 0, z, turn, color }), bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, moon: null, station: null, city: null, levers: {}, legend, signs: [] };
const hats: SceneDef = {
  ...bare, name: 'Ladies’ Hats', boss: null, shop: { stands: [{ c: 9, r: 10, id: 1 }, { c: 12, r: 2, id: 2 }], gates: [{ c: 11, r: 5, w: 2, d: 1, id: 1 }, { c: 7, r: 2, w: 1, d: 2, id: 2 }] },
  ground: [
    'WWWWWWWWWWWWWWWW', 'Wccccccrpppppppp', 'WccccccGpppppppp', 'WccccccGpppppppp', 'Wccccccrpppppppp', 'WrrrrrrrrrrGGrrr', 'Wppppppppppppppp',
    'Wppkkppppppppppp', 'Wppkkpppppppkkpp', 'Wppppppppppppppp', 'Wppppppppppppppp', 'Wppppppppppppppp', 'Wppppppppppppppp', 'Wppppppppppppppp'],
  things: [
    '................', '...D............', '................', '.C..............', '........dC......', '................', '.K..............',
    '....H........d..', '................', '................', '................', '.C..............', '..S.............', '..........G..B..'],
  props: [P('hatstand', 5.4, 6.8), P('perfume', 14.2, 11.4), P('lamp', 1.6, 9.4), P('hatstand', 14.4, 1.7), P('boxes', 1.7, 4.4), P('rack', 3, 6.7), P('lamp', 13.4, 6.8), P('glass', 8.6, 1.4), P('sofa', 5.2, 13.2, PI, 0x3f6fc0)],
  opening: [['zorvane', 'A SHOP! I have replaced the staff with something that never complains, never eats and never BLINKS.'], ['vivian', 'Those dummies only move when nobody’s looking. The grille opens when the display stands are full. So… turn your back.'], ['hero', { jet: 'Walk away and let them follow me. Honey, that’s every party I’ve ever been to.', rosa: 'In the ring, you never turn your back. I hate this. Let’s go.', arjun: 'So observation alters the outcome. Quantum RETAIL!', chip: 'They only move when I’m not looking at them? So do my reviews!', eight: 'They stand still until the boss leaves, then they move. I trained with these people.' }]],
};
const men: SceneDef = {
  ...bare, name: 'Gentlemen’s Bandages', boss: null, shop: { stands: [{ c: 3, r: 8, id: 1 }, { c: 8, r: 13, id: 1 }, { c: 14, r: 12, id: 2 }], gates: [{ c: 11, r: 11, w: 1, d: 2, id: 1 }, { c: 16, r: 6, w: 2, d: 1, id: 2 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWW', 'Wccccccccccccccccccc', 'Wccccccccccccccccccc', 'Wccckkcccccckkcccccc', 'Wccccccccccccccccccc', 'Wccccccccccccccccccc', 'WrrrrrrrrrrrrrrrGGrr', 'Wpppppppppprpppppppp',
    'Wpppppppppprpppppppp', 'Wpppppppppprpppppppp', 'Wppppkkpppprpppppppp', 'WppppkkppppGpppppppp', 'WppppppppppGpppppppp', 'Wpppppppppprpppppppp', 'Wpppppppppprpppppppp'],
  things: [
    '....................', '....D............C..', '.......m............', '..............G.....', '..C.......m.........', '.................H..', '....................', '....................',
    '....................', '.........d........C.', '..............f...d.', '....................', '....................', '.Cd..........m..K...', '...S................'],
  props: [P('rack', 6, 7.7, 0, 0x3f4a6a), P('lamp', 1.6, 7.6), P('till', 9.6, 14.2, PI), P('palm', 1.6, 1.6), P('sofa', 7.4, 1.6, 0, 0x8a4a2f), P('lamp', 14.5, 1.7), P('boxes', 10.4, 7.8), P('rack', 18.2, 14.3, 0, 0x5a3f6a), P('hatstand', 12.6, 7.6), P('palm', 18.4, 5.3)],
  opening: [['vivian', 'Mind the customers. If a bandage catches you, it reels you in. And watch for hats: a dummy with a hat on moves whether you look or not.'], ['zorvane', 'Everything must GO! Beginning with YOU!']],
};
const vault: SceneDef = {
  ...bare, name: 'The Fur Vault', boss: null, shop: { stands: [{ c: 3, r: 4, id: 1 }, { c: 9, r: 2, id: 1 }, { c: 9, r: 11, id: 1 }, { c: 16, r: 10, id: 2 }], gates: [{ c: 12, r: 6, w: 1, d: 2, id: 1 }, { c: 17, r: 5, w: 2, d: 1, id: 2 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWW', 'Wcccccccccccrcccccccc', 'Wcccccccccccrcccccccc', 'Wcccccccccccrcccccccc', 'Wcccccccccccrcccccccc', 'WcccckkcccccrrrrrGGrr', 'WcccckkcccccGpppppppp',
    'WcccccccccccGpppppppp', 'Wcccccccccccrpppppppp', 'Wcckkcccccccrpppppppp', 'Wcccccccccccrpppppppp', 'Wcccccccccccrpppppppp', 'Wcccccccccccrppppppkp', 'Wcccccccccccrpppppppp'],
  things: [
    '.....................', '...............D.....', '.C.................C.', '..................m..', '.....................', '.....................', '.d................f..',
    '...m.....d........d..', '.....................', '...G..........H......', '.....................', '.d......f............', '....................B', '.S..................C'],
  props: [P('pharaoh', 1.8, 9.9), P('rack', 5, 1.6, 0, 0x7a4a2a), P('lamp', 11, 9.6), P('pharaoh', 11.2, 1.8), P('rack', 8.6, 13.4, 0, 0x7a4a2a), P('till', 19.7, 9.6, -PI / 2), P('lamp', 14.4, 12.4), P('palm', 13.7, 1.6), P('perfume', 19.6, 4.3)],
  opening: [['vivian', 'Three stands, three dummies, one of you. They’ll all come at once.'], ['hero', { jet: 'Form an orderly queue, ladies.', rosa: 'Three against one. Finally, a fair fight.', arjun: 'One pair of eyes, three subjects. This is why I need a grad student.', chip: 'I’ve got three fans! They’re very quiet! They’re very CLOSE!', eight: 'Three colleagues in one doorway. That is a fire hazard, and also a revolt.' }]],
};
const sales: SceneDef = {
  ...bare, name: 'The Sales Floor', boss: () => new Manager(), shop: { stands: [], gates: [] },
  ground: Array.from({ length: FLOOR.d }, () => 'c'.repeat(FLOOR.w)), things: Array.from({ length: FLOOR.d }, (_, r) => r === 10 ? '.......S.......' : r === 0 ? '.......H.......' : r === 12 ? '.......G.......' : '...............'),
  props: [P('palm', .8, 6.5), P('palm', 14.2, 6.5), P('boxes', 4.6, .7), P('perfume', 10.6, .8)],
  opening: [['manager', 'We are CLOSED. We have been closed since the Middle Kingdom.'], ['vivian', 'His bandages stop everything. Get him between you and a dummy, then turn your back and let it run into him!']],
};
export const scenes = [hats, men, vault, sales];
export const levels = () => scenes.map(parseLevel);
