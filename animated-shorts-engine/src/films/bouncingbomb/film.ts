// The bouncing bomb: Barnes Wallis's mine, the ministry that laughed at it, the night it worked.
// Built from the starter's machinery (kept whole: Shot, join, the camera helpers, frame()'s motion blur
// and dissolves, the ink pass, the grade); ours are the W table, the places, the cast and the shots.
// Every time comes from the words (W, at()): a re-take moves the whole film and nothing else changes.
// Look A — Blueprint & Ink (PILES.md): PAPER (day), LAMPROOM (the ministry), INK (the night raid).
import * as THREE from 'three';
import { Core, DEFAULT_GRADE, Grade } from '../../engine/core';
import { Actor, Pose } from '../../engine/cast';
import { Sky } from '../../engine/sky';
import { easeInOutCubic, easeInOutSine, easeOutCubic, lerp, noise1, remap, smoothstep } from '../../engine/util';
import { Word } from '../../types';
import { BEAMPT, buildWorld, FACE, GAP, PLANE_POS, PROJ, RIG, SKETCH, World, WRECK, MOON_SKY } from './world';
import { EnvKind, INK, LAMPROOM, Look, LOOKS, Mode, PAPER, skyLight, TRIM } from './looks';
import words from './words.json';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const D = 9 / 30; // a dissolve's length: 9 frames (the reference's are 5 to 9)
export interface Cam { pos: THREE.Vector3; tgt: THREE.Vector3; fov?: number; roll?: number }

// ---------------------------------------------------------------- shots (the starter's, unchanged)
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
  if (i < 0 || i + 1 >= L.length) throw new Error(`bouncingbomb: no shot "${id}" with a shot after it to join`);
  L.splice(i, 2, join(L[i], L[i + 1], at, blend, lift, turn));
}

// ---------------------------------------------------------------- camera helpers (the starter's)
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

// ---------------------------------------------------------------- the word times (ours)
const WORDS = words as Word[];
function at(w: string, n = 0) {
  const hit = WORDS.filter((x) => x.w === w)[n];
  if (!hit) throw new Error(`bouncingbomb: "${w}" (#${n}) is not in words.json: update W in film.ts`);
  return hit.s;
}
const W = {
  open: 0,
  spun: at('spun'),
  minute: at('minute'),
  dam: at('dam'),
  cut1: at('dam') - 0.25, // round 2: their first cut lands 1.2-3.7 s; ours measured 3.83
  steel: at('steel'), // round 6: the reveal splits here, so its biggest frame change rides a word cut
  break: at('Break'),
  wall1: at('wall', 0),
  ministry: at('ministry', 0),
  plane: at('plane'),
  drop: at('drop'),
  water: at('water', 0),
  base: at('base'),
  disaster: at('disaster'),
  apart: at('apart'),
  shut: at('shut'),
  resign: at('resign'),
  filmW: at('film'),
  chief: at('chief'),
  lancasters: at('Lancasters'),
  may: at('May'),
  midnight: at('midnight'),
  circle: at('circle'),
  short: at('short'),
  bounces: at('bounces'),
  stone: at('skipped'),
  nets: at('nets', 1),
  fires: at('fires'),
  door: at('door'),
  valley: at('valley'),
  end: WORDS[WORDS.length - 1].e + 0.45, // 61.8 s
};
export const DURATION = W.end;

/** A soft flash of the grade at c: the fuse, the short blast, the breach. */
const gauss = (t: number, c: number, w = 0.22) => Math.exp(-((t - c) / w) * (t - c) / w);
// (round 6 superseded the single-shot aim arc: the reveal is now two shots, cut on 'steel')
/** The drum's backspin: 500 rpm = 52 rad/s, but a hair slower on screen so the band reads. */
const SPIN = -34;

// ---------------------------------------------------------------- the shot list (ours)
function shots(_L: Look): Shot[] {
  const S: Shot[] = [
    {
      // the hook: the drum spinning backwards on its rig, Wallis watching it like it already worked
      id: 'hook: the drum spins',
      a: W.open, b: W.cut1, look: PAPER,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.open, W.dam, V(4.4, 2.6, 7.4), V(-0.1, 1.7, 3.0), easeInOutSine), tgt: V(RIG.x, 2.15, RIG.z), fov: 42 }),
      act: (t, f) => {
        const d = f.world.drum;
        d.visible = true;
        d.position.copy(RIG);
        d.rotation.x = t * SPIN;
        f.world.plane.visible = false;
        f.world.beams.visible = false;
        f.put('wallis', V(0.7, 0, 1.9), { face: 'smug', arms: 'cross', turn: -0.3, look: 0.35 });
      },
    },
    {
      // round 6: the reveal is two shots with the cut ON 'steel' — v1 to v5 all measured the aim's
      // crest crossing as a mid-word cut at ~6.37 s; 'steel' starts ~6.2 s, so the change now rides it
      id: 'wide A: the wall from the valley floor',
      a: W.cut1, b: W.steel, look: PAPER,
      hand: 1.0,
      cam: (t) => ({
        pos: move(t, W.cut1, W.steel, V(15, 3.2, -16), V(20, 31, -36), easeInOutSine),
        tgt: move(t, W.cut1, W.steel, V(14.4, 1.45, -14.2), V(0, 30, -95), easeInOutSine),
        fov: 48,
      }),
      act: (_t, f) => {
        f.world.plane.visible = false;
        f.world.beams.visible = false;
        f.put('wallis', V(14.4, 0, -14.2), { face: 'worried', arms: 'hips', turn: 0.2, look: 0.3 });
      },
    },
    {
      id: 'wide B: over the crest, the lake',
      a: W.steel, b: W.break, look: PAPER,
      hand: 1.0,
      cam: (t) => ({
        pos: move(t, W.steel, W.break, V(20, 31, -36), V(26, 54, -55), easeInOutSine),
        tgt: move(t, W.steel, W.break, V(0, 30, -95), V(0, 27, -130), easeInOutSine),
        fov: 48,
      }),
    },
    {
      // round 3: the wall close gets a real flight — down from the hooks on the crest to the waterline
      id: 'the nets on the reservoir face',
      a: W.break, b: W.ministry, look: PAPER,
      hand: 1.1,
      cam: (t) => ({ pos: move(t, W.break, W.ministry, V(-16, 38.5, -104.5), V(10, 32.5, -106), easeInOutSine), tgt: move(t, W.break, W.ministry, V(-4, 35, -100.4), V(4, 29.5, -100.4), easeInOutSine), fov: 44 }),
      act: (_t, f) => {
        f.world.plane.visible = false;
        f.world.beams.visible = false;
      },
    },
    {
      // the ministry: the denial at the long table, Wallis at the far end still holding his pencil
      id: 'ministry: the denial',
      a: W.ministry, b: W.drop, look: LAMPROOM, dissolve: true,
      hand: 1.0, // round 1: their camera wobbles 93-98.5% of the time; v1 measured 55.9%
      cam: (t) => ({ pos: move(t, W.ministry, W.drop, V(44.8, 1.75, -1.0), V(52.6, 2.0, -3.2), easeInOutSine), tgt: move(t, W.ministry, W.drop, V(46.6, 1.45, 1.4), V(49.6, 1.25, 0.4), easeInOutSine), fov: 36 }),
      act: (t, f) => {
        f.world.plane.visible = false;
        f.world.beams.visible = false;
        f.put('official1', V(46.6, 0, 1.4), { face: 'angry', arms: 'point', turn: 0.3 });
        f.put('official2', V(49.4, 0, 1.8), { face: 'smug', arms: 'cross', turn: 0.25 });
        f.put('wallis', V(53.8, 0, 1.5), { face: 'worried', arms: 'raise', armsFrom: 'down', armsK: smoothstep(W.ministry + 0.3, W.ministry + 0.8, t), turn: -0.2 });
      },
    },
    {
      // his answer: back at the board, the section drawing — the charge against the base, under the lake
      id: 'the board: the charge at the base',
      a: W.drop, b: W.disaster, look: LAMPROOM, dissolve: true,
      hand: 1.0, // round 1: their camera wobbles 93-98.5% of the time; v1 measured 55.9%
      cam: (t) => ({ pos: move(t, W.drop, W.disaster, V(2.4, 1.85, -1.5), V(3.1, 2.3, -3.0), easeInOutSine), tgt: SKETCH.clone().add(V(0, 0.1, 0.3)), fov: 34 }),
      act: (t, f) => {
        f.put('wallis', V(2.9, 0, -3.8), { face: 'determined', arms: 'point', turn: 0.55, look: 0.5 });
        f.world.drum.visible = false;
      },
    },
    {
      // the beach: trial nine, split on the shingle, the log board beside the wreck
      id: 'the beach: trial nine',
      a: W.disaster, b: W.shut, look: PAPER, dissolve: true,
      hand: 1.1,
      cam: (t) => ({ pos: move(t, W.disaster, W.shut, V(-61.5, 0.9, 11.5), V(-53.5, 1.1, 7.4), easeInOutSine), tgt: WRECK.clone().setY(1.0), fov: 46 }),
      act: (t, f) => {
        f.world.plane.visible = false;
        f.world.beams.visible = false;
        f.put('wallis', V(-52.4, 0, 6.6), { face: 'worried', arms: 'hips', turn: 0.5 });
        f.put('assistant', V(-57.0, 0, 5.8), { face: 'shock', arms: 'down', turn: 0.7 });
      },
    },
    {
      // the shutdown: the closed memo slides across, Wallis's letter by the wall
      id: 'the shutdown and the letter',
      a: W.shut, b: W.filmW, look: LAMPROOM, dissolve: true,
      hand: 1.0,
      cam: (t) => ({ pos: move(t, W.shut, W.filmW, V(42.2, 1.6, -4.8), V(43.6, 1.7, -4.2), easeInOutSine), tgt: move(t, W.shut, W.filmW, V(48.5, 1.2, 0.2), V(44.5, 1.4, -2.5), easeInOutSine), fov: 40 }),
      act: (t, f) => {
        if (t >= W.shut + 0.25 && f.world.memoMat.map !== f.world.memoClosed) {
          f.world.memoMat.map = f.world.memoClosed;
          f.world.memoMat.needsUpdate = true;
        }
        f.put('official2', V(48.4, 0, 1.9), { face: 'smug', arms: 'down', turn: -0.3 });
        f.put('wallis', V(40.7, 0, -5.6), { face: 'worried', arms: 'down', turn: 0.8 });
      },
    },
    {
      // the reel: the chief watches the drum skip on the ministry wall, and reaches for the phone
      id: 'the reel convinces the chief',
      a: W.filmW, b: W.may, look: LAMPROOM,
      hand: 1.0, // round 1: their camera wobbles 93-98.5% of the time; v1 measured 55.9%
      cam: (t) => ({ pos: move(t, W.filmW, W.may, V(58.4, 2.05, -1.0), V(57.2, 2.1, -1.8), easeInOutSine), tgt: PROJ.clone().add(V(0, 0.1, 0.2)), fov: 36 }),
      act: (t, f) => {
        f.world.projLight.intensity = 14;
        f.world.projMat.emissiveIntensity = 1.6;
        f.put('chief', V(57.5, 0, -2.9), { face: t < W.lancasters ? 'shock' : 'smirk', arms: t < W.lancasters ? 'cross' : 'raise', armsFrom: 'cross', armsK: smoothstep(W.lancasters, W.lancasters + 0.4, t), turn: -0.15 });
        f.put('official1', V(55.6, 0, -4.6), { face: 'neutral', arms: 'cross', turn: -0.2 });
      },
    },
    {
      // the night raid: sixty feet over the black reservoir, two beams making one circle on the water
      id: 'night: sixty feet up',
      a: W.may, b: W.short, look: INK, dissolve: true,
      hand: 1.0,
      cam: (t) => {
        const k = remap(t, W.may, W.short);
        const tgt = PLANE_POS.clone();
        tgt.y = lerp(50, 42, smoothstep(W.circle, W.short, t) * 0.55 + k * 0.2);
        tgt.z = lerp(PLANE_POS.z, BEAMPT.z + 6, smoothstep(W.midnight, W.short, t) * 0.4);
        return { pos: move(t, W.may, W.short, V(-52.5, 50.6, -141.5), V(-27.5, 49.6, -137.5), easeInOutSine), tgt, fov: 46 };
      },
      act: (t, f) => {
        f.world.plane.visible = true;
        f.world.beams.visible = true;
        f.world.drum.visible = false;
      },
    },
    {
      // the runs: the first explodes short; the second bounces clean over the top
      id: 'the two runs',
      a: W.short, b: W.stone, look: INK,
      hand: 1.1,
      // round 1: the one deliberate snap zoom (v1 measured 9 accidental ones; theirs runs 0-2), on the blast
      cam: (t) => ({ pos: move(t, W.short, W.stone, V(12, 41, -120.5), V(3, 39, -116.5), easeInOutSine), tgt: FACE.clone().setY(30), fov: t < W.short ? 47 : lerp(47, 41.5, easeOutCubic(remap(t, W.short, W.short + 0.35))) }),
      grade: (t) => ({ flash: 0.55 * gauss(t, W.short + 0.1, 0.16) }),
      act: (t, f) => {
        const d = f.world.drum;
        f.world.plane.visible = true;
        f.world.beams.visible = true;
        if (t < W.short + 0.1) {
          // run one: two hops toward the wall, and the mine fires early
          const k = remap(t, W.short - 1.35, W.short);
          d.visible = true;
          d.position.set(lerp(-34, -9.5, k), 33.4 + Math.abs(Math.sin(k * Math.PI * 2)) * 1.15, lerp(-112, -103, k));
          d.rotation.x = t * SPIN;
        } else if (t >= W.bounces && t < W.stone - 0.06) {
          // run two: one long arc over the crest, between the towers
          const k = remap(t, W.bounces, W.stone - 0.06);
          d.visible = true;
          d.position.set(lerp(-36, 0, k), 33.6 + Math.sin(k * Math.PI) * 10.3, lerp(-112, -99, k));
          d.rotation.x = t * SPIN;
        } else {
          d.visible = false;
        }
        f.flashLight.position.set(-9.5, 32.7, -101.8);
        f.flashLight.intensity = 60 * gauss(t, W.short + 0.08, 0.14);
      },
    },
    {
      // the explainer: the third drum skips in, hugs the wall, and walks down it to the fuse
      id: 'down the wall to the fuse',
      a: W.stone, b: W.door, look: INK,
      hand: 1.0,
      aperture: 1.6,
      cam: (t) => ({
        pos: drift(V(-9.6, 34.1, -106.8), t, 0.8).lerp(V(-6.2, 33.7, -105.4), easeInOutSine(remap(t, W.stone, W.door))),
        tgt: V(-3.5, 31.2, -100.7),
        fov: 40,
      }),
      grade: (t) => ({ flash: 0.9 * gauss(t, W.fires, 0.2) }),
      act: (t, f) => {
        const d = f.world.drum;
        f.world.plane.visible = false;
        f.world.beams.visible = false;
        if (t < W.nets) {
          const k = remap(t, W.stone + 0.05, W.nets);
          d.visible = true;
          d.position.set(lerp(-30, -3.6, k), lerp(33.6, 32.1, k) + Math.abs(Math.sin(k * Math.PI * 3)) * 0.95, lerp(-110, -100.8, k));
        } else if (t < W.fires) {
          const k = remap(t, W.nets, W.fires);
          d.visible = true;
          d.position.set(-3.6, lerp(31.6, 28.7, k), -100.8); // hugging the face, walking down it
        } else {
          d.visible = false;
        }
        d.rotation.x = t * SPIN;
        f.flashLight.position.set(-3.6, 28.6, -100.4);
        f.flashLight.intensity = 90 * gauss(t, W.fires + 0.05, 0.16);
      },
    },
    {
      // the button: the wall folds open like a door, and the lake walks into the valley
      id: 'the breach: the lake walks',
      a: W.door, b: W.end, look: INK,
      hand: 0.9,
      cam: (t) => ({
        pos: move(t, W.door, W.end + 0.3, V(10, 33, -66), V(34, 62, -13), easeOutCubic),
        tgt: move(t, W.door, W.end + 0.3, V(0, 14, -86), V(2, 2.5, -60), easeOutCubic),
        fov: 48,
      }),
      grade: (t) => ({ flash: 0.7 * gauss(t, W.door + 0.1, 0.25), exposure: 1.08 }), // round 3: the end read too dark to see the flood walk
      act: (t, f) => {
        const w = f.world;
        if (t >= W.door + 0.05) {
          w.wallWhole.visible = false;
          w.wallBroken.visible = true;
          w.pour.visible = true;
          w.flood.visible = true;
          // round 3: the flood waits a beat, then walks — v1's instant sweep read as two fake cuts at
          // 59.7 and 59.97, and the pour's 9 rad/s pulse flickered; both gone
          w.flood.position.z = lerp(-93, -46, easeOutCubic(remap(t, W.door + 0.9, W.end - 0.15)));
          w.spray.obj.visible = true;
          w.spray.update(t - W.door);
        }
        w.plane.visible = false;
        w.beams.visible = false;
        f.flashLight.position.copy(GAP);
        f.flashLight.intensity = 70 * gauss(t, W.door + 0.1, 0.3);
      },
    },
  ];
  // the night flight dives into the runs: one camera move, not a cut (the reference's cuts land on words,
  // but their camera never stops flying between them)
  joinAt(S, 'night', W.short, 1.1, 0, false);
  return S;
}

// ---------------------------------------------------------------- look blending (the starter's)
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
type Who = 'wallis' | 'official1' | 'official2' | 'chief' | 'assistant';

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
    this.flashLight.position.set(-3.5, 30, -101);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(4096, 4096);
    this.key.shadow.bias = -0.0003;
    this.key.shadow.normalBias = 0.025;
    this.key.shadow.camera.near = 1;
    this.key.shadow.camera.far = 200;
    this.sky.mat.uniforms.uMoonDir.value.copy(MOON_SKY);
    this.world = buildWorld(s);
    this.world.plane.visible = false;
    this.world.beams.visible = false;
    // the cast (PILES.md: pen-and-ink, ours): Wallis grey and thin, the brass dark and heavy
    this.cast = {
      wallis: new Actor({ body: '#3a4258', shirt: '#f3efe6', hat: 'none', hatColor: '#1b2a4a', hair: '#cfd2d8', height: 1.62, mustache: true, waistcoat: true, seed: 7 }),
      official1: new Actor({ body: '#232b3e', shirt: '#e8e4da', hat: 'none', hatColor: '#1b2a4a', hair: '#3a3a44', height: 1.58, mustache: true, seed: 11 }),
      official2: new Actor({ body: '#2a3242', shirt: '#e8e4da', hat: 'none', hatColor: '#1b2a4a', hair: '#8a8a92', height: 1.55, belly: 0.25, seed: 12 }),
      chief: new Actor({ body: '#1a2438', shirt: '#e8e4da', hat: 'cap', hatColor: '#1a2438', hair: '#cfcfcf', height: 1.65, mustache: true, seed: 13 }),
      assistant: new Actor({ body: '#5a6272', shirt: '#e8e4da', hat: 'flatcap', hatColor: '#3a4258', hair: '#4a4a52', height: 1.5, seed: 14 }),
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
    // the practicals (ours): the work lamp, the ministry's hanging lamps
    const w = this.world;
    w.workLamp.intensity = 7 * look.lamp;
    w.workShade.emissiveIntensity = 2.2 * look.lamp;
    w.roomLampA.intensity = 5 * look.lamp;
    w.roomLampB.intensity = 5 * look.lamp;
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
