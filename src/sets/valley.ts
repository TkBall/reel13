// The Valley of the Lost Lizards: forty acres of prehistory, most of it rented.
import * as THREE from 'three';
import type { Level, Prop } from '../level';
import type { SetDesign } from '../reel';
import type { View } from '../view';
import { textPlane } from '../view';
import { ball, box, build, C, flat, soft, toon, tube, type Shape } from '../ink';
import { lever } from '../models';
const PI = Math.PI, INK = C.ink, CREAM = C.cream, LEAF = 0x2f9a55, DEEP = 0x1f7048, FERN = 0x57c25a, BARK = 0x9a5f3a, BONE = 0xfff3d0, ROCK = 0xb8785a, DARK = 0x8a4f44, LAVA = 0xff7a1f, HOT = 0xffd23a;
const frond = (n: number, l: number, y: number, c: number, droop = .5): Shape[] => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return box(.2, .035, l, i % 2 ? c : FERN, Math.sin(a) * l * .45, y - droop * l * .16, Math.cos(a) * l * .45, [droop, a, 0]); });
export const PROPS: Record<string, (p: Prop) => Shape[]> = {
  palm: () => [...Array.from({ length: 7 }, (_, i) => tube(.12, .16, .42, i % 2 ? BARK : 0xb5733f, Math.sin(i * .3) * .14, .2 + i * .36, 0)), ...frond(8, 1.35, 2.75, LEAF), ...frond(5, .9, 2.9, DEEP, .15), ...[0, 1, 2].map(i => ball(.13, 0xd9703a, .1 + Math.sin(i * 2.1) * .16, 2.55, Math.cos(i * 2.1) * .16))],
  fern: () => [...frond(9, .8, .34, LEAF, -.5), ...frond(6, .5, .42, DEEP, -.8)],
  shroom: () => [tube(.1, .14, .5, BONE, 0, .25), ball(.36, C.red, 0, .52, 0, 1, .6, 1), ...[0, 1, 2, 3].map(i => ball(.07, CREAM, Math.sin(i * 1.6) * .22, .67, Math.cos(i * 1.6) * .22, 1, .6, 1)), tube(.05, .07, .28, BONE, .34, .14, .14), ball(.17, C.yellow, .34, .3, .14, 1, .6, 1)],
  skull: () => [soft(.8, .5, .7, BONE, 0, .36, -.1), soft(.6, .3, .7, BONE, 0, .24, .46), ...[-1, 1].flatMap(s => [ball(.13, INK, s * .22, .42, .22, 1, 1, .6), ball(.05, INK, s * .1, .3, .8), tube(0, .08, .4, BONE, s * .34, .68, -.3, [-.6, 0, -s * .4])]), ...[-.2, -.07, .07, .2].map(x => tube(.04, 0, .14, 0xffffff, x, .06, .78))],
  ribs: () => [tube(.09, .09, 2.2, BONE, 0, .12, 0, [PI / 2, 0, 0]), ...[-.8, -.4, 0, .4, .8].flatMap(z => [-1, 1].flatMap(s => [tube(.05, .06, .6, BONE, s * .3, .36, z, [0, 0, -s * .7]), tube(.03, .05, .5, BONE, s * .44, .78, z, [0, 0, s * .25])]))],
  nest: () => [...Array.from({ length: 12 }, (_, i) => tube(.05, .06, .8, i % 2 ? BARK : 0xc98a4f, Math.sin(i * .524) * .55, .14 + i % 3 * .06, Math.cos(i * .524) * .55, [PI / 2, 0, i * .524 + 1.2])), ...[[-.2, .1], [.22, .05], [0, -.24]].map(([x, z], i) => ball(.23, [0xffe2f0, 0xd8f4e0, 0xfff0c0][i], x, .36, z, .85, 1.2, .85)), ...[[-.2, .1], [.22, .05], [0, -.24]].flatMap(([x, z], i) => [[.1, .46, .16], [-.12, .4, .14], [.02, .3, .19], [.16, .34, .08], [-.05, .54, .1]].map(([a, y, b]) => ball(.03, [0x8a4fd0, 0x2f9a55, 0xd9703a][i], x + a * .95, y, z + b * .95, 1, 1.3, 1)))],
  board: () => [tube(.05, .06, 1.4, BARK, 0, .7), box(1.3, .7, .08, BONE, 0, 1.25), box(1.36, .1, .1, C.red, 0, 1.6), soft(.44, .2, .04, LEAF, -.06, 1.24, .06), ball(.1, LEAF, .22, 1.33, .07, 1, 1, .4), box(.7, .07, .04, C.red, 0, 1.25, .1, [0, 0, .5])],
  desk: () => [box(1.3, .08, .7, 0xb8703a, 0, .72), box(.36, .7, .6, 0x9a5a34, -.42, .36), box(.08, .7, .6, 0x9a5a34, .56, .36), box(.4, .28, .3, INK, .1, .9), box(.34, .1, .04, CREAM, .1, 1.08, -.1), ...[0, 1, 2].map(i => box(.3, .04, .4, CREAM, -.4, .79 + i * .04, 0, [0, i * .3, 0])), tube(.02, .02, .3, C.yellow, .46, .9, .1), ball(.07, C.red, .46, 1.06, .1)],
  geyser: () => [ball(.5, ROCK, 0, .05, 0, 1, .5, 1), tube(.18, .36, .4, DARK, 0, .3), ball(.17, 0xfff6dd, 0, .62), ball(.12, 0xfff6dd, .12, .86), ball(.09, 0xfff6dd, .02, 1.06)],
};
const TOP: Record<string, number> = { grass: 0x6cc24f, dirt: 0xe8b06a, cliff: 0x7ab84a, rock: 0xd99a72, ledge: 0x86cf5a, high: 0x9ada66, barrier: 0xe8b06a };
export const valley: SetDesign = {
  sky: [0xf2604a, 0xcf3d3a], lever,
  build(view: View, level: Level) {
    const { props } = level.def, floor: Shape[] = [], lines: Shape[] = [], door = level.door, NONE = -Infinity, kind = (c: number, r: number) => level.kinds[r]?.[c] ?? 'nothing', behind = (c: number, r: number) => !!door && r < door.r && (c === door.c || c === door.c + 1);
    const top = (c: number, r: number): number => { const y = level.heights[r]?.[c]; return y === undefined ? NONE : kind(c, r) === 'pool' ? -.55 : kind(c, r) === 'barrier' ? 0 : y; };
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) {
      const k = kind(c, r), y = top(c, r), x = c + .5, z = r + .5, seed = (c * 7 + r * 13) % 11; if (y === NONE || behind(c, r)) continue;
      if (k === 'pool') { floor.push(box(1, .3, 1, LAVA, x, y - .15, z)); continue; }
      const col = new THREE.Color(TOP[k]); if ((c + r) % 2) col.multiplyScalar(.95); floor.push(box(1, .3, 1, col.getHex(), x, y - .15, z));
      if (['grass', 'ledge', 'high'].includes(k) && seed % 3 === 0) for (const i of [-1, 0, 1]) floor.push(tube(0, .035, .2, LEAF, x + (seed / 11 - .5) * .6 + i * .06, y + .09, z + ((seed * 3) % 7 / 7 - .5) * .6, [0, 0, -i * .4], 5)); if (k === 'grass' && seed === 7) floor.push(ball(.05, C.pink, x + .2, y + .1, z - .2), ball(.05, CREAM, x - .1, y + .1, z + .1)); if (k === 'dirt' && seed % 4 === 1) floor.push(ball(.07, 0xc98a4f, x + .2, y + .01, z - .1, 1.3, .5, 1)); if (k === 'dirt' && seed === 6) for (const [a, b] of [[0, 0], [-.12, .16], [0, .2], [.12, .16]]) floor.push(tube(a ? .05 : .11, a ? .05 : .11, .012, 0xc98a4f, x + a, y + .006, z + b));
      for (const [dc, n] of [[true, top(c + 1, r)], [false, top(c, r + 1)]] as const) if (n < y) { const low = n === NONE ? -3.4 - seed % 5 * .4 : n, h = y - .02, face = (w: number, t: number, a: number, yy: number, color: number, out: number) => floor.push(dc ? box(out, t, w, color, x + .5 + out / 2, yy, z + a) : box(w, t, out, color, x + a, yy, z + .5 + out / 2)); const cliff = k === 'cliff' || k === 'rock';
        face(1, h - low, 0, (h + low) / 2, cliff ? ROCK : 0xa8603f, .012); for (let i = 0; i * .55 < h - low; i++) { const yy = h - .28 - i * .55; if (yy - .24 < low) break; const q = (seed + i * 5) % 6; face(.5 + q * .05, .44, (q - 2.5) * .08, yy, [0xc98a68, 0xb06a4e, 0xd09a72, 0xa86048, 0xbf7c5c, 0xc48462][q], .05 + (q % 3) * .035); } face(1, .16, 0, h - .08, cliff ? TOP[k] : 0x4fa83f, .08); if (!cliff || seed % 2) face(.2, .34, (seed % 5 - 2) * .16, h - .22, cliff ? LEAF : 0x4fa83f, .085); if (n === NONE && seed === 4) face(.5, .12, 0, h - 1.2, BONE, .14), face(.14, .3, -.28, h - 1.2, BONE, .14), face(.14, .3, .28, h - 1.2, BONE, .14);
        if (k === 'cliff' && n > NONE && seed % 5 === 2) { for (let i = 0; i < 5; i++) face(.09, .55, .1 + Math.sin(i) * .06, h - .4 - i * .5, i % 2 ? LEAF : DEEP, .16); face(.22, .2, .14, h - 2.6, C.pink, .2); } }
      if (k === 'rock' && seed % 2 === 0) floor.push(ball(.3, 0xc98a68, x, y + .02, z, 1.2, .6, 1)); if (k === 'cliff' && seed % 4 === 0) floor.push(...frond(6, .7, .4, LEAF, -.3).map(g => g.translate(x, y, z)));
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (top(c + dc, r + dr) >= y || k === 'cliff') continue; lines.push(box(dc ? .06 : 1.06, .16, dr ? .06 : 1.06, INK, x + dc * .5, y - .12, z + dr * .5), box(dc ? .1 : 1, .05, dr ? .1 : 1, k === 'rock' ? 0xf0b890 : k === 'dirt' ? 0xffd9a0 : 0xb8ee8a, x + dc * .46, y + .012, z + dr * .46)); }
    }
    view.room.add(build(floor, view.set, 0), build(lines, view.set, 0)); const solid = toon();
    // Lava, with the lamp left on underneath
    const hot = flat(HOT), glow: THREE.Mesh[] = []; level.kinds.forEach((row, r) => row.forEach((k, c) => { if (k !== 'pool') return; const s = (c * 7 + r * 13) % 11, m = new THREE.Mesh(new THREE.CircleGeometry(.16 + s * .022, 9).rotateX(-PI / 2), hot); m.position.set(c + .3 + s * .04, -.53, r + .35 + (s * 3 % 7) * .05); m.scale.x = 1.7; view.room.add(m); glow.push(m); })); const lamp = glow[0]; if (lamp) lamp.onBeforeRender = () => { const t = performance.now() / 1000; glow.forEach((m, i) => { const q = 1 + Math.sin(t * 1.6 + i * 1.7) * .45; m.scale.set(1.7 * q, 1, q); }); };
    for (const p of props) { const make = PROPS[p.kind]; if (!make) throw new Error(`Scene "${level.def.name}": nobody has built a "${p.kind}"`); const m = build(make(p), solid, .02); m.position.set(p.x, p.y, p.z); m.rotation.y = p.turn ?? 0; view.room.add(m); }
    // The volcano is eleven feet tall and stands on a trolley. The moon got the job through its uncle
    const paint = toon(), peak = build([tube(1.3, 5, 6, ROCK, 0, 0, 0, [0, 0, 0], 11), tube(1.45, 1.6, .5, DARK, 0, 3, 0, [0, 0, 0], 11), tube(1.1, 1.1, .2, HOT, 0, 3.24), ...[0, 1, 2, 3].map(i => box(.6 - i * .06, 2.4 + i % 2, .3, LAVA, Math.sin(i * .7 + .1) * 2.4, 1.3 - i % 2 * .5, Math.cos(i * .7 + .1) * 2.4, [-.55, i * .7 + .1, 0])), ...[0, 1, 2, 3].map(i => ball(1 + i * .22, i % 2 ? 0xffc8a0 : 0xffe2c8, Math.sin(i * 2) * .5, 4.4 + i * 1.1, 0)), box(8, .3, 8, 0x7a4a26, 0, -3.1)], paint, .06); peak.position.set(level.cols + 6, -9, level.rows - 4); view.room.add(peak);
    const card = textPlane('LOST LIZARDS. IF FOUND, DO NOT RETURN.', 6, '#1f7048'), o = new THREE.Group(); o.add(card, build([box(6.4, 1.2, .2, C.yellow, 0, 0, -.14)], paint, .05)); o.position.set(-3.2, -6, level.rows + 3); o.rotation.set(-.3, PI / 4, -.1); view.room.add(o);
  },
};
