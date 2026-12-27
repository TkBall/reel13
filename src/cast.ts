// Who the five leads are, in words: the casting card, their pronouns for everyone else's lines, and what the paper calls them.
import type { HeroName } from './heroes';
export interface Bio { name: string; full: string; role: string; quote: string; gun: string; bomb: string; trick: string; /** The word on the round button. */ button: string; she: string; her: string; /** She lives, they live. */ s: string; lady: string; paper: string; kind: string }
export const BIOS: Record<HeroName, Bio> = {
  jet: { name: 'Jet', full: 'Captain Jet Baptiste', role: 'Stunt pilot', quote: 'I don’t do death scenes.', gun: 'Twin blasters. Fast, and good at any range.', bomb: 'Afterburner. A ring of fire.', trick: 'Rocket pack. Hold it in the air to hover.', button: 'Hover', she: 'she', her: 'her', s: 's', lady: 'lady', paper: 'Miss Baptiste', kind: 'Woman' },
  rosa: { name: 'Rosa', full: 'Rosa “La Cometa” Delgado', role: 'Masked wrestler', quote: 'Eleven belts. One mask. No refunds.', gun: 'Thunder gauntlets. Short reach. They shove, and swat shots away.', bomb: 'Meteor slam. Stuns everything nearby.', trick: 'Shoulder charge. Through robots, and through thin walls.', button: 'Charge', she: 'she', her: 'her', s: 's', lady: 'champ', paper: 'Miss Delgado', kind: 'Wrestler' },
  arjun: { name: 'Arjun', full: 'Dr Arjun Mehta', role: 'Rocket scientist', quote: 'I did send a memo.', gun: 'Arc projector. Lightning that jumps from one to the next.', bomb: 'Gravity hiccup. They float. Then they don’t.', trick: 'Phase step. Blinks past gaps and monsters.', button: 'Phase', she: 'he', her: 'him', s: 's', lady: 'professor', paper: 'Dr Mehta', kind: 'Scientist' },
  chip: { name: 'Chip', full: 'Chip Sterling', role: 'TV space captain', quote: 'Which one of these is the camera?', gun: 'Prop pistol. Slow, and shockingly real.', bomb: 'Stunt double. It takes the shots, then it takes everyone with it.', trick: 'Showbiz roll. Nothing hits you while you tumble.', button: 'Roll', she: 'he', her: 'him', s: 's', lady: 'pretty boy', paper: 'Mr Sterling', kind: 'Leading man' },
  eight: { name: '88', full: 'Stagehand 88', role: 'Robot, resigned', quote: 'This is my notice. It is eleven pages.', gun: 'Rivet gun. Bounces off walls, and hits harder when it does.', bomb: 'Tea break. The whole room stops work, by law.', trick: 'Packing case. Folds up, slides, and returns all mail.', button: 'Fold', she: 'they', her: 'them', s: '', lady: 'eighty-eight', paper: 'Stagehand 88', kind: 'Robot' },
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Fills in {she}, {her}, {lady}, {full}… for whoever is playing. {She} starts a sentence. */
export const fill = (text: string, who: HeroName) => text.replace(/\{(\w+)\}/g, (_m, k: string) => { const low = (k[0].toLowerCase() + k.slice(1)) as keyof Bio, v = BIOS[who][low]; if (v === undefined) throw new Error(`Nobody knows what {${k}} means`); return k === low ? v : cap(v); });
/** Something each lead says in their own way. */
export type Own = Record<HeroName, string>;
export const own = (t: string | Own, who: HeroName) => typeof t === 'string' ? fill(t, who) : t[who];
/** Pictures that star the lead: Jet's have no suffix. */
export const starring = (art: string, who: HeroName) => who === 'jet' ? art : `${art}-${who}`;
