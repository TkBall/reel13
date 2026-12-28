// The model city on its trestle tables, with the paint still wet and somebody's coffee on the ring road.
import * as THREE from 'three';
import type { Level, Prop } from '../level';
import type { SetDesign } from '../reel';
import type { View } from '../view';
import { textPlane } from '../view';
import { ball, box, build, C, flat, ring, soft, toon, tube, type Shape } from '../ink';
import { lever } from '../models';
const PI = Math.PI, INK = C.ink, CREAM = C.cream, ROAD = [0x6d739c, 0x676d96], PAVE = [0xf0dcc0, 0xe8d2b4], PARK = [0x7cc85a, 0x74c052], PLY = 0xd9a86a, PLY2 = 0xb98450, SKY = 0x5fb8e0, SKY2 = 0x54add6;
const tree = (x: number, z: number, k: number, y = 0): Shape[] => [tube(.03 * k, .05 * k, .3 * k, 0x7a4a2c, x, y + .15 * k, z), ball(.2 * k, 0x3f9a4a, x, y + .42 * k, z), ball(.15 * k, 0x5fb85a, x + .08 * k, y + .55 * k, z + .05 * k)];
export const PROPS: Record<string, (p: Prop) => Shape[]> = {
  mug: () => [tube(.3, .26, .62, CREAM, 0, .31), tube(.25, .25, .02, 0x5a3018, 0, .61), ring(.17, .05, CREAM, .36, .33, 0), tube(.305, .305, .07, C.red, 0, .44), tube(.46, .4, .04, 0xc98d5a, 0, .02)],
  paint: p => [tube(.3, .3, .56, 0xc9d3e6, 0, .28), tube(.31, .31, .3, p.color ?? C.teal, 0, .26), ring(.3, .035, 0x8f9cc4, 0, .56, 0, [PI / 2, 0, 0]), tube(.26, .26, .02, p.color ?? C.teal, 0, .55), box(.06, .26, .03, p.color ?? C.teal, .1, .44, .3), box(.09, .7, .05, 0xb8743a, .12, .8, 0, [0, 0, -.4]), box(.14, .1, .07, 0xc9d3e6, -.02, .56, 0, [0, 0, -.4])],
  glue: () => [tube(.2, .24, .6, 0xfff6dd, 0, .3), tube(.05, .15, .2, C.orange, 0, .7), tube(.03, .05, .12, INK, 0, .84), box(.3, .26, .02, C.teal, 0, .3, .225), ball(.12, 0xfff6dd, .3, .03, .1, 1.6, .25, 1.2)],
  spot: () => [...[0, 1, 2].map(i => box(.05, 1.7, .05, INK, Math.cos(i * 2.1) * .25, .8, Math.sin(i * 2.1) * .25, [Math.sin(i * 2.1) * -.28, 0, Math.cos(i * 2.1) * .28])), tube(.22, .3, .5, 0x4a3f73, .1, 1.85, .1, [.8, .78, 0]), tube(.31, .31, .05, C.yellow, .24, 1.7, .24, [.8, .78, 0]), ...[-1, 1].map(s => box(.05, .4, .34, INK, .24 + s * .28, 1.72, .24 - s * .28, [0, PI / 4, 0]))],
  ruler: () => [box(2.4, .04, .28, 0xffd24a, 0, .02, 0), ...Array.from({ length: 13 }, (_, i) => box(.025, .05, i % 3 ? .1 : .18, INK, -1.14 + i * .19, .025, .05))],
  hydrant: () => [tube(.07, .09, .3, C.red, 0, .15), ball(.08, C.red, 0, .32), tube(.03, .03, .24, C.red, 0, .2, 0, [PI / 2, 0, 0])],
  stop: () => [tube(.025, .03, .8, INK, 0, .4), box(.34, .34, .04, C.red, 0, .82, 0, [0, 0, PI / 4]), box(.2, .06, .05, CREAM, 0, .82, .01)],
};
export const starlet: SetDesign = {
  sky: [0xffb45a, 0xff8a5c], lever,
  build(view: View, level: Level) {
    const { props } = level.def, floor: Shape[] = [], lines: Shape[] = [], door = level.door, NONE = -Infinity, kind = (c: number, r: number) => level.kinds[r]?.[c] ?? 'nothing', behind = (c: number, r: number) => !!door && r < door.r && (c === door.c || c === door.c + 1);
    const top = (c: number, r: number) => { const y = level.heights[r]?.[c]; return y === undefined || y === NONE ? NONE : kind(c, r) === 'sky' ? 3.4 : 0; }, lot = (c: number, r: number) => ['house', 'shop', 'tower', 'power', 'sky'].includes(kind(c, r)), paved = (c: number, r: number) => kind(c, r) === 'road' && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => lot(c + a, r + b)), street = (c: number, r: number) => !paved(c, r) && ['road', 'wirelow-x', 'wirelow-z', 'bridge', 'wirehigh-x', 'wirehigh-z'].includes(kind(c, r));
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) {
      const k = kind(c, r), x = c + .5, z = r + .5, seed = (c * 7 + r * 13) % 19, odd = (c + r) % 2, y = top(c, r); if (behind(c, r)) continue;
      if (y === NONE) { floor.push(box(1, .1, 1, [0x3fa8d8, 0x4ab4e0][odd], x, -1.5, z), box(.5 + seed % 3 * .14, .02, .06, 0xc8f0ff, x + (seed % 5 - 2) * .1, -1.44, z + (seed % 3 - 1) * .24)); continue; }
      const kerb = paved(c, r), road = street(c, r) && !kerb, high = k.startsWith('wirehigh'); floor.push(box(1, .3, 1, k === 'sky' ? PLY : high ? 0x57507a : k === 'bridge' ? 0xc8503a : road ? ROAD[odd] : k === 'park' ? PARK[odd] : PAVE[odd], x, y - .15, z));
      if (k === 'road' && !kerb) { const h = street(c - 1, r) && street(c + 1, r), v = street(c, r - 1) && street(c, r + 1); if (h && !v) floor.push(box(.5, .012, .06, CREAM, x, .004, z)); else if (v && !h) floor.push(box(.06, .012, .5, CREAM, x, .004, z)); else if (seed === 9) floor.push(tube(.2, .2, .014, 0x4a4f74, x, .004, z), ring(.2, .02, INK, x, .008, z, [PI / 2, 0, 0])); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!street(c + dc, r + dr) && top(c + dc, r + dr) === 0) floor.push(box(dc ? .09 : 1, .07, dr ? .09 : 1, 0xd8d0e8, x + dc * .46, .02, z + dr * .46)); }
      if (k === 'park' && seed % 3) floor.push(...tree(x + (seed % 5 - 2) * .1, z + (seed % 4 - 1.5) * .12, .9 + seed % 3 * .25)); if ((k === 'pavement' || kerb) && seed === 6) floor.push(tube(.02, .03, .6, INK, x, .3, z), ball(.06, 0xfff3b0, x, .62, z));
      if (k === 'bridge') { floor.push(box(1, .014, .06, 0xffd2a0, x, .004, z - .3), box(1, .014, .06, 0xffd2a0, x, .004, z + .3)); for (const dc of [-1, 1]) if (kind(c + dc, r) !== 'bridge' && !kind(c + dc, r).startsWith('wirelow')) lines.push(box(.1, .34, 1, 0xe0603f, x + dc * .47, .17, z), box(.12, .05, 1, CREAM, x + dc * .47, .36, z)); }
      for (const [dc, n] of [[true, top(c + 1, r)], [false, top(c, r + 1)]] as const) if (n < y) { const low = n === NONE ? -1.2 : n, edge = n === NONE && (dc ? c + 1 >= level.cols : r + 1 >= level.rows), face = (w: number, t: number, a: number, yy: number, color: number, out: number) => floor.push(dc ? box(out, t, w, color, x + .5 + out / 2, yy, z + a) : box(w, t, out, color, x + a, yy, z + .5 + out / 2)), s = dc ? r : c;
        if (k === 'sky') { face(1, 3.4 - Math.max(0, low), 0, (3.4 + Math.max(0, low)) / 2, s % 2 ? SKY : SKY2, .012); face(1, .16, 0, 3.32, 0xfff6dd, .05); if (s % 5 === 1) for (const [a, b, w] of [[0, 2.5, .9], [.1, 2.68, .5], [-.1, 2.34, 1]] as const) face(w, .2, a, b, 0xffffff, .04); const h = .5 + (s * 7 % 5) * .24; face(.62, h, 0, h / 2, 0x3f7fc0, .03); face(.4, .3, .22, h + .1, 0x3f7fc0, .028); for (let i = 0; i < 3; i++) if (h > .4 + i * .3) face(.1, .12, -.14 + i % 2 * .26, .25 + i * .28, 0xffe27a, .045); continue; }
        // Plywood, trestles, and the edge of the world
        face(1, .26, 0, -.14, edge ? 0xe8c08a : k === 'bridge' ? 0xa83c2a : 0x9a8f78, .05); if (edge) { face(1, .05, 0, -.13, PLY2, .06); face(1, .8, 0, -.68, PLY, .012); if (s % 4 === 1) { face(.2, 2.6, 0, -1.6, PLY2, .05); face(.14, 2.2, .3, -1.6, 0xa87440, .03); } if (s % 6 === 3) face(.5, .24, 0, -.72, CREAM, .03); } else face(1, 1.1, 0, -.8, odd ? 0x8a7a9a : 0x7e6e90, .012); }
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (top(c + dc, r + dr) >= y || k === 'sky') continue; lines.push(box(dc ? .06 : 1.06, .14, dr ? .06 : 1.06, INK, x + dc * .5, y - .12, z + dr * .5)); }
    }
    view.room.add(build(floor, view.set, 0), build(lines, view.set, 0)); const paint = toon();
    for (const p of props) { const make = PROPS[p.kind]; if (!make) throw new Error(`Scene "${level.def.name}": nobody has built a "${p.kind}"`); if (top(Math.floor(p.x), Math.floor(p.z)) !== 0 || level.heights[Math.floor(p.z)][Math.floor(p.x)] > 0) throw new Error(`Scene "${level.def.name}": a ${p.kind} is standing in a building at ${p.x}, ${p.z}`); const m = build(make(p), paint, .022); m.position.set(p.x, 0, p.z); m.rotation.y = p.turn ?? 0; view.room.add(m); }
    // The studio, seen past the end of the world: flats from the back, and a sign for the visitors
    const mid = new THREE.Vector3(level.cols / 2, 0, level.rows / 2), R = new THREE.Vector3(1, 0, -1).normalize(), U = new THREE.Vector3(-1, 2, -1).normalize(), CAM = new THREE.Vector3(1, 1, 1).normalize(), spot = (a: number, b: number, far: number) => mid.clone().addScaledVector(R, a).addScaledVector(U, b).addScaledVector(CAM, -far), beams: Shape[] = [];
    for (let i = 0; i < 9; i++) { const p = spot(-20 + i * 5, 9 - i % 2 * 1.5, 24); beams.push(box(2.6, 7 + i % 3 * 2, .1, 0xffe0a0, p.x, p.y, p.z, [0, PI / 4, 0])); } view.room.add(build(beams, flat(0xffe0a0, .2), 0));
    const sign = textPlane('PLEASE DO NOT TOUCH', 4.6, '#b81f18'), o = new THREE.Group(); o.add(sign, build([soft(5.1, .95, .2, PLY, 0, 0, -.16), box(.16, 4, .16, PLY2, -1.8, -2.4, -.2), box(.16, 4, .16, PLY2, 1.8, -2.4, -.2)], paint, .05)); o.position.set(-1.6, -3.6, level.rows + 2.6); o.rotation.set(-.3, PI / 4, 0); view.room.add(o);
  },
};
