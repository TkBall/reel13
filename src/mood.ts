// Night, lamplight and rain, for the sets that ask for them. Everywhere else it is always noon in the studio.
import * as THREE from 'three';
import { LAMPS, shared } from './ink';

/** night: 0 noon, 1 midnight. rain: how many drops are in the air at once. None means a dry street. */
export interface Mood { night: number; rain: number }
interface Lamp { at: THREE.Vector3; reach: number; tint: THREE.Color; /** Can it be seen in a puddle? */ seen: boolean }
const lamp = (x: number, y: number, z: number, reach: number, color: number, seen: boolean): Lamp => ({ at: new THREE.Vector3(x, y, z), reach, tint: new THREE.Color(color), seen });
/** How far the rain reaches round whatever the camera is looking at: across, up. */
const WIDE = 26, TALL = 16;

/** Each streak is a thin strip that falls for ever, and always falls round the camera. */
function shower(drops: number) {
  const at: number[] = [], seed: number[] = [], faces: number[] = [];
  for (let i = 0; i < drops; i++) { const s = [Math.random(), Math.random(), Math.random(), Math.random()]; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { at.push(a, b, 0); seed.push(...s); } faces.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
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

export class Lighting {
  /** Street lamps, windows and anything else that stays put. */ private fixed: Lamp[] = []; /** Only for this frame. */ private moving: Lamp[] = []; private rain: ReturnType<typeof shower> | null = null;
  constructor(private mood: Mood | undefined, room: THREE.Group) { if (mood && mood.rain > 0) room.add(this.rain = shower(mood.rain)); }
  get raining() { return this.rain !== null; }
  /** strength: over one, and it bleaches what it falls on. */ fix(x: number, y: number, z: number, reach: number, color: number, strength = 1) { const l = lamp(x, y, z, reach, color, true); l.tint.multiplyScalar(strength); this.fixed.push(l); }
  shine(x: number, y: number, z: number, reach: number, color: number, seen = true) { if (this.mood) this.moving.push(lamp(x, y, z, reach, color, seen)); }
  /** Tells every painted thing what light it is in. There is room for so many lamps, so the ones nearest the picture win. */
  draw(mid: THREE.Vector3) {
    shared.uNight.value = this.mood?.night ?? 0; shared.uWet.value = this.rain ? 1 : 0; shared.uLampCount.value = 0; if (!this.mood) return;
    const far = (l: Lamp) => l.at.distanceTo(mid) - l.reach, lit = [...this.moving, ...this.fixed.sort((a, b) => far(a) - far(b))].slice(0, LAMPS); this.moving = [];
    lit.forEach((l, i) => { shared.uLampAt.value[i].set(l.at.x, l.at.y, l.at.z, l.reach); shared.uLampTint.value[i].set(l.tint.r, l.tint.g, l.tint.b, l.seen ? 1 : 0); }); shared.uLampCount.value = lit.length;
    if (this.rain) (this.rain.material as THREE.ShaderMaterial).uniforms.uMid.value.copy(mid);
  }
}
