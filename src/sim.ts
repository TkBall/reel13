// The rules of the game. Knows nothing about drawing, sound or buttons.
import { DIRS, type Belt, type Escalator, type FoeKind, type Level, type Lift, type Saucer, type Plug } from './level';
import { FOES, provoke } from './foes';
import { Sand } from './sand';
import { DEEP, Tide } from './tide';
import { Storm } from './storm';
import { Ooze } from './ooze';
import { Herd } from './herd';
import { Hall } from './hall';
import { Shop } from './shop';
import { MOON, Moon } from './moon';
import { ICE, posing, Station } from './station';
import { City } from './city';
import { Films, PLAYERS, TROUPER } from './films';
import { HEROES, wallop, type HeroName } from './heroes';
import { isPerk, PERK_TIME, POP, Scenery, SPREAD, type Perk } from './scenery';
import { tuning } from './tuning';

export interface Intent {
  mx: number; mz: number;                 // wanted movement on the ground, length 0..1
  aim: { x: number; z: number } | null;   // direction on the ground, or null to aim where you run
  fire: boolean; jump: boolean; trick: boolean; use: boolean; bomb: boolean;
}
export const noIntent = (): Intent => ({ mx: 0, mz: 0, aim: null, fire: false, jump: false, trick: false, use: false, bomb: false });
export interface Point { x: number; y: number; z: number }
export interface Hero extends Point {
  vx: number; vy: number; vz: number; fx: number; fz: number; cx: number; cz: number;   // cx,cz: speed carried from a belt
  grounded: boolean; hearts: number; down: boolean; safe: number; coyote: number; buffer: number; hover: number; hovering: boolean;
  cool: number; prev: Intent; sx: number; sy: number; sz: number; gun: number; bombs: number; lifted: boolean;
  /** Seconds left of each prize out of the scenery. */ perks: Record<Perk, number>; who: HeroName; /** Seconds left of a charge or roll, and its speed. */ dash: number; dashX: number; dashZ: number; /** Seconds until the trick is ready again. */ rest: number; /** One trick per jump. */ fresh: boolean; jab: number; /** Spat out by a crater: letting go of jump does not cut this one short. */ flung: boolean; /** The last thing underfoot was ice, and a jump off it keeps the slide. */ slick: boolean; /** Seconds left of being roped to the scenery by very small men. A jump snaps it. */ tied: number;
}
export interface Foe extends Point {
  kind: FoeKind; fx: number; fz: number; hp: number; timer: number; warn: number; flash: number; wander: number; vy: number; charging: boolean; asleep: boolean; air: boolean; /** Seconds left of seeing stars. */ dazed: number; /** Seconds left of being untouchable, thanks to a brain. */ guard: number; /** Where it lives. */ hx: number; hz: number; /** How fast a hop is carrying it along. */ leap: number; /** Seconds left as a statue. */ ice: number; /** How much of it there is. Only blobs come in sizes. */ size: number; /** Seconds left of having far too much electricity in it. */ charge: number; /** Floating: the height it will be dropped back to. */ drop: number | null;
  /** Sliding, after being hit where nothing weighs much. */ sx: number; sz: number; /** What a hat is sitting on. */ on?: Foe;
  path?: { ax: number; az: number; bx: number; bz: number; floor: number }; to: 1 | 0;
}
export interface Shot extends Point { vx: number; vy: number; vz: number; life: number; enemy: boolean; power: number; size: number; kind: 'bolt' | 'fist' | 'slug' | 'spit' | 'thought' | 'disc' | 'rivet'; /** Walls it may still come back off. */ skips?: number; /** How many mirrors it has met. */ bounced?: number }
export interface Crew extends Point { free: boolean; /** Seconds left lying down, having been shot by somebody who ought to have looked first. */ faint: number }
export interface Pickup extends Point { kind: 'gem' | 'snack' | 'bomb' | Perk; taken: boolean }
export interface Lever extends Point { id: number; on: boolean }
export interface Flat extends Point { c: number; r: number; up: boolean }
/** Something thrown in a high arc at a spot on the floor. k runs from 0 to 1. */
export interface Lob { x: number; y: number; z: number; tx: number; ty: number; tz: number; k: number; time: number; /** Silk, not venom. */ web?: boolean }
/** Every reel's boss answers the same questions, so the game never needs to know which one it is. */
export interface Boss {
  readonly max: number; hp: number; phase: number; flash: number; dead: number;
  /** Can it be hurt right now, and what should the player be told? */ open: boolean; tip: string; /** Is a sustained ray burning? */ burning: boolean;
  step(g: Game, dt: number): void;
  /** Did this shot hit it? */ shot(g: Game, s: Shot): boolean;
  blast(g: Game, p: Point, radius: number, n: number): void;
  lever(g: Game): void;
  /** Places worth aiming at. */ marks(): Point[];
  /** Its own floor, if it has one here for someone at this height. */ floor(x: number, z: number, y: number): number | null;
  /** A lifting beam of its own, if it is on. */ beam(): Beam | null;
}
/** Anyone inside floats up to "hold" and is carried along with it. */
export interface Beam { x: number; z: number; vx: number; vz: number; low: number; hold: number }
export type EventName = 'jump' | 'land' | 'shoot' | 'robotShoot' | 'hit' | 'boom' | 'hurt' | 'fall' | 'free' | 'lever' | 'take' | 'win' | 'down' | 'revive' | 'wall'
  | 'bust' | 'sizzle' | 'gush' | 'perk' | 'padded'
  | 'gem' | 'snack' | 'bombUp' | 'bomb' | 'zap' | 'rattle' | 'crash' | 'mic' | 'flat' | 'clang' | 'slam' | 'blast' | 'stun' | 'recover' | 'bossDown' | 'drop' | 'plunge' | 'doorOpen' | 'doorShut' | 'robotWarn' | 'droneWarn'
  | 'gnome' | 'giggle' | 'leap' | 'splat' | 'mown' | 'rev' | 'stall' | 'scoutWarn' | 'scoutShoot' | 'splash' | 'beamUp' | 'beamOn' | 'rayWarn' | 'ray' | 'sparks' | 'toss' | 'pods' | 'dome'
  | 'punch' | 'arc' | 'pistol' | 'charge' | 'bonk' | 'blink' | 'roll' | 'meteor' | 'gravity' | 'plop' | 'stuntDouble'
  | 'crack' | 'cavein' | 'refill' | 'dynamite' | 'gust' | 'chitter' | 'lunge' | 'burst' | 'squish' | 'stingWarn' | 'lob' | 'acid' | 'poof' | 'queenRoar' | 'queenRun' | 'queenStuck' | 'queenHit' | 'queenWall' | 'queenSpit'
  | 'valve' | 'gurgle' | 'gillLeap' | 'flop' | 'splut' | 'lilyOpen' | 'snap' | 'wriggle' | 'pop' | 'gilCall' | 'gilLunge' | 'gilBeached' | 'gilHit' | 'gilSpit' | 'gilWave' | 'gilBack'
  | 'coilTurn' | 'power' | 'gateOpen' | 'shock' | 'stormWarn' | 'alive' | 'stitchWarn' | 'stitchSlam' | 'unstitch' | 'batWake' | 'batDive' | 'brainWarn' | 'thought' | 'shatter' | 'brayneMark' | 'brayneCharge' | 'brayneVolley' | 'brayneCall' | 'brayneStorm' | 'strike' | 'brayneShort' | 'brayneHit' | 'brayneRise'
  | 'freeze' | 'canFull' | 'thaw' | 'eaten' | 'gloop' | 'iceSmash' | 'blobHop' | 'blobSplit' | 'greaserSnap' | 'shake' | 'comb' | 'jukeWarn' | 'jukeBeat' | 'jukeDisc' | 'jukeDie' | 'glorp' | 'dessertCrouch' | 'dessertJump' | 'dessertLand' | 'dessertGurgle' | 'dessertSpit' | 'dessertFrozen' | 'dessertHit' | 'dessertThaw'
  | 'barrierCrack' | 'barrierSmash' | 'snort' | 'stampede' | 'tankBonk' | 'raptorCall' | 'raptorPounce' | 'pteroWarn' | 'pteroDive' | 'reginaDown' | 'reginaWind' | 'reginaRoar' | 'reginaMark' | 'reginaLunge' | 'reginaSweep' | 'reginaRise' | 'reginaHit' | 'rock' | 'milkshake' | 'lava'
  | 'ping' | 'lampOn' | 'shutter' | 'mirrorTurn' | 'balloonPuff' | 'balloonBurst' | 'pop2' | 'waxAim' | 'waxGun' | 'waxMelt' | 'waxBack' | 'whinny'
  | 'grinMark' | 'grinSlam' | 'grinJuggle' | 'grinLaugh' | 'grinTurn' | 'grinCrack' | 'grinOpen' | 'grinHit' | 'grinRise' | 'grinHop' | 'rivet' | 'ricochet' | 'teaBreak' | 'crate' | 'returned'
  | 'display' | 'grille' | 'dummyGo' | 'dummyStop' | 'hatOn' | 'hatFlap' | 'hatPop' | 'mummyWind' | 'mummyLash' | 'unwrap' | 'managerWrap' | 'managerSnag' | 'managerSpun' | 'managerRewrap' | 'managerWarn' | 'managerLash' | 'managerSale' | 'managerTag' | 'managerBell' | 'managerHit'
  | 'button' | 'airlock' | 'web' | 'spiderHiss' | 'spiderLeap' | 'spiderLand' | 'trooperAim' | 'trooperShoot' | 'helmetPop' | 'craterPucker' | 'craterSpit' | 'craterGrumble' | 'craterRock' | 'moonRock' | 'seleniaRaise' | 'seleniaJab' | 'seleniaSpin' | 'seleniaRing' | 'seleniaWeave' | 'seleniaCall' | 'seleniaSkirt' | 'seleniaHit' | 'seleniaRise'
  | 'slide' | 'podOut' | 'podWarn' | 'podThrow' | 'seed' | 'podBurst' | 'faint' | 'hatch' | 'howl' | 'houndDash' | 'houndSkid' | 'houndDies' | 'driftUp' | 'driftWarn' | 'driftFlop' | 'driftDies' | 'studyAim' | 'studyShoot' | 'studyLeap' | 'studyLand' | 'studySow' | 'studySplit' | 'studyWrong' | 'studyWilt' | 'studyRise' | 'studyHit' | 'studyBlock'
  | 'chip' | 'honk' | 'crunch' | 'topple' | 'blackout' | 'mended' | 'buzz' | 'tied' | 'snapRope' | 'ropeWarn' | 'rope' | 'scatter' | 'treadAim' | 'treadShoot' | 'planeWarn' | 'planeDive' | 'planeDown' | 'shell' | 'doloresAim' | 'doloresStamp' | 'doloresShock' | 'doloresKneel' | 'doloresReach' | 'doloresSweep' | 'doloresLift' | 'doloresThrow' | 'doloresShoe' | 'doloresHit' | 'doloresRise' | 'doloresPay' | 'doloresSwat'
  | 'projector' | 'leader' | 'filmChange' | 'ejected' | 'usherWarn' | 'usherDive' | 'usherLand' | 'zorOrder' | 'zorRayWarn' | 'zorRay' | 'zorCall' | 'zorCut' | 'zorShield' | 'zorHit' | 'zorNext' | 'zorGrow' | 'zorStep' | 'zorStomp' | 'zorShrink' | 'zorBonk' | 'zorLunge' | 'zorSwish' | 'zorSlip' | 'zorTrip' | 'zorUp' | 'zorLast';
/** by: which hero, or which kind of monster, this happened to. dead: and that was the end of it. */
export interface GameEvent extends Point { name: EventName; n: number; hero?: HeroName; foe?: FoeKind; dead?: boolean }

/** How long one of the crew lies down for after being shot by mistake, and what it costs. */
export const FAINT = 5, FRIENDLY_FIRE = 250;
export const STEP = 0.3;
const R = 0.28, LEASH = 12, LIFT_SPEED = 1.4, LIFT_WAIT = 1.2, RAMP_SPEED = 1.8;
export const MAX_HEARTS = 5, BOMB_RADIUS = 3.2, LIGHT = 1.2, DRONE_UP = 2.5, FLAT_H = 2.4, BEAM = 1.1;
const DOOR_NEAR = 2.8, RISE = 3.6, SAUCER_SPEED = 2.2, SAUCER_WAIT = 2.4;

export class Game {
  heroes: Hero[] = []; foes: Foe[] = []; shots: Shot[] = []; crew: Crew[] = []; pickups: Pickup[] = []; levers: Lever[] = []; flats: Flat[] = [];
  mics: (Point & { cut: boolean })[] = []; lifts: { def: Lift; y: number; dir: number; wait: number; on: boolean }[] = []; ramps: { def: Escalator; rise: number; on: boolean }[] = [];
  saucers: { def: Saucer; x: number; z: number; vx: number; vz: number; to: 0 | 1; wait: number; on: boolean }[] = [];
  /** Seconds left of the belts running backwards. */ reverse = 0;
  /** open: 0 shut, 1 wide open. leaving: seconds since the last hero went through. */
  door = { open: 0, wanted: false, leaving: 0 };
  /** Lightning, drawn for a moment and then gone. */ arcs: { pts: Point[]; t: number }[] = [];
  /** Chip's stunt double. Everything that can aim aims at this. */ lure: (Point & { life: number; flash: number }) | null = null;
  scenery!: Scenery; sand!: Sand; tide: Tide | null = null; storm: Storm | null = null; ooze: Ooze | null = null; herd: Herd | null = null; hall: Hall | null = null; shop: Shop | null = null; moon: Moon | null = null; station: Station | null = null; city: City | null = null; films: Films | null = null; lobs: Lob[] = []; /** Levers whose rocks have gone. */ private blown = new Set<number>(); /** Seconds to the next gust, and to its tumbleweeds. */ wind = { next: 5, weeds: -1 };
  /** Aim help, multiplied. For anyone who would like more of it. */ helping = 1;
  boss: Boss | null = null; events: GameEvent[] = []; take = 1; time = 0; won = false; score = 0;

  constructor(readonly level: Level, readonly cast: HeroName[], private guns: number[] = [1, 1]) { this.reset(); }

  private reset() {
    const { level } = this, at = (c: { c: number; r: number }) => ({ x: c.c + 0.5, y: level.heights[c.r][c.c], z: c.r + 0.5 }), below = (c: { c: number; r: number }) => ({ ...at(c), y: level.kinds[c.r][c.c] === 'crust' ? level.under[c.r][c.c]! : at(c).y });
    this.heroes = []; this.shots = []; this.score = 0; this.reverse = 0; this.lure = null; this.arcs = []; this.door = { open: 0, wanted: false, leaving: 0 };
    for (let i = 0; i < this.cast.length; i++) this.heroes.push(this.makeHero(i));
    this.foes = [];
    for (const f of level.foes) { const q = this.addFoe(f.kind, at(f), 1 + f.n * 0.4, f.n * 2); q.asleep = f.asleep; q.size = f.size; if (f.kind === 'blob') q.hp = f.size * 2; }
    for (const [i, p] of level.def.drones.entries()) this.addFoe('drone', { x: p.ax + 0.5, y: p.floor + DRONE_UP, z: p.az + 0.5 }, 1 + i * 0.4, i * 2).path = p;
    this.tide = level.def.water && new Tide(level.def.water); this.storm = level.def.storm && new Storm(level.def.storm, level.heights); this.ooze = level.def.ooze && new Ooze(level.def.ooze, level); this.herd = level.def.herd && new Herd(level.def.herd); this.hall = level.def.hall && new Hall(level.def.hall); this.shop = level.def.shop && new Shop(level.def.shop); this.moon = level.def.moon && new Moon(level.def.moon, level.heights, level.kinds); this.station = level.def.station && new Station(level.def.station); this.city = level.def.city && new City(level.def.city, level); this.films = level.def.films ? new Films(level.def.films, level) : null; this.sand = new Sand(level, level.def.boss !== null); this.lobs = []; this.blown.clear(); this.wind = { next: 5, weeds: -1 };
    this.scenery = new Scenery(this);
    this.crew = level.crew.map(c => ({ ...below(c), free: false, faint: 0 }));
    const pick = (kind: Pickup['kind']) => (c: { c: number; r: number }) => ({ ...below(c), kind, taken: false });
    this.pickups = [...level.gems.map(pick('gem')), ...level.snacks.map(pick('snack')), ...level.bombs.map(pick('bomb'))];
    this.levers = level.levers.map(l => ({ ...at(l), id: l.id, on: false })); this.float();
    this.flats = level.flats.map(f => ({ ...at(f), ...f, up: true }));
    this.mics = level.mics.map(m => ({ ...at(m), y: at(m).y + 2, cut: false }));
    this.lifts = level.def.lifts.map(def => ({ def, y: def.base, dir: 1, wait: 0, on: false }));
    this.ramps = level.def.escalators.map(def => ({ def, rise: 0, on: false }));
this.saucers = level.def.saucers.map(def => ({ def, x: def.ax + 0.5, z: def.az + 0.5, vx: 0, vz: 0, to: 1 as const, wait: SAUCER_WAIT, on: def.lever === 0 }));
    this.boss = level.def.boss?.() ?? null;
  }

  addFoe(kind: FoeKind, p: Point, timer: number, wander: number): Foe {
    const f: Foe = { x: p.x, y: p.y, z: p.z, kind, fx: 0, fz: 1, hp: this.level.def.films && PLAYERS.has(kind) ? TROUPER : FOES[kind].hp, timer, warn: 0, flash: 0, wander, vy: 0, charging: false, asleep: false, air: false, dazed: 0, guard: 0, charge: 0, ice: 0, size: 1, leap: 0, sx: 0, sz: 0, hx: p.x, hz: p.z, drop: null, to: 1 };
    this.foes.push(f); return f;
  }
  private makeHero(i: number): Hero {
    const { start, heights } = this.level, x = start.c + 0.5 + i, z = start.r + 0.5, y = heights[start.r][start.c];
    return { x, y, z, vx: 0, vy: 0, vz: 0, cx: 0, cz: 0, fx: -0.7, fz: -0.7, grounded: true, hearts: MAX_HEARTS, down: false, safe: 0, coyote: 0, buffer: 0,
      hover: tuning.hoverTime, hovering: false, cool: 0, prev: noIntent(), sx: x, sy: y, sz: z, gun: this.guns[i], bombs: 1, lifted: false, who: this.cast[i], dash: 0, dashX: 0, dashZ: 0, rest: 0, fresh: true, jab: 0, flung: false, slick: false, tied: 0, perks: { pop: 0, padding: 0, double: 0 } };
  }
  addPlayer(who: HeroName) {
    if (this.cast.length !== 1) throw new Error('Player 2 has already joined');
    if (this.cast[0] === who) throw new Error(`${who} is already in the picture`);
    this.cast.push(who);
    const mate = this.heroes[0], h = this.makeHero(1);
    h.x = h.sx = mate.sx; h.y = h.sy = mate.sy; h.z = h.sz = mate.sz;
    this.heroes.push(h);
  }

  // ---------- The floor ----------
  /** On the Moon, or in a film about it. */
  get airless() { return !!this.moon || this.films?.film === 'moon'; }
  /** Ice underfoot, real or projected. */
  icy(x: number, z: number) { const c = Math.floor(x), r = Math.floor(z); return this.level.kinds[r]?.[c] === 'ice' || !!this.films?.slick(c, r); }
  private rampAt(c: number, r: number) { return this.ramps.find(({ def: d }) => c >= d.c && c < d.c + 2 && r >= d.r && r < d.r + d.len); }
  private liftAt(c: number, r: number) { return this.lifts.find(l => l.def.c === c && l.def.r === r); }
  /** Height of the floor at a point, for someone at height y. -Infinity over empty space. */
  surface(x: number, z: number, y: number): number {
    const deck = this.boss?.floor(x, z, y); if (deck !== null && deck !== undefined) return deck;
    const c = Math.floor(x), r = Math.floor(z), ramp = this.rampAt(c, r);
    const d = this.level.door; if (d && this.inDoorway(c, r)) { const y = this.level.heights[d.r][d.c]; return this.door.open > 0.75 || this.door.leaving > 0 ? y : y + 3; }
    const wired = this.storm?.surface(c, r); if (wired !== undefined) return wired; const goo = this.ooze?.surface(c, r); if (goo !== undefined) return goo; const smashed = this.herd?.surface(c, r); if (smashed !== undefined) return smashed; const shut = this.hall?.surface(c, r); if (shut !== undefined) return shut; const grille = this.shop?.surface(c, r); if (grille !== undefined) return grille; const lock = this.moon?.surface(c, r); if (lock !== undefined) return lock; const hatch = this.station?.surface(c, r); if (hatch !== undefined) return hatch; const flat0 = this.city?.surface(c, r); if (flat0 !== undefined) return flat0; const scene = this.films?.surface(c, r); if (scene !== undefined) return scene;
    if (ramp) { const d = ramp.def; return d.base + (d.top - d.base) * ramp.rise * (1 - (z - d.r) / d.len); }
    const lift = this.liftAt(c, r); if (lift) return lift.y;
    const flat = this.flats.find(f => f.up && f.c === c && f.r === r); if (flat) return flat.y + FLAT_H;
    const top = this.level.heights[r]?.[c]; if (top === undefined) return this.beyond(c, r);
    const under = this.level.under[r][c];
    if (under !== null) return this.level.kinds[r][c] === 'crust' ? (this.sand.gone(c, r) ? under : top) : y < under + 1.6 ? under : top;
    const float = this.level.float[r][c]; if (float !== null) return Math.max(top, this.tide!.y + float);
    return this.plugAt(c, r)?.to ?? top;
  }
  /** Off the edge of the map there is nothing, except that a fence which runs up to the edge carries on past it. Otherwise everybody would jump round the end. */
  private beyond(c: number, r: number) { const { cols, rows, kinds, heights } = this.level, C = Math.max(0, Math.min(cols - 1, c)), R = Math.max(0, Math.min(rows - 1, r)); return ['trellis', 'mesh', 'wirehigh-x', 'wirehigh-z'].includes(kinds[R][C]) ? heights[R][C] : -Infinity; }
  /** The rocks that used to be here, if they have been blown up. */
  private plugAt(c: number, r: number) { return this.level.def.plugs.find(p => this.blown.has(p.lever) && c >= p.c && c < p.c + p.w && r >= p.r && r < p.r + p.d); }
  /** Nothing but water to stand on here. */
  deep(x: number, z: number) { return !!this.tide && this.surface(x, z, 9) < this.tide.y - DEEP && this.surface(x, z, 9) > -Infinity; }
  /** Valves on a boat go up and down with it. */
  private float() { for (const l of this.levers) if (this.level.float[l.z - 0.5][l.x - 0.5] !== null) l.y = this.surface(l.x, l.z, 9); }
  isValve(l: Lever) { return !!this.tide?.def.valves.includes(l.id); }
  cleared(p: Plug) { return this.blown.has(p.lever); }
  /** Buried under sand that has not given way yet. */
  buried(p: Point) { const c = Math.floor(p.x), r = Math.floor(p.z), s = this.sand.at(c, r); return !!s && !s.p.cells[s.i].gone && p.y < this.level.heights[r][c]; }
  /** The doorway is two cells wide and runs back through the wall behind the door mark. */
  private inDoorway(c: number, r: number) { const d = this.level.door; return !!d && (c === d.c || c === d.c + 1) && r < d.r && r >= d.r - 3; }
  beltSpeed(b: Belt) { return this.reverse > 0 ? -b.speed * 1.3 : b.speed; }
  private beltAt(x: number, z: number) { return this.level.def.belts.find(b => x >= b.c && x < b.c + b.w && z >= b.r && z < b.r + b.d); }
  /** How fast the floor itself carries you here. */
  carry(x: number, z: number): [number, number] {
    const ramp = this.rampAt(Math.floor(x), Math.floor(z)); if (ramp) return [0, ramp.rise === 1 ? -RAMP_SPEED : 0];
    const run = this.films?.carry(Math.floor(x), Math.floor(z)); if (run) return run;
    const b = this.beltAt(x, z); if (!b) return [0, 0];
    const [dx, dz] = DIRS[b.dir], s = this.beltSpeed(b); return [dx * s, dz * s];
  }
  private *under(x: number, z: number) { for (const dx of [-R, R]) for (const dz of [-R, R]) yield [x + dx, z + dz] as const; }
  blocked(x: number, z: number, y: number) { for (const [a, b] of this.under(x, z)) if (this.surface(a, b, y) > y + STEP) return true; return false; }
  groundAt(x: number, z: number, y: number) {
    let best = -Infinity;
    for (const [a, b] of this.under(x, z)) { const h = this.surface(a, b, y); if (h <= y + STEP && h > best) best = h; }
    return best;
  }
  /** Plain floor at this height under all four corners: no lifts, ramps or edges. */
  plain(x: number, z: number, y: number) {
    for (const [a, b] of this.under(x, z)) { const c = Math.floor(a), r = Math.floor(b); if (this.surface(a, b, y) !== y || this.rampAt(c, r) || this.liftAt(c, r) || this.inDoorway(c, r)) return false; }
    return true;
  }

  nearLever(h: Hero) { return h.down ? undefined : this.levers.find(l => (this.isValve(l) ? !this.tide!.moving && !(this.boss && l.on) : !l.on) && Math.hypot(h.x - l.x, h.z - l.z) < 1.3 && Math.abs(h.y - l.y) < 0.5); }
  /** A coil close enough to turn. */
  nearCoil(h: Hero) { return h.down ? undefined : this.storm?.coils.filter(q => q.def.kind !== 'socket' && !q.def.fixed && Math.hypot(h.x - q.x, h.z - q.z) < 1.5 && Math.abs(h.y - q.y) < 0.5).sort((a, b) => Math.hypot(h.x - a.x, h.z - a.z) - Math.hypot(h.x - b.x, h.z - b.z))[0]; }
  /** A mirror close enough to turn. */
  nearMirror(h: Hero) { return h.down ? undefined : this.hall?.mirrors.filter(m => !m.def.fixed && Math.hypot(h.x - m.x, h.z - m.z) < 1.5 && Math.abs(h.y) < 0.5).sort((a, b) => Math.hypot(h.x - a.x, h.z - a.z) - Math.hypot(h.x - b.x, h.z - b.z))[0]; }
  /** A projector close enough to thread. */
  nearStand(h: Hero) { return this.films?.near(h); }
  /** Somebody tied up who would like a word, but is not on the payroll. */
  nearPod(h: Hero) { return h.down ? undefined : this.foes.find(f => posing(f) && Math.hypot(h.x - f.x, h.z - f.z) < 1.1 && Math.abs(h.y - f.y) < 0.6); }
  /** One of ours has been hit. Nobody dies in this picture, but nobody can untie somebody who is lying on the knots. */
  oops(p: Point): boolean { const c = this.crew.find(q => !q.free && q.faint <= 0 && !this.buried(q) && Math.hypot(p.x - q.x, p.z - q.z) < 0.5 && p.y > q.y && p.y < q.y + 1.5); if (!c) return false; c.faint = FAINT; this.score = Math.max(0, this.score - FRIENDLY_FIRE); this.emit('faint', c); return true; }
  /** Close enough to untie, if only somebody had not just shot them. */
  nearFainted(h: Hero) { return h.down ? undefined : this.crew.find(c => !c.free && c.faint > 0 && Math.hypot(h.x - c.x, h.z - c.z) < 1.4 && Math.abs(h.y - c.y) < 0.6); }
  nearCrew(h: Hero) { return h.down ? undefined : this.crew.find(c => !c.free && c.faint <= 0 && !this.buried(c) && Math.hypot(h.x - c.x, h.z - c.z) < 1.1 && Math.abs(h.y - c.y) < 0.6); }
  emit(name: EventName, p: Point, n = 0, who: Pick<GameEvent, 'hero' | 'foe' | 'dead'> = 'who' in p ? { hero: (p as Hero).who } : {}) { this.events.push({ name, x: p.x, y: p.y, z: p.z, n, ...who }); }
  standing() { return this.heroes.filter(h => !h.down); }

  step(dt: number, intents: Intent[]) {
    if (this.won) return;
    this.time += dt; for (const c of this.crew) c.faint -= dt;
    this.moveMachines(dt); this.moveDoor(dt); this.scenery.step(this, dt); this.sand.step(this, dt); this.blow(dt); if (this.tide) { this.tide.step(dt); this.float(); } this.storm?.step(this, dt); this.ooze?.step(this, dt); this.hall?.step(dt); this.shop?.step(this, dt); this.moon?.step(this, dt); this.station?.step(this, dt); this.city?.step(this, dt); this.films?.step(this, dt); this.moveLobs(dt);
    // Once you are through the door you keep walking into the dark
    this.heroes.forEach((h, i) => { if (h.down) return; if (this.through(h)) { h.safe = 1; this.moveHero(h, { ...noIntent(), mz: h.z > this.level.door!.r - 2.2 ? -0.75 : 0 }, dt); } else this.moveHero(h, intents[i], dt); });
    for (const f of this.foes) { f.flash -= dt; f.timer -= dt; f.guard -= dt; f.charge -= dt; f.ice -= dt; if (f.dazed > 0) this.daze(f, dt); else FOES[f.kind].move(this, f, dt); }
    if (this.lure) { this.lure.flash -= dt; this.lure.life -= dt; if (this.lure.life <= 0) { const p = this.lure; this.lure = null; this.emit('blast', { x: p.x, y: p.y + 0.4, z: p.z }); wallop(this, p, 2.4, 6); this.blast(p, 2.4, 4, false); } }
    this.arcs = this.arcs.filter(a => (a.t -= dt) > 0);
    if (this.standing().length) this.boss?.step(this, dt);   // somebody else may have landed the last blow
    this.moveShots(dt);
    this.foes = this.foes.filter(f => f.hp > 0);
    if (this.heroes.every(h => h.down)) { this.take++; this.reset(); this.emit('take', this.heroes[0]); return; }
    if (this.door.leaving > 0.9) { this.won = true; this.emit('win', this.standing()[0]); }
  }
  /** Past the door frame, not just touching it. */
  through(h: Hero) { const d = this.level.door; return !!d && h.z < d.r - 0.45 && h.x > d.c && h.x < d.c + 2; }
  private moveDoor(dt: number) {
    const d = this.level.door; if (!d) return;
    const k = this.door, y = this.level.heights[d.r][d.c], up = this.standing(), at = { x: d.c + 1, y, z: d.r };
    if (up.every(h => this.through(h))) { if (k.leaving === 0) this.emit('doorShut', at); k.leaving += dt; k.open = Math.max(0, k.open - dt / 0.3); k.wanted = false; return; }
    const near = up.some(h => Math.abs(h.y - y) < 1.6 && Math.hypot(h.x - at.x, h.z - at.z) < DOOR_NEAR);
    if (near && !k.wanted) this.emit('doorOpen', at);
    k.wanted = near; k.open = Math.min(1, Math.max(0, k.open + (near ? dt / 0.45 : -dt / 0.6)));
  }

  /** A warning howl, then a line of tumbleweeds from the windward edge. */
  private blow(dt: number) {
    const w = this.level.def.gusts; if (!w) return; const { cols, rows } = this.level, [dx, dz] = DIRS[w.dir];
    if (this.wind.weeds > 0) { this.wind.weeds -= dt; if (this.wind.weeds <= 0) for (let i = 0; i < w.count; i++) {
      const spot = Math.abs(Math.sin(this.time * 7 + i * 2.4)), x = dx ? (dx > 0 ? 0.6 : cols - 0.6) : 1 + spot * (cols - 2), z = dz ? (dz > 0 ? 0.6 : rows - 0.6) : 1 + spot * (rows - 2);
      let sx = x, sz = z; while (sx > 0 && sx < cols && sz > 0 && sz < rows && this.surface(sx, sz, 9) === -Infinity) { sx += dx; sz += dz; }   // the first solid ground downwind
      const f = this.addFoe('weed', { x: sx, y: this.surface(sx, sz, 9) + 3 + i, z: sz }, 12, i); f.fx = dx; f.fz = dz; } return; }
    this.wind.next -= dt; if (this.wind.next <= 0) { this.wind = { next: w.every, weeds: 1.3 }; this.emit('gust', this.standing()[0]); }
  }
  lob(from: Point, to: Point, time: number, web = false) { this.lobs.push({ x: from.x, y: from.y, z: from.z, tx: to.x, ty: to.y, tz: to.z, k: 0, time, web }); this.emit('lob', from); }
  private moveLobs(dt: number) {
    for (const l of this.lobs) { l.k += dt / l.time; if (l.k < 1) continue; if (this.moon && l.web) { this.moon.spin(this, { x: l.tx, y: l.ty, z: l.tz }); continue; } this.emit(this.city ? 'shell' : this.station ? 'seed' : this.moon ? 'moonRock' : this.ooze ? 'milkshake' : this.herd ? 'rock' : 'acid', { x: l.tx, y: l.ty, z: l.tz }); this.ooze?.spill({ x: l.tx, y: l.ty, z: l.tz }, 0.8, 5); this.city?.hit(this, Math.floor(l.tx), Math.floor(l.tz), 3, { x: l.tx, y: 0.6, z: l.tz }); for (const h of this.standing()) if (Math.hypot(h.x - l.tx, h.z - l.tz) < 1.05 && Math.abs(h.y - l.ty) < 1) this.hurt(h, h.x - l.tx + 0.01, h.z - l.tz); }
    this.lobs = this.lobs.filter(l => l.k < 1);
  }
  private moveMachines(dt: number) {
    for (const l of this.lifts) {
      if (!l.on) continue;
      if (l.wait > 0) { l.wait -= dt; continue; }
      l.y += l.dir * LIFT_SPEED * dt;
      if (l.y >= l.def.top || l.y <= l.def.base) { l.y = Math.min(l.def.top, Math.max(l.def.base, l.y)); l.dir *= -1; l.wait = LIFT_WAIT; }
    }
    for (const s of this.saucers) {
      s.vx = s.vz = 0; if (!s.on) continue; if (s.wait > 0) { s.wait -= dt; continue; }
      const d = s.def, x = (s.to ? d.bx : d.ax) + 0.5, z = (s.to ? d.bz : d.az) + 0.5, l = Math.hypot(x - s.x, z - s.z);
      if (l < SAUCER_SPEED * dt) { s.x = x; s.z = z; s.to = s.to ? 0 : 1; s.wait = SAUCER_WAIT; continue; }
      s.vx = (x - s.x) / l * SAUCER_SPEED; s.vz = (z - s.z) / l * SAUCER_SPEED; s.x += s.vx * dt; s.z += s.vz * dt;
    }
    for (const r of this.ramps) if (r.on) r.rise = Math.min(1, r.rise + dt / 1.3);
  }

  // ---------- Heroes ----------
  /** The lifting beam this hero is standing in, if any. */
  private beamAt(h: Hero): Beam | undefined {
    const all: Beam[] = this.saucers.filter(s => s.on).map(s => ({ ...s, low: s.def.low, hold: s.def.top + 0.4 })), own = this.boss?.beam(); if (own) all.push(own);
    return all.find(b => Math.hypot(h.x - b.x, h.z - b.z) < BEAM && h.y > b.low - 0.5 && h.y < b.hold + 1.5);
  }
  private moveHero(h: Hero, it: Intent, dt: number) {
    for (const k in h.perks) h.perks[k as Perk] = Math.max(0, h.perks[k as Perk] - dt);
    h.rest -= dt; h.dash -= dt; h.safe -= dt; h.cool -= dt; h.coyote -= dt; h.buffer -= dt;
    // Run
    if (h.grounded) h.slick = this.icy(h.x, h.z); const icy = h.grounded && !!this.ooze?.icy(Math.floor(h.x), Math.floor(h.z)), k = Math.min(1, (h.slick ? h.grounded ? ICE.grip : ICE.air : icy ? 4.5 : h.grounded ? 14 : this.airless ? MOON.steer : 8) * dt), webbed = h.grounded && !!this.moon?.stuck(h), run = tuning.runSpeed * (h.perks.pop > 0 ? POP : 1) * (h.tied > 0 ? 0.12 : webbed ? 0.4 : 1), gravity = this.airless ? MOON.gravity : tuning.gravity;
    h.vx += (it.mx * run - h.vx) * k; h.vz += (it.mz * run - h.vz) * k;
    const beam = this.beamAt(h), skill = HEROES[h.who];
    if (h.grounded || beam) h.fresh = true;
    if (skill.trick && it.trick && !h.prev.trick && h.rest <= 0 && h.fresh) { const l = Math.hypot(it.mx, it.mz), go = l > 0.2; h.fresh = false; skill.trick(this, h, go ? it.mx / l : h.fx, go ? it.mz / l : h.fz); }
    if (h.dash > 0) { h.vx = h.dashX; h.vz = h.dashZ; if (h.who === 'rosa') this.barge(h); if (h.who === 'eight') this.refuse(h); }
    if (beam) { h.cx = beam.vx; h.cz = beam.vz; } else if (h.grounded) [h.cx, h.cz] = this.carry(h.x, h.z);   // a jump keeps the speed of the belt it left
    const mate = this.heroes.find(o => o !== h && !o.down);
    const tryMove = (nx: number, nz: number) => {
      if (this.blocked(nx, nz, h.y)) return false;
      if (mate) { const far = Math.hypot(nx - mate.x, nz - mate.z); if (far > LEASH && far > Math.hypot(h.x - mate.x, h.z - mate.z)) return false; }
      h.x = nx; h.z = nz; return true;
    };
    if (!tryMove(h.x + (h.vx + h.cx) * dt, h.z)) h.vx = h.cx = 0;
    if (!tryMove(h.x, h.z + (h.vz + h.cz) * dt)) {
      h.vz = h.cz = 0; const d = this.level.door;   // clipping the frame of an open door slides you into the opening
      if (d && it.mz < -0.3 && this.door.open > 0.75 && h.z < d.r + 0.6 && Math.abs(h.x - d.c - 1) < 1.7) tryMove(h.x + Math.sign(d.c + 1 - h.x) * 3 * dt, h.z);
    }
    // Jump. A press just before landing, or just after leaving a ledge, still counts.
    if (it.jump && !h.prev.jump) h.buffer = 0.12;
    if (h.grounded) h.coyote = 0.1;
    if (h.buffer > 0 && h.coyote > 0) {
      h.vy = Math.sqrt(2 * gravity * (this.airless ? MOON.jump * (webbed ? 0.4 : 1) : tuning.jumpHeight)); h.flung = false; h.grounded = false; h.buffer = h.coyote = 0; this.emit('jump', h);
    }
    if (!it.jump && h.prev.jump && h.vy > 0 && !h.flung) h.vy *= 0.5;   // let go early for a small hop
    // Rocket pack
    h.hovering = !skill.trick && it.trick && !h.grounded && h.hover > 0;
    if (h.dash > 0 && !h.grounded) h.vy = Math.max(h.vy - gravity * dt, 0); else if (h.hovering) { h.hover -= dt; h.vy = Math.max(h.vy - gravity * dt, 0); } else h.vy -= gravity * dt;
    // Abducted: float up, bob at the top, and walk out whenever you like
    if (beam && !h.lifted) this.emit('beamUp', h);
    h.lifted = !!beam;
    if (beam) { h.grounded = false; h.hovering = false; h.coyote = h.buffer = 0; h.hover = tuning.hoverTime; h.vy = Math.max(-2, Math.min(RISE, (beam.hold - h.y) * 5)); h.y += h.vy * dt; } else this.land(h, dt);
    if (h.down) return;
    for (const p of this.pickups) if (!p.taken && !this.buried(p) && Math.hypot(p.x - h.x, p.z - h.z) < 0.7 && Math.abs(p.y - h.y) < 0.9) this.collect(h, p);
    // Aim, shoot, bomb, use
    const a = it.aim ?? (Math.hypot(it.mx, it.mz) > 0.2 ? { x: it.mx, z: it.mz } : null);
    if (a) { const l = Math.hypot(a.x, a.z); if (l > 0.01) { h.fx = a.x / l; h.fz = a.z / l; } }
    if (it.fire && h.cool <= 0) { h.cool = 1 / skill.rate; const at = this.aim(h, skill.help * this.helping); if (h.perks.double > 0) { for (const s of [-SPREAD, SPREAD]) { const c = Math.cos(s), q = Math.sin(s); skill.gun(this, h, { ...at, dx: at.dx * c - at.dz * q, dz: at.dx * q + at.dz * c }); } h.jab = 1 - h.jab; } else skill.gun(this, h, at); if (this.moon) Moon.kick(h, at.dx, at.dz, skill.rate); }
    if (it.bomb && !h.prev.bomb && h.bombs > 0) { h.bombs--; skill.bomb(this, h); }
    if (it.use && !h.prev.use) this.use(h);
    h.prev = it;
  }

  /** Somewhere the water never reaches, so it is safe to come back to. */
  private dry(x: number, z: number, y: number) { return !this.tide || this.level.float[Math.floor(z)][Math.floor(x)] === null && y > this.tide.def.high - DEEP; }
  /** Fall and land. */
  private land(h: Hero, dt: number) {
    const g = this.groundAt(h.x, h.z, h.y), ny = h.y + h.vy * dt, wasGrounded = h.grounded;
    if (h.vy <= 0 && (ny <= g || (wasGrounded && h.y - g < STEP))) {
      const hard = !wasGrounded && h.vy < -3.5; if (!wasGrounded) this.emit('land', h);
      h.y = g; h.vy = 0; h.grounded = true; h.hover = tuning.hoverTime; if (hard) this.city?.stomp(this, h);
      if (this.plain(h.x, h.z, g) && !this.beltAt(h.x, h.z) && !this.films?.shifty(Math.floor(h.x), Math.floor(h.z)) && this.dry(h.x, h.z, g) && !this.sand.at(Math.floor(h.x), Math.floor(h.z)) && !this.ooze?.risky(Math.floor(h.x), Math.floor(h.z)) && !(this.boss && this.boss.floor(h.x, h.z, g) !== null)) { h.sx = h.x; h.sy = h.y; h.sz = h.z; }
    } else { h.y = ny; h.grounded = false; }
    const wet = h.y < -0.5 && this.level.kinds[Math.floor(h.z)]?.[Math.floor(h.x)] === 'pool' || !!this.tide?.covers(h) && this.surface(h.x, h.z, h.y) > -Infinity, stuck = !!this.ooze?.covers(h);
    if (h.y < -6 || wet || stuck) {
      if (stuck) this.emit('gloop', h); else if (wet) this.emit(this.herd ? 'lava' : 'splash', { x: h.x, y: this.tide?.y ?? -0.3, z: h.z }); else this.emit('fall', { x: h.sx, y: h.sy, z: h.sz }, 0, { hero: h.who });
      h.x = h.sx; h.y = h.sy; h.z = h.sz; h.vx = h.vy = h.vz = h.cx = h.cz = 0; h.safe = 0;
      this.hurt(h, 0, 0);
    }
  }

  private collect(h: Hero, p: Pickup) {
    if (isPerk(p.kind)) { h.perks[p.kind] = PERK_TIME; this.emit('perk', p, ['pop', 'padding', 'double'].indexOf(p.kind), { hero: h.who }); }
    if (p.kind === 'snack') { if (h.hearts === MAX_HEARTS) return; h.hearts = Math.min(MAX_HEARTS, h.hearts + 2); this.emit('snack', p); }
    if (p.kind === 'gem') { if (h.gun === 3) return; h.gun++; this.emit('gem', p); }
    if (p.kind === 'bomb') { if (h.bombs === 3) return; h.bombs++; this.emit('bombUp', p); }
    p.taken = true;
  }

  private use(h: Hero) {
    const crew = this.nearCrew(h), lever = this.nearLever(h), coil = this.nearCoil(h), mirror = this.nearMirror(h), pod = crew ? undefined : this.nearPod(h);
    if (pod) Station.spring(this, pod, h); else if (crew) {
      crew.free = true; this.score += 500; this.emit('free', crew, 0, { hero: h.who });
      const mate = this.heroes.find(o => o.down);
      if (mate) this.revive(mate, h);
    } else if (lever) {
      if (this.isValve(lever)) { this.tide!.flip(); for (const l of this.levers) if (this.isValve(l)) l.on = this.tide!.up !== (this.tide!.def.start === 'high'); this.emit('valve', lever, lever.id); return; }
      lever.on = true; this.emit('lever', lever, lever.id);
      this.boss?.lever(this);
      for (const p of this.level.def.plugs) if (p.lever === lever.id) { this.blown.add(p.lever); const at = { x: p.c + p.w / 2, y: p.to, z: p.r + p.d / 2 }; this.emit('dynamite', at); this.blast(at, 2.2, 4, false); }
      this.power(lever.id);
    } else if (coil) { this.storm!.turn(coil); this.emit('coilTurn', coil); } else if (mirror) { this.hall!.turn(mirror); this.emit('mirrorTurn', { x: mirror.x, y: 0.8, z: mirror.z }); } else { const stand = this.nearStand(h); if (stand) this.films!.thread(this, stand); }
  }
  /** Switches on everything wired to a lever or a socket. */
  power(id: number) {
    for (const r of this.ramps) if (r.def.lever === id) r.on = true;
    for (const l of this.lifts) if (l.def.lever === id) l.on = true;
    for (const q of this.saucers) if (q.def.lever === id) { q.on = true; this.emit('beamOn', { x: q.x, y: q.def.low, z: q.z }); }
  }
  private revive(mate: Hero, h: Hero) {
    Object.assign(mate, { x: h.sx, y: h.sy, z: h.sz, sx: h.sx, sy: h.sy, sz: h.sz, vx: 0, vy: 0, vz: 0, cx: 0, cz: 0, hearts: 3, down: false, safe: 2 }); this.emit('revive', mate);
  }

  /** Where a shot goes: the way the hero faces, nudged on to anything within reach of the aim help. */
  private aim(h: Hero, help: number) {
    let dx = h.fx, dz = h.fz, dy = 0, best = Math.cos(help * Math.PI / 180);
    const y = h.y + 0.55;
    const marks: Point[] = [...this.foes.filter(f => !(f.kind === 'gill' && f.asleep) && f.kind !== 'dummy' && f.kind !== 'crater' && !posing(f)).map(f => ({ x: f.x, y: f.y + (FOES[f.kind].flies ? 0 : 0.55), z: f.z })), ...this.mics.filter(m => !m.cut), ...(this.ooze?.cans.filter(q => q.full === 1).map(q => ({ x: q.x, y: q.y + 0.7, z: q.z })) ?? []), ...this.hall?.mirrors.map(m => ({ x: m.x, y: 0.55, z: m.z })) ?? [], ...this.hall?.lamps.filter(l => !l.on).map(l => ({ x: l.x, y: 0.55, z: l.z })) ?? [], ...this.boss?.marks() ?? []];
    for (const m of marks) {
      const x = m.x - h.x, z = m.z - h.z, d = Math.hypot(x, z);
      if (d > 9 || d < 0.4 || Math.abs(m.y - y) > 3.2) continue;
      const dot = (x * h.fx + z * h.fz) / d;
      if (dot >= best) { best = dot; dx = x / d; dz = z / d; dy = (m.y - y) / d; }
    }
    return { dx, dy, dz, y };
  }
  /** Lightning: finds the first thing in its way, then jumps to whatever stands nearest that. */
  arc(h: Hero, a: { dx: number; dy: number; dz: number; y: number }, level: number) {
    const s: Shot = { x: h.x, y: a.y, z: h.z, vx: a.dx, vy: a.dy, vz: a.dz, life: 1, enemy: false, power: level, size: 0, kind: 'bolt' }, pts: Point[] = [{ x: h.x + a.dx * 0.5, y: a.y, z: h.z + a.dz * 0.5 }], done = new Set<Foe>(), zap = (f: Foe) => { done.add(f); pts.push({ x: f.x, y: f.y + (FOES[f.kind].flies ? 0 : 0.5), z: f.z }); this.damage(f, level); return f; };
    let last: Foe | undefined; this.emit('arc', h, level);
    let ox = h.x, oy = a.y, oz = h.z, dy = a.dy;
    for (let d = 0.3; d < 6.5; d += 0.2) {
      s.x = ox + s.vx * d; s.y = oy + dy * d; s.z = oz + s.vz * d; if (this.hall?.mirrorAt(s.x, s.z) && this.hall.reflect(this, s)) { if (s.life <= 0) break; const m = this.hall.mirrorAt(s.x - s.vx * 0.3, s.z - s.vz * 0.3)!; pts.push({ x: m.x, y: s.y, z: m.z }); ox = s.x; oy = s.y; oz = s.z; dy = 0; d = -0.2; continue; }
      const f = this.foes.find(q => q.hp > 0 && Math.hypot(q.x - s.x, q.z - s.z) < 0.6 && s.y > q.y - 0.7 && s.y < q.y + FOES[q.kind].tall + 0.1); if (!f && (this.oops(s) || this.scenery.hit(this, s, 0, level))) { pts.push({ x: s.x, y: s.y, z: s.z }); break; } if (f) { last = zap(f); break; }
      if (this.shotHits(s) || d > 6.2) { pts.push({ x: s.x, y: s.y, z: s.z }); break; }
    }
    for (let n = 0; last && n <= level; n++) { const from: Foe = last, next = this.foes.filter(q => q.hp > 0 && !done.has(q) && !posing(q) && Math.hypot(q.x - from.x, q.z - from.z) < 3.4 && Math.abs(q.y - from.y) < 2).sort((p, q) => Math.hypot(p.x - from.x, p.z - from.z) - Math.hypot(q.x - from.x, q.z - from.z))[0]; if (!next) break; last = zap(next); }
    this.arcs.push({ pts, t: 0.11 });
  }
  /** Out of one place and into another. Gaps and monsters are no obstacle. Walls are. */
  blink(h: Hero, x: number, z: number, far: number) {
    const mate = this.heroes.find(o => o !== h && !o.down);
    for (let d = 0; d < far; d += 0.1) { const nx = h.x + x * 0.1, nz = h.z + z * 0.1; if (this.blocked(nx, nz, h.y) || mate && Math.hypot(nx - mate.x, nz - mate.z) > LEASH) break; h.x = nx; h.z = nz; }
  }
  /** Rosa's shoulder meets whatever is in front of it. */
  private barge(h: Hero) {
    const l = Math.hypot(h.dashX, h.dashZ), x = h.dashX / l, z = h.dashZ / l;
    for (const f of this.foes) if (f.hp > 0 && f.dazed <= 0 && Math.hypot(f.x - h.x, f.z - h.z) < 0.95 && Math.abs(f.y - h.y) < 1.2) { this.emit('bonk', { x: f.x, y: f.y + 0.6, z: f.z }); this.shove(f, x, z, 1.6); f.dazed = 1.2; this.damage(f, 2); }
    this.city?.barge(this, h.x + x * 0.6, h.z + z * 0.6, h.y);
    this.scenery.hit(this, { x: h.x + x * 0.5, y: h.y + 0.5, z: h.z + z * 0.5 }, 0.2, 9); this.oops({ x: h.x + x * 0.4, y: h.y + 0.5, z: h.z + z * 0.4 });
    for (const f of this.flats) if (f.up && Math.hypot(f.x - h.x - x * 0.6, f.z - h.z - z * 0.6) < 0.9 && Math.abs(f.y - h.y) < 1) { f.up = false; this.score += 100; this.emit('flat', f); }
  }
  /** Knocks a monster back, along the floor it is standing on. */
  private shove(f: Foe, x: number, z: number, far: number) {
    if (f.path || f.kind === 'crater') return; const l = Math.hypot(x, z), free = (nx: number, nz: number) => FOES[f.kind].flies ? !this.blocked(nx, nz, f.y - 0.6) : this.plain(nx, nz, f.y);
    for (let d = 0; d < far; d += 0.1) { const nx = f.x + x / l * 0.1, nz = f.z + z / l * 0.1; if (!free(nx, nz)) break; f.x = nx; f.z = nz; }
  }
  /** Seeing stars, or bobbing helplessly in the air until gravity remembers. */
  private daze(f: Foe, dt: number) {
    f.dazed -= dt; f.warn = 0; f.charging = false;
    if (f.drop === null) return;
    if (f.dazed > 0) { f.y += (f.drop + 1.5 + Math.sin(this.time * 3 + f.wander) * 0.15 - f.y) * Math.min(1, dt * 5); return; }
    f.y = f.drop; f.drop = null; this.emit('plop', f); this.damage(f, 8);
  }

  hurt(h: Hero, px: number, pz: number) {
    if (h.safe > 0) return;
    if (h.perks.padding > 0) { h.perks.padding = 0; h.safe = 1.3; this.emit('padded', h); return; }
    h.hearts--; h.safe = 1.3; h.gun = Math.max(1, h.gun - 1);
    const l = Math.hypot(px, pz);
    if (l > 0) { h.vx = px / l * 7; h.vz = pz / l * 7; }
    this.emit('hurt', h);
    if (h.hearts <= 0) { h.down = true; this.emit('down', h); }
  }

  // ---------- Monsters ----------
  damage(f: Foe, n: number) {
    if (f.hp <= 0) return; if (posing(f)) { if (n > 0) Station.expose(this, f); return; } if (f.kind === 'tank') { this.emit('clang', { x: f.x, y: f.y + 0.3, z: f.z }); const h = this.standing().sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0]; if (h && !f.charging && !f.air && f.warn <= 0) provoke(this, f, h); return; } if (f.kind === 'dummy') { const hat = this.foes.find(q => q.on === f && q.hp > 0); if (hat) this.damage(hat, n); else this.emit('clang', { x: f.x, y: f.y + 0.3, z: f.z }); return; } if (f.kind === 'crater') { f.timer = Math.max(f.timer, 5); f.warn = 0; f.charging = false; this.emit('craterGrumble', f); return; } if (f.guard > 0) { this.emit('clang', { x: f.x, y: f.y + 0.3, z: f.z }); return; }
    if (f.ice > 0) n *= 3;   // brittle
    if (f.kind === 'drift') { if (f.asleep) { f.asleep = false; f.timer = 0.9; this.emit('driftUp', f); } if (f.air) n *= 2; }
    if (f.kind === 'wax' && !f.asleep && f.hp <= n) { f.asleep = true; f.hp = 2; f.warn = 0; f.timer = 3.6; f.flash = 0.12; this.emit('waxMelt', { x: f.x, y: f.y + 0.4, z: f.z }); return; }   // down, but not out
    f.hp -= n; f.flash = 0.12;
    const p = { x: f.x, y: f.y + 0.6, z: f.z }, k = FOES[f.kind];
    if (f.hp > 0) this.emit('hit', p, 0, { foe: f.kind }); else { this.score += k.score; this.emit(f.ice > 0 ? 'iceSmash' : k.dies, p, 0, { foe: f.kind, dead: true }); if (f.kind === 'blob' && f.size > 1 && f.ice <= 0) for (const s of [-1, 1]) { const q = this.addFoe('blob', { x: f.x + s * 0.4, y: f.y, z: f.z }, 0.7 + s * 0.2, f.wander + s); q.size = f.size - 1; q.hp = q.size * 2; q.air = true; q.vy = 5; q.fx = s * 0.7; q.fz = -s * 0.7; q.leap = 2.4; } }
  }
  target(f: Foe, range: number): { hero: Point; near: number } | undefined {
    let best: Point | undefined, near = range; const l = this.lure;
    if (l) { const d = Math.hypot(l.x - f.x, l.z - f.z); if (d < range && Math.abs(l.y - f.y) < 2.2) return { hero: l, near: Math.max(d, 0.01) }; }
    for (const h of this.standing()) { const d = Math.hypot(h.x - f.x, h.z - f.z); if (d < near && Math.abs(h.y - f.y) < 2.2) { near = d; best = h; } }
    return best && { hero: best, near: Math.max(near, 0.01) };
  }
  touch(f: Foe, reach: number) {
    for (const h of this.standing()) if (Math.hypot(h.x - f.x, h.z - f.z) < reach && Math.abs(h.y - f.y) < 0.9) this.hurt(h, h.x - f.x, h.z - f.z);
  }

  // ---------- Things that fly ----------
  /** hurtsHeroes: it was not one of ours, so the crew know better than to be standing there. */
  blast(p: Point, radius: number, n: number, hurtsHeroes: boolean) {
    if (n > 0 && !hurtsHeroes) for (const c of this.crew) if (!c.free && Math.hypot(c.x - p.x, c.z - p.z) < radius && Math.abs(c.y - p.y) < 3) this.oops({ x: c.x, y: c.y + 0.5, z: c.z });
    for (const f of [...this.foes]) if (Math.hypot(f.x - p.x, f.z - p.z) < radius && Math.abs(f.y - p.y) < 3) this.damage(f, n);
    if (n > 0) for (const q of this.ooze?.cans ?? []) if (q.full === 1 && Math.hypot(q.x - p.x, q.z - p.z) < radius + 0.4) this.ooze!.burst(this, q);
    this.lobs = this.lobs.filter(l => Math.hypot(l.tx - p.x, l.tz - p.z) > radius);
    this.shots = this.shots.filter(s => !s.enemy || Math.hypot(s.x - p.x, s.z - p.z) > radius);
    if (hurtsHeroes) for (const h of this.standing()) if (Math.hypot(h.x - p.x, h.z - p.z) < radius && Math.abs(h.y - p.y) < 1.5) this.hurt(h, h.x - p.x, h.z - p.z);
    if (n > 0) this.scenery.blast(this, p, radius); this.city?.blast(this, p, radius, n); this.boss?.blast(this, p, radius, n);
  }

  /** Return to sender. Anything that hits the packing case goes back the way it came. */
  private refuse(h: Hero) { for (const s of this.shots) if (s.enemy && Math.hypot(s.x - h.x, s.z - h.z) < 1 && s.y > h.y - 0.3 && s.y < h.y + 1.6) { Object.assign(s, { enemy: false, vx: -s.vx * 1.3, vz: -s.vz * 1.3, vy: 0, life: 1, power: 2, size: 0.1, kind: 'rivet', skips: 0 }); this.emit('returned', { x: s.x, y: s.y, z: s.z }); } }
  /** A rivet that meets a wall comes off it at the angle you would hope for, and twice as angry. */
  private skip(s: Shot, dt: number): boolean {
    if (!s.skips) return false; const x = s.x - s.vx * dt, z = s.z - s.vz * dt, side = this.surface(s.x, z, s.y) > s.y, end = this.surface(x, s.z, s.y) > s.y; if (side || !end) s.vx = -s.vx; if (end || !side) s.vz = -s.vz;
    Object.assign(s, { x, z, vy: 0, skips: s.skips - 1, power: s.power + 1, life: Math.max(s.life, 0.4) }); this.emit('ricochet', s); return true;
  }
  private moveShots(dt: number) {
    const live: Shot[] = [], now = this.shots; this.shots = [];
    for (const f of now) if (f.kind === 'fist') for (const q of now) if (q.enemy && Math.hypot(q.x - f.x, q.z - f.z) < 0.6 + f.size) q.life = 0;   // swatted
    for (const s of now) { if (s.kind === 'thought') this.home(s, dt); if (s.kind === 'disc') { s.vx -= s.size * dt; s.vz -= s.power * dt; } }
    for (const s of now) { s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.life -= dt; if (s.life > 0 && !this.shotHits(s, dt)) live.push(s); }
    this.shots = [...live, ...this.shots];
  }
  /** An idea, once she has had it, follows you about. */
  private home(s: Shot, dt: number) { const all: Point[] = this.lure ? [this.lure] : this.standing(), h = all.reduce((a, b) => Math.hypot(a.x - s.x, a.z - s.z) <= Math.hypot(b.x - s.x, b.z - s.z) ? a : b), want = Math.atan2(h.z - s.z, h.x - s.x), now = Math.atan2(s.vz, s.vx), v = Math.hypot(s.vx, s.vz); let d = want - now; d -= Math.round(d / 6.2832) * 6.2832; const a = now + Math.max(-1.5 * dt, Math.min(1.5 * dt, d)); s.vx = Math.cos(a) * v; s.vz = Math.sin(a) * v; s.vy = Math.max(-1, Math.min(1, (h.y + 0.55 - s.y) * 2)); }
  private shotHits(s: Shot, dt = 0): boolean {
    if (this.hall?.reflect(this, s)) return s.life <= 0;
    if (s.enemy) {
      const l = this.lure; if (l && Math.hypot(s.x - l.x, s.z - l.z) < 0.5 && s.y > l.y && s.y < l.y + 1.4) { l.flash = 0.12; this.emit('hit', s); return true; }
      if (s.bounced) for (const f of this.foes) if (f.hp > 0 && Math.hypot(s.x - f.x, s.z - f.z) < 0.55 && s.y > f.y - 0.6 && s.y < f.y + FOES[f.kind].tall) { this.damage(f, 5); return true; }   // it does not mind whose it was
      for (const h of this.standing()) if (Math.hypot(s.x - h.x, s.z - h.z) < 0.4 && s.y > h.y && s.y < h.y + 1.1) { this.hurt(h, s.vx, s.vz); return true; }
    } else {
      for (const f of this.foes) if (f.hp > 0 && Math.hypot(s.x - f.x, s.z - f.z) < 0.55 + s.size && s.y > f.y - (FOES[f.kind].flies ? 0.6 : 0.1) && s.y < f.y + FOES[f.kind].tall) { if (FOES[f.kind].armoured?.(f, s)) this.emit('clang', { x: s.x, y: s.y - 0.4, z: s.z }); else { if (s.kind === 'fist') this.shove(f, s.vx, s.vz, 0.9); if (this.moon) Moon.push(f, s); this.damage(f, s.power); } if (s.kind === 'slug' && s.power > 4) this.blast(s, 1.4, 2, false); return true; }
      if (this.oops(s) || this.scenery.hit(this, s, s.size, s.power)) return true;
      for (const m of this.mics) if (!m.cut && Math.hypot(s.x - m.x, s.z - m.z) < 0.45 && Math.abs(s.y - m.y) < 0.6) { m.cut = true; this.score += 250; this.emit('mic', m); return true; }
      const can = this.ooze?.cans.find(q => Math.hypot(s.x - q.x, s.z - q.z) < 0.76 && s.y > q.y && s.y < q.y + 1.7); if (can) { this.ooze!.burst(this, can); return true; }
      if (this.hall?.light(this, s.x, s.y, s.z)) return true;
      if (this.boss?.shot(this, s)) return true;
    }
    if (this.surface(s.x, s.z, s.y) > s.y) {
      const flat = this.flats.find(f => f.up && f.c === Math.floor(s.x) && f.r === Math.floor(s.z));
      if (flat && !s.enemy) { flat.up = false; this.score += 100; this.emit('flat', flat); } else { const struck = this.city?.hit(this, Math.floor(s.x), Math.floor(s.z), s.enemy ? 1 : s.power, s); if (this.skip(s, dt)) return false; if (!struck) this.emit('wall', s); }
      return true;
    }
    return false;
  }
}
