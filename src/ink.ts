// The poster look: three flat tones, halftone dots in the shadow tone, and an ink outline round everything.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
THREE.ColorManagement.enabled = false;   // poster inks: the colour we write is the colour we see

export const C = { ink: 0x1a1030, cream: 0xfff1cf, yellow: 0xffc81f, red: 0xe4251b, orange: 0xf26b1d, teal: 0x2b7c8c, tealDark: 0x1c5566, tan: 0xe9b983, pink: 0xff6fae, blue: 0x2f55d4, chrome: 0xc9d3e6, cyan: 0x8ff0e6 };
/** How many lamps can light the picture at once. */ export const LAMPS = 14;
export const shared = {
  /** Set by mood.ts. At noon none of it does anything. */ uNight: { value: 0 }, /** What is left of each colour where no lamp reaches. */ uDark: { value: new THREE.Vector3(1, 1, 1) }, uWet: { value: 0 }, uIce: { value: 0 }, uLampCount: { value: 0 }, uLampAt: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) }, /** Colour, and whether puddles show it. */ uLampTint: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) },
  /** Turned down for anyone who would rather nothing flashed. */ uCalm: { value: 1 },
  uRight: { value: new THREE.Vector3(1, 0, 0) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uCam: { value: new THREE.Vector3(0, 0, 1) },
  uDots: { value: 7 }, uHeroes: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uSeen: { value: 0 }, uLine: { value: .013 }, uSun: { value: new THREE.Vector3(.25, .85, .5).normalize() }, uTime: { value: 0 },
};
/** Lamplight the way a printer would do it: full strength, then dots, then nothing. Whatever no lamp reaches is left in the dark, and lift is how far out of it: people are easier to see than walls. */
export const NIGHT = `
uniform float uNight; uniform vec3 uDark; uniform int uLampCount; uniform vec4 uLampAt[${LAMPS}]; uniform vec4 uLampTint[${LAMPS}];
vec3 night(vec3 c,vec3 w,vec3 n,float lift){
  if(uNight<=0.) return c;
  vec2 q=vec2(dot(w,uRight),dot(w,uUp))*uDots; q=mat2(.7071,.7071,-.7071,.7071)*q; float cell=length(fract(q)-.5),a=fwidth(q.x)+.02; vec3 got=mix(uDark,vec3(1.),lift);
  for(int i=0;i<${LAMPS};i++){ if(i>=uLampCount) break; vec3 d=uLampAt[i].xyz-w; float s=dot(d,d)/(uLampAt[i].w*uLampAt[i].w); if(s>=1.||dot(n,d)<-.25) continue; s=sqrt(s);
    float r=.78*(1.-smoothstep(.5,1.,s)); got=max(got,uLampTint[i].rgb*(1.-smoothstep(r-a,r+a,cell))); }
  return c*got; }`;
/** Lamps seen upside down in water, in strips that shiver. k: how clearly. */
export const MIRROR = `
uniform float uTime; float rnd(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
vec3 mirrored(vec3 c,vec3 w,float k){
  for(int i=0;i<${LAMPS};i++){ if(i>=uLampCount) break; float h=uLampAt[i].y-w.y; if(h<.3||uLampTint[i].a<.5) continue; vec3 d=w-vec3(uLampAt[i].x+h,w.y,uLampAt[i].z+h); float x=dot(d,uRight),y=dot(d,uUp),b=floor(y*6.);
    float wide=(.3-.1*abs(y))*(.55+.45*rnd(vec2(b,floor(uTime*5.)+float(i)))); if(abs(y)<2.&&abs(x)<wide&&fract(y*6.)>.25) c=mix(c,min(uLampTint[i].rgb,vec3(1.)),k); }
  return c; }`;
const WET = `
uniform float uWet,uIce;
/** Puddles lie on anything flat and hard. Grass drinks it. */
vec3 wet(vec3 c,vec3 w,bool grass){
  vec2 p=w.xz, g=p*1.25, id=floor(g); float f=sin(p.x*1.1+sin(p.y*.8)*1.7)+sin(p.y*1.3+sin(p.x*.7)*2.1), e=fwidth(f)+.02, pool=grass||w.y>.2?0.:smoothstep(.75-e,.75+e,f);
  c=mix(c,c*vec3(.5,.56,.8)+vec3(.02,.03,.11),pool); if(!grass) c=mix(c,c*vec3(.84,.87,.95),1.-pool);
  c=mirrored(c,w,grass?0.:.3+.6*pool);
  float s=rnd(id+floor(uTime*1.3+rnd(id))*7.1),k=fract(uTime*1.3+rnd(id)),l=length(fract(g)-.5-(vec2(s,rnd(id+s))-.5)*.4),t=fwidth(l)+.006; if(s>.35) c=mix(c,vec3(.8,.9,1.),(1.-smoothstep(t,t*2.,abs(l-k*.3)))*(1.-k)*(grass?.25:.6));
  return c; }`;
const DOTS = `
uniform vec3 uRight,uUp,uCam; uniform float uDots;
float dots(vec3 w,float r){ vec2 q=vec2(dot(w,uRight),dot(w,uUp))*uDots; q=mat2(.7071,.7071,-.7071,.7071)*q; float d=length(fract(q)-.5),a=fwidth(q.x)+.02; return 1.-smoothstep(r-a,r+a,d); }`;
const VERT = `
varying vec3 vN,vW,vC;
void main(){ vC=color; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

/** set: walls and floors, which turn into dots where they would hide a hero. */
export function toon(set = false, /** How well it can be seen at night, out of one. */ lift = set ? 0 : .3) {
  const m = new THREE.ShaderMaterial({
    vertexColors: true, defines: set ? { SET: 1 } : {}, uniforms: { ...shared, uFlash: { value: new THREE.Vector4(1, 1, 1, 0) }, uLift: { value: lift } }, vertexShader: VERT,
    fragmentShader: `varying vec3 vN,vW,vC; uniform vec4 uFlash; uniform float uCalm; uniform vec3 uHeroes[2]; uniform int uSeen; uniform vec3 uSun; uniform float uLift; ${DOTS}${NIGHT}${MIRROR}${WET}
    const vec3 INK=vec3(.102,.063,.188);
    void main(){
      #ifdef SET
      for(int i=0;i<2;i++){ if(i>=uSeen) break; vec3 d=vW-uHeroes[i]-vec3(0.,.6,0.); float n=dot(d,uCam),s=length(d-uCam*n);
        if(n>.75&&vW.y>uHeroes[i].y+.12&&s<1.5&&dots(vW,.2+.5*smoothstep(.9,1.5,s))<.5) discard; }
      #endif
      float l=dot(normalize(vN),uSun);
      bool glow=vC.r>1.5; vec3 c=glow?vC-2.:vC; bool grass=c.g>c.b*1.15;
      if(glow){} else if(l<.42){ 
      #ifdef SET
      c=mix(c,INK,.3); c=mix(c,INK,.45*dots(vW,.3));
      #else
      c=mix(c,INK,.2); c=mix(c,INK,.32*dots(vW,.27));
      #endif
      } else if(l<.66) c=mix(c,INK,.14);
      #ifdef SET
      if(vN.y>.9){ vec2 g=abs(fract(vW.xz+.5)-.5); float e=min(g.x,g.y); c=mix(INK,c,.72+.28*smoothstep(.012,.03,e)); }
      if(!glow) c=night(c,vW,vN,uLift); if(uWet>0.&&vN.y>.9&&!glow) c=wet(c,vW,grass); if(uIce>0.&&vN.y>.9&&!glow&&vC.b-vC.r>.3) c=mirrored(c,vW,.55);
      #else
      if(!glow) c=night(c,vW,vN,uLift);
      #endif
      gl_FragColor=vec4(mix(c,uFlash.rgb,uFlash.a*uCalm),1.);
    }`,
  });
  return m;
}
export const inkLine = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
export const flat = (color: number, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });

// ---------- Shapes ----------
/** Whatever is painted in one of these colours is lit. */
export const lit = (s: Shape[], ...colours: number[]) => { const on = colours.map(c => new THREE.Color(c)); return s.map(q => { const c = q.getAttribute('color'); return on.some(o => Math.abs(c.getX(0) - o.r) + Math.abs(c.getY(0) - o.g) + Math.abs(c.getZ(0) - o.b) < .01) ? glow(q) : q; }); };
/** Paint that is its own light: no shadow on it, and no night. */
export function glow(s: Shape): Shape { const c = s.getAttribute('color'); for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) + 2, c.getY(i) + 2, c.getZ(i) + 2); return s; }
type Spin = [number, number, number];
function ready(g: THREE.BufferGeometry, color: number, x: number, y: number, z: number, [a, b, c]: Spin) {
  g.rotateX(a); g.rotateY(b); g.rotateZ(c); g.translate(x, y, z);
  const n = g.index ? g.toNonIndexed() : g, k = new THREE.Color(color), count = n.getAttribute('position').count, col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) col.set([k.r, k.g, k.b], i * 3);
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', n.getAttribute('position')); out.setAttribute('normal', n.getAttribute('normal')); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}
export type Shape = THREE.BufferGeometry;
export const box = (w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0, spin: Spin = [0, 0, 0]): Shape => ready(new THREE.BoxGeometry(w, h, d), color, x, y, z, spin);
export const soft = (w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0, spin: Spin = [0, 0, 0]): Shape => ready(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.22), color, x, y, z, spin);
export const ball = (r: number, color: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1): Shape => ready(new THREE.SphereGeometry(r, 16, 11).scale(sx, sy, sz), color, x, y, z, [0, 0, 0]);
export const tube = (top: number, bottom: number, h: number, color: number, x = 0, y = 0, z = 0, spin: Spin = [0, 0, 0], sides = 14): Shape => ready(new THREE.CylinderGeometry(top, bottom, h, sides), color, x, y, z, spin);
export const ring = (r: number, t: number, color: number, x = 0, y = 0, z = 0, spin: Spin = [0, 0, 0], arc = Math.PI * 2): Shape => ready(new THREE.TorusGeometry(r, t, 7, 18, arc), color, x, y, z, spin);

function outline(shapes: Shape[], width: number) {
  return mergeGeometries(shapes.map(s => {
    const p = new THREE.BufferGeometry(); p.setAttribute('position', s.getAttribute('position').clone());
    const g = mergeVertices(p, 1e-3); g.computeVertexNormals();
    const a = g.getAttribute('position'), n = g.getAttribute('normal');
    for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) + n.getX(i) * width, a.getY(i) + n.getY(i) * width, a.getZ(i) + n.getZ(i) * width);
    return g;
  }));
}
/** Merges shapes into one inked mesh. */
export function build(shapes: Shape[], mat: THREE.Material, width = 0.028) {
  const m = new THREE.Mesh(mergeGeometries(shapes), mat);
  if (width > 0) m.add(new THREE.Mesh(outline(shapes, width), inkLine));
  return m;
}
export const free = (o: THREE.Object3D) => o.traverse(n => { const m = n as THREE.Mesh; if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose(); });

/** Rays bursting behind everything, like a cinema poster. */
export function rays(a: number, b: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { ...shared, a: { value: new THREE.Color(a) }, b: { value: new THREE.Color(b) }, res: { value: new THREE.Vector2(1, 1) }, mid: { value: new THREE.Vector2(0, -0.1) } },
    vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 a,b; uniform vec2 res,mid; uniform float uTime;
    void main(){ vec2 p=(v-mid)*res; float t=atan(p.y,p.x)*12./3.14159+uTime*.12, s=abs(fract(t*.5)-.5)*2., w=fwidth(t)+.001; float k=smoothstep(.5-w,.5+w,s);
      vec3 c=mix(a,b,length(p)<.02?0.:k); vec2 q=mat2(.7071,.7071,-.7071,.7071)*p*26.; float r=.55*smoothstep(.35,1.5,length(p)); float d=length(fract(q)-.5),e=fwidth(q.x);
      c=mix(c,b*.84,1.-smoothstep(r-e,r+e,d)); gl_FragColor=vec4(c,1.); }`,
  }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}
/** A moving conveyor surface. speed is read every frame. */
export function beltMaterial(len: number, wide: number) {
  return new THREE.ShaderMaterial({
    uniforms: { shift: { value: 0 }, size: { value: new THREE.Vector2(wide, len) }, way: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform vec2 size; uniform float shift,way;
    void main(){ vec2 p=vec2((v.x-.5)*size.x,v.y*size.y); float edge=size.x*.5-abs(p.x); float t=fract(p.y*way-shift+abs(p.x)*.9), w=fwidth(p.y)+.01;
      float k=smoothstep(.5-w,.5+w,t)*(1.-smoothstep(1.-w*2.,1.,t))*step(.13,edge); vec3 c=mix(vec3(.24,.18,.4),vec3(1.,.945,.81),k*.92); if(edge<.1) c=vec3(.102,.063,.188); gl_FragColor=vec4(c,1.); }`,
  });
}
/** A shaft of light with rings travelling up it. */
export function beamMaterial(color: number, solid = 0) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...shared, color: { value: new THREE.Color(color) }, tall: { value: 4 }, solid: { value: solid } },
    vertexShader: 'varying vec2 v; varying vec3 n; void main(){ v=uv; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; varying vec3 n; uniform vec3 color,uCam; uniform float tall,uTime,solid;
    void main(){ float r=abs(fract(v.y*tall*1.1-uTime*1.8)-.5), ring=smoothstep(.36,.4,r), rim=1.-abs(dot(n,uCam)); gl_FragColor=vec4(mix(color,vec3(1.),ring*.7),.16+solid+ring*.3+smoothstep(.6,.95,rim)*.4); }`,
  });
}
/** Blown glass: nearly clear, with a bright rim and a painted glint. shut: 1 when the shields are up. */
export function glass() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...shared, shut: { value: 0 } },
    vertexShader: 'varying vec3 n,p; void main(){ n=normalize(mat3(modelMatrix)*normal); p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 n,p; uniform vec3 uCam,uUp,uRight; uniform float shut,uTime;
    void main(){ vec3 N=normalize(n); float f=1.-max(0.,dot(N,uCam)), up=dot(N,uUp), side=dot(N,uRight), w=fwidth(f)+.01, rim=smoothstep(.62-w,.62+w,f);
      float glint=smoothstep(.02,.0,abs(length(vec2(side,up))-.8)-.022)*step(side,-.42)*step(.12,up);
      vec2 h=abs(fract(vec2(p.x*3.+p.y*1.5,p.z*3.-p.y*1.5))-.5); float hex=shut*step(.44,max(h.x,h.y))*(.5+.5*sin(uTime*6.+p.y*8.));
      vec3 c=mix(vec3(.62,.93,1.),vec3(1.),glint); if(f>.9) c=vec3(.102,.063,.188); gl_FragColor=vec4(mix(c,vec3(1.,.5,.75),hex),max(max(.12+shut*.14,rim*.55),max(glint*.95,hex*.7))+step(.9,f)*.45); }`,
  });
}
