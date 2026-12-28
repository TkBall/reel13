// How hard is each scene? The same ordinary player goes everywhere: explores, shoots whatever is near, and dodges about six shots in ten.
// It does not solve anything, so read the numbers against each other, not as takes. Run: npx tsx gauge.ts [reel]
import type { HeroName } from './src/heroes'; import type { Level } from './src/level';
import { Game, noIntent, type Boss } from './src/sim';
import { levels as r1 } from './src/reels/factory'; import { levels as r2 } from './src/reels/maple'; import { levels as r3 } from './src/reels/nevada'; import { levels as r4 } from './src/reels/lagoon'; import { levels as r5 } from './src/reels/castle'; import { levels as r6 } from './src/reels/diner'; import { levels as r7 } from './src/reels/valley'; import { levels as r8 } from './src/reels/carnival'; import { levels as r9 } from './src/reels/store'; import { levels as r10 } from './src/reels/moon'; import { levels as r11 } from './src/reels/station'; import { levels as r12 } from './src/reels/starlet'; import { levels as r13 } from './src/reels/palace'; 
const REELS = [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13];
const who = (process.env.HERO ?? 'jet') as HeroName, only = +(process.argv[2] ?? 0), SECONDS = 90, RUNS = +(process.env.RUNS ?? 8);
type Spot = [number, number];
function play(level: Level, seed: number, alone?: number) {
  let r = seed * 9301 + 49297; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280, g = new Game(level, [who]), { cols, rows } = g.level, by: Record<string, number> = {}, start = g.foes.length; if (alone !== undefined) duel(g, alone); let hits = 0, falls = 0, first = 0, clear = 0, path: Spot[] = [], stuck = 0, dodge = false, seenShot: unknown = null, spin = 1, ox = 0, oz = 0, was: unknown = null, noticed = 0, wide = 0; const been = new Set<number>();
  for (let t = 0; t < SECONDS * 60 && !g.won; t++) {
    const h = g.heroes[0], it = noIntent(); h.hearts = 5; been.add(Math.floor(h.z) * cols + Math.floor(h.x)); const boss = g.boss as (Boss & { x?: number; z?: number }) | null;
    if (boss) { const bx = boss.x ?? cols / 2, bz = boss.z ?? 4, a = Math.atan2(h.z - bz, h.x - bx), l = Math.hypot(h.x - bx, h.z - bz); if (t % 80 === 0 && rnd() < .5) spin = -spin; it.mx = -Math.sin(a) * spin + Math.cos(a) * (4.2 - l) * .5; it.mz = Math.cos(a) * spin + Math.sin(a) * (4.2 - l) * .5; const e = 1.2; if (h.x < e || h.x > cols - e || h.z < e || h.z > rows - e) { it.mx = cols / 2 - h.x; it.mz = rows / 2 - h.z; spin = -spin; } }
    else {
      if (!path.length || stuck > 50) { stuck = 0; path = wander(g, h.x, h.z, h.y, rnd); }
      const n = path[0]; if (n) { it.mx = n[0] - h.x; it.mz = n[1] - h.z; if (Math.hypot(it.mx, it.mz) < .3) path.shift(); if (g.surface(n[0], n[1], h.y + 1.3) > h.y + .3) it.jump = t % 40 < 25; }
      if (t % 10 === 0) { stuck = Math.hypot(h.x - ox, h.z - oz) < .15 ? stuck + 10 : 0; ox = h.x; oz = h.z; }
    }
    const l = Math.hypot(it.mx, it.mz); if (l > 1) { it.mx /= l; it.mz /= l; }
    const foe = g.foes.filter(f => !f.asleep && Math.hypot(f.x - h.x, f.z - h.z) < 6.5).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0], mark = foe ?? boss?.marks()[0]; if (mark !== was) { was = mark; noticed = t + 20; if (rnd() < .3) wide = (rnd() - .5) * 1.1; else wide = 0; } if (t % 45 === 0) wide = rnd() < .35 ? (rnd() - .5) * 1.1 : 0; if (mark && t > noticed) { it.fire = true; const a = Math.atan2(mark.z - h.z, mark.x - h.x) + wide; it.aim = { x: Math.cos(a), z: Math.sin(a) }; }
    const shot = g.shots.find(s => s.enemy && Math.hypot(s.x - h.x, s.z - h.z) < 1.9 && (h.x - s.x) * s.vx + (h.z - s.z) * s.vz > 0); if (shot && shot !== seenShot) { seenShot = shot; dodge = rnd() < .6; } if (!shot) dodge = false; if (dodge) it.jump = true;
    const near = g.foes.filter(f => Math.hypot(f.x - h.x, f.z - h.z) < 1.7 && Math.abs(f.y - h.y) < 2).map(f => f.kind)[0], bolt = g.shots.some(s => s.enemy && Math.hypot(s.x - h.x, s.z - h.z) < 1); g.step(1 / 60, [it]);
    for (const e of g.events) { if (e.name === 'hurt') { hits++; first ||= t / 60; const k = near ?? (bolt ? 'shot' : 'other'); by[k] = (by[k] ?? 0) + 1; } if (e.name === 'fall') falls++; } g.events.length = 0; if (start && !g.foes.length && !clear) { clear = t / 60; if (alone !== undefined) break; }
  }
  return { hits, falls, first: first || SECONDS, start, left: g.foes.length, clear, by, been: been.size };
}
/** Leaves one monster in the room, awake, with the player five steps away. */
function duel(g: Game, n: number) { const f = g.foes[n], h = g.heroes[0]; g.foes = [f]; f.asleep = false; for (let d = 5; d > 1; d -= .5) for (let a = 0; a < 6.3; a += .3) { const x = f.x + Math.cos(a) * d, z = f.z + Math.sin(a) * d, y = g.surface(x, z, f.y + .5); if (Number.isFinite(y) && Math.abs(y - Math.min(f.y, 9)) < (f.path || f.y > 2 ? 4 : .4) && !g.blocked(x, z, y)) { Object.assign(h, { x, z, y, sx: x, sz: z, sy: y }); return; } } }
/** A way to somewhere else in the room, over floor that is there now. */
function wander(g: Game, x: number, z: number, y: number, rnd: () => number): Spot[] {
  const { cols, rows } = g.level, key = (c: number, r: number) => r * cols + c, s = [Math.floor(x), Math.floor(z)], from = new Map([[key(s[0], s[1]), -1]]), high = new Map([[key(s[0], s[1]), y]]), todo = [s];
  while (todo.length) { const [c, r] = todo.shift()!, up = high.get(key(c, r))!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const C = c + a, R = r + b; if (C < 0 || R < 0 || C >= cols || R >= rows || from.has(key(C, R))) continue; const f = g.surface(C + .5, R + .5, up + 1.2); if (!Number.isFinite(f) || f > up + 1.1 || f < up - 2.5 || g.blocked(C + .5, R + .5, Math.max(f, up))) continue; from.set(key(C, R), key(c, r)); high.set(key(C, R), f); todo.push([C, R]); } }
  const all = [...from.keys()], foe = g.foes.length && rnd() < .5 ? g.foes[Math.floor(rnd() * g.foes.length)] : null; let k = foe && from.has(key(Math.floor(foe.x), Math.floor(foe.z))) ? key(Math.floor(foe.x), Math.floor(foe.z)) : all[Math.floor(rnd() * all.length)]; const out: Spot[] = []; while (from.get(k)! >= 0) { out.unshift([k % cols + .5, Math.floor(k / cols) + .5]); k = from.get(k)!; } return out;
}
const mean = (a: number[]) => a.reduce((p, q) => p + q, 0) / a.length;
if (process.env.DUEL) for (const [n, levels] of REELS.entries()) { const L: Level[] = levels(), kinds = new Map<string, [Level, number]>(); for (const l of L) l.foes.forEach((f, i) => { if (!kinds.has(f.kind)) kinds.set(f.kind, [l, i]); }); for (const l of L) if (l.def.drones.length && !kinds.has('drone')) kinds.set('drone', [l, l.foes.length]);
  for (const [k, [l, i]] of kinds) { const runs = Array.from({ length: 24 }, (_, q) => play(l, q + 1, i)), mine = (q: typeof runs[0]) => Object.entries(q.by).reduce((a, [w, v]) => a + (w === 'other' ? 0 : v), 0); console.log(`reel ${n + 1} ${k.padEnd(9)} x${String(L.reduce((a, q) => a + q.foes.filter(f => f.kind === k).length + (k === 'drone' ? q.def.drones.length : 0), 0)).padStart(2)}  hits before it dies ${mean(runs.map(mine)).toFixed(2)}  dies after ${mean(runs.map(q => q.clear || SECONDS)).toFixed(0)}s  survives ${runs.filter(q => !q.clear).length}/24`); } }
else for (const [n, levels] of REELS.entries()) {
  if (only && only !== n + 1) continue; const L: Level[] = levels();
  for (const [i, l] of L.entries()) { const runs = Array.from({ length: RUNS }, (_, q) => play(l, q + 1)), by: Record<string, number> = {}; for (const q of runs) for (const k in q.by) by[k] = (by[k] ?? 0) + q.by[k] / RUNS; const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ');
    console.log(`reel ${String(n + 1).padStart(2)} ${i === L.length - 1 ? 'BOSS' : `room${i + 1}`}  monsters ${mean(runs.map(q => Object.entries(q.by).reduce((a, [w, v]) => a + (w === 'other' ? 0 : v), 0))).toFixed(1).padStart(5)}  scenery ${mean(runs.map(q => q.by.other ?? 0)).toFixed(1).padStart(5)}  falls ${mean(runs.map(q => q.falls)).toFixed(1).padStart(4)}  first ${mean(runs.map(q => q.first)).toFixed(0).padStart(3)}s  foes ${String(runs[0].start).padStart(2)}  left ${mean(runs.map(q => q.left)).toFixed(1).padStart(4)}  walked ${mean(runs.map(q => q.been)).toFixed(0).padStart(3)}  gems ${l.gems.length} food ${l.snacks.length} bombs ${l.bombs.length}  | ${top}`); }
}
