import '@fontsource/bangers/latin-400.css'; import '@fontsource/anton/latin-400.css'; import '@fontsource/comic-neue/latin-700.css'; import '@fontsource/old-standard-tt/latin-400.css'; import '@fontsource/old-standard-tt/latin-700.css';
import './style.css';
import { $, action, hire, casting, castTwo, clueUp, drawCastingHint, drawCountIn, drawHud, nudge, openCasting, openTitle, readClue, say, sceneCard, setLead, setupDoors, setupMenus, setupTitle, setupWall, showComic, drawRide, showReview, showRidden, showTitle, talk, warmPages } from './hud';
import { serials, type Serial } from './chase';
import { Chase, type RideEvent } from './chase/rules';
import { ChaseStage } from './chase/stage';
import { apply, helping, pace } from './comfort';
import { heroSays, monsterSays } from './cries';
import { HERO_NAMES, type HeroName } from './heroes';
import { dropTaps, isTouch, padTaps, pointer, readIntents, setupInput } from './input';
import { arrived, COMPANY, loadCast } from './library';
import { REELS } from './reels';
import { LESSON } from './reels/moon';
import type { Line } from './level';
import { Game, type EventName, type Foe } from './sim';
import { cueUp, hum, play, playMusic, startSound, sting, stopMusic } from './sound';
import { View } from './view';

const canvas = document.querySelector('canvas')!;
const fail = (msg: string) => { const e = $('error'); e.hidden = false; e.textContent = `The game stopped: ${msg}`; };
addEventListener('error', e => fail(e.message)); addEventListener('unhandledrejection', e => fail(String(e.reason)));

const TITLES = ['Scene 1', 'Scene 2', 'Scene 3', 'Finale'];
let reel = REELS[0], scene = 0, running = false, paused = false, hold = 0, /** Beats of the three, two, one still to go. */ count = 0;
let guns = [1, 1], total = { crew: 0, takes: 0, time: 0, score: 0 };
let game = new Game(reel.scenes[0], ['jet']);
/** Valves Vivian has already remarked on in this scene. Nought is the first gap too wide to jump. */ const told = new Set<number>();
const SHOUTS: Partial<Record<EventName, string>> = { lever: 'CLUNK!', free: 'FREED!', fall: 'AIEEE!', down: 'CUT!', revive: 'BACK IN SHOT!', stun: 'BULLSEYE!', bossDown: 'TIMBER!', flat: 'IT’S FAKE!', toss: 'OVERBOARD!' };

/** Vivian stops the picture the first time you shoot one of our own. After that you have been told. */
const CEASE_FIRE: Line[] = [['vivian', 'CEASE FIRE! That’s one of OURS! You can’t kill the crew, they’re union. But shoot one and they faint, and nobody can untie them for FIVE SECONDS.'], ['hero', { jet: 'They walked into my close-up.', rosa: 'I said sorry! With my FIST, but I said it.', arjun: 'In my defence, they were standing very suspiciously.', chip: 'I never hit what I’m aiming at. Ask anybody.', eight: 'I will fill in the accident book.' }]]; let warned = false;
/** Goes up whenever we go somewhere else, so that anything still on its way to the last place never arrives. */
let visit = 0; const ifStillHere = (f: () => void) => { const v = visit; return () => { if (v === visit) f(); }; };
/** Out, from anywhere, to the front of the house. */
function leave() { visit++; leaveRide(); running = false; hums(false); for (const n of ['rocket', 'burn', 'rayHum', 'thunder'] as const) hum(n, 0); stopMusic(); document.body.classList.remove('playing'); showTitle(); }

function openScene(i: number) {
visit++; leaveRide(); countFrom(0); scene = i; told.clear(); const l = reel.scenes[i]; game = new Game(l, game.cast, guns); view.load(game, reel); sceneCard(TITLES[i], l.def.name, 1); talk(l.def.opening); void playMusic(reel.cues[i]); if (i < reel.scenes.length - 1) cueUp(reel.cues[i + 1]); hold = 1.5; running = true; document.body.classList.add('playing');
}
/** Every reel and every chase starts with three, two, one, once Vivian has been read. Scenes inside a reel, and second takes, just get the clapperboard. */
const BEAT = 0.8; function countFrom(n: number) { count = n; drawCountIn(0); }
function countIn(dt: number) { const was = Math.ceil(count), first = count === 3; count = Math.max(0, count - dt / BEAT); drawCountIn(count); if (count === 0) { dropTaps(); play('take'); say('ACTION!'); } else if (first || Math.ceil(count) < was) play('leader', 0, 0, Math.ceil(count)); }
/** The rules only move when nobody is waiting for anything. */
const rolling = () => running && !paused && hold <= 0 && count <= 0;
function startReel(n: number, from: number, fresh = true) { reel = REELS[n]; if (fresh) guns = [1, 1]; total = { crew: 0, takes: 0, time: 0, score: 0 }; const roll = () => { openScene(from); countFrom(3); }; if (arrived(reel.cast)) { roll(); return; } $('waking').hidden = false; void loadCast(reel.cast).then(ifStillHere(() => { $('waking').hidden = true; roll(); })); }
/** The comic page, then scene one. */
function present(n: number, fresh = true) { const r = REELS[n]; void loadCast(r.cast); document.body.classList.remove('playing'); cueUp('panel0', 'panel1', 'panel2', 'zorvane', 'cut', r.cues[0]); void playMusic('title'); recast(() => { warmPages(r); showComic(r, `Reel ${n + 1}`, () => startReel(n, 0, fresh)); }); }
// ---------- The rocket bike ----------
let ride: { n: number; serial: Serial; rules: Chase; stage: ChaseStage; over: boolean } | null = null;
const BIKE_SHOUTS: Partial<Record<RideEvent, string>> = { bikeFall: 'MIND THE GAP!', down: 'CUT!' };
function presentRide(n: number) { const serial = serials[n]; void loadCast(serial.cast); document.body.classList.remove('playing'); cueUp('panel0', 'panel1', 'zorvane', 'cut', serial.cue); void playMusic('title'); recast(() => { warmPages(serial); showComic(serial, serial.chapter, () => startRide(n)); }); }
function startRide(n: number) {
  const serial = serials[n];
  if (!arrived(serial.cast)) { $('waking').hidden = false; void loadCast(serial.cast).then(ifStillHere(() => { $('waking').hidden = true; startRide(n); })); return; }
  visit++; leaveRide(); const rules = new Chase([...game.cast], serial.course); ride = { n, serial, rules, stage: new ChaseStage(view, rules), over: false }; running = true; hold = 1.5; countFrom(3); document.body.classList.add('playing', 'riding'); $('bHover').textContent = 'Boost'; sceneCard(serial.chapter, serial.title.join(' '), 1); talk(serial.lines[0]); void playMusic(serial.cue);
}
function leaveRide() { if (!ride) return; ride.stage.dispose(); ride = null; document.body.classList.remove('riding'); setLead(game.cast[0]); }
/** One frame of the chase: rules, then noises and words, then the picture. */
function rideOn(dt: number) {
  const { n: chapter, serial, rules, stage } = ride!;
  if (hold > 0) hold -= paused ? 0 : dt; else if (count > 0) { if (!paused) countIn(dt); }
  else if (running && !paused) { owed += dt; if (owed >= DT) { const its = readIntents(rules.cast.length, () => ({ x: 0, z: -1 })); if (isTouch) its[0].fire = true; /* two thumbs: one steers, one jumps */ rules.helping = helping(); while (owed >= DT) { rules.step(DT, its); owed -= DT; } } }
  for (const n of rules.notes) {
    if (n.name !== 'act') { const [pan, far] = stage.hear(n), said = !!n.foe && monsterSays(n.foe, !!n.dead, pan, far); play(n.name, pan, far, n.n || 1, said ? .5 : 1); heroSays(n.name, rules.cast[0], 0, 0); } stage.event(n); if (BIKE_SHOUTS[n.name]) say(BIKE_SHOUTS[n.name]!); if (n.name === 'down') void sting('cut'); if (n.name === 'act') { say(rules.course.acts[n.n].name.toUpperCase() + '!'); talk(serial.lines[n.n]); } if (n.name === 'take') { sceneCard(serial.chapter, rules.course.acts[rules.act].name, rules.take); talk(serial.again); hold = 1.1; } if (n.name === 'shipIn' || n.name === 'wheelIn' || n.name === 'shearsIn') talk(serial.enter); if (n.name === 'shipFlee' || n.name === 'wheelDown' || n.name === 'shearsDown') talk(serial.beaten);
    if (n.name === 'win' && !ride!.over) { ride!.over = true; running = false; say(serial.out); void sting('clear'); stopMusic(); setTimeout(ifStillHere(() => { document.body.classList.remove('playing'); void playMusic('credits'); showRidden(serial, { hits: rules.hits, takes: rules.take, tickets: rules.tickets, of: rules.course.items.filter(q => q.kind === 't' || q.kind === 'T').length, beaten: rules.villain?.hp === 0, time: rules.time, score: rules.score }, () => startRide(chapter), serial.after + 1 < REELS.length ? { text: 'Next reel', go: () => { leaveRide(); present(serial.after + 1, false); } } : null); }), 2200); }
  }
  rules.notes.length = 0; const live = rolling(); hum('rocket', live ? 1 : 0); hum('burn', live && rules.boost > 0 ? 1 : 0); hum('rayHum', live && (rules.ship?.ray.on ?? 0) > 0 ? 1 : 0); hum('thunder', live && rules.wheel && rules.wheel.hp > 0 ? .3 + rules.wheel.near * .7 : 0); if (!paused) { stage.draw(dt); drawRide(serial, rules); }
}
/** The casting screen. Whoever is chosen is in the picture from the next scene on. */
function recast(then: () => void) { running = false; document.body.classList.remove('playing'); openCasting(game.cast, cast => { setCast(cast); then(); }); }
function setCast(cast: HeroName[]) { game = new Game(reel.scenes[scene], cast, guns); setLead(cast[0]); }
function wrapScene() {
  total.crew += game.crew.filter(c => c.free).length; total.takes += game.take; total.time += game.time; total.score += game.score; guns = [game.heroes[0].gun, game.heroes[1]?.gun ?? 1]; running = false;
  void sting('clear');
  if (scene < reel.scenes.length - 1) { say('CUT! PRINT IT!'); setTimeout(ifStillHere(() => openScene(scene + 1)), 1100); return; }
  const n = REELS.indexOf(reel); say('THAT’S A WRAP!'); stopMusic(); setTimeout(ifStillHere(() => { document.body.classList.remove('playing'); void playMusic('credits'); showReview(reel, n + 1, total, () => startReel(n, 0), serials.some(q => q.after === n) ? { text: 'To the rocket bike!', go: () => presentRide(serials.findIndex(q => q.after === n)) } : n + 1 < REELS.length ? { text: 'Next reel', go: () => present(n + 1, false) } : reel.ending ? { text: 'See how it ends', go: theEnd } : null); }), 3200);
}
/** The last page of all, and then the front door. */
function theEnd() { document.body.classList.remove('playing'); showComic(reel.ending!, 'The last page', leave, 'Back to the title'); }
function handleEvents() {
  for (const e of game.events) {
    const [pan, far] = view.hear(e), said = !!e.foe && monsterSays(e.foe, !!e.dead, pan, far); play(e.name, pan, far, e.n, said ? .5 : 1); if (e.hero) heroSays(e.name, e.hero, pan, far); view.onEvent(e);
    if (e.name === 'down') void sting('cut');
    if (e.name === 'faint' && !warned) { warned = true; talk(CEASE_FIRE); }
    if (e.name === 'take') { view.load(game, reel); /* a new take has a new boss: draw that one, not the last one */ sceneCard(TITLES[scene], reel.scenes[scene].def.name, game.take); hold = 1.1; } else if (SHOUTS[e.name]) say(SHOUTS[e.name]!);
    if (e.name === 'lever' && !game.boss) talk(reel.scenes[scene].def.levers[e.n] ?? []);
    if (e.name === 'valve' && !game.boss && !told.has(e.n)) { told.add(e.n); talk(reel.scenes[scene].def.levers[e.n]); }
    if (e.name === 'recover') talk(reel.taunts[game.boss!.phase]);
    if (e.name === 'bossDown') { talk(reel.last); if (reel.notice) hire(); }
    if (e.name === 'win') wrapScene();
  }
  game.events.length = 0;
}

/** The sounds that carry on while something does: rocket pack, hovering lamps, a charging trolley. */
function hums(live: boolean) {
  const h = live ? game.heroes.find(q => q.hovering && !q.down) : undefined; hum('hover', h ? 1 : 0, h ? view.hear(h)[0] : 0);
  const up = live ? game.heroes.find(q => q.lifted && !q.down) : undefined; hum('beam', up ? 1 : 0, up ? view.hear(up)[0] : 0);
  hum('rain', live && view.lights.raining ? 1 : 0); hum('coil', live && game.storm?.bolts.length ? .8 : 0); hum('lapping', live && game.tide ? 1 : 0); hum('bubble', live && game.ooze ? .7 : 0); hum('torrent', live && game.tide?.moving ? 1 : 0);
  hum('rayHum', live && game.boss?.burning ? 1 : 0);
  for (const [name, on] of [['drone', (f: Foe) => f.kind === 'drone'], ['trolley', (f: Foe) => f.kind === 'trolley' && f.charging && f.vy === 0], ['mower', (f: Foe) => f.kind === 'mower' && !f.air], ['scout', (f: Foe) => f.kind === 'scout'], ['thunder', (f: Foe) => f.kind === 'tank' && f.charging], ['bopper', (f: Foe) => f.kind === 'jukebox' && f.ice <= 0], ['skitter', (f: Foe) => f.kind === 'ant' && !f.asleep]] as const) { let best = 0, pan = 0; if (live) for (const f of game.foes) if (on(f)) { const [p, far] = view.hear(f), v = 1 - far; if (v > best) { best = v; pan = p; } } hum(name, best, pan); }
}

apply(); const view = new View(canvas); setupInput(canvas);
setupMenus(p => { paused = p; }, (n, i) => startReel(n, i), () => recast(() => ride ? startRide(ride.n) : openScene(scene)), n => startRide(n), REELS);
setupWall(REELS); setupDoors(leave); $('action').onclick = action; setupTitle(REELS, n => { startSound(); present(n); }, n => { startSound(); presentRide(n); });
warmPages(REELS[0]); void Promise.all([loadCast(COMPANY, p => { $('bar').style.width = `${p * 100}%`; }), document.fonts.load('40px Bangers')]).then(openTitle);

const DT = 1 / 60; let last = performance.now(), owed = 0;
function frame(now: number) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000) * pace(); last = now; const pad = padTaps();
  if (casting.open) { drawCastingHint(); if (pad.start) castTwo(); if (pad.left) nudge(-1); if (pad.right) nudge(1); if (pad.a) action(); return; }
  if (!document.body.classList.contains('playing')) return;
  if (running && pad.start && game.cast.length === 1) { game.addPlayer(HERO_NAMES.find(n => n !== game.cast[0])!); say('PLAYER 2!'); if (ride) startRide(ride.n); }
  // Vivian has something to say: everything stops until it has been read, then there is a breath before it starts again
  if (running && !paused && hold <= 0 && clueUp()) { if (pad.a) readClue(); if (!clueUp() && count === 0) hold = .4; hums(false); for (const n of ['rocket', 'burn', 'rayHum', 'thunder'] as const) hum(n, 0); return; }
  if (ride) { rideOn(dt); return; }
  if (hold > 0) hold -= paused ? 0 : dt; else if (count > 0) { if (!paused) countIn(dt); }
  else if (running && !paused) {
    owed += dt;
    if (owed >= DT) { const intents = readIntents(game.heroes.length, () => view.aimFrom(game.heroes[0], pointer.x, pointer.y)); game.helping = helping(); while (owed >= DT) { game.step(DT, intents); owed -= DT; } }
    handleEvents(); if (scene === 0 && !told.has(0) && game.heroes.some(h => game.moon?.leap(h))) { told.add(0); talk(LESSON); }
  }
  hums(rolling()); if (rolling() && view.lights.thunder()) play('strike', Math.random() - .5, .82);
  if (!paused) { view.draw(dt); drawHud(game, reel, running ? total.crew : total.crew - game.crew.filter(c => c.free).length, running ? total.score : total.score - game.score); }
}
requestAnimationFrame(frame);
if (location.hash === '#probe') Object.assign(window, { probe: { get game() { return game; }, open: startReel, scenes: (n: number) => REELS[n].scenes.length, wrap: wrapScene, view, cast: setCast, ride: (n = 0) => startRide(n), get bike() { return ride; }, read: () => { readClue(true); countFrom(0); } } });
