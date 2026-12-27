// Draws Selenia, who stands on eight hands and drops eight elbows.
import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { ball, build, C, flat, ring, soft, toon, tube } from '../ink';
import { actSelenia, STANCE } from '../acting';
import { FLOOR, HIGH, JAB, type Selenia } from './selenia';
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), GLOVE = 0x2a1a4a, SEG = 72;
export function seleniaStage(view: View, game: Game): BossStage {
  const b = game.boss as Selenia, a = view.player('selenia', 1.5), silk = flat(C.cream), violet = flat(0x5a2f9a), feet = STANCE.map(s => s.clone().add(V(b.x, 0, b.z))), step = STANCE.map(() => ({ k: 1, from: V(0, 0, 0), to: V(0, 0, 0) })); let yaw = 0, slam = 0;
  // Spare arms, for dropping on people from further off than an arm ought to reach
  const paint = toon(), rod = (r: number, color: number) => { const g = build([tube(r, r, 1, color, 0, 0, .5, [Math.PI / 2, 0, 0])], paint, .03); view.room.add(g); return g; }, arms = Array.from({ length: 5 }, () => { const upper = rod(.12, 0xc9a8f0), glove = rod(.14, GLOVE), fore = rod(.12, GLOVE), point = build([ball(.3, GLOVE), tube(.36, .36, .1, C.pink, 0, .22)], paint, .035), hand = build([soft(.34, .3, .2, GLOVE, 0, .1), ...[-.12, -.04, .04, .12].map(x => tube(.035, .045, .3, GLOVE, x * 1.3, .36, 0, [0, 0, -x * 2])), ring(.17, .05, C.yellow, 0, -.06, 0, [Math.PI / 2, 0, 0])], paint, .03), mark = new THREE.Mesh(new THREE.RingGeometry(JAB - .14, JAB, 36).rotateX(-Math.PI / 2), flat(C.red, .95)), dark = new THREE.Mesh(new THREE.CircleGeometry(JAB, 36).rotateX(-Math.PI / 2), flat(C.ink, .4)); view.room.add(point, hand, mark, dark); return { upper, glove, fore, point, hand, mark, dark }; });
  const lay = (o: THREE.Object3D, p: THREE.Vector3, q: THREE.Vector3) => { o.position.copy(p); o.scale.set(1, 1, p.distanceTo(q)); o.lookAt(q); };
  const rings = Array.from({ length: 5 }, () => { const g = new THREE.BufferGeometry(), index: number[] = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3)); for (let i = 0; i < SEG; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(index); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: C.red, side: THREE.DoubleSide })), core = new THREE.Mesh(g.clone(), new THREE.MeshBasicMaterial({ color: C.cream, side: THREE.DoubleSide })); m.frustumCulled = core.frustumCulled = false; view.room.add(m, core); return [m, core]; });
  /** How far along this direction the floor goes. */
  const edge = (x: number, z: number, s: number, c: number) => Math.min(s > 0 ? (FLOOR.w - x) / s : s < 0 ? -x / s : 99, c > 0 ? (FLOOR.d - z) / c : c < 0 ? -z / c : 99);
  return {
    look: V(FLOOR.w / 2 - 1, 3.2, FLOOR.d / 2 - 1), zoom: 1.6, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, yellow, red, pink, orange, ink } = view.mats, over = (w: string, c: string, s: number) => view.word(w, c, e.x, 5.6, e.z, s), pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
      switch (e.name) {
        case 'seleniaRaise': over('ELBOWS!', '#e4251b', 3.4); return true;
        case 'seleniaJab': slam = .12; view.word(pick('THWUMP!', 'BONK!', 'OLÉ!'), '#5a2f9a', e.x, 2, e.z, 2); view.wave(e.x, .1, e.z, JAB, C.pink); view.chunks(8, [cream, violet], { ...e, y: .2 }, .5, .9); view.jolt(.25); return true;
        case 'seleniaSpin': over('MAY I HAVE THIS DANCE?', '#ff6fae', 4); return true;
        case 'seleniaRing': view.word('JUMP!', '#ffc81f', e.x, 2.2, e.z, 2.8); view.jolt(.3); return true;
        case 'seleniaWeave': over('KNIT ONE, PURL ONE!', '#6a35b8', 3.4); return true;
        case 'seleniaCall': over('CHILDREN! DINNER!', '#e0408a', 3.4); return true;
        case 'seleniaSkirt': if (Math.random() < .3) view.word(pick('SWISH!', 'RUSTLE!', 'HOW DARE YOU!'), '#5a2f9a', e.x, e.y + 1.4, e.z, 1.5); view.chunks(1, [cream], { ...e, y: e.y + .9 }, .35); return true;
        case 'seleniaHit': view.chunks(4, [pink, cream, yellow], { ...e, y: e.y + .9 }, .5); return true;
        case 'seleniaRise': over('WHERE WAS I?', '#6a35b8', 2.6); return true;
        case 'recover': over('MY HAIR!', '#f26b1d', 3.6); view.chunks(18, [cream, silk, pink], { ...e, y: 4.6 }, .6, 1.2); view.jolt(.4); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1.2 + Math.random() * 2.4, y: .8 + Math.random() * 3.4, z: b.z - 1.2 + Math.random() * 2.4 }), [silk, violet, pink, yellow, ink, orange, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      const down = b.dead > 0 || game.won, limp = down || b.mode === 'swoon', want = Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * 6); slam = Math.max(0, slam - dt); const drop = b.y - HIGH + (b.flash > 0 ? Math.sin(t * 80) * .04 : 0);
      view.place(a, b.x, 0, b.z, 0, 1, 0); a.root.rotation.y = 0; const busy = b.jabs.filter(q => q.t < 1).length;
      // Two or three hands move at a time. The others hold her up
      STANCE.forEach((s, i) => { const w = step[i], home = V(b.x + s.x * (down ? 1.25 : 1), .16, b.z + s.z * (down ? 1.25 : 1)); if (w.k >= 1 && feet[i].distanceTo(home) > (i % 2 ? .55 : .75) && step.filter((q, n) => q.k < 1 && Math.abs(n - i) % 7 < 2).length === 0) { w.k = 0; w.from.copy(feet[i]); w.to.copy(home).addScaledVector(home.clone().sub(feet[i]), .35); w.to.y = .16; } if (w.k < 1) { w.k = Math.min(1, w.k + dt / .2); feet[i].lerpVectors(w.from, w.to, w.k); feet[i].y = .16 + Math.sin(w.k * Math.PI) * .7; } });
      actSelenia(a.fig, t, { yaw, drop, feet: feet.map((p, i) => V(p.x - b.x, p.y + (limp && !down ? Math.max(0, Math.sin(t * 9 + i * 2)) * .3 : 0), p.z - b.z)), busy, mood: down ? 'down' : b.mode, hit: b.flash > 0 }); a.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 ? .5 : 0);
      arms.forEach((m, i) => { const q = b.jabs[i], on = !!q && !down, near = on && q.t < 1; m.mark.visible = m.dark.visible = on; m.upper.visible = m.glove.visible = m.fore.visible = m.point.visible = m.hand.visible = near; if (!on) return; m.mark.position.set(q.x, .06, q.z); m.dark.position.set(q.x, .05, q.z); m.dark.scale.setScalar(Math.max(.15, 1 - q.t * .6)); if (!near) return;
        const hub = V(b.x, b.y + .2, b.z), tip = V(q.x, .3 + (q.t > .24 ? 3.2 : 3.2 * (q.t / .24) ** 2), q.z), out = tip.clone().sub(hub).setY(0), l = out.length() || 1, cuff = hub.clone().lerp(tip, .45), hand = tip.clone().addScaledVector(out, -.34 * Math.min(1, 3 / l)).add(V(0, 1.9, 0)); lay(m.upper, hub, cuff); lay(m.glove, cuff, tip); lay(m.fore, tip, hand); m.point.position.copy(tip); m.hand.position.copy(hand); m.hand.rotation.set(0, Math.PI / 4, Math.sin(t * 20 + i) * .3); });
      rings.forEach((pair, i) => { const q = b.rings[i], on = !!q && !down; for (const m of pair) m.visible = on; if (!on) return; pair.forEach((m, n) => { const pos = m.geometry.attributes.position, half = n ? .1 : .3; for (let k = 0; k <= SEG; k++) { const w = k / SEG * 6.2832, s = Math.sin(w), c = Math.cos(w), most = edge(q.x, q.z, s, c), r0 = Math.min(most, Math.max(0, q.r - half)), r1 = Math.min(most, q.r + half); pos.setXYZ(k * 2, q.x + s * r0, .07 + n * .02, q.z + c * r0); pos.setXYZ(k * 2 + 1, q.x + s * r1, .07 + n * .02, q.z + c * r1); } pos.needsUpdate = true; }); });
    },
  };
}
