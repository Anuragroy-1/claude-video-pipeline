// "SCE to AUX": John Aaron, Apollo 12, and the switch nobody remembered. Film two of the channel:
// same machinery as film one (kept whole: Shot, join, the camera helpers, frame()'s motion blur and
// dissolves, the ink pass, the grade), same Look A, same measured grammar — and the channel's host,
// Aldous the Archivist, opening and closing the story from his study (host.ts).
import * as THREE from 'three';
import { Core, DEFAULT_GRADE, Grade } from '../../engine/core';
import { Actor, Pose } from '../../engine/cast';
import { Sky } from '../../engine/sky';
import { easeInOutCubic, easeInOutSine, easeOutCubic, lerp, noise1, remap, smoothstep } from '../../engine/util';
import { Word } from '../../types';
import { AARON_MARK, BEAN_MARK, BIGSCREEN, buildWorld, CARR_MARK, GORDON_MARK, GRIFFIN_MARK, LM, MOON_SKY, ROCKET, SURVEYOR, TOGGLE, WATCH, World } from './world';
import { CAPSULE, CONTROL, EnvKind, LAMPROOM, Look, LOOKS, LUNAR, Mode, PAPER, skyLight, STORM, TRIM } from './looks';
import { ALDOUS } from '../host';
import words from './words.json';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const D = 9 / 30; // a dissolve's length: 9 frames (the reference's are 5 to 9)
export interface Cam { pos: THREE.Vector3; tgt: THREE.Vector3; fov?: number; roll?: number }

// ---------------------------------------------------------------- shots
export interface Shot {
  id: string;
  a: number;
  b: number;
  dissolve?: boolean;
  look: Look;
  cam: (t: number) => Cam;
  act?: (t: number, f: Film) => void;
  blur?: number;
  shutter?: number;
  shutterMax?: number;
  grade?: (t: number) => Partial<Grade>;
  aperture?: number;
  hand?: number;
  focus?: (t: number) => number;
  part?: (t: number) => Shot;
  mix?: (t: number) => { A: Shot; B: Shot; k: number } | null;
}

function join(A: Shot, B: Shot, at: number, blend = 0.9, lift = 0, turn = false): Shot {
  const cam = (t: number): Cam => {
    if (t <= at - blend / 2) return A.cam(t);
    if (t >= at + blend / 2) return B.cam(t);
    const k = easeInOutCubic(remap(t, at - blend / 2, at + blend / 2));
    const ca = A.cam(t);
    const cb = B.cam(t);
    const pos = ca.pos.clone().lerp(cb.pos, k);
    pos.y += lift * Math.sin(Math.PI * k);
    const da = ca.tgt.clone().sub(ca.pos);
    const db = cb.tgt.clone().sub(cb.pos);
    let tgt = ca.tgt.clone().lerp(cb.tgt, k);
    if (turn && da.angleTo(db) > 1.75) {
      const la = da.length();
      const lb = db.length();
      const ya = Math.atan2(da.x, da.z);
      let dy = Math.atan2(db.x, db.z) - ya;
      while (dy > Math.PI) dy -= 2 * Math.PI;
      while (dy < -Math.PI) dy += 2 * Math.PI;
      const yaw = ya + dy * k;
      const pitch = lerp(Math.asin(da.y / la), Math.asin(db.y / lb), k);
      tgt = pos.clone().add(V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(lerp(la, lb, k)));
    }
    return { pos, tgt, fov: lerp(ca.fov ?? 50, cb.fov ?? 50, k), roll: lerp(ca.roll ?? 0, cb.roll ?? 0, k) };
  };
  const mix = (t: number): { A: Shot; B: Shot; k: number } | null => {
    if (Math.abs(t - at) < blend / 2) return { A, B, k: easeInOutCubic(remap(t, at - blend / 2, at + blend / 2)) };
    const x = t < at ? A : B;
    return x.mix ? x.mix(t) : null;
  };
  const part = (t: number): Shot => {
    const x = t < at ? A : B;
    return x.part ? x.part(t) : x;
  };
  return { ...A, id: `${A.id} + ${B.id}`, b: B.b, dissolve: A.dissolve, cam, part, mix, blur: Math.max(A.blur ?? 2, B.blur ?? 2, 3) };
}
function joinAt(L: Shot[], id: string, at: number, blend = 0.9, lift = 0, turn = false) {
  const i = L.findIndex((x) => x.id.startsWith(id));
  if (i < 0 || i + 1 >= L.length) throw new Error(`sce: no shot "${id}" with a shot after it to join`);
  L.splice(i, 2, join(L[i], L[i + 1], at, blend, lift, turn));
}

// ---------------------------------------------------------------- camera helpers
function move(t: number, a: number, b: number, p0: THREE.Vector3, p1: THREE.Vector3, ease = easeInOutCubic) {
  return p0.clone().lerp(p1, ease(remap(t, a, b)));
}
function drift(p: THREE.Vector3, t: number, k = 1) {
  return p.clone().add(V(noise1(t * 0.6, 11) * 0.03 * k, noise1(t * 0.5, 12) * 0.02 * k, noise1(t * 0.55, 13) * 0.03 * k));
}
function handheld(c: Cam, t: number, k = 1) {
  const d = c.pos.distanceTo(c.tgt);
  const a = 0.006 * k;
  const yaw = (noise1(t * 2.4, 21) + 0.6 * noise1(t * 5.5, 22)) * a;
  const pitch = (noise1(t * 2.2, 23) + 0.6 * noise1(t * 4.7, 24)) * a * 0.8;
  const fw = c.tgt.clone().sub(c.pos).normalize();
  const r = fw.clone().cross(V(0, 1, 0)).normalize();
  const u = r.clone().cross(fw).normalize();
  c.tgt = c.tgt.clone().addScaledVector(r, yaw * d).addScaledVector(u, pitch * d);
  c.roll = (c.roll ?? 0) + noise1(t * 1.2, 25) * 0.005 * k;
  return c;
}

// ---------------------------------------------------------------- the word times
const WORDS = words as Word[];
function at(w: string, n = 0) {
  const hit = WORDS.filter((x) => x.w === w)[n];
  if (!hit) throw new Error(`sce: "${w}" (#${n}) is not in words.json: update W in film.ts`);
  return hit.s;
}
const W = {
  open: 0,
  saved: at('saved'),
  november: at('November'),
  thirtysix: at('thirty'), // EL tokens 'thirty' + 'six' separately; 'thirty' starts the beat
  storm: at('storm'),
  lightning: at('lightning'),
  garbage: at('garbage', 0),
  abort: at('abort', 0),
  controller: at('controller'),
  year: at('year'),
  florida: at('Florida'),
  sce: at('SCE', 0),
  memo: at('memo'),
  quiet: at('quiet'),
  line: at('line'),
  take: at('take'),
  pilot: at("pilot's"),
  flicks: at('flicks'),
  gadget: at('gadget'),
  dropped: at('dropped'),
  brownout: at('brownout'),
  runs: at('runs'),
  clean: at('clean'),
  lands: at('lands'),
  laughed: at('laughed'),
  name: at('name'),
  end: WORDS[WORDS.length - 1].e + 0.45,
};
export const DURATION = W.end;

/** A soft flash of the grade at c: the lightning strike, the screens coming clean. */
const gauss = (t: number, c: number, w = 0.22) => Math.exp(-((t - c) / w) * (t - c) / w);

// ---------------------------------------------------------------- the shot list
function shots(_L: Look): Shot[] {
  const S: Shot[] = [
    {
      // Aldous opens the story: behind his desk, the panel presented under his lamp (the vision pass on
      // v0: centered-and-static read forgettable; this stages him like a jeweler with the object)
      id: 'study: the switch',
      a: W.open, b: W.november, look: LAMPROOM,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.open, W.november, V(5.1, 1.8, -5.2), V(6.1, 1.55, -6.7), easeInOutSine), tgt: move(t, W.open, W.november, V(6.8, 1.55, -8.1), V(6.95, 1.25, -8.1), easeInOutSine), fov: 42 }),
      act: (_t, f) => f.put('aldous', V(6.5, 0, -7.5), { face: 'smug', arms: 'point', armsFrom: 'down', armsK: smoothstep(W.open + 0.25, W.open + 0.75, _t), turn: -0.12, look: 0.45 }),
    },
    {
      // the pad: the rocket on its tower under a storm sky
      id: 'the pad, under the storm',
      a: W.november, b: W.thirtysix, look: STORM,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.november, W.thirtysix, V(-65.5, 1.1, 16.5), V(-69.5, 3.6, 12.5), easeInOutSine), tgt: ROCKET.clone().add(V(0, -6, 0)), fov: 48 }),
    },
    {
      // the ascent: the camera climbs with it, and the sky hits back
      id: 'the ascent and the strike',
      a: W.thirtysix, b: W.garbage, look: STORM,
      hand: 1.2,
      cam: (t) => ({ pos: move(t, W.thirtysix, W.garbage, V(-62, 8, 18), V(-52, 34, 12), easeInOutSine), tgt: move(t, W.thirtysix, W.garbage, V(-80, 26, 4), V(-80, 38, 4), easeInOutSine), fov: 46 }),
      grade: (t) => ({ flash: 0.85 * gauss(t, W.lightning, 0.2) }),
      act: (t, f) => {
        f.world.bolt.visible = t > W.lightning - 0.12 && t < W.lightning + 0.24;
      },
    },
    {
      // Houston: every screen garbage, the director's hand drifting to abort, Aldous at the back
      id: 'control: garbage and the abort hand',
      a: W.garbage, b: W.controller, look: CONTROL,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.garbage, W.controller, V(56, 2.35, -6.2), V(66, 2.1, -9.2), easeInOutSine), tgt: move(t, W.garbage, W.controller, BIGSCREEN.clone(), V(71, 1.6, -12), easeInOutSine), fov: 42 }),
      act: (t, f) => {
        f.put('griffin', GRIFFIN_MARK, { face: 'worried', arms: 'point', armsFrom: 'hips', armsK: smoothstep(W.abort, W.abort + 0.5, t), turn: -0.3 });
        f.put('aaron', AARON_MARK, { face: 'determined', arms: 'cross', turn: -0.1 });
        f.put('carr', CARR_MARK, { face: 'neutral', arms: 'hips', turn: -0.2 });
        f.put('aldous', WATCH, { face: 'neutral', arms: 'down', turn: -0.4 });
      },
    },
    {
      // the one who knows: Aaron, calm in a room that isn't
      // round 1: a slow push (v1's drift-only camera read as plain 'handheld', not their push/pull)
      id: 'the one who knows',
      a: W.controller, b: W.year, look: CONTROL,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.controller, W.year, V(56.7, 1.78, -14.8), V(57.35, 1.66, -14.35), easeInOutSine), tgt: V(58.1, 1.28, -16.6), fov: 36 }),
      act: (_t, f) => f.put('aaron', AARON_MARK, { face: 'smug', arms: 'cross', look: 0.2 }),
    },
    {
      // a year before, in a test nobody else watched: the same garbage on a rack in Florida
      id: 'a year ago, in Florida',
      a: W.year, b: W.memo, look: PAPER,
      hand: 0.9,
      cam: (t) => ({ pos: move(t, W.year, W.memo, V(58.3, 1.55, 31.9), V(59.4, 1.45, 30.9), easeInOutSine), tgt: V(60, 1.35, 33.0), fov: 40 }),
      act: (_t, f) => f.put('aaron', V(60.6, 0, 31.6), { face: 'neutral', arms: 'cross', turn: -0.5 }),
    },
    {
      // the call, calm as a memo
      id: 'the call',
      a: W.memo, b: W.quiet, look: CONTROL,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.memo, W.quiet, V(56.8, 1.7, -14.0), V(57.5, 1.6, -14.8), easeInOutSine), tgt: V(58.05, 1.24, -16.7), fov: 34 }),
      act: (_t, f) => f.put('aaron', AARON_MARK, { face: 'determined', arms: 'cross', look: 0.35 }),
    },
    {
      // the room that didn't know the switch: Carr's documented line, mouthed on its words
      id: 'what the hell is that',
      a: W.quiet, b: W.take, look: CONTROL,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.quiet, W.take, V(64.5, 2.0, -7.0), V(61.0, 1.85, -8.6), easeInOutSine), tgt: move(t, W.quiet, W.take, V(70, 1.5, -14), V(66, 1.35, -15.5), easeInOutSine), fov: 40 }),
      act: (t, f) => {
        const saying = t > W.line + 0.1 && t < W.line + 0.75;
        f.put('carr', CARR_MARK, { face: saying ? 'shock' : 'worried', arms: 'cross', turn: -0.55, talk: saying ? mouthAt(t) : undefined });
        f.put('griffin', GRIFFIN_MARK, { face: 'shock', arms: 'cross', turn: -0.6 });
        f.put('aaron', AARON_MARK, { face: 'smug', arms: 'cross', turn: 0.3 });
      },
    },
    {
      // he won't take it back
      id: "he won't take it back",
      a: W.take, b: W.pilot, look: CONTROL,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.take, W.pilot, V(57.0, 1.7, -14.35), V(57.45, 1.58, -14.6), easeInOutSine), tgt: V(58.05, 1.26, -16.6), fov: 34 }),
      act: (_t, f) => f.put('aaron', AARON_MARK, { face: 'smug', arms: 'cross', look: 0.3 }),
    },
    {
      // the capsule: the pilot's finger, the pencil-eraser toggle, the flick
      id: 'the toggle',
      a: W.pilot, b: W.gadget, look: CAPSULE,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.pilot, W.gadget, V(-79.3, 1.72, -56.2), V(-80.05, 1.64, -57.7), easeInOutSine), tgt: TOGGLE.clone(), fov: lerp(44, 30, remap(t, W.pilot + 1.2, W.gadget)) }),
      act: (t, f) => {
        f.put('gordon', GORDON_MARK, { face: 'determined', arms: 'point', turn: -0.35, look: 0.4 });
        f.put('bean', BEAN_MARK, { face: 'determined', arms: 'point', armsFrom: 'hips', armsK: smoothstep(W.pilot + 0.4, W.pilot + 1.0, t), turn: 0.4, look: 0.4 });
        f.world.toggle.rotation.x = t < W.flicks ? 0.2 : -0.7 * Math.min(1, (t - W.flicks) / 0.07);
      },
    },
    {
      // the explainer: the labels on the panel's face, AUX passing through the frame
      id: 'the panel explained',
      a: W.gadget, b: W.clean, look: CAPSULE,
      hand: 0.9,
      cam: (t) => ({ pos: move(t, W.gadget, W.clean, V(-80.95, 1.66, -57.2), V(-79.1, 1.7, -57.5), easeInOutSine), tgt: V(-80, 1.62, -58.26), fov: 38 }),
      act: (t, f) => {
        f.world.toggle.rotation.x = -0.7;
        f.put('bean', BEAN_MARK, { face: 'smirk', arms: 'hips', turn: 0.3 });
      },
    },
    {
      // the payoff: every screen in the room swaps to clean numbers at once
      id: 'clean numbers',
      a: W.clean, b: W.lands, look: CONTROL,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.clean, W.lands, V(62, 2.4, -7.6), V(67, 2.25, -11.5), easeInOutSine), tgt: BIGSCREEN.clone(), fov: 42 }),
      act: (t, f) => {
        const w = f.world;
        if (t >= W.clean + 0.03 && w.garbageMat.map !== w.clean) {
          w.garbageMat.map = w.clean;
          w.garbageMat.emissiveMap = w.clean;
          w.garbageMat.needsUpdate = true;
          w.bigScreenMat.map = w.clean;
          w.bigScreenMat.emissiveMap = w.clean;
          w.bigScreenMat.needsUpdate = true;
        }
        f.put('griffin', GRIFFIN_MARK, { face: 'smirk', arms: 'hips', turn: -0.2 });
        f.put('carr', CARR_MARK, { face: 'smirk', arms: 'cross', turn: -0.3 });
        f.put('aaron', AARON_MARK, { face: 'smug', arms: 'hips', turn: 0.15 });
      },
    },
    {
      // five days on: the Moon, the lander, and the robot that landed two years before
      id: 'the Moon, beside the robot',
      a: W.lands, b: W.laughed, look: LUNAR,
      hand: 0.8,
      cam: (t) => ({ pos: move(t, W.lands, W.laughed, V(86.4, 1.3, -112.6), V(88.9, 2.1, -114.2), easeInOutSine), tgt: move(t, W.lands, W.laughed, LM.clone(), V(91.6, 1.5, -116.8), easeInOutSine), fov: 46 }),
    },
    {
      // the button: Aldous walks the story's object to the shelf, beside the drum from film one
      id: 'the shelf gains its second object',
      a: W.laughed, b: W.end, look: LAMPROOM,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.laughed, W.end + 0.3, V(9.4, 2.05, -3.4), V(10.9, 1.9, -5.7), easeOutCubic), tgt: move(t, W.laughed, W.end + 0.3, V(10.6, 1.9, -6.4), V(11.3, 1.8, -6.6), easeOutCubic), fov: 42 }),
      act: (t, f) => {
        f.put('aldous', V(10.9, 0, -5.2), { face: 'smug', arms: 'point', turn: 0.3, look: 0.45 });
        const k = easeInOutSine(remap(t, W.laughed + 0.25, W.name + 0.35));
        f.world.panelModel.position.set(lerp(7.8, 11.28, k), lerp(1.01, 2.0, k), lerp(-8.5, -6.05, k));
        f.world.panelModel.rotation.y = 0.4 * k;
      },
    },
  ];
  // the pad and the ascent are one camera move; round 1: the blend tightened and nudged so both of
  // its phases ride the word (v1's exit event read 0.14 s early)
  joinAt(S, 'the pad', W.thirtysix + 0.12, 0.9);
  return S;
}

/** The mouth on the words: film one's viseme, used only where a character speaks a documented line. */
function mouthAt(t: number) {
  for (const x of WORDS) {
    if (t < x.s - 0.03 || t >= x.e) continue;
    const k = Math.floor((t - x.s + 0.03) * 15);
    const h = Math.abs(Math.sin(k * 12.9898 + x.s * 78.233) * 43758.5453) % 1;
    return k === 0 ? 2 : h < 0.4 ? 3 : h < 0.65 ? 2 : h < 0.85 ? 4 : 1;
  }
  return 1;
}

// ---------------------------------------------------------------- look blending (film one's, unchanged)
function blendObj(a: object, b: object, k: number): object {
  const A = a as Record<string, unknown>;
  const B = b as Record<string, unknown>;
  const o: Record<string, unknown> = { ...(k < 0.5 ? A : B) };
  for (const key of Object.keys(B)) {
    const x = A[key];
    const y = B[key];
    if (typeof x === 'number' && typeof y === 'number') o[key] = lerp(x, y, k);
    else if (Array.isArray(x) && Array.isArray(y) && key !== 'shadow') o[key] = y.map((v: number, i: number) => lerp(x[i] as number, v, k));
    else if (typeof x === 'string' && typeof y === 'string' && /^#[0-9a-f]{6}$/i.test(x) && /^#[0-9a-f]{6}$/i.test(y)) o[key] = '#' + new THREE.Color(x).lerp(new THREE.Color(y), k).getHexString();
    else if (x instanceof THREE.Vector3 && y instanceof THREE.Vector3) o[key] = x.clone().lerp(y, k).normalize();
    else if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !(x instanceof THREE.Vector3)) o[key] = blendObj(x, y, k);
  }
  return o;
}

// ---------------------------------------------------------------- the film
type Who = 'aldous' | 'aaron' | 'griffin' | 'carr' | 'bean' | 'gordon';

export class Film {
  core: Core;
  scene = new THREE.Scene();
  world: World;
  sky = new Sky();
  cast: Record<Who, Actor>;
  flashLight = new THREE.PointLight('#fff2d4', 0, 0, 2);
  hemi = new THREE.HemisphereLight();
  key = new THREE.DirectionalLight('#ffffff', 1);
  fog = new THREE.FogExp2('#000000', 0.01);
  env: Record<EnvKind, THREE.Texture>;
  readonly shots: Shot[];
  private trim: Partial<Grade>;
  private placed = new Set<Who>();
  private redraw = true;
  private curT = 0;
  private probeCams = [new THREE.PerspectiveCamera(), new THREE.PerspectiveCamera()];

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }, mode: Mode) {
    return new Film(canvas, o, mode);
  }

  private constructor(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }, mode: Mode) {
    this.core = new Core(canvas, o);
    this.shots = shots(LOOKS[mode]);
    this.trim = TRIM[mode];
    this.env = skyLight(this.core.renderer);
    const s = this.scene;
    s.fog = this.fog;
    s.add(this.hemi, this.key, this.key.target, this.sky.mesh, this.flashLight);
    this.flashLight.position.set(-78, 22, 8);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(4096, 4096);
    this.key.shadow.bias = -0.0003;
    this.key.shadow.normalBias = 0.025;
    this.key.shadow.camera.near = 1;
    this.key.shadow.camera.far = 200;
    this.sky.mat.uniforms.uMoonDir.value.copy(MOON_SKY);
    this.world = buildWorld(s);
    // the cast: Aldous the Archivist (host.ts, the channel's face) and the documented people of 1969
    this.cast = {
      aldous: new Actor({ ...ALDOUS }),
      aaron: new Actor({ body: '#8a94a0', shirt: '#e8e4da', hat: 'none', hatColor: '#1b2a4a', hair: '#3a3a3a', height: 1.6, seed: 21 }),
      griffin: new Actor({ body: '#3a4258', shirt: '#e8e4da', hat: 'none', hatColor: '#1b2a4a', hair: '#4a4a4a', height: 1.62, seed: 22 }),
      carr: new Actor({ body: '#5a6272', shirt: '#e8e4da', hat: 'none', hatColor: '#1b2a4a', hair: '#2a2a2a', height: 1.66, seed: 23 }),
      bean: new Actor({ body: '#dcd8ce', shirt: '#e8e4da', hat: 'none', hatColor: '#1b2a4a', hair: '#3a3a3a', height: 1.6, seed: 24 }),
      gordon: new Actor({ body: '#d4d0c4', shirt: '#e8e4da', hat: 'none', hatColor: '#1b2a4a', hair: '#5a5a5a', height: 1.65, seed: 25 }),
    };
    for (const a of Object.values(this.cast)) {
      s.add(a.mesh, a.blob);
      a.hide();
    }
    this.core.collect(s);
  }

  put(who: Who, p: THREE.Vector3, pose: Pose, flip = false) {
    const a = this.cast[who];
    a.place(p.x, p.y, p.z, this.core.camera, flip);
    if (this.redraw) a.draw(this.alive(who, pose));
    this.placed.add(who);
  }

  private alive(who: Who, pose: Pose): Pose {
    const T = this.curT;
    const ph = 1.7 * (Object.keys(this.cast).indexOf(who) + 1);
    const closed = pose.face === 'laugh' || pose.face === 'sleepy' || pose.face === 'blow';
    return {
      ...pose,
      tilt: (pose.tilt ?? 0) + 0.05 * Math.sin(T * 1.6 + ph) + 0.02 * Math.sin(T * 3.3 + 2 * ph),
      lean: (pose.lean ?? 0) + 0.02 * Math.sin(T * 1.05 + 3 * ph),
      bob: (pose.bob ?? 0) + 2.5 * Math.sin(T * 2.3 + ph),
      blink: pose.blink || (!closed && (T + ph * 0.61) % 3.2 < 0.09),
    };
  }

  private shotsAt(t: number): [Shot, number][] {
    const out: [Shot, number][] = [];
    const S = this.shots;
    for (let i = 0; i < S.length; i++) {
      const s = S[i];
      const inD = s.dissolve ? D / 2 : 0;
      const outD = S[i + 1]?.dissolve ? D / 2 : 0;
      if (t < s.a - inD || t >= s.b + outD) continue;
      let w = 1;
      if (inD > 0 && t < s.a + inD) w = remap(t, s.a - inD, s.a + inD);
      if (outD > 0 && t > s.b - outD) w = Math.min(w, 1 - remap(t, s.b - outD, s.b + outD));
      if (w > 0.001) out.push([s, w]);
    }
    if (!out.length) out.push([S[S.length - 1], 1]);
    return out;
  }

  private setLook(look: Look, cam: Cam) {
    const s = this.scene;
    this.hemi.color.set(look.hemiSky);
    this.hemi.groundColor.set(look.hemiGround);
    this.hemi.intensity = look.hemi;
    s.environment = this.env[look.envKind];
    s.environmentIntensity = look.env;
    this.key.color.set(look.keyColor);
    this.key.intensity = look.key;
    const [cx, cz, half] = look.shadow;
    this.key.target.position.set(cx, 0, cz);
    this.key.position.set(cx, 0, cz).addScaledVector(look.keyDir, 80);
    const sc = this.key.shadow.camera;
    if (sc.right !== half) {
      sc.left = sc.bottom = -half;
      sc.right = sc.top = half;
      sc.updateProjectionMatrix();
    }
    this.fog.color.set(look.fog);
    this.fog.density = look.fogDensity;
    const u = this.sky.mat.uniforms;
    const k = look.sky;
    u.uTop.value.set(k.top);
    u.uHorizon.value.set(k.horizon);
    u.uBottom.value.set(k.bottom);
    u.uCloudCol.value.set(k.cloudCol);
    [u.uClouds.value, u.uStars.value, u.uMoon.value, u.uBands.value, u.uRanges.value] = [k.clouds, k.stars, k.moon, k.bands, 0];
    this.sky.mesh.position.copy(cam.pos);
    // the practicals: the study's lamp, the control room's fluorescents, the capsule's glow
    const w = this.world;
    w.studyLamp.intensity = 6 * look.lamp;
    w.studyLampMat.emissiveIntensity = 2.2 * look.lamp;
    w.controlLight.intensity = 22 * look.lamp;
    w.capLight.intensity = 9 * look.lamp;
    for (const a of Object.values(this.cast)) {
      (a.colorMat.uniforms.uTint.value as THREE.Color).setRGB(...look.tint);
      (a.colorMat.uniforms.uRim.value as THREE.Color).setRGB(0, 0, 0);
    }
  }

  private aim(q: THREE.PerspectiveCamera, c: Cam) {
    q.fov = c.fov ?? 50;
    q.updateProjectionMatrix();
    q.position.copy(c.pos);
    q.up.set(0, 1, 0);
    q.lookAt(c.tgt);
    if (c.roll) q.rotateZ(c.roll);
    q.updateMatrixWorld();
  }

  private shutterPx(shot: Shot, t0: number, t1: number) {
    const { W: w, H } = this.core;
    const [a, b] = this.probeCams;
    for (const [q, tt] of [[a, t0], [b, t1]] as [THREE.PerspectiveCamera, number][]) {
      q.aspect = w / H;
      this.aim(q, handheld(shot.cam(tt), tt, shot.hand ?? 1));
    }
    let px = 0;
    for (const nx of [-0.8, 0, 0.8])
      for (const ny of [-0.8, 0, 0.8])
        for (const d of [2.5, 5, 15]) {
          const v = V(nx, ny, 0.5).unproject(a).sub(a.position).normalize().multiplyScalar(d).add(a.position);
          const p0 = v.clone().project(a);
          const p1 = v.clone().project(b);
          if (Math.abs(p1.z) <= 1) px = Math.max(px, Math.hypot(((p1.x - p0.x) * w) / 2, ((p1.y - p0.y) * H) / 2));
        }
    return px;
  }

  private renderShot(shot: Shot, t: number, weight: number) {
    const tc = (globalThis as { __thumbCam?: { pos: number[]; tgt: number[]; fov: number } | null }).__thumbCam;
    const bl = this.blendAt(shot, t);
    const p: Shot = { ...(shot.part ? shot.part(t) : shot), look: bl.look, aperture: bl.aperture };
    const cam = tc ? { pos: V(tc.pos[0], tc.pos[1], tc.pos[2]), tgt: V(tc.tgt[0], tc.tgt[1], tc.tgt[2]), fov: tc.fov } : handheld(shot.cam(t), t, p.hand ?? 1);
    this.aim(this.core.camera, cam);
    this.placed.clear();
    this.curT = t;
    p.act?.(t, this);
    for (const k of Object.keys(this.cast) as Who[]) if (!this.placed.has(k)) this.cast[k].hide();
    this.sky.mat.uniforms.uTime.value = t;
    this.setLook(p.look, cam);
    this.scene.updateMatrixWorld();
    this.core.view(this.scene, weight, {
      clear: new THREE.Color(p.look.clear),
      ink: p.look.ink,
      inkFar: 60,
      bloom: p.look.bloom,
      bloomThreshold: p.look.bloomThreshold,
      focus: p.focus ? p.focus(t) : cam.pos.distanceTo(cam.tgt),
      aperture: p.aperture ?? 0,
    });
  }

  private blendAt(s0: Shot, t: number): { look: Look; aperture: number } {
    const m = s0.mix ? s0.mix(t) : null;
    if (!m) {
      const x = s0.part ? s0.part(t) : s0;
      return { look: x.look, aperture: x.aperture ?? 0 };
    }
    const a = this.blendAt(m.A, t);
    const b = this.blendAt(m.B, t);
    return { look: blendObj(a.look, b.look, m.k) as Look, aperture: lerp(a.aperture, b.aperture, m.k) };
  }

  frame(t: number, fps: number, quality: number) {
    const shots = this.shotsAt(t);
    const two = shots.length === 2;
    this.core.begin();
    shots.forEach(([shot, w], li) => {
      this.core.setLayer(two ? li : 0);
      let n = quality > 0 ? shot.blur ?? 2 : 1;
      const fast = shot.shutter === undefined && quality > 0 ? smoothstep(25, 70, this.shutterPx(shot, t - 0.5 / fps, t + 0.5 / fps)) : 0;
      const shutter = Math.min(shot.shutterMax ?? 1, shot.shutter ?? lerp(0.15, 0.3, fast)) / fps;
      if (n > 1) n = Math.max(n, Math.min(24, Math.ceil(this.shutterPx(shot, t - shutter / 2, t + shutter / 2) / 5)));
      for (let s = 0; s < n; s++) {
        this.redraw = s === 0;
        this.renderShot(shot, n > 1 ? t + ((s + 0.5) / n - 0.5) * shutter : t, (two ? 1 : w) / n);
      }
    });
    this.core.setLayer(0);
    const gradeOf = (s0: Shot): Grade => {
      const m = s0.mix ? s0.mix(t) : null;
      if (m) return blendObj(gradeOf(m.A), gradeOf(m.B), m.k) as Grade;
      const s = s0.part ? s0.part(t) : s0;
      const g: Grade = { ...DEFAULT_GRADE, ...s.look.grade, ...(s.grade ? s.grade(t) : {}) };
      for (const k of ['exposure', 'gamma', 'lift', 'contrast', 'sat'] as const) g[k] = (g[k] ?? 1) * (this.trim[k] ?? 1);
      return g;
    };
    if (two) {
      const [[s0, w0], [s1, w1]] = shots;
      this.core.finish(gradeOf(s0), gradeOf(s1), w1 / Math.max(1e-6, w0 + w1));
    } else this.core.finish(gradeOf(shots[0][0]));
  }

  dispose() {
    this.core.dispose();
  }
}
