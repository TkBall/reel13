// One of ours: what happens when you shoot the people you came to save.
import { levels as nevada } from './src/reels/nevada'; import { levels as factory } from './src/reels/factory'; import { levels as maple } from './src/reels/maple'; import { levels as starlet } from './src/reels/starlet'; import { levels as moon } from './src/reels/moon';
import { HERO_NAMES, type HeroName } from './src/heroes'; import { FAINT, FRIENDLY_FIRE, Game, noIntent, type Intent } from './src/sim';
const DT = 1 / 60; let bad = 0; const ok = (c: boolean, m: string) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; };
const open = (l: ReturnType<typeof maple>[number], who: HeroName) => { const g = new Game(l, [who]); g.foes = []; return g; }, step = (g: Game, it: Partial<Intent> = {}) => { g.events.length = 0; g.step(DT, [{ ...noIntent(), ...it }]); };
const by = (g: Game, c: Game['crew'][number], dx: number, dz = 0) => Object.assign(g.heroes[0], { x: c.x + dx, y: c.y, z: c.z + dz, vx: 0, vz: 0, vy: 0, grounded: true, safe: 9 });
/** Somebody with clear floor on one side of them, and which side. */
const exposed = (g: Game, far: number) => { for (const c of g.crew) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let clear = true; for (let d = .3; d <= far; d += .3) if (g.surface(c.x + x * d, c.z + z * d, c.y) !== c.y) clear = false; if (clear) return { c, x, z }; } return null; };
for (const who of HERO_NAMES) {
  const g = open(maple()[0], who), at = exposed(g, 2); if (!at) throw new Error('Nobody on Maple Street has any room'); const { c, x, z } = at; by(g, c, x * 1.1, z * 1.1); g.score = 1000;
  for (let i = 0; i < 90 && c.faint <= 0; i++) step(g, { fire: true, aim: { x: -x, z: -z } }); ok(c.faint > 0 && g.score === 1000 - FRIENDLY_FIRE, `${who}: shooting the crew knocks them out`);
  by(g, c, x * .8, z * .8); step(g); step(g, { use: true }); ok(!c.free && !g.nearCrew(g.heroes[0]) && g.nearFainted(g.heroes[0]) === c, `${who}: and nobody can free them yet`);
  let t = 0; while (c.faint > 0 && t < 20) { by(g, c, x * .8, z * .8); step(g, { use: t % .2 < .1 }); t += DT; if (c.free) break; } ok(!c.free && Math.abs(t - FAINT) < .6, `${who}: for ${FAINT} seconds (${t.toFixed(1)})`);
  by(g, c, x * .8, z * .8); step(g); step(g, { use: true }); ok(c.free, `${who}: and then they can be freed as usual`);
}
{ const g = open(maple()[0], 'jet'), { c, x, z } = exposed(g, 2)!; by(g, c, x * 1.5, z * 1.5); step(g, { bomb: true }); ok(c.faint > 0, 'a bomb counts as shooting them'); }
{ const g = open(maple()[0], 'jet'), { c } = exposed(g, 2)!; g.shots.push({ x: c.x + .5, y: c.y + .6, z: c.z, vx: -5, vy: 0, vz: 0, life: 1, enemy: true, power: 1, size: 0, kind: 'spit' }); for (let i = 0; i < 20; i++) step(g); ok(c.faint <= 0, 'a monster’s shot does not, because that was not you'); g.blast(c, 2, 3, true); ok(c.faint <= 0, 'and nor does somebody else’s explosion'); }
{ const g = open(maple()[0], 'jet'), { c } = exposed(g, 2)!; c.free = true; g.oops({ x: c.x, y: c.y + .5, z: c.z }); ok(c.faint <= 0, 'once free, they have learned to duck'); }
for (const l of nevada()) { const g = open(l, 'jet'); for (const p of l.def.plugs) for (const c of g.crew) ok(Math.hypot(c.x - p.c - p.w / 2, c.z - p.r - p.d / 2) > 2.2, `${l.def.name}: nobody is tied up next to the dynamite`); }
for (const [n, l] of [...factory(), ...maple(), ...moon(), ...starlet()].entries()) { const g = open(l, 'jet'); for (const c of g.crew) if (!g.buried(c)) { c.faint = 0; if (!g.oops({ x: c.x, y: c.y + .55, z: c.z })) ok(false, `${l.def.name} ${n}: a shot at chest height misses somebody`); } }
console.log(bad ? `${bad} failures` : 'all crew checks passed'); process.exit(bad ? 1 : 0);
