// Reel 8: a funfair, some time after closing. Some of the prizes have started choosing their own winners.
import { parseLevel, type Legend, type Prop, type SceneDef } from '../level';
import { Grin, RING } from '../bosses/grin';
// GROUND: f boards, s sawdust, W canvas at the back, w booth wall, G a shutter, "." empty: shots cross it, people do not.
// THINGS: S start, D door, b balloon ghoul, q wax gangster, h carousel beast (the middle of its circle), C crew, G gem, H popcorn, B bomb, K mic. Mirrors and stars are listed with each scene.
const legend: Legend = { '.': { h: -Infinity, kind: 'nothing' }, f: { h: 0, kind: 'boards' }, s: { h: 0, kind: 'sawdust' }, W: { h: 5, kind: 'canvas' }, w: { h: 2.9, kind: 'booth' }, G: { h: 2.9, kind: 'shutter' } };
const props: Prop[] = [], bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, levers: {}, legend, signs: [], props };
const midway: SceneDef = {
  ...bare, name: 'The Midway', boss: null, hall: { mirrors: [{ c: 16, r: 12, slant: '/', fixed: true }, { c: 12, r: 4, slant: '/' }], lamps: [{ c: 16, r: 8, id: 1 }, { c: 17, r: 4, id: 2 }], gates: [{ c: 9, r: 6, w: 2, d: 1, id: 1 }, { c: 7, r: 3, w: 1, d: 2, id: 2 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWW', 'Wffffffwffffffwwwwww', 'Wffffffwffffffwwwwww', 'WffffffGffffffwwwwww', 'WffffffGf.........ww', 'Wffffffwfffwwwwwwwww', 'WwwwwwwwwGGwwwwwwwww',
    'Wssssssssssssssswwww', 'Wssssssssssssssw.www', 'Wsssssssssssssww.www', 'Wsssssssssssssww.www', 'Wsssssssssssssww.www', 'Wssssssssssss....www', 'Wsssssssssssssswwwww', 'Wsssssssssssssss....'],
  things: [
    '....................', '...D........C.......', '.....b...b..........', '....................', '.C..................', '........G...........', '....................',
    '....................', '.H........q.........', '...........K........', '....................', '.....b..............', '....................', '.C............B.....', '...S................'],
  opening: [['zorvane', 'A FUNFAIR! I had them remove the fun. It was load-bearing. Everything is now just FAIR.'], ['vivian', 'Shoot the stars to open the shutters. If you can’t see a star, find a mirror that can. Yellow handles turn.'], ['hero', { jet: 'Trick shots? Sugar, I invented a few.', rosa: 'I will punch around a corner. Watch me.', arjun: 'Angle of incidence equals angle of reflection. Finally, MY genre.', chip: 'Is that ME in there? I look TERRIFIC!' }]],
};
const mirrors: SceneDef = {
  ...bare, name: 'The Hall of Mirrors', boss: null, hall: { mirrors: [{ c: 12, r: 8, slant: '/', fixed: true }, { c: 12, r: 3, slant: '\\', fixed: true }, { c: 17, r: 8, slant: '/' }], lamps: [{ c: 5, r: 3, id: 1 }, { c: 17, r: 13, id: 2 }], gates: [{ c: 9, r: 10, w: 1, d: 2, id: 1 }, { c: 19, r: 5, w: 2, d: 1, id: 2 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWW', 'Wwwwwwwwwwwwwwfffffffw', 'Wwwwwwwwwwwwwwfffffffw', 'Wwwww........wfffffffw', 'Wwwwwwwwwwww.wfffffffw', 'Wwwwwwwwwwww.wwwwwwGGw', 'Wwwwwwwwwwww.wffffffff', 'Wffffffffwww.wffffffff',
    'Wffffffff....wffffffff', 'Wffffffffwwwwwfff.ffff', 'WffffffffGfffffff.ffff', 'WffffffffGfffffff.ffff', 'Wffffffffwwwwwwww.wwww', 'Wffffffffwwwwwwww.wwww', 'Wffffffffwwwwwwwwwwwww'],
  things: [
    '......................', '...............D......', '...................C..', '................q.....', '......................', '......................', '......................', '..C.................C.',
    '......................', '.....q................', '................b.....', '....................H.', '......b...............', '.......C..............', '..S...B...............'],
  opening: [['vivian', 'That one goes round two corners. And mind the waxworks: their bullets bounce as well as yours do.'], ['zorvane', 'You see? SEVEN of you, and still nobody I would hire.']],
};
const carousel: SceneDef = {
  ...bare, name: 'The Carousel', boss: null, hall: { mirrors: [{ c: 10, r: 7, slant: '/' }], lamps: [{ c: 10, r: 1, id: 1 }, { c: 10, r: 13, id: 1 }], gates: [{ c: 15, r: 6, w: 1, d: 2, id: 1 }] },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWW', 'Wwwwwwwwww.wwwwwffffff', 'Wwwwwwwwww.wwwwwffffff', 'Wsssssssss.sssswffffff', 'Wsssssssss.sssswffffff', 'Wsssssssss.sssswffffff', 'Wsssssssss.ssssGffffff', 'Wsssssssss.ssssGffffff',
    'Wsssssssss.sssswffffff', 'Wsssssssss.sssswffffff', 'Wsssssssss.sssswffffff', 'Wsssssssss.sssswffffff', 'Wwwwwwwwww.wwwwwffffff', 'Wwwwwwwwww.wwwwwffffff', '................ffffff'],
  things: [
    '......................', '..................D...', '......................', '.C...........C........', '.....h................', '......................', '......................', '..................b...',
    '.............q........', '..................h...', '......................', '..S....B..............', '......................', '....................C.', '.................H....'],
  opening: [['vivian', 'Two stars, one mirror. You’ll have to turn it in between.'], ['hero', { jet: 'I never did like the horses that go up AND down.', rosa: 'I have ridden worse. He was a tag partner.', arjun: 'I’m going to be sick, geometrically.', chip: 'Again! AGAIN! Oh, it’s trying to kill us. Again!' }]],
};
const ring: SceneDef = {
  ...bare, name: 'Mr. Grin', boss: () => new Grin(), hall: { mirrors: [{ c: 3, r: 3, slant: '/' }, { c: 11, r: 3, slant: '\\' }, { c: 3, r: 9, slant: '\\' }, { c: 11, r: 9, slant: '/' }], lamps: [], gates: [] },
  ground: Array.from({ length: RING.d }, (_, r) => r === 0 || r === RING.d - 1 ? '.sssssssssssss.' : 'sssssssssssssss'), things: Array.from({ length: RING.d }, (_, r) => r === 11 ? '.S.............' : r === 0 ? '.......H.......' : r === 12 ? '.......G.......' : '...............'),
  opening: [['vivian', 'It’s the little one doing the talking. The big one just catches bullets. Go round him: use the mirrors!']],
};
export const scenes = [midway, mirrors, carousel, ring];
export const levels = () => scenes.map(parseLevel);
