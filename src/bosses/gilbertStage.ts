// Draws Old Gilbert: a shadow in the water, a very long lunge, and then a very large fish on some mud.
import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { build, C, flat, toon, tube } from '../ink';
import { actGilbert } from '../acting';
import { LANE, type Gilbert } from './gilbert';

export function gilbertStage(view: View, game: Game): BossStage {
  const b = game.boss as Gilbert, a = view.player('gilbert', 1.6), shade = flat(C.ink, .5), strip = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shade), edge = flat(C.red, .9), rims = [0, 1].map(() => new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), edge)), blue = flat(0x8fd4ff), foam = toon(), waves = Array.from({ length: 3 }, () => { const m = build([tube(.42, .42, 1, 0x3f7fe8, 0, .05, 0, [Math.PI / 2, 0, 0]), tube(.17, .17, 1, C.cream, .16, .42, 0, [Math.PI / 2, 0, 0]), tube(.13, .13, 1, 0x8fd4ff, -.1, .4, 0, [Math.PI / 2, 0, 0])], foam, .03); view.room.add(m); return m; });
  view.room.add(strip, ...rims); let yaw = 0, x = b.x, z = b.z, y = -1.6, tilt = 0; const slime = flat(0x86d63c), pink = flat(0xe0705a);
  return {
    look: new THREE.Vector3(7.5, .2, 6.5), zoom: 1.22, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, orange, yellow, ink, red } = view.mats;
      switch (e.name) {
        case 'gilLunge': view.word('GALUMPH!', '#e4251b', e.x, 3, e.z, 3.4); view.chunks(22, [blue, cream], { ...e, y: .2 }, .7, 1.4); view.jolt(.55); return true;
        case 'gilBeached': view.word('SPLUTTER!', '#f26b1d', e.x, 3, e.z, 3); view.jolt(.4); return true;
        case 'gilHit': view.chunks(3, [slime, cream], e, .5); return true;
        case 'gilCall': view.word('HRRRONK!', '#6a35b8', e.x, 3.4, e.z, 2.8); view.jolt(.3); return true;
        case 'gilSpit': view.word('HOCK-PTOO!', '#4fae3a', e.x, 3, e.z, 2.6); return true;
        case 'gilWave': view.word('JUMP IT!', '#2b7c8c', e.x, 2.6, e.z, 2.6); view.chunks(16, [blue, cream], { ...e, y: 0 }, .6, 1.2); return true;
        case 'gilBack': view.word('GLUG-GLUG!', '#2b7c8c', e.x, 2.8, e.z, 2.6); view.wave(e.x, -.3, e.z, 3, C.cream); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1.8 + Math.random() * 3.6, y: .2 + Math.random() * 2.4, z: b.z - 1.6 + Math.random() * 3.2 }), [slime, yellow, ink, pink, orange, blue, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      const l = b.lane, down = b.dead > 0 ? 3 - b.dead : game.won ? 3 : 0, out = b.mode === 'lunge' ? Math.min(1, (.75 - b.t) * 5) : b.mode === 'back' ? Math.max(0, b.t / .6) : 0, reach = l.alongX ? 5.2 : 4.2, tx = b.x - (l.alongX ? l.from * reach * out : 0), tz = b.z - (l.alongX ? 0 : l.from * reach * out);
      const ty = down ? -1 - down * .25 : b.open ? -1 : out > 0 ? -.15 + Math.sin(out * Math.PI) * .7 : b.mode === 'call' ? -1 : b.mode === 'mark' ? -1.9 : -1.62, k = Math.min(1, dt * (out > 0 ? 16 : 7)); x += (tx - x) * k; z += (tz - z) * k; y += (ty - y) * k;
      const want = b.mode === 'call' ? Math.atan2(7.5 - b.x, 6.5 - b.z) : Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * 7); tilt += ((b.open ? .28 : 0) - tilt) * k;
      a.root.position.set(x + (down ? Math.sin(t * 60) * .08 : 0), y, z); a.root.rotation.set(0, yaw, tilt, 'YXZ'); a.shadow.visible = out > 0; a.shadow.position.set(x, .04, z); a.shadow.scale.setScalar(1.9); actGilbert(a.fig, t, down || b.open ? 'beached' : out > 0 ? 'lunge' : b.mode === 'call' ? 'call' : 'swim', b.flash > 0); a.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 ? .6 : 0);
      if (b.mode === 'swim' && Math.random() < .2) view.wave(x, -.3, z, 1.5, 0x9fe0ff);
      const on = b.mode === 'mark'; strip.visible = on; rims.forEach(m => { m.visible = on; }); if (on) { const len = l.alongX ? 7 : 5, grow = Math.min(1, 1.3 - b.t); strip.position.set(l.alongX ? 7.5 : l.at, .05, l.alongX ? l.at : 6.5); strip.scale.set(l.alongX ? len : LANE * 2 * grow, 1, l.alongX ? LANE * 2 * grow : len); rims.forEach((m, i) => { const s = (i ? 1 : -1) * LANE; m.position.set(l.alongX ? 7.5 : l.at + s, .06, l.alongX ? l.at + s : 6.5); m.scale.set(l.alongX ? len : .12, 1, l.alongX ? .12 : len); }); edge.opacity = Math.sin(t * 34) > 0 ? .95 : .35; }
      waves.forEach((m, i) => { const w = b.waves[i]; m.visible = !!w; if (!w) return; m.position.set(w.alongX ? w.at : 7.5, 0, w.alongX ? 6.5 : w.at); m.rotation.y = w.alongX ? (w.way > 0 ? 0 : Math.PI) : (w.way > 0 ? -Math.PI / 2 : Math.PI / 2); m.scale.set(1, .85 + Math.sin(t * 20) * .1, w.alongX ? 5 : 7); if (Math.random() < .5) view.chunks(1, [blue, view.mats.cream], { x: w.alongX ? w.at : 4 + Math.random() * 7, y: .5, z: w.alongX ? 4 + Math.random() * 5 : w.at }, .35, .4); });
    },
  };
}
