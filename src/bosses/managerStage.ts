// Draws the Floor Manager, his till receipts, and however much of him is currently trailing behind.
import { blink } from '../comfort'; import * as THREE from 'three';
import type { Game, GameEvent } from '../sim';
import type { BossStage } from '../reel';
import type { View } from '../view';
import { box, build, C, flat, toon, tube } from '../ink';
import { actManager } from '../acting';
import { CORNERS, FLOOR, LASH, TAG, type Manager } from './manager';
export function managerStage(view: View, game: Game): BossStage {
  const b = game.boss as Manager, a = view.player('manager', .85), linen = flat(0xf0dcae); let yaw = 0, lx = b.x, lz = b.z, spin = 0; const strip = (w: number, l: number, m: THREE.Material) => new THREE.Mesh(new THREE.PlaneGeometry(w, l, 1, 30).rotateX(-Math.PI / 2).translate(0, 0, l / 2), m);
  const warn = strip(1.1, LASH, flat(C.red, .45)), bill = strip(.62, LASH, flat(0xffffff)), lines = new THREE.Group(); for (let i = 0; i < 15; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(i % 3 ? .4 : .5, .09).rotateX(-Math.PI / 2), flat(i % 5 ? C.ink : C.red)); q.position.set(0, .03, .5 + i * .6); lines.add(q); } bill.add(lines); view.room.add(warn, bill);
  for (const c of CORNERS) { const m = build([tube(.62, .66, .08, 0x3a2050, c.x, .04, c.z), tube(.54, .54, .03, 0xfff1cf, c.x, .09, c.z)], toon(), .02); view.room.add(m); }
  const tail: THREE.Vector3[] = Array.from({ length: 26 }, () => new THREE.Vector3(b.x, .1, b.z)), band = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 25), linen); band.frustumCulled = false; view.room.add(band);
  const tags = Array.from({ length: 6 }, () => { const mark = new THREE.Mesh(new THREE.RingGeometry(TAG - .13, TAG, 36).rotateX(-Math.PI / 2), flat(C.red, .95)), dark = new THREE.Mesh(new THREE.CircleGeometry(TAG, 36).rotateX(-Math.PI / 2), flat(C.ink, .4)), tag = build([box(1.3, .9, .16, C.yellow, 0, .5), box(1.1, .7, .18, 0xfff6dd, 0, .5), box(.7, .12, .2, C.red, 0, .62), box(.5, .12, .2, C.red, 0, .4), tube(.1, .1, .22, C.ink, -.5, .8, 0, [Math.PI / 2, 0, 0])], toon(), .03); view.room.add(mark, dark, tag); return { mark, dark, tag }; });
  return {
    look: new THREE.Vector3(FLOOR.w / 2 - .7, .4, FLOOR.d / 2 - .7), zoom: 1.24, dispose: () => a.fig.dispose(),
    event(e: GameEvent) {
      const { cream, orange, yellow, ink, red } = view.mats, over = (w: string, c: string, s: number) => view.word(w, c, e.x, 4.2, e.z, s);
      switch (e.name) {
        case 'managerWrap': if (Math.random() < .3) view.word('FLUMP!', '#b08a58', e.x, 3, e.z, 1.4); view.chunks(2, [linen], { ...e, y: 1.6 }, .4, .6); return true;
        case 'managerSnag': view.word(e.n ? 'RRRRIP!' : 'RRRRRRRRIP!', '#e4251b', e.x, 3.9, e.z, e.n ? 3 : 4); view.chunks(14, [linen, linen, cream], { ...e, y: 1.8 }, .6, 1.2); view.jolt(.25); return true;
        case 'managerSpun': over('HE’S COMING UNDONE!', '#4fae3a', 4); spin = 1; view.jolt(.45); return true;
        case 'managerRewrap': over('AHEM.', '#6a35b8', 2.4); return true;
        case 'managerWarn': over('YOUR BILL, SIR!', '#f26b1d', 3); return true;
        case 'managerLash': view.word('KER-CHING!', '#4fae3a', e.x, 3.4, e.z, 3.4); view.jolt(.25); return true;
        case 'managerSale': over('EVERYTHING MUST GO!', '#e4251b', 3.6); return true;
        case 'managerTag': view.word('SLASHED!', '#ffc81f', e.x, 1.8, e.z, 2); view.wave(e.x, .1, e.z, TAG, C.yellow); view.chunks(8, [yellow, cream], { ...e, y: .2 }, .5, .9); view.jolt(.2); return true;
        case 'managerBell': over('DING! SERVICE!', '#ffc81f', 3); return true;
        case 'managerHit': view.chunks(4, [linen, cream, orange], { ...e, y: e.y + 1.2 }, .5); return true;
        case 'recover': over('I SHALL FETCH MY SUPERVISOR!', '#f26b1d', 3.6); view.chunks(16, [linen], { ...e, y: 2 }, .6, 1.2); view.jolt(.4); return true;
        case 'bossDown': view.finale(() => ({ x: b.x - 1 + Math.random() * 2, y: .5 + Math.random() * 2.4, z: b.z - 1 + Math.random() * 2 }), [linen, linen, cream, yellow, ink, orange, red]); return true;
        default: return false;
      }
    },
    draw(t: number, dt: number) {
      const down = b.dead > 0 || game.won, limp = down || b.open; a.stride += Math.hypot(b.x - lx, b.z - lz) / 2.2; lx = b.x; lz = b.z; spin = Math.max(0, spin - dt * .7); const want = Math.atan2(b.fx, b.fz); let d = want - yaw; d -= Math.round(d / 6.2832) * 6.2832; yaw += d * Math.min(1, dt * 7); const face = yaw + (limp ? t * (down ? 14 : 5) + spin * spin * 26 : 0);
      view.place(a, b.x + (b.flash > 0 ? Math.sin(t * 80) * .05 : 0), 0, b.z, Math.sin(face), Math.cos(face), 0); a.root.scale.setScalar(1.12); actManager(a.fig, t, a.stride, limp ? 'spun' : b.mode, b.phase); a.paint.uniforms.uFlash.value.set(1, 1, 1, b.flash > 0 ? .55 : 0);
      // How much of him is loose. More, the closer he is to coming apart
      const loose = limp ? 1 : Math.max(.12, 1 - b.wraps / (1 + b.phase)), n = Math.max(3, Math.floor(26 * loose)); tail[0].set(b.x, 1.1, b.z); for (let i = 1; i < 26; i++) { const p = tail[i], q = tail[i - 1], gap = p.distanceTo(q); if (gap > .2) p.lerp(q, (gap - .2) / gap); p.y = Math.max(.06, 1.1 - i * .16) + Math.sin(t * 7 - i * .7) * .04; } const pos = band.geometry.attributes.position; for (let i = 0; i < 26; i++) { const k = Math.min(i, n - 1), p = tail[k], o = tail[Math.max(0, k - 1)], dx = p.x - o.x, dz = p.z - o.z, l = Math.hypot(dx, dz) || 1; pos.setXYZ(i * 2, p.x - dz / l * .13, p.y, p.z + dx / l * .13); pos.setXYZ(i * 2 + 1, p.x + dz / l * .13, p.y + .02, p.z - dx / l * .13); } pos.needsUpdate = true; band.visible = !down;
      const ang = Math.atan2(b.fx, b.fz); warn.visible = b.mode === 'receipt' && !down; bill.visible = b.mode === 'lash' && !down; for (const m of [warn, bill]) { m.position.set(b.x, m === warn ? .06 : .35, b.z); m.rotation.y = ang; } (warn.material as THREE.MeshBasicMaterial).opacity = b.t < .35 && blink(t, 40) ? .8 : .35; if (bill.visible) { bill.scale.z = Math.min(1, (.5 - b.t) * 7); const p = bill.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getZ(i) * 1.6 - t * 24) * .16); p.needsUpdate = true; }
      tags.forEach((h, i) => { const q = b.tags[i], on = !!q && !down; h.mark.visible = h.dark.visible = h.tag.visible = on; if (!q) return; h.mark.position.set(q.x, .06, q.z); h.dark.position.set(q.x, .05, q.z); h.dark.scale.setScalar(Math.max(.15, 1 - q.t * .55)); h.tag.position.set(q.x, q.t * q.t * 9, q.z); h.tag.visible = q.t < .85; h.tag.rotation.set(0, .7 + q.t * 5, .2); });
    },
  };
}
