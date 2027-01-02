// Scenery that does not survive the picture. A prop breaks only if its scene says so. Everything else is nailed down.
import type { Game, Pickup, Point } from './sim';
/** What a prize lasts for, in seconds, and how much quicker fizzy pop makes you. */
export const PERK_TIME = 8, POP = 1.35, /** How far apart the two shots of a double feature go, in radians. */ SPREAD = 0.13;
export type Perk = 'pop' | 'padding' | 'double';
export const PERKS: Perk[] = ['pop', 'padding', 'double'];
export const isPerk = (k: Pickup['kind']): k is Perk => (PERKS as string[]).includes(k);
/** smash: goes to bits. bang: burns for a moment, and then does not. spray: stuns monsters with cold water until the pressure drops. */
type Ending = 'smash' | 'bang' | 'spray';
const HOW: Record<string, { as: Ending; hp: number; wide: number; tall: number }> = {
  flamingo: { as: 'smash', hp: 1, wide: 0.42, tall: 1.2 }, postbox: { as: 'smash', hp: 2, wide: 0.4, tall: 1.3 }, chimney: { as: 'smash', hp: 3, wide: 0.5, tall: 1.5 }, board: { as: 'smash', hp: 1, wide: 0.7, tall: 0.8 },
  lilo: { as: 'smash', hp: 1, wide: 0.7, tall: 0.9 }, duck: { as: 'smash', hp: 1, wide: 0.5, tall: 0.9 }, barbecue: { as: 'bang', hp: 2, wide: 0.5, tall: 1.1 }, hydrant: { as: 'spray', hp: 2, wide: 0.42, tall: 0.9 },
};
export const FUSE = 0.7, BANG = 2.3, SPRAY = 6, WASH = 2.3;
export interface Thing extends Point { kind: string; as: Ending; hp: number; wide: number; tall: number; /** Which of the scene's props this is. */ prop: number; prize: Pickup['kind'] | null; gone: boolean; /** Seconds until it goes off, once it is going to. */ fuse: number; /** Seconds of water left. */ water: number; /** Has just been hit. */ shake: number }

export class Scenery {
  readonly things: Thing[];
  constructor(g: Game) {
    this.things = g.level.def.props.flatMap((p, prop) => { if (!p.breaks) return []; const how = HOW[p.kind]; if (!how) throw new Error(`Scene "${g.level.def.name}": nobody has decided how a ${p.kind} breaks`); return [{ ...how, kind: p.kind, prop, x: p.x, y: p.y, z: p.z, prize: p.breaks === true ? null : p.breaks, gone: false, fuse: 0, water: 0, shake: 0 }]; });
  }
  step(g: Game, dt: number) {
    for (const t of this.things) {
      t.shake -= dt;
      if (t.fuse > 0 && (t.fuse -= dt) <= 0) { t.gone = true; g.emit('blast', { x: t.x, y: t.y + 0.4, z: t.z }); g.blast(t, BANG, 6, true); }
      if (t.water > 0) { t.water -= dt; for (const f of g.foes) if (Math.hypot(f.x - t.x, f.z - t.z) < WASH && Math.abs(f.y - t.y) < 2 && !f.asleep) f.dazed = Math.max(f.dazed, 0.5); }
    }
  }
  /** Something of ours is here. True if there was anything to hit. */
  hit(g: Game, p: Point, size: number, n: number): boolean {
    const t = this.things.find(q => !q.gone && Math.hypot(q.x - p.x, q.z - p.z) < q.wide + size && p.y > q.y - 0.2 && p.y < q.y + q.tall); if (!t) return false; this.damage(g, t, n); return true;
  }
  blast(g: Game, p: Point, radius: number) { for (const t of this.things) if (!t.gone && Math.hypot(t.x - p.x, t.z - p.z) < radius && Math.abs(t.y - p.y) < 3) this.damage(g, t, 9); }
  private damage(g: Game, t: Thing, n: number) {
    t.shake = 0.2; if (t.fuse > 0) return; t.hp -= n; const at = { x: t.x, y: t.y + t.tall / 2, z: t.z }; if (t.hp > 0) { g.emit('wall', at); return; }
    g.score += 50; if (t.as === 'bang') { t.fuse = FUSE; g.emit('sizzle', at); return; }
    t.gone = true; g.emit(t.as === 'spray' ? 'gush' : 'bust', at, t.prop); if (t.as === 'spray') t.water = SPRAY;
    if (t.prize) g.pickups.push({ x: t.x, y: t.y, z: t.z, kind: t.prize, taken: false });
  }
}
