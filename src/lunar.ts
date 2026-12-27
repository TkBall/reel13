// Draws whatever the Moon adds: fishbowls, buttons, the electric fence, webs, landing marks and the mood of the craters.
import * as THREE from 'three';
import type { Foe, Game, GameEvent, Hero } from './sim';
import type { View } from './view';
import type { Figure } from './figure';
import { WEB, WEB_TIME } from './moon';
import { ball, box, build, C, flat, glass, ring, toon, tube, type Shape } from './ink';
const PI = Math.PI, SILVER = 0xd5dcea, POST = 3.3;
const bowlGeo = new THREE.SphereGeometry(1, 32, 20); bowlGeo.userData.keep = true;
/** A fishbowl, for keeping air in. */
export function bowl(f: Figure, y = 1.72, r = .245) { const m = new THREE.Mesh(bowlGeo, glass()), up = f.homeOf('head'); m.scale.set(r, r * 1.05, r); m.position.set(-up.x, y - up.y, .012 - up.z); m.renderOrder = 3; f.bone.head.add(m); return f; }
/** A web, lying flat, about as big as the patch that will hold you. */
export function webShapes(r: number): Shape[] { const s: Shape[] = [], n = 9; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, far = r * (.88 + i * 7 % 4 * .06); s.push(box(.045, .02, far, C.cream, Math.sin(a) * far / 2, 0, Math.cos(a) * far / 2, [0, a, 0])); for (const k of [.3, .56, .82]) { const x0 = Math.sin(a) * r * k, z0 = Math.cos(a) * r * k, x1 = Math.sin(b) * r * k, z1 = Math.cos(b) * r * k, mx = (x0 + x1) / 2 * .86, mz = (z0 + z1) / 2 * .86; for (const [ax, az, bx, bz] of [[x0, z0, mx, mz], [mx, mz, x1, z1]]) s.push(box(.035, .02, Math.hypot(bx - ax, bz - az) + .02, C.cream, (ax + bx) / 2, 0, (az + bz) / 2, [0, Math.atan2(bx - ax, bz - az), 0])); } } return s; }
export class Lunar {
  private marks = new Map<Hero, THREE.Mesh>(); private falls = new Map<Foe, THREE.Mesh>(); private bowls = new Set<Figure>(); private webs = new Map<object, THREE.Object3D>(); private buttons: { cap: THREE.Object3D; halo: THREE.Mesh }[] = []; private bolts: THREE.Object3D[] = []; private locks: THREE.Group[] = []; private silk = flat(C.cream); private dust = flat(0xc9c0e4); private green = flat(0x9fd46a); private rose = flat(0xe0408a);
  constructor(private view: View, private game: Game) {
    const { moon, level } = game; if (!moon) return; const paint = toon(), kind = (c: number, r: number) => level.kinds[r]?.[c];
    for (const b of moon.buttons) { const o = new THREE.Group(), cap = build([tube(.4, .44, .2, C.yellow, 0, .1), tube(.3, .34, .06, 0xffe27a, 0, .22)], paint, .025), halo = new THREE.Mesh(new THREE.RingGeometry(.68, .84, 36).rotateX(-PI / 2), flat(C.yellow, .95)); o.add(cap, halo, build([tube(.6, .64, .09, C.ink, 0, .04), ...Array.from({ length: 12 }, (_, i) => box(.16, .1, .1, i % 2 ? C.red : C.cream, Math.sin(i * PI / 6) * .56, .06, Math.cos(i * PI / 6) * .56, [0, i * PI / 6, 0]))], paint, .02)); cap.position.y = .1; halo.position.y = .05; o.position.set(b.x, b.y, b.z); view.room.add(o); this.buttons.push({ cap, halo }); }
    // The fence: chrome posts, and three crooked drawings of the same lightning, shown in turn
    const posts: Shape[] = [], pane: Shape[] = [], links: [number, number, number, number][] = [], live = (c: number, r: number) => kind(c, r) === 'fence'; for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) if (live(c, r)) { const x = c + .5, z = r + .5; posts.push(tube(.06, .08, POST, SILVER, x, POST / 2, z), tube(.2, .26, .16, C.ink, x, .08, z), ball(.17, SILVER, x, POST + .1, z), ...[.6, 1.5, 2.4].map(y => tube(.13, .13, .1, C.red, x, y, z))); for (const [dc, dr] of [[1, 0], [0, 1]]) { if (live(c + dc, r + dr)) links.push([x, z, x + dc, z + dr]); else if (kind(c + dc, r + dr) === undefined && (dc ? live(c - 1, r) : live(c, r - 1))) { posts.push(ball(.2, C.red, x + dc * 2, 1.6, z + dr * 2), box(dc ? 2 : .07, .07, dr ? 2 : .07, SILVER, x + dc, 1.6, z + dr)); links.push([x, z, x + dc * 2, z + dr * 2]); } } }
    if (posts.length) view.room.add(build(posts, paint, .022)); const bolt = flat(0x59f0ff), hot = flat(0xffffff);
    if (links.length) { for (let v = 0; v < 3; v++) { const s: Shape[] = [], core: Shape[] = []; links.forEach(([ax, az, bx, bz], i) => { const l = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az); if (!v) pane.push(box(.03, POST - .3, l, C.cyan, (ax + bx) / 2, POST / 2, (az + bz) / 2, [0, yaw, 0])); [.55, 1.45, 2.35, 3.15].forEach((y, q) => { let py = y, pk = 0; const n = 4; for (let k = 1; k <= n; k++) { const ny = k === n ? y : y + Math.sin(i * 7.3 + q * 4.1 + v * 2.7 + k * 5.9) * .24, k1 = k / n, my = (py + ny) / 2, mk = (pk + k1) / 2, d = l / n, tilt = -Math.atan2(ny - py, d); for (const [list, w] of [[s, .085], [core, .035]] as const) list.push(box(w, w, Math.hypot(d, ny - py) + .03, C.cyan, ax + (bx - ax) * mk, my, az + (bz - az) * mk, [tilt, yaw, 0])); py = ny; pk = k1; } }); }); const o = new THREE.Group(); o.add(build(s, bolt, 0), build(core, hot, 0)); view.room.add(o); this.bolts.push(o); } view.room.add(build(pane, flat(0x59f0ff, .13), 0)); }
    for (const g of moon.gates) { const { c, r, w, d, id } = g.def, along = w >= d, long = Math.max(w, d), o = new THREE.Group(), n = moon.buttons.filter(b => b.id === id).length, s: Shape[] = [], at = (a: number, y: number, W: number, h: number, t: number, color: number, spin = 0): Shape => along ? box(W, h, t, color, a, y, 0, [0, 0, spin]) : box(t, h, W, color, 0, y, a, [spin, 0, 0]); s.push(at(0, 1.45, long, 2.9, .22, C.cream)); for (let i = 0; i < long * 2; i++) s.push(at(-long / 2 + .25 + i * .5, 1.45, .2, 2.84, .26, C.red)); s.push(at(0, 2.86, long, .14, .34, SILVER), at(0, .1, long, .2, .34, SILVER), at(0, 1.5, long, .78, .32, 0x2a1c4a), at(0, 1.45, .06, 2.9, .3, C.ink)); o.add(build(s, paint, .022)); const lamps = Array.from({ length: n }, (_, i) => { const a = (i - (n - 1) / 2) * .56, m = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), flat(0x5a3a7a)); m.position.set(along ? a : .18, 1.5, along ? .18 : a); if (!along) m.rotation.y = PI / 2; o.add(m); return m; }); o.userData.lamps = lamps; o.position.set(c + w / 2, 0, r + d / 2); view.room.add(o); this.locks.push(o); }
  }
  event(e: GameEvent) {
    const { view, silk, dust, green, rose } = this, { cream, yellow, orange, red, cyan } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)]; if (!this.game.moon) return false;
    switch (e.name) {
      case 'button': view.word(pick('CLUNK!', 'KA-CHUNK!'), '#ffc81f', e.x, e.y + 2.9, e.z, 2.4); view.wave(e.x, e.y + .1, e.z, 1.3, C.yellow); view.jolt(.15); return true;
      case 'airlock': view.word('PSSSHHHT!', '#2b7c8c', e.x, 3.6, e.z, 3); view.chunks(12, [cream, cyan], { ...e, y: .6 }, .5, 1); view.jolt(.3); return true;
      case 'web': view.word('SPLAP!', '#fff1cf', e.x, e.y + 1.2, e.z, 1.4); view.chunks(6, [silk], { ...e, y: e.y + .2 }, .3, .6); return true;
      case 'spiderHiss': view.word(pick('HISSSS!', 'TKTKTK!'), '#e0408a', e.x, e.y + 2, e.z, 1.4); return true;
      case 'spiderLeap': view.word(pick('WHEEEE!', 'BOI-OI-OING!'), '#e0408a', e.x, e.y + 1.8, e.z, 1.8); view.chunks(5, [dust, cream], e, .35, .6); return true;
      case 'spiderLand': view.chunks(7, [dust, cream], { ...e, y: e.y + .1 }, .4, .7); return true;
      case 'trooperAim': view.word(pick('HALT!', 'STEADY…', 'AIM!'), '#d8403a', e.x, e.y + 2.9, e.z, 1.4); return true;
      case 'trooperShoot': view.word(pick('ZAP-OOF!', 'WHOOPS!', 'OH NO!'), '#d8403a', e.x, e.y + 2.8, e.z, 1.7); view.chunks(4, [yellow, cream], { ...e, y: e.y + .9 }, .3, .6); return true;
      case 'helmetPop': view.word(pick('POP!', 'PFFFFFT!', 'FISHBOWLED!'), '#4fae3a', e.x, e.y + 1.8, e.z, 2.4); view.chunks(18, [cyan, cream, green, red], { ...e, y: e.y + .9 }, .5, 1.3); view.jolt(.12); return true;
      case 'plunge': view.word(pick('GERONIMO!', 'TELL MY WIFE!', 'BACKWAAARDS!'), '#2b7c8c', e.x, .4, e.z, 2.2); return true;
      case 'craterPucker': view.word('HRRRMPH…', '#8f84b8', e.x, e.y + 2.8, e.z, 1.8); return true;
      case 'craterSpit': view.word(pick('PTOOEY!', 'AND STAY OUT!'), '#d87fa8', e.x, e.y + 1.6, e.z, 3); view.wave(e.x, e.y + .15, e.z, 1.5, C.cream); view.chunks(16, [dust, cream, dust], { ...e, y: e.y + .4 }, .6, 1.5); view.jolt(.25); return true;
      case 'craterGrumble': view.word(pick('HMPH.', 'I’M TELLING.'), '#8f84b8', e.x, e.y + 1.6, e.z, 1.7); return true;
      case 'craterRock': view.word(pick('OI!', 'OFF MY FACE!', 'GET LOST!'), '#d87fa8', e.x, e.y + 1.7, e.z, 1.6); return true;
      case 'moonRock': view.word(pick('KLONK!', 'THWOCK!'), '#8f84b8', e.x, e.y + .9, e.z, 1.7); view.wave(e.x, e.y + .08, e.z, 1.1, 0xc9c0e4); view.chunks(10, [dust, cream], { ...e, y: e.y + .2 }, .5, .8); return true;
      case 'squish': view.word(pick('SPLUT!', 'KRUNCH!', 'EIGHT BOOTS DOWN!'), '#e0408a', e.x, e.y + .8, e.z, 2.1); view.chunks(15, [rose, cream, rose], e, .6, 1.1); return true;
      default: void orange; return false;
    }
  }
  draw(t: number, dt: number) {
    const { moon, foes, heroes } = this.game; if (!moon) return; void dt; const { room } = this.view;
    // Where you would land if you did nothing about it
    for (const h of heroes) { let m = this.marks.get(h); if (!m) { m = new THREE.Mesh(new THREE.RingGeometry(.3, .42, 28).rotateX(-PI / 2), flat(C.cream, .9)); room.add(m); this.marks.set(h, m); } const y = this.game.groundAt(h.x, h.z, h.y); m.visible = !h.down && !h.grounded && y > -Infinity && h.y - y > .3; m.position.set(h.x, y > -Infinity ? y + .06 : 0, h.z); }
    for (const [h, m] of this.marks) if (!heroes.includes(h)) { room.remove(m); this.marks.delete(h); }
    moon.buttons.forEach((b, i) => { const a = this.buttons[i]; a.cap.position.y += ((b.on ? -.1 : .1) - a.cap.position.y) * .3; a.halo.visible = !b.on; a.halo.scale.setScalar(1 + Math.sin(t * 5 + i) * .1); });
    const now = Math.floor(t * 14) % 3; this.bolts.forEach((o, i) => { o.visible = i === now; });
    moon.gates.forEach((g, i) => { const o = this.locks[i], mine = moon.buttons.filter(b => b.id === g.def.id); o.position.y = -g.k * g.k * 3.1; o.visible = g.k < 1; (o.userData.lamps as THREE.Mesh[]).forEach((m, q) => (m.material as THREE.MeshBasicMaterial).color.setHex(mine[q].on ? C.yellow : 0x5a3a7a)); });
    for (const [w, o] of this.webs) if (!moon.webs.includes(w as never)) { room.remove(o); this.webs.delete(w); }
    for (const w of moon.webs) { let o = this.webs.get(w); if (!o) { o = build(webShapes(WEB), this.silk, 0); o.position.set(w.x, w.y + .06 + this.webs.size % 4 * .006, w.z); o.rotation.y = w.x * 3; room.add(o); this.webs.set(w, o); } const age = WEB_TIME - w.t; o.scale.setScalar(Math.min(1, age * 6) * (w.t < .5 ? w.t * 2 : 1)); }
    for (const [f, m] of this.falls) if (!foes.includes(f)) { room.remove(m); this.falls.delete(f); }
    for (const f of foes) if (f.kind === 'spider') { let m = this.falls.get(f); if (!m) { m = new THREE.Mesh(new THREE.RingGeometry(.62, .82, 32).rotateX(-PI / 2), flat(C.red, .95)); room.add(m); this.falls.set(f, m); } m.visible = f.air; if (!f.air) continue; const floor = this.game.surface(f.x, f.z, f.y), base = floor > -Infinity ? floor : 0, left = (f.vy + Math.sqrt(Math.max(0, f.vy * f.vy + 18 * (f.y - base)))) / 9, x = f.x + f.fx * f.leap * left, z = f.z + f.fz * f.leap * left, y = this.game.surface(x, z, 9); m.visible = y > -Infinity && y < 8; m.position.set(x, y + .07, z); m.scale.setScalar(1 + Math.abs(Math.sin(t * 11)) * .22); }
  }
  /** Puts a fishbowl on any trooper who has not got one yet. */
  dress(f: Figure) { if (!this.bowls.has(f)) { this.bowls.add(f); bowl(f); } }
}
void ring;
