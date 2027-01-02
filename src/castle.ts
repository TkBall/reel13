// Draws the coils, the lightning, and whatever the lightning is doing to everybody.
import { blink, comfort } from './comfort'; import * as THREE from 'three';
import type { Dir } from './level';
import type { Foe, Game, GameEvent } from './sim';
import type { View } from './view';
import { ball, box, build, C, flat, glass, ring, toon, tube, type Shape } from './ink';
import { ward } from './foes';
import { WAIST } from './storm';
const PI = Math.PI, BRASS = 0xe8b440, COPPER = 0xd9703a, VIOLET = 0x9a6cff, IRON = 0x4a3f73;
/** A bell jar to put over somebody. */
export function jar(r: number, y: number, h: number) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 14, 0, PI * 2, 0, PI / 2).translate(0, h - r, 0), glass()), w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h - r, 32, 1, true).translate(0, (h - r) / 2, 0), m.material); m.renderOrder = w.renderOrder = 3; g.add(m, w); g.position.y = y; return g; }
const coilBase = (kind: 'source' | 'coil' | 'socket'): Shape[] => kind === 'socket' ? [box(.86, .16, .86, IRON, 0, .08), box(.6, 1.5, .6, 0x6a5fa0, 0, .85), box(.68, .1, .68, BRASS, 0, 1.6), box(.68, .1, .68, BRASS, 0, .2), tube(.24, .34, .16, COPPER, 0, 1.72)]
  : [tube(.4, .46, .16, IRON, 0, .08), tube(.34, .38, .1, BRASS, 0, .2), ...(kind === 'source' ? [box(.62, .3, .62, C.red, 0, .36), ...[-1, 1].map(s => ball(.06, 0xffe88a, s * .2, .4, .32))] : []), tube(.16, .2, 1.05, IRON, 0, .8), ...Array.from({ length: 8 }, (_, i) => ring(.205, .034, COPPER, 0, .46 + i * .115, 0, [PI / 2, 0, 0])), tube(.13, .13, .1, 0xfff1cf, 0, 1.4)];
/** The part that turns: a brass ball, and a horn that says which way. */
const head = (kind: 'source' | 'coil'): Shape[] => { const c = kind === 'source' ? C.red : C.yellow; return [ball(.3, kind === 'source' ? BRASS : 0xd8dff0, 0, .24, 0, 1, .82, 1), ring(.34, .05, c, 0, .24, 0, [PI / 2, 0, 0]), tube(.1, .2, .34, c, 0, .24, .42, [PI / 2, 0, 0]), tube(.18, .1, .12, c, 0, .24, .62, [PI / 2, 0, 0]), ...(kind === 'source' ? [tube(.02, .03, .8, C.chrome, 0, .8), ball(.07, C.red, 0, 1.24)] : [ball(.08, c, 0, .54)])]; };
const YAW: Record<Dir, number> = { v: 0, '>': PI / 2, '^': PI, '<': -PI / 2 };
interface Prop { root: THREE.Group; paint: THREE.ShaderMaterial; top: THREE.Object3D | null; yaw: number; lamp: THREE.Mesh | null; arrow: THREE.Mesh | null }

export class Castle {
  private coils: Prop[] = []; private gates: THREE.Object3D[] = []; private bolts: THREE.Mesh[] = []; private wire = new THREE.CylinderGeometry(1, 1, 1, 6).rotateX(PI / 2); private halo = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }); private glow = flat(0x59f0ff); private core = flat(0xffffff); private floor = flat(0x8ff0e6, .3); private pools: THREE.Mesh[] = [];
  private jars = new Map<Foe, THREE.Group>(); private links = new Map<Foe, { bubble: THREE.Mesh; mat: THREE.MeshBasicMaterial }>(); private violet = flat(VIOLET); private pinkish = flat(0xff8fb0); private thread: THREE.Mesh[] = [];
  constructor(private view: View, private game: Game) {
    const { storm } = game; if (!storm) return;
    for (const q of storm.coils) { const paint = toon(), root = new THREE.Group(), kind = q.def.kind; root.position.set(q.x, q.y, q.z); root.add(build(coilBase(kind), paint, .02)); let top: THREE.Object3D | null = null, lamp: THREE.Mesh | null = null, arrow: THREE.Mesh | null = null;
      if (kind === 'socket') { lamp = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), flat(0x5a4a8a)); lamp.position.set(0, 1.94, 0); const rim = new THREE.Mesh(lamp.geometry, this.halo); rim.scale.setScalar(1.18); lamp.add(rim); root.add(lamp); const [dx, dz] = { '^': [0, -1], v: [0, 1], '<': [-1, 0], '>': [1, 0] }[q.dir]; const face = build([tube(.24, .24, .1, BRASS, 0, 0, 0, [PI / 2, 0, 0]), ...[-.08, .08].map(x => box(.05, .16, .12, C.ink, x, 0, .02))], paint, .015); face.position.set(dx * .32, WAIST + .2, dz * .32); face.rotation.y = Math.atan2(dx, dz); root.add(face); }
      else { top = build(head(kind), paint, .02); top.position.y = 1.42; top.rotation.y = YAW[q.dir]; root.add(top); if (!q.def.fixed) { const s = new THREE.Shape([[-.13, .56], [.13, .56], [.13, .78], [.28, .78], [0, 1.06], [-.28, .78], [-.13, .78]].map(([x, y]) => new THREE.Vector2(x, y))); arrow = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(PI / 2), flat(C.yellow, .95)); (arrow.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide; arrow.position.y = .04; root.add(arrow); } }
      view.room.add(root); this.coils.push({ root, paint, top, yaw: YAW[q.dir], lamp, arrow }); }
    for (const g of storm.gates) { const { c, r, w, d } = g.def, rise = g.from === -Infinity, s: Shape[] = []; if (rise) { for (let i = 0; i < w * 3; i++) s.push(box(.31, .16, d - .06, i % 2 ? 0xb8703a : 0xa05f30, -w / 2 + .167 + i / 3, -.08)); for (const e of [-1, 1]) s.push(box(w, .2, .1, IRON, 0, -.08, e * (d / 2 - .1))); }
      else { const long = Math.max(w, d), bar = (x: number, y: number, a: number, h: number) => w >= d ? box(a, h, .12, IRON, x, y) : box(.12, h, a, IRON, 0, y, x); for (let i = 0; i < long * 4; i++) { const x = -long / 2 + .125 + i / 4; s.push(bar(x, 1.15, .09, 2.3)); s.push(w >= d ? tube(0, .06, .16, C.yellow, x, 2.36, 0, [0, 0, 0], 6) : tube(0, .06, .16, C.yellow, 0, 2.36, x, [0, 0, 0], 6)); } for (const y of [.35, 1, 1.65, 2.2]) s.push(bar(0, y, long, .1)); }
      const o = new THREE.Group(); o.add(build(s, toon(!rise), .02)); o.position.set(c + w / 2, rise ? -9 : 0, r + d / 2); view.room.add(o); this.gates.push(o); }
  }
  private seg(n: number, a: THREE.Vector3, b: THREE.Vector3, w: number, m: THREE.Material, store = this.bolts) { const o = store[n] ??= new THREE.Mesh(this.wire, m); o.material = m; if (!o.parent) this.view.room.add(o); o.visible = true; o.position.copy(a).lerp(b, .5); o.scale.set(w, w, a.distanceTo(b)); o.lookAt(b); }
  event(e: GameEvent) {
    const { view } = this, { cream, red, yellow, orange, tin, ink, cyan, pink } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
    switch (e.name) {
      case 'coilTurn': view.word('KER-CHUNK!', '#2b7c8c', e.x, e.y + 3, e.z, 1.7); view.chunks(4, [cyan, cream], { ...e, y: e.y + 1.6 }, .35, .6); return true;
      case 'power': view.word('BZZZAAARK!', '#f26b1d', e.x, e.y + 3.2, e.z, 3); view.chunks(16, [cyan, yellow, cream], { ...e, y: e.y + 1.8 }, .5, 1.1); view.wave(e.x, e.y + .1, e.z, 2, C.cyan); view.jolt(.3); return true;
      case 'gateOpen': view.word(e.n ? 'CREEEAK-THUD!' : 'RATTLE-CLANG!', '#6a35b8', e.x, e.y + 2.4, e.z, 2.6); view.chunks(8, [tin, cream], { ...e, y: e.y + .3 }, .5, .7); return true;
      case 'shock': view.word(pick('YEEOWCH!', 'ZZZAPP!', 'FRIZZLE!'), '#59b8ff', e.x, e.y + 3.2, e.z, 2.3); view.chunks(10, [cyan, cream, yellow], { ...e, y: e.y + .8 }, .45, 1); return true;
      case 'stormWarn': view.word('CRACKLE…', '#2b7c8c', e.x, e.y + 3.3, e.z, 1.5); return true;
      case 'alive': view.word(pick('HE’S AWAKE!', 'HUUURGH!', 'UP AND AT ’EM!'), '#59b8ff', e.x, e.y + 2.8, e.z, 2.6); view.chunks(12, [cyan, yellow], { ...e, y: e.y + 1 }, .45, 1); view.jolt(.2); return true;
      case 'stitchWarn': view.word('HURRR', '#6a35b8', e.x, e.y + 2.7, e.z, 1.3); return true;
      case 'stitchSlam': view.word(pick('WHUMP!', 'SPLODGE!', 'THWOMP!'), '#e4251b', e.x, e.y + 1.4, e.z, 2.1); view.wave(e.x, e.y + .06, e.z, 1.3, C.cream); view.chunks(6, [cream], { ...e, y: e.y + .1 }, .35, .6); view.jolt(.22); return true;
      case 'unstitch': view.word(pick('RRRIP!', 'UNRAVELLED!', 'BITS!'), '#6a35b8', e.x, e.y + 1.3, e.z, 2.3); view.chunks(16, [this.pinkish, this.violet, orange, ink, cream], e, .85, 1.1); view.jolt(.18); return true;
      case 'batWake': view.word('SKREEE!', '#6a35b8', e.x, e.y + 1.1, e.z, 1.2); return true;
      case 'batDive': view.word('FWIP!', '#e4251b', e.x, e.y + 1, e.z, 1.3); return true;
      case 'brainWarn': view.word('HMMMM…', '#ff5fa8', e.x, e.y + 2.4, e.z, 1.6); return true;
      case 'thought': view.word('AN IDEA!', '#ff5fa8', e.x, e.y + 2.3, e.z, 1.7); return true;
      case 'shatter': view.word(pick('SMASH!', 'KER-TINKLE!'), '#2b7c8c', e.x, e.y + 1.5, e.z, 2.4); view.chunks(18, [cyan, this.pinkish, cream, yellow], e, .6, 1.1); view.jolt(.2); return true;
      case 'splat': if (!this.game.storm) return false; view.word(pick('POIF!', 'EEP!', 'SPLIP!'), '#6a35b8', e.x, e.y + .6, e.z, 1.6); view.chunks(10, [this.violet, pink, red], e, .5); return true;
      default: return false;
    }
  }
  draw(t: number, dt: number) {
    const { storm, foes } = this.game; if (!storm) return; const wait = storm.wait;
    storm.coils.forEach((q, i) => { const a = this.coils[i], use = !q.def.fixed && q.def.kind !== 'socket'; let d = YAW[q.dir] - a.yaw; d -= Math.round(d / (PI * 2)) * PI * 2; a.yaw += d * Math.min(1, dt * 12); if (a.top) { a.top.rotation.y = a.yaw; a.top.position.y = 1.42 + (q.lit ? Math.sin(t * 50 + i) * .012 : 0); } if (a.arrow) { a.arrow.rotation.y = a.yaw; (a.arrow.material as THREE.MeshBasicMaterial).opacity = .55 + Math.sin(t * 5 + i) * .35; }
      const f = a.paint.uniforms.uFlash.value; if (q.lit && (!comfort.flashes || Math.random() < .25)) f.set(.6, 1, 1, .35); else if (q.def.kind === 'source' && wait > 0 && wait < .6) f.set(.6, 1, 1, blink(t, 50) ? .5 : 0); else f.set(1, 1, 1, use && Math.sin(t * 5) > .75 ? .3 : 0);
      if (q.on) this.view.lights.shine(q.x, q.y + 2, q.z, 2.8, 0xa8ff88); if (a.lamp) { const m = a.lamp.material as THREE.MeshBasicMaterial; m.color.setHex(q.on ? 0x9aff6a : q.full > 0 ? (blink(t, 40) ? 0xffffff : 0x59f0ff) : 0x5a4a8a); a.lamp.scale.setScalar(q.on ? 1.15 + Math.sin(t * 6) * .05 : 1 + q.full * .4); } });
    storm.gates.forEach((g, i) => { const o = this.gates[i], k = g.k * g.k * (3 - 2 * g.k); if (g.from === -Infinity) { o.visible = g.on; o.position.y = g.def.to + (k - 1) * 3; o.rotation.x = (1 - k) * .5; } else { o.position.y = -2.42 * k; o.visible = g.k < 1; } });
    // The bolts: a jagged one round a straight one, so you can always see exactly where it is
    let n = 0; storm.bolts.forEach((b, i) => { const a = new THREE.Vector3(b.x, b.y + .24, b.z), z = new THREE.Vector3(b.tx, b.y + .24, b.tz), l = a.distanceTo(z); this.seg(n++, a, z, .13, this.halo); this.seg(n++, a, z, .075, this.glow); this.seg(n++, a, z, .035, this.core); const k = Math.max(3, Math.ceil(l * 1.1)); let p = a; for (let q = 1; q <= k; q++) { const e = a.clone().lerp(z, q / k); if (q < k) e.add(new THREE.Vector3((Math.random() - .5) * .42, (Math.random() - .5) * .5, (Math.random() - .5) * .42)); this.seg(n++, p, e, .03, q % 2 ? this.glow : this.core); p = e; }
      for (let q = 1; q < l; q += 2.4) this.view.lights.shine(a.x + (z.x - a.x) * q / l, b.y + .3, a.z + (z.z - a.z) * q / l, 2.9, 0x9ff4ff); const pool = this.pools[i] ??= new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), this.floor); if (!pool.parent) this.view.room.add(pool); pool.visible = true; pool.position.set((b.x + b.tx) / 2, b.y - WAIST + .03, (b.z + b.tz) / 2); pool.scale.set(b.x === b.tx ? .64 : l, 1, b.x === b.tx ? l : .64); if (Math.random() < .5) this.view.chunks(1, [this.glow, this.core], { x: b.tx, y: b.y + .2, z: b.tz }, .25, .5); });
    for (let i = storm.bolts.length; i < this.pools.length; i++) this.pools[i].visible = false; for (; n < this.bolts.length; n++) this.bolts[n].visible = false; this.floor.opacity = .22 + Math.sin(t * 30) * .06;
    // Who is under glass, and who is being thought about
    for (const [f, j] of this.jars) if (!foes.includes(f)) { this.view.room.remove(j); this.jars.delete(f); } for (const [f, l] of this.links) if (!foes.includes(f)) { this.view.room.remove(l.bubble); this.links.delete(f); }
    let m = 0; for (const f of foes) {
      if (f.kind === 'brain') { let j = this.jars.get(f); if (!j) { j = jar(.33, .62, .62); j.scale.setScalar(1); const g = new THREE.Group(); g.add(j); g.scale.setScalar(1.2); this.view.room.add(g); this.jars.set(f, j = g); } j.position.set(f.x, f.y, f.z); const w = ward(this.game, f); if (w) { const a = new THREE.Vector3(f.x, f.y + 1.5, f.z), z = new THREE.Vector3(w.x, w.y + 1.3, w.z); let p = a; for (let q = 1; q <= 7; q++) { const e = a.clone().lerp(z, q / 7); if (q < 7) e.y += Math.sin(q * 1.3 - t * 12) * .14; this.seg(m++, p, e, .05, q % 2 ? this.violet : this.pinkish, this.thread); p = e; } } }
      if (f.kind === 'bat' && f.asleep) { const at = new THREE.Vector3(f.x, f.y + 2.55, f.z); this.seg(m++, at, at.clone().setY(at.y + 12), .02, this.view.mats.ink, this.thread); }   // the budget did not stretch to a ceiling
      if (f.kind === 'stitch') { let l = this.links.get(f); if (!l) { const mat = flat(VIOLET, .3), bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat); bubble.add(new THREE.Mesh(new THREE.TorusGeometry(1, .035, 6, 36).rotateY(PI / 4), this.pinkish)); this.view.room.add(bubble); this.links.set(f, l = { bubble, mat }); } l.bubble.visible = f.guard > 0; l.bubble.position.set(f.x, f.y + 1.05, f.z); l.bubble.scale.set(.95, 1.25, .95).multiplyScalar(1 + Math.sin(t * 7) * .03); if (f.charge > 0 && Math.random() < .5) this.view.chunks(1, [this.glow, this.core], { x: f.x, y: f.y + 1 + Math.random(), z: f.z }, .28, .5); }
    } for (; m < this.thread.length; m++) this.thread[m].visible = false;
  }
}
