// Mashes buttons through Reel 1 and fingerprints everything that happens, to prove a change to the engine changed nothing.
import { Game, noIntent } from './src/sim'; import { createHash } from 'crypto';
const mod = await import(process.argv[2] ?? './src/reels/factory'), L = mod.levels(); const h = createHash('sha1'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 4; i++) { const g = new Game(L[i], i % 2 ? ['jet', 'jet'] : ['jet']); let it = [noIntent(), noIntent()], n = 0;
  for (let t = 0; t < 3600 && !g.won; t++) { if (t % 23 === 0) it = it.map(() => ({ mx: r() * 2 - 1, mz: r() * 2 - 1.2, aim: r() > .5 ? { x: r() - .5, z: r() - .5 } : null, fire: r() > .3, jump: r() > .6, trick: r() > .6, use: r() > .5, bomb: r() > .9 }));
    if (t % 600 === 0) for (const p of g.heroes) { p.hearts = 5; if (i === 3) p.x = 6 + r() * 3; }
    g.step(1 / 60, it); n += g.events.length; h.update(JSON.stringify([g.heroes.map(p => [p.x, p.y, p.z, p.hearts, p.gun, p.bombs]), g.foes.map(f => [f.kind, f.x, f.y, f.z, f.hp]), g.shots.map(q => [q.x, q.y, q.z]), g.events.map(e => [e.name, e.x, e.y, e.z, e.n]), g.score, g.take, g.boss && (g.boss as { hp: number }).hp])); g.events.length = 0; }
  console.log('scene', i + 1, n, 'events, take', g.take, 'score', g.score); }
console.log('fingerprint', h.digest('hex'));
