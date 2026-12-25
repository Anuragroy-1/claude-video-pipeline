// The channel's host: Aldous, the Archivist — every film imports this module so his look and his study
// stay identical from story to story. The study holds a shelf of the stories' key objects; film one's
// spinning drum is already on it. A film's world.ts calls buildStudy(scene, origin) and its shots use
// the returned spots; the film's cast adds `new Actor({ ...ALDOUS })`.
import * as THREE from 'three';
import { CastSpec } from '../engine/cast';
import { boxUVs, canvasTexture, paint, planeUVs } from '../engine/paint';
import { rng } from '../engine/util';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Aldous: tall and thin, grey hair, round spectacles, ink-navy waistcoat, the red scarf in Look A's
 *  annotation red — the keeper of the cabinet of stories. */
export const ALDOUS: CastSpec = {
  body: '#1b2a4a',
  shirt: '#f3efe6',
  hat: 'none',
  hatColor: '#1b2a4a',
  hair: '#9a9aa2', // visible grey (the vision pass: '#d8d4cc' vanished against the pale head)
  height: 1.65,
  waistcoat: true,
  scarf: '#c0392b',
  scarfDots: '#f2ede4',
  glasses: true,
  seed: 41,
};

/** The bookshelves' spines, drawn once: cream shelves, ink-navy and red spines in Look A's palette. */
function booksTex() {
  return canvasTexture(512, 384, (c) => {
    c.fillStyle = '#e2dbc8';
    c.fillRect(0, 0, 512, 384);
    const R = rng(43);
    const cols = ['#1b2a4a', '#3a4258', '#c0392b', '#8a5a44', '#5a6a8a', '#2a3242'];
    for (let shelf = 0; shelf < 4; shelf++) {
      const y = 18 + shelf * 92;
      c.fillStyle = '#c8b98a';
      c.fillRect(0, y + 74, 512, 10); // the shelf board
      let x = 8;
      while (x < 500) {
        const w = 10 + Math.floor(R() * 16);
        const h = 52 + Math.floor(R() * 22);
        c.fillStyle = cols[Math.floor(R() * cols.length)];
        c.fillRect(x, y + 74 - h, w, h);
        x += w + 2 + Math.floor(R() * 5);
        if (R() < 0.12) x += 14; // a gap, a book lying flat
      }
    }
  });
}

export interface Study {
  /** where Aldous stands to present the story's object (beside the desk, facing the camera) */
  mark: THREE.Vector3;
  /** his desk's top, where the object waits */
  desk: THREE.Vector3;
  /** the object shelf: films place their story's model here for the button */
  shelf: THREE.Vector3;
  /** the shelf's first resident: film one's spinning drum, a small model on the plank */
  drumModel: THREE.Group;
  lampLight: THREE.PointLight;
  lampMat: THREE.MeshStandardMaterial;
}

/** Aldous's study, built at `o` (a floor corner): a small cream room, two bookshelves, a desk, and
 *  the shelf of story objects with the bouncing-bomb drum already sitting on it. */
export function buildStudy(scene: THREE.Scene, o: THREE.Vector3): Study {
  const root = new THREE.Group();
  root.position.copy(o);
  scene.add(root);
  const R = rng(42);
  const iron = new THREE.MeshStandardMaterial({ color: '#2a303c', roughness: 0.5, metalness: 0.45 });
  const wood = paint('wood', { base: '#a8906c', seed: 45, grime: 0.25 });

  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true) => {
    const ob = new THREE.Mesh(g, m);
    ob.position.set(x, y, z);
    ob.castShadow = shadow;
    ob.receiveShadow = true;
    root.add(ob);
    return ob;
  };
  const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    boxUVs(g, w, h, d, R);
    return mesh(g, m, x, y, z);
  };

  const floorG = new THREE.PlaneGeometry(12, 12);
  planeUVs(floorG, 12, 12);
  floorG.rotateX(-Math.PI / 2);
  mesh(floorG, paint('slabs', { seed: 46, grime: 0.2 }), 6, 0.01, -6, false);
  const plasterA = paint('plaster', { base: '#e2dbc8', seed: 47, grime: 0.22 });
  box(12, 4.4, 0.4, plasterA, 6, 2.2, -11.8); // the back wall
  box(0.4, 4.4, 12, plasterA, 0.2, 2.2, -6); // the left wall
  box(0.4, 4.4, 12, plasterA, 11.8, 2.2, -6); // the right wall

  // two bookshelves on the back wall
  const booksM = new THREE.MeshStandardMaterial({ map: booksTex(), roughness: 0.9 });
  for (const x of [2.6, 8.2]) {
    box(3.4, 3.3, 0.5, wood, x, 1.75, -11.4);
    mesh(new THREE.PlaneGeometry(3.2, 3.1), booksM, x, 1.78, -11.1, false);
  }

  // the desk: the story's object waits on it, Aldous presents from behind it
  const desk = V(7.4, 0.96, -8.6);
  box(2.6, 0.09, 1.3, wood, desk.x, desk.y, desk.z);
  for (const [dx, dz] of [[-1.2, -0.55], [1.2, -0.55], [-1.2, 0.55], [1.2, 0.55]] as number[][]) box(0.1, 0.96, 0.1, iron, desk.x + dx, 0.48, desk.z + dz);

  // the shelf of story objects, on the right wall — film one's drum already sitting on it
  const shelf = V(11.35, 1.9, -6.6);
  box(0.9, 0.09, 3.2, wood, shelf.x, shelf.y, shelf.z);
  const drumModel = new THREE.Group();
  drumModel.position.set(shelf.x - 0.02, shelf.y + 0.09, shelf.z - 0.9);
  root.add(drumModel);
  const steel = new THREE.MeshStandardMaterial({ color: '#343b46', roughness: 0.42, metalness: 0.55 });
  const drumG = new THREE.CylinderGeometry(0.14, 0.14, 0.34, 16);
  drumG.rotateZ(Math.PI / 2);
  const drumMesh = new THREE.Mesh(drumG, steel);
  drumMesh.castShadow = true;
  drumModel.add(drumMesh);
  const bandG = new THREE.CylinderGeometry(0.145, 0.145, 0.06, 16);
  bandG.rotateZ(Math.PI / 2);
  drumModel.add(new THREE.Mesh(bandG, new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.5 })));

  // the lamp over the desk
  const lampMat = new THREE.MeshStandardMaterial({ color: '#3a4258', emissive: '#ffb860', emissiveIntensity: 0, roughness: 0.6 });
  mesh(new THREE.ConeGeometry(0.4, 0.32, 16), lampMat, desk.x, 3.05, desk.z, false);
  box(0.06, 2.2, 0.06, iron, desk.x, 1.9, desk.z);
  const lampLight = new THREE.PointLight('#ffc98a', 0, 0, 2);
  lampLight.position.set(desk.x, 2.85, desk.z);
  scene.add(lampLight);

  return { mark: V(desk.x - 1.5, 0, desk.z + 1.7), desk, shelf, drumModel, lampLight, lampMat };
}
