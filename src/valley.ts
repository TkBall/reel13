// Draws the barriers, the line a herd is about to take, and what is left of everything afterwards.
import * as THREE from 'three';
import { STEP, type Foe, type Game, type GameEvent } from './sim';
import type { View } from './view';
import { ball, box, build, C, flat, toon, tube, type Shape } from './ink';
const PI = Math.PI, LOG = 0xc98046, END = 0xffd99a, STONE = 0xb8a08a;
/** Logs for the thin ones, boulders for the thick. */
const wall = (w: number, d: number, hits: number): Shape[] => {
  const s: Shape[] = [], long = Math.max(w, d), along = w >= d, at = (a: number, y: number, o = 0): [number, number, number] => along ? [a, y, o] : [o, y, a];
  if (hits === 1) { for (let i = 0; i < long * 3; i++) { const a = -long / 2 + .17 + i / 3, h = 2.1 + (i * 7 % 4) * .09; s.push(tube(.155, .165, h, i % 2 ? LOG : 0xb56f3a, ...at(a, h / 2))); s.push(tube(0, .155, .24, END, ...at(a, h + .12))); } for (const y of [.55, 1.5]) s.push(along ? box(long, .16, .1, 0x7a4a26, 0, y, .19) : box(.1, .16, long, 0x7a4a26, .19, y, 0)); s.push(along ? box(.7, .4, .06, C.yellow, 0, 1.05, .27) : box(.06, .4, .7, C.yellow, .27, 1.05, 0), ...[-.16, .16].map(a => along ? ball(.05, C.ink, a, 1.1, .31) : ball(.05, C.ink, .31, 1.1, a))); return s; }
  for (let i = 0; i < long * 2; i++) for (let y = 0; y < 3; y++) { const a = -long / 2 + .28 + i * .5 - (y % 2) * .1, q = (i * 5 + y * 3) % 4; s.push(ball(.42, [STONE, 0xa28a78, 0xc8b29a, 0x968070][q], ...at(a, .32 + y * .62, (q - 1.5) * .06), along ? .82 : .95, .92, along ? .95 : .82)); } for (const a of [-.3, .3]) s.push(ball(.16, 0x5fb54a, ...at(a, 2.1, .1), 1.4, .5, 1.2)); return s;
};
interface Lane { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }
export class Valley {
  private walls: { o: THREE.Group; paint: THREE.ShaderMaterial; shaking: number }[] = []; private lanes = new Map<Foe, Lane>(); private bark = flat(LOG); private bark2 = flat(0x7a4a26); private grit = flat(STONE); private dust = flat(0xffe2b0); private lane = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2);
  constructor(private view: View, private game: Game) { for (const b of game.herd?.def.barriers ?? []) { const o = new THREE.Group(), paint = toon(); o.add(build(wall(b.w, b.d, b.hits), paint, .025)); o.position.set(b.c + b.w / 2, 0, b.r + b.d / 2); view.room.add(o); this.walls.push({ o, paint, shaking: 0 }); } }
  event(e: GameEvent) {
    const { view, bark, bark2, grit, dust } = this, { cream, yellow, orange, red, ink } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)], herd = this.game.herd; if (!herd) return false;
    switch (e.name) {
      case 'barrierSmash': { const thick = herd.def.barriers.some(b => b.hits > 1 && Math.abs(b.c + b.w / 2 - e.x) < .1 && Math.abs(b.r + b.d / 2 - e.z) < .1); view.word(pick('KER-RASH!', 'SMASHEROO!', 'TIMBERRR!'), '#e4251b', e.x, 2.6, e.z, 4); view.chunks(34, thick ? [grit, dust, grit] : [bark, bark2, yellow, dust], { ...e, y: 1 }, 1.1, 1.7); view.wave(e.x, .1, e.z, 2.6, C.cream); view.jolt(.7); return true; }
      case 'barrierCrack': { const i = herd.def.barriers.findIndex(b => Math.abs(b.c + b.w / 2 - e.x) < .1 && Math.abs(b.r + b.d / 2 - e.z) < .1); this.walls[i].shaking = .5; view.word(`KRUNCH! ${herd.left[i]} TO GO`, '#f26b1d', e.x, 2.7, e.z, 3); view.chunks(12, [grit, dust], { ...e, y: 1.2 }, .7, 1); view.jolt(.4); return true; }
      case 'snort': view.word(pick('SNNNORT!', 'HARRUMPH!', 'YOU WHAT?'), '#6a35b8', e.x, e.y + 2.2, e.z, 2); view.chunks(5, [cream], { ...e, y: e.y + .6 }, .4, .5); return true;
      case 'stampede': view.word('RUMBLE-RUMBLE!', '#f26b1d', e.x, e.y + 2.2, e.z, 2.4); view.jolt(.25); return true;
      case 'tankBonk': view.word('BONNNG!', '#2b7c8c', e.x, e.y + 1.9, e.z, 2.1); view.chunks(6, [yellow, cream], { ...e, y: e.y + 1 }, .5, .7); view.jolt(.2); return true;
      case 'raptorCall': view.word(pick('SKREEE!', 'PER MY LAST EMAIL!', 'LET’S CIRCLE BACK!'), '#2f8a5a', e.x, e.y + 2.5, e.z, 1.7); return true;
      case 'raptorPounce': view.word('POUNCE!', '#e4251b', e.x, e.y + 1.6, e.z, 1.4); return true;
      case 'pteroWarn': view.word('AWWWK!', '#f26b1d', e.x, e.y + 1.4, e.z, 1.4); return true;
      case 'pteroDive': view.word('SPECIAL DELIVERY!', '#fff1cf', e.x, e.y + 1.4, e.z, 1.9); return true;
      case 'rock': view.word(pick('BONK!', 'KLONK!', 'KRUMP!'), '#8a5a3a', e.x, e.y + .9, e.z, 1.8); view.wave(e.x, e.y + .08, e.z, 1.1, 0xffe2b0); view.chunks(10, [grit, dust], { ...e, y: e.y + .2 }, .6, .8); view.jolt(.12); return true;
      case 'lava': view.word(pick('YEOWCH!', 'SSSIZZLE!', 'HOT HOT HOT!'), '#e4251b', e.x, 1, e.z, 2.6); view.chunks(18, [orange, yellow, red], { ...e, y: -.1 }, .6, 1.4); return true;
      case 'splat': view.word(pick('EXTINCT!', 'SQUELCH!', 'YOU’RE HISTORY!'), '#2f8a5a', e.x, e.y + .9, e.z, 2.1); view.chunks(14, [flat(0x2fa57c), red, ink, cream], e, .7, 1.1); view.jolt(.14); return true;
      default: return false;
    }
  }
  draw(t: number, dt: number) {
    const { herd, foes } = this.game; if (!herd) return;
    this.walls.forEach((w, i) => { w.o.visible = herd.left[i] > 0; w.shaking -= dt; const b = herd.def.barriers[i], hurt = 1 - herd.left[i] / b.hits, k = w.shaking > 0 ? Math.sin(t * 70) * .05 : 0; w.o.position.x = b.c + b.w / 2 + k; w.o.scale.y = 1.24 - hurt * .3; w.o.rotation.z = hurt * .05; w.paint.uniforms.uFlash.value.set(1, .8, .4, foes.some(f => f.kind === 'tank' && f.warn > 0) ? .18 + Math.sin(t * 16) * .14 : 0); });
    for (const [f, l] of this.lanes) if (!foes.includes(f) || f.warn <= 0 && !f.charging) { this.view.room.remove(l.mesh); this.lanes.delete(f); }
    for (const f of foes) if (f.kind === 'tank') {
      if (f.charging && Math.random() < .6) this.view.chunks(1, [this.dust], { x: f.x - f.fx, y: f.y + .15, z: f.z - f.fz }, .7, .4);
      if (f.warn <= 0) { if (f.charging) { const l = this.lanes.get(f); if (l) l.mat.opacity = .16; } continue; }
      let l = this.lanes.get(f); if (!l) { const mat = flat(C.red, .4), mesh = new THREE.Mesh(this.lane, mat); this.view.room.add(mesh); this.lanes.set(f, l = { mesh, mat }); }
      let n = .6; while (n < 14 && Math.abs(this.game.surface(f.x + f.fx * n, f.z + f.fz * n, f.y) - f.y) < STEP) n += .2; l.mesh.position.set(f.x + f.fx * n / 2, f.y + .04, f.z + f.fz * n / 2); l.mesh.scale.set(f.fx ? n : 1.05, 1, f.fx ? 1.05 : n); l.mat.opacity = Math.sin(t * 34) > 0 ? .5 : .2;
    }
  }
}
