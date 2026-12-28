// The serial: each chapter's title page, lines and write-up.
import type { Line } from '../level';
import type { CastName } from '../library';
import type { Cue } from '../sound';
import type { Reel, Review } from '../reel';
import { finalCut, flight, runaway, type Course } from './course';
export interface Ridden { hits: number; takes: number; tickets: number; of: number; beaten: boolean; time: number; score: number }
export interface Serial extends Pick<Reel, 'title' | 'tagline' | 'splash' | 'panels' | 'photo'> { chapter: string; course: Course; /** What the health bar says. */ bossName: string; /** Under the write-up. */ note: { won: string; lost: string }; /** Shouted on the way out. */ out: string; /** Comes after this reel, counting from 0. */ after: number; cast: CastName[]; cue: Cue; lines: Line[][]; enter: Line[]; beaten: Line[]; again: Line[]; review(stars: number, r: Ridden): Review }
const one: Serial = {
  chapter: 'Chapter 1', course: flight, bossName: 'Zorvane’s Flagship', note: { won: 'Flagship defeated. The Chapter 1 poster is yours.', lost: 'Bring down the flagship to win the poster.' }, out: 'CLEAN THROUGH!', after: 3, title: ['Flight of the', 'Rocket Bike!'], tagline: 'Ninety seconds! No brakes! Several cliffs!', cast: ['bike', 'skiff', 'flagship', 'zorvane', 'scout', 'stagehand'], cue: 'chase',
  splash: { tall: 'bike-tall', wide: 'bike-wide', alt: '{full} rides a rocket bike down a road of film with Emperor Zorvane’s flagship close behind' },
  panels: [
    { art: 'garage', starring: true, caption: 'LAST TIME: four pictures down, nine to go, and the next set is ninety seconds away. Uphill.', speech: { jet: 'It’s a firework with handlebars. I’ll take it.', rosa: 'Does it have a horn? It has me. That will do.', arjun: 'I calculated the brakes out of the budget.', chip: 'I’ve got one of these! Mine takes a nickel!', eight: 'This vehicle has no brakes, no belt and no seat. I love it. Strike that.' }, sting: 'panel1' },
    { art: 'pursuit', caption: '', speech: 'After {her}! And somebody get this in FOCUS!', sting: 'zorvane' },
  ],
  photo: { art: 'ripped', alt: 'A drive-in screen with a hole in it the shape of {full}' },
  lines: [
    [['vivian', 'Stay on the film! Jump the cans, shoot the scenery, and don’t touch the sides.']],
    [['zorvane', 'You are driving on my DIRECTOR’S CUT!'], ['vivian', 'Hole in the road coming up. Jump when you see the yellow edge.']],
    [['vivian', 'Projector tunnel. Clapperboards take up half the road, so pick a side early.']],
    [['vivian', 'That’s the drive-in. There’s no way round the screen, so go through it.']],
  ],
  enter: [['zorvane', 'You will not leave my PICTURE! I have you under CONTRACT!']], beaten: [['zorvane', 'My FLAGSHIP! It was a RENTAL!']], again: [['vivian', 'We’ll go again from the last marker. Smile, it’s only teeth.']],
  review: (stars, r) => stars === 5 ? { head: 'Screen torn, audience on its feet', body: 'It lasts a minute and a half and this critic breathed for none of it. The flagship was last seen spinning over the car park.' }
    : r.beaten ? { head: 'Emperor’s flagship fails to return hire car', body: `A thunderous chapter. Our star hit ${r.hits === 0 ? 'nothing at all' : r.hits === 1 ? 'one thing' : `${r.hits} things`} and shot the rest.` }
    : stars >= 3 ? { head: 'Hero escapes, villain also escapes', body: 'Nobody won, everybody went very fast, and the drive-in wants a word about its screen. To be continued, we fear.' }
    : { head: 'Hero hits everything but the brakes', body: 'There were no brakes. There was, however, a road, and our star was on it for much of the picture.' },
};
const two: Serial = {
  chapter: 'Chapter 2', course: runaway, bossName: 'The Runaway Wheel', note: { won: 'Wheel toppled. The Chapter 2 poster is yours.', lost: 'Topple the wheel to win the poster.' }, out: 'SWALLOWED WHOLE!',
  after: 7, title: ['The Runaway', 'Wheel!'], tagline: 'It turns! It burns! It never signals!', cast: ['bike', 'horse', 'zorvane'], cue: 'runaway',
  splash: { tall: 'runaway-tall', wide: 'runaway-wide', alt: '{full} rides a rocket bike down a pier while Emperor Zorvane runs on top of a loose big wheel' },
  panels: [
    { art: 'loosebolt', starring: true, caption: 'MEANWHILE, at Whispering Pier: one bolt, eleven tons, and a gentle slope.', speech: { jet: 'Was that bolt load-bearing? …It’s always the load-bearing one.', rosa: 'I only leaned on it. I lean very well.', arjun: 'In my defense, the label said “DO NOT REMOVE” in a very small font.', chip: 'I found a souvenir!', eight: 'I tightened that bolt in March. I have a RECEIPT.' }, sting: 'panel1' },
    { art: 'treadmill', caption: '', speech: 'This is PLANNED! I am DRIVING it! With my FEET!', sting: 'zorvane' },
  ],
  photo: { art: 'gulped', alt: '{full} on a rocket bike leaves by the mouth of a giant painted clown' },
  lines: [
    [['vivian', 'Fairground lights are strung low across the road, so keep your wheels DOWN under those. And no brushing past the balloons.']],
    [['zorvane', 'My ghost train! Staffed ENTIRELY by former co-stars!'], ['vivian', 'Horses coming up behind. They bob up and down. Be wherever they aren’t.']],
    [['vivian', 'The dipper’s missing some dip. Too far to jump, so hit a yellow ramp, or boost right across.']],
    [['vivian', 'End of the pier. There’s only one way off it, and it has teeth.']],
  ],
  enter: [['zorvane', 'You unscrewed my WHEEL! Do you know how hard it is to look MENACING while JOGGING?'], ['vivian', 'When it rolls back at you, get beside it and let it have it!']], beaten: [['zorvane', 'I meant to get off HEEEEEERE—']], again: [['vivian', 'We’ll go again from the last marker. Mind the horses, they’ve been fed.']],
  review: (stars, r) => stars === 5 ? { head: 'Big wheel comes round, goes round, goes under', body: 'Ninety seconds of the finest property damage this pier has seen. The Emperor was last sighted jogging across the sea bed.' }
    : r.beaten ? { head: 'Wheel falls off, picture somehow does not', body: `Eleven tons of romance go into the sea. Our star hit ${r.hits === 0 ? 'nothing at all' : r.hits === 1 ? 'one thing' : `${r.hits} things`} on the way and apologised to a horse.` }
    : stars >= 3 ? { head: 'Runaway wheel still running', body: 'It was last seen heading inland at a brisk jog. Residents are advised to stay in, or to have the right change.' }
    : { head: 'Star swallowed by clown, critics envious', body: 'Our lead met every horse, balloon and light bulb on the pier in person. The clown at the end was at least quick.' },
};
const three: Serial = {
  chapter: 'Chapter 3', course: finalCut, bossName: 'The Imperial Scissors', note: { won: 'Scissors blunted. The Chapter 3 poster is yours.', lost: 'Break the scissors to win the poster.' }, out: 'KNOCK KNOCK!',
  after: 11, title: ['The Final', 'Cut!'], tagline: 'It snips! It snaps! It has the last word!', cast: ['bike', 'usher', 'zorvane'], cue: 'finalcut',
  splash: { tall: 'cut-tall', wide: 'cut-wide', alt: '{full} rides a rocket bike along a road of film through space, with Emperor Zorvane and a colossal pair of scissors close behind' },
  panels: [
    { art: 'heaveho', starring: true, caption: 'LAST TIME: twelve pictures down, one to go. The palace is in orbit. The bus is not. Dolores has offered to help.', speech: { jet: 'Dolores, honey? Gently. GENTLY. Define gently.', rosa: 'I have been thrown out of better places than this one. Throw me INTO it.', arjun: 'I’ve done the sums, and I’d like to stop having done them.', chip: 'Do I get a snack on this flight?', eight: 'I am filing this under TRAVEL. I am filing it in advance.' }, sting: 'panel1' },
    { art: 'finalsay', caption: '', speech: 'I have FINAL CUT! It is in the CONTRACT! It is the WHOLE contract!', sting: 'zorvane' },
  ],
  photo: { art: 'ticketed', alt: '{full} parks a rocket bike on the palace steps and is given a parking ticket' },
  lines: [
    [['vivian', 'He’s cutting the road to pieces! When half of it’s missing, be on the other half. The middle goes too, so don’t dawdle.']],
    [['vivian', 'No air up here, so you’ll hang when you jump. And that’s popcorn coming down. It’s the size of a piano. Watch for the red rings.']],
    [['zorvane', 'Ushers! Somebody is ENJOYING themselves! SEE to it!'], ['vivian', 'Ushers follow you about, then DIVE. Dodge late, or boost clean through them.']],
    [['vivian', 'That’s the palace. Don’t slow down, darling, they never answer the bell.']],
  ],
  enter: [['zorvane', 'You are too LONG, too LOUD, and you SAG in the middle! I am TRIMMING you!'], ['vivian', 'When it opens up wide, shoot it. Then jump, before it shuts!']], beaten: [['zorvane', 'My good SCISSORS! Who has been using them on PAPER?']], again: [['vivian', 'We’ll splice you back in from the last marker. Hold still.']],
  review: (stars, r) => stars === 5 ? { head: 'Emperor loses final cut, then altitude', body: 'A chase so good that this critic forgot to breathe, which in space is just good manners. The palace doors will need replacing.' }
    : r.beaten ? { head: 'Giant scissors no match for loose ends', body: `The blades are blunt and the road is confetti. Our star hit ${r.hits === 0 ? 'nothing at all' : r.hits === 1 ? 'one thing' : `${r.hits} things`} and arrived without an appointment.` }
    : stars >= 3 ? { head: 'Hero arrives; scissors still at large', body: 'The Emperor keeps his scissors and everybody else keeps their distance. One picture remains, if he hasn’t cut it.' }
    : { head: 'Star trimmed for length', body: 'A great deal of our lead was left on the cutting room floor. The rest went through the front door, also in pieces.' },
};
export const serials = [one, two, three];
