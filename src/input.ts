// Turns keys, mouse, gamepad and thumbs into the same simple Intent the rules understand.
import { noIntent, type Intent } from './sim';

export const isTouch = matchMedia('(pointer: coarse)').matches;
const S = Math.SQRT1_2;
/** Screen direction (right, down) to ground direction, so "up" always means up the screen. */
const toGround = (sx: number, sy: number) => ({ x: (sx + sy) * S, z: (sy - sx) * S });
const KEYS: Record<string, string> = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Space: 'jump', ShiftLeft: 'trick', ShiftRight: 'trick', KeyE: 'use', KeyQ: 'bomb' };

const held = new Set<string>();
const tapped = new Set<string>();     // remembers taps shorter than one frame
export const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
/** Forgets buttons tapped while nothing was listening, so a bomb pressed early does not go off late. */
export const dropTaps = () => tapped.clear();
const press = (k: string) => { held.add(k); tapped.add(k); };
const on = (k: string) => held.has(k) || tapped.has(k);

interface Stick { el: HTMLElement; id: number | null; ox: number; oy: number; x: number; y: number }
const sticks: Record<'move' | 'aim', Stick | null> = { move: null, aim: null };

export function setupInput(canvas: HTMLElement) {
  addEventListener('keydown', e => { const k = KEYS[e.code]; if (k && !(e.target instanceof HTMLInputElement)) { if (!e.repeat) press(k); e.preventDefault(); } });
  addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) held.delete(k); });
  addEventListener('blur', () => held.clear());
  addEventListener('contextmenu', e => e.preventDefault());
  if (isTouch) { setupTouch(); return; }
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; });
  canvas.addEventListener('pointerdown', e => { if (e.button === 0) press('fire'); if (e.button === 2) press('bomb'); });
  addEventListener('pointerup', e => { if (e.button === 0) held.delete('fire'); if (e.button === 2) held.delete('bomb'); });
}

function setupTouch() {
  document.body.classList.add('touch');
  for (const name of ['move', 'aim'] as const) {
    const zone = document.getElementById(`${name}Zone`)!, el = zone.querySelector<HTMLElement>('.stick')!;
    const s: Stick = sticks[name] = { el, id: null, ox: 0, oy: 0, x: 0, y: 0 };
    const knob = el.firstElementChild as HTMLElement;
    zone.addEventListener('pointerdown', e => {
      if (s.id !== null) return;
      s.id = e.pointerId; s.ox = e.clientX; s.oy = e.clientY; zone.setPointerCapture(e.pointerId);
      const b = zone.getBoundingClientRect();
      el.style.cssText = `left:${e.clientX - b.left}px;top:${e.clientY - b.top}px;bottom:auto;opacity:1`;
    });
    zone.addEventListener('pointermove', e => {
      if (e.pointerId !== s.id) return;
      const dx = e.clientX - s.ox, dy = e.clientY - s.oy, l = Math.hypot(dx, dy), m = Math.min(1, l / 46);
      s.x = l ? dx / l * m : 0; s.y = l ? dy / l * m : 0;
      knob.style.transform = `translate(${s.x * 40}px,${s.y * 40}px)`;
    });
    const end = (e: PointerEvent) => { if (e.pointerId !== s.id) return; s.id = null; s.x = s.y = 0; knob.style.transform = ''; el.style.cssText = ''; };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  }
  document.querySelectorAll<HTMLElement>('[data-hold]').forEach(b => {
    const k = b.dataset.hold!;
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); press(k); b.classList.add('on'); });
    const up = () => { held.delete(k); b.classList.remove('on'); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  });
}

function readLocal(aimFromMouse: () => { x: number; z: number }): Intent {
  const it = noIntent();
  let sx = (on('right') ? 1 : 0) - (on('left') ? 1 : 0), sy = (on('down') ? 1 : 0) - (on('up') ? 1 : 0);
  const l = Math.hypot(sx, sy); if (l > 1) { sx /= l; sy /= l; }
  if (sticks.move && sticks.aim) {
    sx = sticks.move.x; sy = sticks.move.y;
    if (Math.hypot(sticks.aim.x, sticks.aim.y) > 0.3) { it.aim = toGround(sticks.aim.x, sticks.aim.y); it.fire = true; }
  } else { it.aim = aimFromMouse(); it.fire = on('fire'); }
  const g = toGround(sx, sy); it.mx = g.x; it.mz = g.z;
  it.jump = on('jump'); it.trick = on('trick'); it.use = on('use'); it.bomb = on('bomb');
  tapped.clear();
  return it;
}

const pad = () => navigator.getGamepads().find(p => p?.connected && p.mapping === 'standard') ?? null;
function readPad(p: Gamepad): Intent {
  const it = noIntent(), dead = (x: number, y: number) => Math.hypot(x, y) < 0.2 ? { x: 0, z: 0 } : toGround(x, y);
  const m = dead(p.axes[0], p.axes[1]), a = dead(p.axes[2], p.axes[3]);
  it.mx = m.x; it.mz = m.z; it.aim = a.x || a.z ? a : null;
  it.fire = p.buttons[7].pressed; it.jump = p.buttons[0].pressed; it.trick = p.buttons[6].pressed; it.use = p.buttons[2].pressed; it.bomb = p.buttons[5].pressed;
  return it;
}
const active = (i: Intent) => i.fire || i.jump || i.trick || i.use || i.bomb || Math.hypot(i.mx, i.mz) > 0 || i.aim !== null;

let padDrives = false; const was = new Set<number>();
/** Buttons pressed since the last look: Start joins, A agrees, left and right choose. */
export function padTaps() { const p = pad(), hit = (n: number) => { const now = p?.buttons[n].pressed ?? false, fresh = now && !was.has(n); if (now) was.add(n); else was.delete(n); return fresh; }; return { start: hit(9), a: hit(0), left: hit(14), right: hit(15) }; }
export const padConnected = () => pad() !== null;

/** One player: whichever device was touched last. Two players: this device, and the gamepad. */
export function readIntents(players: number, aimFromMouse: () => { x: number; z: number }): Intent[] {
  const busy = held.size + tapped.size > 0;
  const local = readLocal(aimFromMouse), p = pad(), padded = p ? readPad(p) : null;
  if (players === 2) return [local, padded ?? noIntent()];
  if (busy) padDrives = false; else if (padded && active(padded)) padDrives = true;
  return [padDrives && padded ? padded : local];
}
