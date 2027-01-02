// Props and machinery, modelled in code from simple shapes.
import * as THREE from 'three';
import type { Pickup } from './sim';
import { ball, box, build, C, ring, soft, toon, tube, type Shape } from './ink';

export interface Model { root: THREE.Group; paint: THREE.ShaderMaterial; bits: Record<string, THREE.Object3D> }
const PI = Math.PI;
function model(parts: Record<string, { at?: [number, number, number]; shapes: Shape[]; line?: number }>): Model {
  const paint = toon(false, .85), /* things to pick up and things to pull must never be lost in the dark */ root = new THREE.Group(), bits: Record<string, THREE.Object3D> = {};
  for (const [name, p] of Object.entries(parts)) { const m = build(p.shapes, paint, p.line); if (p.at) m.position.set(...p.at); bits[name] = m; root.add(m); }
  return { root, paint, bits };
}
export const claw = (): Model => model({ body: { shapes: [tube(.75, .95, .4, C.red, 0, .4), tube(.97, .97, .16, C.cream, 0, .12), tube(.3, .5, .3, 0x6b6480, 0, .74), ring(.16, .05, C.chrome, 0, .98)] } });
export const barrel = (): Model => model({ body: { shapes: [tube(.33, .33, .8, C.yellow, 0, .4), ring(.34, .04, C.ink, 0, .16, 0, [PI / 2, 0, 0]), ring(.34, .04, C.ink, 0, .64, 0, [PI / 2, 0, 0]), box(.3, .22, .02, C.ink, 0, .4, .335), tube(.02, .02, .22, C.ink, .08, .9), ball(.06, C.red, .08, 1.02)] } });
export const lever = (): Model => model({ base: { shapes: [soft(.62, .26, .44, C.ink, 0, .13), soft(.5, .08, .3, C.teal, 0, .29)] }, stick: { at: [0, .26, 0], shapes: [tube(.05, .05, .8, C.yellow, 0, .4), ball(.17, C.yellow, 0, .85)] } });
export const mic = (): Model => model({ body: { shapes: [ball(.2, 0x6b6480, 0, 0, 0, 1, 1, 1.7), ring(.2, .03, C.ink, 0, 0, .1), tube(.04, .04, 16, C.ink, 0, 6.96, -4.27, [.55, 0, 0])] } });
export const pickup = (kind: Pickup['kind']): Model => model({ body: { shapes:
  // A bottle of fizzy pop, a stunt cushion, and two reels for the price of one
  kind === 'pop' ? [tube(.15, .17, .36, 0xff5f8f, 0, -.04), tube(.06, .15, .16, 0xff8fb4, 0, .22), tube(.055, .055, .1, C.cream, 0, .34), tube(.075, .075, .05, C.yellow, 0, .41), tube(.175, .175, .14, C.cream, 0, -.02), ball(.05, C.red, 0, -.02, .15), ball(.045, 0xffffff, .2, .36, .02), ball(.03, 0xffffff, .12, .5, 0)]
  : kind === 'padding' ? [soft(.56, .5, .24, 0x59b8ff), ...[-1, 1].flatMap(s => [-1, 1].map(t => ball(.06, C.cream, s * .27, t * .24, 0))), box(.58, .07, .26, C.cream), box(.07, .52, .26, C.cream), ball(.06, C.red, 0, 0, .14)]
  : kind === 'double' ? [-1, 1].flatMap(s => [tube(.24, .24, .07, s > 0 ? 0xff9a2f : 0xffc81f, s * .15, s * .09, s * .08, [PI / 2, 0, 0]), ...[0, 1, 2, 3, 4].map(i => tube(.06, .06, .09, C.ink, s * .15 + Math.cos(i * PI * .4) * .14, s * .09 + Math.sin(i * PI * .4) * .14, s * .08, [PI / 2, 0, 0])), tube(.04, .04, .1, C.red, s * .15, s * .09, s * .08, [PI / 2, 0, 0])])
  : kind === 'gem' ? [tube(.16, .26, .12, C.yellow, 0, .16, 0, [0, 0, 0], 6), tube(.26, 0, .3, C.yellow, 0, -.05, 0, [0, 0, 0], 6)]
  : kind === 'snack' ? [tube(.24, .17, .4, C.cream, 0, 0, 0, [0, 0, 0], 8), ...[0, 1, 2, 3].map(i => box(.06, .36, .04, C.yellow, Math.sin(i * PI / 2 + .4) * .2, 0, Math.cos(i * PI / 2 + .4) * .2, [0, i * PI / 2 + .4, 0])), ...[[-.1, .24, .05], [.1, .25, 0], [0, .3, -.06], [0, .25, .13], [-.02, .24, -.14]].map(([x, y, z]) => ball(.1, 0xffe9a8, x, y, z))]
  : [ball(.22, C.ink), ring(.22, .04, C.yellow, 0, 0, 0, [PI / 2, 0, 0]), tube(.07, .07, .1, C.yellow, 0, .22), tube(.02, .02, .16, C.cream, .04, .32, 0, [0, 0, -.4])] } });
export const gear = (r: number, color: number): Shape[] => [tube(r, r, .5, color, 0, 0, 0, [PI / 2, 0, 0], 20), tube(r * .3, r * .3, .6, C.ink, 0, 0, 0, [PI / 2, 0, 0]), ...Array.from({ length: 10 }, (_, i) => box(r * .34, r * .34, .5, color, Math.cos(i * PI / 5) * r * 1.08, Math.sin(i * PI / 5) * r * 1.08, 0, [0, 0, i * PI / 5]))];
/** A television, and the aerial that talks to flying saucers. */
export const aerial = (): Model => { const rods: Shape[] = [tube(.035, .045, 1.5, C.chrome, 0, .75), box(.95, .05, .05, C.chrome, 0, 1.25), ball(.09, C.red, 0, 1.55)]; for (let i = 0; i < 5; i++) rods.push(box(.04, .04, .95 - i * .13, C.chrome, -.42 + i * .21, 1.25, 0)); return model({ base: { shapes: [soft(.66, .46, .48, 0x8a4a2a, 0, .27), soft(.44, .32, .06, 0x9ff4ff, -.06, .29, .24), ball(.035, C.yellow, .25, .36, .25), ball(.035, C.yellow, .25, .24, .25)] }, stick: { at: [0, .45, 0], shapes: rods } }); };
/** A dynamite plunger. Somebody has written PLEASE on it. */
export const plunger = (): Model => model({ base: { shapes: [box(.6, .5, .46, C.red, 0, .25), box(.64, .08, .5, 0x7a4226, 0, .04), box(.64, .08, .5, 0x7a4226, 0, .5), box(.34, .2, .02, C.cream, 0, .27, .24), tube(.04, .04, .1, C.chrome, .22, .58), tube(.04, .04, .1, C.chrome, -.22, .58)] }, stick: { at: [0, .5, 0], shapes: [tube(.035, .035, .62, C.chrome, 0, .3), tube(.055, .055, .6, C.ink, 0, .62, 0, [0, 0, PI / 2])] } });
/** The big red wheel nobody at a resort should touch. */
export const valve = (): Model => model({ base: { shapes: [tube(.16, .2, .62, 0x2f8a7a, 0, .3), tube(.26, .26, .09, C.yellow, 0, .05), tube(.13, .13, .5, 0x2f8a7a, -.22, .4, 0, [0, 0, PI / 2]), tube(.19, .19, .08, C.yellow, -.46, .4, 0, [0, 0, PI / 2]), tube(.06, .06, .34, C.chrome, 0, .78, .1, [PI / 2, 0, 0]), ball(.17, 0x2f8a7a, 0, .7)] }, stick: { at: [0, .78, .28], shapes: [ring(.34, .06, C.red), box(.62, .07, .06, C.red), box(.07, .62, .06, C.red), ball(.09, C.yellow, 0, 0, .04)] } });
