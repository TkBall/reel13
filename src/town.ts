// Draws the model city: what is standing, what is not, which wires are live, and who has been tied to what.
import { blink } from './comfort'; import * as THREE from 'three';
import type { Game, GameEvent, Hero } from './sim';
import { textPlane, type View } from './view';
import type { Block, Wire } from './city';
import { KNEE } from './city';
import { ROPE } from './foes';
import { ball, box, build, C, flat, ring, soft, toon, tube, type Shape } from './ink';
const PI = Math.PI, INK = C.ink, CREAM = C.cream, LIVE = 0x59f0ff, STEEL = 0x8f9cc4, LIT = 0xffe27a, NIGHT = 0x2f3a78, WALLS = [0xffa8b8, 0x8ad9c4, 0xffd27a, 0xa8c8ff, 0xf4b48a], ROOFS = [0xd8432f, 0xe0662a, 0xb83a5a], SIGNS = ['EATS', 'HATS', 'BANK', 'PIES', 'WIGS', 'SOUP', 'DRUGS', 'PETS'], AWN = [C.red, C.teal, 0x8a4fd0, 0x2f8a4c];
/** The four upright corners of a box, in ink. */
const posts = (w: number, d: number, y0: number, y1: number, x = 0, z = 0): Shape[] => [[1, 1], [1, -1], [-1, 1]].map(([a, b]) => box(.05, y1 - y0, .05, INK, x + a * w / 2, (y0 + y1) / 2, z + b * d / 2)), rim = (w: number, d: number, y: number, x = 0, z = 0): Shape[] => [box(w + .06, .05, .05, INK, x, y, z + d / 2), box(.05, .05, d + .06, INK, x + w / 2, y, z), box(w + .06, .05, .05, INK, x, y, z - d / 2), box(.05, .05, d + .06, INK, x - w / 2, y, z)];
/** A window on the two sides that can be seen. */
const pane = (side: 0 | 1, w: number, d: number, a: number, y: number, W: number, H: number, c: number, out = .02): Shape => side ? box(.04, H, W, c, w / 2 + out, y, a) : box(W, H, .04, c, a, y, d / 2 + out);
/** Small and pointy: made of nothing, and it knows it. */
function house(w: number, d: number, n: number): Shape[] {
  const W = w - .24, D = d - .24, wall = WALLS[n % 5], roof = ROOFS[n % 3], along = W >= D, L = (along ? W : D) + .3, S = (along ? D : W) / 2 + .16, a = .62, s: Shape[] = [box(W, .56, D, wall, 0, .28, 0), ...posts(W, D, 0, .56), box(W + .1, .08, D + .1, CREAM, 0, .04, 0)];
  for (const q of [-1, 1]) { const len = S / Math.cos(a) + .05, y = .52 + S * Math.tan(a) / 2, o = q * S / 2; s.push(along ? box(L, .09, len, roof, 0, y, o, [q * a, 0, 0]) : box(len, .09, L, roof, o, y, 0, [0, 0, -q * a])); for (let i = 1; i < 3; i++) { const k = i / 3; s.push(along ? box(L, .02, .05, INK, 0, .52 + S * Math.tan(a) * (1 - k) + .06, q * S * k, [q * a, 0, 0]) : box(.05, .02, L, INK, q * S * k, .52 + S * Math.tan(a) * (1 - k) + .06, 0, [0, 0, -q * a])); } }
  const top = .52 + S * Math.tan(a); s.push(along ? box(L + .04, .08, .1, CREAM, 0, top + .05, 0) : box(.1, .08, L + .04, CREAM, 0, top + .05, 0)); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const h = S * Math.tan(a) * (1 - (i + .5) / 4), t = S * 2 / 4 * (i + .5) / 4 * 0 + (S * 2) * (1 - (3 - i + .5) / 4); s.push(along ? box(.06, S * Math.tan(a) / 4 + .01, t, wall, q * W / 2 - q * .03, .54 + h, 0) : box(t, S * Math.tan(a) / 4 + .01, .06, wall, 0, .54 + h, q * D / 2 - q * .03)); }
  s.push(box(.2, .5, .2, 0xb8503a, along ? W * .28 : -.3, top + .05, along ? -.3 : -D * .28), box(.26, .07, .26, CREAM, along ? W * .28 : -.3, top + .3, along ? -.3 : -D * .28));
  for (const side of [0, 1] as const) { const l = side ? D : W; s.push(pane(side, W, D, 0, .2, .24, .4, side ? NIGHT : C.red), ...(l > 1.2 ? [-1, 1].flatMap(q => [pane(side, W, D, q * l * .32, .32, .3, .26, CREAM), pane(side, W, D, q * l * .32, .32, .22, .19, LIT, .04)]) : [])); } return s;
}
/** Flat on top, with a stripy awning. Go on. */
function shop(w: number, d: number, n: number): Shape[] {
  const W = w - .2, D = d - .2, wall = WALLS[(n + 2) % 5], aw = AWN[n % 4], s: Shape[] = [box(W, 1.14, D, wall, 0, .57, 0), ...posts(W, D, 0, 1.2), box(W + .12, .12, D + .12, CREAM, 0, 1.19, 0), box(W - .1, .03, D - .1, 0xb8a8d0, 0, 1.25, 0), ...rim(W + .12, D + .12, 1.24), ...rim(W, D, 1.12), box(.4, .2, .4, STEEL, -W * .28, 1.35, -D * .22), ring(.12, .03, INK, -W * .28, 1.46, -D * .22, [PI / 2, 0, 0])];
  for (const side of [0, 1] as const) { const l = side ? D : W, m = Math.max(4, Math.round(l / .24)); s.push(pane(side, W, D, 0, .3, l * .86, .44, NIGHT), pane(side, W, D, -l * .16, .3, l * .3, .34, LIT, .04), pane(side, W, D, l * .24, .24, .26, .5, C.teal, .05)); for (let i = 0; i < m; i++) { const a = (i + .5) / m * l - l / 2, c = i % 2 ? CREAM : aw; s.push(side ? box(.4, .05, l / m, c, W / 2 + .16, .66, a, [0, 0, -.5]) : box(l / m, .05, .4, c, a, .66, D / 2 + .16, [.5, 0, 0]), side ? box(.03, .12, l / m, c, W / 2 + .34, .51, a) : box(l / m, .12, .03, c, a, .51, D / 2 + .34)); } }
  return s;
}
/** Tall, blue and pleased with itself. Will not notice you landing on it. */
function tower(w: number, d: number, n: number): Shape[] {
  const W = w - .16, D = d - .16, c = [0x3f6fd8, 0x4a86c8, 0x5a5ad0][n % 3], c2 = [0x5f8ff0, 0x6aa6e0, 0x7a7af0][n % 3], s: Shape[] = [box(W, 2.5, D, c, 0, 1.25, 0), ...posts(W, D, 0, 2.5), box(W + .14, .3, D + .14, INK, 0, .15, 0), box(W + .1, .1, D + .1, CREAM, 0, 2.5, 0), ...rim(W + .1, D + .1, 2.55), box(W - .4, .56, D - .4, c2, 0, 2.82, 0), ...posts(W - .4, D - .4, 2.55, 3.1), box(W - .3, .1, D - .3, CREAM, 0, 3.13, 0), ...rim(W - .3, D - .3, 3.18)];
  for (const side of [0, 1] as const) { const l = side ? D : W, m = Math.max(3, Math.round(l / .44)); for (let i = 0; i < m; i++) { const a = (i + .5) / m * l - l / 2; for (let r = 0; r < 5; r++) s.push(pane(side, W, D, a, .56 + r * .41, .22, .27, (i * 3 + r * 5 + n) % 4 ? LIT : NIGHT)); if (i) s.push(pane(side, W, D, a - l / m / 2, 1.36, .06, 2.2, c2, .03)); } s.push(pane(side, W, D, 0, .2, .4, .36, C.yellow, .1), ...[-.3, -.1, .1, .3].map(a => side ? box(.05, .3, .1, C.cream, W / 2 - .18, 2.84, a * D) : box(.1, .3, .05, C.cream, a * W, 2.84, D / 2 - .18))); }
  s.push(tube(.02, .07, .9, CREAM, W * .24, 3.6, -D * .22), ball(.08, C.red, W * .24, 4.05, -D * .22)); return s;
}
/** The one worth finding. Yellow and black, humming, with its hair standing on end. */
function power(w: number, d: number): Shape[] {
  const W = w - .1, D = d - .1, s: Shape[] = [box(W, 1.1, D, C.yellow, 0, .55, 0), ...posts(W, D, 0, 1.1), box(W + .1, .12, D + .1, 0xffe27a, 0, 1.12, 0), ...rim(W + .1, D + .1, 1.18)];
  for (const side of [0, 1] as const) { const l = side ? D : W; for (let i = 0; i < 6; i++) s.push(pane(side, W, D, (i + .5) / 6 * l - l / 2, .17, l / 12, .3, INK, .015)); s.push(pane(side, W, D, 0, .74, .5, .56, INK, .03)); for (const [a, y, r] of [[.05, .86, -.5], [-.05, .64, -.5]] as const) s.push(side ? box(.04, .3, .1, C.yellow, W / 2 + .06, y, -a, [r, 0, 0]) : box(.1, .3, .04, C.yellow, a, y, D / 2 + .06, [0, 0, r])); s.push(side ? box(.05, .07, .26, C.yellow, W / 2 + .065, .75, 0, [.3, 0, 0]) : box(.26, .07, .05, C.yellow, 0, .75, D / 2 + .065, [0, 0, .3])); }
  for (const x of [-1, 1]) { s.push(tube(.16, .2, .8, STEEL, x * W * .26, 1.5, x * D * -.2), ...[0, 1, 2].map(i => tube(.27, .27, .07, i % 2 ? CREAM : C.red, x * W * .26, 1.34 + i * .2, x * D * -.2))); } return s;
}
/** You can use this. Preferably from a safe distance. */
export function zigzag() { const g = new THREE.Group(), draw = (k: number) => { const s = new THREE.Shape(); [[.2, .75], [-.38, -.08], [-.04, -.08], [-.24, -.8], [.42, .16], [.06, .16]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: k > 0, bevelThickness: k, bevelSize: k, bevelSegments: 1 }); }; g.add(new THREE.Mesh(draw(0), flat(C.yellow)), new THREE.Mesh(draw(.075), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }))); return g; }
export const MAKE = { house, shop, tower, power };
interface Home { b: Block; o: THREE.Group; paint: THREE.ShaderMaterial; rubble: THREE.Object3D; ball: THREE.Object3D | null }
interface Line { w: Wire; hot: THREE.Object3D; cold: THREE.Object3D; pulses: THREE.Mesh[]; strip: THREE.Mesh; zig: THREE.Mesh[]; from: THREE.Vector3; to: THREE.Vector3 }
export class Town {
  private homes: Home[] = []; private lines: Line[] = []; private cars: { o: THREE.Object3D; i: number }[] = []; private ties = new Map<Hero, THREE.Object3D>(); private aims = new Map<object, THREE.Mesh>(); private hoops = new Map<object, THREE.Mesh>(); private dust = flat(0xe8d2b0); private balsa = flat(0xd9a86a); private spark = flat(LIVE);
  constructor(private view: View, private game: Game) {
    const { city, level } = game; if (!city) return; const { room } = view;
    city.blocks.forEach((b, n) => {
      const cs = b.cells.map(q => q.c), rs = b.cells.map(q => q.r), w = Math.max(...cs) - Math.min(...cs) + 1, d = Math.max(...rs) - Math.min(...rs) + 1, paint = toon(true), o = new THREE.Group(); if (w * d !== b.cells.length) throw new Error(`Scene "${level.def.name}": the ${b.kind} at row ${rs[0]}, column ${cs[0]} is not a rectangle`);
      o.add(build(MAKE[b.kind](w, d, n + Math.round(b.x + b.z)), paint, 0)); if (b.kind === 'shop') { const p = textPlane(SIGNS[(n * 3 + level.cols) % 8], Math.min(1.5, w * .6), '#1a1030', '#fff1cf'); p.position.set(0, .96, d / 2 - .06); o.add(p); }
      let orb: THREE.Object3D | null = null; if (b.kind === 'power') { orb = new THREE.Group(); orb.add(build([ball(.34, LIVE, 0, 0, 0), ring(.44, .04, C.yellow, 0, 0, 0, [PI / 2, 0, 0])], toon(), .035)); orb.position.set(0, 2.15, 0); o.add(orb); const mark = zigzag(); mark.position.y = 1.35; mark.rotation.y = PI / 4; mark.scale.setScalar(.85); orb.add(mark); }
      o.position.set(b.x, 0, b.z); const bits: Shape[] = []; for (let i = 0; i < b.cells.length * 5; i++) { const q = b.cells[i % b.cells.length], r = (k: number) => Math.abs(Math.sin(i * k + n * 7.7) * 43.7) % 1, c = [0xd9a86a, 0xc08a50, WALLS[(n + 2) % 5], INK, ROOFS[n % 3]][i % 5]; bits.push(box(.2 + r(3.1) * .4, .05, .1 + r(5.3) * .22, c, q.c + .5 + (r(7.1) - .5) * .9 - b.x, .04 + r(2.3) * .05, q.r + .5 + (r(9.7) - .5) * .9 - b.z, [(r(4.4) - .5) * .3, r(8.8) * 6, (r(6.6) - .5) * .3])); }
      const rubble = build(bits, toon(), .012); rubble.position.set(b.x, 0, b.z); rubble.visible = false; room.add(o, rubble); this.homes.push({ b, o, paint, rubble, ball: orb });
    });
    for (const w of city.wires) this.lines.push(this.string(w));
    city.cars.forEach((q, i) => { const o = build([soft(.52, .17, .27, [C.red, 0x2fb0b8, C.yellow, 0x8a4fd0, CREAM][i % 5], 0, .14, 0), soft(.27, .15, .23, 0xd6f8ff, -.02, .27, 0), ...[-.16, .16].flatMap(x => [-.13, .13].map(z => tube(.065, .065, .05, INK, x, .07, z, [PI / 2, 0, 0]))), ...[-.08, .08].map(z => ball(.03, 0xfff3b0, .26, .15, z))], toon(), .02); o.position.set(q.x, 0, q.z); o.rotation.y = q.turn; room.add(o); this.cars.push({ o, i }); });
  }
  private string(w: Wire): Line {
    const { room } = this.view, x = w.along === 'x', a = w.cells[0], z = w.cells[w.cells.length - 1], c0 = Math.min(a.c, z.c), r0 = Math.min(a.r, z.r), n = w.cells.length, mid = new THREE.Vector3(x ? c0 + n / 2 : c0 + .5, 0, x ? r0 + .5 : r0 + n / 2), at = (o: THREE.Object3D) => { o.position.copy(mid); if (!x) o.rotation.y = PI / 2; room.add(o); return o; }, count = Math.max(1, Math.round((n - .5) / (w.low ? 2.6 : 3.4))), feet = Array.from({ length: count + 1 }, (_, i) => -n / 2 + .22 + i / count * (n - .44)), hs = w.low ? [KNEE - .06, KNEE - .32] : [1.05, 2.05, 3.05], stand: Shape[] = [];
    for (const f of feet) if (w.low) stand.push(tube(.05, .07, KNEE + .1, CREAM, f, (KNEE + .1) / 2, 0), tube(.055, .055, .1, C.red, f, .3, 0), ...hs.map(h => ball(.075, 0xf4f0ff, f, h, 0)), ball(.08, C.red, f, KNEE + .14, 0), tube(.14, .17, .07, INK, f, .035, 0));
      else { for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) stand.push(box(.06, 3.3, .06, STEEL, f + p * .15, 1.65, q * .15, [q * -.055, 0, p * .055])); for (const y of [.5, 1.1, 1.7, 2.3]) stand.push(box(.4 - y * .08, .05, .05, STEEL, f, y, .16 - y * .03, [0, 0, .7]), box(.4 - y * .08, .05, .05, STEEL, f, y, .16 - y * .03, [0, 0, -.7]), box(.05, .05, .4 - y * .08, STEEL, f + .16 - y * .03, y, 0, [.7, 0, 0])); stand.push(...hs.map((h, i) => box(.07, .07, .9 - i * .12, STEEL, f, h + .1, 0)), ball(.1, C.red, f, 3.4, 0), box(.6, .1, .6, INK, f, .05, 0)); }
    at(build(stand, toon(), .02)); const hot = new THREE.Group(), cold: Shape[] = [], glow = flat(LIVE), rimm = flat(INK);
    for (const h of hs) { const c = new THREE.Mesh(new THREE.BoxGeometry(n - .4, .06, .06), glow), k = new THREE.Mesh(new THREE.BoxGeometry(n - .4, .13, .13), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })); c.position.y = k.position.y = h; hot.add(c, k); } void rimm; at(hot);
    for (let i = 0; i < count; i++) { const p = feet[i], q = feet[i + 1], L = q - p; for (const [j, h] of hs.entries()) cold.push(box(.05, h * .9, .05, 0x5a5478, p + .09 + j * .03, h * .48, .1, [0, 0, .07]), box(L * .4, .05, .05, 0x5a5478, p + L * .24, .04, .12 + j * .1, [0, .2 * (j - 1), 0])); } const dead = at(build(cold, toon(), .012)); dead.visible = false;
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(n, w.low ? .5 : .95).rotateX(-PI / 2), flat(C.red, .34)); strip.position.copy(mid); strip.position.y = .028; if (!x) strip.rotation.y = PI / 2; room.add(strip);
    const from = new THREE.Vector3(x ? c0 + .2 : c0 + .5, hs[0], x ? r0 + .5 : r0 + .2), to = new THREE.Vector3(x ? c0 + n - .2 : c0 + .5, hs[0], x ? r0 + .5 : r0 + n - .2), orb = new THREE.IcosahedronGeometry(w.low ? .13 : .17, 1), pulses = Array.from({ length: Math.max(1, Math.round(n / (w.low ? 4 : 3))) }, () => { const m = new THREE.Mesh(orb, flat(0xffffff)); m.add(new THREE.Mesh(new THREE.IcosahedronGeometry(w.low ? .19 : .24, 1), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }))); room.add(m); return m; }), bar = new THREE.BoxGeometry(1, .05, .05), zig = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(bar, glow); room.add(m); return m; });
    return { w, hot, cold: dead, pulses, strip, zig, from, to };
  }
  event(e: GameEvent) {
    const { view, dust, balsa, spark } = this, { cream, yellow, red, orange, ink, tin } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)]; if (!this.game.city && !this.game.films) return false;
    switch (e.name) {
      case 'chip': view.chunks(3, [balsa, cream], { ...e, y: Math.max(.5, e.y + .6) }, .4, .7); return true;
      case 'crunch': view.word(pick('CRUNCH!', 'SQUASH!', 'KRUNKLE!', 'OOPS!', 'BALSA!'), '#f26b1d', e.x, 2.1, e.z, 2.6); view.wave(e.x, .08, e.z, 1.6, C.cream); view.chunks(18, [balsa, dust, red, cream], { ...e, y: .4 }, .55, 1.2); view.jolt(.3); return true;
      case 'topple': view.word(pick('TIMBERRR!', 'KA-RUMBLE!', 'LOOK OUT BELOW!'), '#e4251b', e.x, 3.6, e.z, 3.6); for (const y of [.4, 1.4, 2.4]) view.chunks(12, [balsa, dust, tin, cream], { ...e, y }, .7, 1.4); view.wave(e.x, .08, e.z, 2.8, C.cream); view.jolt(.6); return true;
      case 'blackout': view.word('BLACKOUT!', '#ffc81f', e.x, 4.6, e.z, 4.4); view.chunks(22, [spark, yellow, ink], e, .6, 1.8); for (const r of [1.5, 3, 5]) view.wave(e.x, .1, e.z, r, LIVE); view.jolt(.6); return true;
      case 'mended': view.word('BZZZT! FIXED!', '#2b9cc0', e.x, 1.7, e.z, 2); return true;
      case 'buzz': view.word(pick('BZZZAP!', 'YOWCH!', 'KZZZT!'), '#2b9cc0', e.x, e.y + 2.2, e.z, 2.7); view.chunks(12, [spark, yellow, cream], e, .4, 1.1); view.jolt(.25); return true;
      case 'honk': view.word(pick('HONK!', 'BEEP!', 'MY CAR!', 'TAXI!'), '#ffc81f', e.x, 1.1, e.z, 1.3); view.chunks(5, [tin, red], { ...e, y: .15 }, .3, .6); return true;
      case 'ropeWarn': view.word(pick('READY THE ROPES!', 'HEAVE…'), '#2f55d4', e.x, 1.5, e.z, 1.9); return true;
      case 'rope': view.chunks(6, [dust], { ...e, y: .3 }, .3, .6); return true;
      case 'tied': view.word('JUMP!', '#ffc81f', e.x, e.y + 3.1, e.z, 2.6); return true;
      case 'snapRope': view.word(pick('SNAP!', 'TWANG!', 'PING-PING-PING!'), '#4fae3a', e.x, e.y + 2, e.z, 2.1); view.chunks(9, [dust, cream], { ...e, y: e.y + .3 }, .3, .8); return true;
      case 'scatter': view.word(pick('RUN AWAY!', 'EEEEK!', 'FALL BACK!'), '#2f55d4', e.x, 1.3, e.z, 2.1); view.chunks(16, [red, view.mats.cream, orange], { ...e, y: .3 }, .3, 1); return true;
      case 'treadAim': view.word('CLICK-CLICK…', '#4fae3a', e.x, 1.7, e.z, 1.2); return true;
      case 'treadShoot': view.word('POP!', '#f26b1d', e.x, 1.6, e.z, 1.4); view.chunks(3, [cream, orange], { ...e, y: .5 }, .3, .6); return true;
      case 'planeWarn': view.word('NEEEEEE…', '#e4251b', e.x, e.y + .9, e.z, 1.6); return true;
      case 'planeDive': view.word('…EEEEOWWW!', '#e4251b', e.x, e.y + .8, e.z, 1.9); return true;
      case 'planeDown': view.word(pick('MAYDAY!', 'KRUMPLE!', 'NYOWWW-BONK!'), '#e4251b', e.x, e.y + 1, e.z, 2.4); view.chunks(16, [red, balsa, orange, ink], e, .55, 1.2); view.jolt(.2); return true;
      case 'shell': view.word(pick('BLAM!', 'BOOF!', 'PAFF!'), '#f26b1d', e.x, 1.2, e.z, 1.8); view.wave(e.x, .08, e.z, 1.1, C.orange); view.chunks(10, [orange, ink, dust], { ...e, y: .2 }, .5, .9); return true;
      default: return false;
    }
  }
  draw(t: number, dt: number) {
    const { city, foes, heroes } = this.game, { room } = this.view; if (!city) return;
    for (const { b, o, paint, rubble, ball: orb } of this.homes) {
      const hurt = 1 - b.hp / b.max; paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 && !b.down ? .55 : 0); if (orb) { orb.scale.setScalar(1 + Math.sin(t * 9) * .08); orb.children[1].position.y = 1.35 + Math.sin(t * 4) * .12; orb.children[1].rotation.y = PI / 4 + Math.sin(t * 2) * .5; }
      if (!b.down) { const j = b.flash > 0 ? .05 : 0; o.position.set(b.x + (Math.random() - .5) * j, 0, b.z + (Math.random() - .5) * j); o.rotation.z = hurt * .05 * (b.x % 2 > 1 ? 1 : -1); o.visible = true; rubble.visible = false; continue; }
      const squat = b.h < 1.5, k = Math.min(1, b.t / (squat ? .14 : .75)); rubble.visible = true; o.visible = k < 1; if (squat) o.scale.set(1 + k * .12, 1 - k * .95, 1 + k * .12); else { o.position.y = -k * k * b.h * 1.05; o.rotation.z = (b.x % 2 > 1 ? 1 : -1) * k * .3; o.rotation.x = k * .12; rubble.scale.setScalar(Math.min(1, k * 1.6)); }
    }
    for (const { w, hot, cold, pulses, strip, zig, from, to } of this.lines) {
      hot.visible = strip.visible = w.live; cold.visible = !w.live; (strip.material as THREE.MeshBasicMaterial).opacity = .26 + Math.sin(t * 7) * .1; pulses.forEach((p, i) => { p.visible = w.live; const k = (t * (w.low ? .3 : .22) + i / pulses.length) % 1; p.position.lerpVectors(from, to, k); if (!w.low) p.position.y += (i % 3); });
      const seed = Math.floor(t * 14), n = from.distanceTo(to), base = (Math.abs(Math.sin(seed * 3.7 + from.x)) * .8 + .05) * n; let last = 0; zig.forEach((z, i) => { z.visible = w.live && seed % 3 > 0; const next = i < 4 ? (Math.sin(seed * 9.1 + i * 5.3)) * .28 : 0, L = .22, dy = next - last, along = base + i * L, dir = to.clone().sub(from).normalize(); z.position.copy(from).addScaledVector(dir, Math.min(n, along + L / 2)); z.position.y += (last + next) / 2 + (w.low ? 0 : seed % 3); z.scale.x = Math.hypot(L, dy); z.rotation.set(0, w.along === 'x' ? 0 : -PI / 2, Math.atan2(dy, L), 'YXZ'); last = next; });
    }
    for (const { o, i } of this.cars) { const flatCar = city.cars[i].flat; o.scale.set(flatCar ? 1.25 : 1, flatCar ? .16 : 1, flatCar ? 1.25 : 1); }
    // Bootlaces
    for (const h of heroes) { let m = this.ties.get(h); if (h.tied > 0 && !m) { const s: Shape[] = [ring(.26, .045, 0xe0c080, 0, .2, 0, [PI / 2, 0, 0]), ring(.27, .045, 0xe0c080, 0, .36, 0, [PI / 2 + .15, 0, 0]), ring(.27, .04, 0xe0c080, 0, .52, 0, [PI / 2 - .15, 0, 0])]; for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + .3, L = 1.05; s.push(box(L, .045, .045, 0xe0c080, Math.cos(a) * .7, .2, Math.sin(a) * .7, [0, -a, 0]), tube(.03, .05, .3, 0x7a4a2c, Math.cos(a) * 1.22, .12, Math.sin(a) * 1.22)); } m = build(s, toon(), .02); room.add(m); this.ties.set(h, m); } if (m) { m.visible = h.tied > 0; m.position.set(h.x, 0, h.z); m.scale.y = 1 + Math.sin(t * 40) * .06; } }
    for (const map of [this.aims, this.hoops]) for (const [f, m] of map) if (!foes.includes(f as never)) { room.remove(m); map.delete(f); }
    for (const f of foes) {
      if (f.kind === 'tread' || f.kind === 'plane') { const long = f.kind === 'plane' ? 11 : 6, wide = f.kind === 'plane' ? 1.7 : .3; let m = this.aims.get(f); if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(wide, long).rotateX(-PI / 2).translate(0, 0, long / 2 + .4), flat(C.red, .38)); room.add(m); this.aims.set(f, m); } m.visible = f.warn > 0 && blink(t, 30, -.5); m.position.set(f.x, .05, f.z); m.rotation.y = Math.atan2(f.fx, f.fz); }
      if (f.kind === 'army') { let m = this.hoops.get(f); if (!m) { m = new THREE.Mesh(new THREE.RingGeometry(ROPE - .14, ROPE, 44).rotateX(-PI / 2), flat(C.red, .95)); room.add(m); this.hoops.set(f, m); } m.visible = f.warn > 0; m.position.set(f.x, .06, f.z); }
    }
    void dt;
  }
}
