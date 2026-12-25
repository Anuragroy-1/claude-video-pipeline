// The bouncing bomb's sets (Look A — Blueprint & Ink): a 1940s drafting world in one backlot.
// Zones: the workshop at the origin (the rig, the drawing board), the ministry room at x 50, the test
// beach at x -55, and the Möhne dam across z -95 (the wall from the valley side, nets on the reservoir
// face, the lake behind, the village in the valley for the flood to walk toward).
// Units are metres, y is up. Everything is built once in buildWorld(); the film changes per shot.
import * as THREE from 'three';
import { boxUVs, canvasTexture, paint, planeUVs } from '../../engine/paint';
import { rng } from '../../engine/util';

const R = rng(41);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the spots the shots aim at
export const RIG = V(-1.1, 1.15, 0); // the drum spinning on its test cradle
export const SKETCH = V(3.8, 2.05, -5.3); // the annotated section drawing on the board
export const DESK = V(3.8, 1.0, -3.6); // Wallis's drafting desk
export const TABLE = V(50, 1.1, 0.2); // the ministry's long table
export const MEMO = V(48.5, 1.16, 0.2); // the denied / closed memo on the table
export const MAPW = V(47, 2.9, -7.75); // the Ruhr map on the ministry wall
export const PROJ = V(56, 2.9, -7.75); // the projection of the skipping trials
export const WRECK = V(-55, 0.55, 3); // the drum that came apart, on the shingle
export const LOGS = V(-51.5, 1.7, 7.4); // the trial log board
export const WALLC = V(0, 20, -95); // the wall's centre of mass (from the valley)
export const CREST = V(0, 39.5, -100); // the crest, seen from the reservoir
export const FACE = V(0, 31, -100.5); // a point low on the reservoir face, where the drum lands
export const GAP = V(0, 14, -95); // the breach, once it opens
export const VILLAGE = V(19, 1.5, -49); // the valley village the flood walks toward
export const PLANE_POS = V(-40, 50, -130); // the Lancaster, sixty feet over the reservoir
export const BEAMPT = V(-40, 32.2, -113); // where the two spotlights make one circle

export const SUN_DIR = V(0.42, 0.75, 0.5).normalize(); // a high paper-white key, front right
export const MOON_DIR = V(0.3, 0.6, -0.74).normalize(); // the night key, behind the dam from the valley
export const MOON_SKY = V(-0.2, 0.45, -0.87).normalize(); // the moon's disc, over the valley for the end crane

function mesh(g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], parent: THREE.Object3D, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = shadow;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}
function box(w: number, h: number, d: number, m: THREE.Material | THREE.Material[], parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  boxUVs(g, w, h, d, R);
  return mesh(g, m, parent, x, y, z);
}

// ---------------------------------------------------------------- in-world paper (Look A's annotations)
/** Wallis's section drawing: the drum at the dam's base, annotated like an engineer's print. */
function sketchTex() {
  return canvasTexture(640, 800, (c) => {
    c.fillStyle = '#f4efe2';
    c.fillRect(0, 0, 640, 800);
    c.strokeStyle = '#1b2a4a';
    c.lineWidth = 3;
    c.strokeRect(26, 26, 588, 748);
    c.strokeRect(34, 34, 572, 732);
    c.fillStyle = '#1b2a4a';
    c.font = '44px Inter';
    c.fillText('UPKEEP — 9,000 LB', 60, 110);
    c.font = '26px Inter';
    c.fillText('SECTION AT THE WALL', 60, 148);
    // the dam: a wall with water hatched behind it
    c.fillStyle = '#c8c2b4';
    c.fillRect(140, 300, 360, 340);
    c.strokeRect(140, 300, 360, 340);
    c.strokeStyle = '#5a6a8a';
    c.lineWidth = 2;
    for (let i = 0; i < 9; i) {
      c.beginPath();
      c.moveTo(150 + i * 40, 320);
      c.lineTo(180 + i * 40, 610);
      c.stroke();
      i++;
    }
    // the drum against the base, with the spin arrow
    c.strokeStyle = '#c0392b';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(320, 640, 46, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(320, 560);
    c.quadraticCurveTo(370, 520, 356, 640);
    c.stroke(); // the skip arc into the wall
    c.fillStyle = '#c0392b';
    c.font = '30px Inter';
    c.fillText('CHARGE AT THE BASE', 380, 690);
    c.fillStyle = '#1b2a4a';
    c.font = '30px Inter';
    c.fillText('BACKSPIN — 500 RPM', 60, 760);
  });
}
/** The ministry memo: denied, then (the same plane, re-textured) closed. */
function memoTex(main: string) {
  return canvasTexture(480, 320, (c) => {
    c.fillStyle = '#f4efe2';
    c.fillRect(0, 0, 480, 320);
    c.fillStyle = '#1b2a4a';
    c.font = '34px Inter';
    c.fillText('AIR MINISTRY', 36, 56);
    c.font = '20px Inter';
    for (let i = 0; i < 5; i++) c.fillText('_____________________________', 36, 108 + i * 32);
    c.save();
    c.translate(240, 200);
    c.rotate(-0.18);
    c.strokeStyle = '#c0392b';
    c.lineWidth = 6;
    c.strokeRect(-190, -34, 380, 68);
    c.fillStyle = '#c0392b';
    c.font = '38px Inter';
    c.textAlign = 'center';
    c.fillText(main, 0, 12);
    c.restore();
  });
}
/** The Ruhr map on the ministry wall: the river, the dams, the towns. */
function mapTex() {
  return canvasTexture(768, 512, (c) => {
    c.fillStyle = '#efe8d6';
    c.fillRect(0, 0, 768, 512);
    c.strokeStyle = '#1b2a4a';
    c.lineWidth = 4;
    c.strokeRect(14, 14, 740, 484);
    c.fillStyle = '#1b2a4a';
    c.font = '40px Inter';
    c.fillText('THE RUHR', 40, 78);
    c.strokeStyle = '#4a6a9a';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(70, 380);
    c.bezierCurveTo(250, 330, 480, 420, 700, 300);
    c.stroke();
    c.strokeStyle = '#c0392b';
    c.lineWidth = 6;
    for (const [x, y] of [[210, 352], [430, 400]] as [number, number][]) {
      c.beginPath();
      c.moveTo(x - 16, y - 16);
      c.lineTo(x + 16, y + 16);
      c.moveTo(x + 16, y - 16);
      c.lineTo(x - 16, y + 16);
      c.stroke();
    }
    c.fillStyle = '#1b2a4a';
    c.font = '24px Inter';
    c.fillText('MÖHNE', 232, 344);
    c.fillText('EDER', 452, 392);
    for (const [x, y] of [[300, 200], [420, 250], [540, 160], [600, 380]] as [number, number][]) {
      c.beginPath();
      c.arc(x, y, 7, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** The trials reel, projected on the ministry wall. */
function projTex() {
  return canvasTexture(640, 400, (c) => {
    c.fillStyle = '#241f18';
    c.fillRect(0, 0, 640, 400);
    c.strokeStyle = '#c8b98a';
    c.lineWidth = 4;
    c.strokeRect(10, 10, 620, 380);
    c.strokeStyle = '#e8dcb0';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(60, 330);
    c.quadraticCurveTo(160, 190, 260, 300); // skip, skip
    c.quadraticCurveTo(360, 220, 470, 290); // skip, skip
    c.stroke();
    c.fillStyle = '#e8dcb0';
    c.beginPath();
    c.arc(540, 320, 26, 0, Math.PI * 2);
    c.fill(); // the drum, against the wall
    c.fillStyle = '#c8b98a';
    c.font = '26px Inter';
    c.fillText('REEL 4 — CHESIL', 40, 70);
  });
}
/** The torpedo net: a drawn grid on transparent, hung from the crest. */
function netTex() {
  return canvasTexture(256, 384, (c) => {
    c.clearRect(0, 0, 256, 384);
    c.strokeStyle = '#3a4258';
    c.lineWidth = 5;
    for (let x = 0; x <= 256; x += 32) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 384);
      c.stroke();
    }
    for (let y = 0; y <= 384; y += 32) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(256, y);
      c.stroke();
    }
  });
}
/** The trial log on the shingle. */
function logTex() {
  return canvasTexture(480, 256, (c) => {
    c.fillStyle = '#d4c9ae';
    c.fillRect(0, 0, 480, 256);
    c.strokeStyle = '#8a7a5a';
    c.lineWidth = 3;
    c.strokeRect(6, 6, 468, 244);
    c.fillStyle = '#1b2a4a';
    c.font = '52px Inter';
    c.textAlign = 'center';
    c.fillText('TRIAL 9', 240, 108);
    c.fillStyle = '#c0392b';
    c.font = '64px Inter';
    c.fillText('SPLIT', 240, 190);
  });
}

export interface World {
  workLamp: THREE.PointLight;
  workShade: THREE.MeshStandardMaterial;
  roomLampA: THREE.PointLight;
  roomLampB: THREE.PointLight;
  memoMat: THREE.MeshStandardMaterial;
  memoDenied: THREE.Texture;
  memoClosed: THREE.Texture;
  projLight: THREE.PointLight;
  projMat: THREE.MeshStandardMaterial;
  wallWhole: THREE.Group;
  wallBroken: THREE.Group;
  flood: THREE.Mesh;
  pour: THREE.Mesh;
  drum: THREE.Group;
  plane: THREE.Group;
  beams: THREE.Group;
  /** the breach's water spray: shown and stepped by the breach shot (round 3) */
  spray: { obj: THREE.Points; update: (elapsed: number) => void };
}

export function buildWorld(scene: THREE.Scene): World {
  const root = new THREE.Group();
  scene.add(root);
  const woodPale = paint('wood', { base: '#d4c9ae', seed: 10, grime: 0.15 });
  const plasterA = paint('plaster', { base: '#e2dbc8', seed: 7, grime: 0.25 });
  const stoneA = paint('stone', { base: '#c8c2b4', seed: 11, grime: 0.4 });
  const iron = new THREE.MeshStandardMaterial({ color: '#2a303c', roughness: 0.5, metalness: 0.45 });
  const steel = new THREE.MeshStandardMaterial({ color: '#343b46', roughness: 0.42, metalness: 0.55 });
  const redBand = new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.5, metalness: 0.2 });

  // ---------------------------------------------------------------- the ground under everything
  const baseG = new THREE.PlaneGeometry(600, 500);
  planeUVs(baseG, 600, 500);
  baseG.rotateX(-Math.PI / 2);
  mesh(baseG, paint('grass', { seed: 3, grime: 0, tint: '#ccc4a8' }), root, 0, -0.06, -60, false);
  const hillM = paint('grass', { seed: 21, grime: 0, tint: '#c2bA9c' });
  for (const [x, z, sx, sy] of [[-160, -180, 120, 26], [140, -200, 150, 32], [220, -120, 90, 20], [-230, -60, 90, 16], [-140, 60, 100, 18], [180, 40, 110, 20]] as number[][]) {
    const hill = mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), hillM, root, x, -0.5, z, false);
    hill.scale.set(sx, sy, sx * 0.6);
  }

  // ---------------------------------------------------------------- the workshop (the hook, the board)
  const shop = new THREE.Group();
  root.add(shop);
  const floorG = new THREE.PlaneGeometry(24, 22);
  planeUVs(floorG, 24, 22);
  floorG.rotateX(-Math.PI / 2);
  mesh(floorG, woodPale, shop, 0, 0.01, 2, false);
  box(24, 4.6, 0.4, plasterA, shop, 0, 2.3, -6.2); // the back wall
  // side walls (round 0: the landscape lens caught the backlot's hills and sea leaking past the workshop)
  box(0.4, 4.6, 22, plasterA, shop, -11.8, 2.3, 2);
  box(0.4, 4.6, 22, plasterA, shop, 11.8, 2.3, 2);
  box(24.6, 0.5, 1.2, paint('stone', { base: '#b8b2a4', seed: 13, grime: 0.3 }), shop, 0, 0.25, -6.0); // its plinth
  // the rig: two trestles, two crossbars the drum actually rests on (round 0: the vision pass caught it
  // floating between the trestles — the crossbars kiss the cylinder's underside at y 0.47)
  for (const dx of [-0.72, 0.72]) box(0.38, 0.5, 2.0, iron, shop, RIG.x + dx, 0.25, 0);
  for (const dx of [-0.55, 0.55]) {
    const bar = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 8), iron, shop, RIG.x + dx, 0.52, 0);
    bar.rotation.x = Math.PI / 2;
  }
  const drum = new THREE.Group();
  drum.position.copy(RIG);
  root.add(drum);
  const drumGeo = new THREE.CylinderGeometry(0.68, 0.68, 1.5, 24);
  drumGeo.rotateZ(Math.PI / 2); // the drum's axis lies on x: spinning about x rolls it toward the wall
  mesh(drumGeo, steel, drum, 0, 0, 0);
  const bandGeo = new THREE.CylinderGeometry(0.705, 0.705, 0.22, 24);
  bandGeo.rotateZ(Math.PI / 2);
  mesh(bandGeo, redBand, drum, 0.3, 0, 0);
  const capGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 12);
  capGeo.rotateZ(Math.PI / 2);
  mesh(capGeo, iron, drum, 0.78, 0, 0);
  // the work lamp over the rig
  const workShade = new THREE.MeshStandardMaterial({ color: '#3a4258', emissive: '#ffb860', emissiveIntensity: 0, roughness: 0.6 });
  mesh(new THREE.ConeGeometry(0.42, 0.34, 16), workShade, shop, 1.6, 3.1, 0.6, false);
  box(0.06, 2.6, 0.06, iron, shop, 1.6, 1.75, 0.6);
  const workLamp = new THREE.PointLight('#ffc98a', 0, 0, 2);
  workLamp.position.set(1.6, 2.9, 0.6);
  scene.add(workLamp);
  // the drafting desk against the wall, the sketch on its easel
  box(2.7, 0.09, 1.35, woodPale, shop, DESK.x, 1.02, DESK.z);
  for (const [dx, dz] of [[-1.2, -0.55], [1.2, -0.55], [-1.2, 0.55], [1.2, 0.55]] as number[][]) box(0.1, 1.0, 0.1, iron, shop, DESK.x + dx, 0.5, DESK.z + dz);
  const paperM = new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.85 });
  mesh(new THREE.PlaneGeometry(0.5, 0.36), paperM, shop, DESK.x - 0.5, 1.08, DESK.z + 0.1, false).rotation.set(-Math.PI / 2, 0, 0.2);
  mesh(new THREE.PlaneGeometry(0.5, 0.36), paperM, shop, DESK.x + 0.4, 1.08, DESK.z - 0.15, false).rotation.set(-Math.PI / 2, 0, -0.35);
  box(0.09, 1.9, 0.09, iron, shop, 3.8, 0.95, -5.5);
  box(0.09, 1.9, 0.09, iron, shop, 4.5, 0.95, -5.2);
  const sketchM = new THREE.MeshStandardMaterial({ map: sketchTex(), roughness: 0.9 });
  mesh(new THREE.PlaneGeometry(1.55, 1.95), sketchM, shop, SKETCH.x, SKETCH.y, SKETCH.z + 0.35, false);

  // ---------------------------------------------------------------- the ministry room
  const room = new THREE.Group();
  root.add(room);
  const roomFloor = new THREE.PlaneGeometry(24, 18);
  planeUVs(roomFloor, 24, 18);
  roomFloor.rotateX(-Math.PI / 2);
  mesh(roomFloor, paint('slabs', { seed: 6, grime: 0.2 }), room, 50, 0.01, 0, false);
  box(24, 5, 0.4, plasterA, room, 50, 2.5, -8); // the north wall: map and projection
  box(0.4, 5, 18, plasterA, room, 61.8, 2.5, 0);
  box(0.4, 5, 18, plasterA, room, 38.2, 2.5, 0);
  // the long table and the memo on it
  box(11, 0.14, 2.4, paint('wood', { base: '#8a6a44', seed: 14, grime: 0.25 }), room, TABLE.x, 1.06, TABLE.z);
  for (const [dx, dz] of [[-5.2, -1.0], [5.2, -1.0], [-5.2, 1.0], [5.2, 1.0]] as number[][]) box(0.16, 1.0, 0.16, iron, room, TABLE.x + dx, 0.5, TABLE.z + dz);
  const memoDenied = memoTex('REQUEST DENIED');
  const memoClosed = memoTex('PROJECT CLOSED');
  const memoMat = new THREE.MeshStandardMaterial({ map: memoDenied, roughness: 0.85 });
  mesh(new THREE.PlaneGeometry(1.7, 1.15), memoMat, room, MEMO.x, MEMO.y, MEMO.z, false).rotation.set(-Math.PI / 2, 0, 0.25);
  // the map and the projection, on the north wall
  mesh(new THREE.PlaneGeometry(6.6, 4.4), new THREE.MeshStandardMaterial({ map: mapTex(), roughness: 0.9 }), room, MAPW.x, MAPW.y, MAPW.z + 0.25, false);
  const projMat = new THREE.MeshStandardMaterial({ map: projTex(), emissiveMap: projTex(), emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.9 });
  mesh(new THREE.PlaneGeometry(5.4, 3.4), projMat, room, PROJ.x, PROJ.y, PROJ.z + 0.25, false);
  box(0.7, 0.5, 0.7, iron, room, 59.5, 1.35, -3); // the projector on its stand
  box(0.14, 1.1, 0.14, iron, room, 59.5, 0.55, -3);
  const projLight = new THREE.PointLight('#e8dcb0', 0, 0, 2);
  projLight.position.set(59.3, 1.5, -2.6);
  scene.add(projLight);
  // two hanging lamps
  const shadeM = new THREE.MeshStandardMaterial({ color: '#3a4258', emissive: '#ffb860', emissiveIntensity: 0, roughness: 0.6 });
  for (const [x, z] of [[44, 1], [56, 1]] as number[][]) {
    mesh(new THREE.CylinderGeometry(0.34, 0.5, 0.34, 12), shadeM, room, x, 3.9, z, false);
    box(0.05, 1.2, 0.05, iron, room, x, 4.6, z);
  }
  const roomLampA = new THREE.PointLight('#ffb366', 0, 0, 2);
  roomLampA.position.set(44, 3.7, 1);
  const roomLampB = new THREE.PointLight('#ffb366', 0, 0, 2);
  roomLampB.position.set(56, 3.7, 1);
  scene.add(roomLampA, roomLampB);

  // ---------------------------------------------------------------- the test beach
  const beach = new THREE.Group();
  root.add(beach);
  const shingleG = new THREE.PlaneGeometry(36, 28);
  planeUVs(shingleG, 36, 28);
  shingleG.rotateX(-Math.PI / 2);
  mesh(shingleG, paint('stone', { base: '#c1ba a8'.replace(' ', ''), seed: 17, grime: 0.1 }), beach, -55, 0.015, 8, false);
  const seaG = new THREE.PlaneGeometry(90, 50);
  planeUVs(seaG, 90, 50);
  seaG.rotateX(-Math.PI / 2);
  mesh(seaG, new THREE.MeshStandardMaterial({ color: '#8a94a0', roughness: 0.25, metalness: 0.05 }), beach, -55, 0.06, -30, false);
  // the wrecked drum, half-buried and tilted
  const wreckGeo = new THREE.CylinderGeometry(0.68, 0.68, 1.5, 24);
  wreckGeo.rotateZ(Math.PI / 2);
  const wreck = mesh(wreckGeo, steel, beach, WRECK.x, WRECK.y, WRECK.z);
  wreck.rotation.set(1.15, 0.4, 0.25);
  mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.22, 24).rotateZ(Math.PI / 2) as THREE.BufferGeometry, redBand, beach, WRECK.x + 0.42, WRECK.y - 0.1, WRECK.z - 0.3);
  // the scrape and the trial log
  mesh(new THREE.CircleGeometry(2.4, 20), new THREE.MeshStandardMaterial({ color: '#a89e88', roughness: 1 }), beach, -55, 0.03, 2.4, false).rotation.set(-Math.PI / 2, 0, 0.5);
  box(0.12, 1.5, 0.12, iron, beach, LOGS.x - 0.7, 0.75, LOGS.z);
  box(0.12, 1.5, 0.12, iron, beach, LOGS.x + 0.7, 0.75, LOGS.z);
  mesh(new THREE.PlaneGeometry(2.0, 1.1), new THREE.MeshStandardMaterial({ map: logTex(), roughness: 0.9 }), beach, LOGS.x, LOGS.y, LOGS.z, false);

  // ---------------------------------------------------------------- the dam, its lake and its nets
  const dam = new THREE.Group();
  root.add(dam);
  const wallWhole = new THREE.Group();
  dam.add(wallWhole);
  box(70, 38, 10, stoneA, wallWhole, 0, 19, -95);
  box(70.8, 1.6, 10.8, paint('stone', { base: '#b4ae9e', seed: 19, grime: 0.3 }), wallWhole, 0, 38.4, -95); // the crest cap
  for (const sx of [-14, 14]) box(5.4, 7.5, 6.4, stoneA, wallWhole, sx, 42.4, -95); // the two towers
  for (const sx of [-14, 14]) box(5.8, 0.5, 6.8, paint('stone', { base: '#a8a294', seed: 23, grime: 0.3 }), wallWhole, sx, 46.4, -95);
  // the nets, hung on hooks on the reservoir face
  const netM = new THREE.MeshStandardMaterial({ map: netTex(), transparent: true, alphaTest: 0.3, roughness: 0.8, color: '#8890a8' });
  for (let i = -2; i <= 2; i++) {
    mesh(new THREE.PlaneGeometry(11.5, 14), netM, dam, i * 12.6, 31.5, -100.4, false).rotation.y = Math.PI;
    box(0.5, 0.7, 0.5, iron, dam, i * 12.6, 39.1, -100.1); // the hook it hangs from
  }
  // the scar high on the face: what the sky has done and the wall has shrugged off
  mesh(new THREE.CircleGeometry(3.4, 22), new THREE.MeshStandardMaterial({ color: '#7a7466', roughness: 1 }), dam, 8, 34.5, -100.36, false).rotation.y = Math.PI;
  // the reservoir behind the wall
  const lakeG = new THREE.PlaneGeometry(200, 150);
  planeUVs(lakeG, 200, 150);
  lakeG.rotateX(-Math.PI / 2);
  mesh(lakeG, new THREE.MeshStandardMaterial({ color: '#39536e', roughness: 0.2, metalness: 0.08, transparent: true, opacity: 0.6 }), dam, 0, 32, -175, false); // translucent: the explainer shot watches the drum walk down the wall through it
  // the village in the valley (what the flood walks toward)
  const houseM = paint('plaster', { base: '#d8cfb8', seed: 31, grime: 0.2 });
  const roofM = new THREE.MeshStandardMaterial({ color: '#8a5a44', roughness: 0.7 });
  for (const [x, z, ry] of [[14, -46, 0.3], [20, -42, -0.2], [26, -50, 0.5], [18, -54, 0.1]] as number[][]) {
    box(2.6, 2.3, 3.2, houseM, dam, x, 1.15, z);
    const roof = mesh(new THREE.ConeGeometry(2.4, 1.6, 4), roofM, dam, x, 3.1, z);
    roof.rotation.y = Math.PI / 4 + ry;
  }
  // the breach, hidden until the button
  const wallBroken = new THREE.Group();
  wallBroken.visible = false;
  dam.add(wallBroken);
  for (const sx of [-22.5, 22.5]) {
    box(25, 38, 10, stoneA, wallBroken, sx, 19, -95);
    box(1.6, 12, 10.6, stoneA, wallBroken, sx > 0 ? 10.8 : -10.8, 32, -95); // the jagged edge of the gap
    box(1.2, 7, 10.4, stoneA, wallBroken, sx > 0 ? 11.4 : -11.4, 25, -95);
  }
  for (const [x, y, z, ry] of [[-6, 2, -91, 0.4], [5, 3.5, -90, -0.3], [-2, 5, -99, 0.9], [8, 1.5, -98, 0.2]] as number[][]) {
    const rub = box(4.5, 3.5, 4, stoneA, wallBroken, x, y, z);
    rub.rotation.y = ry;
  }
  // the pour and the flood, hidden until the button
  const pour = mesh(new THREE.BoxGeometry(9, 27, 5), new THREE.MeshStandardMaterial({ color: '#cfe0ea', transparent: true, opacity: 0.55, roughness: 0.3 }), dam, 0, 13, -95, false);
  pour.visible = false;
  const flood = mesh(new THREE.BoxGeometry(46, 1.6, 70), new THREE.MeshStandardMaterial({ color: '#4a6480', roughness: 0.3, metalness: 0.05 }), dam, 0, 0.9, -65, false);
  flood.visible = false;
  wallWhole.visible = true;
  // round 3: the spray at the gap — a deterministic particle stream falling from the breach (no state:
  // every point's place is a pure function of elapsed time, so every render worker agrees)
  const SPRAY_N = 220;
  const sprayPos = new Float32Array(SPRAY_N * 3);
  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const seeds: { off: number; vx: number; vy: number; vz: number }[] = [];
  for (let i = 0; i < SPRAY_N; i++) seeds.push({ off: (i * 0.61803) % 1, vx: (R() - 0.5) * 3.5, vy: 5.5 + R() * 7, vz: 3.5 + R() * 7 });
  const sprayObj = new THREE.Points(sprayGeo, new THREE.PointsMaterial({ color: '#dfe9ef', size: 0.55, transparent: true, opacity: 0.75, sizeAttenuation: true, depthWrite: false }));
  sprayObj.visible = false;
  dam.add(sprayObj);
  const sprayUpdate = (e: number) => {
    const a = sprayGeo.getAttribute('position') as THREE.BufferAttribute;
    // round 5: the cycle is 40 m, longer than the breach shot — no point ever wraps (teleports) inside
    // it, so the spray never pops (v4's 16 m cycle read as three fake cuts at 59.7, 59.97 and 60.13)
    for (let i = 0; i < SPRAY_N; i++) {
      const s = seeds[i];
      const fall = ((e * s.vy + s.off * 40) % 40) - 1.5;
      const run = ((e * s.vz + s.off * 30) % 30) * (fall < 0 ? 1 : 0.55);
      a.setXYZ(i, s.vx * (1 - Math.min(1, fall / 40)) * 4 + (i % 7) - 3, GAP.y + 4 - Math.max(0, fall), GAP.z + 5 + run);
    }
    a.needsUpdate = true;
  };

  // ---------------------------------------------------------------- the Lancaster and its beams
  const plane = new THREE.Group();
  plane.position.copy(PLANE_POS);
  root.add(plane);
  const navy = new THREE.MeshStandardMaterial({ color: '#20293c', roughness: 0.6, metalness: 0.2 });
  const fus = mesh(new THREE.CylinderGeometry(0.9, 0.9, 9.5, 12), navy, plane, 0, 0, 0);
  fus.rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(0.9, 12, 10), navy, plane, 0, 0, -4.6);
  box(17, 0.28, 3.2, navy, plane, 0, 0.4, 0.4);
  const fin = box(0.24, 2.6, 1.6, navy, plane, 0, 1.6, 4.2);
  fin.rotation.x = 0.18;
  box(5.6, 0.22, 1.4, navy, plane, 0, 0.7, 4.4);
  for (const dx of [-5.8, -3.4, 3.4, 5.8]) {
    const eng = mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.7, 10), navy, plane, dx, -0.28, 0.4);
    eng.rotation.x = Math.PI / 2;
  }
  // the two beams, converging on one circle of water
  const beams = new THREE.Group();
  root.add(beams);
  const beamM = new THREE.MeshBasicMaterial({ color: '#e8dcb0', transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const bx of [-0.9, 0.9]) {
    const b = mesh(new THREE.BoxGeometry(0.5, 0.5, 24.5), beamM, beams, PLANE_POS.x + bx * 0.4, PLANE_POS.y - 8.7, PLANE_POS.z + 8.5, false);
    b.rotation.x = -0.8;
  }

  // ---------------------------------------------------------------- round 5: the world tells the story
  // The valley's steel country (the script names it; the crane rise needs it in frame)
  const factoryM = new THREE.MeshStandardMaterial({ color: '#3f4450', roughness: 0.8 });
  const smokeM = new THREE.MeshStandardMaterial({ color: '#8a94a8', transparent: true, opacity: 0.16, roughness: 1, depthWrite: false });
  for (const [x, z, ry] of [[-38, -72, 0.25], [-22, -66, -0.4], [36, -78, 0.1]] as number[][]) {
    box(10, 4.5, 6, factoryM, root, x, 2.25, z).rotation.y = ry;
    mesh(new THREE.CylinderGeometry(0.7, 0.9, 9, 10), factoryM, root, x + 3, 6.5, z + 1);
    mesh(new THREE.CylinderGeometry(1.1, 1.4, 13, 10), smokeM, root, x + 3, 16.5, z + 1, false);
  }
  // the church: the flood's yardstick (the real raid left "the tops of church steeples above the water")
  const churchM = paint('plaster', { base: '#d4cbb6', seed: 33, grime: 0.15 });
  box(3.2, 3.4, 5.4, churchM, dam, 21, 1.7, -48);
  box(2.2, 6.2, 2.2, churchM, dam, 21, 3.1, -49.6);
  const spire = mesh(new THREE.ConeGeometry(1.5, 2.6, 4), roofM, dam, 21, 7.5, -49.6);
  spire.rotation.y = Math.PI / 4;
  // two warm windows on the village houses (they read as lamps at night, as paint by day)
  const glowM = new THREE.MeshStandardMaterial({ color: '#f2e6cc', emissive: '#ffb366', emissiveIntensity: 0.5, roughness: 0.4 });
  mesh(new THREE.PlaneGeometry(0.34, 0.3), glowM, dam, 14.9, 1.5, -44.35, false);
  mesh(new THREE.PlaneGeometry(0.34, 0.3), glowM, dam, 18.7, 1.5, -52.35, false);
  // the workshop's chalkboard: the hook's numbers, in the world's own hand
  const chalk = canvasTexture(512, 384, (c) => {
    c.fillStyle = '#2a3038';
    c.fillRect(0, 0, 512, 384);
    c.strokeStyle = '#5a6474';
    c.lineWidth = 6;
    c.strokeRect(8, 8, 496, 368);
    c.fillStyle = '#e8e4da';
    c.font = '58px Inter';
    c.fillText('500 RPM', 52, 96);
    c.font = '30px Inter';
    c.fillText('TRIAL SPIN', 52, 138);
    c.strokeStyle = '#e8e4da';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(60, 300);
    c.quadraticCurveTo(180, 180, 300, 260);
    c.quadraticCurveTo(390, 210, 450, 250);
    c.stroke(); // the skip
    c.fillStyle = '#c0392b';
    c.beginPath();
    c.arc(452, 258, 14, 0, Math.PI * 2);
    c.fill(); // the drum, against the wall
  });
  mesh(new THREE.PlaneGeometry(1.9, 1.42), new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.9 }), shop, -2.2, 2.35, -5.92, false);
  // pinned blueprints and a mug on the desk: the board is lived on
  mesh(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshStandardMaterial({ map: sketchTex(), roughness: 0.9 }), shop, 1.6, 2.9, -5.95, false);
  mesh(new THREE.PlaneGeometry(0.5, 0.66), paperM, shop, 5.6, 2.7, -5.95, false).rotation.z = 0.08;
  mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10), new THREE.MeshStandardMaterial({ color: '#c8c2b4', roughness: 0.5 }), shop, DESK.x + 0.7, 1.14, DESK.z, false);
  box(0.85, 0.85, 0.85, paint('wood', { base: '#a8906c', seed: 15, grime: 0.3 }), shop, -3.4, 0.43, 2.8);
  // the ministry: the chief's telephone, the scattered papers, the portrait on the wall
  const darkwood = paint('wood', { base: '#5a4430', seed: 16, grime: 0.2 });
  mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12), darkwood, room, 59.4, 0.95, -4.4);
  mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.92, 10), darkwood, room, 59.4, 0.46, -4.4);
  const bakelite = new THREE.MeshStandardMaterial({ color: '#14161c', roughness: 0.35 });
  box(0.3, 0.13, 0.22, bakelite, room, 59.4, 1.04, -4.4);
  box(0.26, 0.06, 0.08, bakelite, room, 59.4, 1.14, -4.42);
  mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshStandardMaterial({ color: '#c8c2b4', roughness: 0.6 }), room, 59.4, 1.05, -4.28, false).rotation.x = -Math.PI / 2.4;
  for (const [dx, dz, rz] of [[51.5, 1.0, 0.3], [46.2, 0.8, -0.2], [54.0, 0.6, 0.5]] as number[][]) {
    const p = mesh(new THREE.PlaneGeometry(0.5, 0.36), paperM, room, dx, 1.13, dz, false);
    p.rotation.set(-Math.PI / 2, 0, rz);
  }
  const portrait = canvasTexture(256, 320, (c) => {
    c.fillStyle = '#e8e0cc';
    c.fillRect(0, 0, 256, 320);
    c.strokeStyle = '#3a3020';
    c.lineWidth = 10;
    c.strokeRect(5, 5, 246, 310);
    c.fillStyle = '#1b2a4a';
    c.beginPath();
    c.ellipse(128, 120, 42, 52, 0, 0, Math.PI * 2);
    c.fill(); // the head
    c.fillRect(58, 180, 140, 130); // the shoulders
    c.fillStyle = '#e8e0cc';
    c.fillRect(0, 0, 256, 30); // hmm: keep it simple, ink on cream
    c.fillStyle = '#c0392b';
    c.font = '22px Inter';
    c.fillText('THE AIR STAFF', 44, 300);
  });
  mesh(new THREE.PlaneGeometry(1.1, 1.38), new THREE.MeshStandardMaterial({ map: portrait, roughness: 0.9 }), room, 41.4, 3.1, -7.75, false);
  // the beach: the trials were a camp — a windbreak, a crate, a split drum half in the shingle
  for (const dx of [-1.1, 1.1]) box(0.07, 1.5, 0.07, iron, beach, -61.5 + dx, 0.75, -1.5);
  mesh(new THREE.PlaneGeometry(2.3, 1.15), new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: 0.9, side: THREE.DoubleSide }), beach, -61.5, 0.85, -1.5, false);
  box(0.8, 0.8, 0.8, paint('wood', { base: '#a8906c', seed: 18, grime: 0.35 }), beach, -53.2, 0.4, 5.9).rotation.y = 0.35;
  const halfGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.7, 24);
  halfGeo.rotateZ(Math.PI / 2);
  const half = mesh(halfGeo, steel, beach, -57.6, 0.18, 4.6);
  half.rotation.set(1.35, 0.8, 0.4);
  // the formation's far wingman: a simplified silhouette riding with the plane, night-only
  const farM = new THREE.MeshStandardMaterial({ color: '#1a2233', roughness: 0.7 });
  const far = new THREE.Group();
  far.position.set(-38, 4.5, -26);
  plane.add(far);
  const farFus = mesh(new THREE.CylinderGeometry(0.7, 0.7, 7, 8), farM, far, 0, 0, 0);
  farFus.rotation.x = Math.PI / 2;
  box(11, 0.2, 2.2, farM, far, 0, 0.35, 0.3);
  box(0.15, 1.6, 1.0, farM, far, 0, 1.1, 3.2);

  return { workLamp, workShade, roomLampA, roomLampB, memoMat, memoDenied, memoClosed, projLight, projMat, wallWhole, wallBroken, flood, pour, drum, plane, beams, spray: { obj: sprayObj, update: sprayUpdate } };
}
