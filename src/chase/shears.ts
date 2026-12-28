// Zorvane's scissors, and the front doors of his palace. Used by the chase and by the print room.
import * as THREE from 'three';
import { ball, box, C, ring, soft, tube, type Shape } from '../ink';
const PI = Math.PI, GOLD = 0xe8b440, STEEL = 0xc9d3e6, EDGE = 0xf4f8ff, WINE = 0x8f1626;
/** How far the tips are from the pivot, and how far each blade swings when it is wide open. */
export const REACH = 10.8, SWING = .44;
/** A shape cut out of sheet metal and laid flat. Points are x and z. */
function sheet(points: [number, number][], thick: number, color: number, y = 0): Shape {
  const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).rotateX(-PI / 2).translate(0, y - thick / 2, 0), k = new THREE.Color(color), n = g.getAttribute('position').count, out = new THREE.BufferGeometry();
  out.setAttribute('position', g.getAttribute('position')); out.setAttribute('normal', g.getAttribute('normal')); out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n }, () => [k.r, k.g, k.b]).flat()), 3)); return out;
}
/** One half: a blade that points at +z, and the handle on the other side of the pivot. s: 1 or -1. */
export const blade = (s: 1 | -1): Shape[] => { const y = s * .17, f = (p: [number, number][]) => (s > 0 ? p : p.map(([x, z]) => [-x, z] as [number, number]).reverse());
  return [sheet(f([[-.25, -1.2], [1.25, -1.2], [1.2, 3.6], [.72, 8], [.05, REACH], [-.25, REACH - .3]]), .26, STEEL, y), sheet(f([[-.3, .9], [.12, .9], [.1, 8.4], [.04, REACH - .2], [-.3, REACH - .4]]), .32, EDGE, y), sheet(f([[.5, .9], [.9, .9], [.86, 3.6], [.55, 6.6], [.46, 6.4]]), .31, 0x9aa8c8, y),
    box(1.05, .4, 4.2, GOLD, -s * .75, y, -2.6, [0, s * .42, 0]), ring(1.75, .42, C.red, -s * 1.9, y, -5.9, [PI / 2, 0, 0]), ...Array.from({ length: 10 }, (_, i) => ball(.16, i % 2 ? 0xfff3b0 : GOLD, -s * 1.9 + Math.cos(i * PI / 5) * 1.75, y + .4, -5.9 + Math.sin(i * PI / 5) * 1.75))]; };
/** The bolt that holds it together, which is a film reel, and the throne on top of it. */
export const pivot = (): Shape[] => [tube(1.25, 1.35, .9, GOLD, 0, 0, 0, [0, 0, 0], 26), tube(1.05, 1.05, 1, C.red, 0, 0, 0, [0, 0, 0], 24), ...[0, 1, 2, 3, 4].map(i => tube(.22, .22, 1.06, C.ink, Math.cos(i * PI * .4) * .68, 0, Math.sin(i * PI * .4) * .68)), tube(.3, .3, 1.12, GOLD)];
/** Art Deco, by somebody who had been told about it over a bad line. Stands at nought and looks at +z. */
export const palace = (): Shape[] => [
  ...[0, 1, 2, 3].flatMap(i => [-1, 1].map(s => box(2.6, 20 - i * 3.6, 1.4 + i * .3, i % 2 ? WINE : 0xb8203a, s * (4.4 + i * 2.7), 10 - i * 1.8, -1 - i * .3))), ...[0, 1, 2, 3].flatMap(i => [-1, 1].map(s => box(2.8, .5, 1.8 + i * .3, GOLD, s * (4.4 + i * 2.7), 20.1 - i * 3.6, -1 - i * .3))), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => box(.3, 17 - i * 3.6, .3, GOLD, s * (4.4 + i * 2.7), 9.4 - i * 1.8, -.2 - i * .16))),
  // Doors, with the lights on inside
  box(6.4, 11, .6, GOLD, 0, 5.5, -.7), ...[-1, 1].flatMap(s => [box(2.7, 9.8, .5, 0x4a2391, s * 1.45, 5, -.4), tube(.85, .85, .6, 0xfff3b0, s * 1.45, 6.6, -.3, [PI / 2, 0, 0], 22), ring(.88, .16, GOLD, s * 1.45, 6.6, -.05), box(.24, 2.2, .3, GOLD, s * .42, 4, 0), ...[0, 1, 2].map(i => box(2, .2, .2, GOLD, s * 1.45, 1 + i * .55, -.1))]),
  // A sunburst, because everybody who has one is the good guy in his own picture
  tube(3.3, 3.3, .7, 0xfff3b0, 0, 13, -.7, [PI / 2, 0, 0], 30), ...Array.from({ length: 11 }, (_, i) => { const a = i * PI / 10; return box(.34, 3.4, .5, i % 2 ? GOLD : C.red, Math.cos(a) * 3.2, 13 + Math.sin(a) * 3.2, -.5, [0, 0, a - PI / 2]); }), tube(2, 2, .9, GOLD, 0, 13, -.4, [PI / 2, 0, 0], 28), ...[0, 1, 2, 3, 4].map(i => tube(.46, .46, 1, C.ink, Math.cos(i * PI * .4 + .3) * 1.15, 13 + Math.sin(i * PI * .4 + .3) * 1.15, -.38, [PI / 2, 0, 0])), tube(.4, .4, 1.1, C.red, 0, 13, -.36, [PI / 2, 0, 0]),
  ...Array.from({ length: 26 }, (_, i) => ball(.24, i % 2 ? 0xfff3b0 : C.red, -12.6 + i * 1.008, 1.1 + Math.abs(i - 12.5) * .02, 1.6)), box(26, .9, 3, 0x5a1030, 0, .4, .2)];
const PUFF: [number, number, number, number][] = [[0, .55, 0, .5], [.38, .5, .2, .36], [-.36, .62, .16, .38], [.1, .98, .08, .37], [-.1, .45, -.36, .36], [.34, .84, -.18, .31], [-.3, .24, .3, .28]];
/** One piece of popcorn, seen by an ant. */
export const kernel = (k = 1): Shape[] => PUFF.flatMap(([x, y, z, r], i) => [ball(r * k, i % 3 === 1 ? 0xffe9a8 : 0xfffaf0, x * k, y * k, z * k), ...(i % 3 === 0 ? [ball(r * k * .34, 0xe8a83a, x * k * 1.5, y * k, (z + r * .72) * k)] : [])]);
const GREY = 0xb9c4dc;
/** What there is to look at on the way. */
export const SPACE: Record<'launch' | 'belt' | 'cutting' | 'palace', (() => Shape[])[]> = {
  launch: [
    () => [tube(.95, 1.15, 6, C.cream, 0, 4.6), tube(.02, .95, 2.4, C.red, 0, 8.8), ...[2.6, 5].map(y => tube(1.1, 1.13, .5, C.red, 0, y)), ball(.42, C.cyan, 0, 6.2, .85), ...[0, 1, 2].map(i => { const a = i * PI * 2 / 3 + .5; return box(.2, 2.4, 1.5, C.red, Math.sin(a) * 1.4, 1.6, Math.cos(a) * 1.4, [0, a, 0]); }), tube(.9, .6, .8, 0x5a5478, 0, 1.2)],
    () => [...[-1, 1].flatMap(s => [box(.24, 9, .24, 0xe4572e, s * .8, 4.5, .8), box(.24, 9, .24, 0xe4572e, s * .8, 4.5, -.8)]), ...[1, 3, 5, 7].flatMap(y => [box(1.8, .16, 1.8, 0xe4572e, 0, y), box(.14, 2.5, .14, C.yellow, 0, y + 1, .82, [0, 0, .7])]), box(2.6, .3, 2.2, C.cream, 0, 9), ball(.4, C.red, 0, 9.5)],
    () => [tube(.7, .9, .6, C.ink, 0, .3), box(.2, 1.2, .2, GREY, -.7, 1.1), box(.2, 1.2, .2, GREY, .7, 1.1), tube(.95, .7, 1.3, GREY, 0, 1.9, 0, [.5, 0, 0], 20), tube(.88, .88, .1, 0xfff3b0, 0, 2.5, .34, [.5, 0, 0], 20)],
    () => [tube(.06, .95, 2.6, C.orange, 0, 1.5), tube(.42, .62, .5, C.cream, 0, 1.6), soft(2.2, .3, 2.2, C.orange, 0, .15)],
    () => [box(5, 3.6, 3, 0x5a8f9a, 0, 1.8), tube(2.6, 2.6, 5.1, 0x467884, 0, 3.3, 0, [0, 0, PI / 2], 18), box(3, 2.6, .2, C.ink, 0, 1.3, 1.6), ...[-1, 0, 1].map(i => box(.8, .3, .3, i ? C.yellow : C.red, i * 1, 3.2, 1.62))],
  ],
  belt: [
    () => kernel(3), () => [...kernel(1.5), ...kernel(1.1).map(g => g.translate(2, 1.2, -1))],
    () => [ball(2.2, 0xf26b1d, 0, 2.4), ring(3.4, .3, 0xffe2a8, 0, 2.4, 0, [PI / 2 - .4, .25, 0]), ring(2.9, .16, C.pink, 0, 2.4, 0, [PI / 2 - .4, .25, 0]), ball(.6, 0xd9501a, .9, 3, 1.7, 1, .7, .5)],
    () => [tube(1.5, 1.1, 3.6, C.cream, 0, 2, 0, [0, 0, .2], 20), ...[0, 1, 2, 3, 4, 5].map(i => box(.4, 3.5, .1, C.red, Math.sin(i * PI / 3) * 1.3, 2, Math.cos(i * PI / 3) * 1.3, [0, i * PI / 3, .2])), ...Array.from({ length: 6 }, (_, i) => ball(.6, i % 2 ? 0xfffaf0 : 0xffe9a8, -.5 + Math.cos(i) * .8, 4, Math.sin(i) * .8))],
    () => [ball(1.7, 0x59c8d8, 0, 2), ...[-1, 0, 1].map(i => ring(1.72 - Math.abs(i) * .22, .16, i ? 0x2f8fb0 : C.cream, 0, 2 + i * .8, 0, [PI / 2, 0, 0]))],
    () => [tube(1.05, .8, 3, 0x2fb0b8, 0, 1.8, 0, [0, 0, -.25], 20), tube(1.14, 1.14, .26, C.cream, .4, 3.3, 0, [0, 0, -.25], 20), tube(.12, .12, 2.6, C.red, .75, 4.4, 0, [0, 0, -.35])],
  ],
  cutting: [
    () => [box(2, 9, .16, 0x2a2150, 0, 5), ...[0, 1, 2, 3].map(i => box(1.3, 1.7, .22, [0xffd0a0, 0xa8d8ff, 0xffb0c8, 0xc8f0b0][i], 0, 1.8 + i * 2.1)), ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => [-1, 1].map(s => box(.2, .4, .24, C.cream, s * .82, 1.2 + i * 1.25))), box(.5, 1, .5, 0xc98a4a, 0, 9.7)],
    () => [tube(2.3, 2.3, .7, 0xfff3b0, 0, 2.6, 0, [PI / 2, 0, 0], 26), tube(1.3, 1.3, .8, C.red, 0, 2.6, 0, [PI / 2, 0, 0], 22), tube(.7, .7, .9, C.ink, 0, 2.6, 0, [PI / 2, 0, 0], 18), box(3, .06, .64, 0xfff3b0, 1.5, .35, 0, [0, 0, .06])],
    () => [tube(1.3, 1.5, 2.6, 0x8a3a2a, 0, 1.4), box(1.7, 1.1, .2, C.cream, 0, 1.5, 1.4), box(1.1, .22, .24, C.red, 0, 1.6, 1.42), tube(.9, .9, .5, C.ink, 0, 2.9), tube(.12, .12, 1.8, GREY, 0, 4, 0, [0, 0, .2])],
    () => [tube(.5, .5, 7, C.yellow, 0, 4.2, 0, [0, 0, .3], 6), tube(.5, .05, 1.2, 0xffe2c0, 1.24, .25, 0, [0, 0, .3], 6), tube(.54, .54, .7, C.pink, -1.1, 7.8, 0, [0, 0, .3], 10)],
    () => [tube(1.8, 1.8, .35, GREY, 0, 2, 0, [PI / 2, 0, 0], 24), ...[0, 1, 2, 3, 4].map(i => tube(.42, .42, .4, C.ink, Math.cos(i * PI * .4) * 1.1, 2 + Math.sin(i * PI * .4) * 1.1, 0, [PI / 2, 0, 0])), box(.5, 4.4, .08, 0x5a3f9a, -1.7, 0), box(.36, 3, .08, 0x8a4fd0, -1.1, -.4, .1, [0, 0, .2])],
  ],
  palace: [
    () => [box(2.6, .8, 2.6, GOLD, 0, .4), box(1.9, 7, 1.9, WINE, 0, 4), ...[-.6, 0, .6].map(x => box(.24, 6.6, 2.1, GOLD, x, 4)), box(2.5, .6, 2.5, GOLD, 0, 7.7), ball(1, 0xfff3b0, 0, 8.9)],
    () => [tube(.4, .5, .3, GOLD, 0, .15), tube(.12, .12, 2, GOLD, 0, 1.2), ball(.3, GOLD, 0, 2.3), tube(.2, .2, 3.6, C.red, 1.6, 1.7, 0, [0, 0, PI / 2 - .22]), tube(.4, .5, .3, GOLD, 3.2, .15), tube(.12, .12, 2, GOLD, 3.2, 1.2), ball(.3, GOLD, 3.2, 2.3)],
    () => [tube(.35, .6, 5.6, GOLD, 0, 2.8), tube(1.7, 1.7, .4, GOLD, 0, 6.8, 0, [PI / 2, 0, 0], 26), ...[0, 1, 2, 3, 4].map(i => tube(.4, .4, .46, C.ink, Math.cos(i * PI * .4 + .3) * 1, 6.8 + Math.sin(i * PI * .4 + .3) * 1, 0, [PI / 2, 0, 0])), tube(.3, .3, .5, C.red, 0, 6.8, 0, [PI / 2, 0, 0])],
    () => [...[0, 1, 2, 3].map(i => box(3.6 - i * .8, 1.5, 3 - i * .6, i % 2 ? 0x4a2391 : WINE, 0, .75 + i * 1.5)), ...[0, 1, 2, 3].map(i => box(3.8 - i * .8, .22, 3.2 - i * .6, GOLD, 0, 1.5 + i * 1.5)), tube(.05, .4, 2.4, GOLD, 0, 7.2)],
  ],
};
