// Draws Queen Megatherma: her charge line, her sulks, and the hole she keeps falling into.
import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { C, flat } from '../ink';
import { actQueen } from '../acting';
import type { Queen } from './queen';

export function queenStage(view: View, game: Game): BossStage {
  const b = game.boss as Queen, a = view.player('queen', 1.5), paint = flat(C.red, .6), arrows = Array.from({ length: 5 }, () => { const s = new THREE.Shape([[-1, 0], [0, .7], [1, 0], [1, -.42], [0, .28], [-1, -.42]].map(([x, y]) => new THREE.Vector2(x, y))), m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(Math.PI / 2), paint); paint.side = THREE.DoubleSide; view.room.add(m); return m; });
  const dust = flat(0xffe2a0), goo = flat(0xffb01f), purple = flat(0xb0357a); let stride = 0, px = b.x, pz = b.z, yaw = 0;
  return {
    look: new THREE.Vector3(7.5, .4, 7), zoom: 1.28, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, orange, ink, yellow, red } = view.mats;
      switch (e.name) {
        case 'queenRoar': view.word('SKREEEEE!', '#6a35b8', e.x, 4.6, e.z, 3); view.jolt(.3); return true;
        case 'queenRun': view.word('THUD-THUD!', '#e4251b', e.x, 4.2, e.z, 2.2); view.jolt(.3); return true;
        case 'queenStuck': view.word('KRUNCH!', '#f26b1d', e.x, 3.6, e.z, 3.6); view.wave(e.x, .1, e.z, 3, C.cream); view.chunks(26, [dust, orange, dust], { ...e, y: .3 }, 1.2, 1.5); view.jolt(.7); return true;
        case 'queenHit': view.chunks(3, [goo, cream], e, .5); return true;
        case 'queenWall': view.word('WHAM!', '#e4251b', e.x, 2.6, e.z, 2.4); view.chunks(10, [dust, cream], { ...e, y: 1 }, .8); view.jolt(.45); return true;
        case 'queenSpit': view.word('PTOOEY!', '#4fae3a', e.x, 3.8, e.z, 2); return true;
        case 'clang': if (Math.random() < .35) view.word(['TINK!', 'PLINK!'][Math.floor(Math.random() * 2)], '#2b7c8c', e.x, 3, e.z, 1.3); view.chunks(1, [cream], { ...e, y: 1.4 }, .4); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1.6 + Math.random() * 3.2, y: .6 + Math.random() * 2.6, z: b.z - 1.4 + Math.random() * 2.8 }), [goo, yellow, ink, purple, orange, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      const down = b.dead > 0 ? 3 - b.dead : game.won ? 3 : 0, want = Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * 14);
      stride += Math.hypot(b.x - px, b.z - pz) / 1.5; px = b.x; pz = b.z; view.place(a, b.x + (down ? Math.sin(t * 60) * .08 : 0), b.y - down * .35, b.z, Math.sin(yaw), Math.cos(yaw), b.y < 0 ? -1 : 0);
      actQueen(a.fig, t, stride, down > 0 || b.mode === 'stuck' ? 'stuck' : b.mode === 'roar' ? 'roar' : b.mode === 'charge' ? 'charge' : 'stalk', b.flash > 0);
      a.paint.uniforms.uFlash.value.set(1, b.mode === 'roar' ? .2 : 1, b.mode === 'roar' ? .1 : 1, b.flash > 0 ? .6 : b.mode === 'roar' && Math.sin(t * 40) > 0 ? .3 : 0);
      if (b.mode === 'charge' && Math.random() < .6) view.chunks(2, [dust], { x: b.x - b.fx * 1.6, y: .3, z: b.z - b.fz * 1.6 }, .7, .5);
      arrows.forEach((m, i) => { m.visible = b.mode === 'roar'; const k = 2.4 + i * 1.5; m.position.set(b.x + b.fx * k, .08, b.z + b.fz * k); m.rotation.y = Math.atan2(b.fx, b.fz); m.visible &&= m.position.x > 1 && m.position.z > 1 && m.position.x < 15 && m.position.z < 14; }); paint.opacity = .8 + Math.sin(t * 22) * .18;
    },
  };
}
