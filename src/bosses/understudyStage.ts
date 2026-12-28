// Draws The Understudy: your own hero, rather greener than usual, and as many of them as it can manage.
import { blink } from '../comfort'; import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { C, flat } from '../ink';
import { ACT } from '../acting';
import type { Figure } from '../figure';
import type { HeroName } from '../heroes';
import { sprout } from '../polar';
import { FLOOR, LAND, type Understudy } from './understudy';
/** Everything it grows is this colour underneath. */
export const green = (f: Figure, k = .34) => f.material.uniforms.uFlash.value.set(.5, .95, .3, k);
/** Head down, knees going, arms anywhere. */
export const droop = (f: Figure, who: HeroName, t: number) => ACT[who](f, { t, fwd: 0, stride: 0, arms: 'rest', lean: .45 + Math.sin(t * 2.4) * .1, nod: .5, look: Math.sin(t * 1.9) * .5 });
export function understudyStage(view: View, game: Game): BossStage {
  const b = game.boss as Understudy, leafy = flat(0x7fe04a), dark = flat(0x2f7f2f); let who: HeroName | null = null, troupe: ReturnType<View['player']>[] = [], stride = 0, lx = b.x, lz = b.z; const all = new THREE.Vector3(FLOOR.w / 2 - 2.6, .6, FLOOR.d / 2 - 2.6), leaf = sprout(), mark = new THREE.Mesh(new THREE.RingGeometry(LAND - .16, LAND, 40).rotateX(-Math.PI / 2), flat(C.red, .95)), shade = new THREE.Mesh(new THREE.CircleGeometry(LAND, 36).rotateX(-Math.PI / 2), flat(C.ink, .35)); view.room.add(leaf, mark, shade);
  const recast = (n: HeroName) => { for (const a of troupe) { view.room.remove(a.root, a.shadow); a.fig.dispose(); } who = n; troupe = Array.from({ length: 5 }, () => view.player(n, .33)); };
  return {
    look: new THREE.Vector3(FLOOR.w / 2 - .7, .6, FLOOR.d / 2 - .7), zoom: 1.24, whole: () => b.mode === 'cast' ? all : null, dispose: () => { for (const a of troupe) a.fig.dispose(); },
    event(e: GameEvent) {
      const { cream, yellow, red, pink, orange, ink } = view.mats, over = (w: string, c: string, s: number) => view.word(w, c, e.x, e.y + 3.5, e.z, s), pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
      switch (e.name) {
        case 'studyAim': over(pick('WATCH AND LEARN!', 'MY SCENE!', 'LINE!'), '#4fae3a', 2.6); return true;
        case 'studyShoot': view.chunks(3, [leafy, yellow], { ...e, y: e.y + 1.2 }, .35, .6); return true;
        case 'studyLeap': over('TA-DAAA!', '#4fae3a', 2.6); return true;
        case 'studyLand': view.word('KRUMP!', '#4fae3a', e.x, 2, e.z, 2.6); view.wave(e.x, .1, e.z, LAND, 0x7fe04a); view.chunks(10, [leafy, cream], { ...e, y: .2 }, .5, 1); view.jolt(.35); return true;
        case 'studySow': over(pick('BRING ON THE CHORUS!', 'EXTRAS!'), '#4fae3a', 3.2); return true;
        case 'studySplit': view.word('WHO’S WHO?', '#ffc81f', e.x, 3.4, e.z, 4.4); for (const c of b.copies) view.chunks(8, [leafy, cream, dark], { x: c.x, y: 1, z: c.z }, .5, 1); view.jolt(.3); return true;
        case 'studyWrong': view.word(pick('WRONG!', 'NOT ME!', 'TRY AGAIN!'), '#e4251b', e.x, 2.8, e.z, 3); view.chunks(20, [leafy, leafy, dark, pink], { ...e, y: 1 }, .6, 1.4); view.jolt(.3); return true;
        case 'studyWilt': over('OH NO, MY LEAF!', '#ffc81f', 3.8); view.chunks(14, [leafy, cream], { ...e, y: 2.2 }, .5, 1.1); view.jolt(.3); return true;
        case 'studyRise': over('PLACES, EVERYBODY!', '#4fae3a', 3); return true;
        case 'studyBlock': if (Math.random() < .3) view.word(pick('MISSED!', 'I DO THAT TOO!', 'PFFT!'), '#2b7c8c', e.x, e.y + 1.8, e.z, 1.5); view.chunks(1, [leafy], { ...e, y: e.y + .9 }, .35); return true;
        case 'studyHit': view.chunks(4, [leafy, pink, cream], { ...e, y: e.y + .9 }, .5); return true;
        case 'recover': over('I WAS GOING TO CHANGE THAT BIT!', '#f26b1d', 4); view.chunks(16, [leafy, dark], { ...e, y: 1.6 }, .6, 1.2); view.jolt(.4); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - .8 + Math.random() * 1.6, y: .5 + Math.random() * 1.8, z: b.z - .8 + Math.random() * 1.6 }), [leafy, dark, pink, yellow, ink, orange, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      if (who !== b.who) recast(b.who); const me = b.who, down = b.dead > 0 || game.won, many = b.mode === 'cast' && !down; stride += Math.hypot(b.x - lx, b.z - lz) / 2.4; const went = Math.hypot(b.x - lx, b.z - lz) / Math.max(dt, .001); lx = b.x; lz = b.z; leaf.visible = false; const top = 2.45, show = (x: number, y: number, z: number, k: number) => { leaf.visible = k > .02; leaf.position.set(x, y + top, z); leaf.rotation.set(0, Math.PI / 4, Math.sin(t * 24) * .12); leaf.scale.setScalar(Math.max(.01, k * 1.5)); };
      troupe.forEach((a, i) => {
        const c = many ? b.copies[i] : undefined, on = many ? !!c && !c.gone : i === 0; a.root.visible = a.shadow.visible = on; if (!on) return;
        if (c) { view.place(a, c.x, 0, c.z, c.fx, c.fz, 0); ACT[me](a.fig, { t, fwd: 0, stride: 0, kick: b.t < .4 ? 1 : 0 }); green(a.fig, .14); if (c.real) { const u = game.time % 1.7 / .75; show(c.x, 0, c.z, u < 1 ? Math.min(1, Math.sin(u * Math.PI) * 1.9) : 0); } return; }
        const limp = b.open || down; view.place(a, b.x + (b.flash > 0 ? Math.sin(t * 80) * .05 : 0), b.y, b.z, b.fx, b.fz, 0); if (limp) droop(a.fig, me, t * (down ? 3 : 1)); else ACT[me](a.fig, { t, stride, fwd: b.mode === 'duel' ? Math.min(4, went) : 0, grounded: b.mode !== 'leap', vy: b.mode === 'leap' ? b.t - .47 : 0, lean: b.mode === 'crouch' ? .4 : 0, kick: b.mode === 'fire' ? Math.max(0, b.t * 3) : 0, ...(b.mode === 'sow' ? { arms: 'raise' as const } : {}) }); if (b.flash > 0) a.paint.uniforms.uFlash.value.set(1, 1, 1, .55); else green(a.fig, b.mode === 'aim' && blink(t, 40) ? .7 : .34); if (limp) show(b.x + b.fx * .5, -.35, b.z + b.fz * .5, 1);
      });
      const air = (b.mode === 'crouch' || b.mode === 'leap') && !down; mark.visible = shade.visible = air && b.mode === 'leap'; mark.position.set(b.spot.x, .07, b.spot.z); shade.position.set(b.spot.x, .06, b.spot.z); shade.scale.setScalar(Math.max(.2, 1 - b.t * .8));
    },
  };
}
