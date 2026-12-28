// The rocket-bike chase. Knows nothing about drawing, sound or buttons. s is how far along the road, x is across it.
import type { HeroName } from '../heroes';
import type { FoeKind } from '../level';
import type { Intent } from '../sim';
import { type Course, type Item, type Mark } from './course';
export const EDGE = 3.9, GRAVITY = 24, HOP = 1.95, HOLE = 8.5, /** Too far to jump. */ CHASM = 30, HEARTS = 5, SHIP_HP = 170, WHEEL_HP = 240, SHEARS_HP = 230, /** Gravity off the edge of the world. */ LIGHT = 17, /** Half the road gone, for this far. */ HALF = 21.6, /** A meteor lands when you are this near. */ LANDS = 24, /** And starts to fall this much sooner. */ FALLS = 30, /** Gondolas on the wheel. One comes off for every slice of its health. */ CARS = 8, /** How far ahead the wheel rolls. */ LEAD = 32;
/** How high a ramp throws you, and the least speed you leave it with. */
const THROW = 4.2, OFF = 34;
export const gap = (k: Mark) => k === '~' ? CHASM : k === '[' || k === ']' ? HALF : HOLE;
/** Gone at this x? A half cut takes the middle of the road with it, so there is no sitting there. */
export const OVER = 0.6;
export const missing = (k: Mark, x: number) => k === '=' || k === '~' || k === '[' && x < OVER || k === ']' && x > -OVER;
/** Ushers: how fast they come at you, and how long before that they stop following you about. */
const /** How fast the scissors throw things. */ CLIP = 40, DIVE = 62, FIXED = 0.12;
const STEER = 12, GUN = 1 / 7, GUNNER = 1 / 5;
export type RideEvent = 'bikeJump' | 'bikeLand' | 'bikeHit' | 'bikeFall' | 'boost' | 'ticket' | 'near' | 'smash' | 'clap' | 'mine' | 'bikeRam' | 'shipIn' | 'shipReels' | 'shipHit' | 'shipFlee' | 'shoot' | 'boom' | 'hit' | 'bomb' | 'snack' | 'bombUp' | 'scoutWarn' | 'scoutShoot' | 'rayWarn' | 'ray' | 'down' | 'take' | 'act' | 'win' | 'ramp' | 'wires' | 'pop2' | 'balloonBurst' | 'whinny' | 'wheelIn' | 'wheelHit' | 'wheelCar' | 'wheelWarn' | 'wheelBack' | 'wheelSpill' | 'wheelDown' | 'cornDrop' | 'cornLand' | 'guardWarn' | 'guardDive' | 'shearsIn' | 'shearsHit' | 'snipWarn' | 'snip' | 'crossWarn' | 'gape' | 'snapWarn' | 'shearsSnap' | 'shearsDown';
/** foe: whose voice this is, by the name they go by indoors. dead: and that was the end of them. */
export interface Note { name: RideEvent; x: number; y: number; s: number; n: number; foe?: FoeKind; dead?: boolean }
/** Everybody on the road has worked in another picture. */
const SELF: Record<Foe['kind'], FoeKind> = { scout: 'scout', chaser: 'robot', horse: 'horse', guard: 'usher' };
export interface Bolt { x: number; y: number; s: number; vx: number; vs: number; enemy: boolean; life: number }
export interface Foe { kind: 'scout' | 'chaser' | 'horse' | 'guard'; x: number; /** Horses go up and down. */ y: number; s: number; hp: number; t: number; age: number; warn: number; flash: number; side: number; /** Guards only. */ diving?: boolean }
/** Something on the road. gone: used up, smashed or behind us. */
export interface Thing extends Item { gone: boolean; hp: number; /** Rolling reels come to meet you. */ v: number; passed: boolean; /** Meteors only. */ landed?: boolean }
const thing = (kind: Mark, s: number, x: number): Thing => ({ kind, s, x, gone: false, hp: kind === 'F' ? 3 : kind === 'm' || kind === 'M' ? 2 : 1, v: kind === 'r' ? -7 : kind === 'g' ? -11 : 0, passed: false });

export class Chase {
  s = 0; x = 0; y = 0; v = 0; vx = 0; vy = 0; grounded = true; hearts = HEARTS; safe = 0; /** Seconds of afterburner left, and until the next. */ boost = 0; rest = 0; bombs = 1; cool = 0; cool2 = 0; /** Where the gunner is pointing. */ gx = 0;
  tickets = 0; score = 0; take = 1; time = 0; hits = 0; won = false; down = 0; act = 0; bolts: Bolt[] = []; foes: Foe[] = []; things: Thing[] = []; notes: Note[] = []; /** In the air off a ramp. */ flung = false; private ahead = 0; /** Road up to here has sent out its scouts and chasers. */ private sent = 0; private was: boolean[] = [false, false, false]; private shopping = { tickets: 0, score: 0 };
  /** Zorvane, in person. ray: a lane he is about to burn, or is burning. */
  ship: { x: number; hp: number; t: number; move: number; flash: number; ray: { x: number; warn: number; on: number } } | null = null;
  /** The big wheel, loose, with Zorvane aboard. near: how far it has dropped back towards you, 0 to 1. */
  wheel: { x: number; hp: number; cars: number; t: number; move: number; flash: number; mode: 'roll' | 'warn' | 'back'; to: number; near: number } | null = null;
  /** Zorvane's scissors. open: how far apart the blades are. near: how far back towards you it has come. side: the half about to go, or 0 for the whole width. */
  shears: { x: number; hp: number; t: number; move: number; flash: number; mode: 'fly' | 'aim' | 'gape' | 'shut'; side: -1 | 0 | 1; open: number; near: number; warned: boolean } | null = null;
  /** Aim help, multiplied. */ helping = 1;
  constructor(readonly cast: HeroName[], readonly course: Course) {}
  get gravity() { return this.course.acts[this.act]?.light ? LIGHT : GRAVITY; }
  /** Whichever of the three it is this time. */
  get villain() { return this.ship ?? this.wheel ?? this.shears; }
  /** How much of the villain is left, 0 to 1. */
  get stamina() { return (this.villain?.hp ?? 0) / (this.ship ? SHIP_HP : this.wheel ? WHEEL_HP : SHEARS_HP); }
  emit(name: RideEvent, x = this.x, s = this.s, y = this.y, n = 0, who: Pick<Note, 'foe' | 'dead'> = {}) { this.notes.push({ name, x, y, s, n, ...who }); }
  get way() { return Math.min(1, this.s / this.course.length); }

  step(dt: number, its: Intent[]) {
    if (this.won) return; this.time += dt;
    if (this.down > 0) { this.down -= dt; this.v *= 1 - dt * 3; this.s += this.v * dt; if (this.down <= 0) this.retake(); return; }
    this.safe -= dt; this.boost -= dt; this.rest -= dt; this.cool -= dt; this.cool2 -= dt;
    const it = its[0], hot = this.boost > 0; this.v += ((this.course.cruise + this.way * 8 + (hot ? 17 : 0)) - this.v) * Math.min(1, dt * (hot ? 5 : 1.6)); this.s += this.v * dt;
    // Steer. Up the screen and to the left are the same way here as everywhere else in the picture.
    const want = Math.max(-1, Math.min(1, it.mx * 1.42)) * STEER; this.vx += (want - this.vx) * Math.min(1, dt * (this.grounded ? 9 : 5)); this.x += this.vx * dt; if (Math.abs(this.x) > EDGE) { this.x = Math.sign(this.x) * EDGE; this.vx = 0; }
    if (it.jump && !this.was[0] && this.grounded) { this.vy = Math.sqrt(2 * this.gravity * HOP); this.grounded = false; this.emit('bikeJump'); }
    if (this.grounded && this.things.some(t => t.kind === '^' && Math.abs(t.s - this.s) < 1.4 && Math.abs(t.x - this.x) < 1.05)) { this.vy = Math.sqrt(2 * this.gravity * THROW); this.v = Math.max(this.v, OFF); this.grounded = false; this.flung = true; this.emit('ramp'); }
    if (this.flung) this.v = Math.max(this.v, OFF);
    if (!this.grounded) { this.vy -= this.gravity * dt; this.y += this.vy * dt; if (this.y <= 0 && !this.overHole()) { this.y = 0; this.vy = 0; this.grounded = true; this.flung = false; this.emit('bikeLand'); } }
    else if (this.overHole()) { if (hot) this.y = 0; else this.fall(); }
    if (this.y < -1.2) this.fall();
    if (it.trick && !this.was[1] && this.rest <= 0) { this.boost = 1.15; this.rest = 5.5; this.safe = Math.max(this.safe, 1.3); this.emit('boost'); }
    if (it.bomb && !this.was[2] && this.bombs > 0) { this.bombs--; this.blast(); } this.was = [it.jump, it.trick, it.bomb];
    if (it.fire && this.cool <= 0) { this.cool = GUN; this.shoot(this.x); }
    const two = its[1]; if (two) { this.gx = Math.max(-5, Math.min(5, this.gx + two.mx * 1.42 * 11 * dt)); if ((two.fire || two.aim) && this.cool2 <= 0) { this.cool2 = GUNNER; const near = this.pick(this.gx, 1.4 * this.helping), t = 0.55; this.bolts.push({ x: this.x, y: this.y + 1.5, s: this.s + 1, vx: ((near?.x ?? this.gx) - this.x) / t, vs: this.v + 42, enemy: false, life: 1.3 }); this.emit('shoot', this.x, this.s, this.y, 2); } }
    this.arrive(); this.moveThings(dt); this.moveFoes(dt); this.moveShip(dt); this.moveWheel(dt); this.moveShears(dt); this.moveBolts(dt);
    const { acts } = this.course, a = acts.findIndex(q => this.s < q.to), now = a < 0 ? acts.length - 1 : a; if (now !== this.act) { this.act = now; this.shopping = { tickets: this.tickets, score: this.score }; this.emit('act', 0, this.s, 0, now); }
    if (this.s >= this.course.length) { this.won = true; this.emit('win'); }
  }
  /** Over a hole in the road, give or take a bike's length. */
  private overHole() { return this.things.some(t => missing(t.kind, this.x) && Math.abs(this.s - t.s) < gap(t.kind) / 2); }
  private fall() { const t = this.things.find(q => missing(q.kind, this.x) && Math.abs(q.s - this.s) < gap(q.kind) / 2 + 4); this.flung = false; this.emit('bikeFall'); this.y = 0; this.vy = 0; this.grounded = true; if (t && (t.kind === '[' || t.kind === ']')) { this.x = t.kind === '[' ? 1.4 : -1.4; this.vx = 0; } else if (t) { this.s = t.s + gap(t.kind) / 2 + 0.6; } this.safe = 0; this.hurt(); }
  hurt(): boolean {
    if (this.safe > 0) return false; this.hearts--; this.hits++; this.safe = 1.5; this.v *= 0.62; this.emit('bikeHit');
    if (this.hearts <= 0) { this.down = 1.6; this.bolts = []; this.emit('down'); } return true;
  }
  /** Back to the start of this stretch, with everything as it was. */
  private retake() { this.take++; const a = this.course.acts[this.act], from = a.from - this.course.row * 2; Object.assign(this, { s: from, x: 0, y: 0, vx: 0, vy: 0, v: this.course.cruise * .7, flung: false, grounded: true, hearts: HEARTS, safe: 2, boost: 0, rest: 0, bombs: Math.max(1, this.bombs), foes: [], bolts: [], things: [], ship: null, wheel: null, shears: null, ...this.shopping }); this.ahead = this.course.items.findIndex(q => q.s >= from); this.sent = from; this.emit('take'); }
  /** Puts the next stretch of road out in front. */
  private arrive() {
    const { items, boss, bossAt } = this.course; while (this.ahead < items.length && items[this.ahead].s < this.s + 115) { const q = items[this.ahead++]; if ('spHG'.includes(q.kind)) continue; this.things.push(thing(q.kind, q.s, q.x)); }
    for (const q of items) if ('spHG'.includes(q.kind) && q.s <= this.s && q.s > this.sent) this.foes.push(q.kind === 'G' ? { kind: 'guard', y: 2.4, x: q.x * 1.6, s: this.s + 80, hp: 16, t: 0.4, age: 0, warn: 0, flash: 0, side: q.x < 0 ? -1 : 1 } : q.kind === 's' ? { kind: 'scout', y: 0, x: q.x * 2.2, s: this.s + 60, hp: 4, t: 1.6, age: 0, warn: 0, flash: 0, side: q.x < 0 ? -1 : 1 } : { kind: q.kind === 'H' ? 'horse' : 'chaser', y: 0, x: q.x < 0 ? -EDGE : EDGE, s: this.s - 9, hp: 6, t: 2.4, age: 0, warn: 0, flash: 0, side: q.x < 0 ? -1 : 1 });
    this.sent = this.s;
    if (boss === 'wheel' && !this.wheel && this.s > bossAt) { this.wheel = { x: 0, hp: WHEEL_HP, cars: CARS, t: 2.6, move: 0, flash: 0, mode: 'roll', to: 0, near: 0 }; this.emit('wheelIn', 0, this.s + LEAD, 4); }
    if (boss === 'shears' && !this.shears && this.s > bossAt) { this.shears = { x: 0, hp: SHEARS_HP, t: 2.4, move: 0, flash: 0, mode: 'fly', side: 0, open: 0.2, near: 0, warned: false }; this.emit('shearsIn', 0, this.s + LEAD, 4); }
    if (boss === 'flagship' && !this.ship && this.s > bossAt) { this.ship = { x: 0, hp: SHIP_HP, t: 3, move: 0, flash: 0, ray: { x: 0, warn: 0, on: 0 } }; this.emit('shipIn', 0, this.s + 30, 4); }
  }
  private moveThings(dt: number) {
    for (const t of this.things) {
      if (t.gone) continue; t.s += t.v * dt; const ds = t.s - this.s, dx = Math.abs(t.x - this.x);
      if ('=~^[]'.includes(t.kind)) { if (ds < -30) t.gone = true; continue; } if (ds < -12) { t.gone = true; continue; }
      if (t.kind === 't' || t.kind === 'T' || t.kind === 'h' || t.kind === 'b') { const high = t.kind === 'T' ? 1.7 : 0.5; if (Math.abs(ds) < 1.1 && dx < 1.05 && Math.abs(this.y + 0.5 - high) < 1.15) { t.gone = true; if (t.kind === 'h') { this.hearts = Math.min(HEARTS, this.hearts + 2); this.emit('snack', t.x, t.s); } else if (t.kind === 'b') { this.bombs = Math.min(3, this.bombs + 1); this.emit('bombUp', t.x, t.s); } else { this.tickets++; this.score += 100; this.emit('ticket', t.x, t.s, high, this.tickets); } } continue; }
      if (t.kind === 'w') { if (Math.abs(ds) < 0.9 && !t.passed) { t.passed = true; if (this.y > 0.7) { if (this.hurt()) { this.emit('wires'); this.vy = Math.min(this.vy, -4); } } else if (this.safe <= 0) { this.score += 50; this.emit('near', this.x, this.s); } } continue; }
      if (t.kind === 'o') { if (Math.abs(ds) < 1.6 && dx < 1.65) { t.gone = true; if (this.boost > 0) { this.score += 150; this.emit('pop2', t.x, t.s, 1.2); } else { this.emit('balloonBurst', t.x, t.s, 1.2); this.hurt(); } } continue; }
      if (t.kind === 'm' || t.kind === 'M') { if (!t.v && ds < LANDS + FALLS) { t.v = 1e-6; if (t.kind === 'M') t.x = this.x + this.vx * 0.2; this.emit('cornDrop', t.x, t.s, 6); } if (ds > LANDS) continue; if (!t.landed) { t.landed = true; this.emit('cornLand', t.x, t.s, 0.4); } }
      const half = t.kind === 'L' || t.kind === 'R' ? 2 : t.kind === 'r' ? 0.45 : 0.55, tall = t.kind === 'c' ? 0.75 : t.kind === 'm' || t.kind === 'M' || t.kind === 'r' || t.kind === 'g' ? 1.15 : 9, soft = 'cFrgmM'.includes(t.kind);
      if (Math.abs(ds) < 1.25 && dx < half + 0.62 && this.y < tall) { if (this.boost > 0 && soft) { t.gone = true; this.score += 150; this.emit('smash', t.x, t.s); } else if (this.hurt()) { this.emit('smash', t.x, t.s); if (soft) t.gone = true; t.passed = true; } }
      else if (ds < -1.25 && !t.passed) { t.passed = true; if (tall > 2 && dx < half + 1.7 && this.safe <= 0) { this.score += 50; this.emit('near', t.x, this.s); } }
    }
    this.things = this.things.filter(t => !t.gone && t.s > this.s - 32);
  }
  private moveFoes(dt: number) {
    for (const f of this.foes) {
      f.age += dt; f.t -= dt; f.flash -= dt;
      if (f.kind === 'scout') { const leave = f.age > 9; f.s += ((leave ? this.s + 90 : this.s + 24 + Math.sin(f.age * 1.3) * 3) - f.s) * Math.min(1, dt * 2.4) + this.v * dt * 0.9; f.x += (Math.sin(f.age * 1.1 + f.side) * 3.4 - f.x) * Math.min(1, dt * 2); if (leave && f.age > 11) f.hp = 0;
        if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) { f.t = 1.9; const time = (f.s - this.s) / 26; this.bolts.push({ x: f.x, y: 0.8, s: f.s - 1, vx: (this.x - f.x) / time, vs: this.v - 26, enemy: true, life: 3 }); this.emit('scoutShoot', f.x, f.s, 1.8); } } else if (f.t <= 0 && !leave) { f.warn = 0.5; this.emit('scoutWarn', f.x, f.s, 1.8); } }
      else if (f.kind === 'guard') {   // hangs about ahead, picks your lane, and comes straight down it
        const leave = f.age > 11; if (f.warn > 0) { f.warn -= dt; f.s += this.v * dt; /* The light stays on you until the last moment, and aims where you are going */ if (f.warn > FIXED) f.x += Math.max(-9, Math.min(9, (this.x + this.vx * 0.25 - f.x) * 9)) * dt; if (f.warn <= 0) { f.diving = true; this.emit('guardDive', f.x, f.s, 2); } }
        else if (f.diving) { f.s += (this.v - DIVE) * dt; f.x += Math.max(-2.4, Math.min(2.4, (this.x - f.x) * 4)) * dt; f.y += (0.35 - f.y) * Math.min(1, dt * 5); if (f.s < this.s - 7) { f.diving = false; f.t = 0.3; f.s = this.s + 70; f.y = 2.4; f.side *= -1; } }
        else { f.s += this.v * dt + (this.s + (leave ? 95 : 27) - f.s - this.v * dt) * Math.min(1, dt * 2.6); f.y += (2.2 - f.y) * Math.min(1, dt * 3); f.x += (Math.sin(f.age * 0.9 + f.side) * 3.2 - f.x) * Math.min(1, dt * 2.2); f.t = Math.max(0, f.t); if (f.t <= 0 && !leave && f.s < this.s + 33) { f.warn = 0.85; this.emit('guardWarn', f.x, f.s, 2); } if (leave && f.age > 13) f.hp = 0; }
        if (Math.abs(f.s - this.s) < 1.5 && Math.abs(f.x - this.x) < 1.15 && Math.abs(f.y - this.y) < 1.2) { if (this.boost > 0) this.damage(f, 9); else if (this.hurt()) this.emit('bikeRam', f.x, f.s); } }
      else if (f.kind === 'horse') { const leave = f.age > 9, spot = leave ? 95 : f.age < 1.4 ? -9 + f.age * 14 : 7 + Math.sin(f.age * 1.7) * 8; if (f.t <= 0 && f.age < 8) { f.t = 3; this.emit('whinny', f.x, f.s, 1.5); } f.s += this.v * dt + (this.s + spot - f.s - this.v * dt) * Math.min(1, dt * 3); f.x += (f.side * Math.cos(f.age * 1.25) * 3.3 - f.x) * Math.min(1, dt * 2.4); f.y = 0.8 - Math.cos(f.age * 3.4) * 0.8; if (leave && f.age > 11.5) f.hp = 0;
        if (Math.abs(f.s - this.s) < 1.5 && Math.abs(f.x - this.x) < 1.1 && Math.abs(f.y - this.y) < 0.95) { if (this.boost > 0) this.damage(f, 9); else if (this.hurt()) this.emit('bikeRam', f.x, f.s); } }
      else { const leave = f.age > 10, spot = leave ? -20 : f.age < 1.6 ? -9 + f.age * 13 : 11; f.s += this.v * dt + (this.s + spot - f.s - this.v * dt) * Math.min(1, dt * 2.6); if (f.age > 1.6) f.x += Math.max(-3.4, Math.min(3.4, (this.x - f.x) * 1.4)) * dt; if (leave && f.age > 13) f.hp = 0;
        if (f.t <= 0 && !leave) { f.t = 1.5; this.things.push({ ...thing('c', f.s - 1.6, f.x) }); this.emit('mine', f.x, f.s); }
        if (Math.abs(f.s - this.s) < 1.8 && Math.abs(f.x - this.x) < 1.2 && this.y < 1) { if (this.boost > 0) this.damage(f, 9); else if (this.hurt()) this.emit('bikeRam', f.x, f.s); } }
    }
    this.foes = this.foes.filter(f => f.hp > 0);
  }
  damage(f: Foe, n: number) { if (f.hp <= 0) return; f.hp -= n; f.flash = 0.1; if (f.hp <= 0) { this.score += f.kind === 'scout' ? 400 : 600; this.emit('boom', f.x, f.s, 1.2, 0, { foe: SELF[f.kind], dead: true }); } else this.emit('hit', f.x, f.s, 1.2, 0, { foe: SELF[f.kind] }); }
  private moveShip(dt: number) {
    const q = this.ship; if (!q) return; q.flash -= dt; q.t -= dt; q.x += (Math.sin(this.time * 0.7) * 2.6 - q.x) * Math.min(1, dt * 1.5); const r = q.ray, last = this.s > this.course.length - this.course.row * 5;
    if (r.warn > 0) { r.warn -= dt; if (r.warn <= 0) { r.on = 0.55; this.emit('ray', r.x, this.s + 8); } } else if (r.on > 0) { r.on -= dt; if (Math.abs(this.x - r.x) < 1.05 + 0.3) this.hurt(); }
    if (q.hp <= 0 || last || q.t > 0) return; q.move++;
    if (q.move % 3 === 1) { const skip = Math.floor(Math.abs(Math.sin(q.move * 5.3 + this.time)) * 6.99); for (let i = 0; i < 7; i += 2) if (Math.abs(i - skip) > 1) this.things.push(thing('r', this.s + 34, (i - 3) * 1.15)); this.emit('shipReels', q.x, this.s + 30, 3); q.t = 2.5; }
    else if (q.move % 3 === 2) { r.x = this.x; r.warn = 0.95; this.emit('rayWarn', r.x, this.s + 8); q.t = 2.3; }
    else { for (let i = -1; i <= 1; i++) this.bolts.push({ x: q.x, y: 0.8, s: this.s + 28, vx: (this.x + i * 2.3 - q.x) / 1.15, vs: this.v - 24.5, enemy: true, life: 3 }); this.emit('scoutShoot', q.x, this.s + 28, 3); q.t = 2.1; }
  }
  /** Rolls ahead, spilling things. Every third move it picks your lane, brakes, and comes back for you: that is when to hit it, from beside it. */
  private moveWheel(dt: number) {
    const q = this.wheel; if (!q || q.hp <= 0) return; q.flash -= dt; q.t -= dt; const last = this.s > this.course.length - this.course.row * 5;
    if (q.mode === 'back') { const k = 1 - q.t / 2.1; q.near = Math.sin(Math.max(0, Math.min(1, k)) * Math.PI); q.x += (q.to - q.x) * Math.min(1, dt * 6); if (q.near > 0.9 && Math.abs(this.x - q.x) < 1.75) this.hurt(); if (q.t <= 0) { q.mode = 'roll'; q.near = 0; q.t = 0.7; } return; }
    if (q.mode === 'warn') { q.x += (q.to - q.x) * Math.min(1, dt * 4); if (q.t <= 0) { q.mode = 'back'; q.t = 2.1; this.emit('wheelBack', q.x, this.s + LEAD, 3); } return; }
    q.x += (Math.sin(this.time * 0.8) * 2.4 - q.x) * Math.min(1, dt * 1.6); if (last || q.t > 0) return; q.move++;
    if (q.move % 3 === 0) { q.mode = 'warn'; q.to = Math.max(-2.2, Math.min(2.2, this.x)); q.t = 0.85; this.emit('wheelWarn', q.to, this.s + 8); }
    else if (q.move % 3 === 1) { const skip = Math.floor(Math.abs(Math.sin(q.move * 4.1 + this.time)) * 4.99) + 1; for (let i = 0; i < 7; i++) if (Math.abs(i - skip) > 1 && i % 3 === (skip + 2) % 3) this.things.push({ ...thing('o', this.s + LEAD, (i - 3) * 1.15), v: 12 }); this.emit('wheelSpill', q.x, this.s + LEAD, 3); q.t = 1.3; }
    else { for (let i = -1; i <= 1; i++) this.bolts.push({ x: q.x, y: 0.8, s: this.s + LEAD - 3, vx: (this.x + i * 2.3 - q.x) / 1.15, vs: this.v - 24.5, enemy: true, life: 3 }); this.emit('scoutShoot', q.x, this.s + LEAD - 3, 3); q.t = 1.2; }
  }
  private hitWheel(n: number) {
    const q = this.wheel; if (!q || q.hp <= 0) return; q.hp = Math.max(0, q.hp - n); q.flash = 0.08; const left = Math.ceil(q.hp / WHEEL_HP * CARS), at = this.s + LEAD * (1 - q.near * 0.8);
    if (q.hp <= 0) { q.cars = 0; q.near = 0; this.score += 5000; this.emit('wheelDown', q.x, at, 3.5); return; }
    if (left < q.cars) { q.cars = left; this.things.push(thing('g', at, Math.max(-3.4, Math.min(3.4, q.x + (left % 2 ? 1.6 : -1.6))))); this.emit('wheelCar', q.x, at, 2.5, left); } else this.emit('wheelHit', q.x, at, 2.5);
  }
  /** Flies ahead throwing trimmings at you. One: it takes off the half of the road you are on. Two: it cuts straight across, so jump. Three: it drops back, opens up on both sides of you, and shuts. Be in the air. It can be hurt twice as badly while it is open. Below half its health it hurries, and takes off both halves, one after the other. */
  private moveShears(dt: number) {
    const q = this.shears; if (!q || q.hp <= 0) return; q.flash -= dt; q.t -= dt; const last = this.s > this.course.length - this.course.row * 6, ease = (v: number, k: number) => Math.min(1, dt * k) * v, cross = q.hp < SHEARS_HP / 2, rush = cross ? 0.8 : 1;
    if (q.mode === 'fly') { q.near += ease(-q.near, 3); q.open += ease(0.25 + Math.abs(Math.sin(this.time * 5)) * 0.2 - q.open, 8); q.x += ease(Math.sin(this.time * 0.9) * 2 - q.x, 1.8); if (last || q.t > 0) return; const m = q.move++ % 3; if (m === 2) { q.mode = 'gape'; q.t = 1.9 * rush; q.warned = false; this.emit('gape', q.x, this.s + LEAD, 3); } else { q.mode = 'aim'; q.t = 0.65 * rush; q.side = m === 1 ? 0 : this.x < 0 ? -1 : 1; this.emit(q.side ? 'snipWarn' : 'crossWarn', q.side * 2.1, this.s + LEAD, 2, q.side); } return; }
    if (q.mode === 'aim') { q.open += ease(1 - q.open, 6); q.x += ease(q.side * 2.3 - q.x, 6); if (q.t > 0) return; const first = this.s + LEAD + 4, half = (side: number, at: number) => { for (const i of [0, 1]) this.things.push(thing(side < 0 ? '[' : ']', at + HALF * (i + 0.5) - i * 0.3, side * 2.1)); };
      if (!q.side) this.things.push(thing('=', first + HOLE / 2, 0)); else { half(q.side, first); if (cross) half(-q.side, first + HALF * 2 + this.v * 0.42); } this.emit('snip', q.x, first, 1); q.mode = 'shut'; q.t = (q.side ? cross ? 2.3 : 1.5 : 1.2); return; }
    if (q.mode === 'gape') { q.near += ease(1 - q.near, 3.2); q.open += ease(1 - q.open, 4); q.x += ease(-q.x, 3); if (!q.warned && q.t < 0.5) { q.warned = true; this.emit('snapWarn', 0, this.s + 6, 2); } if (q.t > 0) return; if (this.y < 0.85) this.hurt(); else this.score += 300; this.emit('shearsSnap', 0, this.s + 2, 1); q.mode = 'shut'; q.t = 1.1; return; }
    q.open += ease(-q.open, 26); if (q.t < 0.8) q.near += ease(-q.near, 5); if (q.t <= 0) { q.mode = 'fly'; q.t = 0.55 * rush; if (!last) this.trimmings(q.x); }
  }
  /** Three clippings: one at you, one where you are going, and one where you would rather be. */
  private trimmings(x: number) { const time = (LEAD - 4) / CLIP, lead = this.x + this.vx * time * 0.8; for (const to of [this.x, lead + (lead < 0 ? 2.1 : -2.1), lead + (lead < 0 ? -2.1 : 2.1)]) this.bolts.push({ x, y: 0.8, s: this.s + LEAD - 4, vx: (to - x) / time, vs: this.v - CLIP, enemy: true, life: 2 }); this.emit('scoutShoot', x, this.s + LEAD - 4, 3); }
  private hitShears(n: number) { const q = this.shears; if (!q || q.hp <= 0) return; q.hp = Math.max(0, q.hp - n); q.flash = 0.08; const at = this.s + LEAD * (1 - q.near * 0.72); if (q.hp <= 0) { this.score += 5000; this.emit('shearsDown', q.x, at, 3.5); } else this.emit('shearsHit', q.x, at, 2.5); }
  /** What a shot from here would be nudged on to. */
  private pick(x: number, reach: number): { x: number; s: number } | undefined { const all = [...this.foes.filter(f => f.s > this.s + 2), ...this.things.filter(t => ('Frog'.includes(t.kind) || 'mM'.includes(t.kind) && t.landed) && t.s > this.s + 4 && t.s < this.s + 50), ...(this.ship && this.ship.hp > 0 ? [{ x: this.ship.x, s: this.s + 30 }] : []), ...(this.wheel && this.wheel.hp > 0 ? [{ x: this.wheel.x, s: this.s + LEAD }] : []), ...(this.shears && this.shears.hp > 0 ? [{ x: this.shears.x, s: this.s + LEAD }] : [])]; return all.filter(q => Math.abs(q.x - x) < reach).sort((a, b) => a.s - b.s)[0]; }
  private shoot(x: number) { const t = this.pick(x, 1.7 * this.helping), time = t ? Math.max(0.1, (t.s - this.s) / 42) : 1; for (const k of [-0.28, 0.28]) this.bolts.push({ x: x + k, y: this.y + 0.75, s: this.s + 2, vx: t ? (t.x - x - k * 0.6) / time : 0, vs: this.v + 42, enemy: false, life: 1.2 }); this.emit('shoot', x, this.s, this.y, 1); }
  private hitShip(n: number) { const q = this.ship; if (!q || q.hp <= 0) return; q.hp -= n; q.flash = 0.08; if (q.hp <= 0) { q.hp = 0; q.ray.warn = q.ray.on = 0; this.score += 5000; this.emit('shipFlee', q.x, this.s + 30, 3.5); } else this.emit('shipHit', q.x, this.s + 29, 3); }
  private moveBolts(dt: number) {
    for (const b of this.bolts) { b.life -= dt; b.x += b.vx * dt; b.s += b.vs * dt; if (b.life <= 0) continue;
      if (b.enemy) { if (Math.abs(b.s - this.s) < 0.9 && Math.abs(b.x - this.x) < 0.75 && this.y < 1.1) { b.life = 0; this.hurt(); } continue; }
      const f = this.foes.find(q => q.hp > 0 && Math.abs(q.s - b.s) < 1.3 && Math.abs(q.x - b.x) < 1); if (f) { b.life = 0; this.damage(f, 1); continue; }
      const t = this.things.find(q => !q.gone && ('Frog'.includes(q.kind) || 'mM'.includes(q.kind) && q.landed || q.kind === 'c' && b.y < 1) && Math.abs(q.s - b.s) < 1.1 && Math.abs(q.x - b.x) < 0.7); if (t) { b.life = 0; if (t.kind === 'c') { this.emit('hit', t.x, t.s, 0.5); continue; } if (--t.hp <= 0) { t.gone = true; this.score += 100; this.emit(t.kind === 'o' ? 'pop2' : 'smash', t.x, t.s, 1.2); } else this.emit('hit', t.x, t.s, 1); continue; }
      if (this.ship && this.ship.hp > 0 && b.s > this.s + 29 && Math.abs(b.x - this.ship.x) < 2.6) { b.life = 0; this.hitShip(1); continue; }
      const w = this.wheel; if (w && w.hp > 0 && b.s > this.s + LEAD * (1 - w.near * 0.8) - 1.5 && Math.abs(b.x - w.x) < (w.near > 0.35 ? 2.9 : 2)) { b.life = 0; this.hitWheel(w.near > 0.35 ? 2 : 1); continue; }
      const z = this.shears; if (z && z.hp > 0 && b.s > this.s + LEAD * (1 - z.near * 0.72) - 1.5 && Math.abs(b.x - z.x) < 2.4) { b.life = 0; this.hitShears(z.near > 0.35 ? 2 : 1); } }
    this.bolts = this.bolts.filter(b => b.life > 0 && b.s > this.s - 5 && b.s < this.s + 70);
  }
  private blast() { this.emit('bomb'); for (const f of this.foes) if (f.s > this.s - 6) this.damage(f, 9); for (const t of this.things) if (t.s < this.s + 50 && t.s > this.s && ('cFrog'.includes(t.kind) || 'mM'.includes(t.kind) && t.landed)) { t.gone = true; this.score += 50; } this.bolts = this.bolts.filter(b => !b.enemy); this.hitShip(14); this.hitWheel(14); this.hitShears(14); }
}
