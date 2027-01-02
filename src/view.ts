// Draws the game. Reads the rules' state and never changes it.
import { blink, comfort } from './comfort'; import * as THREE from 'three';
import { BEAM, BOMB_RADIUS, DRONE_UP, FLAT_H, LIGHT, type Game, type GameEvent, type Hero } from './sim';
import { DIRS, type Belt, type FoeKind } from './level';
import type { BossStage, Reel } from './reel';
import { beamMaterial, beltMaterial, box, build, C, flat, free, rays, shared, soft, toon, tube, type Shape } from './ink';
import * as cast from './models';
import { Lighting } from './mood';
import { CREW, figure, type CastName } from './library';
import { ACT, actAbductor, actAnt, actBat, actBrain, actCrew, actDrone, actGill, actGreebly, actLeech, actLily, actMower, actScorpion, actScout, actStagehand, actStitch, actTrolley, actBlob, actGreaser, actJukebox, actRaptor, actPtero, actTank, byHand, actBalloon, actWax, actHorse, actDummy, actMummy, actHat, actSpider, actTrooper, actUsher, actCrater, actPod, actHound, actDrift, actTread, actPlane, actArmy } from './acting';
import { Desert } from './desert';
import { Lagoon } from './lagoon';
import { Castle } from './castle';
import { Diner } from './diner';
import { Valley } from './valley';
import { Carnival } from './carnival';
import { Store } from './store';
import { Lunar } from './lunar';
import { Polar } from './polar';
import { Town } from './town';
import { Cinema } from './cinema';
import { Wreckage } from './wreckage';
import { posing, slipping } from './station';
import type { Figure } from './figure';

const CAM = new THREE.Vector3(1, 1, 1).normalize(), RIGHT = new THREE.Vector3(1, 0, -1).normalize(), UP = new THREE.Vector3(-1, 2, -1).normalize();

export function textPlane(text: string, w: number, ink = '#1a1030', paper = '#fff1cf') {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = 512; g.font = '100px Bangers';
  const size = Math.min(110, 100 * 460 / g.measureText(text).width); c.height = Math.ceil(size * 1.35);
  g.fillStyle = paper; g.fillRect(0, 0, 512, c.height); g.lineWidth = 12; g.strokeStyle = ink; g.strokeRect(6, 6, 500, c.height - 12);
  g.fillStyle = ink; g.font = `${size}px Bangers`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, c.height * 0.54);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, w * c.height / 512), new THREE.MeshBasicMaterial({ map: t }));
}
const words = new Map<string, THREE.Texture>();
/** A comic sound effect on a jagged star. */
export function wordTexture(word: string, star: string) {
  const key = word + star; let t = words.get(key); if (t) return t;
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = 512; c.height = 360; g.translate(256, 180);
  const spikes = (k: number, color: string) => { g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, r = (i % 2 ? 0.66 : 0.9 + (i * 7 % 5) * 0.025) * k; g.lineTo(Math.cos(a) * 250 * r, Math.sin(a) * 175 * r); } g.closePath(); g.fillStyle = color; g.fill(); };
  spikes(1, '#1a1030'); spikes(0.94, star); g.rotate(-0.12); g.font = '100px Bangers'; const size = Math.min(word.length === 1 ? 240 : 130, 100 * 290 / g.measureText(word).width); g.font = `${size}px Bangers`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#1a1030'; g.strokeText(word, 0, 6); g.fillStyle = star === '#fff1cf' ? '#e4251b' : '#fff1cf'; g.fillText(word, 0, 6);
  t = new THREE.CanvasTexture(c); words.set(key, t); return t;
}

/** A little star of light for a ray gun. */
function flare() { const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = 128; g.translate(64, 64); for (const [k, f] of [[1, '#1a1030'], [.86, '#ff5f9e'], [.52, '#fff1cf']] as const) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = (i % 2 ? 26 : 60) * k; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = f; g.fill(); } return new THREE.CanvasTexture(c); }

export interface Actor extends cast.Model { shadow: THREE.Mesh }
/** A sculpted character. stride counts paces, so feet match the ground covered. */
export interface Player { fig: Figure; root: THREE.Group; paint: THREE.ShaderMaterial; shadow: THREE.Mesh; stride: number; yaw: number; x: number; z: number; /** Which monster it is playing. */ part?: FoeKind }
const WALL = 0x8f3f2a;
const SHADE: Record<FoeKind, [CastName, number]> = { robot: ['stagehand', .46], trolley: ['trolley', .55], drone: ['drone', .4], greebly: ['greebly', .3], mower: ['mower', .5], scout: ['scout', .42], ant: ['ant', .5], scorpion: ['scorpion', .5], weed: ['weed', .42], gill: ['gill', .42], lily: ['lily', .5], leech: ['leech', .3], stitch: ['stitch', .5], bat: ['bat', .34], brain: ['brain', .42], blob: ['blob', .5], greaser: ['greaser', .36], jukebox: ['jukebox', .55], raptor: ['raptor', .42], ptero: ['ptero', .4], tank: ['tank', .78], balloon: ['balloon', .36], wax: ['wax', .4], horse: ['horse', .5], dummy: ['dummy', .42], mummy: ['mummy', .42], hat: ['hat', .36], spider: ['spider', .5], trooper: ['trooper', .42], crater: ['crater', .01], pod: ['pod', .36], hound: ['hound', .46], drift: ['drift', .8], tread: ['tread', .5], plane: ['plane', .6], usher: ['usher', .4], army: ['army', .5] };
const BLOB = [0, .62, .95, 1.36], PACE = 2.5, SHOT_LIFT = .9, SIZE: Record<CastName, number> = { jet: 1.28, rosa: 1.28, arjun: 1.28, chip: 1.28, eight: 1.14, stagehand: 1.14, gaffer: 1.2, makeup: 1.2, runner: 1.2, lizard: 1.2, trolley: 1.12, drone: 1.15, foreman: 1.05, greebly: 1.28, mower: 1.2, scout: 1.25, abductor: 1.12, mothership: 1, ant: 1.25, scorpion: 1.2, weed: 1.2, queen: 1, gill: 1.15, lily: 1.15, leech: 1.35, gilbert: 1, stitch: 1.2, bat: 1.35, brain: 1.2, brayne: .92, blob: 1, greaser: 1.24, jukebox: 1.16, dessert: 1, raptor: 1.25, ptero: 1.15, tank: 1.12, regina: 1, balloon: 1.15, wax: 1.24, horse: 1.1, grin: 1.08, dummy: 1.24, mummy: 1.22, hat: 1.05, manager: 1.12, spider: 1.15, trooper: 1.2, usher: 1.2, crater: .92, selenia: 1, pod: 1.2, hound: 1.2, drift: 1.12, dolores: 1, shoe: 1, palm: 1, tread: 1.18, plane: 1.3, army: 1.25, bike: 1, skiff: 1, flagship: 1, zorvane: 1.2 };   // shots are drawn at gun height; the rules only care about the floor plan
interface Bit { o: THREE.Object3D; v: THREE.Vector3; spin: number; life: number; full: number; kind: 'chunk' | 'word' | 'ring' }

export class View {
  private renderer: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.OrthographicCamera(); readonly room = new THREE.Group(); private back: THREE.Mesh; private reel!: Reel; private stage: BossStage | null = null; private desert!: Desert; private lagoon!: Lagoon; private castle!: Castle; private diner!: Diner; private valley!: Valley; private carnival!: Carnival; private store!: Store; private lunar!: Lunar; private polar!: Polar; private town!: Town; private cinema!: Cinema; private yawns = new Map<object, number>(); private craft: { fig: Figure; beam: THREE.Mesh; pool: THREE.Mesh }[] = [];
  private game!: Game; private heroes: Player[] = []; private foes = new Map<object, Player>(); private crew: Player[] = []; private picks: Actor[] = []; private levers: Actor[] = []; private mics: Actor[] = [];
  private shots = new Map<object, THREE.Mesh>(); private bits: Bit[] = []; private belts: { m: THREE.ShaderMaterial; b: Belt }[] = []; private steps: { mesh: THREE.Mesh[]; i: number }[] = []; private lifts: THREE.Mesh[] = [];
  private flats: { o: THREE.Object3D; tip: number }[] = []; private cones = new Map<object, { cone: THREE.Mesh; pool: THREE.Mesh; mat: THREE.MeshBasicMaterial }>(); /** What has been built for each of the scene's props, for anything that needs to find it again. */ readonly props: THREE.Object3D[] = []; private wreckage!: Wreckage; readonly spin: { o: THREE.Object3D; v: number }[] = [];
  private bulbs: THREE.MeshBasicMaterial[] = []; private leaves: THREE.Object3D[] = []; private mat: THREE.Mesh | null = null; 
  lights = new Lighting(undefined, this.room, null); private focus = new THREE.Vector3(); private zoom = 1; private shake = 0; private ray = new THREE.Raycaster(); private first = true;
  readonly set = toon(true); private shadowMat = flat(C.ink, 0.42); private shadowGeo = new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2);
  private boltGeo = tube(0.09, 0.04, 0.55, C.cream, 0, 0, 0, [0, 0, -Math.PI / 2], 8); private ballGeo = new THREE.IcosahedronGeometry(0.17, 1); private chunkGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  readonly mats = { cream: flat(C.cream), yellow: flat(C.yellow), red: flat(C.red), ink: flat(C.ink), cyan: flat(C.cyan), tin: flat(0xd9d2c0), pink: flat(C.pink), orange: flat(C.orange) };

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.back = rays(C.orange, 0xd4531a); this.scene.add(this.back, this.room); shared.uLine.value = .0145;
    addEventListener('resize', () => this.resize()); this.resize();
  }
  private resize() { this.renderer.setSize(innerWidth, innerHeight, false); (this.back.material as THREE.ShaderMaterial).uniforms.res.value.set(Math.max(1, innerWidth / innerHeight), Math.max(1, innerHeight / innerWidth)); }

  /** Another sky, or some of the way towards one. */
  tint(sky: [number, number], k: number) { const u = (this.back.material as THREE.ShaderMaterial).uniforms; u.a.value.lerp(new THREE.Color(sky[0]), k); u.b.value.lerp(new THREE.Color(sky[1]), k); }
  /** Lends the projector to anything with a scene and a camera of its own. */
  film(scene: THREE.Scene, cam: THREE.Camera) { this.renderer.render(scene, cam); }
  // ---------- Building a scene ----------
  load(game: Game, reel: Reel) {
    this.game = game; this.reel = reel; for (const p of [...this.heroes, ...this.crew, ...this.foes.values(), ...this.craft]) p.fig.dispose(); this.stage?.dispose(); this.zaps = []; this.standee?.fig.dispose(); this.standee = null;
    const sky = (this.back.material as THREE.ShaderMaterial).uniforms, mood = reel.set.mood?.(game.level), [high, low] = mood?.sky ?? reel.set.sky; sky.a.value.setHex(high); sky.b.value.setHex(low); free(this.room); this.room.clear(); this.first = true;
    this.heroes = []; this.crew = []; this.clocks = []; this.picks = []; this.levers = []; this.mics = []; this.belts = []; this.steps = []; this.lifts = []; this.flats = []; this.craft = []; this.spin.length = 0; this.bulbs = []; this.bits = [];
    this.foes.clear(); this.shots.clear(); this.cones.clear(); this.leaves = []; this.mat = null; this.props.length = 0; this.lights = new Lighting(mood, this.room, game.level);
    reel.set.build(this, game.level); this.wreckage = new Wreckage(this, game); this.buildSigns(); this.buildMachines(); this.desert = new Desert(this, game); this.lagoon = new Lagoon(this, game); this.castle = new Castle(this, game); this.diner = new Diner(this, game); this.valley = new Valley(this, game); this.carnival = new Carnival(this, game); this.store = new Store(this, game); this.lunar = new Lunar(this, game); this.polar = new Polar(this, game); this.town = new Town(this, game); this.cinema = new Cinema(this, game); this.crate = null; this.stage = game.boss ? reel.stage(this, game) : null;
  }

  private buildSigns() {
    const { level } = this.game, s = level.start, d = level.door, y = level.heights[s.r][s.c] + .02;
    for (const a of [.78, -.78]) this.room.add(new THREE.Mesh(box(1, .02, .16, C.pink, s.c + .5, y, s.r + .5, [0, 0, 0]).translate(-s.c - .5, 0, -s.r - .5).rotateY(a).translate(s.c + .5, 0, s.r + .5), this.set));
    for (const g of level.def.signs) { const p = textPlane(g.text, g.w); p.position.set(g.x, g.y, g.z); if (g.side === 'front') p.position.z += .56; else { p.rotation.y = Math.PI / 2; p.position.x += .56; } p.rotation.z = -.03; this.room.add(p); }
    if (d) this.buildDoor(d.c + 1, level.heights[d.r][d.c], d.r);
  }

  /** The way out: a soundstage with sliding doors and a dark interior you walk into. */
  private buildDoor(x: number, y: number, z: number) {
    const o = new THREE.Group(), face: Shape[] = [], gold = C.yellow; o.position.set(x, y, z); this.room.add(o);
    for (const s of [-1, 1]) face.push(box(.62, 2.95, .34, C.teal, s * 1.36, 1.475, -.12), box(.16, 2.7, .46, gold, s * 1.06, 1.35, -.08), box(.1, 2.5, .4, C.tealDark, s * 1.36, 1.35, -.08), soft(.72, .24, .56, C.cream, s * 1.38, .12, -.1), box(.5, .16, .5, C.cream, s * 1.38, 2.98, -.1), box(.36, .16, .44, gold, s * 1.38, 3.12, -.1), tube(0, .13, .5, gold, s * 1.38, 3.42, -.1, [0, 0, 0], 4));
    face.push(box(2.3, .62, .42, C.teal, 0, 2.94, -.1), box(2.3, .1, .5, gold, 0, 2.66, -.08), box(1.7, .22, .42, C.cream, 0, 3.34, -.1), box(1.1, .2, .4, gold, 0, 3.54, -.1), box(3.3, .14, 2.9, 0x8f3f2a, 0, 3.02, -1.6), box(.12, 3, 2.9, C.tealDark, -1.62, 1.5, -1.6), box(.12, 3, 2.9, C.tealDark, 1.62, 1.5, -1.6));
    for (let i = -3; i <= 3; i++) face.push(box(.07, .62 - Math.abs(i) * .09, .06, gold, i * .13, 3.92 - Math.abs(i) * .05, -.1, [0, 0, -i * .2]));
    o.add(build(face, toon(), .02));
    const dark = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.95, 2.8), new THREE.MeshBasicMaterial({ color: 0x120a24, side: THREE.BackSide })); dark.position.set(0, 1.48, -1.72); o.add(dark);
    const sill = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.6).rotateX(-Math.PI / 2), flat(0x2a1c4a)); sill.position.set(0, .015, -1.3); o.add(sill);
    for (const s of [-1, 1]) {
      const star: Shape[] = [box(1, 2.6, .1, 0xc63a2a, s * .5, 1.3, 0), box(.86, 2.42, .05, 0xe0533a, s * .5, 1.3, .05), box(.05, 2.6, .14, gold, s * .03, 1.3, 0), box(.86, .08, .07, gold, s * .5, .34, .06), box(.86, .08, .07, gold, s * .5, 2.28, .06)];
      for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI; star.push(box(.075, .62, .06, i % 2 ? C.cream : gold, s * Math.sin(a) * .42, 1.32 + Math.cos(a) * .42, .08, [0, 0, -s * a])); } star.push(tube(.2, .2, .08, C.cream, s * .1, 1.32, .08, [Math.PI / 2, 0, 0]));
      const leaf = new THREE.Group(); leaf.add(build(star.map(q => q), toon(), .016)); leaf.position.z = -.38; o.add(leaf); this.leaves.push(leaf);
    }
    const sign = textPlane('EXIT, IF YOU DARE', 2.1); sign.position.set(0, 2.95, .13); o.add(sign);
    for (let i = 0; i < 22; i++) { const m = flat(C.cream), b = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), m), u = i < 7 ? [-1.06, .3 + i * .37] : i < 15 ? [-.92 + (i - 7) * .263, 2.66] : [1.06, 2.52 - (i - 15) * .37]; b.position.set(u[0], u[1], .19); o.add(b); this.bulbs.push(m); }
    this.mat = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .9).rotateX(-Math.PI / 2), flat(C.yellow, .5)); this.mat.position.set(0, .03, .52); o.add(this.mat);
  }

  private buildMachines() {
    const { game } = this, { def, heights } = game.level;
    for (const b of def.belts) {
      const along = DIRS[b.dir][0] !== 0, len = along ? b.w : b.d, wide = along ? b.d : b.w, m = beltMaterial(len, wide), p = new THREE.Mesh(new THREE.PlaneGeometry(wide, len).rotateX(-Math.PI / 2), m);
      p.rotation.y = { '^': 0, v: Math.PI, '<': Math.PI / 2, '>': -Math.PI / 2 }[b.dir]; p.position.set(b.c + b.w / 2, heights[b.r][b.c] + .02, b.r + b.d / 2); this.room.add(p); this.belts.push({ m, b });
    }
    const slate = toon();
    game.ramps.forEach((r, i) => { const mesh: THREE.Mesh[] = []; for (let k = 0; k <= r.def.len * 2; k++) { const m = build([box(1.92, 1, .5, 0x4a3f73, 0, -.5, 0), box(1.92, .06, .12, C.yellow, 0, .01, .2)], slate, .02); this.room.add(m); mesh.push(m); } this.steps.push({ mesh, i }); });
    for (const l of game.lifts) { const m = build([box(.98, 3.4, .98, 0x4a3f73, 0, -1.75, 0), box(.98, .12, .98, C.yellow, 0, -.06, 0), box(.7, .02, .16, C.ink, 0, .01, 0), box(.16, .02, .7, C.ink, 0, .01, 0)], toon()); m.position.set(l.def.c + .5, l.y, l.def.r + .5); this.room.add(m); this.lifts.push(m); }
    game.levers.forEach(l => { const a = this.actor(this.reel.set.lever(), .4); this.place(a, l.x, l.y, l.z, 0, 1, l.y); this.levers.push(a); });
    game.mics.forEach(m => { const a = this.actor(cast.mic(), .2); a.root.position.set(m.x, m.y, m.z); a.root.rotation.y = -.6; this.mics.push(a); });
    for (const q of game.saucers) { const fig = figure('abductor'), mat = beamMaterial(C.cyan), h = q.def.top + 2.1 - q.def.low + (q.def.low > 0 ? 2.5 : 0), beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, BEAM, h, 32, 1, true).translate(0, h / 2, 0), mat), pool = new THREE.Mesh(new THREE.CircleGeometry(BEAM, 32).rotateX(-Math.PI / 2), flat(C.cyan, .4)); mat.uniforms.tall.value = h; fig.root.scale.setScalar(SIZE.abductor); pool.visible = q.def.low === 0; this.room.add(fig.root, beam, pool); this.craft.push({ fig, beam, pool }); }
    for (const f of game.flats) { const o = new THREE.Group(); o.add(build([box(1, FLAT_H, .1, WALL, 0, FLAT_H / 2, 0), box(.8, .7, .04, 0xe07a45, 0, .6, .06), box(.8, .8, .04, 0xe07a45, 0, 1.6, .06)], this.set)); const t = textPlane('WALL', .8); t.position.set(0, 1.62, .1); o.add(t); o.position.set(f.x + .1, f.y, f.z); o.rotation.y = -Math.PI / 2; this.room.add(o); this.flats.push({ o, tip: 0 }); }
  }

  actor(m: cast.Model, shade = .34): Actor {
    const shadow = new THREE.Mesh(this.shadowGeo, this.shadowMat); shadow.scale.setScalar(shade); shadow.userData.size = shade; this.room.add(m.root, shadow); return { ...m, shadow };
  }
  player(name: CastName, shade = .36): Player {
    const fig = figure(name), shadow = new THREE.Mesh(this.shadowGeo, this.shadowMat); shade *= SIZE[name]; shadow.scale.setScalar(shade); shadow.userData.size = shade; fig.root.scale.setScalar(SIZE[name]); this.room.add(fig.root, shadow); return { fig, root: fig.root, paint: fig.material, shadow, stride: 0, yaw: NaN, x: 0, z: 0 };
  }
  /** Turns smoothly, and measures ground covered since the last frame. */
  private step(p: Player, x: number, y: number, z: number, fx: number, fz: number, floor: number, dt: number) {
    const want = Math.atan2(fx, fz); if (Number.isNaN(p.yaw)) { p.yaw = want; p.x = x; p.z = z; } let d = want - p.yaw; d -= Math.round(d / 6.2832) * 6.2832; p.yaw += d * Math.min(1, dt * 20); p.x = x; p.z = z;
    this.place(p, x, y, z, Math.sin(p.yaw), Math.cos(p.yaw), floor);
  }
  /** Characters well outside the picture are not drawn. */
  private inShot(x: number, z: number) { return Math.hypot(x - this.focus.x, z - this.focus.z) < 11.5 * this.zoom * Math.max(1, innerWidth / innerHeight / 1.6); }
  place(a: { root: THREE.Object3D; shadow: THREE.Mesh }, x: number, y: number, z: number, fx: number, fz: number, floor: number) {
    a.root.position.set(x, y, z); a.root.rotation.y = Math.atan2(fx, fz); a.shadow.visible = floor > -Infinity; a.shadow.position.set(x, floor + .035, z);
    a.shadow.scale.setScalar(a.shadow.userData.size * Math.max(.6, 1 - (y - floor) * .13));
  }

  // ---------- Effects ----------
  word(text: string, star: string, x: number, y: number, z: number, size = 2) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wordTexture(text, star), depthTest: false, transparent: true })); s.position.set(x, y, z); s.userData.size = size; s.renderOrder = 5; this.room.add(s); this.bits.push({ o: s, v: new THREE.Vector3(0, 1.1, 0), spin: 0, life: .65, full: .65, kind: 'word' });
  }
  chunks(n: number, mats: THREE.Material[], e: { x: number; y: number; z: number }, size: number, force = 1) {
    for (let i = 0; i < n; i++) { const o = new THREE.Mesh(i % 2 ? this.ballGeo : this.chunkGeo, mats[i % mats.length]); o.position.set(e.x, e.y, e.z); o.scale.setScalar(size * (.5 + Math.random())); this.room.add(o); const life = .45 + Math.random() * .4; this.bits.push({ o, v: new THREE.Vector3((Math.random() - .5) * 8 * force, 2 + Math.random() * 6 * force, (Math.random() - .5) * 8 * force), spin: Math.random() * 12, life, full: life, kind: 'chunk' }); }
  }
  wave(x: number, y: number, z: number, r: number, color: number) { const o = new THREE.Mesh(new THREE.RingGeometry(.72, 1, 36).rotateX(-Math.PI / 2), flat(color, .95)); o.position.set(x, y, z); o.userData.size = r; this.room.add(o); this.bits.push({ o, v: new THREE.Vector3(), spin: 0, life: .4, full: .4, kind: 'ring' }); }
  jolt(n: number) { if (comfort.shake) this.shake = Math.max(this.shake, n); }
  /** A boss going to pieces, bang by bang. */
  finale(where: () => { x: number; y: number; z: number }, mats: THREE.Material[]) { const words = ['BOOM!', 'KRAK!', 'KABOOM!', 'SPROING!'], stage = this.stage; for (let i = 0; i < 7; i++) setTimeout(() => { if (this.stage !== stage) return; const p = where(); this.word(words[i % 4], '#e4251b', p.x, p.y, p.z, 2.6); this.chunks(12, mats, p, 1.5, 1.4); this.jolt(.5); }, i * 330); }
  onEvent(e: GameEvent) {
    const { cream, yellow, red, tin, ink, pink, cyan, orange } = this.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)], shake = (n: number) => this.jolt(n);
    if (this.wreckage.event(e) || this.stage?.event(e) || this.cinema.event(e) || this.town.event(e) || this.polar.event(e) || this.lunar.event(e) || this.store.event(e) || this.carnival.event(e) || this.valley.event(e) || this.diner.event(e) || this.castle.event(e) || this.lagoon.event(e) || this.desert.event(e)) return;
    switch (e.name) {
      case 'boom': this.word(pick('KRAK!', 'SPROING!', 'KA-CLANK!', 'FZZT!'), '#e4251b', e.x, e.y + 1, e.z); this.chunks(14, [tin, ink, orange], e, 1); shake(.2); break;
      case 'hit': this.chunks(3, [cream, yellow], e, .5); break;
      case 'wall': this.chunks(2, [cream], e, .4, .6); break;
      case 'clang': if (Math.random() < .35) this.word('CLANG!', '#2b7c8c', e.x, e.y + .7, e.z + .6, 1.3); this.chunks(1, [cream], e, .4); break;
      case 'hurt': this.word('OOF!', '#fff1cf', e.x, e.y + 2.8, e.z, 1.4); this.chunks(6, [red, cream], { ...e, y: e.y + .6 }, .6); shake(.28); break;
      case 'free': case 'revive': this.chunks(14, [yellow, cream, pink], { ...e, y: e.y + .7 }, .5); break;
      case 'gem': case 'snack': case 'bombUp': this.chunks(8, [yellow, cream], { ...e, y: e.y + .5 }, .4, .7); this.word({ gem: 'ZAP UP!', snack: 'SNACK!', bombUp: '+1 BOMB' }[e.name], '#2b7c8c', e.x, e.y + 2.7, e.z, 1.5); break;
      case 'meteor': for (const r of [1, .75, .5]) this.wave(e.x, e.y + .15, e.z, 4.5 * r, r === .75 ? C.cream : C.orange); this.word('KRAKOOM!', '#e4251b', e.x, e.y + 2.8, e.z, 3.4); this.chunks(18, [yellow, orange, ink], e, .8, 1.2); shake(.5); break;
      case 'gravity': for (const r of [1, .66, .33]) this.wave(e.x, e.y + .15 + r * .4, e.z, 4.5 * r, r === .66 ? C.cream : 0x9a6cff); this.word('HIC!', '#6a35b8', e.x, e.y + 2.8, e.z, 2.6); shake(.2); break;
      case 'plop': this.word(pick('THUD!', 'WHUMP!', 'CLONK!'), '#6a35b8', e.x, e.y + 1.1, e.z, 1.6); this.chunks(5, [cream, ink], e, .4); shake(.12); break;
      case 'stuntDouble': this.word('STUNT DOUBLE!', '#2b7c8c', e.x, e.y + 3.1, e.z, 2.8); this.chunks(10, [cream, yellow], { ...e, y: e.y + .4 }, .5); break;
      case 'charge': this.word('WHOOM!', '#e4251b', e.x, e.y + 2.5, e.z, 1.7); this.chunks(6, [orange, yellow], { ...e, y: e.y + .2 }, .5); break;
      case 'bonk': this.word(pick('BONK!', 'WHUD!', 'OOMPH!'), '#e4251b', e.x, e.y + 1, e.z, 1.9); this.chunks(6, [yellow, cream], e, .5); shake(.25); break;
      case 'blink': for (const p of [e, this.game.heroes.reduce((a, b) => a.who === 'arjun' ? a : b)]) { this.wave(p.x, p.y + .9, p.z, .8, 0x59f0ff); this.wave(p.x, p.y + .1, p.z, .6, C.cream); this.chunks(6, [cyan, cream], { x: p.x, y: p.y + .8, z: p.z }, .3, .5); } this.word('VWIP!', '#2b7c8c', e.x, e.y + 2, e.z, 1.4); break;
      case 'ricochet': if (Math.random() < .35) this.word(pick('PTANG!', 'BOING!', 'SPANG!'), '#2f8fd0', e.x, e.y + 2, e.z, 1.4); this.chunks(3, [cream, yellow], e, .3, .7); break;
      case 'teaBreak': this.word('TEA BREAK!', '#4fae3a', e.x, e.y + 3.3, e.z, 4.6); this.wave(e.x, e.y, e.z, 9, C.cream); this.chunks(16, [cream, orange], { ...e, y: e.y + 1 }, .5, 1.4); this.jolt(.2); break;
      case 'crate': if (Math.random() < .5) this.word(pick('FRAGILE!', 'THIS WAY UP!', 'FLUMP!'), '#c98d5a', e.x, e.y + 2.4, e.z, 1.7); this.chunks(5, [cream, orange], e, .35, .6); break;
      case 'returned': this.word('RETURN TO SENDER!', '#ff5fa8', e.x, e.y + 2.2, e.z, 2.4); this.chunks(8, [cream, yellow], e, .4, .9); break;
      case 'roll': if (Math.random() < .4) this.word('TA-DAAA!', '#fff1cf', e.x, e.y + 2.6, e.z, 1.7); this.chunks(4, [cream], e, .35, .5); break;
      case 'faint': this.word(pick('THAT’S GARY!', 'I’M ON YOUR SIDE!', 'OW! HUMAN!', 'FRIENDLY FIRE!', 'WRONG GUY!', 'MY GOOD ARM!'), '#f26b1d', e.x, e.y + 2.8, e.z, 2.8); this.chunks(6, [yellow, cream], { ...e, y: e.y + 1.4 }, .4, .7); break;
      case 'punch': break;
      case 'arc': case 'pistol': case 'rivet': case 'shoot': { const h = this.game.heroes.reduce((a, b) => Math.hypot(a.x - e.x, a.z - e.z) <= Math.hypot(b.x - e.x, b.z - e.z) ? a : b), s = new THREE.Sprite(this.muzzle); s.position.set(e.x + h.fx * 1.15, e.y + 1.5, e.z + h.fz * 1.15); s.scale.setScalar((e.name === 'pistol' ? 1.5 : .75) + Math.random() * .3); s.renderOrder = 4; this.room.add(s); this.bits.push({ o: s, v: new THREE.Vector3(), spin: 0, life: .05, full: .05, kind: 'chunk' }); break; }
      case 'doorOpen': this.word('WHOOSH!', '#2b7c8c', e.x, e.y + 3.2, e.z + .5, 1.9); break;
      case 'doorShut': this.word('SLAM!', '#e4251b', e.x, e.y + 1.7, e.z + .4, 2.6); shake(.35); this.chunks(6, [cream], { ...e, y: e.y + .2 }, .4); break;
      case 'land': this.chunks(3, [cream], e, .3, .5); break;
      case 'bomb': for (const r of [1, .7]) this.wave(e.x, e.y + .15, e.z, BOMB_RADIUS * r, r === 1 ? C.yellow : C.cream); this.word('FWOOSH!', '#f26b1d', e.x, e.y + 2.6, e.z, 3); shake(.4); break;
      case 'zap': this.word('ZZZAP!', '#e4251b', e.x, e.y + .9, e.z, 1.8); this.wave(e.x, e.y + .08, e.z, LIGHT, C.red); break;
      case 'rattle': this.word('RATTLE', '#f26b1d', e.x, e.y + 2, e.z, 1.3); break;
      case 'crash': this.word('CRASH!', '#e4251b', e.x, e.y + 1, e.z, 1.7); this.chunks(8, [cream, pink], { ...e, y: e.y + .7 }, .4); shake(.2); break;
      case 'plunge': this.word('AIEEE!', '#2b7c8c', e.x, e.y - .4, e.z, 1.7); break;
      case 'mic': this.word('SNIP!', '#2b7c8c', e.x, e.y + .3, e.z, 1.5); break;
      case 'splat': this.word(pick('SPLUT!', 'GLORP!', 'SQUEEE!'), '#4fae3a', e.x, e.y + .8, e.z, 1.9); this.chunks(14, [this.slime, this.slime, red], e, .7); shake(.12); break;
      case 'mown': this.word('CHOP!', '#4fae3a', e.x, e.y + 1.2, e.z, 2); this.chunks(12, [this.slime, cream], { ...e, y: e.y + .4 }, .5, 1.2); break;
      case 'gnome': this.word('SURPRISE!', '#4fae3a', e.x, e.y + 1.9, e.z, 1.9); this.chunks(8, [cream, this.slime], { ...e, y: e.y + .7 }, .4); break;
      case 'giggle': this.word('HEE HEE', '#fff1cf', e.x, e.y + 1.9, e.z, 1); break;
      case 'rev': this.word('VRRRM!', '#e4251b', e.x, e.y + 1.6, e.z, 1.7); break;
      case 'stall': this.word('PUT-PUT', '#2b7c8c', e.x, e.y + 1.5, e.z, 1.6); this.chunks(8, [this.slime, cream], { ...e, y: e.y + .4 }, .4); shake(.15); break;
      case 'splash': this.word('SPLOOSH!', '#2b7c8c', e.x, .6, e.z, 2.4); this.chunks(16, [cyan, cream], e, .6, 1.2); this.wave(e.x, -.2, e.z, 1.4, C.cream); break;
      case 'beamUp': this.word('WOOOOO!', '#2b7c8c', e.x, e.y + 2.9, e.z, 1.7); break;
      case 'blast': this.word('KABOOM!', '#f26b1d', e.x, e.y + 1.1, e.z, 3.2); this.wave(e.x, .1, e.z, 2, C.yellow); this.chunks(18, [yellow, red, ink, cream], e, 1.2, 1.3); shake(.5); break;
    }
  }

  // ---------- Every frame ----------
  draw(dt: number) {
    const { game } = this, t = performance.now() / 1000; shared.uTime.value = t;
    shared.uRight.value.copy(RIGHT); shared.uUp.value.copy(UP); shared.uCam.value.copy(CAM); shared.uSun.value.set(.25, .85, .5).normalize(); shared.uDots.value = 7; shared.uLine.value = .0145; shared.uSeen.value = 0;
    game.heroes.forEach((h, i) => {
      const a = this.heroes[i] ??= this.player(h.who, .33), sp = Math.hypot(h.vx, h.vz), s = Math.sin(a.yaw || 0), c = Math.cos(a.yaw || 0);
      this.step(a, h.x, h.y, h.z, h.fx, h.fz, game.groundAt(h.x, h.z, h.y), dt); const slip = slipping(h); if (h.grounded && !slip) a.stride += sp * dt / PACE;
      const tumble = h.who === 'chip' && h.dash > 0, ram = h.who === 'rosa' && h.dash > 0;
      ACT[h.who](a.fig, { fwd: h.vx * s + h.vz * c, side: h.vx * c - h.vz * s, grounded: h.grounded && !tumble, vy: tumble ? 3 : h.vy, t: t + i * 2, stride: a.stride, hover: h.hovering, kick: Math.max(0, Math.min(1, h.who === 'jet' ? h.cool * 9 : h.who === 'chip' ? h.cool * 4 : h.cool * 6)), jab: ram ? 1 : h.jab, lean: ram ? .75 : tumble ? .9 : h.safe > .95 ? -.3 : slip ? Math.sin(t * 13) * .16 - .28 : 0 });
      const spin = tumble ? (1 - h.dash / .44) * 6.2832 : 0, mid = .78 * SIZE.chip; a.root.rotation.order = 'YXZ'; a.root.rotation.x = spin; if (tumble) { a.root.rotation.y = Math.atan2(h.dashX, h.dashZ); a.root.position.y += mid - Math.cos(spin) * mid; const back = Math.sin(spin) * mid; a.root.position.x -= Math.sin(a.root.rotation.y) * back; a.root.position.z -= Math.cos(a.root.rotation.y) * back; }
      const boxed = h.who === 'eight' && h.dash > 0 && !h.down; if (boxed && !this.crate) this.room.add(this.crate = build(packing(), toon(), .025)); if (h.who === 'eight' && this.crate) { this.crate.visible = boxed; this.crate.position.set(h.x, h.y + Math.abs(Math.sin(t * 26)) * .05, h.z); this.crate.rotation.set(0, Math.atan2(h.dashX, h.dashZ), Math.sin(t * 31) * .05); }
      if (ram) this.chunks(1, [this.mats.orange, this.mats.yellow], { x: h.x - h.fx * .5, y: h.y + .8, z: h.z - h.fz * .5 }, .5, .4);
      a.root.visible = !h.down && !boxed && (game.through(h) || !(comfort.flashes && h.safe > 0 && h.dash <= 0 && Math.sin(t * 40) > .3)); a.paint.uniforms.uFlash.value.set(1, .95, .8, !comfort.flashes && h.safe > 0 && h.dash <= 0 ? .9 : 0); if (h.down) a.shadow.visible = false; else if (!game.through(h)) shared.uHeroes.value[shared.uSeen.value++].set(h.x, h.y, h.z);
      if (h.hovering && Math.random() < .6) this.chunks(1, [this.mats.cream], { x: h.x - h.fx * .3, y: h.y + .5, z: h.z - h.fz * .3 }, .35, .25);
    });
    this.drawFoes(dt, t); this.drawThings(dt, t); this.wreckage.draw(t); this.desert.draw(t, dt); this.lagoon.draw(t, dt); this.castle.draw(t, dt); this.diner.draw(t, dt); this.valley.draw(t, dt); this.carnival.draw(t, dt); this.store.draw(t, dt); this.lunar.draw(t, dt); this.polar.draw(t, dt); this.town.draw(t, dt); this.cinema.draw(t, dt); this.stage?.draw(t, dt);
    for (const [s, m] of this.shots) if (!game.shots.includes(s as never)) { this.room.remove(m); this.shots.delete(s); }
    for (const s of game.shots) {
      let m = this.shots.get(s);
      if (!m) { m = new THREE.Mesh(this.shotGeo[s.kind], { spit: this.mats.red, bolt: this.mats.cyan, fist: this.mats.yellow, slug: this.mats.orange, thought: this.mats.pink, disc: this.vinyl, rivet: this.mats.pink }[s.kind]); if (s.kind === 'disc') m.add(new THREE.Mesh(this.labelGeo, this.mats.pink)); const halo = new THREE.Mesh(m.geometry, this.halo); halo.scale.setScalar(1.45); m.add(halo); m.rotation.y = -Math.atan2(s.vz, s.vx); this.shots.set(s, m); this.room.add(m); }
      m.position.set(s.x, s.y + SHOT_LIFT, s.z); if (s.enemy) m.scale.setScalar(1.1 + Math.sin(t * 30) * .2); if (s.kind === 'disc') { m.rotation.y = t * 22; m.scale.setScalar(1.25); } if (s.kind === 'thought') { m.scale.setScalar(1.25 + Math.sin(t * 14) * .2); m.rotation.y = t * 5; } if (s.kind === 'fist') m.scale.setScalar((1.25 - s.life * 3) * (.7 + s.size)); if (s.kind === 'slug') m.scale.setScalar(.9 + s.size * 2); if (s.kind === 'rivet') { m.rotation.y = -Math.atan2(s.vz, s.vx); m.scale.setScalar(.62 + s.power * .24); }
    }
    this.drawArcs(); this.drawDouble(t); this.drawBits(dt); for (const g of this.spin) g.o.rotation.z += g.v * dt; if (this.mat) { const k = game.door.open; this.leaves.forEach((l, i) => { l.position.x = (i ? 1 : -1) * k * 1.02; l.scale.x = 1 - k * .46; }); (this.mat.material as THREE.MeshBasicMaterial).opacity = .35 + Math.sin(t * 5) * .2; }
    this.bulbs.forEach((b, i) => b.color.setHex((Math.floor(t * 5) + i) % 3 ? C.cream : C.red));
    this.light(); this.moveCamera(dt); this.lights.draw(this.focus, dt, this.cam.right, this.cam.top); this.renderer.render(this.scene, this.cam);
  }
  /** What lights the picture besides the scenery: a follow spot on each hero, every shot, every bang and every saucer. */
  private light() {
    const { game, lights } = this; for (const h of game.heroes) if (!h.down) lights.follow(h.x, h.y + 2.2, h.z, 3.3, 0xfff1dc);
    for (const b of this.bits) if (b.kind === 'ring') lights.shine(b.o.position.x, b.o.position.y + .8, b.o.position.z, b.o.userData.size * 1.5, 0xffb060, false);
    for (const q of game.saucers) if (q.on) lights.shine(q.x, 1.6, q.z, 4.2, 0x8ffff2);
    for (const f of game.foes) if (f.kind === 'scout') lights.shine(f.x, f.y + .5, f.z, 2.4, 0xff9ad8);
    for (const s of game.shots.slice(-4)) lights.shine(s.x, s.y + SHOT_LIFT, s.z, 1.5, s.enemy ? 0xff8a70 : 0x9ffcff);
  }
  private slime = flat(0x86d63c); private vinyl = flat(0x5a3fd0); private labelGeo = new THREE.BoxGeometry(.3, .13, .14); private muzzle = new THREE.SpriteMaterial({ map: flare(), depthTest: false });
  private crate: THREE.Object3D | null = null; private shotGeo = { rivet: new THREE.LatheGeometry([[0, -.2], [.06, -.2], [.065, .04], [.16, .05], [.15, .12], [.09, .18], [0, .2]].map(([x, y]) => new THREE.Vector2(x, y)), 14).rotateZ(Math.PI / 2), spit: this.ballGeo, disc: new THREE.CylinderGeometry(.34, .34, .09, 22), thought: new THREE.TorusKnotGeometry(.16, .075, 48, 6, 2, 3), bolt: this.boltGeo, fist: new THREE.TorusGeometry(.42, .1, 8, 26, 4.2).rotateZ(-2.1).rotateX(Math.PI / 2).scale(1, 1.4, 1), slug: new THREE.CapsuleGeometry(.13, .34, 4, 12).rotateZ(Math.PI / 2) };
  private zaps: THREE.Mesh[] = []; private wire = new THREE.CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2);
  /** Lightning, redrawn crooked every frame. */
  private drawArcs() {
    let n = 0; const seg = (a: THREE.Vector3, b: THREE.Vector3, w: number, m: THREE.Material) => { const o = this.zaps[n] ??= new THREE.Mesh(this.wire, m); n++; o.material = m; if (!o.parent) this.room.add(o); o.visible = true; o.position.copy(a).lerp(b, .5); o.scale.set(w, w, a.distanceTo(b)); o.lookAt(b); };
    for (const { pts } of this.game.arcs) for (let i = 1; i < pts.length; i++) { let a = new THREE.Vector3(pts[i - 1].x, pts[i - 1].y + SHOT_LIFT * .8, pts[i - 1].z); const from = a.clone(), to = new THREE.Vector3(pts[i].x, pts[i].y + SHOT_LIFT * .8, pts[i].z), k = Math.max(3, Math.ceil(from.distanceTo(to) * 2.2)); for (let q = 1; q <= k; q++) { const b = from.clone().lerp(to, q / k); if (q < k) b.add(new THREE.Vector3((Math.random() - .5) * .5, (Math.random() - .5) * .5, (Math.random() - .5) * .5)); seg(a, b, .15, this.halo); seg(a, b, .085, this.mats.cyan); seg(a, b, .04, this.mats.cream); a = b; } }
    for (; n < this.zaps.length; n++) this.zaps[n].visible = false;
  }
  private standee: { fig: Figure; root: THREE.Group } | null = null;
  /** Chip's stunt double is a cardboard cut-out of Chip. It has already had better reviews. */
  private drawDouble(t: number) {
    const l = this.game.lure; if (!l) { if (this.standee) { this.room.remove(this.standee.root); this.standee.fig.dispose(); this.standee = null; } return; }
    if (!this.standee) { const fig = figure('chip'), root = new THREE.Group(); ACT.chip(fig, { t: 1.2, arms: 'cheer' }); fig.root.scale.set(SIZE.chip, SIZE.chip, .09); root.add(fig.root, build([box(1.05, .08, .5, 0xb98a55, 0, .04, 0), box(.08, 1.5, .06, 0xb98a55, 0, .75, -.14, [.12, 0, 0])], toon())); this.room.add(root); this.standee = { fig, root }; }
    const { root, fig } = this.standee, last = l.life < 1.2 && Math.sin(t * 30) > 0; root.position.set(l.x, l.y, l.z); root.rotation.set(0, Math.PI / 4, l.flash > 0 ? Math.sin(t * 60) * .16 : Math.sin(t * 3) * .02); fig.material.uniforms.uFlash.value.set(1, last ? .2 : 1, last ? .1 : 1, l.flash > 0 || last ? .6 : 0);
  }
  private halo = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });

  private drawFoes(dt: number, t: number) {
    const { game } = this;
    for (const [f, a] of this.foes) if (!game.foes.includes(f as never)) { this.room.remove(a.root, a.shadow); a.fig.dispose(); this.foes.delete(f); const c = this.cones.get(f); if (c) { this.room.remove(c.cone, c.pool); this.cones.delete(f); } }
    for (const f of game.foes) {
      if (posing(f)) continue;   // the station draws those, as whoever they are pretending to be
      let a = this.foes.get(f); if (a && a.part !== f.kind) { this.room.remove(a.root, a.shadow); a.fig.dispose(); this.foes.delete(f); this.chunks(10, [this.mats.cream, this.mats.yellow], { x: f.x, y: f.y + .8, z: f.z }, .5, .9); a = undefined; }   // a quick change
      if (!a) { this.foes.set(f, a = this.player(...SHADE[f.kind])); a.part = f.kind; }
      const floor = f.path ? f.path.floor : f.kind === 'scout' || f.kind === 'greebly' || f.kind === 'weed' || f.kind === 'bat' || f.kind === 'blob' || f.kind === 'raptor' || f.kind === 'ptero' || f.kind === 'balloon' || f.kind === 'horse' || f.kind === 'hat' || f.kind === 'spider' || f.kind === 'trooper' || f.kind === 'hound' || f.kind === 'plane' || f.kind === 'usher' || f.air && (f.kind === 'gill' || f.kind === 'leech') ? game.groundAt(f.x, f.z, f.y) : f.y, went = Number.isNaN(a.yaw) ? 0 : Math.hypot(f.x - a.x, f.z - a.z); this.step(a, f.x, f.y, f.z, f.fx, f.fz, f.vy < 0 && f.kind === 'trolley' ? -Infinity : floor, dt); if (f.path) a.shadow.visible = false;
      a.root.visible = this.inShot(f.x, f.z); const fl = a.paint.uniforms.uFlash.value; if (f.flash > 0) fl.set(1, 1, 1, .85); else fl.set(.89, .15, .1, f.warn > 0 && blink(t, 45) ? .65 : 0); if (f.kind === 'blob') { const k = BLOB[f.size]; a.root.scale.setScalar(k); a.shadow.scale.multiplyScalar(k); }
      if (f.ice > 0) { if (f.flash <= 0) fl.set(.72, .93, 1, .72); a.root.rotation.z = 0; continue; }
      const dizzy = f.dazed > 0; a.root.rotation.z = f.drop !== null ? Math.sin(t * 1.7 + f.wander) * 1.1 : dizzy ? Math.sin(t * 9) * .22 : 0; if (dizzy && Math.random() < .12) this.chunks(1, [this.mats.yellow], { x: f.x, y: f.y + 1.9, z: f.z }, .45, .3);
      if (f.kind === 'robot') { a.stride += went / 1.25; actStagehand(a.fig, { fwd: Math.min(3, went / Math.max(dt, .001)), stride: a.stride, t: t + f.wander }, f.warn > 0 ? 1 : 0); }
      if (f.kind === 'trolley') { a.stride += went / .13; actTrolley(a.fig, t, a.stride, f.vy < 0 ? 'fall' : f.charging ? 'charge' : f.warn > 0 ? 'rattle' : 'wait'); }
      if (f.kind === 'greebly') { a.stride += went / .62; actGreebly(a.fig, f.asleep ? 'gnome' : f.air ? 'leap' : f.warn > 0 ? 'crouch' : 'run', t + f.wander, a.stride, Math.min(4, went / Math.max(dt, .001)), f.vy); }
      if (f.kind === 'mower') { a.stride += went / .16; actMower(a.fig, t, a.stride, f.air ? 'stall' : f.charging ? 'chase' : f.warn > 0 ? 'rev' : 'mow'); if (!f.air && went > 0 && Math.random() < .5) this.chunks(1, [this.slime], { x: f.x - f.fx * .5, y: f.y + .7, z: f.z - f.fz * .5 }, .25, .35); }
      if (f.kind === 'scout') { actScout(a.fig, t + f.wander, f.warn > 0); a.root.position.y += .45 + Math.sin(t * 4 + f.timer * .2) * .05; }
      if (f.kind === 'ant') { a.stride += went / 1.1; actAnt(a.fig, t + f.wander, a.stride, f.asleep ? 'buried' : f.charging ? 'lunge' : f.warn > 0 ? 'chitter' : 'run'); if (f.asleep) { a.root.position.y -= .66; a.shadow.scale.setScalar(.75); } }
      if (f.kind === 'scorpion') { a.stride += went / .9; actScorpion(a.fig, t + f.wander, a.stride, f.warn); }
      if (f.kind === 'weed') { a.stride += went * 1.7; a.fig.set('body'); a.root.position.y += .55; a.root.rotation.order = 'YXZ'; a.root.rotation.x = a.stride; }
      if (f.kind === 'gill') { a.stride += went / .9; const wet = f.asleep || f.warn > 0 && game.deep(f.x, f.z), bed = !wet && !!game.tide && game.level.kinds[Math.floor(f.z)]?.[Math.floor(f.x)] === 'bed'; actGill(a.fig, f.air ? 'leap' : f.warn > 0 ? 'gather' : wet ? 'swim' : bed ? 'flop' : 'walk', t + f.wander, a.stride, Math.min(3, went / Math.max(dt, .001)), f.vy); if (wet) { a.shadow.visible = false; a.root.position.y += Math.sin(t * 3 + f.x) * .05 + (f.warn > 0 ? .3 : 0); } }
      if (f.kind === 'lily') { const k = this.yawns.get(f) ?? 0, q = k + ((f.charging || f.warn > 0 ? 1 : 0) - k) * Math.min(1, dt * 9); this.yawns.set(f, q); actLily(a.fig, t + f.wander, q, f.charging); }
      if (f.kind === 'leech') { const wet = game.deep(f.x, f.z); actLeech(a.fig, t, f.wander, f.air ? 'leap' : f.warn > 0 ? 'dry' : wet ? 'swim' : 'inch'); if (wet && !f.air) a.shadow.visible = false; }
      if (f.kind === 'stitch') { a.stride += went / 1.15; actStitch(a.fig, t, a.stride, went / Math.max(dt, .001), f.warn > 0, Math.max(0, Math.min(1, f.charge)), f.wander); }
      if (f.kind === 'bat') { actBat(a.fig, t, f.asleep ? 'hang' : f.charging ? 'dive' : f.warn > 0 ? 'gather' : 'fly', f.wander); if (f.asleep) a.root.position.y = f.y + 2.3; else a.root.position.y += .35; }
      if (f.kind === 'brain') { a.stride += went / .8; actBrain(a.fig, t, a.stride, f.warn > 0 ? 'gather' : f.dazed > 0 ? 'think' : 'ward', f.wander); }
      if (f.kind === 'blob') actBlob(a.fig, t, f.wander, f.air ? 'air' : f.warn > 0 ? 'gather' : 'ooze', f.vy);
      if (f.kind === 'greaser') { a.stride += went / 1.1; actGreaser(a.fig, t, a.stride, went / Math.max(dt, .001), f.warn > 0 ? f.charging ? 'comb' : 'snap' : 'cool', f.wander); }
      if (f.kind === 'jukebox') { a.stride += went / .7; actJukebox(a.fig, t, a.stride, f.warn > 0 ? f.charging ? 'bass' : 'pick' : 'walk', f.wander); }
      if (f.kind === 'raptor') { a.stride += went / 1.3; actRaptor(a.fig, byHand(t), byHand(a.stride, 10), f.air ? 'air' : f.warn > 0 ? 'call' : 'run', f.wander); }
      if (f.kind === 'ptero') { actPtero(a.fig, byHand(t), f.warn > 0 ? 'warn' : 'fly', f.wander); a.root.position.y += .45; }
      if (f.kind === 'tank') { a.stride += went / 1.5; actTank(a.fig, byHand(t), byHand(a.stride, 10), f.charging ? 'charge' : f.warn > 0 ? 'snort' : f.air ? f.timer > 0 ? 'dazed' : 'walk' : 'graze', f.hx + f.hz); }
      if (f.kind === 'balloon') { actBalloon(a.fig, t, f.warn > 0 ? 1 - f.warn / .8 : 0, f.wander); a.root.position.y += .75; }
      if (f.kind === 'wax') { a.stride += went / 1.2; actWax(a.fig, t, a.stride, went / Math.max(dt, .001), f.warn > 0, f.warn > 0 && f.warn < .45 && blink(t, 60), f.wander); a.root.visible &&= !f.asleep; if (f.asleep) a.shadow.visible = false; }
      if (f.kind === 'horse') actHorse(a.fig, t, f.wander);
      if (f.kind === 'dummy') actDummy(a.fig, t, f.charging && !f.asleep, f.hx * 3 + f.hz);
      if (f.kind === 'pod') { a.stride += went / 1.2; actPod(a.fig, t + f.wander, a.stride, Math.min(2.6, went / Math.max(dt, .001)), dizzy ? 'dizzy' : f.warn > 0 ? 'throw' : 'walk'); }
      if (f.kind === 'hound') { a.stride += went / 1.1; const skid = f.charging && f.leap <= 0; actHound(a.fig, t + f.wander, a.stride, f.warn > 0 ? 'howl' : skid ? 'skid' : f.charging ? 'dash' : 'prowl'); if (skid) { a.root.rotation.y += Math.sin(t * 11) * .7; if (Math.random() < .5) this.chunks(1, [this.mats.cream], { x: f.x, y: f.y + .1, z: f.z }, .35, .4); } }
      if (f.kind === 'drift') actDrift(a.fig, t + f.wander, f.asleep ? 'asleep' : f.air ? 'flop' : f.warn > 0 ? 'warn' : 'walk');
      if (f.kind === 'tread') { a.stride += went; actTread(a.fig, t + f.wander, a.stride, f.warn > 0 ? 1 : 0); if (f.warn <= 0) a.root.rotation.y = Math.atan2(Math.cos(f.sx), Math.sin(f.sx)); }
      if (f.kind === 'plane') { actPlane(a.fig, t + f.wander, f.charging ? 0 : .34, f.charging, f.warn > 0); if (Math.random() < .3) this.chunks(1, [this.mats.cream], { x: f.x - f.fx * .9, y: f.y + .2, z: f.z - f.fz * .9 }, .22, .2); }
      if (f.kind === 'army') { a.stride += went; actArmy(a.fig, t + f.wander, a.stride, went > .001, f.warn > 0); }
      if (f.kind === 'spider') { a.stride += went / .9; actSpider(a.fig, t + f.wander, a.stride, f.air ? 'leap' : f.warn > 0 ? 'hiss' : 'run'); }
      if (f.kind === 'trooper') { this.lunar.dress(a.fig); a.stride += went / 1.3; actTrooper(a.fig, t + f.wander, { fwd: Math.min(2, went / Math.max(dt, .001)), stride: a.stride }, f.y < floor - .1 || floor === -Infinity ? 'falling' : Math.hypot(f.sx, f.sz) > 1.6 ? 'sliding' : f.warn > 0 ? 'aim' : 'patrol'); }
      if (f.kind === 'usher') { actUsher(a.fig, t + f.wander, f.asleep ? 'walk' : f.charging ? 'dive' : f.warn > 0 ? 'warn' : 'hover', f.asleep ? { lean: .5 + Math.sin(t * 9) * .08, nod: .4, arms: 'rest' } : {}); a.root.rotation.order = 'YXZ'; a.root.rotation.x = f.charging ? 1.05 : 0; a.root.position.y = f.asleep ? f.y - .55 : f.y - (f.charging ? .1 : .75); }
      if (f.kind === 'crater') { a.root.rotation.y = Math.PI / 4; a.shadow.visible = false; actCrater(a.fig, t + f.wander, f.leap > 0 ? 'open' : f.charging ? 'pucker' : f.warn > 0 ? 'aim' : f.timer > 3.7 ? 'sulk' : 'idle'); }
      if (f.kind === 'mummy') { a.stride += went / 1.3; actMummy(a.fig, t, a.stride, went / Math.max(dt, .001), f.leap > 0 ? 'lash' : f.warn > 0 ? 'wind' : 'shop', f.wander); }
      if (f.kind === 'hat') { actHat(a.fig, t, !f.on && f.timer <= 0, !!f.on, f.hx); a.root.position.y += f.on ? .28 : .75; a.root.scale.setScalar(f.on ? .8 : 1.05); if (f.on) a.shadow.visible = false; }
      if (f.path) {
        actDrone(a.fig, t, f.warn > 0, f.path.ax); a.root.position.y += .12 + Math.sin(t * 3) * .06;
        let c = this.cones.get(f); if (!c) { const mat = flat(C.cream, .3); mat.side = THREE.DoubleSide; c = { mat, cone: new THREE.Mesh(new THREE.CylinderGeometry(.3, LIGHT, DRONE_UP - .25, 28, 1, true), mat), pool: new THREE.Mesh(new THREE.CircleGeometry(LIGHT, 30).rotateX(-Math.PI / 2), mat) }; this.room.add(c.cone, c.pool); this.cones.set(f, c); }
        c.cone.position.set(f.x, f.path.floor + (DRONE_UP - .25) / 2, f.z); c.pool.position.set(f.x, f.path.floor + .05, f.z); c.mat.color.setHex(f.warn > 0 ? C.red : C.cream); c.mat.opacity = f.warn > 0 ? .4 + Math.sin(t * 40) * .15 : .3;
      }
    }
  }

  private clocks: THREE.Sprite[] = [];
  /** Seconds until somebody who has fainted can be untied, on a star over where they are lying. */
  private countDown(i: number, c: Game['crew'][number]) {
    const s = this.clocks[i] ??= new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true })), on = c.faint > 0 && !c.free; if (!s.parent) this.room.add(s); s.visible = on && this.inShot(c.x, c.z); if (!on) return;
    const left = Math.ceil(c.faint), map = wordTexture(String(left), '#e4251b'), k = 1.7 + .45 * Math.max(0, 1 - (left - c.faint) * 5); if (s.material.map !== map) { s.material.map = map; s.material.needsUpdate = true; } s.position.set(c.x, c.y + 1.15, c.z); s.scale.set(k, k * .7, 1); s.renderOrder = 4;
  }
  private drawThings(dt: number, t: number) {
    const { game } = this;
    game.crew.forEach((c, i) => { const a = this.crew[i] ??= this.player(CREW[(i + game.level.cols + (game.level.cols > 20 ? 1 : 0)) % 4], .33); this.step(a, c.x, c.y, c.z, c.free ? .7 + Math.sin(t * 3) * .4 : .7, .7, c.y, dt); actCrew(a.fig, t, c.free, i * 1.7); a.root.visible = a.shadow.visible = this.inShot(c.x, c.z) && !game.buried(c); a.root.rotation.order = 'YXZ'; a.root.rotation.x = c.faint > 0 && !c.free ? -1.5 : 0; this.countDown(i, c); if (c.faint > 0 && !c.free) { a.root.position.y += .24; a.root.rotation.y = Math.PI * .75; } });
    game.pickups.forEach((p, i) => { const a = this.picks[i] ??= this.actor(cast.pickup(p.kind), .25); this.place(a, p.x, p.y + .5 + Math.sin(t * 3 + i) * .08, p.z, Math.sin(t * 2), Math.cos(t * 2), p.y); a.root.visible = a.shadow.visible = !p.taken && !game.buried(p); a.root.scale.setScalar(1.25); });
    game.levers.forEach((l, i) => { const s = this.levers[i].bits.stick; const wheel = game.isValve(l); s.rotation.z += ((l.on ? -1 : 1) * (wheel ? 3 : .75) - s.rotation.z) * Math.min(1, dt * (wheel ? 4 : 12)); if (wheel) { this.levers[i].root.position.y = l.y; this.levers[i].shadow.position.y = l.y + .035; } this.levers[i].paint.uniforms.uFlash.value.set(1, 1, 1, (wheel ? !game.tide!.moving && !(game.boss && l.on) : !l.on) && Math.sin(t * 6) > .6 ? .45 : 0); });
    game.mics.forEach((m, i) => { const a = this.mics[i]; a.shadow.visible = false; a.root.position.y = m.cut ? a.root.position.y - dt * 6 : m.y + Math.sin(t * 1.4) * .12; a.root.visible = a.root.position.y > -8; });
    for (const { m, b } of this.belts) { const v = game.beltSpeed(b); m.uniforms.shift.value += Math.abs(v) * dt; m.uniforms.way.value = Math.sign(v); }
    for (const { mesh, i } of this.steps) { const r = game.ramps[i], d = r.def, run = r.rise === 1 ? (t * 1.8 % .5) : 0; mesh.forEach((m, k) => { const along = Math.min(d.len - .26, Math.max(.26, k * .5 - .25 + run)), top = d.base + (d.top - d.base) * r.rise * Math.min(1, (along + .1) / d.len) + .03; m.position.set(d.c + 1, top, d.r + d.len - along); m.scale.y = Math.max(.2, top - d.base + .4); }); }
    game.saucers.forEach((q, i) => { const { fig, beam, pool } = this.craft[i], y = q.def.top + 2.1, m = beam.material as THREE.ShaderMaterial; fig.root.visible = beam.visible = q.on; pool.visible = q.on && q.def.low === 0 && game.surface(q.x, q.z, .1) === 0; if (!q.on) return; actAbductor(fig, t + i, q.vx, q.vz); fig.root.position.set(q.x, y + Math.sin(t * 2 + i) * .06, q.z); beam.position.set(q.x, y - (m.uniforms.tall.value as number), q.z); pool.position.set(q.x, .04, q.z); });
    game.lifts.forEach((l, i) => { this.lifts[i].position.y = l.y; });
    game.flats.forEach((f, i) => { const o = this.flats[i]; o.tip = f.up ? 0 : Math.min(1, o.tip + dt * 3); o.o.rotation.order = 'YXZ'; o.o.rotation.x = o.tip * o.tip * 1.5; });
  }

  private drawBits(dt: number) {
    this.bits = this.bits.filter(b => {
      b.life -= dt; if (b.life <= 0) { this.room.remove(b.o); return false; }
      const p = 1 - b.life / b.full;
      if (b.kind === 'word') { const s = b.o.userData.size * (p < .18 ? p / .18 * 1.15 : 1); b.o.scale.set(s, s * .7, 1); b.o.position.y += dt * .7; }
      else if (b.kind === 'ring') { b.o.scale.setScalar(.2 + b.o.userData.size * Math.sqrt(p)); ((b.o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 1 - p; }
      else { b.v.y -= 18 * dt; b.o.position.addScaledVector(b.v, dt); b.o.rotation.x += b.spin * dt; b.o.rotation.z += b.spin * dt; if (p > .7) b.o.scale.multiplyScalar(1 - dt * 6); }
      return true;
    });
  }

  private moveCamera(dt: number) {
    const up = this.game.heroes.filter(h => !h.down), n = up.length, spread = n === 2 ? Math.hypot(up[0].x - up[1].x, up[0].z - up[1].z) : 0, to = new THREE.Vector3();
    for (const h of up) to.add(new THREE.Vector3(h.x + h.fx * .8, h.grounded || h.lifted ? h.y : h.flung ? (h.y + h.sy) / 2 : h.sy, h.z + h.fz * .8)); if (n) to.divideScalar(n); else to.copy(this.focus);
    const whole = this.stage?.whole?.() ?? null; if (this.stage) to.lerp(whole ?? this.stage.look, whole ? .8 : .55);
    const leap = up.map(h => this.game.moon?.leap(h)).find(l => l), narrow = innerWidth < innerHeight; if (leap && !leap.over) { to.x += leap.way * (narrow ? 3 : 2); to.z += narrow ? -1 : 0; }   // look at what is about to be jumped, and at whoever is showing how
    const k = this.first ? 1 : 1 - Math.exp(-dt * 6); this.first = false; this.focus.lerp(to, k); this.zoom += ((this.stage?.zoom ?? 1) * ((leap || whole) && narrow ? 1.3 : 1) + Math.max(0, spread - 5) * .08 - this.zoom) * k;
    const aspect = innerWidth / innerHeight, tall = Math.max(9.4, 8.2 / aspect) * this.zoom, wide = tall * aspect;
    Object.assign(this.cam, { left: -wide / 2, right: wide / 2, top: tall / 2, bottom: -tall / 2, near: .1, far: 90 }); this.cam.updateProjectionMatrix();
    this.shake = Math.max(0, this.shake - dt); const j = () => (Math.random() - .5) * this.shake * .8;
    this.cam.position.set(this.focus.x + 25 + j(), this.focus.y + 25 + j(), this.focus.z + 25); this.cam.lookAt(this.focus.x, this.focus.y, this.focus.z);
  }

  /** Where a sound comes from: left or right of the picture, and how far outside it. */
  hear(p: { x: number; z: number }): [number, number] { const dx = p.x - this.focus.x, dz = p.z - this.focus.z; return [Math.max(-.75, Math.min(.75, (dx - dz) / 11)), Math.max(0, Math.min(1, (Math.hypot(dx, dz) - 6) / 8))]; }
  /** Where the mouse points, as a ground direction from the hero. */
  aimFrom(h: Hero, px: number, py: number) {
    this.ray.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.cam);
    const hit = this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -(h.y + .55)), new THREE.Vector3());
    if (!hit) throw new Error('Camera must look down at the floor');
    return { x: hit.x - h.x, z: hit.z - h.z };
  }
}
/** What they fold into. Regulation size. */
const packing = (): Shape[] => [box(1.05, 1.0, 1.05, 0xc98d5a, 0, .55), ...[-1, 1].flatMap(q => [box(1.13, .14, 1.13, 0xa06a3c, 0, .55 + q * .44), box(.14, 1.0, 1.13, 0xa06a3c, q * .48, .55), box(1.1, .1, .1, 0xa06a3c, 0, .55, q * .535, [0, 0, .7])]), box(.44, .3, 1.16, C.red, 0, .56), box(.1, .2, 1.18, C.cream, 0, .54), box(.26, .08, 1.18, C.cream, 0, .64), box(1.16, .3, .44, 0xfff6dd, 0, .56)];
