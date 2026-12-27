// Chapter One of the serial: its title page, its lines and its write-up.
import type { Line } from '../level';
import type { CastName } from '../library';
import type { Cue } from '../sound';
import type { Reel, Review } from '../reel';
export interface Ridden { hits: number; takes: number; tickets: number; of: number; beaten: boolean; time: number; score: number }
interface Serial extends Pick<Reel, 'title' | 'tagline' | 'splash' | 'panels' | 'photo'> { chapter: string; /** Comes after this reel, counting from 0. */ after: number; cast: CastName[]; cue: Cue; lines: Line[][]; ship: Line[]; flee: Line[]; again: Line[]; review(stars: number, r: Ridden): Review }
export const serial: Serial = {
  chapter: 'Chapter 1', after: 3, title: ['Flight of the', 'Rocket Bike!'], tagline: 'Ninety seconds! No brakes! Several cliffs!', cast: ['bike', 'skiff', 'flagship', 'zorvane', 'scout', 'stagehand'], cue: 'chase',
  splash: { tall: 'bike-tall', wide: 'bike-wide', alt: '{full} rides a rocket bike down a road of film with Emperor Zorvane’s flagship close behind' },
  panels: [
    { art: 'garage', starring: true, caption: 'LAST TIME: four pictures down, nine to go, and the next set is ninety seconds away. Uphill.', speech: { jet: 'It’s a firework with handlebars. I’ll take it.', rosa: 'Does it have a horn? It has me. That will do.', arjun: 'I calculated the brakes out of the budget.', chip: 'I’ve got one of these! Mine takes a nickel!' }, sting: 'panel1' },
    { art: 'pursuit', caption: '', speech: 'After {her}! And somebody get this in FOCUS!', sting: 'zorvane' },
  ],
  photo: { art: 'ripped', alt: 'A drive-in screen with a hole in it the shape of {full}' },
  lines: [
    [['vivian', 'Stay on the film! Jump the cans, shoot the scenery, and don’t touch the sides.']],
    [['zorvane', 'You are driving on my DIRECTOR’S CUT!'], ['vivian', 'Hole in the road coming up. Jump when you see the yellow edge.']],
    [['vivian', 'Projector tunnel. Clapperboards take up half the road, so pick a side early.']],
    [['vivian', 'That’s the drive-in. There’s no way round the screen, so go through it.']],
  ],
  ship: [['zorvane', 'You will not leave my PICTURE! I have you under CONTRACT!']], flee: [['zorvane', 'My FLAGSHIP! It was a RENTAL!']], again: [['vivian', 'We’ll go again from the last marker. Smile, it’s only teeth.']],
  review: (stars, r) => stars === 5 ? { head: 'Screen torn, audience on its feet', body: 'It lasts a minute and a half and this critic breathed for none of it. The flagship was last seen spinning over the car park.' }
    : r.beaten ? { head: 'Emperor’s flagship fails to return hire car', body: `A thunderous chapter. Our star hit ${r.hits === 0 ? 'nothing at all' : r.hits === 1 ? 'one thing' : `${r.hits} things`} and shot the rest.` }
    : stars >= 3 ? { head: 'Hero escapes, villain also escapes', body: 'Nobody won, everybody went very fast, and the drive-in wants a word about its screen. To be continued, we fear.' }
    : { head: 'Hero hits everything but the brakes', body: 'There were no brakes. There was, however, a road, and our star was on it for much of the picture.' },
};
