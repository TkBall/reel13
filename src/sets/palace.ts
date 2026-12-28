// The Emperor's palace: gold, crimson, and more columns than it needs. It is somewhere above Neptune.
import * as THREE from 'three';
import type { Level } from '../level';
import type { SetDesign } from '../reel';
import type { View } from '../view';
import { textPlane } from '../view';
import { ball, box, build, C, flat, ring, toon, tube, type Shape } from '../ink';
import { lever } from '../models';
import { kernel } from '../chase/shears';
const PI = Math.PI, INK = C.ink, GOLD = 0xe8b440, PALE = 0xffe2a0, WINE = 0xa8203a, DARK = 0x7a1430, VIOLET = 0x4a2391, DEEP = 0x341868, BRONZE = 0xc98a34;
/** Floors belong to whichever film is on, so they are drawn elsewhere. */
export const isFloor = (k: string) => k === 'marble' || k === 'rink' || k === 'pillar' || /^(run|shutter|fountain|block)/.test(k);
/** The Emperor's crest: a film reel, flat on the wall. */
const crest = (r: number, x: number, y: number, z: number, side: boolean): Shape[] => { const T: [number, number, number] = side ? [0, 0, PI / 2] : [PI / 2, 0, 0], at = (a: number, q: number): [number, number, number] => side ? [x, y + Math.sin(a) * q, z + Math.cos(a) * q] : [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; return [tube(r, r, .1, GOLD, x, y, z, T, 22), ...[0, 1, 2, 3, 4].map(i => tube(r * .23, r * .23, .13, INK, ...at(i * PI * .4 + .3, r * .58), T, 10)), tube(r * .18, r * .18, .15, WINE, x, y, z, T, 10)]; };
export const palace: SetDesign = {
  sky: [0x5a2fae, 0x35187c], lever,
  build(view: View, level: Level) {
    const solid: Shape[] = [], trim: Shape[] = [], door = level.door, NONE = -Infinity, kind = (c: number, r: number) => level.kinds[r]?.[c] ?? 'nothing', behind = (c: number, r: number) => !!door && r < door.r && (c === door.c || c === door.c + 1), fence = (c: number, r: number) => kind(c, r) === 'inner', TALL = 3.5;
    const top = (c: number, r: number): number => { const k = kind(c, r); return k === 'nothing' ? NONE : k === 'palace' ? TALL : k === 'balcony' ? 2.4 : 0; };
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) {
      const k = kind(c, r), y = top(c, r), x = c + .5, z = r + .5, odd = (c + r) % 2; if (behind(c, r)) continue;
      if (k === 'palace') solid.push(box(1, .3, 1, DARK, x, y - .15, z), box(1.04, .14, 1.04, GOLD, x, y + .05, z));
      if (k === 'balcony') { solid.push(box(1, .3, 1, odd ? 0xfff1d8 : 0xe8c8b0, x, y - .15, z)); if ((c * 5 + r * 3) % 7 === 0) trim.push(box(.34, .02, .34, GOLD, x, y + .01, z, [0, PI / 4, 0])); }
      if (k === 'inner') { solid.push(box(1, .3, 1, DEEP, x, -.15, z)); const h = kind(c + 1, r) !== 'nothing' && !isFloor(kind(c + 1, r)) || kind(c - 1, r) !== 'nothing' && !isFloor(kind(c - 1, r)) || /^(shutter[v^]|fountain|block)/.test(kind(c + 1, r)) || /^(shutter[v^]|fountain|block)/.test(kind(c - 1, r)), v = fence(c, r + 1) || fence(c, r - 1) || /^(shutter[<>]|block)/.test(kind(c, r + 1)) || /^(shutter[<>]|block)/.test(kind(c, r - 1)) || kind(c, r - 1) === 'palace';
        const run = (along: boolean) => { const B = (w: number, hh: number, t: number, a: number, yy: number, color: number, to = solid) => to.push(along ? box(w, hh, t, color, x + a, yy, z) : box(t, hh, w, color, x, yy, z + a)); B(1, .62, .34, 0, .31, WINE); B(1, .1, .44, 0, .66, GOLD); B(1, .12, .42, 0, .06, GOLD); B(1, .12, .16, 0, 2.86, GOLD); B(1, .06, .1, 0, 2.3, BRONZE); for (let i = 0; i < 4; i++) { const a = -.375 + i * .25; B(.055, 2.2, .055, a, 1.76, BRONZE, trim); } const m = Math.round(along ? c : r) % 2; if (m) trim.push(along ? ring(.2, .045, GOLD, x, 1.72, z) : ring(.2, .045, GOLD, x, 1.72, z, [0, PI / 2, 0])); };
        const across = fence(c + 1, r) || fence(c - 1, r) || kind(c - 1, r) === 'palace' && !v || h && !v; if (across) run(true); if (v) run(false);
        if (across && v || (c + r) % 4 === 0 || !fence(c + 1, r) && across || !fence(c - 1, r) && across || v && (!fence(c, r + 1) || !fence(c, r - 1))) solid.push(box(.42, 3.1, .42, VIOLET, x, 1.55, z), box(.52, .16, .52, GOLD, x, 3.1, z), box(.52, .2, .52, GOLD, x, .1, z), ball(.19, PALE, x, 3.32, z)); }
      if (k === 'palace' || k === 'balcony' || isFloor(k) || k === 'inner') for (const [dc, n] of [[true, top(c + 1, r)], [false, top(c, r + 1)]] as const) if (n < y || n === NONE) {
        const s = dc ? r : c, face = (w: number, t: number, a: number, yy: number, color: number, out: number, to = solid) => to.push(dc ? box(out, t, w, color, x + .5 + out / 2, yy, z + a) : box(w, t, out, color, x + a, yy, z + .5 + out / 2));
        if (k === 'palace') { face(1, TALL, 0, TALL / 2, s % 2 ? WINE : 0xb82a42, .012); face(1, .3, 0, .15, DEEP, .08); face(1, .08, 0, .34, GOLD, .1); face(1, .1, 0, 2.95, GOLD, .08); face(1, .3, 0, 3.2, VIOLET, .05); for (let i = 0; i < 3; i++) face(.05, 2.3, -.33 + i * .33, 1.7, i === 1 ? GOLD : DARK, .03); if (s % 5 === 2 && !(!dc && door && Math.abs(c - door.c) < 3)) trim.push(...crest(.62, dc ? x + .58 : x, 1.85, dc ? z : z + .58, dc)); if (s % 5 === 0) { face(.34, 2.9, 0, 1.45, VIOLET, .16); face(.44, .14, 0, 2.95, GOLD, .24); face(.44, .2, 0, .1, GOLD, .24); face(.16, .5, 0, 2.2, PALE, .2); } }
        if (k === 'balcony' && n < 2) { face(1, 2.4, 0, 1.2, s % 2 ? VIOLET : 0x552aa4, .012); face(1, .12, 0, .12, GOLD, .06); face(1, .1, 0, 2.02, GOLD, .06); const m = s % 3; if (m !== 1) face(.09, 1.7, m ? -.42 : .42, 1.06, GOLD, .05); else { face(.6, 1.2, 0, 1.0, DEEP, .03); face(.44, 1.02, 0, 1.0, 0x2a1250, .04); for (const q of [-.12, 0, .12]) face(.04, 1, q, 1.0, BRONZE, .05); } }
        if (n === NONE) { face(1, .5, 0, -.24, GOLD, .1); face(1, .16, 0, -.58, DEEP, .16); face(1, 2.2, 0, -1.7, s % 2 ? DARK : 0x6a1230, .04); for (const q of [-.3, .1]) face(.07, 2, q, -1.7, BRONZE, .07); const d = 1.1 + (s * 7 % 5) * .42; face(.8, d, 0, -2.8 - d / 2, VIOLET, .02); face(.42, d * .7, 0, -2.8 - d - d * .3, DEEP, .01); if (s % 4 === 1) { face(.5, .7, 0, -1.6, PALE, .09); face(.62, .08, 0, -1.2, GOLD, .12); } } }
      if (k === 'balcony') for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (top(c + dc, r + dr) < 2) trim.push(box(dc ? .1 : 1.04, .1, dr ? .1 : 1.04, GOLD, x + dc * .47, y + .03, z + dr * .47), box(dc ? .06 : 1.06, .14, dr ? .06 : 1.06, INK, x + dc * .5, y - .1, z + dr * .5));
      if (isFloor(k)) for (const [dc, dr] of [[1, 0], [0, 1]]) if (kind(c + dc, r + dr) === 'nothing') trim.push(box(dc ? .14 : 1.04, .07, dr ? .14 : 1.04, GOLD, x + dc * .44, .03, z + dr * .44));
    }
    view.room.add(build(solid, view.set, 0), build(trim, view.set, .016));
    // The neighbourhood: planets, popcorn, and an audience of stars
    const paint = toon(), mid = new THREE.Vector3(level.cols / 2, 0, level.rows / 2), R = new THREE.Vector3(1, 0, -1).normalize(), U = new THREE.Vector3(-1, 2, -1).normalize(), CAM = new THREE.Vector3(1, 1, 1).normalize(), put = (o: THREE.Object3D, a: number, b: number, far: number) => { o.position.copy(mid).addScaledVector(R, a).addScaledVector(U, b).addScaledVector(CAM, -far); view.room.add(o); return o; };
    const stars: Shape[] = []; for (let i = 0; i < 150; i++) { const p = mid.clone().addScaledVector(R, (i * 37 % 101) * .56 - 28).addScaledVector(U, (i * 53 % 97) * .42 - 20).addScaledVector(CAM, -30), k = .05 + i % 4 * .035; stars.push(ball(k, 0xffffff, p.x, p.y, p.z)); if (i % 9 === 0) stars.push(box(k * 7, k * .5, k * .5, 0xffffff, p.x, p.y, p.z, [0, PI / 4, 0]), box(k * .5, k * 7, k * .5, 0xffffff, p.x, p.y, p.z)); } view.room.add(build(stars, flat(0xfff1cf), 0));
    const saturn = put(build([ball(2.6, 0xf26b1d, 0, 0, 0), ring(4.1, .36, 0xffe2a8, 0, 0, 0, [PI / 2 - .4, .25, 0]), ring(3.4, .18, C.pink, 0, 0, 0, [PI / 2 - .4, .25, 0]), ball(.7, 0xd9501a, 1, .7, 2.1, 1, .7, .5)], paint, .06), 15, -9, 16); view.spin.push({ o: saturn, v: .04 }); put(build([ball(1.7, 0x59c8d8, 0, 0, 0), ...[-1, 0, 1].map(i => ring(1.72 - Math.abs(i) * .22, .16, i ? 0x2f8fb0 : C.cream, 0, i * .8, 0, [PI / 2, 0, 0]))], paint, .05), -17, 6, 18); put(build(kernel(1.6), paint, .05), 12, 10, 18); put(build(kernel(1.1), paint, .05), -14, -10, 12);
    const sign = textPlane('THE PALACE', 4.8, '#7a1430', '#ffe2a0'), o = new THREE.Group(); o.add(sign, build([box(5.3, 1.45, .24, GOLD, 0, 0, -.18), ...Array.from({ length: 13 }, (_, i) => ball(.11, i % 2 ? PALE : C.red, -2.5 + i * .417, .74, .02)), ...crest(.8, 0, 1.3, -.12, false), box(.18, 4.4, .18, INK, -1.9, -2.8, -.24), box(.18, 4.4, .18, INK, 1.9, -2.8, -.24)], paint, .05)); o.position.set(-1.6, -4.4, level.rows + 3); o.rotation.set(-.3, PI / 4, 0); view.room.add(o);
  },
};
