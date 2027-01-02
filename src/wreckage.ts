// Draws the scenery that can be broken: the glint that gives it away, what is left of it, and what the prizes look like on.
import * as THREE from 'three';
import { comfort } from './comfort';
import { BANG, FUSE, WASH, type Perk } from './scenery';
import type { Game, GameEvent, Hero } from './sim';
import type { View } from './view';
import { beamMaterial, box, build, C, flat, soft, toon, tube, type Shape } from './ink';
export const PERK_LOOK: Record<Perk, { name: string; color: number }> = { pop: { name: 'Fizzy pop', color: 0xff6fa0 }, padding: { name: 'Padding', color: 0x59b8ff }, double: { name: 'Double feature', color: 0xffc81f } };
const WORDS: Record<string, string[]> = { flamingo: ['PLINK!', 'HONK!', 'OH, DEBORAH!'], postbox: ['SPECIAL DELIVERY!', 'FIRST CLASS!'], chimney: ['CRUMBLE!', 'HO HO NO!'], board: ['KRAK!', 'WIPE-OUT!'], lilo: ['PFFFFFFT!', 'THBBBT!'], duck: ['SQUEEEAK!', 'QUACK!'] };
const BITS: Record<string, number[]> = { flamingo: [0xff6fae, 0xff9fca, C.ink], postbox: [C.red, C.cream, C.cream], chimney: [0xb8503a, 0x8f3f2a, C.cream], board: [0x8ff0e6, C.chrome], lilo: [0xff6fae, C.cream], duck: [C.yellow, C.orange] };
/** A four-pointed twinkle. */
function twinkle() { const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = 128; g.translate(64, 64); for (const [k, f] of [[1, '#1a1030'], [.8, '#ffffff']] as const) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = (i % 2 ? 13 : 60) * k + (k === 1 ? 2 : 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = f; g.fill(); } return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }); }
const STUMP: Record<string, () => Shape[]> = { postbox: () => [tube(.05, .06, .34, C.cream, 0, .17, 0, [0, 0, .12])], flamingo: () => [tube(.012, .012, .2, C.ink, -.05, .1), tube(.012, .012, .16, C.ink, .06, .08, 0, [0, 0, .3])], hydrant: () => [tube(.17, .2, .14, C.red, 0, .07), tube(.11, .11, .04, C.ink, 0, .15)], chimney: () => [box(.5, .3, .5, 0xb8503a, 0, .15), box(.2, .2, .22, 0x8f3f2a, .1, .36, .08, [0, .5, 0])] };
const cushions = (): Shape[] => [soft(.5, .44, .16, 0x59b8ff, 0, 0, .3), soft(.5, .44, .16, 0x59b8ff, 0, 0, -.3), box(.06, .46, .18, C.cream, 0, 0, .3), box(.06, .46, .18, C.cream, 0, 0, -.3), tube(.34, .34, .07, C.cream, 0, .02, 0, [0, 0, 0], 20)];

export class Wreckage {
  private glints: THREE.Sprite[] = []; private stumps: (THREE.Object3D | null)[] = []; private jets: { o: THREE.Group; column: THREE.Mesh }[] = []; private warn = new Map<number, THREE.Mesh>(); private pads = new Map<Hero, THREE.Object3D>(); private rings = new Map<Hero, THREE.Mesh>();
  private water = flat(0x9fe4f8); private fizz = flat(0xffb0cc); private inks = new Map<number, THREE.Material>();
  constructor(private view: View, private game: Game) {
    const { things } = game.scenery, paint = toon(false, .5); if (!things.length) return; const star = twinkle();
    things.forEach(t => {
      if (!view.props[t.prop]) throw new Error(`Scene "${game.level.def.name}": the ${t.kind} that breaks has not been built`);
      const s = new THREE.Sprite(star); s.renderOrder = 4; s.position.set(t.x, t.y + t.tall + .1, t.z); view.room.add(s); this.glints.push(s);
      const stump = STUMP[t.kind] ? build(STUMP[t.kind](), paint, .02) : null; if (stump) { stump.position.set(t.x, t.y, t.z); stump.visible = false; view.room.add(stump); } this.stumps.push(stump);
    });
  }
  private ink(c: number) { let m = this.inks.get(c); if (!m) this.inks.set(c, m = flat(c)); return m; }
  event(e: GameEvent): boolean {
    const { view } = this, { cream, yellow, orange, red } = view.mats, pick = (w: string[]) => w[Math.floor(Math.random() * w.length)];
    switch (e.name) {
      case 'bust': { const kind = this.game.level.def.props[e.n].kind; view.word(pick(WORDS[kind]), '#ff5fa8', e.x, e.y + 1.5, e.z, 2.2); view.chunks(16, BITS[kind].map(c => this.ink(c)), e, .5, 1); view.jolt(.1); return true; }
      case 'sizzle': view.word('SSSSIZZLE!', '#f26b1d', e.x, e.y + 1.6, e.z, 2.2); return true;
      case 'gush': view.word('FWOOOOSH!', '#2b7c8c', e.x, e.y + 2.6, e.z, 3); view.wave(e.x, .08, e.z, WASH, 0x9fe4f8); view.chunks(18, [this.water, cream, red], e, .55, 1.3); view.jolt(.2); return true;
      case 'perk': view.word(['FIZZY POP!', 'STUNT PADDING!', 'DOUBLE FEATURE!'][e.n], ['#ff5fa8', '#2f8fd0', '#f26b1d'][e.n], e.x, e.y + 3, e.z, 3); view.chunks(14, [yellow, cream, orange], { ...e, y: e.y + .7 }, .4, .9); return true;
      case 'padded': view.word('BOINNNG!', '#2f8fd0', e.x, e.y + 2.8, e.z, 2.4); view.chunks(18, [cream, cream, this.ink(0x59b8ff)], { ...e, y: e.y + .8 }, .4, 1.1); view.jolt(.15); return true;
      default: return false;
    }
  }
  draw(t: number) {
    const { view, game } = this, { room } = view;
    let wet = 0; game.scenery.things.forEach((q, i) => {
      const o = view.props[q.prop], k = q.fuse > 0 ? 1 - q.fuse / FUSE : 0, s = this.glints[i]; o.visible = !q.gone; if (this.stumps[i]) this.stumps[i]!.visible = q.gone; o.rotation.z = q.shake > 0 ? Math.sin(t * 60) * .14 : k > 0 ? Math.sin(t * 70) * .07 : 0; o.scale.setScalar(1 + k * .25);
      // Twinkles in turn, so that the eye is always drawn to another one. Anyone who would rather nothing flashed gets a steady one
      const u = (t + i * 1.37) % 2.6 / .75, size = q.gone || q.fuse > 0 ? 0 : comfort.flashes ? u < 1 ? Math.sin(u * Math.PI) * .95 : 0 : .45; s.visible = size > .02; s.scale.setScalar(size); s.material.rotation = 0;
      let m = this.warn.get(i); if (q.fuse > 0 && !m) { m = new THREE.Mesh(new THREE.RingGeometry(BANG - .14, BANG, 44).rotateX(-Math.PI / 2), flat(C.red, .95)); m.position.set(q.x, q.y + .06, q.z); room.add(m); this.warn.set(i, m); } if (m) m.visible = q.fuse > 0; if (q.fuse > 0) view.lights.shine(q.x, q.y + 1, q.z, 2 + k * 2.4, 0xff9a50);
      if (q.water > 0) { let j = this.jets[wet]; if (!j) { const g = new THREE.Group(), column = new THREE.Mesh(new THREE.CylinderGeometry(.34, .14, 1, 16, 1, true).translate(0, .5, 0), beamMaterial(0x9fe4f8, .5)), pool = new THREE.Mesh(new THREE.CircleGeometry(WASH, 40).rotateX(-Math.PI / 2), flat(0x6fc8f0, .34)); pool.position.y = .03; g.add(column, pool); room.add(g); this.jets[wet] = j = { o: g, column }; } j.o.visible = true; j.o.position.set(q.x, q.y, q.z); j.column.scale.y = 2.6 * Math.min(1, q.water) + Math.sin(t * 17) * .12; if (Math.random() < .7) view.chunks(1, [this.water, view.mats.cream], { x: q.x, y: q.y + 2.4 * Math.min(1, q.water), z: q.z }, .34, .7); wet++; }
    }); for (let i = wet; i < this.jets.length; i++) this.jets[i].o.visible = false;
    for (const h of game.heroes) {
      const on = (Object.keys(h.perks) as Perk[]).filter(k => h.perks[k] > 0), last = on.length ? Math.min(...on.map(k => h.perks[k])) : 0; let r = this.rings.get(h), p = this.pads.get(h);
      if (on.length && !r) { r = new THREE.Mesh(new THREE.RingGeometry(.48, .64, 32).rotateX(-Math.PI / 2), flat(C.yellow, .95)); room.add(r); this.rings.set(h, r); }
      // Shrinks away as it runs out
      if (r) { r.visible = on.length > 0 && !h.down; if (on.length) { (r.material as THREE.MeshBasicMaterial).color.setHex(PERK_LOOK[on[Math.floor(t * 2) % on.length]].color); const y = game.groundAt(h.x, h.z, h.y); r.visible &&= y > -Infinity; r.position.set(h.x, y + .05, h.z); r.scale.setScalar(.55 + .55 * Math.min(1, last / 4)); } }
      if (h.perks.padding > 0 && !p) { p = new THREE.Group(); p.add(build(cushions(), toon(false, .85), .02)); room.add(p); this.pads.set(h, p); } if (p) { p.visible = h.perks.padding > 0 && !h.down; p.position.set(h.x, h.y + 1.02, h.z); p.rotation.y = Math.atan2(h.fx, h.fz); }
      if (h.perks.pop > 0 && Math.hypot(h.vx, h.vz) > 2 && Math.random() < .5) view.chunks(1, [this.fizz, view.mats.cream], { x: h.x - h.fx * .3, y: h.y + .3, z: h.z - h.fz * .3 }, .26, .3);
    }
    for (const map of [this.rings, this.pads] as Map<Hero, THREE.Object3D>[]) for (const [h, o] of map) if (!game.heroes.includes(h)) { room.remove(o); map.delete(h); }
  }
}

