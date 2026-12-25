// Look A — Blueprint & Ink (the user's pick, PILES.md). A 1940s drafting-desk world: cream paper light,
// ink-navy shadows, annotation red as the only warm accent, the whole film graded to a print.
// Three places: PAPER (the day — the workshop, the dam, the beach), LAMPROOM (the ministry's lamps),
// INK (the night raid — the moonlit reservoir, the wall, the breach). The mode kept from the starter's
// machinery: 'day' is the film's base (its TRIM), the shots name their own Look directly.
import * as THREE from 'three';
import { Grade } from '../../engine/core';
import { MOON_DIR, SUN_DIR } from './world';

export type Mode = 'day' | 'night';
export type EnvKind = Mode | 'warm';

export interface SkyLook { top: string; horizon: string; bottom: string; clouds: number; cloudCol: string; stars: number; moon: number; bands: number }
export interface Look {
  hemiSky: string; hemiGround: string; hemi: number;
  envKind: EnvKind; env: number;
  key: number; keyColor: string; keyDir: THREE.Vector3;
  fog: string; fogDensity: number; clear: string;
  tint: [number, number, number];
  ink: number; bloom: number; bloomThreshold: number;
  grade: Partial<Grade>;
  shadow: [number, number, number];
  sky: SkyLook;
  lamp: number;
}

/** The day: a high paper-white sun on cream, ink lines strong but not night-heavy, everything desaturated
 *  to a print (their measured saturation runs 0.4-0.6 on video; ours comes from the grade). */
export const PAPER: Look = {
  hemiSky: '#f2ede4', hemiGround: '#b0a894', hemi: 1.05, envKind: 'day', env: 0.85,
  key: 2.3, keyColor: '#fff6e6', keyDir: SUN_DIR,
  fog: '#e6ddc6', fogDensity: 0.005, clear: '#e6ddc6', tint: [1, 1, 1],
  ink: 0.7, bloom: 0.12, bloomThreshold: 1.15,
  grade: { exposure: 1.0, lift: 0.06, gain: 0.98, sat: 0.62, warm: 0.05, contrast: 1.02 },
  shadow: [0, 2, 14],
  sky: { top: '#f4efe2', horizon: '#ece2cc', bottom: '#e6ddc6', clouds: 0.18, cloudCol: '#fbf7ec', stars: 0, moon: 0, bands: 0 },
  lamp: 1, // the work lamp and the desk: warm pools in the workshop's corners
};

/** The ministry: two hanging lamps pooling on a long table, the rest of the room in ink-navy shade. */
export const LAMPROOM: Look = {
  hemiSky: '#5c4c38', hemiGround: '#1c1820', hemi: 0.32, envKind: 'warm', env: 0.4,
  key: 0.9, keyColor: '#a9b8ff', keyDir: MOON_DIR,
  fog: '#2a241e', fogDensity: 0.014, clear: '#2a241e', tint: [1.02, 0.97, 0.9],
  ink: 0.92, bloom: 0.3, bloomThreshold: 1.05,
  grade: { exposure: 0.95, lift: 0.11, gain: 0.9, sat: 0.6, contrast: 0.98, liftTint: [1.0, 0.94, 0.86] },
  shadow: [50, 0, 10],
  sky: PAPER.sky,
  lamp: 1,
};

/** The night raid: ink navy, a high moon behind the dam, the water carrying what light is left. The
 *  blueprint stays a blueprint at night: desaturated, blacks lifted toward ink not brown. */
export const INK: Look = {
  hemiSky: '#2a3550', hemiGround: '#101624', hemi: 0.75, envKind: 'night', env: 0.9,
  key: 1.5, keyColor: '#c9d6f6', keyDir: MOON_DIR,
  fog: '#18213a', fogDensity: 0.008, clear: '#18213a', tint: [0.8, 0.85, 1.05],
  ink: 0.95, bloom: 0.38, bloomThreshold: 0.95,
  grade: { exposure: 1.0, lift: 0.1, gain: 0.92, sat: 0.55, contrast: 1.03, liftTint: [0.82, 0.86, 1.18] },
  shadow: [0, -90, 30],
  sky: { top: '#0d1526', horizon: '#1e2c4a', bottom: '#18213a', clouds: 0.22, cloudCol: '#26345a', stars: 1, moon: 1, bands: 0.3 },
  lamp: 1,
};
export const LOOKS: Record<Mode, Look> = { day: PAPER, night: INK };

/** The film-wide trim, matched on full-size renders (STYLE.md: brightness ~0.40, their darks plum-navy
 *  not black). Round 1 starts the levers in the middle; the loop moves them on measured numbers. */
export const TRIM: Record<Mode, Partial<Grade>> = {
  day: { exposure: 1.0, gamma: 0.96, lift: 1.0, contrast: 1.0, sat: 1.0 },
  night: { exposure: 1.0, gamma: 0.96, lift: 1.0, contrast: 1.0, sat: 1.0 },
};

/** The image-based light, one per kind: cream paper daylight, ink-navy night, warm lamp glow. */
export function skyLight(renderer: THREE.WebGLRenderer) {
  const env = (top: string, horizon: string, ground: string, glows: [THREE.Vector3, string, number, number][]) => {
    const s = new THREE.Scene();
    const dome = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTop: { value: new THREE.Color(top) }, uHor: { value: new THREE.Color(horizon) }, uGround: { value: new THREE.Color(ground) } },
      vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `uniform vec3 uTop, uHor, uGround; varying vec3 vDir;
        void main(){ float y = normalize(vDir).y;
          vec3 c = y > 0.0 ? mix(uHor, uTop, pow(y, 0.55)) : mix(uHor, uGround, smoothstep(0.0, 0.12, -y));
          gl_FragColor = vec4(c, 1.0); }`,
    });
    s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), dome));
    for (const [dir, color, size, i] of glows) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i) }));
      m.position.copy(dir).setLength(40);
      s.add(m);
    }
    const pm = new THREE.PMREMGenerator(renderer);
    const tex = pm.fromScene(s, 0.02).texture;
    pm.dispose();
    return tex;
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  return {
    day: env('#c9c2ae', '#efe8d4', '#8a8270', [[SUN_DIR, '#fff3dc', 4, 2.6]]),
    night: env('#0d1526', '#223052', '#0e1424', [[MOON_DIR, '#dfe8ff', 2.5, 3.0]]),
    warm: env('#3a2c1c', '#6a4a2c', '#1a140e', [[V(0, 0.6, 0), '#ffb066', 6, 3.0], [V(1, 0.3, 0.3), '#ffc27a', 4, 2.0], [V(-1, 0.3, -0.4), '#ffb066', 4, 2.0]]),
  };
}
