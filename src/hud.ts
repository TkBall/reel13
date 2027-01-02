// Words and pages over the game: hearts, subtitles, comic page, scene cards, pause menu and the newspaper.
import type { Line, Speaker } from './level';
import { BIOS, fill, own, starring } from './cast';
import { HERO_NAMES, type HeroName } from './heroes';
import type { Panel, Reel, Result } from './reel';
import { MAX_HEARTS, type Game, type Hero } from './sim';
import { COUNT } from './films';
import { isTouch, padConnected } from './input';
import type { Ridden } from './chase';
import { serials, type Serial } from './chase';
import type { Chase } from './chase/rules';
import { PERKS } from './scenery';
import { PERK_LOOK } from './wreckage';
import { memory } from './memory';
import { award, starOf } from './wall';
import { COMFORTS, comfort, setComfort } from './comfort';
import { cry, hush, play, setVolume, sting, volume, type Sting } from './sound';

export const $ = (id: string) => { const e = document.getElementById(id); if (!e) throw new Error(`Missing #${id}`); return e; };
const set = (id: string, text: string) => { const e = $(id); if (e.textContent !== text) e.textContent = text; };

const image = (src: string, alt: string) => { const i = new Image(); i.src = src; i.alt = alt; i.decoding = 'async'; return i; };
const picture = (name: string, alt = '') => image(`page/${name}.webp`, alt);
/** The small portraits travel inside the game file: they are always needed, and there are many of them. */
const PORTRAITS = import.meta.glob<string>('./faces/*.webp', { eager: true, query: '?inline', import: 'default' });
const portrait = (name: string) => { const src = PORTRAITS[`./faces/${name}.webp`]; if (!src) throw new Error(`No portrait called ${name}`); return image(src, ''); };
/** Who player one is. Lines, pictures and the newspaper all follow. */
let lead: HeroName = 'jet'; export const setLead = (who: HeroName) => { lead = who; $('bHover').textContent = BIOS[who].button; };
const artOf = (p: Panel) => p.starring ? starring(p.art, lead) : p.art;
type Poster = Pick<Reel, 'title' | 'tagline' | 'splash' | 'panels'>;
const splash = (r: Poster): HTMLElement => { const p = document.createElement('picture'), s = document.createElement('source'); s.media = '(orientation: portrait)'; s.srcset = `page/${starring(r.splash.wide, lead)}.webp`; p.append(s, picture(starring(r.splash.tall, lead), fill(r.splash.alt, lead))); return p; };
const poster = (r: Poster) => `<h2${r.title[1].length > 14 ? ' class="long"' : ''}>${r.title[0]} <b>${r.title[1]}</b></h2><p class="tag">${r.tagline}</p>`;
/** Fetches a reel's printed pages ahead of time so panels slam in without a pause. */
export function warmPages(r: Poster) { for (const p of r.panels) picture(artOf(p)); splash(r); }

/** A picture that moves for ever, like the end of the film. People who prefer less motion get a still. */
function loop(name: string) { const p = document.createElement('picture'), s = document.createElement('source'); s.media = '(prefers-reduced-motion: reduce)'; s.srcset = `page/${name}still.webp`; p.append(s, picture(name)); return p; }
/** The comic page: panels slam in one per tap, then the last tap starts the reel. */
export function showComic(reel: Poster, label: string, done: () => void, last = 'Roll camera!') {
  const page = $('comic'), grid = $('panels'); page.hidden = false; let shown = 0; grid.classList.toggle('duo', reel.panels.length === 2);
  const art = [splash(reel), ...reel.panels.map(p => p.loop ? loop(p.art) : picture(artOf(p)))], STINGS: Sting[] = ['panel0', ...reel.panels.map(p => p.sting)];
  grid.replaceChildren(...art.map((c, i) => {
    const f = document.createElement('figure'), p = reel.panels[i - 1]; f.className = `p${i}${p?.loop ? ' loop' : ''}`; f.append(c);
    if (i === 0) f.insertAdjacentHTML('beforeend', `${poster(reel)}<span class="reel">${label}</span>`);
    if (p?.caption) { const e = document.createElement('p'); e.className = 'cap'; e.textContent = own(p.caption, lead); f.append(e); } if (p?.speech) { const e = document.createElement('p'); e.className = 'say'; e.textContent = own(p.speech, lead); f.append(e); }
    return f;
  }));
  const turn = () => { if (shown < art.length) { void sting(STINGS[shown]); grid.children[shown++].classList.add('in'); set('turn', shown === art.length ? last : 'Next panel'); } else finish(); }; (page.querySelector('.out') as HTMLElement).hidden = reel.panels.length > 0 && last !== 'Roll camera!';
  const finish = () => { page.hidden = true; done(); };
  $('turn').onclick = e => { e.stopPropagation(); turn(); }; grid.onclick = turn; $('skip').onclick = finish; turn();
}

// ---------- Subtitles ----------
let queue: Line[] = [], until = 0, sung = 0;
const faceOf = (s: Speaker) => s === 'understudy' ? starring('face-understudy', lead) : `face-${s === 'hero' ? lead : s}`;
const NAMES: Record<Speaker, string> = { zorvane: 'Emperor Zorvane', vivian: 'Vivian, in the ducts', hero: '', foreman: 'The Foreman', blorp: 'Admiral Blorp', queen: 'Queen Megatherma', gilbert: 'Old Gilbert', brayne: 'Baroness Brayne', dessert: 'The Big Dessert', regina: 'Tyrannosaurus Regina', grin: 'Mr. Grin', manager: 'The Floor Manager', selenia: 'Queen Selenia', understudy: 'The Understudy', dolores: 'Dolores DeVane', splice: 'Madame Splice' };
/** Vivian knows things. The first time she says one, the picture stops until somebody has read it. Whatever led up to it goes on the same card; the banter afterwards is only subtitles. */
let clue: Line[] = [], clueOpen = false, clueSince = 0; const heard = new Set<Line>();
export function talk(lines: Line[]) { const last = Math.max(0, ...lines.map((l, i) => l[0] === 'vivian' && !heard.has(l) ? i + 1 : 0)); clue = lines.slice(0, last); queue = lines.slice(last); until = 0; clueOpen = false; $('clue').hidden = true; }
/** Puts the card up if there is one waiting. True while it is there. */
export function clueUp() {
  if (clueOpen || !clue.length) return clueOpen; clueOpen = true; clueSince = performance.now(); for (const l of clue) heard.add(l); $('talk').hidden = true; play('take');
  $('clueLines').replaceChildren(...clue.map(([who, words]) => { const row = document.createElement('div'), f = document.createElement('div'), t = document.createElement('p'), n = document.createElement('b'); row.className = who; n.textContent = who === 'hero' ? BIOS[lead].name : NAMES[who]; t.append(n, own(words, lead)); f.append(portrait(faceOf(who))); row.append(f, t); return row; })); const all = $('clue'), card = all.firstElementChild as HTMLElement; all.hidden = false; card.style.zoom = '1'; card.style.animation = 'none';   /* measured standing still, not on its way in */
  for (let k = .95; all.scrollHeight > all.clientHeight && k > .7; k -= .05) card.style.zoom = `${k}`;   /* the longest ones shrink a little on the smallest screens */
  card.style.animation = ''; return true;
}
/** Not in the first moment: that tap was meant for the game. */
export function readClue(sure = false) { if (!clueOpen || !sure && performance.now() - clueSince < 450) return; clueOpen = false; clue = []; $('clue').hidden = true; }
function drawTalk() {
  const now = performance.now(); if (now < until) return; const line = queue.shift(); if (!line) { $('talk').hidden = true; return; }
  const [who, words] = line, text = own(words, lead); until = now + 2200 + text.length * 42; $('talk').hidden = false; $('talk').className = who; $('face').replaceChildren(portrait(faceOf(who))); set('who', who === 'hero' ? BIOS[lead].name : NAMES[who]); set('line', text); if (who === 'zorvane' && now > sung) { sung = now + 20000; void sting('zorvane'); }
}

export function sceneCard(title: string, name: string, take: number) { set('cardScene', title); set('cardName', name); set('cardTake', `Take ${take}`); const c = $('card'); c.className = ''; void c.offsetWidth; c.className = 'clap'; }
let shout = 0; export function say(text: string) { set('shout', text); const e = $('shout'); e.className = ''; void e.offsetWidth; e.className = 'pop'; clearTimeout(shout); shout = window.setTimeout(() => { e.className = ''; }, 1100); }

const hearts = (n: number) => '♥'.repeat(Math.max(0, n)) + '♡'.repeat(MAX_HEARTS - Math.max(0, n));
const FILM = { factory: 'FACTORY', ice: 'ICE', moon: 'MOON', city: 'CITY' };
/** Three, two, one: the front of a reel of film, right across the picture. */
function drawLeader(game: Game) { const f = game.films, on = !!f && f.count > 0 && !game.won; $('leader').hidden = !on; if (!on) return; const k = f.count / COUNT * 3, n = Math.ceil(k); set('leaderNo', String(n)); $('leader').style.setProperty('--turn', `${(n - k) * 360}deg`); set('leaderFilm', `${FILM[f.next!]} FILM`); }
/** The same three, two, one before a picture starts, over the whole screen. The room shows through it, so there is time to look round. */
export function drawCountIn(beats: number) { const e = $('countIn'); e.hidden = beats <= 0; if (beats <= 0) return; const n = Math.ceil(beats), b = e.querySelector('b')!; b.textContent = String(n); e.style.setProperty('--turn', `${comfort.flashes ? (n - beats) * 360 : 0}deg`); }
/** What is being worn, carried or fizzed, and for how much longer. */
const perks = (h?: Hero) => h && !h.down ? PERKS.filter(k => h.perks[k] > 0).map(k => `${PERK_LOOK[k].name} ${Math.ceil(h.perks[k])}`) : [];
export function drawHud(game: Game, reel: Reel, crewSoFar: number, score: number) {
  drawTalk(); const h = game.heroes[0], p2 = game.heroes[1];
  set('hp1', hearts(h.hearts)); $('p2').hidden = !p2; if (p2) set('hp2', hearts(p2.hearts)); set('gun', `Gun ${'▮'.repeat(h.gun)}${'▯'.repeat(3 - h.gun)}`); set('bombs', `Bombs ${h.bombs}`); set('crew', `Crew ${crewSoFar + game.crew.filter(c => c.free).length}/10`); set('score', `${score + game.score}`); const mine = perks(h), theirs = perks(p2); set('perks', [...mine, ...(theirs.length ? ['P2', ...theirs] : [])].join(' · ')); $('perks').hidden = !mine.length && !theirs.length;
  const crew = game.nearCrew(h) ?? game.nearPod(h), lever = game.nearLever(h), coil = game.nearCoil(h), mirror = game.nearMirror(h), stand = crew || lever || coil || mirror ? undefined : game.nearStand(h), out = crew ? undefined : game.nearFainted(h); drawLeader(game); $('use').hidden = !crew && !lever && !coil && !mirror && !stand; $('bBomb').classList.toggle('none', h.bombs === 0); $('bHover').classList.toggle('none', h.rest > 0);
  const leap = game.moon ? game.heroes.map(h => game.moon!.leap(h)).find(l => l) : undefined; $('hint').hidden = !crew && !lever && !coil && !mirror && !stand && !leap && !out; if (out) set('hint', `You shot them! Wait ${Math.ceil(out.faint)}…`); else if (crew || lever || coil || mirror || stand) set('hint', `${isTouch ? 'Tap USE' : 'Press E'} to ${crew ? 'free the crew' : lever && game.isValve(lever) ? (game.tide!.up ? 'let the water out' : 'let the water in') : lever ? (game.boss ? reel.useLever : 'turn it on') : coil ? 'turn the coil' : stand ? `show the ${FILM[game.films!.coming]} film` : 'turn the mirror'}`); else if (leap) set('hint', leap.over ? 'Now shoot BACK the way you came!' : 'Too far! JUMP, then shoot BACKWARDS');
  $('join').hidden = !!p2 || !padConnected();
const b = game.boss; $('boss').hidden = !b; if (b) { set('bossName', reel.boss); ($('bossBar') as HTMLElement).style.width = `${b.hp / b.max * 100}%`; $('boss').classList.toggle('open', b.open); set('bossTip', b.tip); }
}

/** Every screen has a door back to the title. Whatever was going on, stops. */
export function setupDoors(leave: () => void) { for (const b of document.querySelectorAll<HTMLElement>('.out')) b.onclick = () => { ($('resume') as HTMLButtonElement).click(); leave(); }; }
export function showTitle() { talk([]); casting.open = false; for (const id of ['talk', 'casting', 'comic', 'review', 'menu', 'waking', 'leader', 'countIn']) $(id).hidden = true; for (const id of ['shout', 'card']) $(id).className = ''; $('start').hidden = false; }
/** The comfort switches, on top of whichever page asked for them. */
function setupComfort() {
  $('switches').replaceChildren(...COMFORTS.map(({ key, name, note }) => { const l = document.createElement('label'), i = document.createElement('input'), w = document.createElement('span'); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.id = `c-${key}`; i.checked = comfort[key]; i.onchange = () => { setComfort(key, i.checked); play('take'); }; w.innerHTML = `<b>${name}</b><small>${note}</small>`; l.append(w, i); return l; }));
  const show = (on: boolean) => { $('comfort').hidden = !on; }; for (const id of ['comfort1', 'comfort2']) $(id).onclick = () => { show(true); $('c-shake').focus(); }; $('comfortDone').onclick = () => show(false);
}
export function setupMenus(onPause: (p: boolean) => void, onScene: (reel: number, i: number) => void, onRecast: () => void, onRide: (chapter: number) => void, reels: Reel[]) {
  setupComfort(); const toggle = (open: boolean) => { $('comfort').hidden = true; $('menu').hidden = !open; hush(open); onPause(open); };
  $('pause').onclick = () => { toggle($('menu').hidden === true); $('pause').blur(); }; $('resume').onclick = () => toggle(false); $('recast').onclick = () => { toggle(false); onRecast(); };
  $('clue').onclick = () => readClue(); addEventListener('keydown', e => { if (clueOpen && $('menu').hidden && ['Enter', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) readClue(); } }, true);
  addEventListener('keydown', e => { if ((e.code === 'Escape' || e.code === 'KeyP') && document.body.classList.contains('playing')) toggle($('menu').hidden === true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && document.body.classList.contains('playing')) toggle(true); });
  $('scenes').replaceChildren(...reels.flatMap((r, k) => { const t = document.createElement('b'); t.textContent = `Reel ${k + 1}`; return [t, ...r.scenes.map((l, i) => { const b = document.createElement('button'); b.textContent = l.def.name; b.onclick = () => { toggle(false); onScene(k, i); }; return b; }), ...serials.flatMap((q, j) => k === q.after ? rideButton(q, () => { toggle(false); onRide(j); }) : [])]; }));
  for (const k of ['music', 'fx', 'voice'] as const) { const i = $(`v-${k}`) as HTMLInputElement; i.value = `${volume[k] * 100}`; i.oninput = () => { volume[k] = Number(i.value) / 100; setVolume(); }; if (k === 'fx') i.onchange = () => play('shoot'); if (k === 'voice') i.onchange = () => cry(`${lead}-cheer`, lead, 9); }
}

const rideButton = (serial: Serial, go: () => void) => { const t = document.createElement('b'), b = document.createElement('button'); t.textContent = 'Rocket bike'; b.textContent = serial.title.join(' '); b.onclick = go; return [t, b]; };
interface Edition { stars: number; head: string; body: string; art: string; alt: string; rows: [string, string][]; note: string; /** The poster on offer, if it has been earned. */ poster: Poster | null; label: string; again: () => void; next: { text: string; go: () => void } | null }
/** One poster, printed with its star and its title. */
function printPoster(r: Poster, star: HeroName) { const f = document.createElement('figure'), i = picture(starring(r.splash.tall, star), fill(r.splash.alt, star)); i.loading = 'lazy'; f.className = 'p0 in'; f.append(i); f.insertAdjacentHTML('beforeend', poster(r)); return f; }
/** Right up close. A click anywhere puts it back. */
function admire(r: Poster, star: HeroName) { const v = $('posterView'), from = document.activeElement as HTMLElement; v.replaceChildren(printPoster(r, star)); v.hidden = false; v.focus(); v.onclick = () => { v.hidden = true; from.focus(); }; }
/** The front of the cinema: every poster in the order of the picture, won or not. */
function drawWall(reels: Reel[]) {
  const all = reels.flatMap((r, i) => [{ r: r as Poster, label: `Reel ${i + 1}`, how: 'Free all ten crew' }, ...serials.filter(q => q.after === i).map(q => ({ r: q as Poster, label: `Rocket bike, ${q.chapter}`, how: q.note.lost.replace(' to win the poster.', '') }))]), got = all.filter(q => starOf(q.r.splash.tall)).length, last = reels[reels.length - 1].ending!, full = got === all.length;
  set('wallCount', full ? 'All sixteen. Nobody has ever done that. Nobody was asked to.' : `${got} of ${all.length} won`);
  $('frames').replaceChildren(...all.map(({ r, label, how }) => { const b = document.createElement('button'), star = starOf(r.splash.tall); b.className = star ? 'won' : 'bare'; if (star) { b.append(printPoster(r, star)); b.setAttribute('aria-label', `${label}: ${r.title.join(' ')} Starring ${BIOS[star].name}. Look closer`); b.onclick = () => admire(r, star); } else { b.disabled = true; b.innerHTML = `<small>${label}</small><b>${r.title.join(' ')}</b><span>${how}</span>`; } return b; }));
  const prize = $('prize'); prize.className = full ? 'won' : 'bare'; prize.replaceChildren(); if (full) { const i = picture(starring(last.splash.wide, lead), fill(last.splash.alt, lead)); prize.append(i); } else prize.textContent = 'Win all sixteen and something very large goes here.';
}
/** How many are up, on the button that leads to them. */
export function setupWall(reels: Reel[]) { $('toWall').onclick = () => { drawWall(reels); $('wall').hidden = false; $('wall').scrollTop = 0; $('wallDone').focus(); }; $('wallDone').onclick = () => { $('wall').hidden = true; $('toWall').focus(); }; }
/** Tomorrow's paper. */
function print(e: Edition) {
  set('head', e.head); set('body', e.body); set('stars', '★'.repeat(e.stars) + '☆'.repeat(5 - e.stars));
  $('rows').replaceChildren(...e.rows.flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; }));
  $('photo').replaceChildren(picture(starring(e.art, lead), fill(e.alt, lead))); $('posterNote').textContent = e.note; $('poster').hidden = !e.poster;
  if (e.poster) { award(e.poster.splash.tall, lead); $('poster').onclick = () => admire(e.poster!, lead); }
  $('review').hidden = false; const leave = (to: () => void) => () => { $('review').hidden = true; to(); }; $('again').onclick = leave(e.again); $('next').hidden = !e.next; if (e.next) { set('next', e.next.text); $('next').onclick = leave(e.next.go); }
}
const clock = (t: number) => `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, '0')}`, money = (n: number) => `$${n.toLocaleString('en-US')}`;
export function showReview(reel: Reel, number: number, r: Result, again: () => void, next: Edition['next']) {
  const stars = Math.max(1, Math.min(5, Math.round(r.crew / 10 * 2.5 + Math.max(0, 1.5 - (r.takes - 4) * .3) + (r.time < 480 ? 1 : r.time < 720 ? .5 : 0)))), dead = 10 - r.crew;
  print({ stars, ...reel.review(stars, r, dead, BIOS[lead]), ...reel.photo, rows: [['Crew alive', `${r.crew} of 10`], ['Takes', `${r.takes}`], ['Running time', clock(r.time)], ['Box office', money(r.score)]], label: `Reel ${number}`, poster: r.crew === 10 ? reel : null, note: (r.crew === 10 ? `All ten crew saved. The Reel ${number} poster is yours.` : `Free all ten crew to win the poster. ${dead} to go.`) + (reel.notice ? ' Stagehand 88 has handed in their notice. Cast them in any picture!' : ''), again, next });
}
export function showRidden(serial: Serial, r: Ridden, again: () => void, next: Edition['next']) {
  const stars = Math.max(1, Math.min(5, Math.round(5 - (r.takes - 1) * .8 - r.hits * .25 - (r.beaten ? 0 : 1)))), won = r.beaten;
  print({ stars, ...serial.review(stars, r), ...serial.photo, rows: [['Tickets', `${r.tickets} of ${r.of}`], ['Things hit', `${r.hits}`], ['Takes', `${r.takes}`], ['Running time', clock(r.time)], ['Box office', money(r.score)]], label: serial.chapter, poster: won ? serial : null, note: won ? serial.note.won : serial.note.lost, again, next });
}
/** The same hearts and bombs, with a strip of film to show how far there is to go. */
export function drawRide(serial: Serial, c: Chase) {
  drawTalk(); set('hp1', hearts(c.hearts)); $('p2').hidden = true; set('gun', c.rest > 0 ? 'Boost …' : 'Boost ready'); set('bombs', `Bombs ${c.bombs}`); set('crew', `Tickets ${c.tickets}`); set('score', `${c.score}`); $('perks').hidden = true; $('use').hidden = $('hint').hidden = true; $('join').hidden = c.cast.length === 2 || !padConnected();
  $('bBomb').classList.toggle('none', c.bombs === 0); $('bHover').classList.toggle('none', c.rest > 0); ($('wayBar') as HTMLElement).style.left = `${c.way * 100}%`;
  const q = c.villain; $('boss').hidden = !q || q.hp <= 0; if (!q || q.hp <= 0) return; const run = c.wheel && c.wheel.mode !== 'roll' ? 'Here it comes! Get beside it!' : '', red = c.ship && c.ship.ray.warn > 0 ? 'Get out of the red!' : '', z = c.shears, cut = !z ? '' : z.mode === 'gape' ? (z.warned ? 'JUMP!' : 'It’s wide open! Shoot, then jump the blades!') : z.mode === 'aim' ? (z.side ? 'That half of the road is going! Cross over!' : 'It’s cutting straight across! Get ready to jump!') : '';
  set('bossName', serial.bossName); ($('bossBar') as HTMLElement).style.width = `${c.stamina * 100}%`; $('boss').classList.toggle('open', !!(run || red || cut)); set('bossTip', run || red || cut || 'Line up behind it and shoot!');
}
/** One button per picture on the title page. */
export function setupTitle(reels: Reel[], start: (reel: number) => void, ride: (chapter: number) => void) {
  $('reels').replaceChildren(...reels.map((r, i) => { const b = document.createElement('button'); b.disabled = true; b.innerHTML = `<small>Reel ${i + 1}</small>${r.title.join(' ')}`; b.onclick = () => { b.blur(); $('start').hidden = true; start(i); }; return b; })); for (const [j, serial] of [...serials.entries()].reverse()) { const b = document.createElement('button'); b.disabled = true; b.className = 'ride'; b.innerHTML = `<small>Rocket bike, ${serial.chapter}</small>${serial.title.join(' ')}`; b.onclick = () => { b.blur(); $('start').hidden = true; ride(j); }; $('reels').children[serial.after].after(b); }
}
export function openTitle() { $('loading').hidden = true; for (const b of $('reels').querySelectorAll('button')) b.disabled = false; }

// ---------- Casting ----------
/** Everyone who can be in the picture. The first is this device's player, the second is on the gamepad. */
/** 88 hands in their notice once Mr. Grin has been beaten, on this device. */
const NOTICE = 'reel13-88'; /** A browser that will not let us remember anything does not get a locked door either. */
const hired = () => !memory || memory.getItem(NOTICE) !== null; export const hire = () => memory?.setItem(NOTICE, 'yes');
const company = () => HERO_NAMES.filter(n => n !== 'eight' || hired());
export const casting = { cast: ['jet'] as HeroName[], open: false, done: (_c: HeroName[]) => {} };
export function openCasting(cast: HeroName[], done: (cast: HeroName[]) => void) {
  Object.assign(casting, { cast: [...cast], open: true, done }); $('casting').hidden = false; drawCasting(); ($('action') as HTMLButtonElement).focus();
}
export function pick(player: 0 | 1, who: HeroName) { const c = casting.cast, other = c[1 - player]; if (other === who) c[1 - player] = c[player]; c[player] = who; drawCasting(); }
/** Next along, for a gamepad. Player two skips whoever player one has. */
export function nudge(by: 1 | -1) { const p = casting.cast.length === 2 ? 1 : 0, all = company().filter(n => p === 0 || n !== casting.cast[0]); pick(p, all[(all.indexOf(casting.cast[p]) + by + all.length) % all.length]); }
export function castTwo() { if (casting.cast.length === 1) casting.cast.push(company().find(n => n !== casting.cast[0])!); else casting.cast.pop(); drawCasting(); }
export function action() { casting.open = false; $('casting').hidden = true; casting.done(casting.cast); }
function drawCasting() {
  const [one, two] = casting.cast, b = BIOS[one];
  if (!$('cards').childElementCount) $('cards').append(...HERO_NAMES.map(n => { const e = document.createElement('button'); e.dataset.who = n; e.append(portrait(`cast-${n}`)); e.insertAdjacentHTML('beforeend', `<b>${BIOS[n].name}</b><small>${BIOS[n].role}</small><i></i>`); e.onclick = () => { if (company().includes(n)) { pick(0, n); play('take'); } }; return e; }));
  for (const e of $('cards').querySelectorAll<HTMLButtonElement>('button')) { const n = e.dataset.who as HeroName, locked = !company().includes(n); e.disabled = locked; e.querySelector('small')!.textContent = locked ? 'Hands in notice after Reel 8' : BIOS[n].role; e.querySelector('b')!.textContent = locked ? '?' : BIOS[n].name; e.classList.toggle('one', n === one); e.classList.toggle('two', n === two); e.setAttribute('aria-pressed', String(n === one)); e.querySelector('i')!.textContent = n === one ? (two ? 'P1' : 'You') : n === two ? 'P2' : ''; }
  set('bioName', b.full); set('bioQuote', `“${b.quote}”`); set('bioGun', b.gun); set('bioBomb', b.bomb); set('bioTrick', b.trick);
}
/** Kept fresh while the screen is up, in case a gamepad is plugged in. */
export function drawCastingHint() { const pad = padConnected(); $('padNote').hidden = !pad; if (pad) set('padNote', casting.cast.length === 2 ? 'Player 2: left and right to choose, Start to drop out' : 'Player 2: press Start on the gamepad'); }
