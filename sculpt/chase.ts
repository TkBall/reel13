// Things with rockets on. None of them has brakes.
import { ball, both, box, curve, cut, cyl, ell, K, layer, limb, press, put, ring, turn, U, type Figure, type Joint, type Part } from './clay';
const PI = Math.PI, INK = 0x1a1030, CREAM = 0xfff1cf, RED = 0xe4251b, YELLOW = 0xffc81f, BRASS = 0xe8b440, STEEL = 0xc9d3e6, TEAL = 0x2b7c8c, PURPLE = 0x5a2f8a;
type Js = Record<string, Joint>;
const lathe = (pts: [number, number][], k = .05) => U(k, ...pts.slice(1).map((b, i) => limb([0, 0, pts[i][0]], [0, 0, b[0]], pts[i][1], b[1])));

/** The hero's ride: half motorcycle, half firework, borrowed from a serial. Front wheel points along +z, tyres on the floor. */
export const AXLE = { front: 1.32, back: -1.02, high: .42 };
export function bike(): Figure {
  const j: Js = { body: { p: [0, .3, 0], up: null }, flameL: { p: [.33, .56, -1.62], up: 'body', tip: [.33, .56, -2.3] }, flameR: { p: [-.33, .56, -1.62], up: 'body', tip: [-.33, .56, -2.3] }, bars: { p: [0, 1.0, .5], up: 'body' }, wheelF: { p: [0, AXLE.high, AXLE.front], up: 'bars' }, wheelB: { p: [0, AXLE.high, AXLE.back], up: 'body' } }, parts: Part[] = [];
  const side = turn(0, 0, PI / 2);
  // Fat whitewall tyres on chrome wheels, with holes so that you can see them spin
  for (const [n, z, w] of [['wheelF', AXLE.front, .1], ['wheelB', AXLE.back, .15]] as const) { const c: [number, number, number] = [0, AXLE.high, z];
    parts.push({ s: U(.02, ring(c, .315, .105, side), ...(w > .1 ? [ring([.055, AXLE.high, z], .315, .1, side), ring([-.055, AXLE.high, z], .315, .1, side)] : [])), c: 0x2a2150, k: K.leather, cell: .0165, j: n, paint: (_x, y, q) => { const r = Math.hypot(y - AXLE.high, q - z); return r > .235 && r < .315 ? CREAM : null; } });
    parts.push({ s: cut(.015, cyl(c, .235, w * .55, .02, side), ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * PI * 2; return cyl([0, AXLE.high + Math.cos(a) * .145, z + Math.sin(a) * .145], .05, .3, .01, side); })), c: STEEL, k: K.chrome, cell: .0125, j: n }, { s: cyl(c, .06, w + .06, .02, side), c: RED, k: K.enamel, cell: .012, j: n }); }
  // The rocket you sit on
  const hull = put(lathe([[-.95, .1], [-.45, .22], [.15, .29], [.6, .2], [.98, .03]], .12), [0, .84, 0]);
  parts.push({ s: hull, c: RED, k: K.enamel, cell: .0165, j: 'body', paint: (x, y, z) => z > .66 ? YELLOW : z > .62 ? CREAM : Math.abs(x) < .05 && y > 1 ? CREAM : Math.abs(y - .84 - z * .06) < .03 ? CREAM : null });
  parts.push({ s: U(.05, box([0, 1.07, -.3], [.17, .04, .24], .04), box([0, 1.1, -.76], [.155, .045, .24], .045), ell([0, 1.12, -.54], [.15, .07, .08])), c: 0x3a2f5a, k: K.leather, cell: .0135, j: 'body', paint: (_x, y) => y < 1.045 ? CREAM : null });
  // Mudguard and a pair of tail fins off somebody's Cadillac
  parts.push({ s: cut(.02, U(.03, cyl([0, AXLE.high, AXLE.back], .52, .2, .06, side)), cyl([0, AXLE.high, AXLE.back], .46, .6, .02, side), box([0, .1, AXLE.back], [.5, .42, .8], .02), box([0, .4, AXLE.back + .6], [.5, .42, .3], .02)), c: RED, k: K.enamel, cell: .0155, j: 'body' });
  parts.push({ s: both(put(cut(.012, box([0, .2, -1.25], [.032, .42, .75], .02), box([0, .775, -1.04], [.3, .5, 1.6], .01, turn(.43, 0, 0)), box([0, .08, -2.02], [.3, 1.2, .4], .01, turn(-.49, 0, 0))), [.2, .86, 0], turn(0, 0, -.25))), c: YELLOW, k: K.enamel, cell: .0135, j: 'body' }, { s: both(ell([.335, 1.35, -1.72], [.05, .05, .12])), c: 0xff3a2a, k: K.glow, cell: .0115, j: 'body' });
  // One engine for each leg
  parts.push({ s: both(put(lathe([[-1.2, .17], [-.85, .19], [-.45, .15], [-.12, .025]], .08), [.33, .56, 0])), c: RED, k: K.enamel, cell: .0145, j: 'body', paint: (_x, _y, z) => z > -.42 ? YELLOW : z > -.47 ? CREAM : null }, { s: both(cut(.015, put(cyl([0, 0, 0], .2, .2, .025, turn(PI / 2, 0, 0), .24), [.33, .56, -1.42]), put(cyl([0, 0, 0], .155, .3, .02, turn(PI / 2, 0, 0)), [.33, .56, -1.58]))), c: STEEL, k: K.chrome, cell: .0125, j: 'body' });
  for (const [n, s] of [['flameL', 1], ['flameR', -1]] as const) parts.push({ s: put(lathe([[0, .14], [-.18, .16], [-.72, .02]], .05), [.33 * s, .56, -1.55]), c: 0xffb01f, k: K.glow, cell: .0145, j: n, paint: (_x, _y, z) => z > -1.78 ? 0xfff1a0 : z < -2.02 ? 0xff5a1f : null });
  // Motor, pegs and pipes
  parts.push({ s: U(.02, box([0, .5, .12], [.13, .13, .24], .05), ...[-.1, 0, .1].map(k => box([0, .56 + k * .9, .12], [.19, .018, .19], .015))), c: STEEL, k: K.chrome, cell: .0135, j: 'body' }, { s: U(.015, limb([-.36, .46, -.04], [.36, .46, -.04], .032), both(limb([.1, .5, -.2], [.1, AXLE.high, AXLE.back], .035)), both(curve([[.13, .5, .3], [.24, .42, .2], [.27, .4, -.3], [.3, .46, -.6]], [.04, .045, .045, .04], .03))), c: STEEL, k: K.chrome, cell: .0125, j: 'body' });
  // Forks, bars and a lamp like a flying saucer
  parts.push({ s: U(.015, both(limb([.15, AXLE.high, AXLE.front], [.13, 1.16, .56], .036)), limb([-.17, AXLE.high, AXLE.front], [.17, AXLE.high, AXLE.front], .036), limb([-.14, 1.14, .57], [.14, 1.14, .57], .04), both(curve([[.05, 1.16, .55], [.2, 1.3, .5], [.33, 1.32, .36], [.4, 1.3, .24]], [.03, .03, .03, .028], .02))), c: STEEL, k: K.chrome, cell: .0115, j: 'bars' }, { s: both(limb([.34, 1.318, .345], [.42, 1.294, .2], .042)), c: INK, k: K.leather, cell: .0105, j: 'bars' });
  parts.push({ s: put(lathe([[-.2, .03], [-.04, .13], [.1, .15], [.13, .14]], .04), [0, 1.13, .72]), c: STEEL, k: K.chrome, cell: .0115, j: 'bars' }, { s: ell([0, 1.13, .85], [.12, .12, .05]), c: 0xffe88a, k: K.glow, cell: .0105, j: 'bars' });
  parts.push({ s: cut(.02, cyl([0, AXLE.high, AXLE.front], .5, .14, .05, side), cyl([0, AXLE.high, AXLE.front], .445, .6, .02, side), box([0, .1, AXLE.front], [.5, .42, .8], .02), box([0, .5, AXLE.front + .6], [.5, .62, .34], .02)), c: RED, k: K.enamel, cell: .0145, j: 'bars' });
  return { joints: j, parts };
}
/** Studio transport, stagehands for the use of. */
export function skiff(): Figure {
  const j: Js = { body: { p: [0, .3, 0], up: null }, flame: { p: [0, .4, -1.15], up: 'body', tip: [0, .4, -1.8] } }, parts: Part[] = []; parts.push({ s: U(.04, box([0, .34, -.05], [.55, .09, .95], .06), box([0, .42, .85], [.5, .16, .14], .08)), c: TEAL, k: K.enamel, cell: .0165, j: 'body', paint: (x, _y, z) => z > .8 && Math.floor((x + 5) * 6) % 2 ? YELLOW : null }, { s: both(put(lathe([[-1.05, .15], [-.3, .19], [.5, .14], [.8, .02]], .05), [.62, .32, 0])), c: STEEL, k: K.chrome, cell: .0145, j: 'body' }, { s: both(put(lathe([[0, .12], [-.2, .13], [-.65, .02]], .05), [.62, .32, -1.1])), c: 0xffb01f, k: K.glow, cell: .0135, j: 'flame' }, { s: U(.01, box([0, .75, .72], [.06, .34, .05], .02), limb([-.34, 1.1, .7], [.34, 1.1, .7], .035)), c: INK, k: K.enamel, cell: .0115, j: 'body' }, { s: both(ball([.3, .5, .98], .085)), c: 0xffe88a, k: K.glow, cell: .0095, j: 'body' });
  return { joints: j, parts };
}
/** The Director's Cut: a throne, a megaphone and a camera the size of a chapel. Faces +z. */
export function flagship(): Figure {
  const j: Js = { body: { p: [0, 0, 0], up: null }, reelA: { p: [0, 1.95, -.75], up: 'body' }, reelB: { p: [0, 1.72, -2.05], up: 'body' }, lens: { p: [0, -.05, 1.6], up: 'body' }, horn: { p: [1.35, .75, .6], up: 'body' } }, parts: Part[] = [];
  const hull = U(.2, ell([0, -.1, -.4], [2.3, .52, 1.9]), ell([0, .1, -.6], [1.5, .5, 1.5]), both(ell([2.1, -.05, -.9], [.7, .2, .95], turn(0, -.3, 0)))); parts.push({ s: press(hull, .02, (x, _y, z) => .5 + .5 * Math.sign(Math.sin(Math.atan2(x, z + .4) * 14))), c: PURPLE, k: K.enamel, cell: .036, j: 'body', paint: (_x, y) => Math.abs(y + .08) < .07 ? BRASS : null }, { s: both(U(0, ...[0, 1, 2, 3].map(i => ball([1.0 + i * .36, .32 - i * .09, .75 - i * .38], .11)))), c: 0xffe88a, k: K.glow, cell: .017, j: 'body' });
  // The camera, his better eye
  parts.push({ s: U(.05, box([0, 1.05, -.9], [.52, .55, 1.0], .1), box([0, .55, -.9], [.7, .1, 1.15], .06)), c: 0x2a2150, k: K.enamel, cell: .0265, j: 'body', paint: (_x, y) => Math.abs(y - 1.05) < .04 ? BRASS : null });
  for (const [n, z, y] of [['reelA', -.75, 1.95], ['reelB', -2.05, 1.72]] as const) parts.push({ s: cut(.02, cyl([0, y, z], .62, .12, .03, turn(0, 0, PI / 2)), ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * PI * 2; return cyl([0, y + Math.cos(a) * .36, z + Math.sin(a) * .36], .16, .3, .02, turn(0, 0, PI / 2)); })), c: BRASS, k: K.chrome, cell: .023, j: n }, { s: cyl([0, y, z], .1, .2, .02, turn(0, 0, PI / 2)), c: RED, k: K.enamel, cell: .018, j: n });
  parts.push({ s: U(.03, put(cyl([0, 0, 0], .62, .3, .04, turn(PI / 2, 0, 0), .8), [0, -.05, 1.55]), put(ring([0, 0, 0], .8, .07, turn(PI / 2, 0, 0)), [0, -.05, 1.85])), c: BRASS, k: K.chrome, cell: .0245, j: 'lens' }, { s: ell([0, -.05, 1.78], [.72, .72, .2]), c: 0xff3a2a, k: K.glow, cell: .025, j: 'lens', paint: (x, y) => { const r = Math.hypot(x, y + .05); return r < .2 ? 0xfff1a0 : r > .34 && r < .42 ? 0x8a0f1f : null; } });
  // Throne, with him in mind
  parts.push({ s: U(.04, box([0, .78, .42], [.5, .1, .4], .05), box([0, 1.55, .1], [.52, .8, .09], .08), both(box([.5, 1.0, .42], [.08, .1, .38], .05))), c: RED, k: K.cloth, cell: .0225, j: 'body' }, { s: U(.02, ...[-2, -1, 0, 1, 2].map(i => limb([i * .22, 2.25, .1], [i * .34, 2.95 - Math.abs(i) * .16, .06], .07, .02)), box([0, 2.28, .1], [.56, .06, .11], .03)), c: BRASS, k: K.chrome, cell: .0195, j: 'body' });
  parts.push({ s: U(.02, cut(.015, put(cyl([0, 0, 0], .16, .42, .02, turn(PI / 2, 0, 0), .4), [1.35, .85, 1.0]), put(cyl([0, 0, 0], .1, .5, .02, turn(PI / 2, 0, 0), .35), [1.35, .85, 1.12]))), c: YELLOW, k: K.enamel, cell: .019, j: 'horn' }, { s: both(U(.02, put(lathe([[0, .24], [-.5, .3], [-.9, .22]], .06), [1.3, -.05, -2.0]))), c: STEEL, k: K.chrome, cell: .0225, j: 'body' }, { s: both(ball([1.3, -.05, -2.85], .2)), c: 0xffb01f, k: K.glow, cell: .02, j: 'body' });
  return { joints: j, parts };
}
