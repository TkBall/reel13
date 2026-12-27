// Draws the chase, from just behind the bike. The road is a strip of film the width of a street.
import * as THREE from 'three';
import type { View } from '../view';
import { wordTexture } from '../view';
import { ball, box, build, C, flat, rays, ring, shared, soft, toon, tube, type Shape } from '../ink';
import { figure } from '../library';
import { ACT, actBike, actScout, actStagehand, PILLION } from '../acting';
import { euler, walk, type Figure } from '../figure';
import { PROPS as RESORT } from '../sets/lagoon';
import { PROPS as DESERT } from '../sets/nevada';
import { PROPS as FAIR } from '../sets/carnival';
import { type Act, type Mark } from './course';
import { HOLE, type Bolt, type Chase, type Foe, type Note, type Thing } from './rules';
/** How high the riders sit. With two aboard they lean apart from here, so that both can be seen. */ const SADDLE = 1.1;
const PI = Math.PI, HALF = 4.75, FAR = 112, WOOD = 0x8a5a38;
interface Look { sky: [number, number]; ground: [number, number]; film: number; gap: number }
const LOOK: Record<Act['look'], Look> = {
  backlot: { sky: [0xff8a1f, 0xe4551f], ground: [0xd9a05a, 0xcc8f4a], film: 0xffe2a8, gap: 9 }, canyon: { sky: [0x23b9c4, 0x159aa8], ground: [0xd9623f, 0xc8553a], film: 0xffc8b0, gap: 8 },
  tunnel: { sky: [0x3a2f9a, 0x27207e], ground: [0x2a2150, 0x241b46], film: 0xa8c8ff, gap: 12 }, drivein: { sky: [0xe0488a, 0xa02a78], ground: [0x4a3f8a, 0x40367a], film: 0xffd0e4, gap: 9 },
  fair: { sky: [0x6a4fd0, 0x4a2f9a], ground: [0xe8c47c, 0xd8ae62], film: 0xffd8a8, gap: 9 }, ghost: { sky: [0x1f5a4a, 0x123a38], ground: [0x1a2a3a, 0x142230], film: 0xb8f0c8, gap: 12 },
  dipper: { sky: [0xff7ab0, 0xe0488a], ground: [0x35a8b8, 0x2b8fa4], film: 0xfff0c0, gap: 9 }, pier: { sky: [0x2f55b4, 0x1f3a8a], ground: [0x1f7f9c, 0x1a6c8a], film: 0xffc8d8, gap: 9 },
};
/** Sprocket holes, frame lines, and a different scene in every frame. Holes in the road are cut right out. */
const film = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { at: { value: 0 }, tint: { value: new THREE.Color(0xffe2a8) }, cut: { value: [0, 1, 2, 3].map(() => -999) } }, vertexShader: 'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 w; uniform float at,cut[4]; uniform vec3 tint; const vec3 INK=vec3(.102,.063,.188);
  float cell(float n){ return fract(sin(n*12.9898)*43758.5453); }
  void main(){ float s=at-w.z, x=w.x, a=abs(x); float edge=9.; for(int i=0;i<4;i++){ float d=abs(s-cut[i])-${(HOLE / 2).toFixed(1)}+sin(x*3.1+cut[i])*.35; if(d<0.) discard; edge=min(edge,d); }
    float f=fwidth(s)+.004, q=fract(s/1.5); vec3 c=vec3(.17,.13,.31); float hole=step(3.98,a)*step(a,4.5)*smoothstep(.22,.22+f,q)*(1.-smoothstep(.72,.72+f,q)); c=mix(c,vec3(1.,.945,.81),hole);
    if(a<3.8){ float n=floor(s/9.), y=fract(s/9.); vec3 t=mix(tint,tint*.84,cell(n)); float h=.32+.3*cell(n+3.), sun=length(vec2(x-(cell(n+7.)-.5)*4.5,(y-h-.22)*9.))-.9; t=mix(t,t*.78,step(y,h+.05*sin(x*1.7+n*3.))); t=mix(t,min(t*1.18,vec3(1.)),(1.-smoothstep(0.,.05,sun))*step(h,y)); c=mix(vec3(.17,.13,.31),t,smoothstep(.035,.035+f*.2,y)*(1.-smoothstep(.965,.965+f*.2,y))); if(abs(a-3.8)<.09) c=INK; }
    if(a>4.6||edge<.28) c=mix(INK,vec3(1.,.78,.12),step(edge,.28)*step(.14,edge)); gl_FragColor=vec4(c,1.); }` });
const plain = () => new THREE.ShaderMaterial({ uniforms: { at: { value: 0 }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, vertexShader: 'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec3 w; uniform float at; uniform vec3 a,b; void main(){ float s=(at-w.z)/16.+w.x*.012*sin(w.x*.05), f=fwidth(s); float k=smoothstep(.5-f,.5+f,abs(fract(s)-.5)*2.); gl_FragColor=vec4(mix(a,b,mix(k,.5,clamp(f*2.,0.,1.))),1.); }' });

const reel = (r: number, c: number): Shape[] => [tube(r, r, .3, c, 0, 0, 0, [0, 0, PI / 2], 24), tube(r * .2, r * .2, .4, C.red, 0, 0, 0, [0, 0, PI / 2]), ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * PI * 2; return tube(r * .25, r * .25, .34, C.ink, 0, Math.cos(a) * r * .6, Math.sin(a) * r * .6, [0, 0, PI / 2]); })];
const can = (r: number, h: number, c: number, x = 0, y = 0, z = 0): Shape[] => [tube(r, r, h, c, x, y + h / 2, z, [0, 0, 0], 22), tube(r * 1.04, r * 1.04, h * .28, 0xe6ecf6, x, y + h * .82, z, [0, 0, 0], 22), box(r * 1.1, h * .4, .04, C.yellow, x, y + h * .4, z + r)];
/** What is on the road. Each is built once and copied. */
const ROAD: Record<Exclude<Mark, '=' | '~' | 's' | 'p' | 'H'>, () => Shape[]> = {
  c: () => [...can(.56, .3, 0xb9c4dc), ...can(.54, .3, 0xa8b4d0, .04, .3), ...can(.5, .28, 0xb9c4dc, -.03, .6)],
  F: () => [box(1.12, 2.3, .14, 0xc65a34, 0, 1.15), box(.9, .84, .05, 0xe8905a, 0, .62, .08), box(.9, .84, .05, 0xe8905a, 0, 1.62, .08), box(.8, .2, .06, C.cream, 0, 1.14, .1), box(.08, 2, .08, 0x7a4226, -.4, 1, -.4, [.36, 0, 0]), box(.08, 2, .08, 0x7a4226, .4, 1, -.4, [.36, 0, 0])],
  L: () => slate(1), R: () => slate(-1), r: () => reel(.78, C.yellow),
  t: () => [box(.62, .36, .05, C.yellow), box(.44, .22, .07, C.cream), box(.07, .37, .08, C.red, -.2), box(.07, .37, .08, C.red, .2)], T: () => [box(.62, .36, .05, C.pink), box(.44, .22, .07, C.cream), box(.07, .37, .08, C.red, -.2), box(.07, .37, .08, C.red, .2)],
  '^': () => [box(1.5, .1, 2.6, C.yellow, 0, .62, 0, [.42, 0, 0]), ...[-.8, 0, .8].map(z => box(1.52, .11, .3, C.ink, 0, .62 - z * .44, z * .92, [.42, 0, 0])), ...[-1, 1].map(q => box(.1, 1.1, .1, C.red, q * .68, .55, -1.05))],
  w: () => [...[-1, 1].map(q => tube(.1, .13, 3.6, 0xe8b440, q * 4.7, 1.8)), box(9.4, .05, .05, C.ink, 0, 2.95), ...Array.from({ length: 15 }, (_, i) => ball(.15, [C.red, 0xfff3b0, C.cyan][i % 3], -4.2 + i * .6, 2.8)), ...[-1, 1].map(q => ball(.24, C.red, q * 4.7, 3.7))],
  o: () => [ball(.72, 0xf0f4ff, 0, 1.5, 0, 1, 1.1, 1), ball(.12, C.red, 0, 1.45, .72), ...[-1, 1].flatMap(q => [ball(.14, C.cream, q * .25, 1.75, .6), ball(.07, C.ink, q * .25, 1.75, .72), box(.26, .06, .06, C.ink, q * .27, 1.97, .62, [0, 0, q * .4])]), box(.66, .16, .1, 0x5a0a3a, 0, 1.16, .62), ...[-2, -1, 0, 1, 2].map(i => box(.07, .1, .1, C.cream, i * .12, 1.2, .67)), tube(.1, .02, .14, C.pink, 0, .68), tube(.02, .02, .6, C.cream, 0, .35)],
  g: () => [soft(1.2, .8, 1, C.red, 0, .5), box(1.25, .1, 1.05, C.yellow, 0, .82), ...[-1, 1].map(q => tube(.05, .05, 1.1, 0xe8b440, q * .55, 1.3)), ...[0, 1, 2, 3, 4].map(i => box(.26, .1, 1.1, i % 2 ? C.cream : C.red, -.52 + i * .26, 1.85))],
  h: () => [tube(.34, .24, .56, C.cream, 0, 0, 0, [0, 0, 0], 8), ...[0, 1, 2, 3].map(i => box(.09, .5, .05, C.red, Math.sin(i * PI / 2 + .4) * .28, 0, Math.cos(i * PI / 2 + .4) * .28, [0, i * PI / 2 + .4, 0])), ...[[-.14, .34, .07], [.14, .35, 0], [0, .42, -.08], [0, .35, .17]].map(([x, y, z]) => ball(.14, 0xffe9a8, x, y, z))],
  b: () => [ball(.34, C.ink), ring(.34, .06, C.yellow, 0, 0, 0, [PI / 2, 0, 0]), tube(.1, .1, .14, C.yellow, 0, .34), tube(.03, .03, .22, C.cream, .06, .48, 0, [0, 0, -.4])],
};
/** Half the road, one clapperboard. The arm is added separately, so that it can clap. */
const slate = (s: number): Shape[] => [box(3.9, 2.5, .26, C.ink, 0, 1.25), box(3.6, .06, .28, C.cream, 0, 1.75), box(3.6, .06, .28, C.cream, 0, 1.0), box(.06, .7, .28, C.cream, -.5 * s, .65), box(1.4, .22, .28, C.yellow, -.9 * s, 1.4), box(.9, .22, .28, C.cream, 1 * s, 1.4), box(1.6, .22, .28, C.red, .7 * s, .55), ...stripes(2.62)];
const stripes = (y: number): Shape[] => [box(3.9, .36, .28, C.cream, 0, y), ...[-2, -1, 0, 1, 2].map(i => box(.36, .37, .3, C.ink, i * .78, y, 0, [0, 0, 0]))];

const poster = (c: number, d: number): Shape[] => [box(4.6, 3, .2, C.cream, 0, 3.6), box(4.3, 2.7, .24, c, 0, 3.6), ball(.8, d, .6, 3.7, .14, 1, 1, .2), box(2.6, .4, .28, C.cream, -.5, 2.65), box(1.8, .26, .28, C.red, -.8, 4.55), tube(.11, .14, 2.4, 0x5a3a2a, -1.6, 1), tube(.11, .14, 2.4, 0x5a3a2a, 1.6, 1)];
const at = (s: Shape[], x: number, y: number, z: number, k = 1) => s.map(g => g.scale(k, k, k).translate(x, y, z)), p = (kind: string, color = 0xff7fa0) => ({ kind, x: 0, y: 0, z: 0, color });
/** What stands beside it. */
const SIDE: Record<Act['look'], (() => Shape[])[]> = {
  backlot: [() => at(RESORT.palm(p('palm')), 0, 0, 0, 2.2), () => poster(0x2f55d4, C.yellow), () => [box(3.6, 4.4, .3, 0xff9fb4, 0, 2.2), box(.9, 1.9, .36, C.teal, -.9, .95), box(1, 1, .36, 0xffe27a, .9, 2.4), box(3.9, .3, .5, C.cream, 0, 4.4), box(.16, 4, .16, 0x7a4226, -1.4, 1.9, -1, [.4, 0, 0]), box(.16, 4, .16, 0x7a4226, 1.4, 1.9, -1, [.4, 0, 0])], () => [tube(.1, .16, 4.6, 0x3a2f5a, 0, 2.3), soft(1, .8, .9, 0x3a2f5a, 0, 4.8, .1, [.3, 0, 0]), ball(.4, 0xfff3b0, 0, 4.7, .5)], () => poster(0x3a9a5c, C.pink), () => at(DESERT.dummy(p('dummy')), 0, 0, 0, 2)],
  canyon: [() => [...can(2.6, 1.6, 0xb9c4dc), ...can(2.4, 1.5, 0xc98a6a, .2, 1.6), ...can(2.5, 1.6, 0xb9c4dc, -.1, 3.1), ...can(2.1, 1.4, 0xd9a05a, .2, 4.7)], () => at(DESERT.cactus(p('cactus')), 0, 0, 0, 2.1), () => [...can(3, 1.9, 0xd9a05a), ...can(2.7, 1.8, 0xa8b4d0, -.2, 1.9)], () => at(reel(2.4, 0xb9c4dc), 0, 2.3, 0), () => at(DESERT.skull(p('skull')), 0, 0, 0, 2.6), () => [...can(1.9, 1.2, 0xa8b4d0), ...can(1.8, 1.2, 0xb9c4dc, .1, 1.2), ...can(1.9, 1.2, 0xc98a6a, 0, 2.4), ...can(1.7, 1.2, 0xb9c4dc, .1, 3.6), ...can(1.8, 1.2, 0xa8b4d0, 0, 4.8), ...can(1.6, 1.1, 0xd9a05a, 0, 6)]],
  tunnel: [() => [tube(.3, .5, 1.4, 0x3a2f8a, 0, .7), soft(1.5, 1.5, 2, 0x3a4fa8, 0, 2.1), tube(.55, .55, .9, C.chrome, 0, 2.1, 1.3, [PI / 2, 0, 0]), ball(.5, 0xfff3b0, 0, 2.1, 1.6), ...at(reel(.8, C.yellow), 0, 3.4, .3), ...at(reel(.7, C.yellow), 0, 3.2, -1.1)]],
  drivein: [() => [soft(1.9, .7, 3.6, C.cyan, 0, .7), soft(1.6, .7, 1.7, C.cream, 0, 1.25, -.2), ball(.2, 0xfff3b0, .6, .8, 1.8), ball(.2, 0xfff3b0, -.6, .8, 1.8), ...[-1, 1].flatMap(s => [1.1, -1.1].map(z => tube(.42, .42, .3, C.ink, s * .9, .42, z, [0, 0, PI / 2])))], () => [tube(.09, .12, 1.7, C.chrome, 0, .85), soft(.7, .9, .34, C.red, 0, 1.9), ring(.2, .04, C.cream, 0, 2, .18), box(.4, .06, .4, C.cream, 0, 1.6, .02)], () => [soft(1.9, .7, 3.6, C.yellow, 0, .7), soft(1.6, .7, 1.7, 0x8a2f5f, 0, 1.25, -.2), ball(.2, 0xfff3b0, .6, .8, 1.8), ball(.2, 0xfff3b0, -.6, .8, 1.8), ...[-1, 1].flatMap(s => [1.1, -1.1].map(z => tube(.42, .42, .3, C.ink, s * .9, .42, z, [0, 0, PI / 2])))], () => at(RESORT.neon(p('neon')), 0, 0, 0, 2.2), () => poster(0x8a2f9a, 0x86d63c)],
  fair: [() => at(FAIR.ticket(p('ticket')), 0, 0, 0, 2.1), () => at(FAIR.stall({ ...p('stall'), color: 0x2f8fd0 }), 0, 0, 0, 2), () => at(FAIR.bulbs(p('bulbs')), 0, 0, 0, 1.9), () => at(FAIR.striker(p('striker')), 0, 0, 0, 1.6), () => at(FAIR.bear(p('bear')), 0, 0, 0, 3), () => at(FAIR.teacup(p('teacup')), 0, 0, 0, 1.9)],
  ghost: [() => [soft(1.6, 2.4, 1, 0x4a5a6a, 0, 1.1), box(1, .12, .1, 0x2a3a4a, 0, 1.6, .5), box(1, .12, .1, 0x2a3a4a, 0, 1.2, .5), box(2, .3, 1.4, 0x3a4a5a, 0, .1)], () => [ball(1.1, 0xe8fff0, 0, 3, 0, 1, 1.2, 1), tube(1.1, 1.5, 2, 0xe8fff0, 0, 1.8), ...[-1, 1].map(q => ball(.22, C.ink, q * .4, 3.2, .95, .8, 1.3, 1)), ball(.3, C.ink, 0, 2.5, 1.05, 1, 1.5, .6)], () => [tube(.2, .4, 4, 0x3a2a4a, 0, 2), ...[-1, 1].flatMap(q => [tube(.08, .16, 1.8, 0x3a2a4a, q * .8, 3.4, 0, [0, 0, q * -.9]), tube(.05, .1, 1.1, 0x3a2a4a, q * 1.5, 4.3, 0, [0, 0, q * -.3])])]],
  dipper: [() => [...[-1, 1].flatMap(q => [tube(.12, .16, 7, C.cream, q * 1.2, 3.4), box(.1, 3.4, .1, C.cream, 0, 1.8 + q, 0, [0, 0, q * .7])]), box(3.6, .3, 1.8, C.red, 0, 7), box(3.6, .1, .12, C.yellow, 0, 7.3, .6), box(3.6, .1, .12, C.yellow, 0, 7.3, -.6)], () => at(FAIR.bulbs(p('bulbs')), 0, 0, 0, 2.2), () => [soft(1.8, 1, 2.6, C.red, 0, .9), box(1.4, .5, .3, C.yellow, 0, 1.4, -.6), ball(.26, C.cream, 0, 1.0, 1.3), ...[-1, 1].map(q => tube(.3, .3, .3, C.ink, q * .9, .3, .6, [0, 0, PI / 2]))]],
  pier: [() => [tube(.18, .22, 5, WOOD, 0, 1), box(.5, .5, .5, 0xe8b440, 0, 3.6), ball(.32, 0xfff3b0, 0, 3.6, .1)], () => [...[-1, 0, 1].map(q => tube(.16, .2, 3, WOOD, q * 1.4, .4)), box(3.6, .2, .3, 0xa8683a, 0, 1.9)], () => [soft(2, .8, 3.4, C.cream, 0, .4), box(1.2, .8, 1.2, 0x2f8fd0, 0, 1.1, -.5), tube(.06, .06, 3, WOOD, 0, 2.2, .5)], () => at(RESORT.palm(p('palm')), 0, 0, 0, 1.6)],
};
interface Bit { o: THREE.Object3D; v: THREE.Vector3; life: number; full: number; word: number }

export class ChaseStage {
  private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(56, 1, .1, 400); private back = rays(0, 0); private road = film(); private land = plain(); private ink = toon(); private kit = new Map<string, THREE.Object3D>();
  private bike = figure('bike'); private crew: Figure[]; private things = new Map<Thing, THREE.Object3D>(); private foes = new Map<Foe, { root: THREE.Group; figs: Figure[] }>(); private bolts = new Map<Bolt, THREE.Mesh>(); private bits: Bit[] = []; private side: { o: THREE.Object3D; s: number }[] = []; private last = 0; private shake = 0; private lean = 0; private rear = 0; private roll = 0; private wide = 0; private tip = 0; private laid = 0;
  private ship: { root: THREE.Group; fig: Figure; him: Figure; x: number; y: number; ray: THREE.Mesh; burn: THREE.Mesh; mark: THREE.Mesh } | null = null; private screen: THREE.Object3D; private shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-PI / 2), flat(C.ink, .4)); private sight = new THREE.Mesh(new THREE.RingGeometry(.42, .56, 24), flat(C.yellow, .95)); private lines: THREE.Mesh[] = []; private pits = [0, 1, 2, 3].map(() => new THREE.Mesh(new THREE.PlaneGeometry(90, HOLE + .8).rotateX(-PI / 2), flat(0x120a24)));
  private boltGeo = new THREE.CapsuleGeometry(.075, .9, 3, 8).rotateX(PI / 2); private orb = new THREE.IcosahedronGeometry(.3, 1); private cube = new THREE.BoxGeometry(.3, .3, .3); private m = { cream: flat(C.cream), yellow: flat(C.yellow), red: flat(C.red), ink: flat(C.ink), cyan: flat(C.cyan), pink: flat(C.pink), orange: flat(C.orange), tin: flat(0xb9c4dc) }; private halo = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });

  constructor(private view: View, private ride: Chase) {
    const track = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, FAR + 24, 1, 1).rotateX(-PI / 2).translate(0, 0, -FAR / 2 + 6), this.road), ground = new THREE.Mesh(new THREE.PlaneGeometry(420, FAR + 160).rotateX(-PI / 2).translate(0, -1.3, -FAR / 2 - 60), this.land); this.scene.add(this.back, track, ground, this.bike.root, this.shadow, this.sight); this.sight.visible = ride.cast.length === 2; this.sight.renderOrder = 5; this.scene.add(...this.pits);
    this.crew = ride.cast.map(who => { const f = figure(who); this.scene.add(f.root); return f; });
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 7), flat(C.cream, .6)); m.position.set((i % 2 ? 1 : -1) * (5.6 + (i * 7 % 9) * .9), .4 + (i * 5 % 11) * .62, -(i * 37 % 90)); this.scene.add(m); this.lines.push(m); }
    // The biggest screen in the world, and the way out
    const s: Shape[] = [box(26, 15, 1, 0x3a2f5a, 0, 8.4, -1), box(24.4, 13.4, .4, 0xfff6e0, 0, 8.4, -.3), ...[-11, -4, 4, 11].flatMap(x => [tube(.4, .5, 9, 0x3a2f5a, x, 1, -2.4, [.2, 0, 0])]), box(27, .9, 1.6, C.red, 0, 16.2, -1), ...Array.from({ length: 22 }, (_, i) => ball(.24, i % 2 ? C.yellow : C.cream, -13 + i * 1.24, 16.2, .1))]; this.screen = build(s, this.ink, .06); this.scene.add(this.screen); const x = build([0, 1, 2].map(i => ring(6 - i * 2, .3, [C.red, C.ink, C.red][i], 0, 8, .1)), this.ink, .03); this.screen.add(x);
    this.last = -20; this.stock();
  }
  private piece(key: string, make: () => Shape[], line = .03) { let o = this.kit.get(key); if (!o) this.kit.set(key, o = build(make(), this.ink, line)); return o.clone(); }
  /** Puts scenery out ahead, a stretch at a time. */
  private stock() {
    const c = this.ride; while (this.last < c.s + FAR + 10) { const a = this.ride.course.acts.find(q => this.last < q.to) ?? this.ride.course.acts[3], L = LOOK[a.look], n = ++this.laid; this.last += L.gap;
      if ((a.look === 'tunnel' || a.look === 'ghost')) { const o = new THREE.Group(); o.add(this.piece('hoop' + n % 2, () => [ring(7.4, .5, n % 2 ? 0x3a4fa8 : 0x5a3f9a, 0, 2.6), ...Array.from({ length: 9 }, (_, i) => { const q = -.2 + i / 8 * (PI + .4); return ball(.3, i % 2 ? C.yellow : C.pink, Math.cos(q) * 7, 2.6 + Math.sin(q) * 7, .4); })], .06)); this.scene.add(o); this.side.push({ o, s: this.last }); }
      for (const side of [-1, 1]) { if (this.last > this.ride.course.length - 26) continue; const kinds = SIDE[a.look], i = (n * 3 + (side > 0 ? 2 : 0) + (n % 4 === 0 ? 1 : 0)) % kinds.length, o = this.piece(`${a.look}${i}`, kinds[i], .04), x = side * ((a.look === 'canyon' ? 9.4 : 8.2) + n * 5 % 4 * ((a.look === 'tunnel' || a.look === 'ghost') ? .3 : 1.1)); o.position.set(x, -1.2, 0); o.rotation.y = (a.look === 'tunnel' || a.look === 'ghost') ? -side * .7 : -side * (.35 + n % 3 * .12) + (kinds.length > 3 && a.look === 'drivein' ? PI * (n % 2) : 0); o.userData.x = x; this.scene.add(o); this.side.push({ o, s: this.last + side * 2 }); } }
    this.side = this.side.filter(q => { if (q.s > c.s - 14) return true; this.scene.remove(q.o); return false; });
  }
  dispose() { this.bike.dispose(); for (const f of this.crew) f.dispose(); for (const f of this.foes.values()) f.figs.forEach(q => q.dispose()); this.ship?.fig.dispose(); this.ship?.him.dispose(); for (const o of this.kit.values()) o.traverse(n => { (n as THREE.Mesh).geometry?.dispose(); }); }

  word(text: string, star: string, x: number, y: number, z: number, size = 2) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wordTexture(text, star), depthTest: false })); s.position.set(x, y, z); s.renderOrder = 8; this.scene.add(s); this.bits.push({ o: s, v: new THREE.Vector3(0, 1.4, 0), life: .6, full: .6, word: size }); }
  private chunks(n: number, mats: THREE.Material[], x: number, y: number, z: number, size = 1, force = 1) { for (let i = 0; i < n; i++) { const o = new THREE.Mesh(i % 2 ? this.orb : this.cube, mats[i % mats.length]); o.position.set(x, y, z); o.scale.setScalar(size * (.5 + Math.random())); this.scene.add(o); const life = .4 + Math.random() * .4; this.bits.push({ o, v: new THREE.Vector3((Math.random() - .5) * 11 * force, (2 + Math.random() * 7) * force, (Math.random() - .2) * 9 * force), life, full: life, word: 0 }); } }
  private z(s: number) { return this.ride.s - s; }
  hear(n: Note): [number, number] { return [Math.max(-.7, Math.min(.7, n.x / 6)), Math.max(0, Math.min(.8, (n.s - this.ride.s - 20) / 50))]; }
  event(n: Note) {
    const { cream, yellow, red, ink, cyan, pink, orange, tin } = this.m, z = Math.min(1, this.z(n.s)), jolt = (k: number) => { this.shake = Math.max(this.shake, k); }, pick = (...w: string[]) => w[Math.floor(Math.random() * w.length)];
    switch (n.name) {
      case 'bikeHit': this.word(pick('CRUNCH!', 'OOF!', 'WALLOP!'), '#e4251b', n.x, 3, 0, 3); this.chunks(16, [red, yellow, tin], n.x, 1, -1, 1, 1.1); jolt(.5); break;
      case 'bikeFall': this.word('AIEEEEE!', '#2b7c8c', n.x, 3.2, 0, 3); jolt(.6); break;
      case 'bikeLand': this.chunks(5, [cream, yellow], n.x, .1, .6, .5, .5); jolt(.12); break;
      case 'bikeJump': this.word('HUP!', '#fff1cf', n.x + 1.6, 1.8, 0, 1.3); break;
      case 'boost': this.word('FWOOOOSH!', '#f26b1d', n.x, 3.4, 0, 3.6); this.chunks(18, [orange, yellow, red], n.x, .6, 2, 1, 1.2); jolt(.3); break;
      case 'ticket': this.chunks(4, [yellow, cream], n.x, n.y + .4, z, .35, .5); if (n.n % 10 === 0) this.word(`${n.n} TICKETS!`, '#f26b1d', n.x, 3, 0, 2.4); break;
      case 'near': this.word(pick('CLOSE!', 'PHEW!', 'A WHISKER!'), '#2b7c8c', n.x * .6, 2.8, -1, 2); break;
      case 'smash': this.word(pick('KRASH!', 'SPLINTER!', 'KA-BONK!'), '#e4251b', n.x, 2, z, 2.4); this.chunks(14, [tin, orange, cream], n.x, 1, z, 1.1, 1.2); break;
      case 'hit': this.chunks(3, [cream, yellow], n.x, n.y, z, .5, .6); break;
      case 'boom': this.word(pick('KA-BLAM!', 'BOOM!', 'KRAKK!'), '#e4251b', n.x, n.y + 1.4, z, 4); this.chunks(22, [tin, orange, yellow, ink], n.x, n.y, z, 1.4, 1.5); jolt(.3); break;
      case 'mine': this.word('CLONK!', '#6a35b8', n.x, 1.8, z, 1.8); break;
      case 'bikeRam': this.word('SHUNT!', '#6a35b8', n.x, 2.6, z, 2.6); break;
      case 'snack': this.word('SNACK!', '#2b7c8c', n.x, 2.6, 0, 2); this.chunks(10, [cream, yellow], n.x, 1, 0, .5); break;
      case 'bombUp': this.word('+1 BOMB', '#2b7c8c', n.x, 2.6, 0, 2); break;
      case 'bomb': this.word('KA-WHOOOM!', '#f26b1d', 0, 3.6, -8, 6); this.chunks(34, [yellow, orange, cream], n.x, 1, -10, 1.8, 2.2); jolt(.7); break;
      case 'scoutShoot': this.word('PEW!', '#4fae3a', n.x, n.y + 1.2, z, 2.4); break;
      case 'shipIn': this.word('HA HA HA!', '#6a35b8', 0, 8, -30, 9); jolt(.4); break;
      case 'shipReels': this.word('ROLL ’EM!', '#e4251b', n.x, 7, -30, 7); break;
      case 'rayWarn': this.word('LIGHTS…', '#f26b1d', n.x, 3.4, -8, 3.4); break;
      case 'ray': this.word('ACTION!', '#e4251b', n.x, 3.6, -7, 4.4); jolt(.35); break;
      case 'shipHit': this.chunks(2, [pink, yellow], n.x + (Math.random() - .5) * 3, n.y, z, .8, .8); break;
      case 'shipFlee': this.word('KER-SPLANG!', '#e4251b', n.x, 7, -29, 11); this.chunks(50, [orange, yellow, red, ink, cyan], n.x, 4, -28, 2.6, 2.6); jolt(.8); break;
      case 'win': this.word('RRRRIP!', '#fff1cf', 0, 4, -3, 8); this.chunks(60, [cream, cream, yellow], 0, 3, -4, 2.2, 2.6); jolt(.8); break;
    }
  }

  draw(dt: number) {
    const c = this.ride, t = performance.now() / 1000, cam = this.cam, k = (n: number) => 1 - Math.exp(-dt * n), hot = c.boost > 0; shared.uTime.value = t; this.stock();
    // Camera: low, close, and wider the faster it goes
    const aspect = innerWidth / innerHeight; this.wide += ((hot ? 1 : 0) - this.wide) * k(5); const fov = Math.max(58, 2 * Math.atan(Math.tan(.44) / aspect) * 180 / PI) + this.wide * 13; cam.aspect = aspect; cam.fov = Math.min(100, fov); cam.updateProjectionMatrix(); this.shake = Math.max(0, this.shake - dt); const j = () => (Math.random() - .5) * (this.shake * 1.1 + this.wide * .05), tall = aspect < .8 ? 1 : 0;
    cam.position.set(c.x * .62 + j(), 3.2 + tall * 1.9 + c.y * .35 + j(), 7.7 + tall * .9 + this.wide * 1.2); cam.up.set(-c.vx * .008, 1, 0); this.tip += ((c.ship ? .9 : 0) - this.tip) * k(1.2); cam.lookAt(c.x * .5, 2.35 - tall * .5 + this.tip + c.y * .2, -9); cam.updateMatrixWorld();
    const e = cam.matrixWorld.elements; shared.uRight.value.set(e[0], e[1], e[2]); shared.uUp.value.set(e[4], e[5], e[6]); shared.uCam.value.set(e[8], e[9], e[10]); shared.uSun.value.set(.3, .8, .55).normalize(); shared.uDots.value = 4.5; shared.uSeen.value = 0; shared.uLine.value = .019;
    const L = LOOK[(this.ride.course.acts[c.act] ?? this.ride.course.acts[3]).look], u = this.land.uniforms, sky = (this.back.material as THREE.ShaderMaterial).uniforms, blend = (q: THREE.Color, n: number) => q.lerp(new THREE.Color(n), this.first ? 1 : k(1.6)); blend(sky.a.value, L.sky[0]); blend(sky.b.value, L.sky[1]); sky.res.value.set(Math.max(1, aspect), Math.max(1, 1 / aspect)); sky.mid.value.set(0, .16 - this.tip * .05); blend(u.a.value, L.ground[0]); blend(u.b.value, L.ground[1]); blend(this.road.uniforms.tint.value, L.film); this.first = false; u.at.value = c.s; this.road.uniforms.at.value = c.s;
    const holes = c.things.filter(q => q.kind === '=').slice(0, 4); for (let i = 0; i < 4; i++) { this.road.uniforms.cut.value[i] = holes[i]?.s ?? -999; this.pits[i].visible = !!holes[i]; if (holes[i]) this.pits[i].position.set(0, -1.2, this.z(holes[i].s)); }
    // The bike and whoever is on it. It banks into turns, lifts its front wheel when the burners light, and goes over the handlebars when it all goes wrong
    this.lean += (c.vx * .034 - this.lean) * k(10); this.rear += ((hot && c.grounded ? .24 : 0) - this.rear) * k(9); const b = this.bike, pitch = (c.grounded ? Math.sin(t * 31) * .006 : -c.vy * .035) - this.rear, bob = c.grounded ? Math.abs(Math.sin(t * 23)) * .02 : 0, out = c.down > 0 ? 1.6 - c.down : 0; this.roll += c.v * dt / .42; b.root.position.set(c.x, c.y + bob + Math.sin(this.rear) * 1.02, 0); b.root.rotation.set(pitch + out * 1.2, PI - this.lean * .7 + out * 6, this.lean * 1.15, 'YXZ'); actBike(b, this.roll, this.lean, (hot ? 2.4 : 1) + Math.random() * .3); b.root.visible = !(c.safe > 0 && c.boost <= 0 && Math.sin(t * 40) > .35); if (hot && Math.random() < .8) this.chunks(2, [this.m.orange, this.m.yellow], c.x, .6 + c.y, 1.9, .6, .5);
    this.crew.forEach((f, i) => { const who = c.cast[i]; ACT[who](f, { astride: true, t, ...(i ? {} : { arms: 'bars' as const }), lean: i ? .12 : .6 + (hot ? .16 : 0), nod: i ? 0 : -.06, look: i ? 0 : -this.lean * .7, kick: Math.max(0, i ? c.cool2 * 5 : c.cool * 7), jab: c.cool > .07 ? 1 : 0 }); const tilt = this.crew.length > 1 ? (i ? .2 : -.16) : 0; f.root.quaternion.copy(b.root.quaternion).multiply(euler(0, 0, tilt)); f.root.position.copy(b.root.position).add(new THREE.Vector3(Math.sin(tilt) * SADDLE, i * PILLION.y + (1 - Math.cos(tilt)) * SADDLE, -i * PILLION.z).applyEuler(b.root.rotation)); if (i) f.root.rotation.y += Math.max(-.5, Math.min(.5, (c.x - c.gx) * .14)); f.root.visible = b.root.visible; });
    this.shadow.position.set(c.x, .03, .1); this.shadow.scale.set(.62, 1, 1.8).multiplyScalar(Math.max(.5, 1 - c.y * .2)); this.shadow.visible = !holes.some(q => Math.abs(q.s - c.s) < HOLE / 2); this.sight.position.set(c.gx, 1.6, -19); this.sight.scale.setScalar(1.8 + Math.sin(t * 8) * .1);
    this.drawRoad(t, dt); this.drawFoes(t, dt); this.drawShip(t, dt);
    for (const [q, o] of this.bolts) if (!c.bolts.includes(q)) { this.scene.remove(o); this.bolts.delete(q); }
    for (const q of c.bolts) { let o = this.bolts.get(q); if (!o) { o = new THREE.Mesh(q.enemy ? this.orb : this.boltGeo, q.enemy ? this.m.red : this.m.cyan); const h = new THREE.Mesh(o.geometry, this.halo); h.scale.setScalar(1.35); o.add(h); this.bolts.set(q, o); this.scene.add(o); } o.position.set(q.x, q.y, this.z(q.s)); if (q.enemy) o.scale.setScalar(1.2 + Math.sin(t * 30) * .25); else o.rotation.y = -Math.atan2(q.vx, q.vs - c.v); }
    for (const m of this.lines) { m.position.z += c.v * dt * (1.5 + this.wide * 1.5); if (m.position.z > 10) m.position.z -= 100; m.scale.z = 1.2 + this.wide * 2.4; }
    this.bits = this.bits.filter(q => { q.life -= dt; if (q.life <= 0) { this.scene.remove(q.o); return false; } const a = 1 - q.life / q.full; q.o.position.addScaledVector(q.v, dt); if (q.word) { const s = q.word * (a < .18 ? a / .18 * 1.15 : 1); q.o.scale.set(s, s * .7, 1); } else { q.v.y -= 20 * dt; q.o.position.z += c.v * dt * .5; q.o.rotation.x += dt * 9; } return true; });
    for (const q of this.side) { const z = this.z(q.s), far = Math.min(1, Math.max(.01, (FAR - 4 + z) / 16)); q.o.position.z = z; q.o.scale.setScalar(far); q.o.visible = z < 9; } this.screen.position.set(0, -1, this.z(this.ride.course.length + 5)); this.screen.visible = c.s > this.ride.course.length - 380; const d = this.ride.course.length - c.s; this.screen.scale.setScalar(d > 100 ? Math.max(.05, 100 / d) : 1); if (d > 100) this.screen.position.z = -105;
    this.view.film(this.scene, cam);
  }
  private first = true;
  private drawRoad(t: number, dt: number) {
    const c = this.ride; for (const [q, o] of this.things) if (!c.things.includes(q)) { this.scene.remove(o); this.things.delete(q); }
    for (const q of c.things) { if (q.kind === '=') continue; let o = this.things.get(q); if (!o) { o = this.piece(q.kind, ROAD[q.kind as keyof typeof ROAD], .028); if (q.kind === 'L' || q.kind === 'R') { const g = new THREE.Group(), arm = new THREE.Group(), a = this.piece('arm', () => stripes(0), .028), side = q.kind === 'L' ? -1 : 1; a.position.set(-side * 1.95, .2, 0); arm.add(a); arm.position.set(side * 1.95, 2.85, 0); g.add(o, arm); g.userData.arm = arm; g.userData.side = side; o = g; } this.things.set(q, o); this.scene.add(o); }
      const z = this.z(q.s), k = Math.min(1, Math.max(.01, (FAR + z) / 12)); o.position.set(q.x, 0, z); o.scale.setScalar(k); o.visible = z < ('tThb'.includes(q.kind) ? 1.4 : 6);
      if (q.kind === 'r') { o.position.y = .8 * k; o.rotation.x += dt * 9; } if ('tThb'.includes(q.kind)) { o.position.y = (q.kind === 'T' ? 2.2 : 1) + Math.sin(t * 5 + q.s) * .1; o.rotation.y = t * 3 + q.s; o.scale.setScalar(k * (q.kind === 'h' || q.kind === 'b' ? 1.4 : 1.35)); }
      const arm = o.userData.arm as THREE.Group | undefined; if (arm) { const open = Math.max(0, Math.sin(t * 5 + q.s)); if (open < .05 && arm.userData.up && z > -45) { arm.userData.up = false; c.emit('clap', q.x, q.s, 2); } if (open > .5) arm.userData.up = true; arm.rotation.z = o.userData.side * -open * .5; } }
  }
  private drawFoes(t: number, dt: number) {
    void dt; const c = this.ride; for (const [f, a] of this.foes) if (!c.foes.includes(f)) { this.scene.remove(a.root); a.figs.forEach(q => q.dispose()); this.foes.delete(f); }
    for (const f of c.foes) { let a = this.foes.get(f); if (!a) { const root = new THREE.Group(), figs = f.kind === 'scout' ? [figure('scout')] : [figure('skiff'), figure('stagehand')]; root.add(...figs.map(q => q.root)); this.scene.add(root); this.foes.set(f, a = { root, figs }); }
      const z = this.z(f.s); a.root.position.set(f.x, 0, z); a.root.visible = z < 5; const flash = f.flash > 0 ? .85 : f.warn > 0 && Math.sin(t * 45) > 0 ? .6 : 0; for (const q of a.figs) q.material.uniforms.uFlash.value.set(1, f.flash > 0 ? 1 : .2, f.flash > 0 ? 1 : .1, flash);
      if (f.kind === 'scout') { actScout(a.figs[0], t, f.warn > 0); a.figs[0].root.position.y = 1.5 + Math.sin(t * 3) * .2; a.figs[0].root.scale.setScalar(2.1); a.figs[0].root.rotation.y = Math.atan2(c.x - f.x, -z); }
      else { const [s, r] = a.figs, sway = Math.sin(t * 4 + f.side) * .08; s.root.rotation.set(0, PI, sway); s.root.scale.setScalar(1.35); s.set('body'); s.set('flame'); s.bone.flame.scale.z = 1 + Math.random() * .6; actStagehand(r, { t, arms: 'aim', lean: -.1 }, 0); r.root.position.set(0, .62, .1); r.root.rotation.set(0, PI + (f.s > c.s ? PI : 0), sway); r.root.scale.setScalar(1.15); } }
  }
  private drawShip(t: number, dt: number) {
    const q = this.ride.ship; if (!q) { if (this.ship) { const s = this.ship; this.scene.remove(s.root, s.ray, s.burn, s.mark); s.fig.dispose(); s.him.dispose(); this.ship = null; } return; }
    if (!this.ship) { const root = new THREE.Group(), fig = figure('flagship'), him = figure('zorvane'); him.root.position.set(0, .72, .62); him.root.scale.setScalar(1.02); root.add(fig.root, him.root); root.scale.setScalar(1.75); const ray = new THREE.Mesh(new THREE.CylinderGeometry(.35, 1.05, 1, 20, 1, true).translate(0, -.5, 0), flat(C.red, .75)), burn = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 34).rotateX(-PI / 2), flat(C.yellow, .8)), mark = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 40).rotateX(-PI / 2), flat(C.red, .5)); this.scene.add(root, ray, burn, mark); this.ship = { root, fig, him, x: 0, y: 22, ray, burn, mark }; }
    const s = this.ship, beaten = q.hp <= 0; s.x = q.x; s.y += ((beaten ? 26 : 2.9) - s.y) * (1 - Math.exp(-dt * (beaten ? 1.1 : 1.6))); s.root.position.set(s.x, s.y + Math.sin(t * 1.7) * .25, -30 - (beaten ? s.y * 1.4 : 0)); s.root.rotation.set(.12, beaten ? t * 6 : Math.sin(t * .8) * .12, (this.ride.x - s.x) * .02 + (beaten ? Math.sin(t * 9) * .4 : 0)); s.fig.set('body'); s.fig.set('reelA', euler(t * 4)); s.fig.set('reelB', euler(t * 4)); s.fig.set('lens'); s.fig.set('horn', euler(0, 0, Math.sin(t * 7) * .06)); walk(s.him, { fwd: 0, side: 0, grounded: true, vy: 0, t, stride: 0, arms: q.ray.warn > 0 ? 'aim' : 'raise', nod: .25, look: Math.sin(t * 2) * .2 }, 1.18); s.fig.bone.lens.scale.setScalar(q.ray.warn > 0 ? 1.12 + Math.sin(t * 40) * .08 : 1); for (const f of [s.fig, s.him]) f.material.uniforms.uFlash.value.set(1, 1, 1, q.flash > 0 ? .5 : 0);
    const r = q.ray, live = r.on > 0, warn = r.warn > 0; s.ray.visible = s.burn.visible = live; s.mark.visible = warn; if (live) { const from = new THREE.Vector3(s.x, s.y - .1, -26.5), to = new THREE.Vector3(r.x, 0, -8).sub(from); s.ray.position.copy(from); s.ray.scale.y = to.length(); s.ray.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.normalize()); s.burn.position.set(r.x, .05, -11); if (Math.random() < .7) this.chunks(1, [this.m.orange, this.m.yellow], r.x, .3, -Math.random() * 14, .7, .7); } if (warn) { s.mark.position.set(r.x, .06, -14); (s.mark.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * 34) > 0 ? .7 : .3; }
  }
}
