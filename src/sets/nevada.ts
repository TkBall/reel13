// The Nevada Test Site, as remembered by somebody who had seen it once on a postcard.
import * as THREE from 'three';
import type { Level, Prop } from '../level';
import type { SetDesign } from '../reel';
import type { View } from '../view';
import { ball, box, build, C, flat, ring, soft, toon, tube, type Shape } from '../ink';
import { plunger } from '../models';
const PI = Math.PI, INK = C.ink, CREAM = C.cream, SAND = 0xf6c765, PINE = 0xc98a4f, GREEN = 0x3f9a5c, GLOW = 0xb6ff3a, SKINS = 0xf0d9c0;
const TOP: Record<string, number> = { sand: SAND, road: 0x7d6a92, crust: 0x9a5f8a, tunnel: 0x9a5f8a, arch: 0xe07a45, plug: 0xe0a55a, boulder: 0xe58a4c, mesa: 0xf0a552, ridge: 0xe07a45, cliff: 0xd9623f, shack: 0xbfb6c9, porch: 0xf3dcb0 };
/** Layers of rock, by how far down you are. */
const STRATA: [number, number][] = [[4.3, 0xc8553a], [3.6, 0xe58a4c], [3.1, 0xd0623c], [2.2, 0xe9a05a], [1.7, 0xc8553a], [.9, 0xe58a4c], [.45, 0xd0623c], [-.35, 0xf0b060], [-.8, 0xc8553a], [-1.3, 0x9a4a5c], [-2.05, 0x7a3f6a], [-9, 0x552f5c]];

export const PROPS: Record<string, (p: Prop) => Shape[]> = {
  cactus: p => { const a = p.turn ? 1 : -1; return [tube(.2, .24, 1.7, GREEN, 0, .85), ball(.2, GREEN, 0, 1.7), ...[0, 1, 2, 3].map(i => box(.03, 1.6, .5, 0x2f7a4c, 0, .85, 0, [0, i * PI / 4, 0])), tube(.11, .11, .4, GREEN, a * .3, .85, 0, [0, 0, PI / 2]), tube(.11, .11, .55, GREEN, a * .48, 1.12), ball(.11, GREEN, a * .48, 1.4), ball(.11, GREEN, a * .48, .85), tube(.09, .09, .3, GREEN, -a * .26, 1.15, 0, [0, 0, PI / 2]), tube(.09, .09, .4, GREEN, -a * .4, 1.33), ball(.09, GREEN, -a * .4, 1.53), ball(.1, C.pink, .04, 1.92), ball(.06, C.yellow, .04, 2)]; },
  barrel: () => [tube(.33, .33, .84, C.yellow, 0, .42), ring(.335, .035, INK, 0, .2, 0, [PI / 2, 0, 0]), ring(.335, .035, INK, 0, .64, 0, [PI / 2, 0, 0]), tube(.29, .29, .03, 0x4f9c2c, 0, .845), ball(.16, GLOW, .06, .86, .02, 1.3, .5, 1.1), ball(.07, GLOW, .3, .62, .16, 1, 2.4, 1), ball(.06, GLOW, -.05, .55, .32, 1, 3, 1), ...[0, 1].map(i => box(.2, .2, .02, INK, i ? 0 : 0, .42, .33, [0, 0, PI / 4]))],
  // Shop-window people, dressed for a nice day out in a blast zone
  dummy: p => { const c = p.color!, lady = c === 0xff7fa0; return [tube(.03, .03, .5, C.chrome, 0, .25), tube(.22, .24, .04, C.chrome, 0, .02), ...(lady ? [tube(.13, .36, .55, c, 0, .72), tube(.15, .13, .4, c, 0, 1.17)] : [tube(.09, .08, .62, 0x4a3f73, .1, .5), tube(.09, .08, .62, 0x4a3f73, -.1, .5), tube(.2, .16, .56, c, 0, 1.06), box(.06, .34, .03, C.red, 0, 1.14, .19)]), tube(.05, .06, .12, SKINS, 0, 1.42), ball(.15, SKINS, 0, 1.6, 0, .9, 1.1, 1), ...(lady ? [ball(.18, 0xd0482f, 0, 1.68, -.05, 1.05, .9, 1), ball(.07, 0xd0482f, .15, 1.55, -.04), ball(.07, 0xd0482f, -.15, 1.55, -.04)] : [tube(.14, .15, .13, 0x6b3a20, 0, 1.76), tube(.24, .24, .025, 0x6b3a20, 0, 1.71)]), tube(.045, .04, .46, SKINS, .27, 1.3, .06, [0, 0, -.9 - (lady ? .9 : 0)]), tube(.045, .04, .42, SKINS, -.2, 1.06, .06, [0, 0, .25]), box(.1, .02, .02, C.red, 0, 1.54, .14)]; },
  skull: () => [ball(.2, CREAM, 0, .2, 0, .9, .8, 1.2), soft(.2, .16, .34, CREAM, 0, .12, .28), ball(.06, INK, .1, .24, .14), ball(.06, INK, -.1, .24, .14), ...[-1, 1].flatMap(s => [tube(.05, .06, .3, CREAM, s * .28, .3, -.04, [0, 0, -s * 1.2]), tube(.015, .05, .3, CREAM, s * .45, .47, -.04, [0, 0, -s * .3])]), ...[0, 1, 2].map(i => ball(.12, PINE, -.6 - i * .2, .03, -.3 - i * .1, 1, .4, .3))],
  post: () => [tube(.05, .06, 1.7, PINE, 0, .85), box(1.05, .3, .06, CREAM, .32, 1.45, .06, [0, 0, .06]), box(.8, .05, .02, C.red, .3, 1.5, .1, [0, 0, .06]), box(.6, .05, .02, INK, .28, 1.4, .1, [0, 0, .06]), box(.8, .26, .06, C.yellow, -.22, 1.08, .06, [0, 0, -.08]), box(.5, .05, .02, INK, -.22, 1.08, .1, [0, 0, -.08])],
  // A bomb that did not go off. Children have drawn a face on it.
  bomb: () => [ball(.62, 0x6f8f5a, 0, 1.05, 0, 1, 1.5, 1), tube(.35, .5, .3, 0x6f8f5a, 0, 1.9), ...[0, 1, 2, 3].map(i => box(.9, .6, .06, 0x55703f, 0, 2.15, 0, [0, i * PI / 4, 0])), ring(.62, .05, C.yellow, 0, 1.25, 0, [PI / 2, 0, 0]), ball(.1, CREAM, .2, 1.05, .56), ball(.1, CREAM, -.2, 1.05, .56), ball(.05, INK, .21, 1.05, .65), ball(.05, INK, -.19, 1.05, .65), ring(.2, .03, C.red, 0, .84, .52, [0, 0, PI], PI), ball(.75, 0xe0a55a, 0, .02, 0, 1.3, .3, 1.3)],
  egg: () => [ball(.3, 0xfff1dd, 0, .34, 0, .85, 1.2, .85), ball(.09, C.pink, .1, .5, .2), ball(.07, C.pink, -.1, .3, .23), ball(.06, C.pink, .2, .25, .14), ball(.05, C.pink, -.05, .62, .14), ball(.34, 0xd0623c, 0, .04, 0, 1, .28, 1)],
  picnic: () => { const s: Shape[] = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) s.push(box(.3, .02, .3, (i + j) % 2 ? C.red : CREAM, -.6 + i * .3, .015, -.45 + j * .3)); s.push(soft(.5, .3, .34, PINE, .3, .17, -.1), ring(.2, .025, PINE, .3, .32, -.1), tube(.12, .12, .02, CREAM, -.3, .04, .1), soft(.16, .08, .14, 0xf0c46a, -.3, .09, .1), ...[0, 1, 2, 3].map(i => ball(.045, 0x8a1f35, -.55 + i * .13, .06, .4 - i * .03))); return s; },
  jeep: () => [soft(1.15, .42, 2.1, 0x7f9a4a, 0, .5), box(1.05, .1, .7, 0x6b843c, 0, .74, .62), soft(.4, .34, .34, 0x4a3f73, .26, .82, -.3), soft(.4, .34, .34, 0x4a3f73, -.26, .82, -.3), box(1, .38, .04, 0x9fd8ff, 0, .95, .24, [-.2, 0, 0]), ring(.13, .02, INK, .26, .9, .06, [-.6, 0, 0]), ...[-1, 1].flatMap(s => [ball(.1, 0xfff3b0, s * .38, .6, 1.04), tube(.27, .27, .2, INK, s * .6, .27, .66, [0, 0, PI / 2]), tube(.27, .27, .2, INK, s * .6, .27, -.66, [0, 0, PI / 2]), tube(.12, .12, .22, CREAM, s * .61, .27, .66, [0, 0, PI / 2]), tube(.12, .12, .22, CREAM, s * .61, .27, -.66, [0, 0, PI / 2])]), box(.3, .02, .3, CREAM, 0, .8, .62, [0, PI / 4, 0]), tube(.26, .26, .16, INK, 0, .62, -1.12, [PI / 2, 0, 0])],
  // Open all night. Nobody has complained yet.
  diner: () => [box(2.7, .72, .3, C.cyan, 0, .36, -.3), box(2.7, .1, .34, C.chrome, 0, .1, -.3), box(2.8, .07, .42, CREAM, 0, .76, -.28), box(2.7, .06, .32, C.red, 0, .5, -.29), ...[-.9, -.3, .3].map((x, i) => tube(.08, .06, .16, [C.red, C.yellow, CREAM][i], x, .87, -.3)), soft(.34, .3, .24, C.chrome, .95, .94, -.3), tube(.05, .05, 2, C.chrome, -1.25, 1, -.4), tube(.05, .05, 2, C.chrome, 1.25, 1, -.4), box(2.8, .5, .1, C.red, 0, 2.2, -.4), box(2.6, .32, .04, CREAM, 0, 2.2, -.33), ...[0, 1, 2, 3, 4, 5, 6].map(i => box(.4, .05, .5, i % 2 ? CREAM : C.pink, -1.2 + i * .4, 1.92, -.14, [.4, 0, 0]))],
};
/** Weatherboard, a window and a door on the two sides we can see. */
function shack(p: Prop, add: (...s: Shape[]) => void) {
  const { x, z } = p, w = p.w!, d = p.d!, h = p.h!, front = z + d / 2, side = x + w / 2; for (let i = 0; i < 5; i++) add(box(w, .03, .03, 0x4f9a94, x, .2 + i * .36, front + .015), box(.03, .03, d, 0x4f9a94, side + .015, .2 + i * .36, z));
  add(box(.7, 1.36, .06, CREAM, x - .7, .7, front + .03), box(.56, 1.26, .08, C.red, x - .7, .66, front + .04), ball(.05, C.yellow, x - .5, .66, front + .1), box(.86, .72, .06, CREAM, x + .6, 1.05, front + .03), box(.7, .56, .08, 0xffe27a, x + .6, 1.05, front + .04), box(.05, .56, .1, CREAM, x + .6, 1.05, front + .05), box(.06, .66, .8, CREAM, side + .03, 1.05, z), box(.08, .5, .64, 0x2f3a78, side + .04, 1.05, z), box(w + .3, .12, .3, 0x8f8a9c, x, h - .04, front + .12), box(.3, .12, d + .3, 0x8f8a9c, side + .12, h - .04, z), tube(.03, .03, 1.1, C.chrome, x + .9, h + .55, z - .4), box(.7, .03, .03, C.chrome, x + .9, h + 1, z - .4), box(.5, .03, .03, C.chrome, x + .9, h + .8, z - .4));
}

export const nevada: SetDesign = {
  sky: [0x23b9c4, 0x159aa8], lever: plunger,
  build(view: View, level: Level) {
    const { props, plugs } = level.def, floor: Shape[] = [], lines: Shape[] = [], door = level.door, NONE = -Infinity, SEEN = -3.3;
    const kind = (c: number, r: number) => level.kinds[r]?.[c] ?? 'nothing', behind = (c: number, r: number) => !!door && r < door.r && (c === door.c || c === door.c + 1);
    /** The solid ground, once every bit of sand has fallen and every rock has been blown up. */
    const h = (c: number, r: number): number => { const y = level.heights[r]?.[c]; if (y === undefined || y === NONE) return NONE; if (behind(c, r)) return y; const p = plugs.find(q => c >= q.c && c < q.c + q.w && r >= q.r && r < q.r + q.d); return p ? p.to : level.under[r][c] ?? y; };
    const wall = (dc: boolean, x: number, z: number, high: number, low: number, seed: number) => { for (const [i, [bottom, color]] of STRATA.entries()) { const a = Math.min(high, i ? STRATA[i - 1][0] : 99), b = Math.max(low, bottom); if (a - b < .02) continue; const out = .012 + ((i * 5 + seed) % 3) * .017; floor.push(dc ? box(out, a - b, 1, color, x + .5 + out / 2, (a + b) / 2, z) : box(1, a - b, out, color, x, (a + b) / 2, z + .5 + out / 2)); } };
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) {
      const k = kind(c, r), y = h(c, r), x = c + .5, z = r + .5, seed = (c * 7 + r * 13) % 11; if (y === NONE || behind(c, r)) continue;
      const top = new THREE.Color(TOP[k]); if ((c + r) % 2) top.multiplyScalar(.955); floor.push(box(1, .3, 1, top.getHex(), x, y - .15, z));
      const own = k === 'shack' ? props.find(p => p.kind === 'shack' && Math.abs(x - p.x) < p.w! / 2 && Math.abs(z - p.z) < p.d! / 2) : undefined; if (k === 'shack' && !own) throw new Error(`Scene "${level.def.name}": the shack roof at row ${r}, column ${c} has no shack under it`);
      if (k === 'arch') { const t = level.heights[r][c]; floor.push(box(1, .3, 1, top.getHex(), x, t - .15, z), box(1, t - .55, 1, 0xd0623c, x, (t - .3 + .25) / 2, z), box(1.02, .3, 1.02, 0xe9a05a, x, 1.6, z)); }
      // Walls, only where there is something to see
      for (const [dc, n] of [[true, h(c + 1, r)], [false, h(c, r + 1)]] as const) if (n < y) { if (own && n > NONE) floor.push(dc ? box(.02, y - n, 1, own.color!, x + .51, (y + n) / 2, z) : box(1, y - n, .02, own.color!, x, (y + n) / 2, z + .51)); else if (k === 'porch' && n > NONE) floor.push(dc ? box(.04, y - n, 1, PINE, x + .52, (y + n) / 2, z) : box(1, y - n, .04, PINE, x, (y + n) / 2, z + .52)); else wall(dc, x, z, y - .06, n === NONE ? SEEN - (seed % 5) * .35 : n, seed); }
      // Surface detail
      if (k === 'sand' && seed % 4 === 0) floor.push(box(.6, .012, .05, 0xe0a94c, x - .1, .006, z + .1, [0, seed * .1, 0]), box(.4, .012, .05, 0xe0a94c, x + .16, .006, z + .26, [0, seed * .1, 0]));
      if (k === 'sand' && seed === 7) floor.push(ball(.09, 0xd97a45, x + .2, .04, z - .2, 1.3, .7, 1), ball(.06, 0xc8553a, x + .34, .03, z - .1));
      if (k === 'road' && kind(c, r - 1) === 'road' && c % 2 === 0) floor.push(box(.9, .012, .12, C.yellow, x, .008, z - .5));
      if (k === 'road' && seed === 3) floor.push(box(.5, .012, .04, INK, x, .007, z + .2, [0, .6, 0]), box(.3, .012, .04, INK, x + .22, .007, z + .06, [0, -.5, 0]));
      if ((k === 'tunnel' || k === 'crust' || k === 'arch') && y === -2) { if (seed === 2) floor.push(ball(.22, GLOW, x + .1, -2, z, 1.4, .1, 1)); if (seed === 8) floor.push(tube(0, .1, .42, 0x8ff0e6, x - .28, -1.8, z - .26, [0, 0, .25], 5), tube(0, .07, .28, 0x59c8d8, x - .12, -1.86, z - .34, [0, 0, -.3], 5)); }
      if (k === 'boulder') floor.push(ball(.36, 0xd0623c, x + .32, .55, z + .4, 1, 1.2, .6), ball(.3, 0xe58a4c, x - .2, .3, z + .46, 1.2, 1, .5), ball(.32, 0xd0623c, x + .46, .3, z - .1, .5, 1, 1.2));
      if (k === 'shack') for (const i of [-.33, 0, .33]) floor.push(box(.07, .05, .98, 0x9a92a8, x + i, y + .01, z));
      if (k === 'porch') for (const i of [-.25, .25]) floor.push(box(1, .012, .035, 0xb98a55, x, y + .004, z + i));
      if (k === 'mesa' && seed % 5 === 0) floor.push(box(.7, .012, .06, 0xd0823c, x, y + .006, z, [0, .3, 0]));
      const high = k === 'arch' ? level.heights[r][c] : y; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const near = kind(c + dc, r + dr) === 'arch' && k !== 'crust' && k !== 'tunnel' ? level.heights[r + dr][c + dc] : h(c + dc, r + dr); if (near >= high) continue; const trim = k === 'sand' ? 0xffe2a0 : k === 'road' ? 0xa595b8 : k === 'shack' ? 0xd9d2e0 : k === 'porch' ? CREAM : k === 'tunnel' || k === 'crust' ? 0xc08ab0 : 0xffc880;
        lines.push(box(dc ? .06 : 1.06, .16, dr ? .06 : 1.06, INK, x + dc * .5, high - .12, z + dr * .5), box(dc ? .1 : 1, .05, dr ? .1 : 1, trim, x + dc * .46, high + .012, z + dr * .46));
      }
    }
    for (const p of props) if (p.kind === 'shack') shack(p, (...s) => floor.push(...s));
    view.room.add(build(floor, view.set, 0), build(lines, view.set, 0));
    const solid = toon(); for (const p of props) { if (p.kind === 'shack') continue; const make = PROPS[p.kind]; if (!make) throw new Error(`Scene "${level.def.name}": nobody has built a "${p.kind}"`); const m = build(make(p), solid, .02); m.position.set(p.x, p.y, p.z); m.rotation.y = p.kind === 'cactus' ? p.x * 1.7 : p.turn ?? 0; view.room.add(m); if (p.kind === 'barrel') { const glow = new THREE.Mesh(new THREE.CircleGeometry(.8, 24).rotateX(-PI / 2), flat(GLOW, .3)); glow.position.set(p.x, p.y + .025, p.z); view.room.add(glow); } }
    // This morning's test, still admiring itself, and some mesas that came along for the ride
    const paint = toon(), cloud: Shape[] = [tube(1.5, 2.1, 7, 0xffb46a, 0, 0), tube(2.6, 1.6, 1.6, 0xff8f4a, 0, 3.4), ...Array.from({ length: 9 }, (_, i) => ball(1.9, i % 2 ? 0xffd08a : 0xffc070, Math.cos(i * .698) * 3.1, 5 + (i % 3) * .2, Math.sin(i * .698) * 3.1)), ball(3.7, 0xffe2a8, 0, 6.6, 0, 1.05, .8, 1.05), ball(2.2, 0xfff1cf, .4, 8.3, .4), ring(2.3, .42, 0xffd08a, 0, 1.2, 0, [PI / 2, 0, 0]), ...Array.from({ length: 8 }, (_, i) => ball(1.3, i % 2 ? 0xe0884a : 0xffb46a, Math.cos(i * .785) * 2.4, -3.4, Math.sin(i * .785) * 2.4)),
      ball(.62, INK, 2.2, 6.7, 2.9, 1, 1.25, .5), ball(.62, INK, 2.9, 6.7, 2.2, .5, 1.25, 1)]; const m = build(cloud, paint, .09); m.position.set(level.cols + 9, -19, level.rows + 3); view.room.add(m);
    for (const [x, y, z, r, v] of [[level.cols + 4, -6, level.rows - 7, 1.4, .2], [level.cols - 7, -9, level.rows + 5, 2, -.16], [-3, -8, level.rows + 1, 1.6, .2]]) { const s: Shape[] = [tube(r, r * .9, r * .5, 0xe58a4c, 0, r * .4), tube(r * .9, r * .8, r * .4, 0xc8553a, 0, 0), tube(r * .8, r * .2, r * .9, 0x9a4a5c, 0, -r * .6), ...PROPS.cactus({ kind: 'cactus', x: 0, y: 0, z: 0, turn: 1 }).map(q => q.translate(0, r * .62, 0))], g = build(s, paint, .05), o = new THREE.Group(); o.add(g); o.position.set(x, y, z); view.room.add(o); view.spin.push({ o: g, v: v * .4 }); }
  },
};
