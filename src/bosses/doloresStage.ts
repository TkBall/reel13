// Draws Dolores DeVane. Upright, she is far too tall for the picture: a shoe or a glove comes in from above and that is all anybody sees. All of her at once is what you get for finding the wire.
import { blink } from '../comfort'; import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { ball, box, build, C, flat, toon } from '../ink';
import { actDolores } from '../acting';
import { FACE, FLOOR, PALM, SETTLE, SHOE, type Dolores } from './dolores';
/** TIP: how far over the edge of the table she has folded; everything below the waist is behind it. FALL: how long she takes to get there. SINK, BACK: how far down and behind the table she ducks to be out of sight. */
const PI = Math.PI, BIG = 5.4, TIP = .62, FALL = .5, SINK = 13, BACK = 4.5, CHIN = new THREE.Vector3(FACE.x - .7, 2, FACE.z - .7), LEAN = new THREE.Quaternion().setFromEuler(new THREE.Euler(TIP, PI / 4, 0, 'YXZ'));
export function doloresStage(view: View, game: Game): BossStage {
  const b = game.boss as Dolores, lady = view.player('dolores', .01), shoe = view.player('shoe', 1.3), palm = view.player('palm', .9), ship = view.player('flagship', .01), red = (o = .95) => flat(C.red, o), ring = new THREE.Mesh(new THREE.RingGeometry(SHOE - .18, SHOE, 48).rotateX(-PI / 2), red()), shade = new THREE.Mesh(new THREE.CircleGeometry(SHOE, 40).rotateX(-PI / 2), flat(C.ink, .45)), lane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), red(.4)), spark = flat(0x59f0ff), balsa = flat(0xd9a86a), pinks = flat(0xff6fae);
  lady.shadow.visible = ship.shadow.visible = false; view.room.add(ring, shade, lane); lady.root.scale.setScalar(BIG);
  // The small print, of which there is a good deal
  const paper = build([box(1.5, 2.5, .05, C.cream, 0, 0, 0), box(1.1, .2, .06, C.ink, 0, 1, .01), ...Array.from({ length: 11 }, (_, i) => box(i % 4 === 3 ? .7 : 1.15, .06, .06, 0x8a80a8, i % 4 === 3 ? -.2 : 0, .72 - i * .15, .01)), box(.5, .24, .07, C.red, .3, -1.02, .01), box(1.5, 1.2, .05, C.cream, 0, -1.7, .2, [-.6, 0, 0])], toon(), .03); view.room.add(paper);
  const seen = { face: 0, yaw: 0 }, near = new THREE.Vector3(3.5, 2.1, 3.3), read = new THREE.Vector3(1, 3.4, 1), stars = [0, 1, 2, 3].map(() => { const m = build([ball(.16, C.yellow), box(.5, .1, .1, C.yellow), box(.1, .5, .1, C.yellow)], toon(), .03); view.room.add(m); return m; });
  let struck = -1, look = 0; actDolores(lady.fig, 0, 'floor'); const prone = CHIN.clone().sub(lady.fig.at('head')!.clone().multiplyScalar(BIG).applyQuaternion(LEAN));   // wherever the rest of her has to be for her chin to land there
  return {
    look: new THREE.Vector3(FLOOR.w / 2 - 1.6, .6, FLOOR.d / 2 - 1.6), zoom: 1.42, whole: () => b.dead > 0 || game.won ? read : b.mode === 'kneel' || b.mode === 'hop' && b.t < 1 ? near : null, dispose: () => { for (const a of [lady, shoe, palm, ship]) a.fig.dispose(); },
    event(e: GameEvent) {
      const { cream, yellow, orange, ink, red: r } = view.mats, over = (w: string, c: string, s: number, y = 3.4) => view.word(w, c, e.x, y, e.z, s), pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
      switch (e.name) {
        case 'doloresAim': return true;
        case 'doloresStamp': over(pick('STOMP!', 'KRUMP!', 'CLOMP!'), '#d8142c', 3.8, 2.6); view.wave(e.x, .1, e.z, SHOE + 1.2, C.cream); view.wave(e.x, .12, e.z, SHOE, C.orange); view.chunks(16, [balsa, cream, ink], { ...e, y: .2 }, .6, 1.4); view.jolt(.7); return true;
        case 'doloresShock': over('YEEEOWWWCH!', '#2b9cc0', 5.4, 4); for (const q of [1, 2, 3.4]) view.wave(e.x, .15, e.z, q, 0x59f0ff); view.chunks(30, [spark, yellow, cream], { ...e, y: .8 }, .6, 1.8); view.jolt(.8); return true;
        case 'doloresKneel': over('WHUMMMP!', '#8a4fd0', 4.8, 4.6); view.wave(e.x, .1, e.z, 4, C.cream); view.chunks(34, [balsa, cream, r, orange], { ...e, y: .5 }, .9, 1.7); view.jolt(1); return true;
        case 'doloresReach': over('COME HERE, DARLING…', '#ff5fa8', 2.6, 2.4); return true;
        case 'doloresSweep': over('SWOOOOSH!', '#ff5fa8', 3, 2.2); return true;
        case 'doloresLift': over('CATCH!', '#8a4fd0', 3, 6); return true;
        case 'doloresThrow': view.jolt(.2); return true;
        case 'doloresShoe': if (Math.random() < .35) view.word(pick('TINK!', 'THEY’RE SUEDE!', 'PLINK!'), '#2b7c8c', e.x, e.y + 1.4, e.z, 1.5); view.chunks(1, [r], e, .35); return true;
        case 'doloresHit': view.chunks(4, [pinks, cream, yellow], { ...e, y: e.y + .7 }, .5); return true;
        case 'recover': over('MY GOOD SIDE!', '#8a4fd0', 4.2, 4); view.chunks(20, [yellow, cream, pinks], { ...e, y: 2.2 }, .7, 1.5); view.jolt(.6); return true;
        case 'doloresRise': over('I’M FINE!', '#8a4fd0', 3, 3.6); return true;
        case 'bossDown': for (const [i, w] of ['HOLD ON…', 'ELEVEN WEEKS?!'].entries()) setTimeout(() => view.word(w, i ? '#e4251b' : '#8a4fd0', FACE.x + 1.6, 1.4 + i * .4, FACE.z + 1.6, 3 + i * 1.6), 500 + i * 1300); view.jolt(.4); return true;
        case 'doloresPay': return true;
        case 'doloresSwat': struck = 0; view.word('SWAT!', '#e4251b', 5.2, 5.4, 3.2, 5.4); view.chunks(30, [yellow, orange, ink, cream], { x: 5.2, y: 5, z: 3.2 }, 1, 2); view.wave(5.2, 4.8, 3.2, 3, C.cream); view.jolt(.9); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      const done = b.dead > 0 || game.won, s = b.shoe, floor = b.mode === 'kneel' && !done, prey = game.standing()[0] ?? game.heroes[0];
      // The lady. Out of shot until her shoe finds a wire, and then all of her at once
      // Up behind the table first, and only then over it
      const falling = b.mode === 'hop' && b.t < FALL, k = seen.face = falling ? 1 - b.t / FALL : Math.max(0, Math.min(1, seen.face + (floor ? 9 : -2.6) * dt)), want = Math.max(-.5, Math.min(.5, ((prey.x - prey.z) - (FACE.x - FACE.z)) * .07)); look += (want - look) * Math.min(1, dt * 4);
      const mood = done ? b.dead > SETTLE - 2.6 && !game.won ? 'read' : 'swat' : floor && b.t > 1 ? 'dazed' : 'floor'; actDolores(lady.fig, t, mood, { yaw: look, hit: b.flash > 0 }); lady.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 ? .5 : 0);
      const rise = Math.min(1, k / .5), flop = Math.max(0, (k - .5) / .5) ** 2, up = done ? { x: -2.2, y: -8.2, z: -2.2, tip: 0 } : { x: prone.x - BACK, y: prone.y - SINK * (1 - rise), z: prone.z - BACK, tip: -.1 }, m = (a: number, c: number) => a + (c - a) * (done ? k : flop); lady.root.visible = done || k > 0; lady.root.rotation.order = 'YXZ'; lady.root.position.set(m(up.x, prone.x), m(up.y, prone.y), m(up.z, prone.z)); lady.root.rotation.set(m(up.tip, TIP), PI / 4, 0);
      stars.forEach((q, i) => { q.visible = floor && k > .8; const a = t * 3 + i * PI / 2; q.position.set(CHIN.x - .5 + Math.cos(a) * 1.5, CHIN.y + 3.1 + Math.sin(a * 2) * .15, CHIN.z - .5 + Math.sin(a) * 1.5); q.rotation.y = t * 4; });
      paper.visible = done && !game.won && b.dead > SETTLE - 2.6; paper.position.set(3.1, 2.1 + Math.sin(byJerk(t) * 9) * .05, 3.1); paper.rotation.set(-.35, PI / 4 + Math.sin(byJerk(t) * 7) * .04, 0);
      // Somebody has come to see how it is going
      const fly = done && b.dead < SETTLE - 1.2 && (struck < 0 || struck < 1.6); ship.root.visible = fly; if (struck >= 0) struck += dt; if (fly) { const g = Math.min(1, (SETTLE - 1.2 - b.dead) / 1.4); ship.root.scale.setScalar(.8); if (struck < 0) { ship.root.position.set(14 - g * 8.8, 5 + Math.sin(t * 3) * .2, -5 + g * 8.2); ship.root.rotation.set(0, PI * .75 + PI, .1); } else { ship.root.position.x += dt * 13; ship.root.position.y += dt * 9; ship.root.position.z -= dt * 10; ship.root.rotation.z += dt * 14; ship.root.rotation.x += dt * 9; } }
      // The shoe
      const on = !done && k === 0 && !b.hand && s.y < 8.8; shoe.root.visible = on; shoe.shadow.visible = false; const y = b.mode === 'aim' ? s.y + (b.t < .42 ? .5 * (b.t / .42) : Math.sin(t * 6) * .12) : s.y + Math.max(0, s.y - 3) * 4; shoe.root.position.set(s.x - .1, y, s.z - .1); shoe.root.rotation.set(b.mode === 'aim' ? -.16 : 0, PI / 4 + (b.foot ? .3 : -.3), b.mode === 'hop' ? Math.sin(t * 30) * .16 : 0); if (b.mode === 'hop' && Math.random() < .5) view.chunks(2, [spark, view.mats.yellow], { x: s.x, y: y + .5, z: s.z }, .35, .8);
      const mark = !done && b.mode === 'aim'; ring.visible = shade.visible = mark; ring.position.set(s.x, .07, s.z); shade.position.set(s.x, .06, s.z); shade.scale.setScalar(b.t < .42 ? 1 : .72); (ring.material as THREE.MeshBasicMaterial).color.setHex(b.t < .42 && Math.sin(t * 50) > 0 ? C.yellow : C.red);
      // The glove
      const q = b.hand; palm.root.visible = palm.shadow.visible = lane.visible = !!q && !done; if (q) { const p = b.palm(), x = q.along === 'x', L = x ? FLOOR.w : FLOOR.d, wait = b.mode === 'reach'; view.place(palm, p.x, wait ? .5 + Math.sin(t * 9) * .1 + Math.max(0, b.t - .5) * 40 : .05, p.z, x ? 0 : 1, x ? 1 : 0, 0); palm.root.position.x -= x ? 0 : .2; palm.root.position.z -= x ? .2 : 0; palm.root.scale.setScalar(.72); if (x === (q.from < 0)) palm.root.scale.x = .72; palm.root.rotation.z = (wait ? Math.sin(t * 14) * .08 : .1 * q.from); lane.position.set(x ? L / 2 : q.at, .05, x ? q.at : L / 2); lane.scale.set(x ? L : PALM * 2, 1, x ? PALM * 2 : L); (lane.material as THREE.MeshBasicMaterial).opacity = wait ? blink(t, 28) ? .5 : .22 : .22; if (!wait) view.chunks(1, [balsa, view.mats.cream], { x: p.x, y: .2, z: p.z }, .4, .7); }
    },
  };
}
const byJerk = (t: number) => Math.floor(t * 12) / 12;
