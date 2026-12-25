// "SCE to AUX": Aldous's study (host.ts), Mission Control 1969 with its garbage screens, the storm
// over the pad, the capsule's tiny toggle, the Florida test rack, and the Moon beside Surveyor 3.
// Units are metres, y is up. Every screen shares one material so the payoff swaps them all at once.
import * as THREE from 'three';
import { boxUVs, canvasTexture, paint, planeUVs } from '../../engine/paint';
import { rng } from '../../engine/util';
import { buildStudy, Study } from '../host';

const R = rng(51);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the spots the shots aim at
export const AARON_MARK = V(58, 0, -17);
export const GRIFFIN_MARK = V(70, 0, -12.5);
export const CARR_MARK = V(76, 0, -12.5);
export const BIGSCREEN = V(70, 3.2, -33.6);
export const WATCH = V(84, 0, -30); // Aldous at the back of the room, the timeless witness
export const ROCKET = V(-80, 18, 4); // the Saturn V's mass centre, from the pad
export const BOLT_AT = V(-77.5, 22, 8);
export const TOGGLE = V(-80, 1.62, -58.2); // the pencil-eraser switch, in the capsule
export const BEAN_MARK = V(-82.2, 0, -60.8);
export const GORDON_MARK = V(-78.4, 0, -61.6);
export const RACK = V(60, 1.4, 30); // the Florida test rack's screen
export const LM = V(90, 2.2, -118);
export const SURVEYOR = V(93.6, 0.8, -116);
export const SUN_DIR = V(0.42, 0.75, 0.5).normalize();
export const MOON_DIR = V(0.3, 0.6, -0.74).normalize();
export const MOON_SKY = V(-0.2, 0.45, -0.87).normalize();

function mesh(g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = shadow;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}
function box(w: number, h: number, d: number, m: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  boxUVs(g, w, h, d, R);
  return mesh(g, m, parent, x, y, z);
}

// ---------------------------------------------------------------- the screens: garbage, then clean
/** Garbage telemetry: jagged noise traces where smooth data should be. */
function garbageTex() {
  return canvasTexture(512, 256, (c) => {
    c.fillStyle = '#0c1810';
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#7fe8a0';
    c.lineWidth = 2;
    for (let trace = 0; trace < 5; trace++) {
      c.beginPath();
      c.moveTo(0, 40 + trace * 44);
      let y = 40 + trace * 44;
      for (let x = 0; x <= 512; x += 4) {
        y += (R() - 0.5) * 34;
        y = Math.max(24 + trace * 44, Math.min(56 + trace * 44, y));
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.fillStyle = '#e8ffe0';
    c.font = '20px Inter';
    c.fillText('EECOM ---- ???', 18, 30);
  });
}
/** Clean telemetry: smooth traces and steady numbers, the payoff texture. */
function cleanTex() {
  return canvasTexture(512, 256, (c) => {
    c.fillStyle = '#0c1810';
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#7fe8a0';
    c.lineWidth = 2;
    for (let trace = 0; trace < 5; trace++) {
      c.beginPath();
      for (let x = 0; x <= 512; x += 4) {
        const y = 128 + trace * 18 - 60 + Math.sin(x / 26 + trace) * (10 + trace * 2);
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    c.fillStyle = '#e8ffe0';
    c.font = '20px Inter';
    c.fillText('EECOM  NOMINAL', 18, 30);
  });
}
/** The lightning bolt, drawn once: a jagged ink-white streak on transparent. */
function boltTex() {
  return canvasTexture(128, 512, (c) => {
    c.clearRect(0, 0, 128, 512);
    c.strokeStyle = '#f2f8ff';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(64, 0);
    let x = 64;
    for (let y = 0; y <= 512; y += 42) {
      x = 34 + R() * 60;
      c.lineTo(x, y);
    }
    c.stroke();
  });
}
/** The SCE panel's face: the labels the camera drifts across in the explainer. */
function sceTex() {
  return canvasTexture(384, 256, (c) => {
    c.fillStyle = '#b8b2a4';
    c.fillRect(0, 0, 384, 256);
    c.strokeStyle = '#1b2a4a';
    c.lineWidth = 4;
    c.strokeRect(8, 8, 368, 240);
    c.fillStyle = '#1b2a4a';
    c.font = '26px Inter';
    c.fillText('SIGNAL CONDITIONING', 28, 56);
    c.font = '22px Inter';
    c.fillText('SCE', 40, 190);
    c.fillStyle = '#c0392b';
    c.fillRect(280, 120, 60, 64);
    c.fillStyle = '#f2ede4';
    c.font = '20px Inter';
    c.fillText('AUX', 292, 158);
    c.fillStyle = '#1b2a4a';
    c.font = '18px Inter';
    c.fillText('TOGGLE', 276, 208);
  });
}
/** The ABORT panel on the flight director's console. */
function abortTex() {
  return canvasTexture(256, 128, (c) => {
    c.fillStyle = '#2a241e';
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = '#c0392b';
    c.lineWidth = 8;
    c.strokeRect(6, 6, 244, 116);
    c.fillStyle = '#c0392b';
    c.font = '52px Inter';
    c.textAlign = 'center';
    c.fillText('ABORT', 128, 82);
  });
}

export interface World {
  study: Study;
  garbageMat: THREE.MeshStandardMaterial;
  garbage: THREE.Texture;
  clean: THREE.Texture;
  bigScreenMat: THREE.MeshStandardMaterial;
  bolt: THREE.Mesh;
  toggle: THREE.Mesh;
  /** the study desk's SCE panel model: the button beat walks it to the shelf */
  panelModel: THREE.Group;
  studyLamp: THREE.PointLight;
  studyLampMat: THREE.MeshStandardMaterial;
  controlLight: THREE.PointLight;
  capLight: THREE.PointLight;
}

export function buildWorld(scene: THREE.Scene): World {
  const root = new THREE.Group();
  scene.add(root);
  const plasterA = paint('plaster', { base: '#e2dbc8', seed: 7, grime: 0.22 });
  const iron = new THREE.MeshStandardMaterial({ color: '#2a303c', roughness: 0.5, metalness: 0.45 });

  // ---------------------------------------------------------------- Aldous's study (the host's, from host.ts)
  const study = buildStudy(scene, V(0, 0, 0));
  // the story's object on his desk: the SCE panel with its red AUX toggle
  const panelModel = new THREE.Group();
  panelModel.position.set(study.desk.x + 0.4, study.desk.y + 0.05, study.desk.z + 0.1);
  root.add(panelModel);
  const panelBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.26), new THREE.MeshStandardMaterial({ color: '#b8b2a4', roughness: 0.6 }));
  panelBody.castShadow = true;
  panelModel.add(panelBody);
  const panelFace = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshStandardMaterial({ map: sceTex(), roughness: 0.8 }));
  panelFace.position.set(0, 0.02, 0.135);
  panelModel.add(panelFace);
  const miniToggle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.09), new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.4 }));
  miniToggle.position.set(0.12, 0.2, 0);
  panelModel.add(miniToggle);

  // ---------------------------------------------------------------- Mission Control
  const control = new THREE.Group();
  root.add(control);
  const garbage = garbageTex();
  const clean = cleanTex();
  const garbageMat = new THREE.MeshStandardMaterial({ map: garbage, emissiveMap: garbage, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: 0.35 });
  const roomFloor = new THREE.PlaneGeometry(38, 30);
  planeUVs(roomFloor, 38, 30);
  roomFloor.rotateX(-Math.PI / 2);
  mesh(roomFloor, paint('slabs', { seed: 5, grime: 0.2 }), control, 70, 0.01, -20, false);
  box(38, 5, 0.4, plasterA, control, 70, 2.5, -34.2); // the screen wall
  box(0.4, 5, 30, plasterA, control, 51.2, 2.5, -20);
  box(0.4, 5, 30, plasterA, control, 88.8, 2.5, -20);
  // the big screen: garbage now, clean after the call
  const bigScreenMat = new THREE.MeshStandardMaterial({ map: garbage, emissiveMap: garbage, emissive: '#ffffff', emissiveIntensity: 1.3, roughness: 0.3 });
  mesh(new THREE.PlaneGeometry(15, 6.4), bigScreenMat, control, BIGSCREEN.x, BIGSCREEN.y, BIGSCREEN.z + 0.25, false);
  // four rows of five consoles, all sharing the garbage material (one swap cleans them all)
  const consoleM = paint('wood', { base: '#7a6448', seed: 9, grime: 0.3 });
  for (let row = 0; row < 4; row++) {
    const z = -13.5 - row * 5;
    for (let i = 0; i < 5; i++) {
      const x = 57 + i * 6.5;
      box(5.4, 0.78, 1.8, consoleM, control, x, 0.39, z);
      const s = mesh(new THREE.PlaneGeometry(2.4, 1.26), garbageMat, control, x, 1.06, z + 0.55, false);
      s.rotation.x = -0.5;
      box(0.9, 1.15, 0.12, iron, control, x, 0.57, z - 1.6); // the chair back
      box(0.9, 0.1, 0.6, iron, control, x, 0.55, z - 1.25);
    }
  }
  // the flight director's front console and its ABORT panel
  box(6, 0.82, 2, consoleM, control, GRIFFIN_MARK.x, 0.41, -10.4);
  const abortP = mesh(new THREE.PlaneGeometry(1.3, 0.65), new THREE.MeshStandardMaterial({ map: abortTex(), emissiveMap: abortTex(), emissive: '#ffffff', emissiveIntensity: 0.7, roughness: 0.4 }), control, GRIFFIN_MARK.x + 1.6, 1.06, -9.5, false);
  abortP.rotation.x = -0.5;
  const carrConsole = box(5.4, 0.78, 1.8, consoleM, control, CARR_MARK.x, 0.39, -13.5);
  carrConsole.name = 'capcom console';
  // a ceiling of fluorescent panels (the room's flat institutional light)
  const fluoM = new THREE.MeshStandardMaterial({ color: '#e8f4e0', emissive: '#d8f0d8', emissiveIntensity: 0.8, roughness: 0.5 });
  for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(10, 0.14, 1.2), fluoM, control, 56 + i * 9, 4.6, -14 - (i % 2) * 8, false);
  const controlLight = new THREE.PointLight('#cfe8d0', 0, 0, 2);
  controlLight.position.set(70, 4.2, -20);
  scene.add(controlLight);

  // ---------------------------------------------------------------- the Florida test rack (the flashback)
  const flash = new THREE.Group();
  root.add(flash);
  const flashFloor = new THREE.PlaneGeometry(14, 10);
  planeUVs(flashFloor, 14, 10);
  flashFloor.rotateX(-Math.PI / 2);
  mesh(flashFloor, paint('slabs', { seed: 8, grime: 0.25 }), flash, 60, 0.01, 30, false);
  box(14, 4, 0.4, plasterA, flash, 60, 2, 34.8);
  for (const dx of [-1.6, 1.6]) {
    box(2.2, 2.6, 0.8, iron, flash, 60 + dx, 1.3, 33.8);
    const s = mesh(new THREE.PlaneGeometry(1.8, 1.1), garbageMat, flash, 60 + dx, 1.7, 33.3, false);
    s.name = 'rack screen';
  }
  box(2.6, 0.1, 1.2, paint('wood', { base: '#8a6a44', seed: 12, grime: 0.2 }), flash, 60, 0.95, 31.8);

  // ---------------------------------------------------------------- the pad, the rocket, the storm
  const pad = new THREE.Group();
  root.add(pad);
  const padG = new THREE.PlaneGeometry(60, 60);
  planeUVs(padG, 60, 60);
  padG.rotateX(-Math.PI / 2);
  mesh(padG, paint('slabs', { seed: 10, grime: 0.1 }), pad, -80, 0.01, 8, false);
  const rocket = new THREE.Group();
  rocket.position.set(-80, 0, 4);
  root.add(rocket);
  const whiteM = new THREE.MeshStandardMaterial({ color: '#d8d4c8', roughness: 0.55 });
  const blackM = new THREE.MeshStandardMaterial({ color: '#23262e', roughness: 0.6 });
  mesh(new THREE.CylinderGeometry(2.1, 2.4, 28, 20), whiteM, rocket, 0, 14, 0);
  for (const y of [6, 14, 21]) mesh(new THREE.CylinderGeometry(2.13, 2.13, 1.6, 20), blackM, rocket, 0, y, 0);
  mesh(new THREE.CylinderGeometry(1.4, 1.4, 6, 16), blackM, rocket, 0, 31, 0); // the upper stage
  mesh(new THREE.CylinderGeometry(0.35, 0.35, 10, 8), iron, rocket, 0, 39, 0); // the escape tower
  const towerM = iron;
  for (const dx of [-6.5, -5.3]) {
    mesh(new THREE.CylinderGeometry(0.28, 0.28, 40, 8), towerM, pad, dx, 20, 4);
    for (let y = 2; y < 40; y += 4) box(1.5, 0.16, 0.16, towerM, pad, dx + 0.6, y, 4);
  }
  const steamM = new THREE.MeshStandardMaterial({ color: '#e8e4da', transparent: true, opacity: 0.4, roughness: 1, depthWrite: false });
  for (const [x, z, s] of [[-84, 6, 3], [-76, 8, 2.4], [-80, 11, 3.4]] as number[][]) {
    const puff = mesh(new THREE.SphereGeometry(s, 14, 10), steamM, pad, x, s * 0.5, z, false);
    puff.scale.y = 0.5;
  }
  const bolt = mesh(new THREE.PlaneGeometry(3.2, 22), new THREE.MeshBasicMaterial({ map: boltTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), root, BOLT_AT.x, BOLT_AT.y, BOLT_AT.z, false);
  bolt.rotation.y = 0.5;
  bolt.visible = false;

  // ---------------------------------------------------------------- the capsule
  const capsule = new THREE.Group();
  root.add(capsule);
  const capFloor = new THREE.PlaneGeometry(10, 10);
  planeUVs(capFloor, 10, 10);
  capFloor.rotateX(-Math.PI / 2);
  mesh(capFloor, paint('slabs', { seed: 11, grime: 0.2 }), capsule, -80, 0.01, -60, false);
  const shellG = new THREE.CylinderGeometry(3.4, 3.4, 2.8, 24, 1, true, Math.PI * 0.62, Math.PI * 1.76);
  const shell = mesh(shellG, paint('plaster', { base: '#d8d4c8', seed: 13, grime: 0.3 }), capsule, -80, 1.4, -60);
  shell.rotation.y = Math.PI / 2;
  const panelM2 = new THREE.MeshStandardMaterial({ color: '#b8b2a4', roughness: 0.55 });
  for (const [dx, dz, ry] of [[-2.6, -58.8, 0.4], [-1.2, -58.4, 0.15], [2.2, -58.6, -0.35]] as number[][]) {
    const p = box(2.6, 1.3, 0.16, panelM2, capsule, -80 + dx * 0, 1.5, dz, ) as THREE.Mesh;
    p.position.set(-80 + dx, 1.5, dz);
    p.rotation.y = ry;
  }
  // the SCE panel and its pencil-eraser toggle: the film's tiny hero
  const scePanel = box(0.9, 0.6, 0.14, panelM2, capsule, -80, 1.62, -58.35);
  const sceFace = mesh(new THREE.PlaneGeometry(0.78, 0.5), new THREE.MeshStandardMaterial({ map: sceTex(), roughness: 0.7 }), capsule, -80, 1.62, -58.26, false);
  sceFace.name = 'sce face';
  const toggle = mesh(new THREE.BoxGeometry(0.1, 0.18, 0.1), new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.4 }), capsule, TOGGLE.x, TOGGLE.y, TOGGLE.z + 0.09);
  const capLight = new THREE.PointLight('#e8dcb0', 0, 0, 2);
  capLight.position.set(-80, 2.2, -61);
  scene.add(capLight);

  // ---------------------------------------------------------------- the Moon
  const moon = new THREE.Group();
  root.add(moon);
  const moonG = new THREE.PlaneGeometry(60, 60);
  planeUVs(moonG, 60, 60);
  moonG.rotateX(-Math.PI / 2);
  mesh(moonG, paint('stone', { base: '#c8c2b4', seed: 15, grime: 0 }), moon, 90, 0.005, -120, false);
  mesh(new THREE.CircleGeometry(5, 20), new THREE.MeshStandardMaterial({ color: '#a89e88', roughness: 1 }), moon, 84, 0.02, -114, false).rotation.set(-Math.PI / 2, 0, 0);
  const lmM = new THREE.MeshStandardMaterial({ color: '#c8b070', roughness: 0.55, metalness: 0.3 });
  mesh(new THREE.CylinderGeometry(2.1, 2.9, 2.2, 12), lmM, moon, LM.x, 1.5, LM.z);
  mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), new THREE.MeshStandardMaterial({ color: '#dcd8ce', roughness: 0.6 }), moon, LM.x, 3.4, LM.z);
  for (const [dx, dz] of [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]] as number[][]) {
    const leg = box(0.14, 2.6, 0.14, iron, moon, LM.x + dx, 1.3, LM.z + dz);
    leg.rotation.set(dz * 0.14, 0, -dx * 0.14);
  }
  // Surveyor 3, the robot that landed two years before
  const survM = new THREE.MeshStandardMaterial({ color: '#a8a294', roughness: 0.6, metalness: 0.35 });
  box(1.1, 0.9, 1.1, survM, moon, SURVEYOR.x, 0.75, SURVEYOR.z);
  const dish = mesh(new THREE.ConeGeometry(0.7, 0.4, 14, 1, true), survM, moon, SURVEYOR.x + 0.3, 1.5, SURVEYOR.z + 0.3, false);
  dish.rotation.x = -1.1;
  box(0.08, 0.8, 0.08, iron, moon, SURVEYOR.x - 0.3, 1.4, SURVEYOR.z - 0.2);

  return { study, garbageMat, garbage, clean, bigScreenMat, bolt, toggle, panelModel, studyLamp: study.lampLight, studyLampMat: study.lampMat, controlLight, capLight };
}
