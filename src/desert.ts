// Draws the ground that will not stay put: thin sand, rockfalls, flying venom and the wind.
import * as THREE from 'three';
import { DIRS } from './level';
import type { Game, GameEvent, Lob } from './sim';
import type { View } from './view';
import { ball, box, build, C, flat, toon, type Shape } from './ink';

const ROCK = [0xc8553a, 0xd97a45, 0xb0452f], THICK = .34;
/** A slab of thin sand. The hairlines are the warning; the wide cracks are the last one. */
function slab(cracked: boolean, seed: number): Shape[] {
  const line = (x: number, z: number, len: number, a: number, w: number) => box(len, .016, w, cracked ? C.ink : 0xc98a3c, x, .006, z, [0, a, 0]), k = cracked ? .075 : .03, s = seed * 1.7;
  return [...(cracked ? [] : [box(1, THICK, 1, seed % 2 ? 0xffe9b4 : 0xffe2a0, 0, -THICK / 2, 0)]), line(.12, .05, .74, s, k), line(-.2, .18, .5, s + 1.2, k * .8), line(.18, -.26, .46, s + 2.2, k * .8), ...(cracked ? [line(-.24, -.28, .5, s + .5, k * .6), line(.32, .3, .36, s + 2.8, k * .6)] : [])];
}
interface Cell { o: THREE.Object3D; cracks: THREE.Object3D; v: number; gone: boolean; home: number; low: number; c: number; r: number; i: number; p: number }

export class Desert {
  private cells: Cell[] = []; private rocks: THREE.Object3D[] = []; private globs = new Map<Lob, { glob: THREE.Mesh; ring: THREE.Mesh; fill: THREE.Mesh }>(); private streaks: THREE.Mesh[] = []; private blowing = 0; private cry = 2;
  readonly slime = flat(0xb6ff3a); private berry = flat(0xff4f86); private rock = flat(0xb8785a); private lunar = flat(0x8f84b8); private white = flat(C.cream); private sprig = flat(0x6fc84a); private iron = flat(0x3a3458); private dust = flat(0xffe2a0); private rust = flat(0xc8553a);
  constructor(private view: View, private game: Game) {
    const { level, sand } = game, slabs = [0, 1, 2, 3].map(i => build(slab(false, i), view.set, 0)), cracks = [0, 1, 2, 3].map(i => build(slab(true, i), view.set, 0));
    sand.patches.forEach((patch, p) => patch.cells.forEach((q, i) => {
      const k = (q.c * 3 + q.r * 5) % 4, o = new THREE.Group(), body = slabs[k].clone(), lines = cracks[k].clone(); o.add(body, lines); lines.visible = false; o.position.set(q.c + .5, level.heights[q.r][q.c], q.r + .5); view.room.add(o);
      this.cells.push({ o, cracks: lines, v: 0, gone: false, home: o.position.y, low: level.under[q.r][q.c]!, c: q.c, r: q.r, i, p });
    }));
    for (const g of level.def.plugs) {
      const parts: Shape[] = []; for (let r = g.r; r < g.r + g.d; r++) for (let c = g.c; c < g.c + g.w; c++) { const top = level.heights[r][c], n = Math.ceil((top - g.to) / .8); for (let i = 0; i < n; i++) { const a = (c * 5 + r * 3 + i * 7) % 6; parts.push(box(.98 - i % 2 * .1, .9, .98 - (i + 1) % 2 * .1, ROCK[(i + a) % 3], c + .5, g.to + .42 + i * .8, r + .5, [a * .05 - .12, a * .12 - .3, .08 - a * .03])); } parts.push(ball(.3, ROCK[1], c + .2, top - .05, r + .6, 1.3, .8, 1), ball(.2, ROCK[0], c + .75, top, r + .3)); }
      const o = build(parts, toon(), .03); view.room.add(o); this.rocks.push(o);
    }
    if (level.def.gusts) for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(level.def.gusts.dir === '<' || level.def.gusts.dir === '>' ? 2.6 : .05, .03, level.def.gusts.dir === '<' || level.def.gusts.dir === '>' ? .05 : 2.6), flat(C.cream, .7)); m.visible = false; m.position.set(Math.random() * level.cols, .5 + Math.random() * 3, Math.random() * level.rows); view.room.add(m); this.streaks.push(m); }
  }
  event(e: GameEvent) {
    const { view, dust, rust, slime } = this, { cream, yellow, orange, ink } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
    switch (e.name) {
      case 'crack': view.word('KRIK!', '#f26b1d', e.x, e.y + 1.3, e.z, 1.3); view.chunks(5, [dust, cream], { ...e, y: e.y + .1 }, .3, .5); return true;
      case 'cavein': view.word('FWUMP!', '#f26b1d', e.x, e.y + 1.4, e.z, 2.6); view.jolt(.4); view.chunks(14, [dust, rust], e, .8, 1); return true;
      case 'refill': view.chunks(9, [dust, cream], { ...e, y: .3 }, .5, .6); return true;
      case 'dynamite': view.word('KA-BLAM!', '#e4251b', e.x, e.y + 2.4, e.z, 4); view.wave(e.x, e.y + .2, e.z, 3.4, C.yellow); view.wave(e.x, e.y + .3, e.z, 2.3, C.cream); view.chunks(34, [rust, rust, orange, ink, yellow], { ...e, y: e.y + 1 }, 1.6, 1.8); view.jolt(.8); return true;
      case 'gust': view.word('WHOOOOSH!', '#2b7c8c', e.x, e.y + 3.1, e.z, 2.6); this.blowing = 4.4; return true;
      case 'chitter': view.word('CHK-CHK!', '#6a35b8', e.x, e.y + 1.8, e.z, 1.2); return true;
      case 'lunge': view.word(pick('SNAP!', 'CHOMP!'), '#e4251b', e.x, e.y + 1.4, e.z, 1.4); return true;
      case 'burst': view.word('SURPRISE!', '#f26b1d', e.x, e.y + 1.9, e.z, 1.9); view.chunks(14, [dust, rust], { ...e, y: e.y + .2 }, .6, 1); view.jolt(.12); return true;
      case 'squish': view.word(pick('SQUISH!', 'KRUNCH!', 'SPLORT!'), '#6a35b8', e.x, e.y + 1, e.z, 2); view.chunks(15, [slime, rust, slime], e, .8); view.jolt(.14); return true;
      case 'stingWarn': view.word('HSSSS', '#4fae3a', e.x, e.y + 2.4, e.z, 1.2); return true;
      case 'acid': view.word('SIZZLE!', '#4fae3a', e.x, e.y + .8, e.z, 1.7); view.wave(e.x, e.y + .08, e.z, 1.1, 0xb6ff3a); view.chunks(10, [slime, cream], { ...e, y: e.y + .2 }, .5, .7); return true;
      case 'poof': view.word('POOF!', '#fff1cf', e.x, e.y + .9, e.z, 1.3); view.chunks(9, [slime, yellow, dust], e, .5, .8); return true;
      default: return false;
    }
  }
  draw(t: number, dt: number) {
    const { game, view } = this, { sand } = game;
    for (const q of this.cells) {
      const patch = sand.patches[q.p], cell = patch.cells[q.i], shaking = patch.cracked && !cell.gone; q.cracks.visible = patch.cracked && !cell.gone; if (cell.gone && !q.gone && Math.random() < .5) view.chunks(1, [this.dust], { x: q.c + .5, y: q.home, z: q.r + .5 }, .5, .4);
      if (!cell.gone && q.gone) { q.v = 0; q.o.visible = true; q.o.position.y = q.low - .1; } q.gone = cell.gone;
      if (cell.gone) { if (!q.o.visible) continue; q.v += 26 * dt; q.o.position.y -= q.v * dt; q.o.rotation.x += dt * (1 + q.i % 3); q.o.rotation.z += dt * (q.i % 5 - 2); if (q.o.position.y < q.low - .1) { q.o.visible = false; view.chunks(1, [this.dust], { x: q.c + .5, y: q.low + .1, z: q.r + .5 }, .7, .3); } continue; }
      q.o.rotation.set(0, 0, 0); const rest = q.home - (shaking ? .03 + Math.abs(Math.sin(t * 31 + q.i * 2.1)) * .05 : 0); q.o.position.y = q.o.position.y < rest - .06 ? Math.min(rest, q.o.position.y + 5 * dt) : rest;
    }
    game.level.def.plugs.forEach((p, i) => { this.rocks[i].visible = !game.cleared(p); });
    for (const [l, m] of this.globs) if (!game.lobs.includes(l)) { view.room.remove(m.glob, m.ring, m.fill); this.globs.delete(l); }
    for (const l of game.lobs) {
      let m = this.globs.get(l); if (!m) { m = { glob: new THREE.Mesh(new THREE.IcosahedronGeometry(.26, 1), l.web ? this.white : game.city ? this.iron : game.moon ? this.lunar : game.station ? this.sprig : game.ooze ? this.berry : game.herd ? this.rock : this.slime), ring: new THREE.Mesh(new THREE.RingGeometry(.9, 1.05, 32).rotateX(-Math.PI / 2), flat(C.red, .95)), fill: new THREE.Mesh(new THREE.CircleGeometry(1.05, 32).rotateX(-Math.PI / 2), flat(game.city ? 0xf26b1d : game.ooze ? 0xff5f9a : game.moon ? 0xf4efff : game.herd ? 0xffb04a : 0xb6ff3a, .45)) }; m.glob.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.34, 1), new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }))); view.room.add(m.glob, m.ring, m.fill); this.globs.set(l, m); }
      const k = l.k; m.glob.position.set(l.x + (l.tx - l.x) * k, l.y + (l.ty - l.y) * k + Math.sin(k * Math.PI) * 2.6, l.z + (l.tz - l.z) * k); m.glob.scale.set(1 + Math.sin(t * 20) * .15, 1 + Math.cos(t * 20) * .15, 1); m.ring.position.set(l.tx, l.ty + .06, l.tz); m.fill.position.set(l.tx, l.ty + .05, l.tz); m.fill.scale.setScalar(Math.max(.05, k));
    }
    this.blowing -= dt; const w = game.level.def.gusts; if (w) { const [dx, dz] = DIRS[w.dir], { cols, rows } = game.level; for (const s of this.streaks) { s.visible = this.blowing > 0; s.position.x += dx * 15 * dt; s.position.z += dz * 15 * dt; s.position.x = (s.position.x + cols) % cols; s.position.z = (s.position.z + rows) % rows; } }
    // Somebody is down there
    this.cry -= dt; if (this.cry <= 0) { this.cry = 3.4; const h = game.standing()[0], c = h && game.crew.find(q => !q.free && game.buried(q) && Math.hypot(q.x - h.x, q.z - h.z) < 6); if (c) view.word(['HELP!', 'DOWN HERE!', 'HELLO?'][Math.floor(t) % 3], '#fff1cf', c.x, game.level.heights[Math.floor(c.z)][Math.floor(c.x)] + .7, c.z, 1.5); }
  }
}
