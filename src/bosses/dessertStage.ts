// Draws the Big Dessert, the shadow it is about to land on, and the state of its freezer.
import { blink } from '../comfort'; import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { C, flat } from '../ink';
import { actDessert } from '../acting';
import { LOT, SPLAT, type Dessert } from './dessert';

export function dessertStage(view: View, game: Game): BossStage {
  const b = game.boss as Dessert, a = view.player('dessert', 1.35), goo = flat(0xf23a86), pale = flat(0xff9ac4), custard = flat(0xffd45a), frost = flat(0xbfeeff), block = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), flat(0x9fe6ff, .34)), rim = new THREE.Mesh(new THREE.RingGeometry(SPLAT - .16, SPLAT, 44).rotateX(-Math.PI / 2), flat(C.red, .95)), dark = new THREE.Mesh(new THREE.CircleGeometry(SPLAT, 44).rotateX(-Math.PI / 2), flat(C.ink, .5));
  block.add(new THREE.LineSegments(new THREE.EdgesGeometry(block.geometry), new THREE.LineBasicMaterial({ color: 0xffffff }))); view.room.add(block, rim, dark); let yaw = 0, landed = 0;
  return {
    look: new THREE.Vector3(LOT.w / 2, .4, LOT.d / 2), zoom: 1.24, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, orange, yellow, ink, red, cyan } = view.mats, over = (w: string, c: string, s: number) => view.word(w, c, e.x, e.y + 4.4, e.z, s);
      switch (e.name) {
        case 'dessertCrouch': over('WUBBLE…', '#ff3a86', 2.2); return true;
        case 'dessertJump': over('WHEEEEE!', '#ff3a86', 2.6); view.chunks(10, [goo, pale], { ...e, y: .3 }, .6, 1); return true;
        case 'dessertLand': landed = .28; view.word('KER-SPLODGE!', '#e4251b', e.x, 2, e.z, 3.6); view.chunks(26, [goo, pale, custard, cream], { ...e, y: .3 }, .8, 1.5); for (const r of [1, 1.5]) view.wave(e.x, .1, e.z, SPLAT * r, 0xff9ac4); view.jolt(.5); return true;
        case 'dessertGurgle': over('BLURRRGLE…', '#6a35b8', 2.6); return true;
        case 'dessertSpit': over('CHERRY BOMBS!', '#e4251b', 3); view.chunks(12, [red, cream], { ...e, y: 2.4 }, .5, 1); return true;
        case 'dessertFrozen': over('SOLID!', '#2b9ac8', 3.8); view.chunks(26, [frost, cream, cyan], { ...e, y: 1.6 }, .7, 1.4); view.jolt(.45); return true;
        case 'glorp': if (Math.random() < .3) view.word('GLORP.', '#ff3a86', e.x, e.y + 1, e.z, 1.2); view.chunks(1, [goo], e, .4, .5); return true;
        case 'dessertHit': view.chunks(4, [frost, cream, goo], { ...e, y: e.y + .8 }, .55); return true;
        case 'recover': over('A SECOND HELPING!', '#f26b1d', 3.4); view.jolt(.4); return true;
        case 'dessertThaw': view.word('SPLOING!', '#ff3a86', e.x, 3, e.z, 3); view.chunks(22, [frost, goo, pale], { ...e, y: 1.2 }, .7, 1.5); view.wave(e.x, .1, e.z, 2.4, 0xff9ac4); view.jolt(.35); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1.2 + Math.random() * 2.4, y: .5 + Math.random() * 2.4, z: b.z - 1.2 + Math.random() * 2.4 }), [goo, pale, custard, cream, yellow, ink, orange, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      landed -= dt; const down = b.dead > 0 ? 3 - b.dead : game.won ? 3 : 0, melt = Math.min(1, down / 2.4), jumping = b.mode === 'jump', want = Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * 5); const thawing = b.open && b.t < 1.4;
      view.place(a, b.x + (thawing ? Math.sin(t * 70) * .05 : 0), b.y, b.z, Math.sin(yaw), Math.cos(yaw), 0); actDessert(a.fig, t, down ? 'wobble' : b.open ? 'frozen' : jumping ? (rising(b) ? 'up' : 'down') : b.mode === 'wobble' ? 'wobble' : b.mode === 'spit' ? 'gurgle' : landed > 0 ? 'land' : b.mode === 'crouch' ? 'crouch' : 'sit', b.flash > 0, melt);
      const f = a.paint.uniforms.uFlash.value; if (b.flash > 0) f.set(1, 1, 1, .6); else if (b.open && !down) f.set(thawing && blink(t, 26) ? 1 : .72, thawing && blink(t, 26) ? .4 : .93, thawing && blink(t, 26) ? .65 : 1, .55); else f.set(1, 1, 1, 0);
      block.visible = b.open && !down; block.position.set(b.x, 1.7, b.z); block.scale.set(1.75, 2.35, 1.75); block.rotation.set(.25, .4, .15); const on = (jumping || b.mode === 'crouch') && !down; rim.visible = dark.visible = on; if (on) { rim.position.set(b.goal.x, .1, b.goal.z); dark.position.set(b.goal.x, .09, b.goal.z); dark.scale.setScalar(jumping ? Math.max(.25, 1 - b.y * .22) : .2); rim.scale.setScalar(1 + Math.sin(t * 16) * .03); }
      if (b.open && !down && Math.random() < .25) view.chunks(1, [frost], { x: b.x + Math.random() * 2 - 1, y: 1 + Math.random() * 2.4, z: b.z + Math.random() * 2 - 1 }, .35, .4);
    },
  };
}
const last = new WeakMap<Dessert, number>();
/** Still on its way up? */
function rising(b: Dessert) { const y = last.get(b) ?? 0; last.set(b, b.y); return b.y >= y; }
