// How every kind of monster behaves, and what it takes to stop it.
import { LIGHT, STEP, type EventName, type Foe, type Game, type Hero, type Point, type Shot } from './sim';
import type { FoeKind } from './level';
import { tuning } from './tuning';
import { herdOf } from './herd';
import { PULL, Shop } from './shop';
import { MOUTH, SPIT } from './moon';
import { TIED } from './city';
const ROBOT_SHOT = 5.5;
/** tall: how high up a shot still hits. flies: it is hit around its middle, not above its feet. dies: the noise it makes. */
interface Nature { hp: number; tall: number; score: number; flies?: boolean; dies: EventName; armoured?: (f: Foe, s: Shot) => boolean; move: (g: Game, f: Foe, dt: number) => void }

// ---------- Reel 1 ----------
function robot(g: Game, r: Foe, dt: number) {
  const t = g.target(r, 8);
  if (r.warn > 0) {
    r.warn -= dt;                                   // stands still and glows before firing
    if (r.warn <= 0) {
      r.timer = tuning.robotDelay;
      if (t) {
        const dy = (t.hero.y - r.y) / t.near;
        g.shots.push({ x: r.x, y: r.y + 0.55, z: r.z, vx: r.fx * ROBOT_SHOT, vy: dy * ROBOT_SHOT, vz: r.fz * ROBOT_SHOT, life: 2, enemy: true, power: 1, size: 0, kind: 'spit' });
        g.emit('robotShoot', r);
      }
    } else if (t) { r.fx = (t.hero.x - r.x) / t.near; r.fz = (t.hero.z - r.z) / t.near; }
    g.touch(r, 0.6); return;
  }
  let speed = 0.8;
  if (t) { r.fx = (t.hero.x - r.x) / t.near; r.fz = (t.hero.z - r.z) / t.near; if (r.timer <= 0) { r.warn = .55; g.emit('robotWarn', r); return; } speed = 1.7; }
  else { r.wander += dt * 0.7; r.fx = Math.cos(r.wander); r.fz = Math.sin(r.wander); }
  const [cx, cz] = g.carry(r.x, r.z), nx = r.x + (r.fx * speed + cx) * dt, nz = r.z + (r.fz * speed + cz) * dt;
  if (g.plain(nx, r.z, r.y)) r.x = nx;
  if (g.plain(r.x, nz, r.y)) r.z = nz;
  g.touch(r, 0.6);
}

/** Waits, rattles, then charges in a straight line until something stops it. Or nothing does. */
function trolley(g: Game, t: Foe, dt: number) {
  const floor = g.groundAt(t.x, t.z, t.y);
  if (t.charging && floor < t.y - STEP) { t.vy -= tuning.gravity * dt; t.y += t.vy * dt; t.x += t.fx * 5 * dt; t.z += t.fz * 5 * dt; if (t.y < -5) { t.hp = 0; g.score += 150; g.emit('plunge', { x: t.x, y: 0, z: t.z }); } return; }
  if (t.charging) {
    const nx = t.x + t.fx * 8 * dt, nz = t.z + t.fz * 8 * dt;
    if (g.blocked(nx, nz, t.y)) { t.charging = false; t.timer = 1.4; g.emit('crash', t); } else { t.x = nx; t.z = nz; }
    for (const f of g.foes) if (f !== t && f.kind === 'robot' && Math.abs(f.y - t.y) < 0.5 && Math.hypot(f.x - t.x, f.z - t.z) < 0.7) g.damage(f, 3);
  } else if (t.warn > 0) { t.warn -= dt; if (t.warn <= 0) t.charging = true; }
  else if (t.timer <= 0) {
    const s = g.target(t, 9);
    if (s && Math.abs(s.hero.y - t.y) < 0.6) {
      const dx = s.hero.x - t.x, dz = s.hero.z - t.z;
      if (Math.min(Math.abs(dx), Math.abs(dz)) < 0.55) { const alongX = Math.abs(dx) > Math.abs(dz); t.fx = alongX ? Math.sign(dx) : 0; t.fz = alongX ? 0 : Math.sign(dz); t.warn = .55; g.emit('rattle', t); }
    }
  }
  g.touch(t, 0.65);
}

/** Patrols with a pool of light. Stand in the light and it zaps whatever is still there. */
function drone(g: Game, d: Foe, dt: number) {
  const p = d.path!, lit = (h: Hero) => Math.hypot(h.x - d.x, h.z - d.z) < LIGHT && h.y > p.floor - 0.4 && h.y < p.floor + 1.8;
  if (d.warn > 0) {
    d.warn -= dt;
    if (d.warn <= 0) { d.timer = 1.4; g.emit('zap', { x: d.x, y: p.floor, z: d.z }); for (const h of g.standing()) if (lit(h)) g.hurt(h, h.x - d.x, h.z - d.z); }
    return;
  }
  if (d.timer <= 0 && g.standing().some(lit)) { d.warn = .75; g.emit('droneWarn', d); return; }
  const tx = (d.to ? p.bx : p.ax) + 0.5, tz = (d.to ? p.bz : p.az) + 0.5, l = Math.hypot(tx - d.x, tz - d.z);
  if (l < 0.1) { d.to = d.to ? 0 : 1; return; }
  d.fx = (tx - d.x) / l; d.fz = (tz - d.z) / l; d.x += d.fx * 1.7 * dt; d.z += d.fz * 1.7 * dt;
}

// ---------- Reel 2 ----------
const GRAVITY = 24;
const face = (f: Foe, h: Point, near: number) => { f.fx = (h.x - f.x) / near; f.fz = (h.z - f.z) / near; };
/** Sits still as a garden gnome until you come close. Then it giggles, crouches and jumps at your face. */
function greebly(g: Game, f: Foe, dt: number) {
  if (f.asleep) { if (g.target(f, 2.7)) { f.asleep = false; f.timer = 0.35; g.emit('gnome', f); } return; }
  if (f.air) {
    const nx = f.x + f.fx * f.wander * dt, nz = f.z + f.fz * f.wander * dt; if (!g.blocked(nx, f.z, f.y)) f.x = nx; if (!g.blocked(f.x, nz, f.y)) f.z = nz;
    const floor = g.groundAt(f.x, f.z, f.y); f.vy -= GRAVITY * dt; f.y += f.vy * dt;
    if (f.vy < 0 && f.y <= floor) { f.y = floor; f.vy = 0; f.air = false; f.timer = 0.9; } else if (f.y < -5) { f.hp = 0; g.emit('plunge', { x: f.x, y: 0, z: f.z }); }
    g.touch(f, 0.55); return;
  }
  const t = g.target(f, 8.5);
  if (f.warn > 0) {
    f.warn -= dt; if (t) face(f, t.hero, t.near);
    if (f.warn <= 0) { f.air = true; f.vy = 7; f.wander = Math.min(7, (t ? t.near + 0.4 : 2) / (2 * f.vy / GRAVITY)); g.emit('leap', f); }
    return;
  }
  if (t) { face(f, t.hero, t.near); if (t.near < 3.3 && f.timer <= 0) { f.warn = 0.42; g.emit('giggle', f); return; } }
  else { f.wander += dt; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  let x = f.fx * (t ? 2.7 : 0.9), z = f.fz * (t ? 2.7 : 0.9); const weave = Math.sin(g.time * 5 + g.foes.indexOf(f) * 2) * 1.4; if (t) { x -= f.fz * weave; z += f.fx * weave; }
  for (const o of g.foes) if (o !== f && o.kind === 'greebly' && !o.asleep) { const d = Math.hypot(f.x - o.x, f.z - o.z); if (d < 0.7 && d > 0) { x += (f.x - o.x) / d * 2; z += (f.z - o.z) / d * 2; } }
  if (g.plain(f.x + x * dt, f.z, f.y)) f.x += x * dt; if (g.plain(f.x, f.z + z * dt, f.y)) f.z += z * dt;
  g.touch(f, 0.55);
}

/** Mows in tidy rows. When it sees you it revs, then chases, steering like a shopping cart. The blades at the front stop anything. */
function mower(g: Game, m: Foe, dt: number) {
  const stopped = () => !g.plain(m.x + m.fx * 0.35, m.z + m.fz * 0.35, m.y), roll = (speed: number) => { m.x += m.fx * speed * dt; m.z += m.fz * speed * dt; };
  if (m.warn > 0) { m.warn -= dt; const t = g.target(m, 9); if (t) face(m, t.hero, t.near); if (m.warn <= 0) { m.charging = true; m.timer = 2.8; } }
  else if (m.charging) {
    const t = g.target(m, 12);
    if (t) { const turn = Math.atan2(m.fx * (t.hero.z - m.z) - m.fz * (t.hero.x - m.x), m.fx * (t.hero.x - m.x) + m.fz * (t.hero.z - m.z)), a = Math.max(-1.5 * dt, Math.min(1.5 * dt, turn)), c = Math.cos(a), s = Math.sin(a); [m.fx, m.fz] = [m.fx * c - m.fz * s, m.fx * s + m.fz * c]; }
    if (stopped()) { m.charging = false; m.air = true; m.timer = 2.1; g.emit('stall', m); } else if (m.timer <= 0) { m.charging = false; m.timer = 0.8; } else roll(6.4);
    for (const f of g.foes) if (f.kind === 'greebly' && Math.abs(f.y - m.y) < 0.5 && Math.hypot(f.x - m.x, f.z - m.z) < 0.7 && f.hp > 0) { g.damage(f, 9); g.emit('mown', f); }
  } else if (m.air) { if (m.timer <= 0) { m.air = false; m.timer = 0.4; m.fx *= -1; m.fz *= -1; } return; }   // air: stalled, wheels spinning, no danger to anyone
  else {
    const t = g.target(m, 7.5); if (t && m.timer <= 0 && Math.abs(t.hero.y - m.y) < 0.6) { m.warn = 0.65; g.emit('rev', m); return; }
    if (Math.abs(m.fx) > Math.abs(m.fz)) { m.fx = Math.sign(m.fx); m.fz = 0; } else { m.fz = Math.sign(m.fz); m.fx = 0; }
    if (stopped()) [m.fx, m.fz] = [-m.fz, m.fx]; else roll(1.5);
  }
  g.touch(m, 0.65);
}

/** Hovers at head height, circles you, and spits three rays at a time. Walls stop it. Holes do not. */
function scout(g: Game, s: Foe, dt: number) {
  const t = g.target(s, 9);
  if (s.warn > 0) {
    s.warn -= dt; if (t) face(s, t.hero, t.near);
    if (s.warn <= 0) { s.timer = tuning.robotDelay; const a = Math.atan2(s.fz, s.fx), dy = t ? (t.hero.y + 0.55 - s.y) / t.near : 0; for (const k of [-0.24, 0, 0.24]) g.shots.push({ x: s.x, y: s.y, z: s.z, vx: Math.cos(a + k) * ROBOT_SHOT, vy: dy * ROBOT_SHOT, vz: Math.sin(a + k) * ROBOT_SHOT, life: 2, enemy: true, power: 1, size: 0, kind: 'spit' }); g.emit('scoutShoot', s); }
    return;
  }
  let x = Math.cos(s.wander) * 0.8, z = Math.sin(s.wander) * 0.8; s.wander += dt * 0.6;
  if (t) { face(s, t.hero, t.near); if (s.timer <= 0) { s.warn = 0.55; g.emit('scoutWarn', s); return; } const pull = Math.max(-1.6, Math.min(1.6, (t.near - 3.8) * 1.4)); x = s.fx * pull - s.fz * 1.5; z = s.fz * pull + s.fx * 1.5; s.y += Math.max(-1.6, Math.min(1.6, t.hero.y + 1 - s.y)) * dt; }
  if (!g.blocked(s.x + x * dt, s.z, s.y - 0.6)) s.x += x * dt; if (!g.blocked(s.x, s.z + z * dt, s.y - 0.6)) s.z += z * dt;
}

// ---------- Reel 3 ----------
/** Drops a walker when the sand goes from under it. True while it is falling. */
function settle(g: Game, f: Foe, dt: number) {
  const floor = g.surface(f.x, f.z, f.y); if (floor === -Infinity) { f.vy -= GRAVITY * dt; f.y += f.vy * dt; if (f.y < -5) { f.hp = 0; g.emit('plunge', { x: f.x, y: 0, z: f.z }); } return true; }
  if (f.y > floor + 0.05) { f.vy -= GRAVITY * dt; f.y = Math.max(floor, f.y + f.vy * dt); if (f.y === floor) f.vy = 0; return f.y > floor; } f.vy = 0; return false;
}
/** Walls are only floors that stand up. An ant goes straight over anything three tiles high. */
function crawl(g: Game, f: Foe, x: number, z: number, dt: number) {
  const go = (nx: number, nz: number) => { const h = g.surface(nx + Math.sign(nx - f.x) * 0.3, nz + Math.sign(nz - f.z) * 0.3, f.y); if (h === -Infinity || h > f.y + 3.2) return false; if (h > f.y + 0.05) { f.y = Math.min(h, f.y + 5.5 * dt); if (f.y < h) return true; } f.x = nx; f.z = nz; return true; };
  const a = go(f.x + x * dt, f.z), b = go(f.x, f.z + z * dt); return a && b;
}
/** Hunts in a pack, comes over walls, and lunges jaws first. asleep: buried, waiting for a footstep. */
function ant(g: Game, f: Foe, dt: number) {
  if (f.asleep) { if (g.target(f, 2.6)) { f.asleep = false; f.timer = 0.6; g.emit('burst', f); } return; }
  if (f.air) { if (!settle(g, f, dt)) f.air = false; return; }
  if (f.charging) { f.warn -= dt; crawl(g, f, f.fx * 8, f.fz * 8, dt); if (f.warn <= -0.34) { f.charging = false; f.warn = 0; f.timer = 1.3; } g.touch(f, 0.7); return; }
  const t = g.target(f, 9);
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.charging = true; g.emit('lunge', f); } return; }
  let x: number, z: number;
  if (t) { face(f, t.hero, t.near); if (t.near < 2.7 && f.timer <= 0) { f.warn = 0.4; g.emit('chitter', f); return; } const near = t.near < 1.5 ? -1 : 2.7; x = f.fx * near; z = f.fz * near; }
  else { f.wander += dt * 0.8; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); x = f.fx * 1.1; z = f.fz * 1.1; }
  for (const o of g.foes) if (o !== f && o.kind === 'ant') { const d = Math.hypot(f.x - o.x, f.z - o.z); if (d < 1.1 && d > 0) { x += (f.x - o.x) / d * 2; z += (f.z - o.z) / d * 2; } }
  const before = f.y; if (!crawl(g, f, x, z, dt) && !t) f.wander += 1.5; if (f.y <= before) settle(g, f, dt);
  g.touch(f, 0.65);
}
/** Keeps its distance and throws venom over anything in between. The spot it will land on is marked. */
function scorpion(g: Game, s: Foe, dt: number) {
  if (settle(g, s, dt)) return; const t = g.target(s, 10);
  if (s.warn > 0) {
    s.warn -= dt; if (t) face(s, t.hero, t.near);
    if (s.warn <= 0) { s.timer = 2.6; if (t) { const p = t.hero, floor = g.groundAt(p.x, p.z, p.y); g.lob({ x: s.x, y: s.y + 1.4, z: s.z }, { x: p.x, y: floor > -Infinity ? floor : p.y, z: p.z }, 1.05); } }
    g.touch(s, 0.8); return;
  }
  let x = 0, z = 0; if (t) { face(s, t.hero, t.near); if (s.timer <= 0) { s.warn = 0.6; g.emit('stingWarn', s); return; } const pull = Math.max(-1.3, Math.min(1.3, t.near - 5)), side = Math.sin(s.wander + g.time * 0.5) * 0.9; x = s.fx * pull - s.fz * side; z = s.fz * pull + s.fx * side; }
  if (g.plain(s.x + x * dt, s.z, s.y)) s.x += x * dt; if (g.plain(s.x, s.z + z * dt, s.y)) s.z += z * dt;
  g.touch(s, 0.8);
}
/** Goes where the wind goes, over most things, until it meets something solid. */
function weed(g: Game, w: Foe, dt: number) {
  const floor = g.surface(w.x, w.z, w.y + 1), nx = w.x + w.fx * 4.8 * dt, nz = w.z + w.fz * 4.8 * dt, wall = g.surface(nx + w.fx * 0.3, nz + w.fz * 0.3, w.y + 1);
  w.x = nx; w.z = nz; w.vy -= GRAVITY * 0.6 * dt; w.y += w.vy * dt;
  if (w.y <= floor) { w.y = floor; w.vy = 5 + Math.sin(w.wander + g.time * 3) * 1.4; }
  if (wall > w.y + 0.9 && wall > floor + 0.9) { w.hp = 0; g.emit('poof', w); } else if (w.y < -6 || w.timer <= 0) w.hp = 0;
  g.touch(w, 0.65);
}

// ---------- Reel 4 ----------
/** Jumps to land on you, not past you. Direction and speed together. */
const aimLeap = (f: Foe, near: number, time: number, most: number) => { const v = Math.min(most, near / time); f.fx *= v; f.fz *= v; };
/** Swims under the surface where nothing can hit it, gurgles, then comes out of the water at you. On a dried-up lagoon bed it can only flop. */
function gill(g: Game, f: Foe, dt: number) {
  if (f.air) { f.x += f.fx * dt; f.z += f.fz * dt; f.vy -= GRAVITY * 0.7 * dt; f.y += f.vy * dt; const wet = g.deep(f.x, f.z), floor = wet ? g.tide!.y - 1.1 : g.surface(f.x, f.z, f.y + 0.4); if (floor > f.y + 0.5) { f.x -= f.fx * dt; f.z -= f.fz * dt; } if (f.vy < 0 && f.y <= floor) { f.y = floor; f.air = false; f.vy = 0; f.timer = 1.5; g.emit(wet ? 'splut' : 'flop', f); } if (f.y < -6) f.hp = 0; g.touch(f, 0.7); return; }
  const wet = g.deep(f.x, f.z), t = g.target(f, wet ? 7 : 8), stranded = !wet && !!g.tide && g.level.kinds[Math.floor(f.z)][Math.floor(f.x)] === 'bed'; f.asleep = wet;   // asleep: only a fin to be seen
  if (wet) f.y = g.tide!.y - 1.1; else settle(g, f, dt);
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.air = true; f.asleep = false; f.vy = wet ? 9.4 : 6; aimLeap(f, t?.near ?? 3, wet ? 0.8 : 0.55, 5); g.emit('gillLeap', f); } else if (!wet) g.touch(f, 0.65); return; }
  if (t) { face(f, t.hero, t.near); if (t.near < (wet ? 3.4 : 2.5) && f.timer <= 0 && !stranded) { f.warn = wet ? 0.55 : 0.45; g.emit('gurgle', { x: f.x, y: wet ? g.tide!.y : f.y, z: f.z }); return; } } else { f.wander += dt * 0.7; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  const v = (wet ? (t ? 3.1 : 1.4) : stranded ? 0.7 : t ? 1.6 : 0.8) * dt, ok = (x: number, z: number) => wet ? g.deep(x, z) : g.plain(x, z, f.y) || stranded && Math.abs(g.surface(x, z, f.y) - f.y) < 1.1;
  if (ok(f.x + f.fx * v, f.z)) f.x += f.fx * v; else f.wander += 2; if (ok(f.x, f.z + f.fz * v)) f.z += f.fz * v; else f.wander += 2;
  if (!wet) g.touch(f, 0.65);
}
/** A water lily with opinions. Shut, nothing hurts it. It opens when you come close, bites, and has to chew. charging: chewing. */
function lily(g: Game, f: Foe, dt: number) {
  const base = g.surface(f.x, f.z, 9); f.y = g.tide ? Math.max(base, g.tide.y + 0.06) : base;
  if (f.charging) { f.warn -= dt; if (f.warn <= -1.7) { f.charging = false; f.warn = 0; f.timer = 0.5; } return; }
  const t = g.target(f, 1.75); if (t) face(f, t.hero, t.near);
  if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) { f.charging = true; g.emit('snap', f); for (const h of g.standing()) if (Math.hypot(h.x - f.x, h.z - f.z) < 1.4 && h.y < f.y + 1 && h.y > f.y - 1.2) g.hurt(h, h.x - f.x, h.z - f.z); } return; }
  if (t && f.timer <= 0) { f.warn = 0.5; g.emit('lilyOpen', f); }
}
/** Small, wet and many. They cannot stand a dry lagoon: drain it and they pop. */
function leech(g: Game, f: Foe, dt: number) {
  if (f.air) { f.x += f.fx * dt; f.z += f.fz * dt; f.vy -= GRAVITY * dt; f.y += f.vy * dt; const wet = g.deep(f.x, f.z), floor = wet ? g.tide!.y - 0.3 : g.surface(f.x, f.z, f.y + 0.4); if (floor > f.y + 0.5) { f.x -= f.fx * dt; f.z -= f.fz * dt; } if (f.vy < 0 && f.y <= floor) { f.y = floor; f.air = false; f.vy = 0; f.timer = 0.9 + Math.abs(Math.sin(f.wander)) * 0.8; } if (f.y < -6) f.hp = 0; g.touch(f, 0.5); return; }
  const wet = g.deep(f.x, f.z), t = g.target(f, 7); if (!wet && g.tide && g.level.kinds[Math.floor(f.z)]?.[Math.floor(f.x)] === 'bed') { f.warn += dt; if (f.warn > 1.2 + Math.abs(Math.sin(f.wander)) * 0.8) { f.hp = 0; g.score += 50; g.emit('pop', f); } return; }
  f.warn = 0; if (wet) f.y = g.tide!.y - 0.3; else settle(g, f, dt); f.wander += dt * 2.2; const side = Math.sin(f.wander) * 0.8, v = (wet ? 3.6 : 1.7) * dt;
  if (t) { face(f, t.hero, t.near); if (t.near < 2.6 && f.timer <= 0) { f.air = true; f.vy = wet ? 7.4 : 5.6; aimLeap(f, t.near, 0.45, 4.6); g.emit('wriggle', f); return; } } else { f.fx = Math.cos(f.wander * 0.3); f.fz = Math.sin(f.wander * 0.3); }
  const x = f.x + (f.fx - f.fz * side) * v, z = f.z + (f.fz + f.fx * side) * v, ok = (a: number, b: number) => wet ? g.deep(a, b) : g.plain(a, b, f.y); if (ok(x, f.z)) f.x = x; if (ok(f.x, z)) f.z = z; g.touch(f, 0.45);
}

// ---------- Reel 5 ----------
/** Several people, none of them well. Slow and heavy, until some lightning gets into him. */
function stitch(g: Game, f: Foe, dt: number) {
  if (settle(g, f, dt)) return; const live = f.charge > 0, t = g.target(f, live ? 12 : 9);
  if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) { f.timer = live ? 0.7 : 1.3; g.emit('stitchSlam', { x: f.x + f.fx * 0.9, y: f.y, z: f.z + f.fz * 0.9 }); for (const h of g.standing()) { const x = h.x - f.x, z = h.z - f.z, d = Math.hypot(x, z) || 1; if (d < 1.9 && Math.abs(h.y - f.y) < 0.8 && (x * f.fx + z * f.fz) / d > 0.2) g.hurt(h, x, z); } } return; }
  if (t) { face(f, t.hero, t.near); if (t.near < 1.5 && f.timer <= 0 && Math.abs(t.hero.y - f.y) < 1) { f.warn = live ? 0.34 : 0.6; g.emit('stitchWarn', f); return; } } else { f.wander += dt * 0.5; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  const v = (live ? 3.5 : t ? 1.25 : 0.6) * dt; if (t && t.near < 0.9) return;
  if (g.plain(f.x + f.fx * v, f.z, f.y)) f.x += f.fx * v; if (g.plain(f.x, f.z + f.fz * v, f.y)) f.z += f.fz * v;
}
const CRUISE = 1.9, SWOOP = 0.95;
/** Hangs about upside down, then circles overhead and dives. charging: diving, with warn counting up and vy holding how low it will go. */
function bat(g: Game, f: Foe, dt: number) {
  if (f.asleep) { if (g.target(f, 5.2)) { f.asleep = false; f.timer = 0.9 + Math.abs(Math.sin(f.wander)) * 0.8; g.emit('batWake', f); } return; }
  const glide = (x: number, z: number) => { if (g.surface(f.x + x * dt, f.z, f.y) < f.y) f.x += x * dt; if (g.surface(f.x, f.z + z * dt, f.y) < f.y) f.z += z * dt; };
  if (f.charging) { f.warn += dt; const k = Math.min(1, f.warn / SWOOP); glide(f.fx * 6, f.fz * 6); f.y = f.vy + CRUISE * (1 - Math.sin(k * Math.PI)) + 0.5; g.touch({ ...f, y: f.y - 0.4 }, 0.55); if (k === 1) { f.charging = false; f.warn = 0; f.vy = 0; f.timer = 1.6 + Math.abs(Math.sin(f.wander)); } return; }
  const t = g.target(f, 9); f.wander += dt;
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; if (!t) return; f.charging = true; f.vy = t.hero.y; g.emit('batDive', f); } return; }
  if (!t) { glide(Math.cos(f.wander) * 1.2, Math.sin(f.wander) * 1.2); return; }
  face(f, t.hero, t.near); if (f.timer <= 0 && t.near < 5 && t.near > 1.2) { f.warn = 0.45; g.emit('batWake', f); return; }
  const pull = Math.max(-2.4, Math.min(2.4, (t.near - 3) * 1.8)), way = Math.sin(f.hp + f.timer * 0.01 + g.foes.indexOf(f) * 2) > 0 ? 1 : -1; glide(f.fx * pull - f.fz * 2.3 * way, f.fz * pull + f.fx * 2.3 * way); f.y += Math.max(-2, Math.min(2, (t.hero.y + CRUISE + Math.sin(f.wander * 4) * 0.15 - f.y) * 3)) * dt;
}
/** Whoever this brain is thinking hard about protecting. */
export const ward = (g: Game, b: Foe) => b.dazed > 0 ? undefined : g.foes.filter(f => f.kind === 'stitch' && f.hp > 0 && Math.abs(f.y - b.y) < 1.5 && Math.hypot(f.x - b.x, f.z - b.z) < 5.5).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0];
/** Keeps well back. While it has a stitched man to look after, nothing can hurt him. Left on its own, it has ideas. */
function brain(g: Game, f: Foe, dt: number) {
  if (settle(g, f, dt)) return; const t = g.target(f, 10), w = ward(g, f); if (w) w.guard = 0.15;
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.timer = 2.8; g.shots.push({ x: f.x, y: f.y + 0.6, z: f.z, vx: f.fx * 3.1, vy: 0, vz: f.fz * 3.1, life: 3.2, enemy: true, power: 1, size: 0, kind: 'thought' }); g.emit('thought', f); } return; }
  if (!t) return; face(f, t.hero, t.near); if (!w && f.timer <= 0) { f.warn = 0.6; g.emit('brainWarn', f); return; }
  const pull = Math.max(-1.5, Math.min(1, t.near - 5.5)), side = Math.sin(f.wander + g.time * 0.6) * 0.8, x = (f.fx * pull - f.fz * side) * dt, z = (f.fz * pull + f.fx * side) * dt; if (g.plain(f.x + x, f.z, f.y)) f.x += x; if (g.plain(f.x, f.z + z, f.y)) f.z += z;
}

// ---------- Reel 6 ----------
/** How high somebody stands who does not mind the ooze: on top of it if there is any, otherwise on the floor. */
const wade = (g: Game, x: number, z: number, y: number) => { const q = g.ooze?.at(Math.floor(x), Math.floor(z)); return q && q.goo && q.ice <= 0 ? g.ooze!.swell(q) - 0.12 : g.surface(x, z, y); };
/** Walks on floor, ice or ooze alike. Not up walls, and not off ledges. */
function slosh(g: Game, f: Foe, x: number, z: number, dt: number) {
  const ok = (a: number, b: number) => [-0.28, 0.28].every(i => [-0.28, 0.28].every(k => { const h = wade(g, a + i, b + k, f.y); return h > f.y - 0.6 && h < f.y + 0.6; }));
  if (ok(f.x + x * dt, f.z)) f.x += x * dt; if (ok(f.x, f.z + z * dt)) f.z += z * dt; const floor = wade(g, f.x, f.z, f.y); f.y += Math.max(-7 * dt, Math.min(7 * dt, floor - f.y));
}
/** Hops after you, flattening itself first. Shoot it and there are two. Freeze it and there are none. */
function blob(g: Game, f: Foe, dt: number) {
  const reach = 0.42 + f.size * 0.13;
  if (f.air) {
    const go = (nx: number, nz: number) => wade(g, nx, nz, f.y) < f.y + STEP && wade(g, nx, nz, f.y) > -Infinity; if (go(f.x + f.fx * f.leap * dt, f.z)) f.x += f.fx * f.leap * dt; if (go(f.x, f.z + f.fz * f.leap * dt)) f.z += f.fz * f.leap * dt;
    f.vy -= GRAVITY * dt; f.y += f.vy * dt; const floor = wade(g, f.x, f.z, f.y + 0.5); if (f.vy < 0 && f.y <= floor) { f.y = floor; f.vy = 0; f.air = false; f.timer = 0.55 + f.size * 0.2; } g.touch(f, reach); return;
  }
  const t = g.target(f, 9); slosh(g, f, 0, 0, dt);
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.air = true; f.vy = 6.4; f.leap = Math.min(5.2 - f.size * 0.5, (t?.near ?? 1.4) / (2 * f.vy / GRAVITY)); g.emit('blobHop', f, f.size); } g.touch(f, reach); return; }
  if (t) face(f, t.hero, t.near); else { f.wander += dt * 0.9; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  if (f.timer <= 0) { f.warn = 0.4; return; } g.touch(f, reach);
}
/** Too cool to come over. Clicks his fingers and throws somebody's milkshake. Come too close and he has a comb. charging: it is the comb. */
function greaser(g: Game, f: Foe, dt: number) {
  const t = g.target(f, 10);
  if (f.warn > 0) {
    f.warn -= dt; if (t) face(f, t.hero, t.near); slosh(g, f, 0, 0, dt); if (f.warn > 0) return;
    if (f.charging) { f.charging = false; f.timer = 1.1; g.emit('comb', { x: f.x + f.fx * 0.8, y: f.y, z: f.z + f.fz * 0.8 }); for (const h of g.standing()) { const x = h.x - f.x, z = h.z - f.z, d = Math.hypot(x, z) || 1; if (d < 1.75 && Math.abs(h.y - f.y) < 0.8 && (x * f.fx + z * f.fz) / d > 0.2) g.hurt(h, x, z); } }
    else if (t) { f.timer = 2.7; g.emit('shake', f); const p = t.hero, floor = g.groundAt(p.x, p.z, p.y); g.lob({ x: f.x, y: f.y + 1.4, z: f.z }, { x: p.x, y: floor > -1 ? floor : p.y, z: p.z }, 1.05); }
    return;
  }
  let x = 0, z = 0; if (t) { face(f, t.hero, t.near); if (t.near < 1.5 && f.timer <= 0.6 && Math.abs(t.hero.y - f.y) < 0.8) { f.warn = 0.42; f.charging = true; return; } if (f.timer <= 0) { f.warn = 0.55; g.emit('greaserSnap', f); return; } const pull = Math.max(-1.9, Math.min(1.5, t.near - 4.8)), side = Math.sin(f.wander + g.time * 0.7) * 1.2; x = f.fx * pull - f.fz * side; z = f.fz * pull + f.fx * side; }
  slosh(g, f, x, z, dt);
}
const NEEDLE = 10, BEAT = 2.7;
/** Heavy, haunted and out of tune. Far off, it plays you a record that comes back. Close up, it turns up the bass: jump. */
function jukebox(g: Game, f: Foe, dt: number) {
  const t = g.target(f, 10); slosh(g, f, 0, 0, dt);
  if (f.warn > 0) {
    f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn > 0) return;
    if (f.charging) { f.charging = false; f.timer = 1.5; g.emit('jukeBeat', f); for (const h of g.standing()) if (Math.hypot(h.x - f.x, h.z - f.z) < BEAT && h.y < f.y + 0.4 && h.y > f.y - 0.5) g.hurt(h, h.x - f.x, h.z - f.z); }
    else { f.timer = 2.6; g.shots.push({ x: f.x, y: f.y + 0.55, z: f.z, vx: f.fx * NEEDLE, vy: t ? Math.max(-3, Math.min(3, (t.hero.y - f.y) / t.near * NEEDLE)) : 0, vz: f.fz * NEEDLE, life: 2.5, enemy: true, power: f.fz * 8, size: f.fx * 8, kind: 'disc' }); g.emit('jukeDisc', f); }
    return;
  }
  if (!t) return; face(f, t.hero, t.near); if (f.timer <= 0) { f.charging = t.near < BEAT; f.warn = f.charging ? 0.6 : 0.5; g.emit('jukeWarn', f, f.charging ? 1 : 0); return; }
  if (t.near > 2) slosh(g, f, f.fx * 1.15, f.fz * 1.15, dt); g.touch(f, 0.75);
}

// ---------- Reel 7 ----------
const THUNDER = 9;
/** Which way a herd runs: straight at you, along whichever axis is longer. */
export function provoke(g: Game, f: Foe, h: Point) { const dx = h.x - f.x, dz = h.z - f.z, along = Math.abs(dx) >= Math.abs(dz); for (const q of herdOf(g, f)) if (!q.charging && !q.air && q.warn <= 0) { q.fx = along ? Math.sign(dx) || 1 : 0; q.fz = along ? 0 : Math.sign(dz) || 1; q.warn = 0.85; } g.emit('snort', f); }
/** A club-tailed tank. Grazes at home. Stand in front of it, or shoot it, and the whole herd comes, through anything that gives. air: on its way home, or seeing stars. */
function tank(g: Game, f: Foe, dt: number) {
  const step = (x: number, z: number) => g.plain(f.x + x, f.z + z, f.y);
  if (f.charging) {
    const ahead = 0.55, nx = f.x + f.fx * ahead, nz = f.z + f.fz * ahead, side = [-0.25, 0.25].map(k => [nx - f.fz * k, nz + f.fx * k] as const), wall = side.find(([x, z]) => g.surface(x, z, f.y) > f.y + STEP), stop = (daze: number) => { f.charging = false; f.air = true; f.timer = daze; };
    if (wall) { const hit = g.herd ? g.herd.ram(g, wall[0], wall[1]) : 'wall'; if (hit !== 'gone') { stop(1.6); if (hit === 'wall') g.emit('tankBonk', f); return; } }
    else if (side.some(([x, z]) => g.surface(x, z, f.y) < f.y - STEP)) { stop(0.8); return; }   // never over the edge
    f.x += f.fx * THUNDER * dt; f.z += f.fz * THUNDER * dt; g.touch(f, 0.85);
    for (const q of g.foes) if (q.kind !== 'tank' && q.hp > 0 && Math.abs(q.y - f.y) < 0.6 && Math.hypot(q.x - f.x, q.z - f.z) < 0.9) g.damage(q, 9);
    return;
  }
  if (f.air) {   // plods home the way it came
    if (f.timer > 0) return; const dx = f.hx - f.x, dz = f.hz - f.z, l = Math.hypot(dx, dz); if (l < 0.08) { f.x = f.hx; f.z = f.hz; f.air = false; f.timer = 0.6; return; }
    f.fx = dx / l; f.fz = dz / l; const v = Math.min(l, 2.6 * dt); if (step(f.fx * v, 0)) f.x += f.fx * v; if (step(0, f.fz * v)) f.z += f.fz * v; g.touch(f, 0.8); return;
  }
  if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) { f.charging = true; g.emit('stampede', f); } g.touch(f, 0.8); return; }
  if (Math.hypot(f.hx - f.x, f.hz - f.z) > 0.1) { f.air = true; f.timer = 0.4; return; }   // moved while it was seeing stars
  const t = g.target(f, 5.5); if (t && f.timer <= 0 && Math.abs(t.hero.y - f.y) < 0.8 && Math.min(Math.abs(t.hero.x - f.x), Math.abs(t.hero.z - f.z)) < 0.7) provoke(g, f, t.hero); g.touch(f, 0.8);
}
/** Hunts in twos and threes. One keeps your attention while another goes round behind. */
function raptor(g: Game, f: Foe, dt: number) {
  if (f.air) { const nx = f.x + f.fx * f.leap * dt, nz = f.z + f.fz * f.leap * dt; if (!g.blocked(nx, f.z, f.y)) f.x = nx; if (!g.blocked(f.x, nz, f.y)) f.z = nz; const floor = g.groundAt(f.x, f.z, f.y); f.vy -= GRAVITY * dt; f.y += f.vy * dt; if (f.vy < 0 && f.y <= floor) { f.y = floor; f.vy = 0; f.air = false; f.timer = 1.3; } else if (f.y < -5) { f.hp = 0; g.emit('plunge', { x: f.x, y: 0, z: f.z }); } g.touch(f, 0.6); return; }
  const t = g.target(f, 9.5); if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.air = true; f.vy = 6.2; f.leap = Math.min(7.5, ((t?.near ?? 2) + 0.3) / (2 * f.vy / GRAVITY)); g.emit('raptorPounce', f); } return; }
  if (!t) { f.wander += dt * 0.7; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); const v = 0.9 * dt; if (g.plain(f.x + f.fx * v, f.z, f.y)) f.x += f.fx * v; if (g.plain(f.x, f.z + f.fz * v, f.y)) f.z += f.fz * v; return; }
  const pack = g.foes.filter(q => q.kind === 'raptor' && Math.hypot(q.x - t.hero.x, q.z - t.hero.z) < 9), n = pack.indexOf(f), lead = pack[0], a = lead ? Math.atan2(lead.z - t.hero.z, lead.x - t.hero.x) : 0, want = a + [0, 2.5, -2.5, 1.3][Math.max(0, n) % 4], gx = t.hero.x + Math.cos(want) * 3, gz = t.hero.z + Math.sin(want) * 3;
  face(f, t.hero, t.near); if (t.near < 3.9 && f.timer <= 0 && !pack.some(q => q !== f && (q.warn > 0 || q.air))) { f.warn = 0.45; g.emit('raptorCall', f); return; }   // one at a time. They have manners
  const x = n === 0 ? f.fx * Math.max(-1, Math.min(1, t.near - 3)) : gx - f.x, z = n === 0 ? f.fz * Math.max(-1, Math.min(1, t.near - 3)) : gz - f.z, l = Math.max(1, Math.hypot(x, z)), v = 3.3 * dt; if (g.plain(f.x + x / l * v, f.z, f.y)) f.x += x / l * v; if (g.plain(f.x, f.z + z / l * v, f.y)) f.z += z / l * v; g.touch(f, 0.55);
}
/** Circles high, squawks, drops its lunch on you. The lunch is a rock. */
function ptero(g: Game, f: Foe, dt: number) {
  const t = g.target({ ...f, y: f.y - 1.6 }, 10); f.wander += dt; const glide = (x: number, z: number) => { if (g.surface(f.x + x * dt, f.z, f.y) < f.y) f.x += x * dt; if (g.surface(f.x, f.z + z * dt, f.y) < f.y) f.z += z * dt; };
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0 && t) { f.timer = 2.9; g.emit('pteroDive', f); const p = t.hero, floor = g.groundAt(p.x, p.z, p.y); g.lob({ x: f.x, y: f.y, z: f.z }, { x: p.x, y: floor > -1 ? floor : p.y, z: p.z }, 0.95); } return; }
  if (!t) { glide(Math.cos(f.wander * 0.6) * 1.4, Math.sin(f.wander * 0.6) * 1.4); return; } face(f, t.hero, t.near); if (f.timer <= 0) { f.warn = 0.55; g.emit('pteroWarn', f); return; }
  const pull = Math.max(-2, Math.min(2, (t.near - 3.6) * 1.6)); glide(f.fx * pull - f.fz * 1.9, f.fz * pull + f.fx * 1.9); f.y += Math.max(-2, Math.min(2, (t.hero.y + 1.7 - f.y) * 3)) * dt;
}

// ---------- Reel 8 ----------
const POP = 1.7;
/** Drifts over, smiling. Swells up, and goes off. Shoot it first. */
function balloon(g: Game, f: Foe, dt: number) {
  const t = g.target({ ...f, y: f.y - 0.9 }, 9); f.wander += dt; if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) { f.hp = 0; g.emit('balloonBurst', f); for (const h of g.standing()) if (Math.hypot(h.x - f.x, h.z - f.z) < POP && Math.abs(h.y + 0.6 - f.y) < 1.6) g.hurt(h, h.x - f.x, h.z - f.z); } return; }
  const go = (x: number, z: number) => { if (g.surface(f.x + x * dt, f.z, f.y) < f.y) f.x += x * dt; if (g.surface(f.x, f.z + z * dt, f.y) < f.y) f.z += z * dt; }; if (!t) { go(Math.cos(f.wander * 0.7) * 0.8, Math.sin(f.wander * 0.7) * 0.8); return; }
  face(f, t.hero, t.near); if (t.near < 1.3) { f.warn = 0.8; g.emit('balloonPuff', f); return; } const s = Math.sin(f.wander * 2.2) * 1.1; go(f.fx * 1.7 - f.fz * s, f.fz * 1.7 + f.fx * s); f.y += Math.max(-1, Math.min(1, t.hero.y + 0.95 + Math.sin(f.wander * 3) * 0.15 - f.y)) * dt * 2;
}
/** A waxwork of somebody who had it coming. Fires in threes. Melts when beaten, and sets again unless you see to the puddle. asleep: a puddle. */
function wax(g: Game, f: Foe, dt: number) {
  if (f.asleep) { if (f.timer <= 0) { f.asleep = false; f.hp = FOES.wax.hp; f.timer = 1; g.emit('waxBack', f); } return; } if (settle(g, f, dt)) return; const t = g.target(f, 9.5);
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.45) face(f, t.hero, t.near); if (f.leap > 0 && f.warn < f.leap * 0.15) { f.leap--; g.shots.push({ x: f.x, y: f.y + 0.55, z: f.z, vx: f.fx * 6.5, vy: 0, vz: f.fz * 6.5, life: 1.6, enemy: true, power: 1, size: 0, kind: 'spit' }); g.emit('waxGun', f); } if (f.warn <= 0) f.timer = 2.4; return; }
  if (!t) return; face(f, t.hero, t.near); if (f.timer <= 0 && Math.abs(t.hero.y - f.y) < 0.8) { f.warn = 0.95; f.leap = 3; g.emit('waxAim', f); return; }
  const pull = Math.max(-1, Math.min(1, t.near - 4.5)) * 1.2 * dt, side = Math.sin(f.wander + g.time * 0.6) * 0.9 * dt; if (g.plain(f.x + f.fx * pull - f.fz * side, f.z, f.y)) f.x += f.fx * pull - f.fz * side; if (g.plain(f.x, f.z + f.fz * pull + f.fx * side, f.y)) f.z += f.fz * pull + f.fx * side; g.touch(f, 0.6);
}
const ROUND = 1.9;
/** Goes round and round its pole, up and down. Trample or duck: when it is up, there is room underneath. */
function horse(g: Game, f: Foe, dt: number) { f.wander += dt * 1.75; const a = f.wander; f.x = f.hx + Math.cos(a) * ROUND; f.z = f.hz + Math.sin(a) * ROUND; f.fx = -Math.sin(a); f.fz = Math.cos(a); f.y = 0.75 + Math.sin(a * 2) * 0.75; if (f.timer <= 0 && g.target(f, 5)) { f.timer = 4.5; g.emit('whinny', f); } g.touch(f, 0.7); }

// ---------- Reel 9 ----------
/** Porcelain, and patient. Stock still while anybody is looking. asleep: on display, and content. charging: on the move. */
function dummy(g: Game, f: Foe, dt: number) {
  if (f.asleep) return; const hat = g.foes.some(q => q.on === f), seen = Shop.watched(g, f), t = g.target(f, 20), go = !!t && f.timer <= 0 && (!seen || hat) && Shop.clear(g, f, t.hero); if (go !== f.charging) { f.charging = go; g.emit(go ? 'dummyGo' : 'dummyStop', f); } if (!go) return;
  const s = g.shop?.stands.find(q => !q.on && Math.hypot(q.x - f.x, q.z - f.z) < PULL), x = (s ?? t.hero).x - f.x, z = (s ?? t.hero).z - f.z, l = Math.hypot(x, z) || 1, v = (seen ? 1.5 : 3.7) * dt; f.fx = x / l; f.fz = z / l; const slide = (a: number, b: number) => { if (!g.plain(f.x + a, f.z + b, f.y)) return false; f.x += a; f.z += b; return true; };
  const a = slide(f.fx * v, 0), b = slide(0, f.fz * v); if (Math.hypot(a ? f.fx : 0, b ? f.fz : 0) < 0.45) { const w = Math.sin(f.wander) > 0 ? v : -v; if (!(a ? slide(w, 0) : slide(0, w))) f.wander += Math.PI; }   // round the end of a counter
  if (t.near < 0.72) { g.touch(f, 0.72); f.timer = 1.4; }
}
/** A January sale that never ended. Lashes out a bandage, and reels in whoever it catches. */
const REACH = 5.6;
function mummy(g: Game, f: Foe, dt: number) {
  if (settle(g, f, dt)) return; const t = g.target(f, 9);
  if (f.leap > 0) { f.leap -= dt; const h = g.standing().find(q => q.lifted === false && Math.hypot(q.x - f.x, q.z - f.z) < REACH + 0.6 && f.charging && q.safe <= 0.05); if (h) { const x = f.x - h.x, z = f.z - h.z, l = Math.hypot(x, z) || 1, v = 7.5 * dt; if (l > 0.8) { if (!g.blocked(h.x + x / l * v, h.z, h.y)) h.x += x / l * v; if (!g.blocked(h.x, h.z + z / l * v, h.y)) h.z += z / l * v; } } g.touch(f, 0.9); if (f.leap <= 0) f.charging = false; return; }
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.3) face(f, t.hero, t.near); if (f.warn <= 0) { const got = g.standing().some(h => { const x = h.x - f.x, z = h.z - f.z, along = x * f.fx + z * f.fz; return along > 0 && along < REACH && Math.abs(x * f.fz - z * f.fx) < 0.5 && Math.abs(h.y - f.y) < 0.7 && h.safe <= 0; }); f.charging = got; f.leap = got ? 0.75 : 0.3; f.timer = 2.8; g.emit('mummyLash', f, got ? 1 : 0); } return; }
  if (!t) { f.wander += dt * 0.5; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); } else face(f, t.hero, t.near); if (t && t.near < REACH - 0.4 && f.timer <= 0 && Math.abs(t.hero.y - f.y) < 0.7) { f.warn = 0.8; g.emit('mummyWind', f); return; }
  const v = (t ? 1.15 : 0.6) * dt; if (g.plain(f.x + f.fx * v, f.z, f.y)) f.x += f.fx * v; if (g.plain(f.x, f.z + f.fz * v, f.y)) f.z += f.fz * v; g.touch(f, 0.6);
}
/** Looking for a head. A shop dummy wearing one does not care who is watching. */
function hat(g: Game, f: Foe, dt: number) {
  f.wander += dt; if (f.on) { if (f.on.asleep) { f.on = undefined; return; } f.x = f.on.x; f.z = f.on.z; f.y = f.on.y + 1.95; return; }
  const free = g.foes.filter(q => q.kind === 'dummy' && !q.asleep && !g.foes.some(o => o.on === q) && Math.hypot(q.x - f.x, q.z - f.z) < 9).sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0], t = g.target({ ...f, y: f.y - 1 }, 9), goal: Point | undefined = f.timer > 0 ? undefined : free ? { x: free.x, y: free.y + 1.95, z: free.z } : t && { x: t.hero.x, y: t.hero.y + 0.8, z: t.hero.z };
  const x = goal ? goal.x - f.x : Math.cos(f.wander), z = goal ? goal.z - f.z : Math.sin(f.wander), l = Math.hypot(x, z) || 1, v = (goal ? 2.1 : 0.8) * dt; f.fx = x / l; f.fz = z / l; if (g.surface(f.x + f.fx * v, f.z, f.y) < f.y) f.x += f.fx * v; if (g.surface(f.x, f.z + f.fz * v, f.y) < f.y) f.z += f.fz * v; const high = goal ? goal.y + (l > 1.5 ? 0.7 : 0) : 1.9; f.y += Math.max(-2, Math.min(2, (high - f.y) * 3)) * dt;
  if (free && f.timer <= 0 && l < 0.3) { f.on = free; g.emit('hatOn', f); } else if (!free) { if (l < 2.5 && f.leap <= 0) { f.leap = 3; g.emit('hatFlap', f); } f.leap -= dt; g.touch({ ...f, y: f.y - 0.5 }, 0.55); }
}

// ---------- Reel 10 ----------
/** One pounce: how long it hangs in the air, and what pulls it down again. */
const POUNCE = 1.15, DRIFT = 9;
/** Hisses, then sails at you in a long slow arc and leaves a web where it comes down. Its shadow says where. */
function spider(g: Game, f: Foe, dt: number) {
  if (f.air) {
    const nx = f.x + f.fx * f.leap * dt, nz = f.z + f.fz * f.leap * dt; if (g.surface(nx, nz, f.y) <= f.y + STEP) { f.x = nx; f.z = nz; } f.vy -= DRIFT * dt; f.y += f.vy * dt; const floor = g.surface(f.x, f.z, f.y);
    if (f.vy < 0 && f.y <= floor && f.y > floor - 0.6) { f.y = floor; f.vy = 0; f.air = false; f.timer = 1.5; g.emit('spiderLand', f); g.moon!.spin(g, f); } else if (f.y < -5) { f.hp = 0; g.emit('plunge', { x: f.x, y: 0, z: f.z }); } g.touch(f, 0.7); return;
  }
  if (slide(g, f, dt)) return; const t = g.target(f, 9.5);
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; const floor = t ? g.surface(t.hero.x, t.hero.z, t.hero.y) : -Infinity; if (!t || floor === -Infinity) { f.timer = 0.5; return; } f.air = true; f.leap = t.near / POUNCE; f.vy = (floor - f.y + DRIFT * POUNCE * POUNCE / 2) / POUNCE; g.emit('spiderLeap', f); } g.touch(f, 0.65); return; }
  if (t) { face(f, t.hero, t.near); if (f.timer <= 0 && t.near > 1.6) { f.warn = 0.6; g.emit('spiderHiss', f); return; } } else { f.wander += dt * 0.8; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  const side = Math.sin(f.wander + g.time * 2) * 0.9, v = (t ? 1.9 : 0.9) * dt, x = (f.fx - f.fz * side) * v, z = (f.fz + f.fx * side) * v; if (g.plain(f.x + x, f.z, f.y)) f.x += x; else f.wander += 1; if (g.plain(f.x, f.z + z, f.y)) f.z += z; g.touch(f, 0.65);
}
/** Whatever hit it, or whatever it fired, is still pushing. True once it has left the ground for good. */
function slide(g: Game, f: Foe, dt: number) {
  if (Math.hypot(f.sx, f.sz) > 0.2) { const free = (x: number, z: number) => g.surface(x, z, f.y) <= f.y + STEP; if (free(f.x + f.sx * dt, f.z)) f.x += f.sx * dt; else f.sx = 0; if (free(f.x, f.z + f.sz * dt)) f.z += f.sz * dt; else f.sz = 0; const k = 1 - Math.min(1, 3 * dt); f.sx *= k; f.sz *= k; }
  const floor = g.surface(f.x, f.z, f.y); if (f.y - floor < 0.05) { f.vy = 0; return false; } f.vy -= 12 * dt; f.y = Math.max(floor, f.y + f.vy * dt); if (f.y < -5) { f.hp = 0; g.score += 150; g.emit('plunge', { x: f.x, y: 0, z: f.z }); } return true;
}
/** Takes aim, fires, and goes backwards. Has not worked out why the platoon keeps getting smaller. */
function trooper(g: Game, f: Foe, dt: number) {
  if (slide(g, f, dt)) { f.warn = 0; return; } const t = g.target(f, 9.5);
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.2) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.timer = 2.4; const dy = t ? Math.max(-0.5, Math.min(0.5, (t.hero.y - f.y) / t.near)) : 0; g.shots.push({ x: f.x + f.fx * 0.5, y: f.y + 0.6, z: f.z + f.fz * 0.5, vx: f.fx * 6.5, vy: dy * 6.5, vz: f.fz * 6.5, life: 2, enemy: true, power: 1, size: 0, kind: 'spit' }); f.sx -= f.fx * 8.5; f.sz -= f.fz * 8.5; g.emit('trooperShoot', f); } g.touch(f, 0.6); return; }
  if (t) { face(f, t.hero, t.near); if (f.timer <= 0) { f.warn = 0.65; g.emit('trooperAim', f); return; } } else { f.wander += dt * 0.6; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  const pull = t ? Math.max(-1.3, Math.min(1.5, t.near - 4.5)) : 0.8, side = t ? Math.sin(f.wander + g.time * 0.7) : 0, x = (f.fx * pull - f.fz * side) * dt, z = (f.fz * pull + f.fx * side) * dt; if (g.plain(f.x + x, f.z, f.y)) f.x += x; if (g.plain(f.x, f.z + z, f.y)) f.z += z; g.touch(f, 0.6);
}
/** A hole with a temper. Stand in its mouth and it spits you out, a long way up. From further off it throws rocks. asleep: too grand to throw things. leap: mouth still open. */
function crater(g: Game, f: Foe, dt: number) {
  f.leap -= dt; const inside = g.standing().filter(h => Math.hypot(h.x - f.x, h.z - f.z) < MOUTH && h.y < f.y + 0.4 && h.y > f.y - 0.4), t = g.target(f, 9); if (t) face(f, t.hero, t.near);
  if (f.charging) { f.warn -= dt; if (f.warn > 0) return; f.charging = false; f.warn = 0; f.leap = 0.7; f.timer = Math.max(f.timer, 1); for (const h of inside) { h.vy = SPIT; h.grounded = false; h.flung = true; h.coyote = h.buffer = 0; } g.emit('craterSpit', f); return; }
  if (inside.some(h => h.grounded) && f.leap <= 0) { f.charging = true; f.warn = 0.45; g.emit('craterPucker', f); return; }
  if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) { f.warn = 0; f.timer = 3.6; f.leap = 0.5; if (!t) return; const floor = g.groundAt(t.hero.x, t.hero.z, t.hero.y); if (floor > -Infinity) g.lob({ x: f.x, y: f.y + 0.3, z: f.z }, { x: t.hero.x, y: floor, z: t.hero.z }, 1.35); } return; }
  if (!f.asleep && t && t.near > 2 && f.timer <= 0) { f.warn = 0.7; g.emit('craterRock', f); }
}

// ---------- Reel 11 ----------
/** Out of its pod and out of patience. Shambles after you, and throws seeds over anything in between. asleep: still pretending. */
function pod(g: Game, f: Foe, dt: number) {
  if (f.asleep) { const t = g.target(f, 9); if (t) face(f, t.hero, t.near); return; } if (settle(g, f, dt)) return; const t = g.target(f, 10);
  if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.timer = 3; if (t) { const floor = g.groundAt(t.hero.x, t.hero.z, t.hero.y); if (floor > -Infinity) { g.lob({ x: f.x, y: f.y + 1.3, z: f.z }, { x: t.hero.x, y: floor, z: t.hero.z }, 1.05); g.emit('podThrow', f); } } } g.touch(f, 0.6); return; }
  if (t) { face(f, t.hero, t.near); if (f.timer <= 0 && t.near > 2.6) { f.warn = 0.55; g.emit('podWarn', f); return; } } else { f.wander += dt * 0.6; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  const sway = Math.sin(g.time * 3 + f.wander) * 0.5, v = (t ? 2.05 : 0.7) * dt, x = (f.fx - f.fz * sway) * v, z = (f.fz + f.fx * sway) * v; if (g.plain(f.x + x, f.z, f.y)) f.x += x; if (g.plain(f.x, f.z + z, f.y)) f.z += z; g.touch(f, 0.6);
}
/** Howls, then runs at you flat out. On ice it cannot stop, and has never learned. */
function hound(g: Game, f: Foe, dt: number) {
  const ice = () => g.icy(f.x, f.z); if (settle(g, f, dt)) { f.charging = false; f.x += f.fx * 3 * dt; f.z += f.fz * 3 * dt; return; } const t = g.target(f, 10);
  if (f.charging) {
    f.leap -= dt; const fast = f.leap > 0 ? 8.6 : Math.max(0, 8.6 + f.leap * 5.5), nx = f.x + f.fx * fast * dt, nz = f.z + f.fz * fast * dt; if (g.surface(nx + f.fx * 0.35, nz + f.fz * 0.35, f.y) > f.y + STEP) { f.charging = false; f.timer = 1.5; f.dazed = 0.9; g.emit('houndSkid', f); return; } f.x = nx; f.z = nz; g.touch(f, 0.7);
    if (f.leap <= 0 && (!ice() || fast < 0.4)) { f.charging = false; f.timer = 1.1 + Math.abs(Math.sin(f.wander)) * 0.8; } return;
  }
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.15) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.charging = true; f.leap = 0.5; g.emit('houndDash', f); } g.touch(f, 0.6); return; }
  if (t) { face(f, t.hero, t.near); if (f.timer <= 0 && t.near < 6.5 && Math.abs(t.hero.y - f.y) < 1.2) { f.warn = 0.6; g.emit('howl', f); return; } } else { f.wander += dt; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  const way = Math.sin(f.wander * 3) > 0 ? 1 : -1, pull = t ? Math.max(-2, Math.min(2.2, (t.near - 4.4) * 1.5)) : 1, side = t ? 2 * way : 0; let x = (f.fx * pull - f.fz * side) * dt, z = (f.fz * pull + f.fx * side) * dt; for (const o of g.foes) if (o !== f && o.kind === 'hound') { const d = Math.hypot(f.x - o.x, f.z - o.z); if (d < 1.2 && d > 0) { x += (f.x - o.x) / d * 2 * dt; z += (f.z - o.z) / d * 2 * dt; } }
  if (g.plain(f.x + x, f.z, f.y)) f.x += x; else f.wander += 1; if (g.plain(f.x, f.z + z, f.y)) f.z += z; g.touch(f, 0.6);
}
export const FLOP = 1.9;
/** A snowdrift, until you walk past it. Then it gets up. air: flat on its face, and easy to hurt. */
function drift(g: Game, f: Foe, dt: number) {
  if (f.asleep) { if (g.target(f, 2.7)) { f.asleep = false; f.timer = 0.9; g.emit('driftUp', f); } return; }
  if (f.air) { if (f.timer <= 0) { f.air = false; f.timer = 0.9; } return; } const t = g.target(f, 11);
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.35) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.air = true; f.timer = 1.7; const p = { x: f.x + f.fx * 1.3, y: f.y, z: f.z + f.fz * 1.3 }; g.emit('driftFlop', p); for (const h of g.standing()) if (Math.hypot(h.x - p.x, h.z - p.z) < FLOP && Math.abs(h.y - f.y) < 0.7) g.hurt(h, h.x - p.x + 0.01, h.z - p.z); } return; }
  if (t) { face(f, t.hero, t.near); if (t.near < 2.5 && f.timer <= 0) { f.warn = 0.85; g.emit('driftWarn', f); return; } } else { f.wander += dt * 0.4; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); }
  const v = (t ? 1.35 : 0.5) * dt; if (g.plain(f.x + f.fx * v, f.z, f.y)) f.x += f.fx * v; if (g.plain(f.x, f.z + f.fz * v, f.y)) f.z += f.fz * v; g.touch(f, 0.85);
}

// ---------- Reel 12 ----------
/** Floor that something on small wheels or small feet would cross on purpose. */
const street = (g: Game, x: number, z: number) => g.plain(x, z, 0) && !g.city?.touching(x, z, 0, 0.45);
/** A tank, about knee high. Trundles, swings its turret round, and fires low enough to jump. */
function tread(g: Game, f: Foe, dt: number) {
  const t = g.target(f, 9), bump = () => { if (g.standing().every(h => h.vy > -1)) g.touch(f, 0.55); };   // somebody coming down on it from above has the better of the argument
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.2) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.timer = 2.6; g.shots.push({ x: f.x + f.fx * 0.6, y: f.y + 0.34, z: f.z + f.fz * 0.6, vx: f.fx * 6.4, vy: 0, vz: f.fz * 6.4, life: 1.8, enemy: true, power: 1, size: 0, kind: 'spit' }); g.emit('treadShoot', f); } bump(); return; }
  if (t) { face(f, t.hero, t.near); if (f.timer <= 0) { f.warn = 0.7; g.emit('treadAim', f); return; } }
  f.leap -= dt; const go = (a: number) => [Math.cos(a), Math.sin(a)] as const, clear = (a: number) => { const [x, z] = go(a); return street(g, f.x + x * 0.7, f.z + z * 0.7); };
  if (f.leap <= 0 || !clear(f.sx)) { const all = [0, 1, 2, 3].map(i => i * Math.PI / 2).filter(clear), want = t ? Math.atan2(f.fz, f.fx) + (t.near < 3 ? Math.PI : 0) : f.wander++ * 1.7; all.sort((a, b) => Math.cos(b - want) - Math.cos(a - want)); if (all.length) f.sx = all[Math.abs(Math.sin(f.wander + g.time)) > 0.75 && all[1] !== undefined ? 1 : 0]; f.leap = 1.1; }
  const [x, z] = go(f.sx), v = 1.5 * dt; if (street(g, f.x + x * v, f.z)) f.x += x * v; if (street(g, f.x, f.z + z * v)) f.z += z * v; bump();
}
export const ROPE = 2.7;
/** Two dozen very brave men, one inch tall. They cannot hurt you. They can tie your bootlaces to the town hall. */
function army(g: Game, f: Foe, dt: number) {
  const t = g.target(f, 9); if (f.warn > 0) { f.warn -= dt; if (t) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.timer = 4; g.emit('rope', f); for (const h of g.standing()) if (Math.hypot(h.x - f.x, h.z - f.z) < ROPE && h.y < 0.5 && h.grounded && h.safe <= 0 && h.dash <= 0) { h.tied = TIED; g.emit('tied', h); } } return; }
  if (!t) { f.wander += dt * 0.6; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); } else { face(f, t.hero, t.near); if (f.timer <= 0 && t.near < ROPE - 0.4 && t.hero.y < 0.8) { f.warn = 0.75; g.emit('ropeWarn', f); return; } }
  const busy = g.standing().some(h => h.tied > 0), v = (t ? t.near < 1.6 || busy ? 0 : 1.9 : 0.7) * dt; if (street(g, f.x + f.fx * v, f.z)) f.x += f.fx * v; if (street(g, f.x, f.z + f.fz * v)) f.z += f.fz * v;
}
export const CEILING = 2.5;
/** A biplane. Circles, engine note climbs, then one long straight run with bombs. Does not always look where it is going. */
function plane(g: Game, f: Foe, dt: number) {
  const t = g.target({ ...f, y: f.y - 2 }, 12), over = (x: number, z: number) => { const top = g.surface(x, z, f.y); return top > f.y - 0.2 && top < 9; };   // it can thread the pylons. It cannot thread a tower
  if (f.charging) { f.leap -= dt; f.x += f.fx * 6.2 * dt; f.z += f.fz * 6.2 * dt; if (over(f.x, f.z)) { g.city?.hit(g, Math.floor(f.x), Math.floor(f.z), 6, f); g.damage(f, 9); return; } if (f.leap < f.sx) { f.sx -= 0.32; const floor = g.groundAt(f.x, f.z, f.y); if (floor > -Infinity) g.lob(f, { x: f.x + f.fx * 1.3, y: 0, z: f.z + f.fz * 1.3 }, 0.8); } if (f.leap <= 0) { f.charging = false; f.timer = 2.6; } return; }
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.25) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.charging = true; f.leap = 1.7; f.sx = 1.35; g.emit('planeDive', f); } return; }
  f.wander += dt; const cx = t ? t.hero.x : f.hx, cz = t ? t.hero.z : f.hz, dx = f.x - cx, dz = f.z - cz, l = Math.hypot(dx, dz) || 1, pull = Math.max(-1, Math.min(1, 4.8 - l)); f.fx = (dx * pull - dz) / l; f.fz = (dz * pull + dx) / l; const n = Math.hypot(f.fx, f.fz) || 1; f.fx /= n; f.fz /= n;
  const x = f.x + f.fx * 3.2 * dt, z = f.z + f.fz * 3.2 * dt; if (!over(x, z)) { f.x = x; f.z = z; f.y += (CEILING + Math.sin(f.wander * 2) * 0.15 - f.y) * Math.min(1, dt * 2); } else f.y = Math.min(4.2, f.y + dt * 4); if (t && f.timer <= 0 && l < 7) { f.warn = 0.8; g.emit('planeWarn', f); }
}
// ---------- Reel 13 ----------
/** How high an usher hangs about, how fast one comes down the aisle, and how long it takes to get its breath back. */
export const HANG = 1.7, AISLE = 13, PUFFED = 1.5;
/** Hangs about, shines its torch on you, follows you with it, and then shows you to your seat. asleep: getting its breath back on the carpet. */
function usher(g: Game, f: Foe, dt: number) {
  const floor = Math.max(0, g.surface(f.x, f.z, f.y)), t = g.target({ ...f, y: floor + 0.4 }, 11), over = (x: number, z: number) => g.surface(x, z, 9) > floor + 1.3;
  if (f.asleep) { f.y = floor + 0.55; f.leap -= dt; if (f.leap <= 0) { f.asleep = false; f.timer = 1.1; } return; }
  if (f.charging) { f.leap -= dt; f.y += (floor + 0.7 - f.y) * Math.min(1, dt * 9); const x = f.x + f.fx * AISLE * dt, z = f.z + f.fz * AISLE * dt; if (over(x, z) || f.leap <= 0) { f.charging = false; f.asleep = true; f.leap = PUFFED; g.emit('usherLand', f); return; } f.x = x; f.z = z; g.touch(f, 0.75); return; }
  f.y += (floor + HANG + Math.sin(g.time * 2.4 + f.wander) * 0.15 - f.y) * Math.min(1, dt * 4);
  if (f.warn > 0) { f.warn -= dt; if (t && f.warn > 0.16) face(f, t.hero, t.near); if (f.warn <= 0) { f.warn = 0; f.charging = true; f.leap = 0.72; g.emit('usherDive', f); } return; }
  if (!t) { f.wander += dt * 0.7; f.fx = Math.cos(f.wander); f.fz = Math.sin(f.wander); } else { face(f, t.hero, t.near); if (f.timer <= 0 && t.near < 7.5) { f.warn = 0.8; g.emit('usherWarn', f); return; } }
  const pull = t ? Math.max(-2, Math.min(2.6, (t.near - 5) * 1.4)) : 1.2, side = t ? Math.sin(g.time * 0.8 + f.wander) * 1.8 : 0, x = (f.fx * pull - f.fz * side) * dt, z = (f.fz * pull + f.fx * side) * dt; if (!over(f.x + x, f.z)) f.x += x; if (!over(f.x, f.z + z)) f.z += z;
}

// hp climbs from reel to reel, because the guns do too: what takes three good shots in Reel 1 takes about ten by the end. gauge.ts measures it.
export const FOES: Record<FoeKind, Nature> = {
  usher: { hp: 10, tall: 0.9, score: 350, flies: true, dies: 'boom', move: usher },
  tread: { hp: 6, tall: 0.8, score: 100, dies: 'boom', move: tread },
  army: { hp: 8, tall: 0.6, score: 150, dies: 'scatter', move: army },
  plane: { hp: 5, tall: 0.6, score: 200, flies: true, dies: 'planeDown', move: plane },
  pod: { hp: 5, tall: 1.4, score: 150, dies: 'podBurst', move: pod },
  hound: { hp: 5, tall: 1, score: 100, dies: 'houndDies', move: hound },
  drift: { hp: 18, tall: 1.7, score: 250, dies: 'driftDies', move: drift },
  spider: { hp: 6, tall: 1, score: 100, dies: 'squish', move: spider },
  trooper: { hp: 9, tall: 1.4, score: 150, dies: 'helmetPop', move: trooper },
  crater: { hp: 99, tall: 0.3, score: 0, dies: 'poof', move: crater },
  robot: { hp: 3, tall: 1.4, score: 100, dies: 'boom', move: robot },
  trolley: { hp: 2, tall: 1.1, score: 150, dies: 'boom', move: trolley },
  drone: { hp: 2, tall: 0.6, score: 200, flies: true, dies: 'boom', move: drone },
  greebly: { hp: 1, tall: 1, score: 50, dies: 'splat', move: greebly },
  mower: { hp: 4, tall: 0.9, score: 200, dies: 'boom', move: mower, armoured: (m, s) => !m.air && s.vx * m.fx + s.vz * m.fz < -0.35 * Math.hypot(s.vx, s.vz) },
  ant: { hp: 3, tall: 1.1, score: 100, dies: 'squish', move: ant },
  scorpion: { hp: 5, tall: 1.4, score: 250, dies: 'squish', move: scorpion },
  weed: { hp: 1, tall: 1.2, score: 25, dies: 'poof', move: weed },
  gill: { hp: 5, tall: 1.3, score: 150, dies: 'splat', move: gill },
  lily: { hp: 4, tall: 1.2, score: 200, dies: 'squish', move: lily, armoured: f => !f.charging && f.warn <= 0 },
  leech: { hp: 1, tall: 0.8, score: 50, dies: 'pop', move: leech },
  stitch: { hp: 9, tall: 1.5, score: 200, dies: 'unstitch', move: stitch },
  bat: { hp: 2, tall: 0.6, score: 100, flies: true, dies: 'splat', move: bat },
  brain: { hp: 5, tall: 1.2, score: 250, dies: 'shatter', move: brain },
  blob: { hp: 6, tall: 1.2, score: 60, dies: 'blobSplit', move: blob },
  greaser: { hp: 6, tall: 1.4, score: 200, dies: 'splat', move: greaser },
  jukebox: { hp: 14, tall: 1.6, score: 350, dies: 'jukeDie', move: jukebox },
  raptor: { hp: 7, tall: 1.2, score: 150, dies: 'splat', move: raptor },
  ptero: { hp: 4, tall: 0.6, score: 200, flies: true, dies: 'splat', move: ptero },
  tank: { hp: 99, tall: 1.2, score: 0, dies: 'boom', move: tank },
  balloon: { hp: 1, tall: 0.7, score: 100, flies: true, dies: 'pop2', move: balloon },
  wax: { hp: 8, tall: 1.4, score: 250, dies: 'waxMelt', move: wax },
  horse: { hp: 8, tall: 1.3, score: 200, dies: 'boom', move: horse },
  dummy: { hp: 99, tall: 1.6, score: 0, dies: 'clang', move: dummy },
  mummy: { hp: 10, tall: 1.5, score: 250, dies: 'unwrap', move: mummy },
  hat: { hp: 3, tall: 0.6, score: 150, flies: true, dies: 'hatPop', move: hat },
  scout: { hp: 3, tall: 0.6, score: 150, flies: true, dies: 'boom', move: scout },
};
