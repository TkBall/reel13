// Reel 9: Gimble and Tomb, a department store, some hours after closing. The stock has been here longer than the building.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
import { FLOOR, Manager } from '../bosses/manager';
// GROUND: c carpet, p parquet, W wall at the back, r brass trellis (tall, but you can see through it), G a grille, k a counter you can jump on.
// THINGS: S start, D door, d shop dummy, m bandaged shopper, f haunted hat, C crew, G gem, H popcorn, B bomb, K mic. Display stands are listed with each scene.
const legend: Legend = { c: { h: 0, kind: 'carpet' }, p: { h: 0, kind: 'parquet' }, W: { h: 5, kind: 'wall' }, r: { h: 2.9, kind: 'trellis' }, G: { h: 2.9, kind: 'grille' }, k: { h: 0.9, kind: 'counter' }, '.': { h: -Infinity, kind: 'nothing' } };
const props: Prop[] = [], bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, levers: {}, legend, signs: [], props };
const hats: SceneDef = {
  ...bare, name: 'Ladies’ Hats', boss: null, shop: { stands: [{ c: 9, r: 10, id: 1 }, { c: 12, r: 2, id: 2 }], gates: [{ c: 11, r: 5, w: 2, d: 1, id: 1 }, { c: 7, r: 2, w: 1, d: 2, id: 2 }] },
  ground: [
    'WWWWWWWWWWWWWWWW', 'Wccccccrpppppppp', 'WccccccGpppppppp', 'WccccccGpppppppp', 'Wccccccrpppppppp', 'WrrrrrrrrrrGGrrr', 'Wppppppppppppppp',
    'Wppkkppppppppppp', 'Wppkkpppppppkkpp', 'Wppppppppppppppp', 'Wppppppppppppppp', 'Wppppppppppppppp', 'Wppppppppppppppp', 'Wppppppppppppppp'],
  things: [
    '................', '...D............', '................', '.C..............', '........dC......', '................', '.K..............',
    '....H........d..', '................', '................', '................', '.C..............', '..S.............', '..........G..B..'],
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
  opening: [['vivian', 'Three stands, three dummies, one of you. They’ll all come at once.'], ['hero', { jet: 'Form an orderly queue, ladies.', rosa: 'Three against one. Finally, a fair fight.', arjun: 'One pair of eyes, three subjects. This is why I need a grad student.', chip: 'I’ve got three fans! They’re very quiet! They’re very CLOSE!', eight: 'Three colleagues in one doorway. That is a fire hazard, and also a revolt.' }]],
};
const sales: SceneDef = {
  ...bare, name: 'The Sales Floor', boss: () => new Manager(), shop: { stands: [], gates: [] },
  ground: Array.from({ length: FLOOR.d }, () => 'c'.repeat(FLOOR.w)), things: Array.from({ length: FLOOR.d }, (_, r) => r === 10 ? '.......S.......' : r === 0 ? '.......H.......' : r === 12 ? '.......G.......' : '...............'),
  opening: [['manager', 'We are CLOSED. We have been closed since the Middle Kingdom.'], ['vivian', 'His bandages stop everything. Get him between you and a dummy, then turn your back and let it run into him!']],
};
export const scenes = [hats, men, vault, sales];
export const levels = () => scenes.map(parseLevel);
