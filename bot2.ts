// Plays every scene of Reel 2 with scripted moves, to prove it can be finished and the rules hold.
import type { HeroName } from './src/heroes';
import { Game, noIntent, type Intent } from './src/sim'; import { levels } from './src/reels/maple'; import { Mothership, DECK } from './src/bosses/mothership';
const WHO = (process.env.HERO ?? 'jet') as HeroName; const DT = 1 / 60, L = levels(); let bad = 0; const ok = (c: boolean, m: string) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; };
let g: Game; const h = () => g.heroes[0], pos = () => `(${h().x.toFixed(1)},${h().y.toFixed(1)},${h().z.toFixed(1)})`, seen = new Set<string>();
const step = (o: Partial<Intent> = {}) => { g.step(DT, [{ ...noIntent(), ...o }]); for (const e of g.events) seen.add(e.name); g.events.length = 0; };
const wait = (n: number, o: Partial<Intent> = {}) => { for (let i = 0; i < n && !g.won; i++) step(o); };
const to = (x: number, z: number) => { const dx = x - h().x, dz = z - h().z, l = Math.hypot(dx, dz) || 1, k = l > .1 ? 1 : 0; return { mx: dx / l * k, mz: dz / l * k, l, dx, dz }; };
const go = (c: number, r: number, hover = false, max = 500) => { const x = c + .5, z = r + .5; let t = 0; step();
  while (!(Math.hypot(h().x - x, h().z - z) < .2 && h().grounded) && t++ < max && !g.won) { const m = to(x, z), y = h().y, ahead = g.surface(h().x + m.dx / m.l * .55, h().z + m.dz / m.l * .55, y), j = m.mx !== 0 || m.mz !== 0 ? ahead < y - .6 || ahead > y + .3 && ahead < y + 1.4 : false;
    step({ mx: m.mx, mz: m.mz, jump: j || !h().grounded, trick: hover && !h().grounded && h().vy <= 0 }); } return t < max; };
const path = (name: string, pts: ([number, number, boolean?] | 'use')[]) => { for (const p of pts) { if (p === 'use') { wait(2); wait(2, { use: true }); wait(1); } else if (!go(...p)) { ok(false, `${name}: stuck at ${pos()} heading ${p}`); return false; } } return true; };
/** Wait beside a saucer's stop, get in, ride to the other end, step off at a cell. */
const ride = (i: number, c: number, r: number, end: 0 | 1 = 1) => { const s = g.saucers[i], a = end ? [s.def.ax, s.def.az] : [s.def.bx, s.def.bz], b = end ? [s.def.bx, s.def.bz] : [s.def.ax, s.def.az]; let t = 0;
  while (!(Math.hypot(s.x - a[0] - .5, s.z - a[1] - .5) < .01 && s.wait > 2.2) && t++ < 1500) step(); t = 0;
  while (!(Math.hypot(s.x - b[0] - .5, s.z - b[1] - .5) < .01 && s.wait > 0 && h().y > s.def.top) && t++ < 900) { const m = to(s.x, s.z); step({ mx: m.mx, mz: m.mz }); }
  return go(c, r); };
const leave = () => { const d = g.level.door!; go(d.c, d.r + 1); wait(40); for (let i = 0; i < 200 && !g.won; i++) step({ mz: -1, mx: Math.sign(d.c + 1 - h().x) * Math.min(1, Math.abs(d.c + 1 - h().x)) }); };
const calm = (i: number) => { g = new Game(L[i], [WHO]); g.foes = []; }, crew = () => `${g.crew.filter(c => c.free).length}/${g.crew.length}`;

calm(0); path('s1', [[15, 12], [12, 11], [12, 9], [13, 8], [13, 5], [18, 5], [18, 1], [17, 1], 'use', [18, 1], [18, 5], [12, 5], [11, 5], [10, 6], [10, 4], [10, 1], [11, 3], 'use']); ok(g.saucers[0].on, 's1 aerial, after climbing the car ' + pos());
path('s1', [[11, 5], [11, 8], [6, 9], [2, 11], [2, 14], [1, 15], 'use', [2, 13], [6, 9], [6, 7]]); ok(ride(0, 4, 2), 's1 saucer to the roof ' + pos()); path('s1', [[1, 4], 'use']); leave(); ok(g.won && g.crew.every(c => c.free), `s1 door, crew ${crew()} ${pos()}`);
{ calm(0); path('', [[14, 8], [13, 5], [11, 5]]); let top = 0; for (let i = 0; i < 400; i++) { step({ mz: -1, jump: i % 50 > 4, trick: h().vy <= 0 }); if (h().y >= 2) top = 1; } ok(!top, 's1 garage cannot be reached without the car'); }
calm(1); path('s2', [[9, 15], [2, 14], [2, 10], [3, 10], [7, 10, true], 'use', [7, 9], 'use']); if (!g.saucers[0].on) wait(2, { use: true }); path('s2', [[7, 10]]); wait(2, { use: true }); wait(2); ok(g.saucers[0].on, 's2 aerial on the island ' + pos() + crew());
path('s2', [[7, 10], [2, 10, true], [2, 8], [2, 6], [2, 4], 'use', [8, 4], [12, 5], [15, 7], [16, 9], [17, 6], [18, 6], 'use', [15, 6], [16, 8]]); ok(ride(0, 15, 2), 's2 saucer ' + pos()); path('s2', [[19, 1], 'use', [13, 2], [11, 2], [3, 2]]); leave(); ok(g.won && g.crew.every(c => c.free), `s2 door, crew ${crew()} ${pos()}`);
{ calm(1); path('', [[9, 14], [2, 14], [2, 10], [3, 10]]); seen.clear(); wait(34, { mx: 1 }); wait(60); ok(seen.has('splash') && h().hearts === 4 && h().x < 4.2, 's2 pool splashes and costs a heart'); }
calm(2); process.env.T && console.log("");path('s3', [[4, 13], [3, 12], [1, 12], [1, 10], [1, 8], 'use', [1, 10], [2, 12], [3, 12], [5, 13], [6, 15], [10, 15], [16, 15]]); ok(ride(0, 18, 3), 's3 saucer 1 ' + pos()); path('s3', [[20, 2], 'use']); ok(g.saucers[1].on, 's3 aerial 1');
path('s3', [[21, 5], [21, 8], 'use', [20, 10], [20, 12]]); ok(h().y === 0, 's3 can come down from the far garage ' + pos()); path('s3', [[19, 14], [16, 15]]); ride(0, 18, 3); path('s3', [[17, 6]]); ok(ride(1, 12, 10), 's3 saucer 2 crosses nothing ' + pos()); path('s3', [[12, 9], 'use', [10, 9], 'use', [11, 12]]); ok(g.saucers[2].on, 's3 aerial 2 ' + pos()); ok(ride(2, 7, 3), 's3 saucer 3 ' + pos()); leave(); ok(g.won && g.crew.every(c => c.free), `s3 door, crew ${crew()} ${pos()}`);
ok(L.reduce((n, l) => n + l.crew.length, 0) === 10, 'ten crew in the reel');
// Monsters
{ g = new Game(L[0], [WHO]); const f = g.foes.find(q => q.asleep)!; g.foes = [f]; wait(120); ok(f.asleep, 'gnome stays still'); Object.assign(h(), { x: f.x + 2, z: f.z, y: 0 }); seen.clear(); wait(150); ok(seen.has('gnome') && seen.has('giggle') && seen.has('leap') && h().hearts < 5, 'gnome wakes, giggles, leaps and bites'); }
{ g = new Game(L[1], [WHO]); const m = g.foes.filter(f => f.kind === 'mower')[1]; g.foes = [m]; Object.assign(h(), { x: m.x - 5, z: m.z, y: 0 }); seen.clear(); for (let i = 0; i < 400 && !m.air; i++) { h().hearts = 5; h().safe = 1; step(); } ok(m.charging || m.air, 'mower revs and charges'); const face = () => { Object.assign(h(), { x: m.x + m.fx * 2.5, z: m.z + m.fz * 2.5 }); };
  m.air = false; m.charging = false; m.timer = 9; m.fx = 1; m.fz = 0; Object.assign(m, { x: 6, z: 14.5 }); face(); const hp = m.hp; seen.clear(); wait(3, { fire: true, aim: { x: -1, z: 0 } }); wait(8); ok(WHO === 'arjun' ? m.hp < hp : m.hp === hp && seen.has('clang'), 'shots bounce off the blades, lightning does not'); m.air = true; m.timer = 5; wait(40, { fire: true, aim: { x: -1, z: 0 } }); ok(m.hp < hp, 'a stalled mower can be hurt'); }
{ g = new Game(L[1], [WHO]); g.foes = g.foes.filter(f => f.kind === 'scout' && f.y === 0); const s = g.foes[0]; Object.assign(h(), { x: 9.5, z: 14.5 }); seen.clear(); wait(600); ok(seen.has('scoutWarn') && seen.has('scoutShoot') && (h().hearts < 5 || g.take > 1), 'scout saucer fires and hits someone idle'); void s; }
// The Mothership
{ g = new Game(L[3], [WHO]); let t = 0, trips = 0, was = ''; const phases = new Set<number>(), h0: number[] = [];
  while (!g.won && t++ < 60 * 300) { const b = g.boss as Mothership; h().hearts = 5; h().safe = 1; phases.add(b.phase); if (b.mode !== was) { was = b.mode; if (was === 'aboard') { trips++; h0.push(b.hp); } }
    if (b.mode === 'lure') { const up = h().y > DECK, m = to(b.x, up ? b.z + 1.9 : b.z + 3.65); step({ mx: m.mx, mz: m.mz }); } else if (b.mode === 'aboard') { const s = b.sparks.some(r => Math.abs(r - Math.hypot(h().x - b.x, h().z - b.z)) < .7); step({ fire: true, aim: { x: b.x - h().x, z: b.z - h().z }, jump: s }); } else { const m = to(7, 10); step({ mx: m.mx, mz: m.mz, fire: t < 60, aim: { x: 0, z: -1 } }); } }
  ok(g.won, `Mothership beaten in ${(t / 60).toFixed(0)}s, ${trips} trips aboard, phases ${[...phases]}, hp at each boarding ${h0}`); }
{ g = new Game(L[3], [WHO]); let t = 0; for (; t < 60 * 90 && g.take === 1; t++) wait(1); ok(g.take === 2, `Mothership beats an idle player in ${(t / 60).toFixed(0)}s`); }
process.exitCode = bad ? 1 : 0;
