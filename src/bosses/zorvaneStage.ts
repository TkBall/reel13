// Draws Emperor Zorvane: enthroned, enormous, and finally face down.
import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { ball, box, build, C, flat, ring, soft, toon, tube, type Shape } from '../ink';
import { euler, V3, walk, type Figure } from '../figure';
import { FLOOR, LANE, type Zorvane } from './zorvane';
const PI = Math.PI, GOLD = 0xe8b440, WINE = 0xa8203a, VIOLET = 0x4a2391;
/** A director's chair, by way of Versailles and a flying saucer. Its seat is at nought. */
export const throne = (): Shape[] => [
  tube(1.05, .8, .34, GOLD, 0, -.2, 0, [0, 0, 0], 26), tube(1.12, 1.12, .1, WINE, 0, -.04, 0, [0, 0, 0], 26), tube(.72, .3, .5, VIOLET, 0, -.58, 0, [0, 0, 0], 22), ...Array.from({ length: 12 }, (_, i) => ball(.075, i % 2 ? 0xfff3b0 : C.red, Math.cos(i * PI / 6) * 1.02, -.2, Math.sin(i * PI / 6) * 1.02)),
  soft(1.3, .34, .7, WINE, 0, .16, -.3), soft(1.2, 1.7, .26, WINE, 0, 1, -.66), box(1.36, .1, .34, GOLD, 0, 1.9, -.66), ...[-3, -2, -1, 0, 1, 2, 3].map(i => box(.13, 1.15 - Math.abs(i) * .16, .12, i % 2 ? C.cream : GOLD, i * .2, 2.3 - Math.abs(i) * .1, -.68, [0, 0, -i * .17])), ...[-1, 1].flatMap(s => [soft(.24, .24, .9, GOLD, s * .72, .62, -.18), box(.14, .5, .14, GOLD, s * .72, .36, .1), ball(.17, C.red, s * .72, .68, .3), tube(.44, .44, .14, 0x2f55d4, s * 1.05, .1, -.5, [0, 0, PI / 2], 20), tube(.12, .12, .18, GOLD, s * 1.05, .1, -.5, [0, 0, PI / 2])]),
  ...[0, 1, 2].map(i => tube(.2, .3, .26, 0x5a5478, Math.cos(i * 2.094 + .5) * .5, -.86, Math.sin(i * 2.094 + .5) * .5))];
/** The mace of office: a microphone, and he does not need one. Held at nought, pointing up. */
export const mace = (): Shape[] => [tube(.035, .035, 1.5, GOLD, 0, .35), ball(.2, VIOLET, 0, 1.2, 0, 1, 1.15, 1), ...[0, 1, 2].map(i => ring(.2, .025, GOLD, 0, 1.2, 0, [0, i * PI / 3, 0])), ring(.2, .035, GOLD, 0, 1.2, 0, [PI / 2, 0, 0]), ball(.08, C.red, 0, 1.46), ball(.07, GOLD, 0, -.42)];
export type Mood = 'reign' | 'order' | 'call' | 'stride' | 'lift' | 'flee' | 'stalk' | 'coil' | 'lunge' | 'slip' | 'trip';
/** Everything he does. Down in the last act means down: flat on his face, legs going. */
export function actZorvane(f: Figure, t: number, stride: number, mood: Mood) {
  const base = { fwd: 0, side: 0, grounded: true, vy: 0, t, stride, look: Math.sin(t * 1.3) * .15, nod: .12, arms: 'hips' as const }; const G = 1.18;
  if (mood === 'reign') walk(f, { ...base, arms: 'aim', nod: .28, look: Math.sin(t * 1.6) * .3 }, G); else if (mood === 'order' || mood === 'call') walk(f, { ...base, arms: mood === 'call' ? 'raise' : 'aim', nod: .1, lean: .12 }, G);
  else if (mood === 'stride') walk(f, { ...base, fwd: 2.4, arms: 'brute', nod: .3 }, G); else if (mood === 'lift') walk(f, { ...base, grounded: false, vy: 1, arms: 'raise', nod: .35, lean: -.12 }, G);
  else if (mood === 'flee') walk(f, { ...base, fwd: 5, arms: 'raise', nod: -.2, lean: .2, look: Math.sin(t * 9) * .6 }, G); else if (mood === 'stalk') walk(f, { ...base, fwd: 1.4, side: 1.2, arms: 'pistol', nod: .1 }, G);
  else if (mood === 'coil') walk(f, { ...base, arms: 'pistol', lean: -.28, nod: .3 }, G); else if (mood === 'lunge') walk(f, { ...base, fwd: 5, arms: 'pistol', lean: .42, nod: -.2 }, G);
  else if (mood === 'slip') walk(f, { ...base, fwd: 0, arms: 'cheer', lean: -.32 + Math.sin(t * 20) * .16, nod: -.3, look: Math.sin(t * 17) * .5 }, G); else walk(f, { ...base, grounded: false, vy: Math.sin(t * 13), arms: 'raise', nod: -.35, look: Math.sin(t * 6) * .5 }, G);
}
export function zorvaneStage(view: View, game: Game): BossStage {
  const b = game.boss as Zorvane, a = view.player('zorvane', .5), paint = toon(), chair = build(throne(), paint, .028), stick = build(mace(), paint, .02), jets = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.ConeGeometry(.17, .8, 10).rotateX(PI).translate(0, -.4, 0), flat(i ? C.orange : C.yellow)); m.position.set(Math.cos(i * 2.094 + .5) * .5, -.98, Math.sin(i * 2.094 + .5) * .5); chair.add(m); return m; }); view.room.add(chair, stick);
  const long = FLOOR.w, mark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), flat(C.red, .5)), burn = new THREE.Mesh(new THREE.BoxGeometry(1, 2.4, 1), flat(C.yellow, .55)), core = new THREE.Mesh(new THREE.BoxGeometry(1, 2.6, 1), flat(0xffffff, .7)), aim = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 7.4).rotateX(-PI / 2).translate(0, .06, 3.7), flat(C.red, .5)); view.room.add(mark, burn, core, aim);
  const rings = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), flat(C.orange)), o = new THREE.Mesh(new THREE.BufferGeometry(), flat(C.ink)); view.room.add(m, o); return { m, o }; });
  const all = new THREE.Vector3(FLOOR.w / 2 - 1.6, 2.6, FLOOR.d / 2 - 1.6); let stride = 0, yaw = 0, order = 0, lx = b.x, lz = b.z, cut = 0; const velvet = flat(WINE), gilt = flat(GOLD);
  return {
    look: new THREE.Vector3(FLOOR.w / 2 - .7, .6, FLOOR.d / 2 - .7), get zoom() { return 1.3 + Math.max(0, b.phase === 2 ? b.size - 1.2 : 0) * .28; }, whole: () => b.phase === 2 && b.size > 1.5 && b.dead <= 0 ? all : null, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, yellow, red, pink, orange, ink } = view.mats, up = b.phase === 1 ? 2.6 : 1.9 * Math.max(1, b.size) + .6, over = (w: string, c: string, s: number) => view.word(w, c, e.x, e.y + up, e.z, s), pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
      switch (e.name) {
        case 'zorOrder': order = .5; over(pick('FASTER!', 'LOUDER!', 'WORSE!', 'AGAIN!'), '#e4251b', 2.4); return true;
        case 'zorRayWarn': order = .9; over('LIGHTS!', '#f26b1d', 2.8); return true;
        case 'zorRay': over('CAMERA! ACTION!', '#e4251b', 3.6); view.jolt(.35); return true;
        case 'zorCall': order = .8; over(pick('USHER!', 'REMOVE THEM!'), '#6a35b8', 2.8); return true;
        case 'zorCut': over('CUT! CHANGE THE REEL!', '#6a35b8', 4); return true;
        case 'zorShield': if (Math.random() < .3) over(pick('MISSED!', 'HA!', 'PITIFUL!', 'NOT IN MY PICTURE!'), '#2b7c8c', 1.9); view.chunks(1, [cream], e, .4); return true;
        case 'zorHit': view.chunks(4, [velvet, gilt, cream], { ...e, y: Math.max(.6, e.y) }, .5); return true;
        case 'zorNext': return true;
        case 'zorGrow': over('I AM ENORMOUS!', '#6a35b8', 4.4); view.wave(e.x, .1, e.z, 3, GOLD); view.jolt(.5); return true;
        case 'zorStep': view.chunks(3, [cream], { x: e.x, y: .1, z: e.z }, .4, .5); view.jolt(.12); return true;
        case 'zorStomp': view.word(pick('WHOMP!', 'KER-RUNCH!', 'THOOM!'), '#e4251b', e.x, 1.8, e.z, 3.2); view.chunks(14, [cream, gilt, velvet], { ...e, y: .2 }, .6, 1.2); view.jolt(.5); return true;
        case 'zorShrink': view.word('EEP!', '#ff5fa8', e.x, 2.4, e.z, 2.8); view.chunks(12, [cream, gilt], { ...e, y: .8 }, .5, 1); return true;
        case 'zorBonk': view.word(pick('SQUASH!', 'BOINK!', 'NOT THE CROWN!'), '#ffc81f', e.x, 2.2, e.z, 3); view.wave(e.x, .1, e.z, 1.4, C.yellow); view.jolt(.35); return true;
        case 'zorLunge': over('HAVE AT YOU!', '#f26b1d', 2.6); return true;
        case 'zorSwish': view.chunks(5, [cream, velvet], { ...e, y: .4 }, .35, .6); return true;
        case 'zorSlip': over('WHOA— WHOA— WHOA—', '#59b8e8', 3); return true;
        case 'zorTrip': view.word('KER-FLUMP!', '#e4251b', e.x, 2, e.z, 4); view.wave(e.x, .1, e.z, 1.8, C.cream); view.chunks(18, [velvet, gilt, cream], { ...e, y: .3 }, .6, 1.3); view.jolt(.5); return true;
        case 'zorUp': over('NOBODY SAW THAT!', '#6a35b8', 3); return true;
        case 'recover': over(b.phase === 2 ? 'I WAS GOING TO STAND ANYWAY!' : 'FINE! SWORDS!', '#f26b1d', 4.2); view.chunks(26, [velvet, gilt, yellow, ink], { ...e, y: Math.max(1, e.y) }, .8, 1.5); view.jolt(.5); return true;
        case 'zorLast': over('MY CAPE!', '#e4251b', 4.6); return true;
        case 'bossDown': view.jolt(.7); view.chunks(30, [velvet, gilt, cream, yellow, pink, orange, red], { ...e, y: .6 }, .8, 1.6); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      order -= dt; const done = b.dead > 0 || game.won, went = Math.hypot(b.x - lx, b.z - lz); stride += went / (2.4 * Math.max(.8, b.size)); lx = b.x; lz = b.z; const want = Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * 10); const fl = b.flash > 0 ? .55 : 0; a.fig.material.uniforms.uFlash.value.set(1, 1, 1, fl); a.root.rotation.order = 'YXZ'; a.root.rotation.x = 0; a.root.rotation.z = 0;
      const S = 1.2 * b.size; a.root.scale.setScalar(S); a.shadow.userData.size = .5 * b.size; chair.visible = b.phase === 1 && !done; stick.visible = b.phase === 3 && !done; let mood: Mood = b.mode as Mood;
      if (done) {   // the best thing he has ever filmed: runs, treads on the cape, goes over, and the splice puts him back
        const k = (cut += dt) % 1.7, was = (cut - dt) % 1.7 > k, run = Math.min(k, .62), over = Math.max(0, Math.min(1, (k - .62) / .2)); if (was) view.jolt(.06); if (k >= .82 && k - dt < .82) { view.word(['FLUMP!', 'AGAIN!', 'ENCORE!'][Math.floor(cut / 1.7) % 3], '#ff5fa8', b.x + 1.2, 2.6, b.z - 1.2, 2.8); view.chunks(8, [velvet, gilt, view.mats.cream], { x: b.x + 1.4, y: .3, z: b.z - 1.4 }, .5, 1); }
        actZorvane(a.fig, t, run * 2.4, over > 0 ? 'trip' : 'flee'); const go = run * 2.6 + over * .5 - 1.2, x = b.x + go, z = b.z - go; view.place(a, x, over * .3, z, .7, -.7, 0); a.root.rotation.x = over * over * 1.5; return;
      }
      if (b.phase === 1) { const wob = game.films!.film === 'moon' ? .16 : .04; mood = order > 0 ? (b.ray ? 'call' : 'order') : 'reign'; actZorvane(a.fig, t, 0, mood); view.place(a, b.x, b.y - .28, b.z, Math.sin(yaw), Math.cos(yaw), 0); a.shadow.scale.setScalar(.95); chair.position.set(b.x, b.y, b.z); chair.rotation.set(Math.sin(t * 1.9) * wob, yaw, Math.cos(t * 1.5) * wob); a.root.rotation.x = Math.sin(t * 1.9) * wob; a.root.rotation.z = Math.cos(t * 1.5) * wob; jets.forEach(j => j.scale.setScalar(.7 + Math.random() * .7)); }
      else {
        const flat90 = mood === 'trip' ? Math.min(1, (4.6 - b.t) * 7) * (b.t < .35 ? b.t / .35 : 1) : 0; if (mood === ('grow' as Mood) || mood === ('reign' as Mood)) mood = 'order'; actZorvane(a.fig, b.size > 2 ? Math.floor(t * 12) / 12 : t, stride, mood); view.place(a, b.x + (b.flash > 0 ? Math.sin(t * 80) * .05 : 0), flat90 * .3, b.z, Math.sin(yaw), Math.cos(yaw), 0); a.root.rotation.x = flat90 * 1.5;
        if (b.phase === 3) { a.root.updateMatrixWorld(true); const p = V3(0, 0, 0); a.fig.bone.handR.getWorldPosition(p); stick.position.copy(p); stick.quaternion.copy(euler(0, yaw)).multiply(euler(mood === 'lunge' ? 1.5 : mood === 'coil' ? -.5 : mood === 'trip' ? 1.6 : .5 + Math.sin(t * 5) * .15, 0, mood === 'slip' ? Math.sin(t * 20) * .8 : 0)); stick.scale.setScalar(1.15); }
        if (mood === 'trip' && Math.random() < .25) view.chunks(1, [view.mats.yellow], { x: b.x + b.fx * 1.6 + Math.random() - .5, y: 1, z: b.z + b.fz * 1.6 + Math.random() - .5 }, .4, .3);
      }
      const r = b.ray, on = Math.sin(t * 34) > 0; mark.visible = !!r && r.warn > 0; burn.visible = core.visible = b.burning; if (r) for (const [m, w] of [[mark, LANE * 2], [burn, LANE * 2], [core, .5]] as const) { m.position.set(r.along === 'x' ? long / 2 + .5 : r.at, m === mark ? .07 : 1.2, r.along === 'x' ? r.at : FLOOR.d / 2 + .5); m.scale.set(r.along === 'x' ? long - 1 : w * (m === mark ? 1 : .9 + Math.sin(t * 50) * .1), 1, r.along === 'x' ? w * (m === mark ? 1 : .9 + Math.sin(t * 50) * .1) : FLOOR.d - 1); } (mark.material as THREE.MeshBasicMaterial).opacity = on ? .7 : .3; if (b.burning && r) for (let i = 0; i < 2; i++) { const q = Math.random(); view.chunks(1, [view.mats.orange, view.mats.yellow], { x: r.along === 'x' ? 1 + q * (long - 2) : r.at, y: .2, z: r.along === 'x' ? r.at : 1 + q * (FLOOR.d - 2) }, .5, .7); }
      aim.visible = b.mode === 'coil'; aim.position.set(b.x, .02, b.z); aim.rotation.y = Math.atan2(b.fx, b.fz); (aim.material as THREE.MeshBasicMaterial).opacity = on ? .7 : .3;
      rings.forEach(({ m, o }, i) => { const q = b.rings[i]; m.visible = o.visible = !!q; if (!q) return; m.geometry.dispose(); o.geometry.dispose(); const band = (a: number, b: number) => new THREE.RingGeometry(Math.max(.01, a), b, 56).rotateX(-PI / 2); m.geometry = band(q.r - .3, q.r + .12); o.geometry = band(q.r - .4, q.r + .22); m.position.set(q.x, .3, q.z); o.position.set(q.x, .27, q.z); });
    },
  };
}
