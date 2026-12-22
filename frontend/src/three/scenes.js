// The five animated scenes in the hero. Each builder fills `world` and returns:
//   threads  points that Sophia's threads run to; `alert` is the one that reports the problem
//   labels   text pinned to a point in the scene
//   begin()  the problem starts        end()  everything is back to normal
//   update(dt, clock, event)           event = { active, t } while a problem is being handled
import * as THREE from 'three';
import { C, bake, ball, box, boxGeometry, cyl, live, mat, person, worker } from './kit.js';

const BEAT = 1.2 / 1.35;
export const EVENT_SECONDS = 12 * BEAT;

/* Shared helpers */

function slab(world, apron) {
  box(world, 20.4, 0.5, 12.6, C.slab, -1.2, -0.5, 0, 0.24);
  box(world, 20.9, 0.4, 13.1, C.deep, -1.2, -0.92, 0, 0.2);
  if (apron) {
    const [w, d, x, z] = apron;
    box(world, w, 0.4, d, C.deep, x, -0.92, z, 0.2);
    box(world, w - 0.3, 0.3, d - 0.2, '#3c4c92', x, -0.62, z - 0.1, 0.14);
  }
}

function pad(world, w, d, color, x, z, y = 0.012) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  world.add(mesh);
  return mesh;
}

function movingGroup(parent, build) {
  const group = new THREE.Group();
  build(group);
  parent.add(group);
  return bake(group);
}

function lamp() {
  const material = new THREE.MeshStandardMaterial({ color: C.mint, emissive: C.mint, emissiveIntensity: 0.6, roughness: 0.4 });
  return {
    material,
    set(color) {
      material.color.set(color);
      material.emissive.set(color);
    },
  };
}

function lampPost(world, light, x, z, height = 2.1) {
  cyl(world, 0.05, height, C.white, x, 0, z);
  ball(world, 0.2, light.material, x, height + 0.1, z);
}

function carton(parent, s, x, y, z, color = C.kraft) {
  box(parent, s, s * 0.8, s, color, x, y, z, 0.05);
  box(parent, s * 1.012, s * 0.808, s * 0.18, C.white, x, y, z, 0.02);
}

function tree(parent, x, z, s = 1) {
  cyl(parent, 0.1 * s, 0.7 * s, C.amber, x, 0, z);
  ball(parent, 0.62 * s, C.leaf, x, 1.15 * s, z);
  ball(parent, 0.42 * s, '#62b392', x + 0.2 * s, 1.65 * s, z + 0.1 * s);
}

/** Moves a figure toward a point with a small hop. */
function walk(figure, x, z, dt, clock, speed = 3.4) {
  const dx = x - figure.position.x;
  const dz = z - figure.position.z;
  const distance = Math.hypot(dx, dz);
  if (distance < 0.03) {
    figure.position.y = 0;
    return true;
  }
  const move = Math.min(distance, dt * speed);
  figure.position.x += (dx / distance) * move;
  figure.position.z += (dz / distance) * move;
  figure.position.y = Math.abs(Math.sin(clock * 11)) * 0.07;
  return false;
}

function stripes() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 8;
  const g = canvas.getContext('2d');
  g.fillStyle = '#1a2558';
  g.fillRect(0, 0, 64, 8);
  g.fillStyle = '#35427f';
  g.fillRect(0, 0, 7, 8);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A conveyor belt. Returns move(distance). */
function belt(world, length, x, z, vertical = false) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  if (vertical) group.rotation.y = -Math.PI / 2;
  world.add(group);
  box(group, length, 0.42, 1.12, C.white, 0, 0.06, 0, 0.1);
  const map = stripes();
  map.repeat.set(length / 0.6, 1);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(length - 0.12, 0.84), new THREE.MeshStandardMaterial({ map, roughness: 0.8 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.487;
  top.receiveShadow = true;
  group.add(top);
  return (distance) => {
    map.offset.x -= distance / 0.6;
  };
}

function instanced(world, geometry, material, max) {
  const mesh = new THREE.InstancedMesh(geometry, material, max);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  world.add(mesh);
  return mesh;
}

const matrix = new THREE.Matrix4();
const tint = new THREE.Color();

/** Fills instanced cartons (box plus tape) from a list of [x, y, z, heightScale]. */
function cartonPool(world, max, size = 0.7) {
  const boxes = instanced(world, boxGeometry(size, size * 0.8, size, 0.05), mat(C.kraft), max);
  const tapes = instanced(world, boxGeometry(size * 1.012, size * 0.808, size * 0.18, 0.02), mat(C.white), max);
  return (list) => {
    list.forEach(([x, y, z, scale = 1], i) => {
      matrix.makeScale(1, scale, 1).setPosition(x, y + size * 0.4 * scale, z);
      boxes.setMatrixAt(i, matrix);
      tapes.setMatrixAt(i, matrix);
    });
    [boxes, tapes].forEach((mesh) => {
      mesh.count = list.length;
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
}

function truck(parent, x, z, body = C.gold) {
  return movingGroup(parent, (g) => {
    g.position.set(x, -0.32, z);
    box(g, 2.3, 0.14, 3.7, C.navy, 0, 0.55, 0, 0.05);
    box(g, 2.3, 2, 0.12, body, 0, 0.66, 1.8, 0.05);
    box(g, 0.12, 2, 3.7, body, -1.1, 0.66, 0, 0.05);
    box(g, 0.12, 2, 3.7, body, 1.1, 0.66, 0, 0.05);
    box(g, 2.34, 0.12, 3.74, body, 0, 2.62, 0, 0.05);
    box(g, 0.05, 0.8, 1.5, C.white, 1.17, 1.3, 0.05, 0.02);
    box(g, 2.1, 1.6, 1.35, C.white, 0, 0.5, 2.7, 0.22);
    box(g, 0.06, 0.55, 0.7, C.navy, 1.04, 1.25, 2.75, 0.03);
    box(g, 1.75, 0.6, 0.06, C.navy, 0, 1.22, 3.36, 0.03);
    [-1.05, 0.95, 2.75].forEach((wz) => [-0.95, 0.95].forEach((wx) => {
      cyl(g, 0.42, 0.34, C.navy, wx, 0.42, wz, 'x');
      cyl(g, 0.18, 0.37, C.cloud, wx, 0.42, wz, 'x');
    }));
  });
}

/* Garments: fabric, cutting, three sewing lines, inspection, packing, truck.
   Work is released on a fixed beat. Each line owns every third beat and the lines are three beats apart
   along the packing belt, so cartons from different lines interleave without colliding. */

function garments(world) {
  const LINES = [-3.6, 0, 3.6];
  const SPEED = 1.35;
  const START_X = -4.9;
  const TURN_X = 6.6;
  const QC_X = 4.5;
  const END_Z = 7.6;
  const CLOTH = [C.gold, C.white, C.coral, C.sky, C.mint];

  slab(world, [4.4, 7.2, 6.6, 9.4]);
  const lanes = LINES.map((z) => pad(world, 9.6, 3.1, C.lane, -0.05, z - 0.35));

  const rolls = [C.coral, C.gold, C.white, C.mint, C.sky, C.gold, C.white, C.coral];
  [-5.2, 0, 5.2].forEach((z) => box(world, 0.18, 2.5, 0.18, C.white, -10.1, 0, z));
  for (let row = 0; row < 2; row++) {
    box(world, 1, 0.12, 10.8, C.white, -10.1, 0.35 + row * 1.15, 0, 0.05);
    for (let i = 0; i < 4; i++) {
      cyl(world, 0.4, 2.2, rolls[(i + row * 4) % 8], -10.1, 0.87 + row * 1.15, -3.9 + i * 2.6, 'z');
      cyl(world, 0.13, 2.5, C.navy, -10.1, 0.87 + row * 1.15, -3.9 + i * 2.6, 'z');
    }
  }

  box(world, 2.5, 0.75, 10.6, C.white, -7.1, 0, 0, 0.12);
  box(world, 2.1, 0.1, 10.1, C.sky, -7.1, 0.74, 0, 0.04);
  LINES.forEach((z, i) => {
    box(world, 1.7, 0.09, 2.7, [C.gold, C.coral, C.mint][i], -7.1, 0.84, z, 0.04);
    box(world, 0.6, 0.05, 0.9, C.white, -7.35, 0.91, z - 0.6, 0.02);
    box(world, 0.6, 0.05, 0.9, C.white, -6.7, 0.91, z + 0.5, 0.02);
  });
  const gantry = new THREE.Group();
  world.add(gantry);
  box(gantry, 0.22, 1.5, 0.3, C.cobalt, -8.35, 0, 0);
  box(gantry, 0.22, 1.5, 0.3, C.cobalt, -5.85, 0, 0);
  box(gantry, 2.75, 0.24, 0.34, C.cobalt, -7.1, 1.42, 0);
  const head = movingGroup(gantry, (g) => {
    box(g, 0.5, 0.5, 0.52, C.gold, 0, 1.2, 0);
    cyl(g, 0.05, 0.3, C.navy, 0, 0.93, 0);
  });
  bake(gantry);

  const lineBelts = LINES.map((z) => belt(world, 10.7, 0.55, z));
  const packBelt = belt(world, 10.3, TURN_X, 1.35, true);

  const lines = LINES.map((z, index) => {
    const light = lamp();
    const people = [-3.2, -1.3, 0.6, 2.5].map((x, m) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z - 0.98);
      world.add(g);
      box(g, 1.3, 0.56, 0.72, C.cloud, 0, 0, 0, 0.06);
      box(g, 1.02, 0.14, 0.42, C.white, 0, 0.56, 0.05, 0.06);
      box(g, 0.3, 0.72, 0.4, C.white, 0.36, 0.6, 0.05, 0.1);
      box(g, 1.0, 0.27, 0.36, C.white, 0, 1.08, 0.05, 0.11);
      box(g, 0.22, 0.26, 0.3, C.white, -0.36, 0.88, 0.05, 0.08);
      cyl(g, 0.15, 0.1, C.cobalt, 0.56, 1.2, 0.05, 'x');
      cyl(g, 0.075, 0.2, CLOTH[(index + m) % 5], 0.12, 1.35, 0.05);
      box(g, 0.62, 0.04, 0.4, CLOTH[(index * 2 + m) % 5], -0.36, 0.7, 0.1, 0.02);
      return worker(world, x - 0.55, z - 1.66, C.cobalt);
    });
    const needles = movingGroup(world, (g) => {
      [-3.2, -1.3, 0.6, 2.5].forEach((x) => cyl(g, 0.03, 0.2, C.navy, x - 0.36, 0.72, z - 0.93));
    });
    box(world, 0.34, 1.75, 0.18, C.white, QC_X, 0, z - 0.68, 0.07);
    box(world, 0.34, 1.75, 0.18, C.white, QC_X, 0, z + 0.68, 0.07);
    box(world, 0.44, 0.3, 1.6, C.white, QC_X, 1.6, z, 0.1);
    box(world, 0.46, 0.09, 1.0, light.material, QC_X, 1.72, z, 0.03);
    lampPost(world, light, -4.75, z - 0.85);
    return { light, people, needles, stopped: false };
  });

  truck(world, TURN_X, 8.75);
  [[3.8, 5.3, 0], [4.6, 5.35, 0], [4.15, 5.25, 0.6]].forEach(([x, z, y]) => carton(world, 0.72, x, y, z));
  const boss = worker(world, 2.6, 5.4, C.gold);

  const cloth = instanced(world, boxGeometry(0.74, 0.17, 0.6, 0.07), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 60);
  const drawCartons = cartonPool(world, 60);

  const pieces = [];
  const STOPPED = 1;
  let beat = -1;
  let turn = 0;

  function release(k) {
    let line = k % 3;
    if (lines[line].stopped) line = turn++ % 2 ? 2 : 0;
    pieces.push({ line, beat: k, held: 0, color: CLOTH[(k * 7) % 5] });
  }

  return {
    threads: [[-7.1, 1.7, -2.4], ...LINES.map((z) => [-4.75, 2.4, z - 0.85]), ...LINES.map((z) => [QC_X, 1.95, z]), [TURN_X, 2.45, 9.2]],
    alert: 2,
    labels: LINES.map((z, i) => ({ text: `Line ${i + 1}`, at: [-4.75, 2.75, z - 0.85], alert: i === STOPPED })),
    begin() {
      lines[STOPPED].stopped = true;
      lines[STOPPED].light.set(C.coral);
      lanes[STOPPED].material.color.set('#d58f86');
    },
    end() {
      lines[STOPPED].stopped = false;
      lines[STOPPED].light.set(C.mint);
      lanes[STOPPED].material.color.set(C.lane);
    },
    update(dt, clock, event) {
      while ((beat + 1) * BEAT <= clock) release(++beat);
      lines.forEach((line, i) => !line.stopped && lineBelts[i](dt * SPEED));
      packBelt(dt * SPEED);

      let n = 0;
      const cartons = [];
      const turnAt = TURN_X - START_X;
      for (let i = pieces.length - 1; i >= 0; i--) {
        const piece = pieces[i];
        let s = (clock - piece.beat * BEAT - piece.held) * SPEED;
        if (lines[piece.line].stopped && s - dt * SPEED < turnAt) {
          piece.held += dt;
          s -= dt * SPEED;
        }
        if (s > turnAt + END_Z - LINES[piece.line]) {
          pieces.splice(i, 1);
          continue;
        }
        const x = Math.min(START_X + s, TURN_X);
        const z = LINES[piece.line] + Math.max(0, s - turnAt);
        if (x < QC_X) {
          const grow = Math.max(0.01, Math.min(1, s / 0.5));
          matrix.makeScale(grow, grow, grow).setPosition(x, 0.58, z);
          cloth.setMatrixAt(n, matrix);
          cloth.setColorAt(n++, tint.set(piece.color));
        } else {
          cartons.push([x, 0.49, z, 0.55 + 0.45 * Math.min(1, (x - QC_X) / 0.45)]);
        }
      }
      cloth.count = n;
      cloth.instanceMatrix.needsUpdate = true;
      if (cloth.instanceColor) cloth.instanceColor.needsUpdate = true;
      drawCartons(cartons);

      gantry.position.z = Math.sin(clock * 0.45) * 4.1;
      head.position.x = -7.1 + Math.sin(clock * 1.3) * 0.75;
      lines.forEach((line, i) => {
        if (!line.stopped) line.needles.position.y = Math.abs(Math.sin(clock * 11 + i)) * 0.09;
        line.people.forEach((figure, m) => {
          figure.rotation.z = line.stopped ? 0 : Math.sin(clock * 2.4 + m * 1.7 + i) * 0.05;
          figure.rotation.y += ((line.stopped ? 1.1 : 0) - figure.rotation.y) * Math.min(1, dt * 5);
        });
      });
      if (event.active && event.t > 3) walk(boss, -0.4, 1.05, dt, clock);
      else walk(boss, 2.6, 5.4, dt, clock);
    },
  };
}

/* Factory: two assembly lines with robot arms. When a robot stops, the other line speeds up. */

function factory(world) {
  slab(world, [4.4, 5.2, 4.6, 8.4]);
  const LINES = [-2.7, 2.2];
  const START = -8.4;
  const LENGTH = 15.4;
  const GAP = 2.2;
  const pads = LINES.map((z) => pad(world, 15.8, 3.9, C.lane, -0.9, z - 0.5));
  const belts = LINES.map((z) => belt(world, 16, -0.9, z));

  // Silos, control room and machining centres along the back.
  [-9.9, -8.4].forEach((x, i) => {
    cyl(world, 0.62, 2.7, C.white, x + 0.2, 0, -5.4);
    ball(world, 0.62, C.white, x + 0.2, 2.7, -5.4);
    cyl(world, 0.64, 0.3, i ? C.gold : C.coral, x + 0.2, 1.7, -5.4);
  });
  [-5.4, -2.2, 1.0].forEach((x, i) => {
    box(world, 2.5, 1.9, 1.3, C.white, x, 0, -5.4, 0.14);
    box(world, 1.2, 0.95, 0.1, C.navy, x - 0.35, 0.65, -4.74, 0.05);
    box(world, 0.45, 0.8, 0.1, [C.gold, C.mint, C.coral][i], x + 0.8, 0.75, -4.74, 0.05);
    box(world, 2.5, 0.22, 1.32, C.cobalt, x, 1.85, -5.4, 0.08);
  });
  box(world, 3.6, 2.5, 2.6, C.cloud, 6.4, 0, -4.7, 0.12);
  box(world, 2.6, 0.95, 0.1, C.navy, 6.4, 1.1, -3.38, 0.05);
  box(world, 0.1, 0.95, 1.7, C.navy, 8.2, 1.1, -4.7, 0.05);
  box(world, 3.9, 0.22, 2.9, C.gold, 6.4, 2.5, -4.7, 0.08);

  const lights = [];
  const robots = LINES.flatMap((z, line) => [-5.4, -0.9, 3.6].map((x, i) => {
    const light = lamp();
    lights.push(light);
    cyl(world, 0.62, 0.5, C.navy, x, 0, z - 1.55);
    cyl(world, 0.46, 0.2, light.material, x, 0.5, z - 1.55);
    const base = new THREE.Group();
    base.position.set(x, 0.7, z - 1.55);
    world.add(live(base));
    const lower = new THREE.Group();
    base.add(live(lower));
    ball(lower, 0.34, C.gold, 0, 0, 0);
    box(lower, 0.36, 1.35, 0.42, C.gold, 0, 0, 0, 0.14);
    const upper = new THREE.Group();
    upper.position.y = 1.35;
    lower.add(live(upper));
    ball(upper, 0.29, C.navy, 0, 0, 0);
    box(upper, 0.3, 1.2, 0.34, C.gold, 0, 0, 0, 0.12);
    box(upper, 0.42, 0.18, 0.42, C.navy, 0, 1.18, 0, 0.05);
    box(upper, 0.09, 0.34, 0.12, C.navy, -0.14, 1.3, 0, 0.03);
    box(upper, 0.09, 0.34, 0.12, C.navy, 0.14, 1.3, 0, 0.03);
    bake(upper);
    bake(lower);
    return { line, base, lower, upper, light, phase: i * 1.9 + line, x };
  }));
  const BROKEN = 4;

  // The product gains a part at each robot.
  const frames = instanced(world, boxGeometry(1.15, 0.32, 0.78, 0.08), mat(C.sky), 30);
  const motors = instanced(world, new THREE.CylinderGeometry(0.27, 0.27, 0.62, 20).rotateZ(Math.PI / 2), mat(C.coral), 30);
  const covers = instanced(world, boxGeometry(0.92, 0.2, 0.66, 0.08), mat(C.white), 30);

  truck(world, 4.6, 7.6);
  const people = [[-7.4, 4.9], [-2.9, 4.8], [1.6, 4.9]].map(([x, z]) => worker(world, x, z, C.cobalt));
  const engineer = worker(world, 6.4, -2.7, C.coral);
  carton(world, 0.9, 7.2, 0, 4.6);
  carton(world, 0.9, 7.2, 0.72, 4.6);
  carton(world, 0.9, 6.9, 0, 5.6);
  const travel = [0, 0.8];

  return {
    threads: [[-5.4, 2.1, -5.4], [1.0, 2.1, -5.4], [-0.9, 1.0, 0.65], [6.4, 2.8, -4.7], [4.6, 2.45, 7.6], [-5.4, 1.0, -4.25], [3.6, 1.0, -4.25]],
    alert: 2,
    labels: [
      { text: 'Line A', at: [-8.6, 1.7, -2.7] },
      { text: 'Line B', at: [-8.6, 1.7, 2.2] },
      { text: 'Robot 2', at: [-0.9, 3.7, 0.65], alert: true },
    ],
    begin() {
      lights[BROKEN].set(C.coral);
      pads[1].material.color.set('#d58f86');
    },
    end() {
      lights[BROKEN].set(C.mint);
      pads[1].material.color.set(C.lane);
    },
    update(dt, clock, event) {
      const speeds = [event.active && event.t > 1.4 ? 1.9 : 1.15, event.active ? 0 : 1.15];
      let n = 0;
      let m = 0;
      let c = 0;
      LINES.forEach((z, line) => {
        travel[line] = (travel[line] + speeds[line] * dt) % (GAP * 700);
        belts[line](speeds[line] * dt);
        for (let i = 0; i < 7; i++) {
          const s = (travel[line] + i * GAP) % LENGTH;
          const x = START + s;
          const edge = Math.max(0.01, Math.min(1, s / 0.6, (LENGTH - s) / 0.6));
          matrix.makeScale(edge, edge, edge).setPosition(x, 0.66, z);
          frames.setMatrixAt(n++, matrix);
          if (x > -5.4) motors.setMatrixAt(m++, matrix.makeScale(edge, edge, edge).setPosition(x, 1.02, z));
          if (x > -0.9) covers.setMatrixAt(c++, matrix.makeScale(edge, edge, edge).setPosition(x, 1.36, z));
        }
      });
      frames.count = n;
      motors.count = m;
      covers.count = c;
      [frames, motors, covers].forEach((mesh) => {
        mesh.instanceMatrix.needsUpdate = true;
      });

      robots.forEach((robot, i) => {
        const down = event.active && robot.line === 1;
        if (!down) robot.phase += dt * (robot.line === 0 ? speeds[0] / 1.15 : 1);
        const w = Math.sin(robot.phase * 1.7);
        const slump = event.active && i === BROKEN;
        const target = slump ? [0.2, 0.95, 1.75] : [w * 0.5, 0.5 + Math.max(0, w) * 0.2, 1.35 + Math.cos(robot.phase * 1.7) * 0.28];
        const k = Math.min(1, dt * 7);
        robot.base.rotation.y += (target[0] - robot.base.rotation.y) * k;
        robot.lower.rotation.x += (target[1] - robot.lower.rotation.x) * k;
        robot.upper.rotation.x += (target[2] - robot.upper.rotation.x) * k;
      });
      people.forEach((figure, i) => {
        figure.rotation.z = Math.sin(clock * 2.2 + i * 2) * 0.05;
      });
      if (event.active && event.t > 3) walk(engineer, 0.4, -0.1, dt, clock, 3.8);
      else walk(engineer, 6.4, -2.7, dt, clock, 3.8);
    },
  };
}

/* Warehouse: racks, a picking belt and a forklift. A bay runs empty and is refilled. */

function warehouse(world) {
  slab(world, [4.4, 5.2, 6.4, 8.4]);
  const RACKS = [-4.7, -1.7];
  const LEVELS = [0.25, 1.65, 3.05];
  const slots = [];
  RACKS.forEach((z, r) => {
    [-9.6, -6.5, -3.4, -0.3, 2.8].forEach((x) => [-0.55, 0.55].forEach((d) => box(world, 0.16, 4.3, 0.16, C.cobalt, x, 0, z + d, 0.04)));
    LEVELS.forEach((y, l) => {
      box(world, 12.7, 0.13, 1.35, C.white, -3.4, y, z, 0.05);
      for (let bay = 0; bay < 4; bay++) {
        for (let i = 0; i < 2; i++) {
          const n = bay * 2 + i;
          if ((n * 5 + l * 3 + r * 7) % 11 === 0) continue;
          slots.push({ x: -8.75 + bay * 3.1 + i * 1.35, y: y + 0.13, z, low: r === 1 && bay === 2 });
        }
      }
    });
  });
  pad(world, 13.4, 1.2, C.lane, -3.3, -0.2);
  const lowPad = pad(world, 2.9, 1.9, C.lane, -1.85, -1.7, 0.02);
  const light = lamp();
  lampPost(world, light, -1.85, -0.75, 4.6);

  const move = belt(world, 15.2, -2.6, 2.6);
  // Packing desks
  [-7.2, -3.6, 0].forEach((x, i) => {
    box(world, 2.1, 0.75, 0.9, C.white, x, 0, 4.4, 0.1);
    box(world, 0.75, 0.55, 0.08, C.navy, x + 0.45, 0.9, 4.35, 0.03);
    carton(world, 0.62, x - 0.5, 0.75, 4.4);
    box(world, 2.1, 0.12, 0.92, [C.gold, C.coral, C.mint][i], x, 0.66, 4.4, 0.04);
  });
  const packers = [-7.5, -3.9, -0.3].map((x) => worker(world, x, 5.3, C.cobalt));

  // Loading dock
  box(world, 0.35, 3, 5.2, C.white, 8.6, 0, -3.2, 0.1);
  [-4.6, -1.8].forEach((z) => box(world, 0.5, 2.1, 1.9, C.gold, 8.6, 0, z, 0.05));
  box(world, 2.6, 0.16, 1.8, C.amber, 5.9, 0, -4.6, 0.04);
  [[5.3, -4.9], [6.4, -4.9], [5.85, -4.05]].forEach(([x, z]) => carton(world, 0.95, x, 0.16, z));
  carton(world, 0.95, 5.8, 0.92, -4.8);
  truck(world, 6.4, 7.6);

  const forklift = new THREE.Group();
  world.add(live(forklift));
  box(forklift, 1.7, 0.75, 1.15, C.coral, 0, 0.28, 0, 0.18);
  box(forklift, 0.7, 0.55, 1.05, C.navy, -0.5, 0.95, 0, 0.12);
  [[-0.7, -0.48], [0.6, -0.48], [-0.7, 0.48], [0.6, 0.48]].forEach(([x, z]) => box(forklift, 0.1, 1.35, 0.1, C.navy, x, 0.95, z, 0.03));
  box(forklift, 1.55, 0.12, 1.15, C.coral, -0.05, 2.25, 0, 0.05);
  [-0.38, 0.38].forEach((z) => box(forklift, 0.13, 2.5, 0.13, C.cloud, 0.98, 0.12, z, 0.03));
  [-0.55, 0.55].forEach((x) => [-0.55, 0.55].forEach((z) => cyl(forklift, 0.3, 0.24, C.navy, x, 0.3, z, 'z')));
  const fork = movingGroup(forklift, (g) => {
    box(g, 1.0, 0.09, 0.85, C.navy, 1.5, 0, 0, 0.03);
  });
  const load = movingGroup(fork, (g) => carton(g, 0.95, 1.5, 0.1, 0));
  bake(forklift);
  forklift.position.set(-6, 0, -0.1);
  let heading = 1;

  const drawStock = cartonPool(world, 70, 1.05);
  const drawBelt = cartonPool(world, 20, 0.72);
  let stock = 1;
  let travel = 0;

  return {
    threads: [[-8.05, 4.5, -4.7], [-1.85, 4.8, -0.75], [1.25, 4.5, -4.7], [-7.2, 1.5, 4.4], [0, 1.5, 4.4], [8.6, 3.1, -3.2], [6.4, 2.45, 7.6]],
    alert: 1,
    labels: [
      { text: 'Bay A', at: [-8.05, 3.5, -1.0] },
      { text: 'Bay C', at: [-1.85, 5.3, -0.75], alert: true },
      { text: 'Packing', at: [-3.6, 2.2, 4.4] },
    ],
    begin() {
      light.set(C.coral);
      lowPad.material.color.set('#d58f86');
    },
    end() {
      light.set(C.mint);
      lowPad.material.color.set(C.lane);
    },
    update(dt, clock, event) {
      // Stock drains, then is refilled from the bottom up once the forklift is there.
      const goal = event.active ? (event.t < 5.6 ? 0 : Math.min(1, (event.t - 5.6) / 3.6)) : 1;
      stock += Math.sign(goal - stock) * Math.min(Math.abs(goal - stock), dt * 1.6);
      let k = 0;
      const total = slots.filter((slot) => slot.low).length;
      drawStock(slots.filter((slot) => !slot.low || k++ < Math.round(stock * total)).map(({ x, y, z }) => [x, y, z]));

      travel += dt * 1.1;
      move(dt * 1.1);
      const list = [];
      for (let i = 0; i < 8; i++) {
        const s = (travel + i * 1.85) % 14.8;
        list.push([-10 + s, 0.49, 2.6, Math.max(0.01, Math.min(1, s / 0.4, (14.8 - s) / 0.4))]);
      }
      drawBelt(list);

      const urgent = event.active && event.t > 3;
      const from = 4.2;
      const to = -8.4;
      if (urgent) {
        const dx = -3.6 - forklift.position.x;
        if (Math.abs(dx) > 0.05) {
          heading = Math.sign(dx);
          forklift.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 3.6);
        } else heading = 1;
      } else {
        forklift.position.x += heading * dt * 1.9;
        if (forklift.position.x > from) heading = -1;
        if (forklift.position.x < to) heading = 1;
      }
      forklift.rotation.y += ((heading > 0 ? 0 : Math.PI) - forklift.rotation.y) * Math.min(1, dt * 5);
      fork.position.y = 0.3 + (urgent && event.t > 5 ? (Math.sin(clock * 2.4) + 1) * 0.7 : 0);
      load.visible = heading < 0 || urgent;
      packers.forEach((figure, i) => {
        figure.rotation.z = Math.sin(clock * 2.3 + i * 2) * 0.06;
      });
    },
  };
}

/* Delivery: a depot, city blocks and vans. A blocked road sends the van the other way round. */

function delivery(world) {
  slab(world);
  const road = '#33437f';
  const loops = [
    { x0: -5.2, x1: 7.4, z0: -4.4, z1: 0.6, color: C.gold },
    { x0: -5.2, x1: 7.4, z0: 0.6, z1: 5.2, color: C.coral },
    { x0: 1.1, x1: 7.4, z0: -4.4, z1: 5.2, color: C.mint },
  ];
  [-4.4, 0.6, 5.2].forEach((z) => pad(world, 13.9, 1.3, road, 1.1, z, 0.014));
  [-5.2, 1.1, 7.4].forEach((x) => pad(world, 1.3, 10.9, road, x, 0.4, 0.013));
  for (let x = -4; x < 7; x += 1.15) [-4.4, 0.6, 5.2].forEach((z) => Math.abs(x - 1.1) > 0.7 && box(world, 0.5, 0.012, 0.07, C.sky, x, 0.012, z, 0.005));

  // Depot
  box(world, 3.6, 2.4, 5.6, C.white, -8.5, 0, -2.2, 0.14);
  box(world, 3.8, 0.28, 5.8, C.cobalt, -8.5, 2.4, -2.2, 0.1);
  [-3.9, -2.2, -0.5].forEach((z) => box(world, 0.1, 1.5, 1.2, C.gold, -6.68, 0, z, 0.04));
  [[-9.4, 3.2], [-8.3, 3.2], [-9.4, 4.3]].forEach(([x, z]) => carton(world, 0.95, x, 0, z));
  carton(world, 0.95, -8.9, 0.76, 3.3);

  const shop = (x, z, wall, awning, floors = 1) => {
    box(world, 2.3, 1.55 * floors, 1.9, wall, x, 0, z, 0.1);
    box(world, 1.5, 0.7, 0.08, C.navy, x - 0.15, 0.35, z + 0.95, 0.03);
    box(world, 2.4, 0.2, 0.75, awning, x, 1.15, z + 1.1, 0.06);
    for (let f = 1; f < floors; f++) {
      [-0.65, 0, 0.65].forEach((d) => box(world, 0.4, 0.6, 0.06, C.cobalt, x + d, 0.35 + f * 1.5, z + 0.96, 0.02));
      [-0.45, 0.45].forEach((d) => box(world, 0.06, 0.6, 0.4, C.cobalt, x + 1.16, 0.35 + f * 1.5, z + d, 0.02));
    }
    box(world, 2.4, 0.16, 2, C.cloud, x, 1.55 * floors, z, 0.06);
  };
  shop(-3.1, -2.2, C.white, C.coral, 2);
  shop(-0.6, -2.2, C.cloud, C.mint);
  shop(3.1, -2.2, C.white, C.gold);
  shop(5.6, -2.2, C.cloud, C.coral, 3);
  shop(-3.1, 2.6, C.cloud, C.gold);
  shop(3.1, 2.6, C.white, C.mint, 2);
  shop(5.6, 2.6, C.white, C.coral);
  tree(world, -0.9, 2.2, 1.1);
  tree(world, -0.2, 3.3, 0.9);
  tree(world, -1.5, 3.4, 0.8);
  tree(world, -10.3, 1.8, 0.9);

  const length = (l) => 2 * (l.x1 - l.x0 + l.z1 - l.z0);
  const along = (l, raw) => {
    const w = l.x1 - l.x0;
    const h = l.z1 - l.z0;
    const s = ((raw % length(l)) + length(l)) % length(l);
    if (s < w) return [l.x0 + s, l.z0, 0];
    if (s < w + h) return [l.x1, l.z0 + s - w, -Math.PI / 2];
    if (s < 2 * w + h) return [l.x1 - (s - w - h), l.z1, Math.PI];
    return [l.x0, l.z1 - (s - 2 * w - h), Math.PI / 2];
  };
  const vans = loops.map((loop, i) => {
    const group = movingGroup(world, (g) => {
      box(g, 1.15, 0.85, 0.85, loop.color, -0.2, 0.18, 0, 0.12);
      box(g, 0.6, 0.6, 0.82, C.white, 0.55, 0.18, 0, 0.14);
      box(g, 0.08, 0.28, 0.66, C.navy, 0.84, 0.44, 0, 0.03);
      [-0.45, 0.5].forEach((x) => [-0.4, 0.4].forEach((z) => cyl(g, 0.18, 0.14, C.navy, x, 0.18, z, 'z')));
    });
    return { loop, group, s: [2, 15, 24][i], direction: i === 2 ? -1 : 1, speed: 1.9 };
  });
  const barrier = movingGroup(world, (g) => {
    box(g, 0.16, 0.5, 1.3, C.coral, 0, 0.42, 0, 0.05);
    [-0.38, 0, 0.38].forEach((z) => box(g, 0.18, 0.51, 0.16, C.white, 0, 0.415, z, 0.02));
    [-0.5, 0.5].forEach((z) => box(g, 0.3, 0.5, 0.1, C.navy, 0, 0, z, 0.03));
  });
  barrier.visible = false;
  let turned = false;
  const labelAt = [1.1, 1.6, -4.4];

  return {
    threads: [[-8.5, 2.7, -2.2], [-3.1, 3.3, -2.2], [3.1, 1.8, -2.2], [5.6, 4.9, -2.2], [-3.1, 1.8, 2.6], [5.6, 1.8, 2.6]],
    alert: 1,
    labels: [
      { text: 'Depot', at: [-8.5, 3.3, -2.2] },
      { text: 'Van 1', at: labelAt, alert: true },
    ],
    begin() {
      const van = vans[0];
      const [x, z, angle] = along(van.loop, van.s + van.direction * 2.4);
      barrier.position.set(x, 0, z);
      barrier.rotation.y = angle;
      barrier.visible = true;
      turned = false;
    },
    end() {
      barrier.visible = false;
    },
    update(dt, clock, event) {
      if (event.active && event.t > 1.8 && !turned) {
        vans[0].direction *= -1;
        turned = true;
      }
      vans.forEach((van, i) => {
        const waiting = event.active && i === 0 && event.t > 0.5 && event.t < 1.8;
        if (!waiting) van.s += van.direction * van.speed * dt;
        const [x, z, angle] = along(van.loop, van.s);
        // Keep to one side of the road, so vans going opposite ways pass each other.
        const face = angle + (van.direction < 0 ? Math.PI : 0);
        const side = 0.3;
        van.group.position.set(x + Math.sin(face) * side, 0, z + Math.cos(face) * side);
        const delta = Math.atan2(Math.sin(face - van.group.rotation.y), Math.cos(face - van.group.rotation.y));
        van.group.rotation.y += delta * Math.min(1, dt * 7);
      });
      labelAt[0] = vans[0].group.position.x;
      labelAt[1] = 1.7;
      labelAt[2] = vans[0].group.position.z;
    },
  };
}

/* School: three classrooms, an office, grounds and a bus. An absent teacher is covered. */

function school(world) {
  slab(world, [16.6, 3.4, 0.95, 7.9]);
  const ROOMS = [-8.6, -3.6, 1.4];
  const light = lamp();
  const floors = ROOMS.map((x) => pad(world, 4.4, 4.2, C.cloud, x, -3.7, 0.02));
  const uniforms = [C.cobalt, C.coral, C.mint];
  const teachers = ROOMS.map((x, r) => {
    box(world, 4.8, 2.3, 0.2, C.white, x, 0, -5.9, 0.06);
    box(world, 0.2, 2.3, 4.5, C.white, x - 2.35, 0, -3.7, 0.06);
    box(world, 4.8, 0.16, 0.3, C.cobalt, x, 2.3, -5.9, 0.05);
    box(world, 0.3, 0.16, 4.5, C.cobalt, x - 2.35, 2.3, -3.7, 0.05);
    box(world, 2.5, 1.1, 0.1, C.navy, x + 0.2, 0.85, -5.75, 0.04);
    box(world, 1.1, 0.07, 0.04, C.white, x - 0.2, 1.6, -5.69, 0.01);
    box(world, 1.6, 0.07, 0.04, C.gold, x + 0.05, 1.35, -5.69, 0.01);
    [-1.2, 0.1, 1.4].forEach((dx) => [-3.4, -2.2].forEach((z) => {
      box(world, 0.85, 0.08, 0.5, C.gold, x + dx, 0.55, z, 0.03);
      box(world, 0.7, 0.55, 0.08, C.sky, x + dx, 0, z, 0.02);
    }));
    return person(world, x + 0.8, -4.9, C.gold, { hat: C.navy });
  });
  const students = ROOMS.map((x, r) => movingGroup(world, (g) => {
    [-1.2, 0.1, 1.4].forEach((dx) => [-3.4, -2.2].forEach((z) => {
      const child = person(g, x + dx, z + 0.5, uniforms[r], { hat: C.navy, scale: 0.86 });
      child.userData.live = false;
    }));
  }));
  // The lamp belongs to the middle classroom.
  lampPost(world, light, -1.3, -1.4, 2.7);

  // Office with a clock tower
  box(world, 3.4, 2.9, 4, C.white, 6.4, 0, -3.8, 0.14);
  box(world, 3.7, 0.26, 4.3, C.cobalt, 6.4, 2.9, -3.8, 0.1);
  [-5, -3.8, -2.6].forEach((z) => box(world, 0.08, 0.8, 0.65, C.cobalt, 8.1, 1.45, z, 0.03));
  [5.4, 7.4].forEach((x) => box(world, 0.7, 0.8, 0.08, C.cobalt, x, 1.45, -1.8, 0.03));
  box(world, 0.95, 1.35, 0.1, C.gold, 6.4, 0, -1.79, 0.05);
  box(world, 1.5, 1.9, 1.5, C.white, 6.4, 3.1, -4.2, 0.1);
  cyl(world, 1.15, 1.0, C.coral, 6.4, 5.0, -4.2, 'y', 0.02);
  cyl(world, 0.5, 0.1, C.navy, 6.4, 4.1, -3.45, 'z');
  cyl(world, 0.42, 0.12, C.white, 6.4, 4.1, -3.44, 'z');
  box(world, 0.06, 0.32, 0.05, C.navy, 6.4, 4.1, -3.37, 0.01);
  box(world, 0.24, 0.06, 0.05, C.navy, 6.5, 4.08, -3.37, 0.01);

  // Grounds
  box(world, 8.6, 0.08, 4.4, C.leaf, -6.2, 0, 3.2, 0.04);
  box(world, 6.4, 0.02, 0.08, C.white, -6.2, 0.08, 1.7, 0.005);
  box(world, 6.4, 0.02, 0.08, C.white, -6.2, 0.08, 4.7, 0.005);
  [-9.4, -6.2, -3].forEach((x) => box(world, 0.08, 0.02, 3.08, C.white, x, 0.08, 3.2, 0.005));
  [[-9.5, 1], [-2.9, 1]].forEach(([x]) => {
    [2.5, 3.9].forEach((z) => cyl(world, 0.05, 1, C.white, x, 0.08, z));
    cyl(world, 0.05, 1.45, C.white, x, 1.08, 3.2, 'z');
  });
  pad(world, 1.5, 7.4, C.lane, 0.4, 2.3, 0.016);
  pad(world, 9.6, 1.1, C.lane, 3.2, -0.9, 0.015);
  [[2.6, 1.2, 1], [4.4, 2.2, 1.2], [6.6, 1.3, 1], [3.1, 4.3, 0.9], [7.6, 4.2, 1.15], [5.4, 4.7, 0.85]].forEach(([x, z, s]) => tree(world, x, z, s));
  cyl(world, 0.06, 4, C.white, 1.8, 0, 4.9);
  const flag = movingGroup(world, (g) => box(g, 1.3, 0.75, 0.05, C.gold, 0.65, 0, 0, 0.02));
  flag.position.set(1.85, 3.15, 4.9);

  const players = [[-7.6, 2.6, C.coral], [-5.2, 3.8, C.white], [-4.4, 2.4, C.coral], [-8.3, 4, C.white]].map(([x, z, c]) => person(world, x, z, c, { hat: C.navy, scale: 0.86 }));
  const football = ball(world, 0.17, C.white, -6, 0.27, 3.2);
  live(football);
  football.material = new THREE.MeshStandardMaterial({ color: C.white });
  const walkers = [0, 1, 2, 3, 4].map((i) => person(world, 0.4, 3, uniforms[i % 3], { hat: C.navy, scale: 0.86 }));
  const cover = person(world, 5.6, -1.2, C.coral, { hat: C.navy });

  const bus = movingGroup(world, (g) => {
    box(g, 4.3, 1.45, 1.6, C.gold, 0, 0.35, 0, 0.24);
    box(g, 4.32, 0.12, 1.62, C.navy, 0, 0.85, 0, 0.03);
    [-1.5, -0.65, 0.2, 1.05].forEach((x) => box(g, 0.66, 0.5, 1.63, C.navy, x, 1.08, 0, 0.05));
    box(g, 0.08, 0.62, 1.3, C.navy, 2.12, 1.0, 0, 0.04);
    [-1.35, 1.35].forEach((x) => [-0.72, 0.72].forEach((z) => {
      cyl(g, 0.36, 0.26, C.navy, x, 0.36, z, 'z');
      cyl(g, 0.15, 0.29, C.cloud, x, 0.36, z, 'z');
    }));
  });

  return {
    threads: [[-8.6, 2.5, -5.9], [-1.3, 3.0, -1.4], [1.4, 2.5, -5.9], [6.4, 3.2, -2.4], [-6.2, 0.3, 3.2], [0.4, 0.3, 5.9]],
    alert: 1,
    labels: [
      { text: 'Class 1', at: [-8.6, 3, -5.9] },
      { text: 'Class 2', at: [-1.3, 3.3, -1.4], alert: true },
      { text: 'Office', at: [6.4, 6.6, -4.2] },
    ],
    begin() {
      light.set(C.coral);
      floors[1].material.color.set('#e3aaa0');
    },
    end() {
      light.set(C.mint);
      floors[1].material.color.set(C.cloud);
    },
    update(dt, clock, event) {
      teachers.forEach((teacher, i) => {
        teacher.position.x = ROOMS[i] + 0.4 + Math.sin(clock * 0.7 + i * 2) * 1.0;
        teacher.rotation.z = Math.sin(clock * 2 + i) * 0.04;
      });
      teachers[1].visible = !event.active;
      const covering = event.active && event.t > 2;
      cover.visible = true;
      if (covering && cover.position.z > -1.3 && cover.position.x > -3.2) walk(cover, -3.4, -1.25, dt, clock, 4.2);
      else if (covering) walk(cover, -3.2, -4.8, dt, clock, 4.2);
      else walk(cover, 5.6, -1.2, dt, clock, 5);
      students.forEach((group, i) => {
        group.position.y = Math.max(0, Math.sin(clock * 1.6 + i * 2.1)) * 0.03;
      });

      // The bus arrives, waits at the gate and leaves.
      const cycle = (clock + 3) % 14;
      const ease = (t) => 1 - (1 - t) ** 3;
      const x = cycle < 4 ? -5.2 + 3.6 * ease(cycle / 4) : cycle < 9 ? -1.6 : -1.6 + 8.4 * ((cycle - 9) / 5) ** 2;
      const size = Math.max(0.01, Math.min(1, cycle / 0.5, (14 - cycle) / 0.5));
      bus.position.set(x, -0.3, 8);
      bus.scale.setScalar(size);
      walkers.forEach((child, i) => {
        const t = (((clock * 0.16 + i / 5) % 1) + 1) % 1;
        child.position.set(0.1 + (i % 2) * 0.6, Math.abs(Math.sin(clock * 9 + i)) * 0.06, 5.7 - t * 6.4);
        child.scale.setScalar(0.86 * Math.max(0.01, Math.min(1, t / 0.06, (1 - t) / 0.06)));
      });
      const kick = clock * 0.9;
      football.position.set(-6.2 + Math.sin(kick) * 2.1, 0.27 + Math.abs(Math.sin(kick * 3)) * 0.25, 3.2 + Math.cos(kick * 1.3) * 0.9);
      players.forEach((player, i) => {
        player.position.x += (football.position.x + [-1.1, 1, 0.9, -1.6][i] - player.position.x) * dt * 0.8;
        player.position.z += (football.position.z + [-0.7, 0.8, -0.9, 0.7][i] - player.position.z) * dt * 0.8;
        player.position.y = 0.08 + Math.abs(Math.sin(clock * 8 + i * 1.3)) * 0.08;
      });
      flag.rotation.y = Math.sin(clock * 1.8) * 0.18;
    },
  };
}

export const builders = { garments, factory, warehouse, delivery, school };
