// Draws the Mothership: hull, dome, death ray, abduction beam and the sparks on deck.
import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { beamMaterial, C, flat, glass } from '../ink';
import { actMothership } from '../acting';
import { BEAM } from '../sim';
import { DECK, HULL, RAY, type Mothership } from './mothership';

export function mothershipStage(view: View, game: Game): BossStage {
  const b = game.boss as Mothership, a = view.player('mothership', 3), body = a.fig.bone.body, down = new THREE.Vector3(0, -1, 0);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, 6.2832, 0, Math.PI / 2).scale(1, 1.75, 1), glass()); body.add(dome);
  const tube = (top: number, bottom: number, color: number, solid = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, 1, 32, 1, true).translate(0, -.5, 0), beamMaterial(color, solid)); view.room.add(m); return m; };
  const lift = tube(.36, BEAM, C.cyan), ray = tube(.14, RAY, C.red, .45), pool = new THREE.Mesh(new THREE.CircleGeometry(BEAM, 32).rotateX(-Math.PI / 2), flat(C.cyan, .45)), aim = flat(C.red, .9), mark = new THREE.Mesh(new THREE.RingGeometry(RAY - .14, RAY, 32).rotateX(-Math.PI / 2), aim), burn = new THREE.Mesh(new THREE.CircleGeometry(RAY, 32).rotateX(-Math.PI / 2), flat(C.yellow, .85));
  const spark = flat(C.yellow, .95), rings = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 6, 60).rotateX(Math.PI / 2), spark), glow = new THREE.Mesh(new THREE.TorusGeometry(1, .13, 6, 60).rotateX(Math.PI / 2), flat(C.red, .55)); m.add(glow); view.room.add(m); return m; });
  view.room.add(pool, mark, burn);
  return {
    look: new THREE.Vector3(7.3, 2.4, 6), zoom: 1.3, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, yellow, orange, ink, cyan, red, pink } = view.mats;
      switch (e.name) {
        case 'ray': view.word('BZZZZZT!', '#e4251b', e.x, 1.2, e.z, 2.1); view.jolt(.15); return true;
        case 'toss': view.word('WHEEEE!', '#2b7c8c', e.x, e.y + 2.2, e.z + 1, 3); view.jolt(.4); return true;
        case 'sparks': view.word('KZZT!', '#f26b1d', e.x, e.y + 2, e.z, 1.2); return true;
        case 'pods': view.word('INCOMING!', '#4fae3a', e.x, 2.4, e.z + 1.5, 2.6); return true;
        case 'dome': view.chunks(4, [cream, cyan], { ...e, y: e.y + .7 }, .45, .7); return true;
        case 'beamOn': view.word('ALL ABOARD!', '#2b7c8c', e.x, 2.2, e.z, 2.4); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 2.6 + Math.random() * 5.2, y: DECK - 1 + Math.random() * 2.4 - (3 - b.dead) * .9, z: b.z + Math.random() * 2.6 }), [orange, yellow, ink, cyan, red, pink]); return true;
        default: return false;
      }
    },
    draw(t: number) {
      const fall = b.dead > 0 ? 3 - b.dead : game.won && b.hp <= 0 ? 3 : 0, look = game.standing()[0] ?? game.heroes[0], roll = b.tilt * .55 + fall * .12;
      actMothership(a.fig, t, Math.atan2(look.x - b.x, look.z - b.z), b.flash > 0, b.mode === 'toss' || fall > 0); a.root.position.set(b.x + (fall ? Math.sin(t * 60) * .07 : 0), DECK - fall * fall * .55, b.z); a.root.rotation.set(roll, fall * 1.6, fall * .1);
      a.shadow.position.set(b.x, .03, b.z + .6); a.shadow.visible = b.z > 0; a.shadow.scale.setScalar(2.8 + fall * .2);
      a.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 ? .55 : 0); (dome.material as THREE.ShaderMaterial).uniforms.shut.value += ((b.open ? 0 : 1) - (dome.material as THREE.ShaderMaterial).uniforms.shut.value) * .12;
      const on = b.mode === 'lure', bz = b.z + HULL + .75; lift.visible = pool.visible = on; lift.position.set(b.x, DECK + .86, bz); lift.scale.y = DECK + .86; pool.position.set(b.x, .05, bz); pool.scale.setScalar(1 + Math.sin(t * 6) * .08);
      view.lights.shine(b.x, DECK - 2.2, b.z + .6, 5.5, 0xc9a8ff); if (on) view.lights.shine(b.x, 1.6, bz, 4.2, 0x8ffff2); if (b.ray.on > 0 && b.mode === 'hunt') view.lights.shine(b.ray.x, 1, b.ray.z, 3.6, 0xff7a5c);
      const r = b.ray, live = r.on > 0 && b.mode === 'hunt', warn = r.warn > 0 && b.mode === 'hunt'; ray.visible = burn.visible = live; mark.visible = live || warn;
      if (live) { const from = new THREE.Vector3(b.x, DECK - 1.6, b.z), to = new THREE.Vector3(r.x, 0, r.z).sub(from); ray.position.copy(from); ray.scale.y = to.length(); ray.quaternion.setFromUnitVectors(down, to.normalize()); burn.position.set(r.x, .06, r.z); burn.scale.setScalar(.7 + Math.random() * .3); if (Math.random() < .5) view.chunks(1, [orange()], { x: r.x, y: .2, z: r.z }, .35, .6); }
      mark.position.set(r.x, .07, r.z); mark.scale.setScalar(warn ? 1 + r.warn * 1.6 : 1); aim.opacity = warn && Math.sin(t * 40) > 0 ? .35 : .95;
      rings.forEach((m, i) => { const q = b.sparks[i]; m.visible = q !== undefined; if (m.visible) { m.position.set(b.x, DECK + .1 + Math.random() * .05, b.z); m.scale.set(q, 1, q); } }); spark.color.setHex(Math.sin(t * 50) > 0 ? C.yellow : C.cream);
    },
  };
  function orange() { return view.mats.orange; }
}
