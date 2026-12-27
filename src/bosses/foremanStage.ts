// Draws the Foreman, his crane and his exploding barrels.
import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { box, build, C, flat, toon } from '../ink';
import * as cast from '../models';
import { actForeman } from '../acting';
import { CLAW, type Foreman } from './foreman';

export function foremanStage(view: View, game: Game): BossStage {
  const b = game.boss as Foreman, a = view.player('foreman', 2.1), claw = view.actor(cast.claw(), .9), barrel = view.actor(cast.barrel(), .4);
  a.root.position.set(7, 0, 2.5); a.shadow.position.set(7, .02, 2.8);
  const jib = build([box(.34, .4, 1, C.orange, 0, 0, .5)], toon()), cable = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 6).translate(0, .5, 0), view.mats.ink), ink = flat(C.red, .9), mark = new THREE.Mesh(new THREE.RingGeometry(CLAW - .16, CLAW, 30).rotateX(-Math.PI / 2), ink);
  jib.position.set(7, 7.3, 1.4);
  const furnace = build([box(2, .5, .5, C.ink, 7, -.1, 13.1), ...[0, 1, 2, 3].map(i => box(.24, .3, .1, C.orange, 6.25 + i * .5, -.08, 13.36))], toon());
  view.room.add(jib, cable, mark, furnace);
  const { orange, yellow, ink: black, cyan, cream } = view.mats;
  return {
    look: new THREE.Vector3(6.4, 2.4, 5), zoom: 1.18, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      if (e.name === 'slam') { view.word('WHAM!', '#e4251b', e.x, e.y + 1.3, e.z, 2.2); view.wave(e.x, .08, e.z, CLAW * 1.5, C.cream); view.chunks(8, [cream, black], e, .6); view.jolt(.4); return true; }
      if (e.name === 'bossDown') { view.finale(() => ({ x: 5.4 + Math.random() * 3.2, y: 1 + Math.random() * 3, z: 3.8 }), [orange, yellow, black, cyan]); return true; }
      return false;
    },
    draw(t: number) {
      const w = b.claw, stun = b.stun > 0 || b.dead > 0; actForeman(a.fig, t, Math.max(-1, Math.min(1, (w.x - 7) / 5)), stun, w.state === 'lock' || w.state === 'drop');
      a.paint.uniforms.uFlash.value.set(1, b.flash > 0 ? 1 : .8, b.flash > 0 ? 1 : .1, b.flash > 0 ? .8 : stun && Math.sin(t * 12) > .5 ? .35 : 0); if (b.dead > 0) a.root.position.set(7 + Math.sin(t * 70) * .08, -(2.6 - b.dead) * .5, 2.5);
      claw.root.position.set(w.x, w.y, w.z); claw.shadow.position.set(w.x, .035, w.z); claw.shadow.visible = true; claw.bits.body.rotation.z = w.state === 'lock' ? Math.sin(t * 60) * .08 : Math.sin(t * 2) * .04;
      jib.scale.z = Math.hypot(w.x - 7, w.z - 1.4); jib.rotation.y = Math.atan2(w.x - 7, w.z - 1.4); cable.position.set(w.x, w.y + 1, w.z); cable.scale.y = Math.max(.1, 6.2 - w.y);
      mark.visible = w.state === 'follow' || w.state === 'lock' || w.state === 'drop'; mark.position.set(w.x, .06, w.z); mark.scale.setScalar(w.state === 'follow' ? 1.25 + Math.sin(t * 12) * .06 : 1); ink.opacity = w.state === 'lock' && Math.sin(t * 50) > 0 ? .4 : .95;
      barrel.root.visible = barrel.shadow.visible = !!b.barrel; if (b.barrel) { view.place(barrel, b.barrel.x, b.barrel.y, b.barrel.z, 0, 1, 0); barrel.paint.uniforms.uFlash.value.set(1, 1, 1, Math.sin(t * 14) > .5 ? .6 : 0); }
    },
  };
}
