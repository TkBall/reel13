// Reel 13: the Emperor's palace, and the machine that runs it. Every rule here is one you have met before.
import { parseLevel, type Legend, type SceneDef } from '../level';
import { Zorvane } from '../bosses/zorvane';
// GROUND: f marble, W back wall, w inner wall, p pillar (too tall for anybody), b balcony (only a leap on the Moon gets you up there), F fountain (freezes flat in the ice film), B great block (a toy house in the city film), < > ^ v steel shutter with a belt behind it (open in the factory film), s stage (slippery in the ice film), { } a belt set in the floor.
// THINGS: S start, D door, R one of the extras, who dresses for whatever film is on, I rocket usher, C crew, G gem, H popcorn, B bomb, K mic.
const legend: Legend = { f: { h: 0, kind: 'marble' }, W: { h: 5, kind: 'palace' }, w: { h: 9, kind: 'inner' }, p: { h: 9, kind: 'pillar' }, b: { h: 2.4, kind: 'balcony' }, F: { h: 9, kind: 'fountain' }, B: { h: 9, kind: 'block' }, '<': { h: 9, kind: 'shutter<' }, '>': { h: 9, kind: 'shutter>' }, '^': { h: 9, kind: 'shutter^' }, v: { h: 9, kind: 'shutterv' }, s: { h: 0, kind: 'rink' }, '{': { h: 0, kind: 'run<' }, '}': { h: 0, kind: 'run>' } };
const bare = { belts: [], escalators: [], lifts: [], drones: [], saucers: [], plugs: [], gusts: null, water: null, storm: null, ooze: null, herd: null, hall: null, shop: null, moon: null, station: null, city: null, levers: {}, legend, signs: [], props: [] };
const lobby: SceneDef = {
  ...bare, name: 'The Lobby of Nine Galaxies', boss: null, films: { order: ['factory', 'ice'], stands: [{ c: 6, r: 16 }, { c: 16, r: 12 }, { c: 7, r: 8 }, { c: 25, r: 8 }], jams: null },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wffffffffffffwffffffffffffff', 'Wffffffffffffwffffffffffffff', 'Wffffffffppffwffffffffffffff',
    'Wfffppfffppff>ffffffffffffff', 'Wfffppfffffff>ffffpppfffffff', 'Wffffffffffffwffffpppfffffff', 'Wffffffffffff<ffffffffffffff',
    'Wffffffffffff<ffffffffffffff', 'Wffffffffffffwffffffffffffff', 'WwwwFFFFwwwwwwwwwwFFFFFwwwww', 'Wffffffffffffwffffffffffffff',
    'Wffffffffffffwffffffffffffff', 'Wffpppfffffffwffffffpppfffff', 'Wffpppfffffff>ffffffpppfffff', 'Wffffffffffff>ffffffffffffff',
    'Wffffffffffffwffffffffffffff', 'Wffffffffppff<ffppffffffffff', 'Wffffffffppff<ffppffffffffff', 'Wffffffffffffwffffffffffffff',
    'Wffffffffffffwffffffffffffff',],
  things: [
    '............................', '.......................D....', '..C........B...C............', '......................I.....',
    '............................', '............................', '.......R....................', '...........R............R...',
    '.................R..........', '............................', '............................', '............................',
    '...........G.............H..', '............................', '.................R......R...', '............................',
    '....................K.......', '............................', '...S.................R...C..', '............................',
    '............................',],
  opening: [['zorvane', 'WELCOME to my palace! No running, no talking, no SURVIVORS!'], ['vivian', 'See the projectors? Whatever film is in the machine is what the room IS. Change the reel and you change the building.'], ['vivian', 'Factory film: the steel shutters open. Ice film: the fountains freeze and you can walk across.'], ['hero', { jet: 'So I’m not breaking in. I’m re-editing.', rosa: 'I have fought in worse theaters. The popcorn there was also hostile.', arjun: 'He has built reality on nitrate stock. It’s brilliant, it’s insane, and it’s HIGHLY flammable.', chip: 'I know this one! …I was in this one!', eight: 'That is a class-four projector. I am rated for class three. Nobody tell the union.' }]],
};
const gallery: SceneDef = {
  ...bare, name: 'The Hall of Trailers', boss: null, films: { order: ['moon', 'city', 'factory'], stands: [{ c: 6, r: 12 }, { c: 12, r: 16 }, { c: 18, r: 7 }, { c: 28, r: 8 }, { c: 27, r: 13 }], jams: null },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wbbbbbbbbbwfffffffffwfffffffff', 'Wbbbbbbbbbwfffffffffwfffffffff', 'WbbbbbbbbbwfppffffffBfffffffff',
    'WbbbbbbbbbwfppffffffBfffffffff', 'WbbbbbbbbbwfppffffffBfffpppfff', 'WfffffffffwfffffffffBfffpppfff', 'WfffffffffwfffffffffBfffffffff',
    'Wfffffffffwfffffffffwfffffffff', 'WfffffffffwwwBBBBBwwwfffffffff', 'Wffppfffffwfffffffffwfffffffff', 'Wffppfffffwfffffffffwwww>>>www',
    'WfffffffffBfffffffffwbbbffffff', 'WfffffffffBfffffffffwbbbffffff', 'WffffffppfBfffffffffwbbbffffff', 'WffffffppfBfffbbbbffwbbbffffff',
    'WfffffffffBfffbbbbffwbbbffffff', 'Wfffffffffwfffbbbbffwbbbffffff', 'Wfffffffffwfffbbbbffwbbbffffff', 'Wfffffffffwfffffffffwbbbffffff',
    'Wfffffffffwfffffffffwbbbffffff',],
  things: [
    '..............................', '.........................D....', '...C...H......................', '.................R............',
    '...........................R..', '..............................', '...............I..............', '..............................',
    '......R................R......', '..............................', '..............................', '..............................',
    '............R.....R...........', '............................G.', '..............................', '...........................R..',
    '..............................', '......K.........C.............', '...S........B..............I..', '......................C.......',
    '..............................',],
  opening: [['vivian', 'Moon film: you can leap right up on those balconies. City film: the great big blocks turn into teeny little houses. Over you go!'], ['zorvane', 'Extras! CHANGE your COSTUMES! We are MOON people now! No, now you are a TANK! ACT it!']],
};
const booth: SceneDef = {
  ...bare, name: 'The Projection Booth', boss: null, films: { order: ['ice', 'city', 'factory', 'moon'], stands: [{ c: 5, r: 17 }, { c: 8, r: 9 }, { c: 12, r: 9 }, { c: 18, r: 16 }, { c: 22, r: 13 }, { c: 28, r: 8 }], jams: 13 },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Wbbbffffffwfffffbbbbwffffffffff', 'Wbbbffffffwfffffbbbbwffffffffff', 'WbbbffffffBfffffbbbbwffffffffff',
    'WbbbffffffBfffffbbbbwffppffffff', 'WbbbffffffBffppfffffwffppffffff', 'WbbbffffffBffppfffffwffppffffff', 'WfffffffffBfffffffffwffffffffff',
    'Wfffffffffwfffffffffwffffffffff', 'Wfffffffffwfffffffffwffffffffff', 'Wfffffffffwfffffffffwffffffffff', 'WwwFFFFwwwwwwvvw^^wwwwwFFFFFwww',
    'Wfffffffffwfffffffffwffffffffff', 'Wfffffffffwfffffffffwffffffffff', 'WfffffppffwfffffffffBfffppfffff', 'WfffffppffwfffffffffBfffppfffff',
    'WfffffffffwfffffffffBffffffffff', 'WfffffffffwbbbbfffffBffffffbbbb', 'WfffffffffwbbbbfffffBffffffbbbb', 'Wfffffffffwbbbbfffffwffffffbbbb',
    'Wfffffffffwbbbbfffffwffffffbbbb', 'Wfffffffffwbbbbfffffwffffffbbbb',],
  things: [
    '...............................', '...........................D...', '..C.....G.........C...H........', '............R..................',
    '......R........................', '............................R..', '...............................', '........I......................',
    '..................R......I.....', '...............................', '...............................', '...............................',
    '...............................', '...............................', '.............R...R..........R..', '...............................',
    '...............................', '...............................', '.......R...............R.......', '...S............I........K.....',
    '............C.....H...B......C.', '...............................',],
  opening: [['vivian', 'Oh, applesauce. The machine’s jammed! It’ll jump to the next film all by itself. Listen for three, two, one, and don’t be standing in a doorway.'], ['hero', { jet: 'Four pictures at once. That’s a drive-in, honey.', rosa: 'Let it change! I am the same in EVERY picture!', arjun: 'Four genres, one budget. Actually, that explains a great deal.', chip: 'Is this the one where I die? I hate the one where I die.', eight: 'It is chewing the film. I know how it feels.' }]],
};
const throne: SceneDef = {
  ...bare, name: 'Emperor Zorvane', boss: () => new Zorvane(), films: { order: ['factory', 'moon', 'city', 'ice'], stands: [{ c: 2, r: 9 }, { c: 19, r: 9 }], jams: null },
  ground: [
    'WWWWWWWWWWWWWWWWWWWWWW', 'Wfffffffffffffffffffff', 'Wfffffffffffffffffffff', 'Wfffffffffffffffffffff',
    'Wff}}}}}}}}}}}}}}}}fff', 'Wfffffffffffffffffffff', 'Wffffssssssssssssfffff', 'Wffffssssssssssssfffff',
    'Wffffssssssssssssfffff', 'Wffffssssssssssssfffff', 'Wffffssssssssssssfffff', 'Wffffssssssssssssfffff',
    'Wfffffffffffffffffffff', 'Wfffffffffffffffffffff', 'Wff{{{{{{{{{{{{{{{{fff', 'Wfffffffffffffffffffff',
    'Wfffffffffffffffffffff', 'Wfffffffffffffffffffff',],
  things: [
    '......................', '......................', '....................H.', '......................',
    '......................', '......................', '......................', '......................',
    '......................', '......................', '......................', '......................',
    '......................', '......................', '......................', '......................',
    '....S...............G.', '......................',],
  opening: [['zorvane', 'So! You have reached the FINAL REEL! I wrote it MYSELF! You all DIE and I get the GIRL, the GALAXY and TOP BILLING!'], ['vivian', 'He looks marvelous in every film he picks. So don’t let him pick.']],
};
export const scenes = [lobby, gallery, booth, throne];
export const levels = () => scenes.map(parseLevel);
