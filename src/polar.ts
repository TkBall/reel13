// Draws the cold: who is breathing, who is sprouting, the hatches, the snow coming down, and where a snowdrift is about to land.
import * as THREE from 'three';
import type { Foe, Game, GameEvent } from './sim';
import type { View } from './view';
import type { Figure } from './figure';
import { actCrew } from './acting';
import { CREW } from './library';
import { FLOP } from './foes';
import { BREATH, posing, Station } from './station';
import { ball, box, build, C, flat, toon, tube, type Shape } from './ink';
const PI = Math.PI, STEEL = 0x8fa4c4, MOUTH = 1.92, CROWN = 2.24;
const puffGeo = new THREE.SphereGeometry(1, 14, 10), white = flat(0xffffff), rim = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }); puffGeo.userData.keep = true;
/** One warm breath: a little cloud that swells, drifts off to the side and goes. Outlined in ink, because it has to be read against snow. k: 0 to 1 through it. */
export class Breath {
  readonly root = new THREE.Group(); private puffs = [[0, 0, .7], [.2, .09, 1], [.45, .01, .85], [.25, -.1, .72]].map(([a, u, r]) => { const g = new THREE.Group(), p = new THREE.Mesh(puffGeo, white), o = new THREE.Mesh(puffGeo, rim); p.renderOrder = 2; g.add(p, o); this.root.add(g); return { g, o, a, u, r }; });
  set(x: number, y: number, z: number, k: number, big = 1) {
    this.root.visible = k > 0 && k < 1; if (!this.root.visible) return; this.root.position.set(x, y, z); const swell = Math.min(1, k * 3.2) * (k > .72 ? 1 - (k - .72) / .28 : 1) * (.75 + k * .45) * big, out = .3 + k * .42;
    for (const { g, o, a, u, r } of this.puffs) { const s = Math.max(.001, .25 * r * swell), q = out + a * swell; g.scale.setScalar(s); o.scale.setScalar(1 + .045 / s); g.position.set(q * .707, k * .3 + u * swell, -q * .707); }
  }
}
/** The other sign: a pair of leaves, straight up out of the top of the head. k: 0 to 1 out. */
export function sprout(): THREE.Group { const g = new THREE.Group(), l = (s: number): Shape[] => [ball(.2, 0x7fe04a, s * .24, .46, 0, 1.25, .42, .75), box(.34, .02, .03, 0x2f7f2f, s * .24, .55, .0, [0, 0, s * .1])]; g.add(build([tube(.035, .05, .44, 0x4fae3a, 0, .22), ...l(1), ...l(-1), ball(.075, 0xb6ff3a, 0, .5)], toon(), .03)); return g; }
export class Polar {
  private breaths = new Map<object, Breath>(); private actors = new Map<Foe, { fig: Figure; shadow: THREE.Mesh; leaf: THREE.Group; seed: number }>(); private hatches: THREE.Group[] = []; private marks = new Map<Foe, THREE.Mesh>(); private runs = new Map<Foe, THREE.Mesh>(); private snow: THREE.InstancedMesh | null = null; private flakes: number[][] = []; private green = flat(0x7fe04a); private powder = flat(0xf2f8ff); private ice = flat(0xa8e4ff); private time = 0;
  constructor(private view: View, private game: Game) {
    const { station } = game; if (!station) return; const paint = toon();
    for (const q of station.hatches) { const { c, r, w, d, keys } = q.def, along = w >= d, long = Math.max(w, d), o = new THREE.Group(), at = (a: number, y: number, W: number, h: number, t: number, color: number, spin = 0): Shape => along ? box(W, h, t, color, a, y, 0, [0, 0, spin]) : box(t, h, W, color, 0, y, a, [spin, 0, 0]), s = [at(0, 1.5, long, 3, .3, STEEL), at(0, 2.94, long, .16, .42, C.ink), at(0, .1, long, .2, .42, C.ink), at(0, .52, long, .34, .34, C.orange), ...Array.from({ length: Math.round(long * 3) }, (_, i) => at(-long / 2 + .16 + i / 3, .52, .1, .34, .36, C.ink, .5)), at(0, 1.72, long * .92, 1.1, .36, 0x2a3f6a), at(0, 1.5, .05, 3, .38, C.ink), ...[-1, 1].flatMap(k => [.9, 2.6].map(y => at(k * (long / 2 - .14), y, .14, .14, .44, C.cream)))]; o.add(build(s, paint, .022));
      // One little person for each real person it is waiting for
      o.userData.lamps = Array.from({ length: keys }, (_, i) => { const a = (i - (keys - 1) / 2) * .52, m = flat(0x5a6f9a), g = new THREE.Group(), head = new THREE.Mesh(new THREE.CircleGeometry(.14, 18), m), body = new THREE.Mesh(new THREE.CircleGeometry(.21, 18, 0, PI), m); head.position.y = .22; body.position.y = -.24; g.add(head, body); g.position.set(along ? a : .2, 1.76, along ? .2 : a); if (!along) g.rotation.y = PI / 2; o.add(g); return m; }); o.position.set(c + w / 2, 0, r + d / 2); view.room.add(o); this.hatches.push(o); }
    this.snow = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 6, 5), flat(0xffffff), 260); this.snow.frustumCulled = false; view.room.add(this.snow); this.flakes = Array.from({ length: 260 }, () => [Math.random() * (game.level.cols + 12) - 6, Math.random() * 11 - 2, Math.random() * (game.level.rows + 12) - 6, .5 + Math.random()]);
  }
  event(e: GameEvent) {
    const { view, green, powder, ice } = this, { cream, yellow, orange, pink, red } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)]; if (!this.game.station && !this.game.films) return false;
    switch (e.name) {
      case 'podOut': view.word(e.n ? pick('AHA!', 'CAUGHT!', 'VEGETABLE!') : pick('SURPRISE!', 'THANK YOU!', 'NOT GARY!'), e.n ? '#4fae3a' : '#e4251b', e.x, e.y + 3, e.z, 2.9); view.chunks(20, [green, green, yellow, cream], { ...e, y: e.y + 1 }, .55, 1.3); view.jolt(.2); return true;
      case 'podWarn': view.word(pick('HNNNGH!', 'PTT…'), '#4fae3a', e.x, e.y + 2.8, e.z, 1.3); return true;
      case 'podThrow': return true;
      case 'seed': view.word(pick('SPLOP!', 'PLANTED!'), '#4fae3a', e.x, e.y + .9, e.z, 1.7); view.wave(e.x, e.y + .08, e.z, 1.1, 0x7fe04a); view.chunks(9, [green, cream], { ...e, y: e.y + .2 }, .4, .8); return true;
      case 'podBurst': view.word(pick('COLESLAW!', 'SPLAT!', 'FIVE A DAY!'), '#4fae3a', e.x, e.y + 1.6, e.z, 2.5); view.chunks(24, [green, green, pink, yellow], { ...e, y: e.y + .5 }, .6, 1.3); view.jolt(.15); return true;
      case 'faint': view.word(pick('THAT WAS GARY!', 'I’M REAL!', 'OW! HUMAN!'), '#f26b1d', e.x, e.y + 2.6, e.z, 2.8); view.chunks(6, [yellow, cream], { ...e, y: e.y + 1.4 }, .4, .7); return true;
      case 'hatch': view.word('KLUNK-SSSSH!', '#f26b1d', e.x, 3.7, e.z, 3); view.chunks(12, [powder, cream], { ...e, y: .6 }, .5, 1); view.jolt(.3); return true;
      case 'howl': view.word('AWOOOO!', '#2f8fd0', e.x, e.y + 2.3, e.z, 1.9); return true;
      case 'houndDash': view.chunks(6, [powder, ice], { ...e, y: e.y + .2 }, .4, .7); return true;
      case 'slide': { const p = { ...e, y: e.y + .08 }; view.chunks(3, [powder, ice], p, .22, .4); return true; }
      case 'houndSkid': view.word(pick('BONK!', 'YIPE!', 'CLONG!'), '#2f8fd0', e.x, e.y + 1.7, e.z, 1.9); view.chunks(8, [powder, cream], { ...e, y: e.y + .5 }, .4); view.jolt(.15); return true;
      case 'houndDies': view.word(pick('BAD DOG!', 'TINKLE!', 'YIP!'), '#2f8fd0', e.x, e.y + 1.2, e.z, 2.1); view.chunks(18, [ice, powder, ice], e, .5, 1.2); return true;
      case 'plunge': view.word(pick('YIPE-IPE-IPE!', 'SPLOOSH!'), '#2f8fd0', e.x, .5, e.z, 2.3); return true;
      case 'driftUp': view.word(pick('THAT’S NOT SNOW!', 'RRRUMBLE!'), '#6a8fd0', e.x, e.y + 2.9, e.z, 3); view.chunks(20, [powder, powder, cream], { ...e, y: e.y + .6 }, .7, 1.2); view.jolt(.3); return true;
      case 'driftWarn': view.word('HUP…', '#6a8fd0', e.x, e.y + 2.8, e.z, 1.7); return true;
      case 'driftFlop': view.word(pick('FWUMMPH!', 'BELLYFLOP!'), '#6a8fd0', e.x, e.y + 1.5, e.z, 3.1); view.wave(e.x, e.y + .1, e.z, FLOP, 0xffffff); view.chunks(24, [powder, powder, ice], { ...e, y: e.y + .2 }, .8, 1.5); view.jolt(.5); return true;
      case 'driftDies': view.word(pick('SLUSH!', 'POOF!'), '#6a8fd0', e.x, e.y + 1.6, e.z, 2.9); view.chunks(34, [powder, powder, cream, ice], { ...e, y: e.y + .6 }, .9, 1.6); view.jolt(.35); return true;
      default: void orange; void red; return false;
    }
  }
  private breathe(who: object, x: number, y: number, z: number, k: number, big = 1) { let b = this.breaths.get(who); if (!b) { b = new Breath(); this.view.room.add(b.root); this.breaths.set(who, b); } b.set(x, y, z, k, big); }
  draw(t: number, dt: number) {
    const { station, foes, heroes, crew, time } = this.game; if (!station) return; const { room } = this.view; this.time += dt;
    // Real people breathe out every couple of seconds, all of them, and so do you. 88 has nothing to breathe with
    crew.forEach((c, i) => this.breathe(c, c.x, c.y + (c.faint > 0 && !c.free ? .5 : MOUTH), c.z, ((time + i * .77) % BREATH) / 1.25, 1.15)); for (const h of heroes) this.breathe(h, h.x, h.y + MOUTH, h.z, h.down || h.who === 'eight' ? 2 : ((time + 1.1) % (BREATH * 1.3)) / 1.25, .8);
    for (const [w, b] of this.breaths) if (!crew.includes(w as never) && !heroes.includes(w as never)) { room.remove(b.root); this.breaths.delete(w); }
    // And these do not
    for (const [f, a] of this.actors) if (!foes.includes(f) || !posing(f)) { room.remove(a.fig.root, a.shadow, a.leaf); a.fig.dispose(); this.actors.delete(f); }
    for (const f of foes) if (posing(f)) { let a = this.actors.get(f); if (!a) { const p = this.view.player(CREW[Math.floor(f.hx * 3 + f.hz) % 4], .33); a = { fig: p.fig, shadow: p.shadow, leaf: sprout(), seed: f.wander }; room.add(a.leaf); this.actors.set(f, a); } this.view.place({ root: a.fig.root, shadow: a.shadow }, f.x, f.y, f.z, .7, .7, f.y); actCrew(a.fig, t * .3, false, a.seed); const u = Station.leaf(f, time), k = u < 1 ? Math.min(1, Math.sin(u * PI) * 1.9) : 0; a.leaf.visible = k > 0; a.leaf.position.set(f.x, f.y + CROWN, f.z); a.leaf.rotation.set(0, PI / 4, Math.sin(t * 24) * .12); a.leaf.scale.setScalar(Math.max(.01, k * 1.35)); }
    station.hatches.forEach((h, i) => { const o = this.hatches[i], n = crew.filter(c => c.free).length; o.position.y = h.k * h.k * 3.2; o.visible = h.k < 1; (o.userData.lamps as THREE.MeshBasicMaterial[]).forEach((m, q) => m.color.setHex(q < n ? C.yellow : 0x5a6f9a)); });
    for (const map of [this.marks, this.runs]) for (const [f, m] of map) if (!foes.includes(f)) { room.remove(m); map.delete(f); }
    for (const f of foes) {
      if (f.kind === 'drift') { let m = this.marks.get(f); if (!m) { m = new THREE.Mesh(new THREE.RingGeometry(FLOP - .16, FLOP, 40).rotateX(-PI / 2), flat(C.red, .95)); room.add(m); this.marks.set(f, m); } m.visible = f.warn > 0; m.position.set(f.x + f.fx * 1.3, f.y + .06, f.z + f.fz * 1.3); m.scale.setScalar(1 - Math.max(0, f.warn - .35) * .5); }
      if (f.kind === 'hound') { let m = this.runs.get(f); if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(.7, 4.6).rotateX(-PI / 2).translate(0, 0, 2.6), flat(C.red, .4)); room.add(m); this.runs.set(f, m); } m.visible = f.warn > 0; m.position.set(f.x, f.y + .05, f.z); m.rotation.y = Math.atan2(f.fx, f.fz); }
    }
    const M = new THREE.Matrix4(); this.flakes.forEach((q, i) => { q[1] -= q[3] * 1.1 * dt; q[0] += Math.sin(t * .8 + i) * .4 * dt - .35 * dt; if (q[1] < -2.5) q[1] = 8.5; if (q[0] < -6) q[0] += this.game.level.cols + 12; M.makeTranslation(q[0], q[1], q[2]); this.snow!.setMatrixAt(i, M); }); this.snow!.instanceMatrix.needsUpdate = true;
  }
}
