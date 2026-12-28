// Draws the Baroness on her throne, where she is about to be, and what is about to land on you.
import { blink } from '../comfort'; import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { beamMaterial, C, flat } from '../ink';
import { actBrayne } from '../acting';
import { jar } from '../castle';
import { LAB, STRIKE, type Brayne } from './brayne';

export function brayneStage(view: View, game: Game): BossStage {
  const b = game.boss as Brayne, a = view.player('brayne', 1.35), dome = jar(.72, 1.5, 1.42), pink = flat(0xff8fb0), violet = flat(0x9a6cff), blue = flat(0x59f0ff), lane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), flat(C.red, .5)), spot = new THREE.Mesh(new THREE.RingGeometry(.9, 1.1, 32).rotateX(-Math.PI / 2), flat(C.red, .9)); a.fig.root.add(dome); view.room.add(lane, spot);
  const marks = Array.from({ length: 10 }, () => { const g = new THREE.Group(), r = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 30).rotateX(-Math.PI / 2), flat(C.red, .9)), d = new THREE.Mesh(new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2), flat(0x59f0ff, .35)); g.add(r, d); g.position.y = .05; g.visible = false; view.room.add(g); return { g, d }; }), flashes: { o: THREE.Mesh; t: number }[] = [];
  let x = b.x, z = b.z, yaw = Math.atan2(b.fx, b.fz), stride = 0;
  return {
    look: new THREE.Vector3(LAB.w / 2, .4, LAB.d / 2), zoom: 1.24, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, orange, yellow, ink, red, cyan } = view.mats;
      switch (e.name) {
        case 'brayneMark': view.word('HOW DARE YOU!', '#6a35b8', e.x, 4.6, e.z, 2.8); return true;
        case 'brayneCharge': view.word('CLOMP-CLOMP!', '#e4251b', e.x, 4.2, e.z, 2.8); view.jolt(.25); return true;
        case 'brainWarn': view.word('LET ME THINK…', '#ff5fa8', e.x, 4.6, e.z, 2.6); return true;
        case 'brayneVolley': view.word('BRAINWAVE!', '#ff5fa8', e.x, 4.6, e.z, 3); for (const r of [1.4, 2.2]) view.wave(e.x, .8, e.z, r, 0xff8fb0); return true;
        case 'brayneCall': view.word('DARLINGS! SUPPER!', '#6a35b8', e.x, 4.6, e.z, 3); return true;
        case 'brayneStorm': view.word('FETCH ME THE SKY!', '#2b7c8c', e.x, 4.6, e.z, 3.2); return true;
        case 'strike': { view.word('KRAKADOOM!', '#59b8ff', e.x, 2, e.z, 1.9); view.chunks(6, [blue, cream], { ...e, y: .2 }, .45, 1); view.wave(e.x, .08, e.z, 1.5, C.cyan); view.jolt(.3); const o = new THREE.Mesh(new THREE.CylinderGeometry(.16, .34, 14, 10, 1, true).translate(0, 7, 0), beamMaterial(0x8ff0e6, .6)); o.position.set(e.x, 0, e.z); view.room.add(o); flashes.push({ o, t: .16 }); return true; }
        case 'brayneShort': view.word('FZZZT-POP!', '#59b8ff', e.x, 4.6, e.z, 4); view.chunks(26, [blue, yellow, cream], { ...e, y: 1.6 }, .7, 1.4); view.jolt(.6); return true;
        case 'brayneHit': view.chunks(3, [pink, cyan], { ...e, y: e.y + .8 }, .5); return true;
        case 'brayneRise': view.word('NEW FUSE!', '#4fae3a', e.x, 4.6, e.z, 2.8); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1 + Math.random() * 2, y: .6 + Math.random() * 2.6, z: b.z - 1 + Math.random() * 2 }), [pink, violet, yellow, ink, orange, cyan, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      const down = b.dead > 0 ? 3 - b.dead : game.won ? 3 : 0, went = Math.hypot(b.x - x, b.z - z); stride += went / 1.5; x = b.x; z = b.z; const want = Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * (b.mode === 'charge' ? 16 : 6)); const shake = down || b.open ? Math.sin(t * 55) * .03 : 0;
      view.place(a, x + shake, -down * .12, z, Math.sin(yaw), Math.cos(yaw), 0); a.root.visible = !(down > 2.6); actBrayne(a.fig, t, stride, down || b.open ? 'short' : b.mode === 'mark' ? 'mark' : b.mode === 'charge' ? 'charge' : b.mode === 'volley' || b.mode === 'call' || b.mode === 'storm' ? 'cast' : b.mode === 'rise' ? 'rise' : 'walk', b.flash > 0);
      a.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 ? .6 : 0); dome.visible = !down; dome.traverse(o => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m) m.uniforms.shut.value = b.open ? 0 : 1; }); if (b.open && Math.random() < .5) view.chunks(1, [blue, view.mats.cream], { x: b.x + Math.random() - .5, y: 1 + Math.random() * 2.4, z: b.z + Math.random() - .5 }, .35, .7);
      const on = b.mode === 'mark'; lane.visible = spot.visible = on; if (on) { const l = Math.hypot(b.goal.x - b.x, b.goal.z - b.z); lane.position.set((b.x + b.goal.x) / 2, .05, (b.z + b.goal.z) / 2); lane.rotation.y = Math.atan2(b.goal.x - b.x, b.goal.z - b.z); lane.scale.set(1.7, 1, l); (lane.material as THREE.MeshBasicMaterial).opacity = blink(t, 34) ? .5 : .2; spot.position.set(b.goal.x, .06, b.goal.z); }
      marks.forEach((m, i) => { const s = b.strikes[i]; m.g.visible = !!s; if (!s) return; m.g.position.set(s.x, .05, s.z); m.d.scale.setScalar(Math.max(.05, 1 - s.t / (STRIKE + .3))); });
      for (const f of flashes) { f.t -= dt; if (f.t <= 0) view.room.remove(f.o); } for (let i = flashes.length; i--;) if (flashes[i].t <= 0) flashes.splice(i, 1);
    },
  };
}
