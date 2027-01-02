// Draws the torches, the display stands, the grilles, and anything a shop dummy would rather you had not noticed.
import { blink } from './comfort'; import * as THREE from 'three';
import type { Foe, Game, GameEvent, Hero } from './sim';
import type { View } from './view';
import { ball, box, build, C, flat, ring, toon, tube, type Shape } from './ink';
const PI = Math.PI, GOLD = 0xe8b440, BEAM_LONG = 7.5, REACH = 5.6;
const RAYS = 40;
/** The part of the floor a hero can see: the same angle the rules use, cut short by walls and by the end of the building. */
const beam = () => { const g = new THREE.BufferGeometry(), index: number[] = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RAYS + 2) * 3), 3)); for (let i = 0; i < RAYS; i++) index.push(0, i + 1, i + 2); g.setIndex(index); return g; };
const ribbon = (w: number) => new THREE.PlaneGeometry(w, 1, 1, 24).rotateX(-PI / 2).translate(0, 0, .5);
export class Store {
  private torches = new Map<Hero, THREE.Mesh>(); private stands: { root: THREE.Group; halo: THREE.Mesh; cone: THREE.Mesh }[] = []; private grilles: THREE.Group[] = []; private marks = new Map<Foe, THREE.Mesh>(); private lashes = new Map<Foe, { band: THREE.Mesh; line: THREE.Mesh }>(); private linen = flat(0xf0dcae);
  constructor(private view: View, private game: Game) {
    const { shop } = game; if (!shop) return;
    for (const s of shop.stands) { const root = new THREE.Group(), halo = new THREE.Mesh(new THREE.RingGeometry(.62, .8, 32).rotateX(-PI / 2), flat(C.yellow, .95)), cone = new THREE.Mesh(new THREE.CylinderGeometry(.16, .72, 4.4, 24, 1, true).translate(0, 2.2, 0), new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false })); halo.position.y = .05; root.add(halo, cone, build([tube(.56, .6, .1, 0x3a2050, 0, .05), tube(.5, .5, .03, 0xfff1cf, 0, .11), ring(.56, .035, GOLD, 0, .1, 0, [PI / 2, 0, 0]), box(.05, .7, .05, GOLD, -.62, .35, .5), box(.44, .3, .05, 0xfff1cf, -.62, .8, .5, [-.3, .5, 0]), box(.3, .05, .06, C.red, -.61, .84, .52, [-.3, .5, 0])], toon(), .02)); root.position.set(s.x, 0, s.z); view.room.add(root); this.stands.push({ root, halo, cone }); }
    for (const g of shop.gates) { const { c, r, w, d, id } = g.def, along = w >= d, long = Math.max(w, d), o = new THREE.Group(), s: Shape[] = [], n = shop.stands.filter(q => q.id === id).length; for (let i = 0; i <= long * 4; i++) { const a = -long / 2 + i / 4; s.push(along ? box(.055, 2.8, .055, GOLD, a, 1.4, 0) : box(.055, 2.8, .055, GOLD, 0, 1.4, a)); } for (const y of [.1, .75, 1.4, 2.05, 2.75]) s.push(along ? box(long, .07, .08, C.red, 0, y) : box(.08, .07, long, C.red, 0, y)); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .62; s.push(along ? tube(.22, .22, .08, 0xfff1cf, a, 1.7, .1, [PI / 2, 0, 0]) : tube(.22, .22, .08, 0xfff1cf, .1, 1.7, a, [0, 0, PI / 2])); } o.add(build(s, toon(), .02)); const lamps = Array.from({ length: n }, (_, i) => { const a = (i - (n - 1) / 2) * .62, m = new THREE.Mesh(new THREE.CircleGeometry(.15, 18), flat(0x7a3a5a)); m.position.set(along ? a : .15, 1.7, along ? .15 : a); if (!along) m.rotation.y = PI / 2; o.add(m); return m; }); o.userData.lamps = lamps; o.position.set(c + w / 2, 0, r + d / 2); view.room.add(o); this.grilles.push(o); }
  }
  event(e: GameEvent) {
    const { view, linen } = this, { cream, yellow, red, pink, cyan, orange, tin } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)]; if (!this.game.shop) return false;
    switch (e.name) {
      case 'dummyGo': view.word(pick('CLACK CLACK', 'SCRAPE!', 'TIC TIC TIC'), '#e4251b', e.x, e.y + 2.7, e.z, 1.4); return true;
      case 'dummyStop': if (Math.random() < .5) view.word('…', '#fff1cf', e.x, e.y + 2.6, e.z, .9); return true;
      case 'display': view.word(pick('SOLD!', 'VERY CHIC!', 'ON DISPLAY!'), '#ffc81f', e.x, 3.2, e.z, 3); view.chunks(18, [yellow, cream, pink], { ...e, y: 1 }, .5, 1.2); view.jolt(.15); return true;
      case 'grille': view.word('RATTLE-CLANG!', '#e8b440', e.x, 3.4, e.z, 3); view.chunks(10, [yellow, red], { ...e, y: .5 }, .5, 1); view.jolt(.3); return true;
      case 'hatOn': view.word(pick('A PERFECT FIT!', 'SUITS YOU!'), '#6a35b8', e.x, e.y + .9, e.z, 2); return true;
      case 'hatFlap': view.word('SNAP SNAP!', '#6a35b8', e.x, e.y + .7, e.z, 1.4); return true;
      case 'hatPop': view.word('HATS OFF!', '#6a35b8', e.x, e.y + .7, e.z, 2.1); view.chunks(12, [yellow, pink, red], e, .45, 1.1); return true;
      case 'mummyWind': view.word(pick('EXCUSE ME!', 'YOO-HOO!', 'IS THAT WOOL?'), '#8a4fb0', e.x, e.y + 2.6, e.z, 1.7); return true;
      case 'mummyLash': view.word(e.n ? 'GOTCHA!' : 'FWIP!', e.n ? '#e4251b' : '#b08a58', e.x, e.y + 2.4, e.z, 1.9); return true;
      case 'unwrap': view.word(pick('UNRAVELLED!', 'FWUMPF!', 'NO REFUNDS!'), '#b08a58', e.x, e.y + 1.4, e.z, 2.3); view.chunks(22, [linen, linen, cream, pink], e, .6, 1.2); return true;
      default: void cyan; void orange; void tin; return false;
    }
  }
  draw(t: number, dt: number) {
    const { shop, foes, heroes } = this.game; if (!shop) return; void dt;
    for (const h of heroes) {
      let g = this.torches.get(h); if (!g) { g = new THREE.Mesh(beam(), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false })); g.frustumCulled = false; this.view.room.add(g); this.torches.set(h, g); }
      g.visible = !h.down; if (h.down) continue; const p = g.geometry.attributes.position, mid = Math.atan2(h.fx, h.fz), y = Math.max(0, this.game.groundAt(h.x, h.z, h.y)) + .05; p.setXYZ(0, h.x, y, h.z);
      for (let i = 0; i <= RAYS; i++) { const a = mid - PI / 3 + i / RAYS * PI * 2 / 3, x = Math.sin(a), z = Math.cos(a); let d = .3; while (d < BEAM_LONG) { const top = this.game.surface(h.x + x * d, h.z + z * d, h.y + .5); if (top === -Infinity || top > h.y + 1.6) break; d += .12; } p.setXYZ(i + 1, h.x + x * d, y, h.z + z * d); } p.needsUpdate = true; for (const q of [1.5, 3.2]) this.view.lights.shine(h.x + h.fx * q, h.y + 1, h.z + h.fz * q, 2.5, 0xfff2b8, false);
    }
    for (const [h, g] of this.torches) if (!heroes.includes(h)) { this.view.room.remove(g); this.torches.delete(h); }
    shop.stands.forEach((s, i) => { const a = this.stands[i]; a.halo.visible = !s.on; a.halo.scale.setScalar(1 + Math.sin(t * 5 + i) * .1); a.cone.visible = s.on; this.view.lights.shine(s.x, 2.2, s.z, s.on ? 4 : 2.6, s.on ? 0xfff0b0 : 0xffc84a, false); });
    shop.gates.forEach((g, i) => { const o = this.grilles[i], mine = shop.stands.filter(s => s.id === g.def.id); o.position.y = g.k * g.k * 3; o.visible = g.k < 1; (o.userData.lamps as THREE.Mesh[]).forEach((m, q) => (m.material as THREE.MeshBasicMaterial).color.setHex(mine[q].on ? 0xffe27a : 0x7a3a5a)); });
    for (const [f, m] of this.marks) if (!foes.includes(f)) { this.view.room.remove(m); this.marks.delete(f); } for (const [f, q] of this.lashes) if (!foes.includes(f)) { this.view.room.remove(q.band, q.line); this.lashes.delete(f); }
    for (const f of foes) {
      if (f.kind === 'dummy') { let m = this.marks.get(f); if (!m) { m = new THREE.Mesh(new THREE.RingGeometry(.5, .68, 28).rotateX(-PI / 2), flat(C.red, .95)); this.view.room.add(m); this.marks.set(f, m); } m.visible = f.charging && !f.asleep; m.position.set(f.x, f.y + .06, f.z); m.scale.setScalar(1 + Math.abs(Math.sin(t * 12)) * .3); }
      if (f.kind === 'mummy') { let q = this.lashes.get(f); if (!q) { q = { band: new THREE.Mesh(ribbon(.24), this.linen), line: new THREE.Mesh(new THREE.PlaneGeometry(.95, REACH).rotateX(-PI / 2).translate(0, 0, REACH / 2), flat(C.red, .4)) }; this.view.room.add(q.band, q.line); this.lashes.set(f, q); } const yaw = Math.atan2(f.fx, f.fz); q.line.visible = f.warn > 0; q.line.position.set(f.x, f.y + .05, f.z); q.line.rotation.y = yaw; (q.line.material as THREE.MeshBasicMaterial).opacity = f.warn < .3 && blink(t, 40) ? .75 : .35; q.band.visible = f.leap > 0; q.band.position.set(f.x + f.fx * .3, f.y + 1.2, f.z + f.fz * .3); q.band.rotation.y = yaw; let far = REACH; if (f.charging) { const h = heroes.filter(o => !o.down).sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0]; if (h) far = Math.hypot(h.x - f.x, h.z - f.z); } q.band.scale.set(1, 1, far); const p = q.band.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getZ(i) * 14 - t * 26) * .12 * Math.sin(p.getZ(i) * PI)); p.needsUpdate = true; }
    }
  }
}
void ball;
