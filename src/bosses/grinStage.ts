// Draws Mr. Grin, his large friend, and the shadows of a pair of very big hands.
import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { ball, build, C, flat, toon } from '../ink';
import { actGrin } from '../acting';
import { RING, SLAM, type Grin } from './grin';
export function grinStage(view: View, game: Game): BossStage {
  const b = game.boss as Grin, a = view.player('grin', 1.15), wood = flat(0xe0a468), stripe = flat(0xe4251b), glove = flat(0xfffaf0), blue = flat(0x2f8fd0); let yaw = 0, squash = 0;
  const hands = Array.from({ length: 5 }, () => { const mark = new THREE.Mesh(new THREE.RingGeometry(SLAM - .14, SLAM, 40).rotateX(-Math.PI / 2), flat(C.red, .95)), dark = new THREE.Mesh(new THREE.CircleGeometry(SLAM, 40).rotateX(-Math.PI / 2), flat(C.ink, .42)), fist = new THREE.Group(); fist.add(build([ball(.72, 0xfffaf0, 0, .5, 0, 1, .7, 1), ...[-1.5, -.5, .5, 1.5].map(i => ball(.24, 0xfffaf0, i * .36, .36, .62, 1, .9, 1.7)), ball(.24, 0xfffaf0, -.78, .4, .1, 1.5, .9, 1), ...[-1, 0, 1].map(i => ball(.07, C.ink, i * .26, .97, 0, .8, .6, 3))], toon(), .03)); view.room.add(mark, dark, fist); return { mark, dark, fist }; });
  return {
    look: new THREE.Vector3(RING.w / 2 - .7, .4, RING.d / 2 - .7), zoom: 1.24, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, orange, yellow, ink, red, cyan } = view.mats, over = (w: string, c: string, s: number) => view.word(w, c, e.x, 4.3, e.z, s);
      switch (e.name) {
        case 'grinMark': over('GIVE THEM A BIG HAND!', '#6a35b8', 3.2); return true;
        case 'grinSlam': view.word('CLAP!', '#e4251b', e.x, 1.6, e.z, 2.6); view.wave(e.x, .1, e.z, SLAM, C.cream); view.chunks(10, [glove, cream], { ...e, y: .2 }, .6, 1); view.jolt(.35); return true;
        case 'grinJuggle': over('CATCH!', '#f26b1d', 2.6); return true;
        case 'grinLaugh': over('HA! HA! HA! HA!', '#ff5fa8', 3.4); view.jolt(.15); return true;
        case 'grinTurn': over('ALLEY-OOP!', '#2f8fd0', 2.8); return true;
        case 'grinHop': squash = .3; view.word('KER-WHAM!', '#e4251b', e.x, 1.8, e.z, 3); view.wave(e.x, .1, e.z, SLAM + .3, C.cream); view.chunks(14, [blue, cream, yellow], { ...e, y: .2 }, .6, 1.2); view.jolt(.5); return true;
        case 'grinCrack': if (Math.random() < .5) view.word('OW! WHO SAID THAT?', '#2b9ac8', e.x, 3.9, e.z, 2.1); view.chunks(5, [wood, cyan], { ...e, y: 2.4 }, .5, .9); return true;
        case 'grinOpen': over('HE’S DROPPED HIM!', '#4fae3a', 4); view.chunks(22, [wood, stripe, cream, yellow], { ...e, y: 2 }, .7, 1.4); view.jolt(.5); return true;
        case 'grinHit': view.chunks(4, [wood, stripe, cream], { ...e, y: e.y + 1.2 }, .5); return true;
        case 'grinRise': over('AS I WAS SAYING…', '#6a35b8', 2.8); return true;
        case 'recover': over('NOT THE FACE! IT’S PINE!', '#f26b1d', 3.6); view.chunks(14, [wood], { ...e, y: 2.4 }, .6, 1.2); view.jolt(.4); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1 + Math.random() * 2, y: .6 + Math.random() * 2.6, z: b.z - 1 + Math.random() * 2 }), [wood, stripe, glove, yellow, ink, orange, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      squash -= dt; const down = b.dead > 0 || game.won, limp = down || b.open, want = Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * 6); view.place(a, b.x + (b.flash > 0 ? Math.sin(t * 80) * .05 : 0), b.y, b.z, Math.sin(yaw), Math.cos(yaw), 0); const k = squash > 0 ? .86 : b.mode === 'hop' ? 1.06 : 1; a.root.scale.set(1.08 / Math.sqrt(k), 1.08 * k, 1.08 / Math.sqrt(k));
      const next = b.hands[0]; actGrin(a.fig, t, limp ? 'reeling' : b.mode, next ? Math.max(0, 1 - next.t * 2.5) : 0, b.flash > 0); a.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 ? .55 : 0); if (limp && Math.random() < .2) view.chunks(1, [view.mats.yellow], { x: b.x + Math.random() - .5, y: 3.2, z: b.z + Math.random() - .5 }, .45, .4);
      hands.forEach((h, i) => { const q = b.hands[i], on = !!q && !down; h.mark.visible = h.dark.visible = h.fist.visible = on; if (!q) return; h.mark.position.set(q.x, .06, q.z); h.dark.position.set(q.x, .05, q.z); h.dark.scale.setScalar(Math.max(.15, 1 - q.t * .55)); h.fist.position.set(q.x, Math.max(0, q.t * q.t * 9), q.z); h.fist.visible = q.t < .85; h.fist.rotation.y = .7 + i; });
    },
  };
}
