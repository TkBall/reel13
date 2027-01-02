// Plays every scene with scripted moves, to prove it can be finished and the rules hold.
import type { HeroName } from './src/heroes';
import { Game, noIntent, type Intent } from './src/sim'; import { levels } from './src/reels/factory';
const WHO = (process.env.HERO ?? 'jet') as HeroName; const DT = 1 / 60, L = levels(); let bad = 0; const ok = (c: boolean, m: string) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; };
let g: Game; const h = () => g.heroes[0], pos = () => `(${h().x.toFixed(1)},${h().y.toFixed(1)},${h().z.toFixed(1)})`;
const wait = (n: number, o: Partial<Intent> = {}) => { for (let i = 0; i < n && !g.won; i++) g.step(DT, [{ ...noIntent(), ...o }]); };
/** Walk to a cell. jump: leap when the floor ahead ends. hover: hold the pack while airborne. */
const go = (c: number, r: number, hover = false, max = 500) => { const x = c + .5, z = r + .5; let t = 0;
  while (!(Math.hypot(h().x - x, h().z - z) < .2 && h().grounded) && t++ < max && !g.won) { const dx = x - h().x, dz = z - h().z, l = Math.hypot(dx, dz) || 1, far = l > .1;
    const ahead = g.surface(h().x + dx / l * .55, h().z + dz / l * .55), j = far && (ahead < h().y - .6 || ahead > h().y + .3 && ahead < h().y + 1.4);
    g.step(DT, [{ ...noIntent(), mx: far ? dx / l : 0, mz: far ? dz / l : 0, jump: j || !h().grounded, trick: hover && !h().grounded && h().vy <= 0 }]); } return t < max; };
const path = (name: string, pts: ([number, number, boolean?] | 'use')[]) => { for (const p of pts) { if (p === 'use') { wait(2); wait(2, { use: true }); wait(1); } else if (!go(...p)) { ok(false, `${name}: stuck at ${pos()} heading ${p}`); return false; } } return true; };
const leave = () => { const d = g.level.door!; go(d.c, d.r + 1); wait(40); for (let i = 0; i < 200 && !g.won; i++) g.step(DT, [{ ...noIntent(), mz: -1, mx: Math.sign(d.c + 1 - h().x) * Math.min(1, Math.abs(d.c + 1 - h().x)) }]); };
const calm = (i: number) => { g = new Game(L[i], [WHO]); g.foes = []; };

calm(0); path('scene 1', [[2, 13], 'use']); // block with crew
path('scene 1', [[5, 13], [15, 13], [16, 13], 'use']); ok(g.ramps[0].on, 'scene 1 lever'); wait(90);
path('scene 1', [[14, 12], [13, 10], [10, 8], [10, 3], [11, 2], 'use', [3, 2]]); wait(60); ok(!g.won, 'touching the door is not enough'); leave(); ok(g.won, 'scene 1 through the door ' + pos()); 
calm(0); path('s1 crew', [[3, 13], [3, 10], [1, 7], [1, 6], 'use']); ok(g.crew[1 - 0] !== undefined && g.crew.filter(c => c.free).length === 1, 'scene 1 floor crew');
{ calm(0); path('', [[3, 13], [3, 9], [3, 5]]); let top = 0; for (let i = 0; i < 200; i++) { g.step(DT, [{ ...noIntent(), mz: -1, jump: i > 2, trick: h().vy <= 0 }]); if (h().z < 4 && h().y >= 2) top = 1; } ok(!top, 'scene 1 upstairs needs the lever'); }

calm(1); path('scene 2', [[6, 17], 'use', [6, 17], [4, 16], [2, 16], 'use']); ok(g.ramps[0].on, 'scene 2 lever 1'); wait(90);
path('scene 2', [[4, 14], [14, 14], [16, 15], [17, 15], 'use', [16, 14], [15, 9], [17, 6], 'use']); ok(g.ramps[1].on, 'scene 2 lever 2 ' + pos()); wait(90);
path('scene 2', [[2, 5], 'use', [6, 8], [7, 8], [7, 3], [2, 2]]); leave(); ok(g.won && g.crew.every(c => c.free), `scene 2 door, crew ${g.crew.filter(c => c.free).length}/3 ` + pos());

calm(2); path('scene 3', [[8, 16], [3, 15], 'use', 'use']); ok(g.lifts[0].on, 'scene 3 lever 1 ' + pos());
path('scene 3', [[5, 13], [17, 13], [17, 15]]); wait(30, { fire: true, aim: { x: 1, z: 0 } }); ok(!g.flats[0].up, 'painted flat falls'); wait(310); /* whoever was behind it may need to come round */ path('scene 3', [[19, 15], 'use', [18, 13], [18, 11]]);
{ let t = 0; while (!(g.lifts[0].y <= 0 && g.lifts[0].wait > .9) && t++ < 900) wait(1); go(18, 10); t = 0; while (g.lifts[0].y < 2 && t++ < 400) wait(1); ok(h().y === 2, 'scene 3 lift ' + pos()); }
path('scene 3', [[18, 8], [19, 4], 'use', [17, 7], [16, 7], [5, 7], [2, 9], 'use']); ok(g.ramps[0].on, 'scene 3 lever 2 ' + pos()); wait(90);
path('scene 3', [[3, 8], [3, 3], [2, 1], 'use', [10, 1], [17, 1], [18, 2]]); leave(); ok(g.won && g.crew.every(c => c.free), `scene 3 door, crew ${g.crew.filter(c => c.free).length}/4 ` + pos());
ok(L.reduce((n, l) => n + l.crew.length, 0) === 10, 'ten crew in the reel');

{ const got = [1.6, 2, 2.2, 3, 3.9, 4.3].map(x => { calm(0); Object.assign(h(), { x, y: 2, z: 2.6 }); wait(40); wait(200, { mz: -1 }); return g.won; }); ok(got.every(Boolean), 'clipping the door frame still gets you through'); }
{ calm(0); g.addPlayer(WHO === 'rosa' ? 'jet' : 'rosa'); const d = L[0].door!; for (const p of g.heroes) Object.assign(p, { x: d.c + 1, y: 2, z: 2.6 }); for (let i = 0; i < 200; i++) g.step(DT, [{ ...noIntent(), mz: -1 }, noIntent()]); ok(!g.won && g.through(g.heroes[0]), 'first hero waits inside for the second'); for (let i = 0; i < 200; i++) g.step(DT, [noIntent(), { ...noIntent(), mz: -1 }]); ok(g.won, 'both through: scene ends'); }
// The Foreman, beaten with levers and barrels; the bot dodges by staying in the air pack's safe time
{ g = new Game(L[3], [WHO]); let stuns = 0, t = 0, clang = 0; const seen = new Set<number>();
  while (!g.won && t++ < 60 * 240) { const b = g.boss!, k = b.barrel; h().hearts = 5; h().safe = 1; seen.add(b.phase); const it = noIntent();
    const tx = b.stun > 0 ? 7 : 11.7, tz = b.stun > 0 ? 7 : 8.7, d = Math.hypot(tx - h().x, tz - h().z); if (d > .25) { it.mx = (tx - h().x) / d; it.mz = (tz - h().z) / d; }
    if (b.stun > 0) { it.fire = true; it.aim = { x: 7 - h().x, z: 4 - h().z }; } else if (k && k.y === 0 && t % 2) it.use = true; if (t < 40) { it.fire = true; it.aim = { x: 7 - h().x, z: 4 - h().z }; }
    g.step(DT, [it]); for (const e of g.events) { if (e.name === 'stun') stuns++; if (e.name === 'clang') clang++; } g.events.length = 0; }
  ok(g.won, `Foreman beaten in ${(t / 60).toFixed(0)}s with ${stuns} barrels, phases ${[...seen]}`); }
{ g = new Game(L[3], [WHO]); let t = 0; for (; t < 60 * 90 && g.take === 1; t++) wait(1); ok(g.take === 2, `Foreman beats an idle player in ${(t / 60).toFixed(0)}s`); }
// Monsters and bomb
{ g = new Game(L[1], [WHO]); g.foes = g.foes.filter(f => f.kind === 'drone' && f.path!.floor === 0); Object.assign(h(), { x: 8, z: 11.5 }); wait(600); ok(h().hearts < 5, 'drone zaps someone standing in its light'); }
{ g = new Game(L[1], [WHO]); g.foes = g.foes.filter(f => f.kind === 'trolley' && f.y === 0); Object.assign(h(), { x: 7, z: 13.5, y: 0 }); wait(150); ok(h().hearts < 5 || g.take > 1, 'trolley charges'); wait(300); }
{ g = new Game(L[0], [WHO]); const f = g.foes[0]; Object.assign(h(), { x: f.x + 1.5, y: f.y, z: f.z }); const n = g.foes.length; wait(1, { bomb: true }); wait(2); if (WHO === 'arjun') wait(240); ok((WHO === 'chip' ? g.lure !== null : g.foes.length < n || f.dazed > 0) && h().bombs === 0, 'the bomb does its job'); }
{ g = new Game(L[0], [WHO]); g.addPlayer(WHO === 'rosa' ? 'jet' : 'rosa'); g.foes = []; g.heroes[1].hearts = 1; g.heroes[1].y = -6.5; g.heroes[1].z = 20; g.step(DT, [noIntent(), noIntent()]); ok(g.heroes[1].down, 'partner down'); Object.assign(h(), { x: 2, y: 1, z: 14.6 }); g.step(DT, [{ ...noIntent(), use: true }, noIntent()]); ok(!g.heroes[1].down, 'partner back after freeing crew'); }
process.exitCode = bad ? 1 : 0;
