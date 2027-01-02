// Draws whatever film is on: the floor, the pillars and the barriers all change costume, and so does the sky. Also the projectors, and the ushers' torches.
import * as THREE from 'three';
import type { Game, GameEvent } from './sim';
import type { View } from './view';
import { textPlane } from './view';
import type { Dir } from './level';
import { ball, beltMaterial, box, build, C, flat, free, ring, soft, toon, tube, type Shape } from './ink';
import { BELT, type Film } from './films';
import { AISLE } from './foes';
import { MAKE } from './town';
import { PROPS as MOON } from './sets/moon';
import { PROPS as POLAR } from './sets/station';
import { isFloor } from './sets/palace';
const PI = Math.PI, GOLD = 0xe8b440, INK = C.ink, CREAM = C.cream, WIPE = .55;
/** How each film is written on a sign. Not yellow: yellow means something you can use. */
export const LABEL: Record<Film, { name: string; ink: string; tint: number; sky: [number, number]; /** What light it was shot in. */ dark: number }> = { factory: { name: 'FACTORY', ink: '#d4531a', tint: 0xf26b1d, sky: [0xd9602a, 0xa83f1c], dark: 0xe0a08c }, ice: { name: 'ICE', ink: '#1d7fb8', tint: 0x59d0ff, sky: [0x2b9fb0, 0x1d6f8e], dark: 0x94b0ec }, moon: { name: 'MOON', ink: '#6a35b8', tint: 0x9a7cff, sky: [0x24246c, 0x11113a], dark: 0x7c78c4 }, city: { name: 'CITY', ink: '#2f8f3a', tint: 0x5fc85a, sky: [0xff9f5a, 0xe4707a], dark: 0xffd6a0 } };
/** One tile of floor, in the style of the picture. wet: a frozen part. */
function tile(film: Film, c: number, r: number, wet: boolean, lane: boolean): Shape[] {
  const x = c + .5, z = r + .5, odd = (c + r) % 2, seed = (c * 7 + r * 13) % 11, slab = (color: number) => box(1, .3, 1, color, x, -.15, z);
  if (film === 'factory') return [slab(lane ? 0x3a2f5a : odd ? 0x8a6a9a : 0x7c5e8e), box(1, .012, .04, 0x5a4270, x, .004, z - .48), box(.04, .012, 1, 0x5a4270, x - .48, .004, z), ...(lane ? [] : [ball(.05, 0xc0a0c8, x - .36, 0, z - .36, 1, .5, 1), ...(seed === 5 ? [0, 1, 2, 3].map(i => box(.7, .014, .06, 0x5a4270, x, .006, z - .22 + i * .15)) : [])])];
  if (film === 'ice') return wet ? [slab(odd ? 0x8fdcf2 : 0x82d2ec), box(.5 + seed % 3 * .12, .012, .05, 0xffffff, x - .1, .004, z + (seed % 5 - 2) * .14, [0, .785, 0]), ...(seed % 3 ? [] : [box(.3, .012, .035, 0xffffff, x + .22, .004, z + .1, [0, .785, 0])])] : [slab([0xf2f8ff, 0xe4effc, 0xecf4ff][seed % 3]), ...(seed === 4 ? [ball(.16, 0xcfe0f4, x, -.1, z, 1.6, 1, 1)] : seed === 7 ? [-.16, .16].map(q => ball(.07, 0xb8cce8, x + q, -.03, z + q * 1.4, .8, .6, 1.4)) : [])];
  if (film === 'moon') return [slab(odd ? 0xb9b0d4 : 0xaea4cc), ...(seed === 3 || seed === 8 ? [ring(.2 + seed % 5 * .03, .05, 0xd2caea, x + .06, .0, z, [PI / 2, 0, 0]), tube(.19, .19, .02, 0x8f84b8, x + .06, .004, z)] : seed === 6 ? [ball(.09, 0xd2caea, x - .2, .02, z + .2, 1, .6, 1), ball(.06, 0x8f84b8, x + .1, .01, z + .3)] : [])];
  return [slab(odd ? 0x6d739c : 0x666c94), ...(r % 6 === 2 && c % 2 ? [box(.6, .012, .08, CREAM, x, .006, z)] : c % 7 === 4 && r % 2 ? [box(.08, .012, .6, CREAM, x, .006, z)] : seed === 9 ? [box(.42, .12, .22, [C.red, 0x2fb0b8, 0x8a4fd0][(c + r) % 3], x, .1, z), box(.22, .1, .18, 0xd6f8ff, x, .2, z)] : [])];
}
/** What a pillar is dressed as. Stands at nought, w by d. */
function pillar(film: Film, w: number, d: number, n: number): Shape[] {
  if (film === 'factory') return [box(w * .94, .5, d * .94, 0x4a3f73, 0, .25), ...Array.from({ length: Math.round(w * 3) }, (_, i) => box(.16, .3, d * .96, i % 2 ? INK : C.orange, -w * .44 + i * w * .88 / Math.max(1, Math.round(w * 3) - 1), .3)), tube(Math.min(w, d) * .4, Math.min(w, d) * .43, 2.1, 0xc65a34, 0, 1.5, 0, [0, 0, 0], 20), ...[.8, 1.5, 2.2].map(y => tube(Math.min(w, d) * .45, Math.min(w, d) * .45, .12, 0x8f3f2a, 0, y, 0, [0, 0, 0], 20)), tube(.26, .34, 1, 0x5a5478, 0, 3), tube(.34, .34, .16, C.orange, 0, 3.5), tube(.3, .3, .1, CREAM, 0, 1.75, Math.min(w, d) * .42, [PI / 2, 0, 0], 18), box(.04, .22, .04, C.red, .05, 1.8, Math.min(w, d) * .47, [0, 0, -.5]), tube(.12, .12, 1.4, GOLD, w * .4, 1.1, d * .3)];
  if (film === 'ice') return [box(w * .96, .3, d * .96, 0xe4effc, 0, .12), ...[[0, 0, .46, 3.3], [-.27, .2, .3, 2.2], [.28, .16, .28, 1.9], [.05, -.28, .32, 2.6], [.1, .33, .22, 1.4]].map(([x, z, r, h]) => tube(.05, r * Math.min(w, d), h, 0xa8e4ff, x * w, h / 2 + .2, z * d, [z * .2, x, -x * .3], 5)), ball(.3, 0xffffff, w * .3, .3, d * .3, 1.3, .7, 1), ball(.24, 0xffffff, -w * .32, .3, d * .34, 1.2, .8, 1)];
  if (film === 'moon') { const k = Math.min(w, d) * .82; return [box(w * .94, .24, d * .94, 0x4a3f73, 0, .12), ...MOON.rocket({ kind: 'rocket', x: 0, y: 0, z: 0 }).map(g => g.scale(k * .92, 1.02, k * .92).translate(0, .2, 0))]; }
  return MAKE.tower(w, d, n).map(g => g.translate(0, 0, 0));
}
interface Gate { film: Film; shut: THREE.Object3D; open: THREE.Object3D; k: number; badge: THREE.Object3D; jets: THREE.Mesh[]; belt: THREE.ShaderMaterial | null }
export class Cinema {
  private floors = new Map<Film, { o: THREE.Object3D; x: number; z: number }[]>(); private dress = new Map<Film, { o: THREE.Object3D; x: number; z: number }[]>(); private gates: Gate[] = []; private lanes: { m: THREE.ShaderMaterial; o: THREE.Mesh }[] = []; private stands: { reels: THREE.Object3D[]; sign: THREE.Group; cards: Map<Film, THREE.Object3D>; glow: THREE.Mesh }[] = []; private marks = new Map<object, THREE.Mesh>(); private film: Film | null = null; private wipe = 9; private from = { x: 0, z: 0 }; private hop: { o: THREE.Object3D; t: number }[] = [];
  constructor(private view: View, private game: Game) {
    const { films, level } = game; if (!films) return; const { room } = view, { kinds, rows, cols } = level, kind = (c: number, r: number) => kinds[r]?.[c] ?? 'nothing', paint = toon(), order = films.def.order; this.film = films.film; this.sky(films.film, 1);
    const groups = (test: (k: string) => boolean) => { const seen = new Set<string>(), out: { k: string; c: number; r: number; w: number; d: number }[] = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const k = kind(c, r); if (!test(k) || seen.has(`${c},${r}`)) continue; let w = 1, d = 1; while (kind(c + w, r) === k && !seen.has(`${c + w},${r}`)) w++; while (Array.from({ length: w }, (_, i) => kind(c + i, r + d) === k).every(Boolean)) d++; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) seen.add(`${c + i},${r + j}`); out.push({ k, c, r, w, d }); } return out; };
    // Floors, in patches, so that a new picture can spread across the room
    const P = 4; for (const f of order) { const list: { o: THREE.Object3D; x: number; z: number }[] = []; for (let R = 0; R < rows; R += P) for (let K = 0; K < cols; K += P) { const s: Shape[] = []; for (let r = R; r < Math.min(rows, R + P); r++) for (let c = K; c < Math.min(cols, K + P); c++) { const k = kind(c, r); if (isFloor(k)) s.push(...tile(f, c, r, /^(rink|run|fountain)/.test(k), /^(run|shutter)/.test(k))); } if (!s.length) continue; const o = build(s, view.set, 0); o.visible = f === films.film; room.add(o); list.push({ o, x: K + P / 2, z: R + P / 2 }); } this.floors.set(f, list); }
    const stout = groups(k => k === 'pillar'); for (const f of order) this.dress.set(f, stout.map((q, n) => { const o = build(pillar(f, q.w, q.d, n + 2), f === 'city' ? view.set : paint, f === 'city' ? 0 : .03); o.position.set(q.c + q.w / 2, 0, q.r + q.d / 2); o.visible = f === films.film; room.add(o); return { o, x: o.position.x, z: o.position.z }; }));
    for (const q of groups(k => /^(fountain|block|shutter)/.test(k))) this.gates.push(this.gate(q, paint));
    for (const q of groups(k => k.startsWith('run'))) { const m = this.belt(q.w, q.d, q.k.at(-1) as Dir); m.o.position.set(q.c + q.w / 2, .03, q.r + q.d / 2); room.add(m.o); this.lanes.push(m); }
    // A border round anything slippery, so you can see it coming
    if (order.includes('ice')) for (const q of groups(k => k === 'rink')) { const b = build([[0, -q.d / 2, q.w, .1], [0, q.d / 2, q.w, .1], [-q.w / 2, 0, .1, q.d], [q.w / 2, 0, .1, q.d]].map(([x, z, w, d]) => box(w, .05, d, GOLD, x, .02, z)), paint, 0); b.position.set(q.c + q.w / 2, 0, q.r + q.d / 2); room.add(b); }
    // Balconies say which film to climb them in
    if (order.includes('moon')) for (const q of groups(k => k === 'balcony')) { const right = q.c + q.w < cols, s = this.card('moon', 2.5, 'LEAP UP IN'); s.position.set(right ? q.c + q.w + .1 : q.c + q.w / 2, 1.25, right ? q.r + q.d / 2 : q.r + q.d + .1); s.rotation.y = right ? PI / 2 : 0; room.add(s); }
    for (const s of films.stands) this.stands.push(this.projector(s, order, paint));
  }
  /** A little sign with a film's name on it. */
  private card(f: Film, w: number, over?: string) { const g = new THREE.Group(), l = LABEL[f], p = textPlane(over ? `${over} “${l.name}”` : l.name, w, l.ink); g.add(p); return g; }
  private belt(w: number, d: number, dir: Dir) { const along = dir === '<' || dir === '>', len = along ? w : d, wide = along ? d : w, m = beltMaterial(len, wide), o = new THREE.Mesh(new THREE.PlaneGeometry(wide, len).rotateX(-PI / 2), m); o.rotation.y = { '^': 0, v: PI, '<': PI / 2, '>': -PI / 2 }[dir]; return { m, o }; }
  private gate(q: { k: string; c: number; r: number; w: number; d: number }, paint: THREE.Material): Gate {
    const { room, set } = this.view, along = q.k.startsWith('shutter') ? '<>'.includes(q.k.at(-1)!) ? false : true : q.w >= q.d, long = along ? q.w : q.d, root = new THREE.Group(), shut = new THREE.Group(), open = new THREE.Group(), jets: THREE.Mesh[] = []; let belt: THREE.ShaderMaterial | null = null; root.position.set(q.c + q.w / 2, 0, q.r + q.d / 2); room.add(root); root.add(shut, open);
    const at = (a: number, y: number, W: number, h: number, t: number, color: number, spin = 0): Shape => along ? box(W, h, t, color, a, y, 0, [0, 0, spin]) : box(t, h, W, color, 0, y, a, [spin, 0, 0]), film: Film = q.k === 'fountain' ? 'ice' : q.k === 'block' ? 'city' : 'factory';
    if (q.k === 'fountain') {
      shut.add(build([at(0, .16, long, .32, 1, GOLD), at(0, .3, long - .2, .1, .72, 0x59c8e8), ...Array.from({ length: long }, (_, i) => { const a = i - (long - 1) / 2; return along ? tube(.16, .24, .3, 0xc98a34, a, .42) : tube(.16, .24, .3, 0xc98a34, 0, .42, a); })], paint, .02));
      const water = flat(0x9fe4f8, .82), foam = flat(0xffffff); for (let i = 0; i < long * 3; i++) { const a = (i + .5) / 3 - long / 2, m = new THREE.Mesh(new THREE.CylinderGeometry(.1, .15, 2.4, 8).translate(0, 1.2, 0), water), cap = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), foam); m.position.set(along ? a : 0, .3, along ? 0 : a); cap.position.y = 2.4; m.add(cap); m.userData.n = i; shut.add(m); jets.push(m); }
      open.add(build([at(0, .02, long, .05, .96, 0xbff0ff), ...Array.from({ length: long }, (_, i) => at(i - (long - 1) / 2, .05, .5, .012, .06, 0xffffff, 0))], paint, 0));
    } else if (q.k === 'block') {
      for (let i = 0; i < long; i++) { const a = i - (long - 1) / 2, x = along ? a : 0, z = along ? 0 : a, b = build([box(.98, 2.9, .98, i % 2 ? 0xb82a42 : 0x552aa4, 0, 1.45), box(1.02, .16, 1.02, GOLD, 0, .1), box(1.02, .16, 1.02, GOLD, 0, 2.86), box(1.01, .1, 1.01, GOLD, 0, 1.45), ...[.8, 2.14].flatMap(y => [box(.5, .5, 1.03, 0x341868, 0, y), box(1.03, .5, .5, 0x341868, 0, y), box(.2, .2, 1.05, GOLD, 0, y, 0, [0, 0, PI / 4]), box(1.05, .2, .2, GOLD, 0, y, 0, [PI / 4, 0, 0])])], set, .02); b.position.set(x, 0, z); shut.add(b); const h = build(MAKE.house(1, 1, i + q.c), set, .012); h.position.set(x, 0, z); open.add(h); }
    } else {
      shut.add(build([at(0, 1.42, long, 2.8, .2, 0x8fa4c4), ...Array.from({ length: 9 }, (_, i) => at(0, .2 + i * .3, long, .05, .26, 0x5a6f9a)), at(0, .16, long, .32, .28, C.orange), ...Array.from({ length: long * 3 }, (_, i) => at(-long / 2 + .17 + i / 3, .16, .1, .34, .3, INK, .5)), at(0, 1.7, long * .5, .5, .27, INK)], paint, .02));
      const b = this.belt(q.w, q.d, q.k.at(-1) as Dir); b.o.position.y = .035; open.add(b.o); belt = b.m; root.add(build([at(0, 2.98, long + .3, .34, .56, 0x5a6f9a), ...[-1, 1].map(s => at(s * (long / 2 + .02), 1.5, .16, 3, .5, 0x5a6f9a)), at(0, 2.98, long * .9, .12, .6, C.orange)], set, .02));
    }
    const badge = this.card(film, Math.min(2.3, 1.2 + long * .28)); badge.position.set(along ? 0 : .62, q.k === 'fountain' ? 1.35 : 1.72, along ? .62 : 0); badge.rotation.y = along ? 0 : PI / 2; root.add(badge); const k = this.game.films!.film === film ? 1 : 0; return { film, shut, open, k, badge, jets, belt };
  }
  private projector(s: { x: number; z: number }, order: Film[], paint: THREE.Material) {
    const g = new THREE.Group(), spool = () => build([tube(.36, .36, .1, 0x2f55d4, 0, 0, 0, [PI / 2, 0, 0], 20), ...[0, 1, 2, 3, 4].map(i => tube(.09, .09, .13, INK, Math.cos(i * PI * .4) * .21, Math.sin(i * PI * .4) * .21, 0, [PI / 2, 0, 0])), tube(.07, .07, .16, GOLD, 0, 0, 0, [PI / 2, 0, 0])], paint, .02), body = new THREE.Group(); g.position.set(s.x, 0, s.z); this.view.room.add(g);
    g.add(build([tube(.42, .5, .16, C.yellow, 0, .08), tube(.12, .16, .7, 0x5a5478, 0, .5), ...[0, 1, 2].map(i => box(.07, .6, .07, 0x5a5478, Math.sin(i * 2.1) * .2, .4, Math.cos(i * 2.1) * .2, [Math.cos(i * 2.1) * -.4, 0, Math.sin(i * 2.1) * .4]))], paint, .025));
    body.add(build([soft(.78, .56, .4, C.red, 0, 1.12), box(.5, .34, .42, 0x8f1626, 0, 1.12), tube(.13, .17, .3, 0xd5dcea, -.5, 1.16, 0, [0, 0, PI / 2]), box(.1, .12, .3, C.yellow, .44, 1.1), tube(.04, .04, .3, C.yellow, .56, 1.2), ball(.08, C.yellow, .56, 1.38)], paint, .025)); const reels = [[-.22, 1.72], [.3, 1.66]].map(([x, y]) => { const o = spool(); o.position.set(x, y, 0); body.add(o); return o; }); body.rotation.y = PI / 4; g.add(body);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(.95, 28).rotateX(-PI / 2), flat(C.yellow, .4)); glow.position.y = .04; g.add(glow);
    const sign = new THREE.Group(), cards = new Map<Film, THREE.Object3D>(); for (const f of order) { const c = this.card(f, 1.95, 'NEXT:'); sign.add(c); cards.set(f, c); } sign.position.set(0, 2.6, 0); sign.rotation.y = PI / 4; g.add(sign); return { reels, sign, cards, glow };
  }
  private sky(f: Film, k: number) { this.view.tint(LABEL[f].sky, k); this.view.lights.wash(LABEL[f].dark, k); }
  event(e: GameEvent) {
    if (!this.game.films) return false; const { view } = this, { cream, yellow, orange, red, cyan, ink, tin } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
    switch (e.name) {
      case 'projector': view.word('CLUNK-WHIRRR!', '#f26b1d', e.x, e.y + 3.4, e.z, 2.6); return true;
      case 'leader': return true;
      case 'filmChange': this.wipe = 0; this.from = { x: e.x, z: e.z }; view.word({ factory: 'CLANK!', ice: 'BRRRR!', moon: 'BLAST OFF!', city: 'HONK HONK!' }[this.game.films.film], LABEL[this.game.films.film].ink, e.x, e.y + 3.2, e.z, 3.2); view.wave(e.x, .1, e.z, 9, LABEL[this.game.films.film].tint); view.jolt(.3); return true;
      case 'ejected': view.word('SHOVE!', '#f26b1d', e.x, e.y + 2.6, e.z, 1.9); view.chunks(6, [cream, yellow], { ...e, y: e.y + .4 }, .4, .8); return true;
      case 'usherWarn': view.word(pick('TICKETS, PLEASE!', 'SEATS, PLEASE!', 'NO TALKING!'), '#e4251b', e.x, e.y + 2.3, e.z, 2.6); return true;
      case 'usherDive': view.word('SHHHHH!', '#6a35b8', e.x, e.y + 1.9, e.z, 2); view.chunks(7, [orange, yellow], e, .4, .7); return true;
      case 'usherLand': view.word(pick('PUFF… PUFF…', 'PHEW!', 'WHEEZE'), '#2b7c8c', e.x, e.y + 1.9, e.z, 1.5); view.chunks(4, [cream], { ...e, y: .2 }, .35, .5); return true;
      case 'wall': return false;
      default: void red; void cyan; void ink; void tin; return false;
    }
  }
  draw(t: number, dt: number) {
    const { films, foes } = this.game; if (!films) return; const { room } = this.view; if (films.film !== this.film) { this.film = films.film; } this.wipe += dt; this.sky(films.film, 1 - Math.exp(-dt * 5));
    // The new picture spreads out from where you are standing, a patch at a time
    const reach = this.wipe / WIPE * 34; for (const map of [this.floors, this.dress]) { const now = map.get(films.film)!, done = (i: number) => Math.hypot(now[i].x - this.from.x, now[i].z - this.from.z) < reach; for (const [f, list] of map) list.forEach((q, i) => { const on = f === films.film ? done(i) : q.o.visible && !done(i); if (on && !q.o.visible) this.hop.push({ o: q.o, t: 0 }); q.o.visible = on; }); }
    this.hop = this.hop.filter(h => { h.t += dt; const k = Math.min(1, h.t / .22); h.o.position.y = Math.sin(k * PI) * .22; return k < 1; });
    for (const g of this.gates) { g.k += ((films.film === g.film ? 1 : 0) - g.k) * Math.min(1, dt * 9); if (Math.abs(g.k - (films.film === g.film ? 1 : 0)) < .01) g.k = films.film === g.film ? 1 : 0; g.open.visible = g.k > .4; g.shut.visible = g.k < .97; g.badge.visible = g.k < .3; if (g.belt) { g.shut.scale.y = Math.max(.02, 1 - g.k * .9); g.shut.position.y = g.k * 2.7; g.belt.uniforms.shift.value += BELT * dt; } else if (g.jets.length) { g.shut.scale.y = Math.max(.01, 1 - g.k); for (const j of g.jets) j.scale.y = .86 + Math.sin(t * 7 + j.userData.n * 1.9) * .1; } else { g.shut.scale.y = 1 - g.k * .7; g.open.scale.y = Math.max(.01, (g.k - .4) / .6); } }
    for (const l of this.lanes) { l.o.visible = films.film === 'factory'; l.m.uniforms.shift.value += BELT * dt; }
    const busy = films.count > 0, near = this.game.standing().some(h => films.near(h)); for (const s of films.stands) this.view.lights.shine(s.x, 2, s.z, 4.2, busy ? 0xffffff : 0xffe7a0); for (const s of this.stands) { s.reels.forEach((r, i) => { r.rotation.z -= dt * (busy ? 16 : 2.2) * (i ? 1.2 : 1); }); for (const [f, c] of s.cards) c.visible = f === (films.next ?? films.coming); s.sign.position.y = 2.62 + Math.sin(t * 2.4) * .05; (s.glow.material as THREE.MeshBasicMaterial).opacity = busy ? .2 : near ? .55 : .32 + Math.sin(t * 5) * .12; s.glow.scale.setScalar(1 + Math.sin(t * 5) * .06); }
    for (const [f, m] of this.marks) if (!foes.includes(f as never)) { room.remove(m); this.marks.delete(f); }
    for (const f of foes) if (f.kind === 'usher' || f.kind === 'hound') { let m = this.marks.get(f); if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(0, 0, .5), flat(C.red, .4)); room.add(m); this.marks.set(f, m); } const u = f.kind === 'usher'; m.visible = f.warn > 0; m.scale.set(u ? 1 : .7, 1, u ? AISLE * .72 : 4.6); m.position.set(f.x, .06, f.z); m.rotation.y = Math.atan2(f.fx, f.fz); (m.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * 34) > 0 ? .62 : .32; }
  }
}
void POLAR; void free;
