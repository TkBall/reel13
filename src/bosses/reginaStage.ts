// Draws Regina upright, sideways and in between, and where she means to put her teeth.
import { blink } from '../comfort'; import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { C, flat } from '../ink';
import { actRegina, byHand } from '../acting';
import { NEST, SWEEP, type Regina } from './regina';
export function reginaStage(view: View, game: Game): BossStage {
  const b = game.boss as Regina, a = view.player('regina', 1.25), hide = flat(0xf0703a), pearl = flat(0xfffaf0), dust = flat(0xffe2b0), curl = flat(0xff9fc4), lane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), flat(C.red, .5)), ring = new THREE.Mesh(new THREE.RingGeometry(SWEEP - .18, SWEEP, 48).rotateX(-Math.PI / 2), flat(C.red, .95)); view.room.add(lane, ring);
  let x = b.x, z = b.z, yaw = 0, stride = 0, tip = 0, swish = 0;
  return {
    look: new THREE.Vector3(NEST.w / 2, .4, NEST.d / 2), zoom: 1.24, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, yellow, orange, ink, red } = view.mats, over = (w: string, c: string, s: number) => view.word(w, c, e.x, 4.7, e.z, s);
      switch (e.name) {
        case 'reginaMark': over('COME HERE, SNACK!', '#8a4fd0', 2.8); return true;
        case 'reginaLunge': over('CHOMP!', '#e4251b', 3); view.jolt(.3); return true;
        case 'reginaWind': over('MIND THE TAIL!', '#f26b1d', 2.6); return true;
        case 'reginaSweep': swish = .4; over('SWOOOOSH!', '#f26b1d', 3); view.wave(e.x, .2, e.z, SWEEP, C.cream); view.wave(e.x, .3, e.z, SWEEP * .7, C.orange); view.chunks(12, [dust], { ...e, y: .2 }, .6, 1.3); view.jolt(.3); return true;
        case 'reginaRoar': over('ROOOAAARRR!', '#e4251b', 4); for (const r of [1.6, 2.6, 3.6]) view.wave(e.x, 1.6, e.z, r, C.cream); view.jolt(.6); return true;
        case 'reginaDown': over('KER-WHUMP!', '#e4251b', 4.6); view.chunks(30, [dust, pearl, curl, cream], { ...e, y: .8 }, .8, 1.6); view.wave(e.x, .1, e.z, 3.2, C.cream); view.jolt(.9); return true;
        case 'reginaHit': view.chunks(4, [hide, cream], { ...e, y: e.y + .5 }, .55); return true;
        case 'recover': over('MY CURLERS!', '#8a4fd0', 3.4); view.chunks(14, [curl, yellow], { ...e, y: 2 }, .7, 1.4); view.jolt(.4); return true;
        case 'reginaRise': over('HMPH!', '#8a4fd0', 2.6); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1.2 + Math.random() * 2.4, y: .4 + Math.random() * 1.8, z: b.z - 1.2 + Math.random() * 2.4 }), [hide, pearl, curl, yellow, ink, orange, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      const down = b.dead > 0 || game.won, flatOut = down || b.open, went = Math.hypot(b.x - x, b.z - z); stride += went / 2.1; x = b.x; z = b.z; swish -= dt; const want = Math.atan2(b.fx, b.fz) + (swish > 0 ? (.4 - swish) / .4 * 6.2832 : 0); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw = swish > 0 ? want : yaw + d * Math.min(1, dt * 7); tip += ((flatOut ? 1 : 0) - tip) * Math.min(1, dt * (flatOut ? 11 : 4));
      view.place(a, x, .55 * tip, z, Math.sin(yaw), Math.cos(yaw), 0); a.root.rotation.order = 'YXZ'; a.root.rotation.z = -1.35 * tip; a.root.position.x -= Math.cos(yaw) * 1.5 * tip; a.root.position.z += Math.sin(yaw) * 1.5 * tip; actRegina(a.fig, byHand(t), byHand(stride, 10), flatOut ? 'floored' : b.mode === 'rise' ? 'stalk' : b.mode as 'stalk', b.flash > 0); a.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 && b.open ? .6 : 0);
      if (b.open && Math.random() < .2) view.chunks(1, [view.mats.yellow], { x: x + Math.random() * 2 - 1, y: 1.8, z: z + Math.random() * 2 - 1 }, .5, .3);
      const on = b.mode === 'mark' && !down; lane.visible = on; if (on) { const l = Math.hypot(b.goal.x - x, b.goal.z - z); lane.position.set((x + b.goal.x) / 2, .05, (z + b.goal.z) / 2); lane.rotation.y = Math.atan2(b.goal.x - x, b.goal.z - z); lane.scale.set(2.2, 1, l); (lane.material as THREE.MeshBasicMaterial).opacity = blink(t, 34) ? .5 : .2; } ring.visible = b.mode === 'wind' && !down; ring.position.set(x, .06, z);
    },
  };
}
