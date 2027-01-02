// Draws the water and everything that goes up and down on it.
import * as THREE from 'three';
import type { Game, GameEvent } from './sim';
import type { View } from './view';
import { ball, box, build, C, flat, lit, MIRROR, NIGHT, ring, shared, soft, toon, tube, type Shape } from './ink';
const PI = Math.PI;

/** Moonlit water: two flat blues, drifting ink-line ripples and a few glints. */
const water = (bed: number) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { ...shared, deep: { value: .8 }, bed: { value: bed } }, vertexShader: 'varying vec3 w,n; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=normal; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `varying vec3 w,n; uniform vec3 uRight,uUp; uniform float deep,bed,uDots; ${NIGHT}${MIRROR}
  void main(){ if(n.y<.5){ if(w.y<bed) discard; gl_FragColor=vec4(mix(vec3(.10,.16,.52),vec3(.16,.30,.78),step(.5,fract(w.y*1.6+sin((w.x+w.z)*1.7+uTime)*.12))),.86); return; }
    float a=sin(w.x*1.9+sin(w.z*1.3+uTime*.7)*1.2+uTime*.5), b=sin(w.z*2.3+sin(w.x*1.1-uTime*.6)*1.4-uTime*.4), k=a+b, f=fwidth(k)+.01;
    vec3 c=mix(vec3(.17,.33,.86),vec3(.24,.47,.95),smoothstep(-f,f,k)); c=mix(c,vec3(.62,.93,1.),1.-smoothstep(.05,.05+f,abs(k-1.15))); float g=step(.985,fract(sin(dot(floor(w.xz*5.),vec2(12.9,78.2)))*43758.5+uTime*.23)); c*=mix(vec3(1.),vec3(.62,.7,.86),uNight); c=mix(c,vec3(1.,.98,.85),g*step(1.2,k)); c=mirrored(c,w,.8); gl_FragColor=vec4(c,deep); }` });

/** A pedalo in the shape of a swan. Seats two, or one hero running. */
export function swan(cells: number, seed: number): Shape[] {
  const w = cells, W = seed % 2 ? C.pink : 0xfff6ee, s: Shape[] = [soft(w - .04, .34, .96, W, w / 2, -.19, .5), box(w - .16, .05, .8, 0xffe2a8, w / 2, -.025, .5), box(w + .02, .08, 1.0, seed % 2 ? 0xe0488a : C.cyan, w / 2, -.2, .5)];
  for (let i = 0; i < 5; i++) { const a = i / 4; s.push(ball(.17 - a * .05, W, w - .02 + Math.sin(a * PI) * .2, .02 + a * .62, .16)); } s.push(ball(.15, W, w + .06, .72, .16, 1.15, .95, .9), tube(0, .06, .2, C.orange, w + .27, .69, .16, [0, 0, -1.6], 8), ball(.028, C.ink, w + .12, .78, .28)); for (let i = 0; i < 3; i++) s.push(ball(.14, W, .06 - i * .05, .02 + i * .09, .5 + (i - 1) * .16, 1.4, .8, .7)); return s;
}
/** The S.S. Matinee: twin funnels, a paddle wheel and eleven previous sinkings. */
function steamer(cells: { c: number; r: number; cabin: boolean }[]) {
  const s: Shape[] = [], RAIL = C.red, has = (c: number, r: number) => cells.some(q => q.c === c && q.r === r), x0 = Math.min(...cells.map(q => q.c)), x1 = Math.max(...cells.map(q => q.c)) + 1, z0 = Math.min(...cells.map(q => q.r)), z1 = Math.max(...cells.map(q => q.r)) + 1, zm = (z0 + z1) / 2;
  for (const { c, r, cabin } of cells) { const x = c + .5, z = r + .5; s.push(box(1, .2, 1, (c + r) % 2 ? 0xe8b06a : 0xdca05a, x, -.1, z)); for (const i of [-.25, .25]) s.push(box(1, .012, .03, 0x9a5f34, x, .004, z + i));
    if (cabin) { s.push(box(1, 1.86, .92, C.cream, x, .93, z), box(1.06, .16, 1.1, RAIL, x, 1.92, z), box(.5, .5, .06, 0xffd87a, x, 1.12, z + .48), box(.6, .06, .1, RAIL, x, 1.42, z + .48), box(.6, .06, .1, RAIL, x, .84, z + .48), box(1, .1, .05, C.cyan, x, .3, z + .48)); if (!has(c + 1, r) || !cells.find(q => q.c === c + 1 && q.r === r)!.cabin) s.push(box(.06, .5, .5, 0xffd87a, x + .5, 1.12, z)); }
    if (!has(c, r + 1)) s.push(box(1, .34, .1, C.cream, x, -.32, z + .5), box(1, .1, .14, RAIL, x, -.14, z + .5), ring(.17, .035, C.yellow, x, -.34, z + .56)); if (!has(c + 1, r)) s.push(box(.1, .34, 1, C.cream, x + .5, -.32, z), box(.14, .1, 1, RAIL, x + .5, -.14, z)); }
  s.push(box(x1 - x0 - .2, 1.1, z1 - z0 - .2, 0x8a2f3f, (x0 + x1) / 2, -.95, zm)); const cab = cells.filter(q => q.cabin), cx = cab.reduce((a, q) => a + q.c + .5, 0) / cab.length; for (const i of [-.9, .9]) { s.push(tube(.2, .22, 1.7, C.ink, cx + i, 2.8, z0 + .4), tube(.24, .24, .3, RAIL, cx + i, 3.2, z0 + .4)); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; s.push(tube(0, .07, .26, C.yellow, cx + i + Math.cos(a) * .22, 3.72, z0 + .4 + Math.sin(a) * .22, [0, 0, 0], 4)); } }
  const w: Shape[] = [tube(.16, .16, z1 - z0 - .3, C.yellow, 0, 0, 0, [PI / 2, 0, 0])]; for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; w.push(box(.62, .07, z1 - z0 - .5, k % 2 ? RAIL : C.cream, Math.cos(a) * .66, Math.sin(a) * .66, 0, [0, 0, a])); } for (const e of [-1, 1]) w.push(ring(.95, .05, C.yellow, 0, 0, e * ((z1 - z0) / 2 - .3))); return { hull: s, wheel: w, at: [x0 - .75, -.3, zm] as const };
}

export class Lagoon {
  private sea: THREE.Group | null = null; private rafts: { o: THREE.Object3D; x: number; z: number; seed: number }[] = []; private boat: { o: THREE.Object3D; wheel: THREE.Object3D; x: number; z: number; was: number } | null = null; private bubble = 0; private bed = 0; readonly slime = flat(0x86d63c); private blue = flat(0x8fd4ff); private violet = flat(0x8a4fd0);
  constructor(private view: View, private game: Game) {
    const { level, tide } = game; if (!tide) return; const top: THREE.BufferGeometry[] = [], h = (c: number, r: number) => level.heights[r]?.[c] ?? -Infinity, wet = (c: number, r: number) => h(c, r) > -Infinity && (h(c, r) < tide.def.high || level.float[r][c] !== null), quad = (x: number, z: number) => new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(x, 0, z);
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) { if (!wet(c, r)) continue; top.push(quad(c + .5, r + .5)); if (h(c + 1, r) === -Infinity) top.push(new THREE.PlaneGeometry(1, 5).rotateY(PI / 2).translate(c + .985, -2.5, r + .5)); if (h(c, r + 1) === -Infinity) top.push(new THREE.PlaneGeometry(1, 5).translate(c + .5, -2.5, r + .985)); }
    this.bed = Math.min(...level.heights.flatMap((l, r) => l.filter((y, c) => y > -Infinity && level.float[r][c] === null))); const mat = water(this.bed), sea = this.sea = new THREE.Group(); for (const g of top) g.deleteAttribute('uv'); const m = new THREE.Mesh(merge(top), mat); m.renderOrder = 2; sea.add(m); view.room.add(sea);
    const decks: { c: number; r: number; cabin: boolean }[] = []; for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) { const k = level.kinds[r][c]; if (k === 'boat' || k === 'cabin') decks.push({ c, r, cabin: k === 'cabin' }); if (k !== 'raft' || level.kinds[r][c - 1] === 'raft') continue; let n = 1; while (level.kinds[r][c + n] === 'raft') n++; const o = build(swan(n, c + r), toon(), .022); view.room.add(o); this.rafts.push({ o, x: c, z: r, seed: c * 3 + r }); }
    if (decks.length) { const s = steamer(decks), o = new THREE.Group(), wheel = build(s.wheel, toon(), .025), d = decks.find(q => !q.cabin)!; wheel.position.set(...s.at); o.add(build(lit(s.hull, 0xffd87a), view.set, .02), wheel); const cabs = decks.filter(q => q.cabin), x = cabs.reduce((a, q) => a + q.c + .5, 0) / cabs.length, z = Math.max(...cabs.map(q => q.r)) + 1.6; for (const e of [-2.2, 2.2]) view.lights.fix(x + e, 1.3, z, 3.4, 0xffd87a, 1.1); view.room.add(o); this.boat = { o, wheel, x: d.c + .5, z: d.r + .5, was: 0 }; }
  }
  event(e: GameEvent) {
    const { view, blue, slime, violet } = this, { cream, red, yellow, orange } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)], y = this.game.tide?.y ?? e.y;
    switch (e.name) {
      case 'valve': view.word(this.game.tide!.up ? 'GLUG-GLUG!' : 'SHLOOOORP!', '#2b7c8c', e.x, e.y + 2.4, e.z, 3); view.chunks(10, [blue, cream], { ...e, y: e.y + .6 }, .4, .8); view.jolt(.25); return true;
      case 'splash': view.word('SPLOOSH!', '#2b7c8c', e.x, y + 1, e.z, 2.4); view.chunks(16, [blue, cream], { ...e, y }, .6, 1.2); view.wave(e.x, y + .04, e.z, 1.4, C.cream); return true;
      case 'gurgle': view.word(e.n ? 'GRRRGLE!' : 'BLUB!', '#2b7c8c', e.x, y + 1.2, e.z, e.n ? 2.4 : 1.3); for (const k of [1, .6]) view.wave(e.x, y + .04, e.z, (e.n ? 2.2 : 1) * k, C.cream); return true;
      case 'gillLeap': view.word('BLAAARGH!', '#4fae3a', e.x, e.y + 2, e.z, 1.9); view.chunks(10, [blue, cream], { ...e, y: Math.max(e.y, y) }, .45, 1); return true;
      case 'flop': view.word(pick('SPLAT!', 'FLOP!'), '#4fae3a', e.x, e.y + 1.8, e.z, 1.3); view.chunks(4, [blue], e, .35, .5); return true;
      case 'splut': view.chunks(9, [blue, cream], { ...e, y }, .45, .8); view.wave(e.x, y + .04, e.z, 1, C.cream); return true;
      case 'lilyOpen': view.word('CREEEAK', '#e0488a', e.x, e.y + 2, e.z, 1.4); return true;
      case 'snap': view.word('CHOMP!', '#e4251b', e.x, e.y + 1.9, e.z, 2.2); view.chunks(6, [red, cream], { ...e, y: e.y + .7 }, .4, .7); view.jolt(.12); return true;
      case 'wriggle': if (Math.random() < .5) view.word('SLURP!', '#6a35b8', e.x, Math.max(e.y, y) + 1.1, e.z, 1.2); view.chunks(3, [blue], { ...e, y: Math.max(e.y, y) }, .3, .5); return true;
      case 'pop': view.word(pick('POP!', 'BLIP!', 'PLIP!'), '#6a35b8', e.x, e.y + .9, e.z, 1.4); view.chunks(8, [violet, slime, yellow], { ...e, y: e.y + .2 }, .4, .8); return true;
      case 'splat': if (!this.sea) return false; view.word(pick('SPLUT!', 'GLORP!', 'FILLET!'), '#4fae3a', e.x, e.y + 1, e.z, 1.9); view.chunks(14, [slime, blue, orange], e, .7); view.jolt(.12); return true;
      default: return false;
    }
  }
  draw(t: number, dt: number) {
    const { game, sea, view } = this; if (!sea) return; const y = game.tide!.y; sea.visible = y > this.bed; sea.position.y = y + Math.sin(t * 1.3) * .015;
    for (const q of this.rafts) { const top = game.surface(q.x + .5, q.z + .5, 9), afloat = top > game.level.heights[q.z][q.x] + .02; q.o.position.set(q.x, top + (afloat ? Math.sin(t * 1.6 + q.seed) * .02 : 0), q.z); }
    if (this.boat) { const b = this.boat, top = game.surface(b.x, b.z, 9); b.o.position.y = top; b.wheel.rotation.z -= (top !== b.was ? 5 : .15) * dt; b.was = top; }
    // Somebody down there is holding their breath
    this.bubble -= dt; if (this.bubble <= 0) { this.bubble = .5; for (const c of game.crew) if (!c.free && game.tide!.covers(c)) view.wave(c.x + (Math.random() - .5) * .4, y + .03, c.z + (Math.random() - .5) * .4, .35, C.cream); for (const f of game.foes) if (f.kind === 'gill' && f.asleep) view.wave(f.x, y + .03, f.z, .7, 0x9fe0ff); }
  }
}
function merge(gs: THREE.BufferGeometry[]) { const pos: number[] = [], nor: number[] = [], idx: number[] = []; for (const g of gs) { const at = pos.length / 3; pos.push(...g.getAttribute('position').array); nor.push(...g.getAttribute('normal').array); idx.push(...[...g.getIndex()!.array].map(i => i + at)); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setIndex(idx); return o; }
