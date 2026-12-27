// The robot factory: tin, rust, rivets and conveyor belts.
import * as THREE from 'three';
import type { Level } from '../level';
import type { SetDesign } from '../reel';
import { box, build, C, ring, soft, toon, tube, type Shape } from '../ink';
import { gear, lever } from '../models';
import type { View } from '../view';
const TOPS = [0xe3ad74, 0xecc08a, 0xf5d5a3, 0xf9e2ba, 0xfdecca], WALL = 0x8f3f2a;

export const factory: SetDesign = { sky: [C.orange, 0xd4531a], lever, build(view: View, level: Level) {
  const def = level.def, floor: Shape[] = [], lines: Shape[] = [], h = (c: number, r: number) => { const y = level.heights[r]?.[c] ?? -Infinity; return def.boss && y === 3 ? 0 : y; };   // the Foreman stands on his own block
  const hide = (c: number, r: number) => def.lifts.some(l => l.c === c && l.r === r);
  for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) {
    const y = h(c, r), dr0 = level.door; if (y === -Infinity || hide(c, r) || dr0 && r < dr0.r && (c === dr0.c || c === dr0.c + 1)) continue;
    const back = c === 0 || r === 0, wall = y % 2 === 1 && y > 1, seed = (c * 7 + r * 13) % 11, x = c + .5, z = r + .5;
    const top = new THREE.Color(wall ? WALL : TOPS[Math.min(4, y)]); if ((c + r) % 2) top.multiplyScalar(wall ? .94 : .955);
    floor.push(box(1, .3, 1, top.getHex(), x, y - .15, z));
    const low = Math.min(y - .3, -1.1), side = wall ? 0xc65a34 : C.teal; floor.push(box(1, y - .3 - low, 1, side, x, (y - .3 + low) / 2, z));
    // Faces we can see get panels, planks and rivets, because every wall here is scenery
    const openF = h(c, r + 1) < y, openR = h(c + 1, r) < y, drop = (n: number) => y - Math.max(n, -1.1);
    if (openF) { const d = drop(h(c, r + 1)); if (d > .9) { floor.push(box(.8, d - .55, .05, wall ? 0xe07a45 : seed % 3 ? 0x34909f : C.tealDark, x, y - .32 - (d - .5) / 2, z + .505)); if (seed % 4 === 0) floor.push(tube(.05, .05, .08, C.cream, x - .3, y - .45, z + .53, [Math.PI / 2, 0, 0]), tube(.05, .05, .08, C.cream, x + .3, y - .45, z + .53, [Math.PI / 2, 0, 0])); } }
    if (openR) { const d = drop(h(c + 1, r)); if (d > .9) floor.push(box(.05, d - .55, .8, wall ? 0xe07a45 : seed % 3 ? 0x34909f : C.tealDark, x + .505, y - .32 - (d - .5) / 2, z)); }
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = h(c + dc, r + dr); if (n >= y || hide(c + dc, r + dr)) continue;
      const w = dc ? .1 : 1, d = dr ? .1 : 1, ex = x + dc * .45, ez = z + dr * .45;
      lines.push(box(w, .05, d, wall ? 0xe07a45 : C.cream, ex, y + .012, ez), box(dc ? .06 : 1.06, .3, dr ? .06 : 1.06, C.ink, x + dc * .5, y - .16, z + dr * .5));
      if (dc + dr > 0) floor.push(box(dc ? .1 : 1, .24, dr ? .1 : 1, wall ? 0xe07a45 : C.cream, x + dc * .5, y - .11, z + dr * .5));
    }
    // Dressing along the back walls
    if (dr0 && r === 0 && Math.abs(c - dr0.c - .5) < 2.6) continue;   // keep the doorway clear of clutter
    if (back && wall && seed === 3) floor.push(soft(.5, .7, .5, C.tealDark, x, y + .35, z), box(.3, .08, .3, C.cream, x, y + .74, z));
    if (back && wall && seed === 6) floor.push(tube(.13, .13, 1.5, C.tealDark, x, y + .75, z), ring(.2, .06, C.cream, x, y + 1.1, z, [Math.PI / 2, 0, 0]), tube(.22, .13, .2, C.tealDark, x, y + 1.55, z));
    if (back && wall && seed === 9) floor.push(tube(.03, .03, 1, C.ink, x, y + .5, z), tube(.1, .3, .3, C.pink, x, y + 1.05, z));
  }
  view.room.add(build(floor, view.set, 0), build(lines, view.set, 0));
  // Great turning gears in the space below
  const paint = toon(); for (const [x, y, z, r, v] of [[level.cols + 3, -5, level.rows - 6, 3.4, .35], [level.cols - 5, -8, level.rows + 5, 2.6, -.5], [-3, -7, level.rows + 1, 3, .3], [level.cols + 6, -4, 1, 2.8, -.4]]) {
    const g = build(gear(r, 0xa63d1c), paint, .06), o = new THREE.Group(); o.add(g); o.position.set(x, y, z); o.rotation.y = Math.PI / 4; view.room.add(o); view.spin.push({ o: g, v });
  }
} };
