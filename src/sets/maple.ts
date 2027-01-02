// Maple Street at midnight, torn out of California in one piece. The night sky is painted on plywood.
import * as THREE from 'three';
import type { Level, Prop } from '../level';
import type { SetDesign } from '../reel';
import type { View } from '../view';
import { ball, box, build, C, glow, ring, soft, toon, tube, type Shape } from '../ink';
import { aerial } from '../models';
const PI = Math.PI, CREAM = C.cream, GRASS = 0x55b04a, WOOD = 0xc98a4f, SOIL = 0x7a4226, SKY = 0x27358f, TILE = 0xd0482f, NIGHT = 0x1a1030, LIT = 0xffe27a;
const TOP: Record<string, number> = { road: 0x646a9c, pavement: 0xd9cdea, lawn: GRASS, path: 0xf3dcb0, deck: WOOD, hedge: 0x2f8a4c, car: 0x646a9c, garage: 0xb9c2ea, roof: TILE, house: SKY };

/** Anything painted with lamplight is lit. */
const wired = (s: Shape[]) => { const on = new THREE.Color(LIT); return s.map(q => { const c = q.getAttribute('color'); return Math.abs(c.getX(0) - on.r) + Math.abs(c.getY(0) - on.g) + Math.abs(c.getZ(0) - on.b) < .01 ? glow(q) : q; }); };
/** Everything that stands about on a street looking innocent. */
export const PROPS: Record<string, (p: Prop) => Shape[]> = {
  lamp: () => [tube(.05, .08, 2.9, 0x37406e, 0, 1.45), tube(.16, .2, .16, 0x37406e, 0, .08), box(.5, .06, .06, 0x37406e, .2, 2.88, 0), tube(.09, .26, .2, 0x37406e, .44, 2.82), glow(ball(.17, 0xfff3b0, .44, 2.68))],
  tree: () => [tube(.09, .16, 1.1, 0x7a4226, 0, .55), ball(.62, 0x2f8a4c, 0, 1.6), ball(.45, 0x3fa65a, .32, 1.95, .12), ball(.42, 0x3fa65a, -.34, 1.85, -.1), ball(.36, 0x55c06a, .02, 2.25, .1)],
  flamingo: () => [tube(.012, .012, .5, NIGHT, -.05, .25), tube(.012, .012, .5, NIGHT, .06, .25), ball(.17, C.pink, 0, .6, 0, 1.4, .9, .8), tube(.035, .045, .34, C.pink, .2, .82, 0, [0, 0, -.25]), ball(.065, C.pink, .27, 1, 0), tube(0, .035, .13, NIGHT, .34, .96, 0, [0, 0, -2], 6)],
  chimney: () => [box(.5, 1.1, .5, 0xb8503a, 0, .55), box(.62, .12, .62, CREAM, 0, 1.1), tube(.11, .13, .24, 0x8f3f2a, -.1, 1.26), tube(.11, .13, .24, 0x8f3f2a, .13, 1.26)],
  postbox: () => [tube(.05, .05, .8, CREAM, 0, .4), soft(.28, .26, .5, C.red, 0, .9), box(.03, .2, .04, C.yellow, .17, 1.05, 0)],
  hydrant: () => [tube(.13, .15, .42, C.red, 0, .24), ball(.14, C.red, 0, .46), tube(.05, .05, .4, C.yellow, 0, .32, 0, [0, 0, PI / 2]), tube(.2, .2, .06, C.red, 0, .03)],
  barbecue: () => [...[0, 1, 2].map(i => tube(.025, .025, .6, NIGHT, Math.sin(i * 2.1) * .2, .3, Math.cos(i * 2.1) * .2)), ball(.34, C.red, 0, .68, 0, 1, .6, 1), tube(.34, .34, .04, NIGHT, 0, .74), tube(.05, .05, .24, 0xffb08a, -.08, .8, 0, [PI / 2, 0, .3]), tube(.05, .05, .24, 0xffb08a, .1, .8, .04, [PI / 2, 0, -.2])],
  board: () => [box(.5, .07, 1.7, C.cyan, 0, .16, .5), box(.6, .16, .2, C.chrome, 0, .06, -.1)],
  lilo: () => [soft(.7, .16, 1.5, C.pink), ...[-1, 0, 1].map(i => box(.72, .02, .16, CREAM, 0, .085, i * .4)), soft(.62, .2, .3, C.yellow, 0, .06, -.6)],
  duck: () => [ring(.34, .15, C.yellow, 0, 0, 0, [PI / 2, 0, 0]), ball(.19, C.yellow, 0, .36, .3), tube(0, .09, .16, C.orange, 0, .33, .52, [PI / 2, 0, 0], 8), ball(.03, NIGHT, .08, .42, .45), ball(.03, NIGHT, -.08, .42, .45)],
  // A station wagon with a roof you can stand on
  car: () => [soft(1.72, .46, 2, C.cyan, 0, .46), soft(1.5, .46, 1.38, CREAM, 0, .77, -.22), box(1.54, .24, .98, 0x2f3a78, 0, .76, -.24), box(1.2, .26, .06, 0x9fd8ff, 0, .76, .46), soft(1.44, .06, 1.34, C.cyan, 0, .98, -.22), box(1.76, .14, .9, WOOD, 0, .48, -.4), ...[-1, 1].flatMap(s => [ball(.13, LIT, s * .6, .52, .98), box(.12, .34, .3, C.cyan, s * .76, .72, -.92), ball(.07, C.red, s * .76, .7, -1.06)]), box(1.7, .12, .12, C.chrome, 0, .27, 1), box(1.7, .12, .12, C.chrome, 0, .27, -1), ...[-1, 1].flatMap(s => [-.62, .62].map(z => tube(.23, .23, .2, NIGHT, s * .78, .23, z, [0, 0, PI / 2]))), ...[-1, 1].flatMap(s => [-.62, .62].map(z => tube(.12, .12, .22, CREAM, s * .78, .23, z, [0, 0, PI / 2])))],
};

/** Windows, doors, shutters and porch lights on the two sides of a house we can see. */
function facade(p: Prop, open: (x: number, z: number) => boolean, add: (...s: Shape[]) => void, lamps: [number, number, number][]) {
  const { x, z } = p, w = p.w!, d = p.d!, front = z + d / 2, side = x + w / 2, TRIM = CREAM;
  /** along: position on the wall. Front faces the bottom left of the picture, side faces the bottom right. */
  const on = (f: boolean, along: number, y: number, bw: number, bh: number, out: number, c: number, thick = .06) => f ? box(bw, bh, thick, c, along, y, front + out) : box(thick, bh, bw, c, side + out, y, along);
  const pane = (f: boolean, a: number, y: number, lit: boolean, shutter: number) => add(on(f, a, y, .82, .92, .02, TRIM), on(f, a, y, .66, .76, .05, lit ? LIT : 0x2f3a78), on(f, a, y, .05, .76, .08, TRIM), on(f, a, y, .66, .05, .08, TRIM), on(f, a - .55, y, .22, .92, .04, shutter), on(f, a + .55, y, .22, .92, .04, shutter), on(f, a, y - .52, .96, .09, .08, TRIM, .16));
  const shutter = p.color === 0xffa3b5 ? 0x2b7c8c : 0xd0482f;
  if (p.kind === 'garage') { if (open(x, front + .5)) { add(on(true, x, .82, Math.min(w - .5, 3), 1.6, .02, TRIM), ...[0, 1, 2, 3].map(i => on(true, x, .24 + i * .39, Math.min(w - .7, 2.8), .32, .05, i === 3 ? LIT : 0xf7d9a6))); } return; }
  const across = Math.floor((w - .6) / 1.75), deep = Math.floor((d - .4) / 1.7), step = w / across, dstep = d / Math.max(1, deep), entry = Math.floor(across / 2);
  for (let i = 0; i < across; i++) { const a = x - w / 2 + step * (i + .5); if (!open(a, front + .5)) continue; pane(true, a, 2.95, (i * 7 + across) % 3 !== 0, shutter);
    if (i === entry) lamps.push([a, 1.9, front + .9]); if (i === entry) add(on(true, a, .95, .94, 1.9, .02, TRIM), on(true, a, .92, .74, 1.74, .06, shutter), on(true, a, 1.45, .3, .3, .1, LIT), on(true, a, 1.98, 1.3, .1, .3, TRIM, .6), on(true, a, .06, 1.2, .12, .25, 0xd9cdea, .5), ball(.05, C.yellow, a + .26, .9, front + .12)); else pane(true, a, 1.1, (i + across) % 2 === 0, shutter); }
  for (let i = 0; i < deep; i++) { const a = z - d / 2 + dstep * (i + .5); if (!open(side + .5, a)) continue; pane(false, a, 2.95, i % 2 === 0, shutter); pane(false, a, 1.1, i % 2 === 1, shutter); }
}

export const maple: SetDesign = {
  sky: [0x2c2577, 0x221c60], mood: { night: 1, rain: 420 }, lever: aerial,
  build(view: View, level: Level) {
    const { props } = level.def, floor: Shape[] = [], lines: Shape[] = [], door = level.door, homes = props.filter(p => p.kind === 'house' || p.kind === 'garage');
    const h = (c: number, r: number) => level.heights[r]?.[c] ?? -Infinity, kind = (c: number, r: number) => level.kinds[r]?.[c] ?? 'nothing', home = (x: number, z: number) => homes.find(p => Math.abs(x - p.x) < p.w! / 2 && Math.abs(z - p.z) < p.d! / 2);
    const water: Shape[] = [], pool = new THREE.Box2();
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) {
      const k = kind(c, r), y = h(c, r), x = c + .5, z = r + .5, seed = (c * 7 + r * 13) % 11; if (door && r < door.r && (c === door.c || c === door.c + 1)) continue;
      if (k === 'pool') { pool.expandByPoint(new THREE.Vector2(x, z)); water.push(box(1, .1, 1, (c + r) % 2 ? 0x3fc4e8 : 0x37b6df, x, -.4, z)); if (seed < 3) water.push(box(.5, .02, .07, CREAM, x, -.335, z)); floor.push(box(1, .8, 1, SOIL, x, -1.2, z)); continue; }
      if (y === -Infinity) continue;
      const own = k === 'roof' || k === 'garage' ? home(x, z) : undefined, top = new THREE.Color(k === 'garage' && own ? TOP.garage : TOP[k]); if ((c + r) % 2) top.multiplyScalar(k === 'lawn' || k === 'hedge' ? .93 : .96);
      if ((k === 'roof' || k === 'garage') && !own) throw new Error(`Scene "${level.def.name}": the ${k} at row ${r}, column ${c} has no house under it`);
      const ground = k === 'car' ? 0 : y, below = -1.25 - (seed % 5) * .32; floor.push(box(1, .3, 1, top.getHex(), x, ground - .15, z));
      if (ground > .3) floor.push(box(1, ground - .3, 1, own ? own.color! : k === 'house' ? SKY : k === 'hedge' ? 0x2a7a44 : 0xa66a3a, x, (ground - .3) / 2, z));
      floor.push(box(1, -below - (ground > .3 ? 0 : .3), 1, SOIL, x, (below - (ground > .3 ? 0 : .3)) / 2, z)); if (seed === 4) floor.push(tube(.04, .02, .6, 0xc99a6a, x + .5, below - .1, z + .3, [0, 0, .4], 6));
      // Surface detail
      if (k === 'lawn' && seed % 3 === 0) for (const [a, b] of [[-.2, .1], [-.13, .16], [-.06, .1]]) floor.push(box(.03, .13, .03, 0x7ed05a, x + a, .06, z + b, [0, 0, a]));
      if (k === 'lawn' && seed === 5) floor.push(ball(.05, C.yellow, x + .2, .06, z - .2), ball(.05, C.pink, x + .3, .06, z - .1));
      if (k === 'road' && r % 1 === 0 && kind(c, r - 1) === 'road' && kind(c, r - 2) !== 'road' && c % 2 === 0) floor.push(box(.9, .012, .12, C.yellow, x, .008, z - .5));
      if (k === 'deck') for (const i of [-.25, .25]) floor.push(box(1, .012, .035, 0x7a4226, x, 1.004, z + i));
      if (k === 'roof') for (let i = 0; i < 3; i++) floor.push(box(.96, .03, .05, 0xa83822, x + (i % 2 ? .02 : -.02), 4.01, z - .33 + i * .33));
      if (k === 'hedge') for (let i = 0; i < 4; i++) floor.push(ball(.2 + (seed + i) % 3 * .03, i % 2 ? 0x3fa65a : 0x2f8a4c, x - .28 + i % 2 * .56, .9, z - .28 + Math.floor(i / 2) * .56, 1.3, .55, 1.3), ball(.24, 0x3fa65a, x + .4, .35 + i * .17, z - .35 + i * .23, .55, .9, 1), ball(.24, 0x2f8a4c, x - .35 + i * .23, .35 + i % 2 * .3, z + .4, 1, .9, .55));
      if (k === 'house') { for (let i = 0; i < 2; i++) { const a = (seed * (i + 3)) % 7 / 7 - .4, b = 1 + (seed * 5 + i * 3) % 8 * .47; if (h(c, r + 1) < b) floor.push(box(.1, .1, .02, LIT, x + a, b, z + .51, [0, 0, .78])); if (h(c + 1, r) < b) floor.push(box(.02, .1, .1, LIT, x + .51, b, z + a, [.78, 0, 0])); } }
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = kind(c + dc, r + dr) === 'car' ? 0 : h(c + dc, r + dr); if (n >= ground) continue; const ex = x + dc * .5, ez = z + dr * .5, trim = k === 'roof' || k === 'garage' ? CREAM : k === 'house' ? C.yellow : k === 'deck' ? 0xe8b06a : k === 'road' ? 0x8b90c0 : k === 'hedge' ? 0 : 0x7ed05a;
        lines.push(box(dc ? .06 : 1.06, .2, dr ? .06 : 1.06, C.ink, ex, ground - .13, ez)); if (trim) lines.push(box(dc ? .12 : 1, .05, dr ? .12 : 1, kind(c + dc, r + dr) === 'pool' ? CREAM : trim, x + dc * .45, ground + .012, z + dr * .45)); if (dc + dr > 0 && (k === 'roof' || k === 'garage')) floor.push(box(dc ? .3 : 1.02, .16, dr ? .3 : 1.02, CREAM, x + dc * .56, ground - .1, z + dr * .56));
      }
    }
    const porches: [number, number, number][] = []; for (const p of homes) facade(p, (x, z) => h(Math.floor(x), Math.floor(z)) < .5, (...s) => floor.push(...s), porches); for (const [x, y, z] of porches) view.lights.fix(x, y, z, 3.2, 0xffcf80, 1.15);
    view.room.add(build(wired(floor), view.set, 0), build(lines, view.set, 0)); if (water.length) { view.room.add(build(water.map(glow), toon(), 0)); const mid = pool.getCenter(new THREE.Vector2()), size = pool.getSize(new THREE.Vector2()); for (const s of [-.3, .3]) view.lights.fix(mid.x + size.x * s, .2, mid.y, 4.8, 0x8fe9ff, 1.1); }
    for (const p of props) { if (p.kind === 'house' || p.kind === 'garage') continue; const make = PROPS[p.kind]; if (!make) throw new Error(`Scene "${level.def.name}": nobody has built a "${p.kind}"`); const m = build(wired(make(p)), view.set, .02); m.position.set(p.x, p.y, p.z); m.rotation.y = p.turn ?? 0; view.room.add(m);
      if (p.kind === 'lamp') { const turn = p.turn ?? 0; view.lights.fix(p.x + Math.cos(turn) * .44, 2.68, p.z - Math.sin(turn) * .44, 4.9, 0xffdc8c, 1.35); const beam = new THREE.Mesh(new THREE.CylinderGeometry(.2, .95, 2.6, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0x6b5a28, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); beam.position.set(p.x + Math.cos(turn) * .44, 1.34, p.z - Math.sin(turn) * .44); view.room.add(beam); } }
    // Bits of California drifting in the space below, with the Moon looking on
    const paint = toon(); for (const [x, y, z, r, v] of [[level.cols + 4, -5, level.rows - 7, 1.5, .25], [level.cols - 6, -9, level.rows + 5, 2.2, -.2], [-3, -7, level.rows + 1, 1.7, .22], [level.cols + 6, -4, 1, 1.2, -.3]]) {
      const lump: Shape[] = [ball(r, SOIL, 0, 0, 0, 1, .7, 1), ball(r * .7, SOIL, r * .5, -r * .4, r * .2), tube(r * .92, r, r * .3, GRASS, 0, r * .5), ...PROPS.tree({ kind: 'tree', x: 0, y: 0, z: 0 }).map(s => s.translate(0, r * .62, 0))], g = build(lump, paint, .05), o = new THREE.Group(); o.add(g); o.position.set(x, y, z); view.room.add(o); view.spin.push({ o: g, v: v * .4 });
    }
    const moon = build([ball(4.4, 0xfff1cf), ...[[1.6, 2.4, 3.1, .8], [-1.2, .4, 4, 1.1], [2.6, -.6, 3.2, .7], [.4, -2.4, 3.4, .9]].map(([a, b, c, r]) => ball(r, 0xd9c49a, a, b, c, 1, 1, .5))].map(glow), paint, .08); moon.position.set(level.cols + 9, -17, level.rows + 4); moon.rotation.y = PI / 4; view.room.add(moon);
  },
};
