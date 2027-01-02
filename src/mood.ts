// Night, lamplight and weather, for the sets that ask for them. Everywhere else it is always noon in the studio.
import * as THREE from 'three';
import { comfort } from './comfort';
import { LAMPS, shared } from './ink';
import type { Level } from './level';

/** dark: what is left of white where no lamp reaches. */
export interface Mood { dark: number; /** Another sky than the reel's own. */ sky?: [number, number]; rain?: boolean; /** Ash coming down and sparks going up. */ ash?: boolean; /** Mist lying at this height. */ mist?: number; /** Thunder, a long way off. */ storm?: boolean; /** Ice shiny enough to see lamps in. */ ice?: boolean }
interface Lamp { at: THREE.Vector3; reach: number; tint: THREE.Color; /** Can it be seen in a puddle? */ seen: boolean }
const lamp = (x: number, y: number, z: number, reach: number, color: number, seen: boolean, strength = 1): Lamp => ({ at: new THREE.Vector3(x, y, z), reach, tint: new THREE.Color(color).multiplyScalar(strength), seen });
/** How far the rain reaches round whatever the camera is looking at: across, up. And how much of it there is. */
const WIDE = 26, TALL = 16, DROPS = 420;

/** Each streak is a thin strip that falls for ever, and always falls round the camera. */
function shower() {
  const at: number[] = [], seed: number[] = [], faces: number[] = [];
  for (let i = 0; i < DROPS; i++) { const s = [Math.random(), Math.random(), Math.random(), Math.random()]; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { at.push(a, b, 0); seed.push(...s); } faces.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 4)); g.setIndex(faces);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...shared, uMid: { value: new THREE.Vector3() } },
    vertexShader: `attribute vec4 seed; uniform vec3 uMid,uRight; uniform float uTime; varying float vPale;
    void main(){ vec3 box=vec3(${WIDE}.,${TALL}.,${WIDE}.), p=seed.xyz*box; p.y-=uTime*(17.+seed.w*6.); p.x-=uTime*2.2; p=mod(p-uMid,box)-box*.5+uMid; p.y+=3.;
      vec3 fall=normalize(vec3(-.13,-1.,0.)); p+=uRight*position.x*(.011+.009*seed.w)-fall*position.y*(.5+.5*seed.w); vPale=seed.w; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: 'varying float vPale; void main(){ gl_FragColor=vec4(mix(vec3(.56,.68,1.),vec3(.95,.97,1.),vPale),.34+.3*vPale); }',
  }));
  m.frustumCulled = false; m.renderOrder = 3; return m;
}
/** Ash sifting down, and a few sparks on their way up. */
function cinders() {
  const n = 190, at: number[] = []; for (let i = 0; i < n; i++) at.push(Math.random(), Math.random(), Math.random());
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...shared, uMid: { value: new THREE.Vector3() } },
    vertexShader: `uniform vec3 uMid; uniform float uTime; varying float vHot; void main(){ vec3 box=vec3(${WIDE}.,${TALL}.,${WIDE}.),p=position*box; float k=fract(position.x*91.7); vHot=step(.72,k); p.y+=uTime*(vHot>.5?1.1+k:-.55-k*.5); p.x+=sin(uTime*.7+k*40.)*.6+uTime*.25; p=mod(p-uMid,box)-box*.5+uMid; p.y+=3.; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_PointSize=(vHot>.5?.12:.13+.06*k)*projectionMatrix[1][1]*uTall; }`.replace('uniform float uTime;', 'uniform float uTime,uTall;'),
    fragmentShader: 'varying float vHot; void main(){ vec2 q=gl_PointCoord-.5; if(abs(q.x)+abs(q.y)>.5) discard; gl_FragColor=vHot>.5?vec4(1.,.82,.3,1.):vec4(.24,.13,.2,.8); }',
  }));
  m.material.uniforms.uTall = { value: 400 }; m.onBeforeRender = r => { m.material.uniforms.uTall.value = r.domElement.height / 2; }; m.frustumCulled = false; m.renderOrder = 3; return m;
}
/** Banks of mist, printed in dots, sliding about at knee height. They thin out towards the edge of the world, so that it can always be seen. */
function fog(level: Level, y: number) {
  const on = (c: number, r: number) => (level.heights[r]?.[c] ?? -Infinity) > -Infinity, at: number[] = [], land: number[] = [], faces: number[] = [], n = level.cols + 1;
  for (let r = 0; r <= level.rows; r++) for (let c = 0; c <= level.cols; c++) { at.push(c, y, r); land.push(on(c, r) && on(c - 1, r) && on(c, r - 1) && on(c - 1, r - 1) ? 1 : 0); if (c < level.cols && r < level.rows && on(c, r)) { const q = r * n + c; faces.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('land', new THREE.Float32BufferAttribute(land, 1)); g.setIndex(faces);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...shared }, vertexShader: 'attribute float land; varying float vLand; varying vec3 w; void main(){ vLand=land; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: `varying float vLand; varying vec3 w; uniform vec3 uRight,uUp; uniform float uTime;
    void main(){ vec2 p=w.xz*.34+vec2(uTime*.09,-uTime*.05); float f=sin(p.x*1.3+sin(p.y*1.1+uTime*.1)*1.6)+sin(p.y*1.7+sin(p.x*.8)*1.9)+.5*sin(p.x*3.1-p.y*2.3);
      vec2 q=vec2(dot(w,uRight),dot(w,uUp))*7.; q=mat2(.7071,.7071,-.7071,.7071)*q; float c=length(fract(q)-.5),a=fwidth(q.x)+.02,r=.56*smoothstep(.5,2.1,f)*vLand,k=(1.-smoothstep(r-a,r+a,c))*step(.02,r); if(k<.01) discard; gl_FragColor=vec4(.72,.9,.94,k*.34); }`,
  }));
  m.renderOrder = 3; return m;
}

export class Lighting {
  /** Street lamps, windows and anything else that stays put. */ private fixed: Lamp[] = []; /** Only for this frame: the heroes' own spotlights, and everything else that moves. */ private spots: Lamp[] = []; private moving: Lamp[] = [];
  private rain: ReturnType<typeof shower> | null = null; private ash: ReturnType<typeof cinders> | null = null; private dark = new THREE.Color(); /** Seconds to the next lightning, and seconds since the last. */ private next = 5; private since = 99; private heard = true;
  constructor(private mood: Mood | undefined, room: THREE.Group, level: Level | null) {
    if (!mood || !level) return; this.dark.setHex(mood.dark); if (mood.rain) room.add(this.rain = shower()); if (mood.ash) room.add(this.ash = cinders()); if (mood.mist !== undefined) room.add(fog(level, mood.mist));
  }
  /** Another colour of dark, or some of the way towards one. */
  wash(dark: number, k: number) { this.dark.lerp(new THREE.Color(dark), k); }
  get raining() { return this.rain !== null; }
  /** True once for each rumble, a moment after the flash. */
  thunder() { if (this.heard || this.since < .9) return false; return this.heard = true; }
  /** strength: over one, and it bleaches what it falls on. */
  fix(x: number, y: number, z: number, reach: number, color: number, strength = 1) { this.fixed.push(lamp(x, y, z, reach, color, true, strength)); }
  shine(x: number, y: number, z: number, reach: number, color: number, seen = true) { if (this.mood) this.moving.push(lamp(x, y, z, reach, color, seen)); }
  follow(x: number, y: number, z: number, reach: number, color: number) { if (this.mood) this.spots.push(lamp(x, y, z, reach, color, false)); }
  /** Tells every painted thing what light it is in. There is room for so many lamps: the heroes' first, then the ones nearest the picture. Any that cannot be seen at all are left out, because every one costs time. wide, tall: half the picture. */
  draw(mid: THREE.Vector3, dt: number, wide: number, tall: number) {
    const { mood } = this; shared.uNight.value = mood ? 1 : 0; shared.uWet.value = this.rain ? 1 : 0; shared.uIce.value = mood?.ice ? 1 : 0; shared.uLampCount.value = 0; if (!mood) return;
    this.since += dt; if (mood.storm && (this.next -= dt) <= 0) { this.next = 9 + Math.random() * 9; this.since = 0; this.heard = false; }
    // One slow swell of light, and none at all for anyone who has turned flashing off
    const sky = comfort.flashes ? Math.max(0, 1 - this.since / .7) * .55 : 0; shared.uDark.value.set(this.dark.r, this.dark.g, this.dark.b).lerp(new THREE.Vector3(.95, .97, 1.1), sky);
    const off = new THREE.Vector3(), here = (l: Lamp) => { off.copy(l.at).sub(mid); const x = Math.abs(off.dot(shared.uRight.value)), y = off.dot(shared.uUp.value); return x < wide + l.reach && y < tall + Math.max(l.reach, l.at.y * 2 + 2) && y > -tall - l.reach; }, far = (l: Lamp) => l.at.distanceTo(mid) - l.reach, lit = [...this.spots, ...[...this.moving, ...this.fixed].filter(here).sort((a, b) => far(a) - far(b))].slice(0, LAMPS); this.spots = []; this.moving = [];
    lit.forEach((l, i) => { shared.uLampAt.value[i].set(l.at.x, l.at.y, l.at.z, l.reach); shared.uLampTint.value[i].set(l.tint.r, l.tint.g, l.tint.b, l.seen ? 1 : 0); }); shared.uLampCount.value = lit.length;
    for (const m of [this.rain, this.ash]) m?.material.uniforms.uMid.value.copy(mid);
  }
}
