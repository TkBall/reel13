// Things with rockets on. None of them has brakes.
import { ball, both, box, curve, cut, cyl, ell, K, layer, limb, press, put, ring, turn, U, type Figure, type Joint, type Part } from './clay';
const PI = Math.PI, INK = 0x1a1030, CREAM = 0xfff1cf, RED = 0xe4251b, YELLOW = 0xffc81f, BRASS = 0xe8b440, STEEL = 0xc9d3e6, TEAL = 0x2b7c8c, PURPLE = 0x5a2f8a;
type Js = Record<string, Joint>;
const lathe = (pts: [number, number][], k = .05) => U(k, ...pts.slice(1).map((b, i) => limb([0, 0, pts[i][0]], [0, 0, b[0]], pts[i][1], b[1])));

/** The hero's ride: half bobsleigh, half firework, borrowed from a serial. Nose points along +z. */
export function sled(): Figure {
  const j: Js = { body: { p: [0, .3, 0], up: null }, flame: { p: [0, .62, -1.5], up: 'body', tip: [0, .62, -2.3] }, bars: { p: [0, .95, .62], up: 'body' } }, parts: Part[] = [];
  const hull = put(lathe([[-1.35, .3], [-.6, .42], [.4, .4], [1.3, .22], [1.85, .05]], .12), [0, .52, 0]); parts.push({ s: cut(.03, hull, box([0, 1.05, -.25], [.32, .3, .95], .12)), c: RED, k: K.enamel, cell: .0175, j: 'body', paint: (x, y, z) => z > 1.42 ? YELLOW : Math.abs(x) < .06 && y > .7 ? CREAM : Math.abs(y - .52) < .035 && z < 1.3 ? CREAM : null }, { s: box([0, .76, -.25], [.3, .03, .92], .02), c: 0x3a2f5a, k: K.leather, cell: .014, j: 'body' });
  // Tail fins and one big rocket
  parts.push({ s: U(.03, ...[0, 1, 2].map(i => put(cut(.02, ell([0, .42, -1.2], [.035, .5, .42]), box([0, .5, -1.9], [.2, .9, .36], .02)), [0, .52, 0], turn(0, 0, i * PI * 2 / 3)))), c: YELLOW, k: K.enamel, cell: .0155, j: 'body', paint: (_x, _y, z) => z < -1.35 ? RED : null }, { s: cut(.02, put(cyl([0, 0, 0], .3, .2, .03, turn(PI / 2, 0, 0), .36), [0, .52, -1.45]), put(cyl([0, 0, 0], .24, .3, .02, turn(PI / 2, 0, 0)), [0, .52, -1.6])), c: STEEL, k: K.chrome, cell: .0135, j: 'body' });
  parts.push({ s: put(lathe([[0, .22], [-.25, .25], [-.9, .03]], .06), [0, .52, -1.5]), c: 0xffb01f, k: K.glow, cell: .016, j: 'flame', paint: (_x, _y, z) => z > -1.8 ? 0xfff1a0 : z < -2.1 ? 0xff5a1f : null });
  // Runners
  parts.push({ s: both(U(.03, curve([[.58, .1, -1.3], [.6, .08, .6], [.56, .16, 1.25], [.5, .42, 1.55]], [.055, .06, .055, .03], .04), ...[-.9, 0, .8].map(z => limb([.58, .1, z], [.3, .4, z], .04, .05)))), c: STEEL, k: K.chrome, cell: .0145, j: 'body' }, { s: both(U(.02, put(lathe([[-.5, .1], [.15, .13], [.5, .02]], .04), [.52, .5, -.55]))), c: YELLOW, k: K.enamel, cell: .0135, j: 'body' }, { s: both(ball([.52, .5, -1.08], .08)), c: 0xffb01f, k: K.glow, cell: .012, j: 'body' });
  parts.push({ s: U(.02, limb([-.3, 1.05, .62], [.3, 1.05, .62], .032), limb([0, .8, .72], [0, 1.05, .62], .045)), c: STEEL, k: K.chrome, cell: .0105, j: 'bars' }, { s: both(limb([.2, 1.05, .62], [.36, 1.05, .6], .046)), c: INK, k: K.leather, cell: .0105, j: 'bars' }, { s: both(U(.01, put(lathe([[-.3, .06], [.35, .05]], .02), [.3, .72, 1.0]), ring([.3, .72, 1.3], .055, .018, turn(PI / 2, 0, 0)))), c: STEEL, k: K.chrome, cell: .0105, j: 'body' }, { s: layer(hull, .02, box([0, .55, 1.0], [.6, .3, .02], .01)), c: BRASS, k: K.chrome, cell: .0125, j: 'body' });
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
