// What makes each hero different: one gun, one bomb and one movement trick. Everything else they share.
import type { Game, Hero, Point, Shot } from './sim';
import { tuning } from './tuning';
export type HeroName = 'jet' | 'rosa' | 'arjun' | 'chip' | 'eight';
export const HERO_NAMES: HeroName[] = ['jet', 'rosa', 'arjun', 'chip', 'eight'];
interface Aim { dx: number; dy: number; dz: number; y: number }
interface Skills {
  /** shots per second */ rate: number; /** how many degrees the aim helps */ help: number;
  gun(g: Game, h: Hero, a: Aim): void; bomb(g: Game, h: Hero): void; /** The movement trick, when it is a dash. Jet's rocket pack is held down instead. */ trick: ((g: Game, h: Hero, x: number, z: number) => void) | null;
}
const shot = (h: Hero, a: Aim, o: { turn?: number; side?: number; speed: number; life: number; power: number; size?: number; kind: Shot['kind'] }): Shot => {
  const c = Math.cos(o.turn ?? 0), s = Math.sin(o.turn ?? 0), ax = a.dx * c - a.dz * s, az = a.dx * s + a.dz * c, side = o.side ?? 0;
  return { x: h.x + ax * 0.3 - az * side, y: a.y, z: h.z + az * 0.3 + ax * side, vx: ax * o.speed, vy: a.dy * o.speed, vz: az * o.speed, life: o.life, enemy: false, power: o.power, size: o.size ?? 0, kind: o.kind };
};
const near = (g: Game, p: Point, r: number) => g.foes.filter(f => f.hp > 0 && Math.hypot(f.x - p.x, f.z - p.z) < r && Math.abs(f.y - p.y) < 3);
/** Monsters mind a bomb a good deal more than a boss does, so a hero only needs one. */
export const wallop = (g: Game, p: Point, r: number, n: number) => { for (const f of near(g, p, r)) g.damage(f, n); };
export const DOUBLE_TIME = 6, DAZE = 3.5, WIDE = 4.5, /** How far a union notice carries, and how long a tea break lasts. */ EARSHOT = 9, BREAK = 4.5;

export const HEROES: Record<HeroName, Skills> = {
  // Twin blasters, Afterburner, rocket pack
  jet: {
    rate: tuning.fireRate, help: tuning.aimHelp, trick: null,
    gun(g, h, a) {
      const fire = (turn: number, side: number) => g.shots.push(shot(h, a, { turn, side, speed: 14, life: 0.75, power: 1, kind: 'bolt' }));
      if (h.gun === 1) fire(0, 0); else if (h.gun === 2) { fire(0, 0.16); fire(0, -0.16); } else { fire(0, 0); fire(0.17, 0); fire(-0.17, 0); }
      g.emit('shoot', h, h.gun);
    },
    bomb(g, h) { h.safe = Math.max(h.safe, 0.6); g.emit('bomb', h); wallop(g, h, 3.2, 6); g.blast(h, 3.2, 4, false); },
  },
  // Thunder gauntlets: a fist-shaped shockwave that hits hard, shoves, and swats shots out of the air, but only reaches three tiles
  rosa: {
    rate: 4.2, help: 20,
    gun(g, h, a) { h.jab = 1 - h.jab; g.shots.push(shot(h, a, { speed: 13, life: 0.25, power: 1 + h.gun, size: 0.2 + h.gun * 0.16, kind: 'fist' })); g.emit('punch', h, h.gun); },
    bomb(g, h) { h.safe = Math.max(h.safe, 0.8); g.emit('meteor', h); for (const f of near(g, h, WIDE)) { f.dazed = DAZE; g.damage(f, 7); } g.blast(h, 2.4, 1, false); },
    trick(g, h, x, z) { h.dash = 0.36; h.dashX = x * 12.5; h.dashZ = z * 12.5; h.rest = 1.1; h.safe = Math.max(h.safe, 0.42); g.emit('charge', h); },
  },
  // Arc projector: lightning that leaps from monster to monster and ignores armour
  arjun: {
    rate: 5, help: 24,
    gun(g, h, a) { g.arc(h, a, h.gun); },
    bomb(g, h) { h.safe = Math.max(h.safe, 0.6); g.emit('gravity', h); for (const f of near(g, h, WIDE)) { f.dazed = DAZE; f.drop = f.y; } g.blast(h, WIDE, 0, false); },
    trick(g, h, x, z) { const from = { x: h.x, y: h.y, z: h.z }; g.blink(h, x, z, 3.7); h.rest = 0.9; h.safe = Math.max(h.safe, 0.4); h.vy = Math.max(h.vy, 0); g.emit('blink', from, 0, { hero: h.who }); },
  },
  // Prop pistol: slow, and somehow the strongest gun in the picture
  chip: {
    rate: 2.2, help: 15,
    gun(g, h, a) { g.shots.push(shot(h, a, { speed: 17, life: 0.7, power: 2 + h.gun, size: 0.08 * h.gun, kind: 'slug' })); g.emit('pistol', h, h.gun); },
    bomb(g, h) { h.safe = Math.max(h.safe, 0.6); g.lure = { x: h.x, y: h.y, z: h.z, life: DOUBLE_TIME, flash: 0 }; g.emit('stuntDouble', h); g.blast(h, 1.8, 0, false); },
    trick(g, h, x, z) { h.dash = 0.44; h.dashX = x * 9.5; h.dashZ = z * 9.5; h.rest = 0.95; h.safe = Math.max(h.safe, 0.5); g.emit('roll', h); },
  },
  // Stagehand 88. Rivets that come back off walls harder than they went in, a legally binding tea break, and a packing case to hide in
  eight: {
    rate: 5.6, help: 14,
    gun(g, h, a) { const one = (side: number) => g.shots.push({ ...shot(h, a, { side, speed: 13, life: 0.75, power: h.gun === 3 ? 1.5 : 1, kind: 'rivet' }), skips: 2 }); if (h.gun === 1) one(0); else { one(0.15); one(-0.15); } g.emit('rivet', h, h.gun); },
    bomb(g, h) { h.safe = Math.max(h.safe, 0.6); g.emit('teaBreak', h); for (const f of near(g, h, EARSHOT)) f.dazed = BREAK; wallop(g, h, 2.6, 6); g.blast(h, 2.6, 2, false); },
    trick(g, h, x, z) { h.dash = 0.46; h.dashX = x * 9.5; h.dashZ = z * 9.5; h.rest = 1; h.safe = Math.max(h.safe, 0.54); g.emit('crate', h); },
  },
};
