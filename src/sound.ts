// Plays the recorded score and the recorded effects, and keeps them out of each other's way.
import type { EventName } from './sim';
import type { RideEvent } from './chase/rules';
import REEL from './fx.json'; import CAST from './voices.json';
type Loop = 'hover' | 'drone' | 'trolley' | 'mower' | 'scout' | 'beam' | 'rayHum' | 'skitter' | 'lapping' | 'torrent' | 'rocket' | 'burn' | 'coil' | 'bubble' | 'bopper' | 'thunder' | 'rain'; type Clip = { clips: number[][]; duck: number; loop?: boolean };
const FX = REEL as unknown as Record<string, Clip>, VOICES = CAST as Record<string, number[][]>;
let ctx: AudioContext | undefined, fx: GainNode, vox: GainNode, music: GainNode, dip: GainNode, tapeFx: AudioBuffer | null = null, late = 0, tapeVox: AudioBuffer | null = null, lateVox = 0;
export const volume = { music: 0.6, fx: 0.8, voice: 0.8 };
/** 80% on the effects slider is the level they were mixed at. */
export function setVolume() { if (ctx) { fx.gain.value = volume.fx * 1.6; vox.gain.value = volume.voice * 1.6; music.gain.value = volume.music * 1.05; } }
const post = (file: string) => fetch(`music/${file}.mp3`).then(r => { if (!r.ok) throw new Error(`Could not load the sounds in "${file}" (${r.status})`); return r.arrayBuffer(); }), parcel = post('fx'), voices = post('voices');
/** Browsers pad MP3s differently, so listen for the clapper to find where the tape really starts. */
const clapper = (b: AudioBuffer) => { const d = b.getChannelData(0), n = Math.floor(b.sampleRate * .24); let at = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[at])) at = i; return at / b.sampleRate - .125; };
export function startSound() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' }); const master = ctx.createDynamicsCompressor(), punch = ctx.createDynamicsCompressor();
    Object.entries({ threshold: -2, knee: 0, ratio: 20, attack: .002, release: .1 }).forEach(([k, v]) => { master[k as 'ratio'].value = v; }); Object.entries({ threshold: -8, knee: 6, ratio: 6, attack: .003, release: .12 }).forEach(([k, v]) => { punch[k as 'ratio'].value = v; });
    fx = ctx.createGain(); vox = ctx.createGain(); music = ctx.createGain(); dip = ctx.createGain(); fx.connect(punch).connect(master); vox.connect(master); music.connect(dip).connect(master); master.connect(ctx.destination); setVolume();
    document.addEventListener('visibilitychange', () => { void (document.hidden ? ctx!.suspend() : ctx!.resume()); });
    void parcel.then(b => ctx!.decodeAudioData(b)).then(b => { late = clapper(b); tapeFx = b; }); void voices.then(b => ctx!.decodeAudioData(b)).then(b => { lateVox = clapper(b); tapeVox = b; });
  }
  void ctx.resume();
}

// ---------- Effects ----------
const last = new Map<string, number>(), busy = new Map<string, number>(), before = new Map<string, number>();
/** pan: -1 left to 1 right. far: 0 here, 1 well out of shot. n: how powerful the gun is. */
export function play(name: EventName | RideEvent, pan = 0, far = 0, n = 1, soft = 1) {
  const key = name === 'shoot' ? `shoot${n}` : name, clip = FX[key]; if (!clip) throw new Error(`No sound recorded for "${key}"`); if (!ctx || !tapeFx || ctx.state !== 'running') return;
  const t = ctx.currentTime, voices = busy.get(key) ?? 0; if (t - (last.get(key) ?? -1) < .03 || voices > 4) return; last.set(key, t); busy.set(key, voices + 1);
  const beat = name === 'leader';   /* three, two, one: in that order, and in tune, with the high one last */
  let k = beat ? clip.clips.length - n : name === 'perk' ? n : Math.floor(Math.random() * clip.clips.length); if (!beat && name !== 'perk' && k === before.get(key)) k = (k + 1) % clip.clips.length; before.set(key, k);
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), [at, len] = clip.clips[k]; s.buffer = tapeFx; s.playbackRate.value = beat ? 1 : .95 + Math.random() * .11; g.gain.value = (1 - far * .8) * soft; p.pan.value = pan; s.connect(g).connect(p).connect(fx); s.start(t, at + late, len); s.onended = () => busy.set(key, (busy.get(key) ?? 1) - 1);
  if (clip.duck && far < .5) { const d = dip.gain; d.cancelScheduledValues(t); d.setValueAtTime(Math.min(d.value, 1), t); d.linearRampToValueAtTime(Math.min(d.value, clip.duck), t + .03); d.setTargetAtTime(quiet ? .3 : 1, t + Math.min(.9, len * .55), .3); }
}
// ---------- Voices ----------
interface Line { throat: string; rank: number; gain: GainNode; src: AudioBufferSourceNode; from: number }
const talking = new Set<Line>(), MOUTHS = 2;
/** Says a line. A throat says one thing at a time, and only something that matters more can interrupt it. Monsters share two between them. False: nobody said anything. */
export function cry(name: string, throat: string, rank: number, pan = 0, far = 0): boolean {
  const clips = VOICES[name]; if (!clips || !ctx || !tapeVox || ctx.state !== 'running') return false; const t = ctx.currentTime, crowd = throat === 'monster', mine = [...talking].filter(q => q.throat === throat);
  if (crowd ? rank === 1 && t - (last.get(name) ?? -1) < .38 : mine.some(q => q.rank >= rank && t - q.from < 1.2 && !(q.rank === rank && t - q.from > .45))) return false;
  const over = crowd ? mine.length < MOUTHS ? [] : [mine.sort((a, b) => a.rank - b.rank || a.from - b.from)[0]] : mine; if (over.some(q => crowd && q.rank > rank)) return false;
  for (const q of over) { q.gain.gain.setTargetAtTime(0, t, .02); q.src.stop(t + .12); talking.delete(q); }
  let k = Math.floor(Math.random() * clips.length); if (k === before.get(name)) k = (k + 1) % clips.length; before.set(name, k); last.set(name, t);
  const src = ctx.createBufferSource(), gain = ctx.createGain(), p = ctx.createStereoPanner(), [at, len] = clips[k], line: Line = { throat, rank, gain, src, from: t }; src.buffer = tapeVox; src.playbackRate.value = .97 + Math.random() * .06; gain.gain.value = 1 - far * .8; p.pan.value = pan; src.connect(gain).connect(p).connect(vox); src.start(t, at + lateVox, len); src.onended = () => talking.delete(line); talking.add(line); return true;
}
const running = new Map<Loop, { g: GainNode; p: StereoPannerNode }>();
/** Sounds that last as long as something is happening. Call every frame; level 0 is silent. */
export function hum(name: Loop, level: number, pan = 0) {
  if (!ctx || !tapeFx) return; let r = running.get(name);
  if (!r) { if (level === 0) return; const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), [at, len] = FX[name].clips[0]; s.buffer = tapeFx; s.loop = true; s.loopStart = at + late; s.loopEnd = at + late + len; g.gain.value = 0; s.connect(g).connect(p).connect(fx); s.start(0, at + late); r = { g, p }; running.set(name, r); }
  r.g.gain.setTargetAtTime(level, ctx.currentTime, .05); r.p.pan.setTargetAtTime(pan, ctx.currentTime, .08);
}
let quiet = false;
/** Intermission: the orchestra drops to a murmur, and the effects slider can still be tried out. */
export const hush = (on: boolean) => { quiet = on; if (!ctx) return; for (const n of running.keys()) hum(n, 0); dip.gain.cancelScheduledValues(ctx.currentTime); dip.gain.setTargetAtTime(on ? .3 : 1, ctx.currentTime, .15); };

// ---------- The score ----------
// Recorded by score/score.py with real orchestra samples. Loops carry half a second of overlap at each end so they join cleanly.
export type Cue = 'title' | 'bay' | 'line' | 'foreman' | 'maple' | 'rooftops' | 'mothership' | 'doomtown' | 'anthill' | 'queen' | 'lagoon' | 'showboat' | 'gilbert' | 'castle' | 'battlements' | 'brayne' | 'diner' | 'drivein' | 'dessert' | 'valley' | 'volcano' | 'regina' | 'midway' | 'mirrors' | 'grin' | 'store' | 'vault' | 'manager' | 'moon' | 'silk' | 'selenia' | 'polar' | 'greenhouse' | 'understudy' | 'downtown' | 'electric' | 'dolores' | 'chase' | 'runaway' | 'finalcut' | 'palace' | 'jammed' | 'emperor' | 'credits'; export type Sting = 'zorvane' | 'cut' | 'clear' | 'panel0' | 'panel1' | 'panel2';
const LENGTH: Record<Cue, number> = { title: 54.5455, bay: 66.2069, line: 55.6522, foreman: 50.5263, credits: 38.4, maple: 77.1429, rooftops: 62.6087, mothership: 48.6076, doomtown: 64.7619, anthill: 64.8649, queen: 62.9508, lagoon: 70.3448, showboat: 63.1579, gilbert: 65.0847, castle: 62.6087, battlements: 63.1579, brayne: 61.8182, diner: 60, drivein: 60, dessert: 60, valley: 60, volcano: 60, regina: 60, runaway: 60, finalcut: 60, palace: 60, jammed: 60, emperor: 60, midway: 60, mirrors: 60, grin: 60, store: 60, vault: 60, manager: 60, moon: 60, silk: 60, selenia: 60, polar: 60, greenhouse: 60, understudy: 60, downtown: 60, electric: 60, dolores: 60, chase: 61.3953 }, OVERLAP = .5, tapes = new Map<string, Promise<AudioBuffer>>();
let now: { cue: Cue; gain: GainNode; src: AudioBufferSourceNode } | null = null, wanted: Cue | null = null;
function tape(name: Cue | Sting) { let t = tapes.get(name); if (!t) { t = fetch(`music/${name}.mp3`).then(r => { if (!r.ok) throw new Error(`Could not load the music "${name}" (${r.status})`); return r.arrayBuffer(); }).then(b => ctx!.decodeAudioData(b)); tapes.set(name, t); } return t; }
export const cueUp = (...names: (Cue | Sting)[]) => { if (ctx) for (const n of names) void tape(n); };
const fade = (g: GainNode, to: number, sec: number) => { const t = ctx!.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), t); g.gain.exponentialRampToValueAtTime(Math.max(.0001, to), t + sec); };
export const stopMusic = (sec = .8) => { wanted = null; if (!now || !ctx) return; const old = now; now = null; fade(old.gain, 0, sec); old.src.stop(ctx.currentTime + sec + .05); };
/** Cross-fades to a cue. Asking for the one already playing changes nothing. */
export async function playMusic(cue: Cue) {
  if (!ctx || wanted === cue) return; if (now) stopMusic(1); wanted = cue; const buffer = await tape(cue); if (wanted !== cue || now) return;
  const src = ctx.createBufferSource(), gain = ctx.createGain(); src.buffer = buffer; src.loop = true; src.loopStart = OVERLAP; src.loopEnd = OVERLAP + LENGTH[cue]; gain.gain.value = .0001; src.connect(gain).connect(music); src.start(0, OVERLAP); now = { cue, gain, src }; fade(gain, 1, .25);
}
let lastSting: AudioBufferSourceNode | null = null;
/** A one-off flourish. The cue underneath dips to make room, then swells back. */
export async function sting(name: Sting) {
  if (!ctx) return; const buffer = await tape(name), t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(); try { lastSting?.stop(t + .15); } catch { /* it had already finished */ } lastSting = s; s.buffer = buffer; g.gain.value = 1.15; s.connect(g).connect(music); s.start();
  if (now) { const n = now.gain, back = buffer.duration * .62; fade(n, .16, .12); n.gain.setValueAtTime(.16, t + back); n.gain.exponentialRampToValueAtTime(1, t + back + 1.4); }
}
