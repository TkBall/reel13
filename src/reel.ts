// What a reel has to provide: its scenes, its look, its boss's staging, and its printed pages.
import type * as THREE from 'three';
import type { Level, Line } from './level';
import type { Bio, Own } from './cast';
import type { Game, GameEvent } from './sim';
import type { Model } from './models';
import type { Mood } from './mood';
import type { CastName } from './library';
import type { Cue, Sting } from './sound';
import type { View } from './view';

export interface SetDesign { /** The two colours of the rays behind everything. */ sky: [number, number]; /** What time it is, and what the weather is doing. Left out, it is a bright studio day. */ mood?(level: Level): Mood | undefined; lever(): Model; build(view: View, level: Level): void }
/** How a boss is drawn. look: where the camera leans. event: true if it has dealt with this one itself. */
export interface BossStage { look: THREE.Vector3; zoom: number; /** Where to look when everything on the stage matters, so that all of it is in shot. Null the rest of the time. */ whole?(): THREE.Vector3 | null; draw(t: number, dt: number): void; event(e: GameEvent): boolean; dispose(): void }
export interface Panel { art: string; caption: string | Own; speech: string | Own; /** Does the lead appear in it? */ starring?: boolean; /** Does the picture move, for ever? It then also needs a still, called artstill. */ loop?: boolean; sting: Sting }
export interface Review { head: string; body: string }
export interface Result { crew: number; takes: number; time: number; score: number }
export interface Reel {
  /** Beating this boss is the last straw for Stagehand 88. */ notice?: true;
  title: [string, string]; tagline: string; scenes: Level[]; /** Its monsters and machines. */ cast: CastName[]; cues: Cue[]; set: SetDesign; stage(view: View, game: Game): BossStage;
  /** One more comic page, after the last review. */ ending?: Pick<Reel, 'title' | 'tagline' | 'splash' | 'panels'>;
  boss: string; /** Said when the boss gets back up, by phase, and when it falls. */ taunts: Record<number, Line[]>; last: Line[]; useLever: string;
  splash: { tall: string; wide: string; alt: string }; panels: Panel[];
  photo: { art: string; alt: string }; review(stars: number, r: Result, dead: number, lead: Bio): Review;
}
