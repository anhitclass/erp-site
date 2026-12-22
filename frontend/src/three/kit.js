// Shared 3D building blocks. The hero scene and the rendered section artwork both use these,
// so every object on the site has the same materials, proportions and light.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const C = {
  white: '#fbfbfd',
  cloud: '#dfe4f3',
  sky: '#a9b8e6',
  blue: '#5b74dc',
  cobalt: '#2c47b4',
  deep: '#24347e',
  navy: '#101a4a',
  gold: '#e6b04e',
  amber: '#cf8f2e',
  coral: '#e0705a',
  mint: '#49b795',
  kraft: '#dcb98a',
  slab: '#4b5ca6',
  lane: '#6475bd',
  leaf: '#4f9f7f',
  skin: '#e9bd98',
};

const materials = new Map();
export function mat(color, options = {}) {
  const key = color + JSON.stringify(options);
  if (!materials.has(key)) {
    materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...options }));
    materials.get(key).userData.bake = true;
  }
  return materials.get(key);
}

const boxes = new Map();
export function boxGeometry(w, h, d, r = 0.08) {
  const key = [w, h, d, r].join();
  if (!boxes.has(key)) boxes.set(key, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
  return boxes.get(key);
}

function place(mesh, x, y, z) {
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Rounded box standing on y. */
export function box(parent, w, h, d, color, x = 0, y = 0, z = 0, r = 0.08) {
  const mesh = place(new THREE.Mesh(boxGeometry(w, h, d, r), typeof color === 'string' ? mat(color) : color), x, y + h / 2, z);
  parent.add(mesh);
  return mesh;
}

/** Cylinder standing on y (axis: 'y'), or lying along 'x' or 'z' and centred on y. */
export function cyl(parent, r, h, color, x = 0, y = 0, z = 0, axis = 'y', r2 = r) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 28), typeof color === 'string' ? mat(color) : color);
  place(mesh, x, axis === 'y' ? y + h / 2 : y, z);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  parent.add(mesh);
  return mesh;
}

export function ball(parent, r, color, x = 0, y = 0, z = 0) {
  const mesh = place(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), typeof color === 'string' ? mat(color) : color), x, y, z);
  parent.add(mesh);
  return mesh;
}

export function tube(parent, points, radius, color, segments = 48) {
  const curve = points instanceof THREE.Curve ? points : new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const mesh = place(new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 7), typeof color === 'string' ? mat(color) : color), 0, 0, 0);
  parent.add(mesh);
  return mesh;
}

export function extrude(parent, shape, depth, color, bevel = 0.06) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24,
  });
  geometry.translate(0, 0, -depth / 2);
  const mesh = place(new THREE.Mesh(geometry, mat(color)), 0, 0, 0);
  parent.add(mesh);
  return mesh;
}

/** A small peg-doll person. `hat` is a colour, or null for hair only. */
export function person(parent, x, z, shirt = C.cobalt, { hat = C.gold, scale = 1.18, y = 0 } = {}) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 14), mat(shirt));
  place(body, 0, 0.42, 0);
  group.add(body);
  ball(group, 0.17, C.skin, 0, 0.98, 0);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(hat || C.navy));
  place(cap, 0, 1.0, 0);
  group.add(cap);
  group.scale.setScalar(scale);
  parent.add(group);
  return bake(group);
}

export const worker = (parent, x, z, vest = C.cobalt) => person(parent, x, z, vest, { hat: vest === C.gold ? C.white : C.gold });

const bakedMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });

/**
 * Joins every plain part under `root` into one mesh, with colours stored per vertex. This is what keeps the
 * animation light: a scene of several hundred parts is drawn in a few dozen calls.
 * Children marked with live() keep moving on their own.
 */
export function bake(root) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const sets = { true: [], false: [] };
  const used = [];
  const visit = (node) => {
    if (node !== root && node.userData.live) return;
    if (node.isMesh && !node.isInstancedMesh && node.material.userData.bake) {
      const source = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', source.attributes.position);
      geometry.setAttribute('normal', source.attributes.normal);
      geometry.applyMatrix4(inverse.clone().multiply(node.matrixWorld));
      const { r, g, b } = node.material.color;
      const colors = new Float32Array(source.attributes.position.count * 3);
      for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i);
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      sets[node.castShadow].push(geometry);
      used.push(node);
    }
    node.children.forEach(visit);
  };
  visit(root);
  used.forEach((node) => node.removeFromParent());
  [true, false].forEach((shadow) => {
    if (!sets[shadow].length) return;
    const mesh = new THREE.Mesh(mergeGeometries(sets[shadow]), bakedMaterial);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    root.add(mesh);
  });
  return live(root);
}

export function live(object) {
  object.userData.live = true;
  return object;
}

/** Sophia: a spool of thread with a face. Returns the group plus its eyes so they can blink and look. */
export function spool(parent, scale = 1) {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const profile = [];
  const turns = 9;
  for (let i = 0; i <= turns * 6; i++) {
    const t = i / (turns * 6);
    const belly = 0.74 + Math.sin(t * Math.PI) * 0.1;
    profile.push(new THREE.Vector2(belly + Math.abs(Math.sin(t * Math.PI * turns)) * 0.045, -0.7 + t * 1.4));
  }
  const thread = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), mat(C.gold, { roughness: 0.62 }));
  place(thread, 0, 0, 0);
  group.add(thread);

  const rim = (y, r) => {
    const points = [[0, -0.11], [r - 0.09, -0.11], [r - 0.02, -0.075], [r, 0], [r - 0.02, 0.075], [r - 0.09, 0.11], [0, 0.11]];
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(...p)), 40), mat(C.white, { roughness: 0.4 }));
    place(mesh, 0, y, 0);
    group.add(mesh);
  };
  rim(0.8, 0.96);
  rim(-0.8, 1.02);
  cyl(group, 0.27, 0.05, C.navy, 0, 0.89, 0);

  const face = new THREE.Group();
  const eyes = [-0.24, 0.24].map((x) => {
    const eye = new THREE.Group();
    const pupil = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 6, 20), mat(C.navy, { roughness: 0.25 }));
    pupil.material = new THREE.MeshStandardMaterial({ color: C.navy, roughness: 0.25 });
    eye.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    glint.position.set(0.03, 0.08, 0.075);
    eye.add(glint);
    eye.position.set(x, 0.12, 0.84);
    face.add(eye);
    return eye;
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.027, 10, 24, Math.PI * 0.8), mat(C.navy));
  smile.rotation.z = Math.PI * 1.1;
  smile.position.set(0, -0.12, 0.88);
  face.add(smile);
  group.add(face);

  live(face);
  group.scale.setScalar(scale);
  parent.add(group);
  bake(group);
  return { group, face, eyes };
}

export function createRenderer(canvas, { shadowSize = 1024, extent = 14 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.42;
  scene.add(new THREE.HemisphereLight('#ffffff', '#7f90dc', 1.15));
  const sun = new THREE.DirectionalLight('#fff6e6', 2.3);
  sun.position.set(-7, 16, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 1, far: 50 });
  scene.add(sun);
  return { renderer, scene, sun, environment };
}
