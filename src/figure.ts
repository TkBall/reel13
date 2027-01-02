// Turns a baked sculpture into a living figure: skeleton, painted-poster shading, ink line, and movement.
import * as THREE from 'three';
import { NIGHT, shared } from './ink';
export interface Sculpture { size: number; count: number; joints: Record<string, { p: number[]; up: string | null; tip?: number[] }>; pos: string; nrm: string; tint: string; si: string; sw: string; idx: string }

const PARS = `attribute vec4 tint; attribute float kind; varying vec3 vN,vW,vC; varying float vAO,vK;
#include <common>
#include <skinning_pars_vertex>
`, MOVE = `vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.); vec3 n=normalize(mat3(modelMatrix)*objectNormal);`;
/** Painted like a poster: a hard shadow edge that breaks into dots, airbrushed chrome, a cold rim light, ink in the creases. */
function paint() {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uFlash: { value: new THREE.Vector4(1, 1, 1, 0) } },
    vertexShader: `${PARS} void main(){ ${MOVE} vN=n; vW=w.xyz; vC=tint.rgb; vAO=tint.a; vK=kind; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vN,vW,vC; varying float vAO,vK; uniform vec3 uRight,uUp,uCam,uSun; uniform vec4 uFlash; uniform float uDots;
    const vec3 INK=vec3(.102,.063,.188); ${NIGHT}
    float dots(vec3 w,float r){ vec2 q=vec2(dot(w,uRight),dot(w,uUp))*uDots*1.9; q=mat2(.7071,.7071,-.7071,.7071)*q; float d=length(fract(q)-.5),a=fwidth(q.x)*.8+.02; return 1.-smoothstep(r-a,r+a,d); }
    float edge(float v,float at){ float w=fwidth(v)*.75+.004; return smoothstep(at-w,at+w,v); }
    void main(){
      vec3 N=normalize(vN),c=vC; float k=floor(vK+.5),nl=dot(N,uSun),facing=dot(N,uCam),s=(nl*.5+.5)*mix(.8,1.,vAO);
      if(k==3.){ c=mix(c,vec3(1.),.25*smoothstep(.6,1.,facing)); }
      else if(k==8.){ c=mix(c*vec3(.72,.55,.62),c,edge(s,.42)); }
      else if(k==2.){
        vec3 r=reflect(-uCam,N); float y=dot(r,uUp)+.12*dot(r,uRight);
        vec3 sky=mix(vec3(1.,.985,.93),vec3(.42,.72,.93),smoothstep(.12,.95,y)),earth=mix(vec3(.36,.2,.22),vec3(.95,.72,.46),smoothstep(-.1,-.9,y));
        vec3 m=mix(earth,sky,edge(y,.02)); m=mix(m,INK,(1.-edge(y,.02))*edge(y,-.16)*.85); c=m*mix(vec3(1.),c*1.12,.72); c=mix(c,c*vec3(.6,.55,.75),1.-edge(s,.4)); c+=vec3(1.,.97,.86)*edge(pow(max(dot(N,normalize(uSun+uCam)),0.),46.),.45)*.8;
      } else {
        vec3 dark=k==1.?c*vec3(.7,.5,.53):c*vec3(.55,.48,.7)+INK*.07; float at=k==1.?.5:.55;
        float lit=edge(s,at); c=mix(dark,c,lit);
        if(k!=1.&&k!=6.) c=mix(c,dark,dots(vW,.62*(1.-smoothstep(at,at+.15,s)))*lit*.9);
        else c=mix(c,mix(c,dark,.42),lit*(1.-edge(s,at+.1)));
        c=mix(c,mix(c,vec3(1.,.96,.84),k==1.?.2:.16),edge(s,.86)*lit);
        float h=max(dot(N,normalize(uSun+uCam)),0.);
        if(k==4.) c=mix(c,vec3(1.,.97,.9),edge(pow(h,30.),.42)*.42*lit);
        if(k==7.) c=mix(c,vec3(1.,.99,.93),edge(pow(h,54.),.4)*.75);
        if(k==5.) c=mix(c,vec3(1.),edge(pow(h,34.),.35)*.85+.18*(1.-facing));
        if(k==6.) c=mix(c,c*2.1+vec3(.05,.02,.05),edge(pow(h,9.),.55)*.55*vAO);
      }
      if(k!=3.&&k!=8.){ c=k==1.?mix(c,c*vec3(.55,.36,.4),(1.-smoothstep(.1,.5,vAO))*.75):mix(c,INK,(1.-smoothstep(.12,.34,vAO))*.72);
        float rim=(1.-facing)*max(0.,dot(N,normalize(uUp*.55-uRight*.8))); c=mix(c,vec3(.78,.95,1.),edge(rim,.42)*(k==6.?.45:.7)*vAO); }
      if(k!=3.) c=night(c,vW,N,vec3(.66,.68,.94)); gl_FragColor=vec4(mix(c,uFlash.rgb,uFlash.a),1.);
    }`,
  });
}
/** An ink line with some hand in it: heavier underneath and on the shadow side. */
const line = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...shared }, vertexShader: `${PARS} uniform vec3 uUp,uRight; uniform float uLine; void main(){ ${MOVE} float t=uLine*(kind>7.5?0.:kind>2.5&&kind<3.5?.35:1.)*(1.+.75*max(0.,dot(n,normalize(uRight*.7-uUp)))); w.xyz+=n*t; vN=n; vW=w.xyz; vC=tint.rgb; vAO=1.; vK=kind; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: 'void main(){ gl_FragColor=vec4(.102,.063,.188,1.); }' });

const bytes = (s: string) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const made = new Map<string, THREE.BufferGeometry>();
function geometry(name: string, s: Sculpture) {
  const old = made.get(name); if (old) return old;
  const g = new THREE.BufferGeometry(), raw = new Int16Array(bytes(s.pos)), pos = new Float32Array(raw.length), n4 = new Int8Array(bytes(s.nrm)), n = new Int8Array(s.count * 3), kind = new Uint8Array(s.count), tint = new Uint8Array(bytes(s.tint));
  for (let i = 0; i < raw.length; i++) pos[i] = raw[i] / 32767 * s.size; for (let i = 0; i < s.count; i++) { n[i * 3] = n4[i * 4]; n[i * 3 + 1] = n4[i * 4 + 1]; n[i * 3 + 2] = n4[i * 4 + 2]; kind[i] = n4[i * 4 + 3]; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true)); g.setAttribute('tint', new THREE.BufferAttribute(tint, 4, true)); g.setAttribute('kind', new THREE.BufferAttribute(kind, 1));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(s.si)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(s.sw)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes(s.idx)), 1)); g.userData.keep = true; made.set(name, g); return g;
}

const v = (a: number[] | THREE.Vector3) => a instanceof THREE.Vector3 ? a.clone() : new THREE.Vector3(a[0], a[1], a[2]);
const basis = (dir: THREE.Vector3, pole: THREE.Vector3) => { const z = dir.clone().normalize(), y = pole.clone().addScaledVector(z, -pole.dot(z)).normalize(), x = new THREE.Vector3().crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const euler = (x: number, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));

export class Figure {
  skeleton: THREE.Skeleton; root = new THREE.Group(); material = paint(); bone: Record<string, THREE.Bone> = {}; private home: Record<string, THREE.Vector3> = {}; private up: Record<string, string | null> = {}; private q: Record<string, THREE.Quaternion> = {}; private p: Record<string, THREE.Vector3> = {}; private order: string[];
  constructor(name: string, s: Sculpture) {
    this.order = Object.keys(s.joints); const bones = this.order.map(n => { const j = s.joints[n], b = this.bone[n] = new THREE.Bone(); this.home[n] = v(j.p); this.up[n] = j.up; b.position.copy(this.home[n]); if (j.up) { b.position.sub(this.home[j.up]); this.bone[j.up].add(b); } else this.root.add(b); return b; });
    this.root.updateMatrixWorld(true); const g = geometry(name, s), sk = this.skeleton = new THREE.Skeleton(bones), body = new THREE.SkinnedMesh(g, this.material), ink = new THREE.SkinnedMesh(g, line);
    for (const m of [body, ink]) { m.frustumCulled = false; this.root.add(m); m.bind(sk, new THREE.Matrix4()); }
  }
  /** Where a joint sits in the sculpted pose. */
  homeOf(n: string) { return this.home[n]; }
  dispose() { this.material.dispose(); this.skeleton.dispose(); }
  /** Turns a joint to face a given way, measured against the figure rather than its parent. Call parents before children. */
  set(n: string, turn: THREE.Quaternion = euler(0), shift?: THREE.Vector3) {
    const u = this.up[n], b = this.bone[n]; if (!b) throw new Error(`No joint called ${n}`);
    if (u) { const uq = this.q[u] ?? new THREE.Quaternion(), up = this.p[u] ?? this.home[u]; this.p[n] = this.home[n].clone().sub(this.home[u]).applyQuaternion(uq).add(up); b.quaternion.copy(uq).invert().multiply(turn); }
    else { this.p[n] = this.home[n].clone(); if (shift) this.p[n].add(shift); b.position.copy(this.p[n]); b.quaternion.copy(turn); }
    this.q[n] = turn.clone(); return this;
  }
  at(n: string) { return this.p[n]; }
  /** The way a bone points in the sculpted pose. */
  rest(a: string, b: string) { return this.home[b].clone().sub(this.home[a]); }
  world(n: string) { return this.q[n]; }
  /** Bends a two-part limb so its end reaches a point. pole: which way the elbow or knee points. */
  reach(a: string, b: string, c: string, to: THREE.Vector3, pole: THREE.Vector3, restPole: THREE.Vector3, endTurn?: THREE.Quaternion) {
    const l1 = this.home[a].distanceTo(this.home[b]), l2 = this.home[b].distanceTo(this.home[c]); this.set(a); const from = this.p[a], dir = to.clone().sub(from), d = Math.min(l1 + l2 - .002, Math.max(Math.abs(l1 - l2) + .02, dir.length())); dir.normalize();
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - along * along)), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize(), mid = from.clone().addScaledVector(dir, along).addScaledVector(side, out), end = from.clone().addScaledVector(dir, d);
    const go = (n: string, m: string, d1: THREE.Vector3) => basis(d1, side).multiply(basis(this.home[m].clone().sub(this.home[n]), restPole).invert());
    this.set(a, go(a, b, mid.clone().sub(from))); this.set(b, go(b, c, end.sub(mid))); this.set(c, endTurn ?? this.q[b]);
  }
}

// ---------- Movement ----------
const KNEE = new THREE.Vector3(0, 0, 1), ELBOW = new THREE.Vector3(0, 0, -1), V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export interface Move {
  /** speed along and across the way the figure faces */ fwd: number; side: number; grounded: boolean; vy: number; t: number; stride: number; hover?: boolean; kick?: number;
  arms: 'guns' | 'box' | 'projector' | 'pistol' | 'hips' | 'bound' | 'cheer' | 'brute' | 'aim' | 'raise' | 'rest' | 'bars'; /** Astride the bike, whose middle is where the feet would otherwise stand. */ astride?: boolean; lean?: number; look?: number; nod?: number; /** Which fist is out. */ jab?: number;
}
/** Where the bike puts you: how far the hips move, and where hands and feet go. */
const SEAT = { hips: V3(0, .24, -.3), hand: V3(.375, 1.33, .27), foot: V3(.27, .52, -.05) };
/** Legs, hips, spine and arms for anything with two of each. big: scale of the stride and the stance. */
export function walk(f: Figure, m: Move, big = 1) {
  const sp = Math.hypot(m.fwd, m.side), run = clamp(sp / 4.5, 0, 1), back = m.fwd < -.3 * Math.abs(m.side) - .2, way = sp > .3 ? Math.atan2(back ? -m.side : m.side, back ? -m.fwd : m.fwd) : 0, hips = clamp(way, -1.1, 1.1) * Math.min(1, sp), ph = m.stride * (back ? -1 : 1), breathe = Math.sin(m.t * 2.6) * .006 * (1 - run);
  const bob = m.grounded ? -.045 * run * Math.cos(ph * 12.566) - .035 * run - .012 : 0, lean = (m.lean ?? 0) + run * .2 * (back ? -.5 : 1) * Math.cos(hips), roll = Math.sin(ph * 6.283) * .07 * run;
  const hq = euler(lean * .55, hips * .75 + Math.sin(ph * 6.283) * .16 * run, roll); const seat = m.astride ? SEAT.hips : V3(0, 0, 0); f.set('hips', hq, V3(0, bob * big, 0).add(seat));
  const chestUp = f.bone.spine ? (f.set('spine', euler(lean * .8, hips * .35, -roll * .5)), 'chest') : 'chest', twist = m.arms === 'guns' || m.arms === 'aim' || m.arms === 'projector' ? 0 : -Math.sin(ph * 6.283) * .22 * run;
  f.set(chestUp, euler(lean * (m.arms === 'guns' ? .75 : 1) + breathe * 2, twist, 0)); if (f.bone.neck) f.set('neck', euler(lean * .4)); f.set('head', euler((m.nod ?? 0) + (f.bone.neck ? -.02 : 0), m.look ?? 0, Math.sin(m.t * 1.3) * .02));
  for (const [n, s, o] of [['L', 1, 0], ['R', -1, .5]] as const) {
    const p = ((ph + o) % 1 + 1) % 1, home = f.homeOf('foot' + n), rest = V3(home.x, home.y, -.01), foot = rest.clone(); let pitch = 0;
    if (m.astride) foot.set(s * SEAT.foot.x, SEAT.foot.y, SEAT.foot.z);
    else if (!m.grounded) { const up = m.vy > 0; foot.set(s * .1 * big, (up ? (s > 0 ? .42 : .2) : (s > 0 ? .22 : .12)) * big, (up ? (s > 0 ? .2 : -.24) : (s > 0 ? .14 : -.16)) * big); if (m.hover) foot.set(s * .1 * big, (.1 + s * .04 + Math.sin(m.t * 9 + s) * .012) * big, (-.13 - s * .05) * big); pitch = m.hover ? .85 : up ? .7 : .35; }
    else if (run > .02) {
      const L = (.2 + run * .24) * big; let z: number, y = 0;
      if (p < .42) { z = L * (1 - p / .42 * 2); pitch = p < .1 ? -.3 * run * (1 - p * 10) : p > .3 ? (p - .3) * 5 * run : 0; y = Math.max(0, pitch) * .07 * big; } else { const u = (p - .42) / .58; z = -L + 2 * L * (u * u * (3 - 2 * u)); y = Math.sin(u * Math.PI) * (.14 + .2 * run) * big + .05 * (1 - u) * big; pitch = u < .5 ? 1.05 * run * (1 - u * 1.3) : -.3 * run * u; }
      foot.z = z; foot.y += y; foot.x *= 1 - .45 * run;
    } else foot.set(home.x * 1.17, home.y, (s > 0 ? .06 : -.09) * big);
    const turnY = m.grounded && !m.astride ? hips : 0; foot.applyAxisAngle(V3(0, 1, 0), turnY); const knee = V3(s * (m.astride ? .45 : .12), 0, 1).applyAxisAngle(V3(0, 1, 0), turnY * .9 + (run < .05 ? s * .3 : 0));
    f.reach('leg' + n, 'knee' + n, 'foot' + n, foot, knee, KNEE, euler(pitch, turnY + (run < .05 && m.grounded ? s * (m.astride ? .1 : .32) : 0)));
    const swing = Math.sin(ph * 6.283 + (s > 0 ? Math.PI : 0)), k = (m.kick ?? 0); let hand: THREE.Vector3, pole = V3(s * .75, -1, -.25);
    switch (m.arms) {
      case 'guns': hand = V3(s * .115, 1.16 + swing * .012 * run + breathe, .5 - k * .16).add(V3(0, bob * .6 + lean * -.12, lean * .5)); break;
      case 'box': { const out = m.jab === (s > 0 ? 1 : 0) ? k : 0; hand = V3(s * (.19 - out * .1), 1.27 + breathe * 2 + swing * .03 * run - out * .02, .27 + out * .42 + swing * .06 * run).add(V3(0, bob * .6 - lean * .12, lean * .5)); pole = V3(s * .9, -1, -.2); break; }
      case 'projector': hand = V3(s > 0 ? .1 : -.1, 1.12 + breathe + swing * .01 * run, .4 - k * .1 + (s > 0 ? .1 : 0)).add(V3(0, bob * .6 - lean * .12, lean * .4)); pole = V3(s, -1, -.3); break;
      case 'pistol': if (s < 0) { hand = V3(-.12, 1.31 + k * .16, .56 - k * .12).add(V3(0, bob * .6 - lean * .12, lean * .5)); break; } hand = V3(.36, 1.0 + Math.abs(swing) * .1 * run, -.04 + swing * .3 * run); pole = V3(1, 0, -.7); break;
      case 'aim': hand = V3(s * .3 * big, 1.02 * big, .52 * big - k * .2); pole = V3(s * 1.2, -.5, -.3); break;
      case 'brute': hand = V3(s * (.62 + .02 * Math.sin(m.t * 2)) * big, (.84 + Math.abs(swing) * .06 * run) * big, (.12 + swing * .34 * run) * big); pole = V3(s, -.1, -.8); break;
      case 'raise': hand = V3(s * .62 * big, 1.86 * big + Math.sin(m.t * 5 + s) * .03, .22 * big); pole = V3(s, -.6, -.2); break;
      case 'cheer': hand = V3(s * (.3 + Math.sin(m.t * 15 + s) * .09), 1.92, .06); pole = V3(s, -.3, -.1); break;
      case 'rest': hand = V3(s * .33, .94 + breathe, .1); pole = V3(s * .8, 0, -.6); break;
      case 'bound': hand = V3(s * .07, .98, -.17); pole = V3(s, 0, -.6); break;
      case 'bars': hand = V3(s * SEAT.hand.x, SEAT.hand.y, SEAT.hand.z - k * .05); pole = V3(s * 1.1, -.35, -.3); break;
      default: hand = V3(s * .2, 1.0, .02 + (s > 0 ? 0 : 0)); pole = V3(s, 0, -.55);
    }
    if (m.arms !== 'bars') hand.add(seat);
    f.reach('arm' + n, 'elbow' + n, 'hand' + n, hand, pole, ELBOW, m.arms === 'guns' || m.arms === 'box' || m.arms === 'projector' || m.arms === 'bars' || m.arms === 'pistol' && s < 0 ? basis(V3(m.arms === 'guns' ? -s * .04 : 0, m.arms === 'pistol' ? k * .5 : 0, 1), V3(0, 1, 0)).multiply(basis(f.rest('elbow' + n, 'hand' + n), KNEE).invert()) : undefined);
  }
  return { bob, lean, run };
}
export { basis, euler, V3 };
