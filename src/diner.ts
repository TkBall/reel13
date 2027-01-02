// Draws the ooze, the ice it turns into, the canisters that do it, and everybody caught in between.
import * as THREE from 'three';
import type { Foe, Game, GameEvent } from './sim';
import type { View } from './view';
import { ball, box, build, C, flat, ring, shared, toon, tube, type Shape } from './ink';
import { CHILL, ICE, THAW } from './ooze';
export const GOO = 0xf23a86, DEEP = 0xb01464, PALE = 0xff9ac4, FROST = 0xbfeeff;
const PI = Math.PI, TALL = 2.5;
/** One sheet for all of it. The map says how much ooze is in each square and how high, and the edges find their own way in between. */
const sheet = (map: THREE.DataTexture, cols: number, rows: number) => new THREE.ShaderMaterial({
  uniforms: { ...shared, map: { value: map }, size: { value: new THREE.Vector2(cols + 2, rows + 2) }, goo: { value: new THREE.Color(GOO) }, deep: { value: new THREE.Color(DEEP) }, pale: { value: new THREE.Color(PALE) } },
  vertexShader: `uniform sampler2D map; uniform vec2 size; uniform float uTime; varying vec3 vW; varying vec2 vU;
    void main(){ vec4 w=modelMatrix*vec4(position,1.); vU=(w.xz+1.)/size; vec4 m=texture2D(map,vU); w.y=.05+m.g*${TALL.toFixed(1)}*smoothstep(.5,.86,m.r)+(sin(w.x*2.3+uTime*1.7)+sin(w.z*2.9-uTime*1.3))*.022; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform sampler2D map; uniform vec2 size; uniform float uTime; uniform vec3 goo,deep,pale,uSun,uCam; varying vec3 vW; varying vec2 vU;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float lift(vec2 p){ vec4 m=texture2D(map,(p+1.)/size); return m.g*${TALL.toFixed(1)}*smoothstep(.5,.86,m.r); }
    float skin(vec2 p){ return noise(p*1.25+vec2(uTime*.16,-uTime*.11))*.65+noise(p*2.9-vec2(uTime*.22,uTime*.05))*.35; }
    void main(){
      float a=texture2D(map,vU).r+(noise(vW.xz*2.4+uTime*.2)-.5)*.17, w=fwidth(a)+.002; if(a<.5) discard;
      vec2 p=vW.xz; float h=skin(p),e=.06; float q0=.16; vec3 slope=normalize(vec3(lift(p-vec2(q0,0.))-lift(p+vec2(q0,0.)),q0*2.,lift(p-vec2(0.,q0))-lift(p+vec2(0.,q0))));
      vec3 n=normalize(slope+vec3(h-skin(p+vec2(e,0.)),0.,h-skin(p+vec2(0.,e)))*6.);
      float l=dot(n,uSun), s=fwidth(l)+.01; vec3 c=mix(deep,goo,smoothstep(.62-s,.62+s,l)); c=mix(c,mix(goo,pale,.55),smoothstep(.93-s,.93+s,l));
      float g=dot(n,normalize(uSun+uCam)), gs=fwidth(g)+.004; c=mix(c,vec3(1.,.96,.98),smoothstep(.987-gs,.987+gs,g)*step(.62,h));
      vec2 q=p*1.1,i=floor(q); float r=hash(i),t=fract(uTime*(.22+r*.2)+r*7.),d=length(fract(q)-vec2(.3+.4*hash(i+3.),.3+.4*hash(i+9.))),R=t*.2; if(r>.55&&t<.93){ float k=fwidth(d); c=mix(c,vec3(.102,.063,.188),smoothstep(R+.035+k,R+.035,d)*smoothstep(R-k,R,d)); c=mix(c,pale,smoothstep(R,R-k,d)*.8); }
      c=mix(deep*.8,c,smoothstep(.56-w,.56+w,a)); c=mix(vec3(.102,.063,.188),c,smoothstep(.52-w,.52+w,a)); gl_FragColor=vec4(c,1.);
    }`, side: THREE.DoubleSide,
});
const slab = (): Shape[] => [box(.97, 1, .97, 0x8fd8f4, 0, -.5), box(.9, .05, .9, 0xe6fbff, 0, .012), box(.5, .012, .06, 0xffffff, -.08, .042, -.18, [0, .6, 0]), box(.3, .012, .05, 0xffffff, .16, .042, .2, [0, .6, 0]), box(.2, .3, .03, 0xe6fbff, -.2, -.22, .49), box(.03, .24, .22, 0xe6fbff, .49, -.2, .14)];
const cracks = (): Shape[] => [box(.62, .016, .045, 0x2b7c8c, -.02, .046, .04, [0, .5, 0]), box(.4, .016, .04, 0x2b7c8c, .2, .046, -.14, [0, -.7, 0]), box(.34, .016, .04, 0x2b7c8c, -.22, .046, .18, [0, -1.1, 0])];
const canister = (): Shape[] => [tube(.33, .35, .14, 0x2a2060, 0, .07), tube(.29, .29, 1.02, C.yellow, 0, .64), ball(.29, C.yellow, 0, 1.15, 0, 1, .62, 1), tube(.3, .3, .17, 0xfff1cf, 0, .86), tube(.3, .3, .06, C.ink, 0, .34), tube(.07, .09, .2, C.chrome, 0, 1.38), ring(.13, .035, C.red, 0, 1.5, 0, [PI / 2, 0, 0]), box(.26, .05, .05, C.red, 0, 1.5), box(.05, .05, .26, C.red, 0, 1.5), ...[0, 1, 2].flatMap(i => [box(.2, .035, .02, 0x2b7c8c, 0, .66, .29, [0, 0, i * PI / 3])]), ...[0, 1, 2].flatMap(i => [box(.02, .2, .035, 0x2b7c8c, .29, .66, 0, [i * PI / 3, 0, 0])])];
interface Can { root: THREE.Group; paint: THREE.ShaderMaterial; bar: THREE.Mesh; reach: THREE.Mesh; ringMat: THREE.MeshBasicMaterial }

export class Diner {
  private map: THREE.DataTexture | null = null; private shown = new Float32Array(0); private ice: { o: THREE.Group; crack: THREE.Object3D; paint: THREE.ShaderMaterial }[] = []; private cans: Can[] = []; private blocks = new Map<Foe, THREE.Mesh>();
  readonly goo = flat(GOO); private pale = flat(PALE); private frost = flat(FROST); private glaze = flat(0x9fe6ff, .42);
  constructor(private view: View, private game: Game) {
    const { ooze, level } = game; if (!ooze) return; const { cols, rows } = level, W = cols + 2, H = rows + 2;
    this.map = new THREE.DataTexture(new Uint8Array(W * H * 4), W, H); this.map.magFilter = this.map.minFilter = THREE.LinearFilter; this.shown = new Float32Array(W * H);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(cols + 1, rows + 1, (cols + 1) * 7, (rows + 1) * 7).rotateX(-PI / 2).translate(cols / 2, 0, rows / 2), sheet(this.map, cols, rows)); m.frustumCulled = false; view.room.add(m);
    for (const q of ooze.cells) { const o = new THREE.Group(), paint = toon(), crack = build(cracks(), paint, 0); o.add(build(slab(), paint, .02), crack); o.position.set(q.c + .5, 0, q.r + .5); o.rotation.y = ((q.c + q.r) % 2) * PI / 2; o.visible = false; view.room.add(o); this.ice.push({ o, crack, paint }); }
    for (const q of ooze.cans) { const root = new THREE.Group(), paint = toon(false, .85), ringMat = flat(0x9fe6ff, .5), bar = new THREE.Mesh(new THREE.CylinderGeometry(.31, .31, 1, 18).translate(0, .5, 0), flat(0x59e0ff)), reach = new THREE.Mesh(new THREE.RingGeometry(CHILL - .1, CHILL, 56).rotateX(-PI / 2), ringMat); root.add(build(canister(), paint, .025), bar); root.position.set(q.x, q.y, q.z); reach.position.set(q.x, q.y + .09, q.z); view.room.add(root, reach); this.cans.push({ root, paint, bar, reach, ringMat }); }
  }
  event(e: GameEvent) {
    const { view, goo, pale, frost } = this, { cream, yellow, red, ink, cyan, orange, tin } = view.mats, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)]; if (!this.game.ooze) return false;
    switch (e.name) {
      case 'freeze': view.word(pick('KRRRAKLE!', 'FFFROZEN!', 'BRRRANG!'), '#2b9ac8', e.x, e.y + 2.4, e.z, 3); for (const r of [1, .7, .4]) view.wave(e.x, e.y + .14, e.z, CHILL * r, r === .7 ? 0xffffff : 0x9fe6ff); view.chunks(22, [frost, cream, cyan], { ...e, y: e.y + .8 }, .5, 1.3); view.jolt(.3); return true;
      case 'canFull': view.word('DING!', '#ffc81f', e.x, e.y + 2.1, e.z, 1.2); return true;
      case 'thaw': if (Math.random() < .3) view.chunks(3, [frost, pale], { ...e, y: .1 }, .35, .4); return true;
      case 'eaten': if (Math.random() < .4) view.chunks(3, [goo, pale], { ...e, y: .1 }, .35, .4); return true;
      case 'gloop': view.word(pick('GLOOOP!', 'SHLURP!', 'BLUB!'), '#ff3a86', e.x, 1, e.z, 2.4); view.chunks(16, [goo, pale, goo], { ...e, y: .2 }, .6, 1.1); view.wave(e.x, .1, e.z, 1.3, PALE); return true;
      case 'iceSmash': view.word(pick('KER-SMASH!', 'TINKLE!', 'SHATTERED!'), '#2b9ac8', e.x, e.y + 1.2, e.z, 2.5); view.chunks(20, [frost, cream, frost, goo], e, .7, 1.3); view.jolt(.22); return true;
      case 'blobHop': if (e.n > 1) view.word('BOING', '#ff3a86', e.x, e.y + .6 + e.n * .4, e.z, 1); return true;
      case 'blobSplit': view.word(pick('SPLORCH!', 'TWO OF THEM?!', 'SPLUB!'), '#ff3a86', e.x, e.y + .9, e.z, 2); view.chunks(12, [goo, pale, goo], e, .6); view.jolt(.1); return true;
      case 'greaserSnap': view.word('SNAP!', '#6a35b8', e.x + .3, e.y + 2.6, e.z, 1.2); return true;
      case 'shake': view.word('ORDER UP!', '#fff1cf', e.x, e.y + 2.8, e.z, 1.7); return true;
      case 'milkshake': view.word(pick('SPLAT!', 'STRAWBERRY!', 'SPLOOSH!'), '#ff5fa8', e.x, e.y + .8, e.z, 1.7); view.wave(e.x, e.y + .08, e.z, 1.1, PALE); view.chunks(11, [pale, cream, red], { ...e, y: e.y + .2 }, .5, .8); return true;
      case 'comb': view.word('SHWIP!', '#e4251b', e.x, e.y + 1.7, e.z, 1.7); view.wave(e.x, e.y + .9, e.z, .8, C.cream); return true;
      case 'splat': view.word(pick('WIPE-OUT!', 'SPLORT!', 'DADDY-NO!'), '#6fbf2a', e.x, e.y + 1, e.z, 2.1); view.chunks(16, [this.view.mats.cyan, flat(0x9ad83a), ink, flat(0x9ad83a)], e, .7, 1.1); view.jolt(.15); return true;
      case 'jukeWarn': view.word(e.n ? 'DOOM… DOOM…' : 'SCRRRATCH', '#6a35b8', e.x, e.y + 2.9, e.z, 1.6); if (e.n) view.wave(e.x, e.y + .08, e.z, 2.7, 0xffc81f); return true;
      case 'jukeBeat': view.word('BA-DOOOOM!', '#f26b1d', e.x, e.y + 2.5, e.z, 2.8); for (const r of [1, .72, .44]) view.wave(e.x, e.y + .12, e.z, 2.7 * r, r === .72 ? 0xff5fa8 : 0xffc81f); view.jolt(.35); return true;
      case 'jukeDisc': view.word(pick('B-SIDE!', 'FLIP SIDE!', 'NUMBER ONE!'), '#35a8a0', e.x, e.y + 2.8, e.z, 1.8); return true;
      case 'jukeDie': view.word('TWANNNG!', '#e4251b', e.x, e.y + 1.8, e.z, 3); view.chunks(26, [red, yellow, tin, ink, goo, orange], { ...e, y: e.y + .6 }, .9, 1.4); view.jolt(.4); return true;
      default: return false;
    }
  }
  draw(t: number, dt: number) {
    const { ooze, foes, level, heroes } = this.game; if (!ooze || !this.map) return; const { cols } = level, W = cols + 2, data = this.map.image.data as Uint8Array, at = (c: number, r: number) => (r + 1) * W + c + 1;
    for (let i = 3; i < data.length; i += 4) data[i - 2] = 0;
    for (const q of ooze.cells) {
      const i = at(q.c, q.r), want = q.goo ? 1 : q.bite * .42; this.shown[i] += (want - this.shown[i]) * Math.min(1, dt * (q.goo ? 5 : 9)); data[i * 4] = this.shown[i] * 255; const h = q.ice > 0 ? 0 : ooze.swell(q) / TALL * 255;
      if (h > 0) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!ooze.at(q.c + a, q.r + b) || !a && !b) { const k = at(q.c + a, q.r + b) * 4 + 1; data[k] = Math.max(data[k], h); }
    }
    this.map.needsUpdate = true;
    ooze.cells.forEach((q, i) => { const { o, crack, paint } = this.ice[i], on = q.ice > 0; o.visible = on; if (!on) return; const going = q.ice < THAW, up = Math.min(1, (ICE - q.ice) / .16); o.position.set(q.c + .5 + (going ? Math.sin(t * 60 + i) * .018 : 0), q.held + .05 - (1 - up) * .5, q.r + .5); o.scale.y = Math.max(1, q.held + .6); crack.visible = q.ice < THAW * 1.6; paint.uniforms.uFlash.value.set(1, .25, .55, going && Math.sin(t * (22 - q.ice * 4)) > 0 ? .5 : 0); });
    ooze.cans.forEach((q, i) => { const a = this.cans[i], full = q.full === 1, near = heroes.some(h => !h.down && Math.hypot(h.x - q.x, h.z - q.z) < 6); a.paint.uniforms.uFlash.value.set(full ? 1 : .35, full ? 1 : .3, full ? 1 : .5, full ? (Math.sin(t * 5 + i) > .7 ? .35 : 0) : .55); a.bar.visible = !full; a.bar.scale.y = Math.max(.02, q.full * 1.02); a.bar.position.y = .13; a.root.rotation.z = full ? Math.sin(t * 3 + i) * .02 : Math.sin(t * 40) * .02 * q.full; a.reach.visible = full && near; a.ringMat.opacity = .35 + Math.sin(t * 5) * .15; if (!full && Math.random() < .08) this.view.chunks(1, [this.frost], { x: q.x, y: q.y + 1.5, z: q.z }, .3, .3); });
    for (const [f, m] of this.blocks) if (!foes.includes(f) || f.ice <= 0) { this.view.room.remove(m); this.blocks.delete(f); }
    for (const f of foes) if (f.ice > 0) { let m = this.blocks.get(f); if (!m) { m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), this.glaze); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xffffff }))); m.rotation.set(.3, f.wander, .2); this.view.room.add(m); this.blocks.set(f, m); } const k = f.kind === 'blob' ? .45 + f.size * .22 : 1; m.position.set(f.x + (f.ice < .8 ? Math.sin(t * 60) * .03 : 0), f.y + k * .95, f.z); m.scale.set(k * .95, k * 1.25, k * .95); }
  }
}
