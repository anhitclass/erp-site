// Artwork for the Solutions and Industries sections. These are rendered once to transparent WebP files
// (see tools/render_art.py), so visitors download a small picture instead of running more 3D.
import * as THREE from 'three';
import { C, ball, box, cyl, extrude, mat, spool, tube, worker } from './kit.js';

const base = (g, color = C.sky, w = 6, d = 6) => box(g, w, 0.3, d, color, 0, -0.3, 0, 0.14);

function gear(g, r, teeth, color, x, y, z) {
  const shape = new THREE.Shape();
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const radius = i % 4 < 2 ? r : r * 0.8;
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * radius, Math.sin(a) * radius);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.34, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const mesh = extrude(g, shape, 0.36, color, 0.05);
  mesh.position.set(x, y, z);
  return mesh;
}

function carton(g, s, x, y, z, color = C.kraft) {
  box(g, s, s * 0.8, s, color, x, y, z, 0.05);
  box(g, s * 1.012, s * 0.808, s * 0.18, C.white, x, y, z, 0.02);
}

function tick(g, scale, color, x, y, z) {
  const shape = new THREE.Shape();
  [[-0.58, 0.02], [-0.4, 0.2], [-0.12, -0.08], [0.42, 0.46], [0.6, 0.28], [-0.12, -0.44]].forEach(([a, b], i) => shape[i ? 'lineTo' : 'moveTo'](a * scale, b * scale));
  const mesh = extrude(g, shape, 0.1, color, 0.03);
  mesh.position.set(x, y, z);
  return mesh;
}

export const models = {
  // A plan board: jobs as bars across the week, with the current time marked.
  production(g) {
    base(g, C.sky, 7, 4.2);
    box(g, 6.2, 4.1, 0.34, C.white, 0, 0.5, -0.4, 0.14);
    box(g, 6.2, 0.62, 0.36, C.cobalt, 0, 4.0, -0.38, 0.14);
    [-2, 2].forEach((x) => box(g, 0.3, 0.8, 1.6, C.cobalt, x, 0, -0.4, 0.1));
    const bar = (w, x, y, c) => box(g, w, 0.44, 0.34, c, x, y, -0.1, 0.16);
    bar(3, -1.2, 3.25, C.mint);
    bar(1.7, 1.8, 3.25, C.sky);
    bar(4, -0.2, 2.5, C.cobalt);
    bar(2.7, 0.1, 1.75, C.coral);
    bar(1.6, -1.9, 1.0, C.mint);
    bar(2.7, 0.9, 1.0, C.gold);
    box(g, 0.09, 3.3, 0.16, C.navy, 0.75, 0.72, 0.14, 0.04);
    ball(g, 0.2, C.navy, 0.75, 4.02, 0.14);
    worker(g, 2.5, 1.35, C.cobalt).scale.setScalar(1.5);
  },
  inventory(g) {
    base(g, C.gold, 6.2, 4.4);
    [-2.3, 2.3].forEach((x) => [-1.5, 0.3].forEach((z) => box(g, 0.2, 4.6, 0.2, C.cobalt, x, 0, z, 0.05)));
    [0.4, 1.9, 3.4].forEach((y) => box(g, 4.9, 0.16, 2.1, C.white, 0, y, -0.6, 0.05));
    [[-1.55, 0.56], [0, 0.56], [1.5, 0.56], [-1.5, 2.06], [0.1, 2.06], [1.4, 3.56]].forEach(([x, y]) => carton(g, 1.15, x, y, -0.6));
    cyl(g, 0.42, 1.6, C.coral, 1.5, 2.5, -0.6, 'z');
    cyl(g, 0.42, 1.6, C.mint, -1.55, 4.0, -0.6, 'z');
    cyl(g, 0.42, 1.6, C.sky, -0.55, 4.0, -0.6, 'z');
    box(g, 2.4, 0.18, 1.5, '#d79a52', 1.2, 0.02, 1.35, 0.04);
    carton(g, 1.05, 0.75, 0.2, 1.35);
    carton(g, 1.05, 1.85, 0.2, 1.35);
  },
  quality(g) {
    base(g, C.mint, 6, 4.4);
    box(g, 6.4, 0.6, 1.9, C.white, 0, 0.05, 0.5, 0.14);
    box(g, 6.2, 0.06, 1.45, '#1b2a80', 0, 0.63, 0.5, 0.03);
    [-0.65, 1.65].forEach((z) => box(g, 0.6, 3.1, 0.35, C.cobalt, 0, 0, z, 0.12));
    box(g, 0.8, 0.6, 2.8, C.cobalt, 0, 3.0, 0.5, 0.2);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.3), new THREE.MeshBasicMaterial({ color: '#8dffdc', transparent: true, opacity: 0.55, side: 2 }));
    beam.rotation.y = Math.PI / 2;
    beam.position.set(0, 1.85, 0.5);
    g.add(beam);
    [[-2.1, C.coral], [-0.75, C.gold], [1.6, C.white]].forEach(([x, c]) => {
      box(g, 1.1, 0.24, 1.1, c, x, 0.7, 0.5, 0.1);
      box(g, 1.05, 0.2, 1.05, c, x, 0.93, 0.5, 0.09);
    });
    tick(g, 0.95, C.mint, 1.65, 2.2, 0.6);
  },
  approvals(g) {
    base(g, C.coral, 5.6, 5);
    box(g, 3.7, 0.12, 4.2, C.sky, 0.25, 0.02, -0.1, 0.05).rotation.y = 0.1;
    box(g, 3.7, 0.1, 4.2, C.white, 0, 0.16, 0, 0.05);
    [-1.4, -0.95, -0.5].forEach((z, i) => box(g, [2.5, 2.8, 1.8][i], 0.05, 0.2, i ? '#c9d4ff' : C.cobalt, [-0.15, 0, -0.5][i], 0.25, z, 0.02));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 12, 40), mat(C.coral));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.7, 0.3, 1.05);
    g.add(ring);
    const flat = tick(g, 0.8, C.coral, -0.7, 0.3, 1.05);
    flat.rotation.x = -Math.PI / 2;
    const s = new THREE.Group();
    s.position.set(1.15, 1.0, 0.85);
    s.rotation.z = -0.16;
    g.add(s);
    cyl(s, 0.95, 0.3, C.navy, 0, 0, 0);
    cyl(s, 0.86, 0.34, C.cobalt, 0, 0.3, 0);
    cyl(s, 0.34, 1.5, C.cobalt, 0, 0.6, 0, 'y', 0.26);
    ball(s, 0.58, C.gold, 0, 2.35, 0);
  },
  maintenance(g) {
    base(g, C.sky, 5.8, 4.4);
    gear(g, 1.75, 12, C.gold, -0.75, 2.0, -0.3);
    gear(g, 1.02, 8, C.coral, 1.62, 3.4, -0.3);
    cyl(g, 0.4, 0.9, C.navy, -0.75, 2.0, -0.2, 'z');
    cyl(g, 0.24, 0.9, C.navy, 1.62, 3.4, -0.2, 'z');
    box(g, 4.4, 0.5, 1.5, C.white, -0.2, 0, -0.3, 0.16);
    const w = new THREE.Group();
    w.position.set(1.6, 1.55, 0.95);
    w.rotation.set(-0.12, 0, -0.5);
    g.add(w);
    box(w, 0.5, 2.7, 0.24, C.cobalt, 0, -1.4, 0, 0.12);
    const jaw = new THREE.Shape();
    jaw.absarc(0, 0, 0.75, Math.PI * 0.68, Math.PI * 2.32, false);
    jaw.lineTo(0.3, 0.1);
    jaw.lineTo(-0.3, 0.1);
    extrude(w, jaw, 0.2, C.cobalt, 0.05).position.set(0, 1.55, 0);
  },
  reports(g) {
    box(g, 7.4, 0.3, 4.6, '#2c48f5', 0, -0.3, 0, 0.14);
    [[1.1, C.sky], [1.8, C.white], [1.5, C.sky], [2.7, C.mint], [3.6, C.gold]].forEach(([h, c], i) => box(g, 0.86, h, 0.86, c, -2.7 + i * 1.12, 0, -0.7, 0.12));
    tube(g, [[-2.7, 1.8, 0], [-1.6, 2.4, 0], [-0.5, 2.2, 0], [0.65, 3.4, 0], [1.8, 4.4, 0]], 0.07, C.coral);
    [[-2.7, 1.8], [-1.6, 2.4], [-0.5, 2.2], [0.65, 3.4], [1.8, 4.4]].forEach(([x, y]) => ball(g, 0.16, C.coral, x, y, 0));
    const s = spool(g, 0.95);
    s.group.position.set(2.45, 1.0, 1.35);
    s.group.rotation.y = 0.55;
  },

  factory(g) {
    base(g, C.sky, 6.8, 5);
    const roof = new THREE.Shape();
    roof.moveTo(-2.7, 0);
    [-2.7, -0.9, 0.9].forEach((x) => {
      roof.lineTo(x, 3.3);
      roof.lineTo(x + 1.8, 2.1);
    });
    roof.lineTo(2.7, 0);
    extrude(g, roof, 3, C.white, 0.06).position.set(0, 0.05, -0.3);
    [-1.8, 0, 1.8].forEach((x) => box(g, 1.15, 0.7, 0.1, C.cobalt, x, 1.05, 1.28, 0.04));
    box(g, 1.3, 0.85, 0.12, C.gold, 1.7, 0.0, 1.3, 0.04);
    cyl(g, 0.42, 4.6, C.coral, -2.35, 0, -2.05, 'y', 0.32);
    cyl(g, 0.36, 0.4, C.white, -2.35, 3.9, -2.05);
    ball(g, 0.42, C.cloud, -2.2, 5.0, -2.0);
    ball(g, 0.58, C.cloud, -1.65, 5.55, -2.0);
    carton(g, 0.8, -2.2, 0, 1.95);
    carton(g, 0.8, -1.3, 0, 1.95);
  },
  apparel(g) {
    base(g, C.white, 5.6, 4);
    const s = new THREE.Shape();
    s.moveTo(-0.55, 2.0);
    s.quadraticCurveTo(0, 1.45, 0.55, 2.0);
    s.lineTo(1.15, 1.85);
    s.lineTo(2.35, 0.75);
    s.lineTo(1.65, 0.02);
    s.lineTo(1.2, 0.4);
    s.lineTo(1.2, -1.9);
    s.lineTo(-1.2, -1.9);
    s.lineTo(-1.2, 0.4);
    s.lineTo(-1.65, 0.02);
    s.lineTo(-2.35, 0.75);
    s.lineTo(-1.15, 1.85);
    const shirt = extrude(g, s, 0.4, C.coral, 0.14);
    shirt.position.set(-0.1, 2.6, -0.5);
    [0.2, -0.35].forEach((y) => box(g, 2.5, 0.26, 0.74, C.white, -0.1, 2.3 + y, -0.5, 0.05));
    cyl(g, 0.46, 0.14, C.cobalt, 1.75, 0, 1.0);
    cyl(g, 0.36, 0.9, C.gold, 1.75, 0.14, 1.0);
    cyl(g, 0.46, 0.14, C.cobalt, 1.75, 1.04, 1.0);
    tube(g, [[1.45, 0.4, 1.15], [0.9, 0.08, 1.5], [0.1, 0.08, 1.15], [-0.7, 0.08, 1.5], [-1.6, 0.08, 1.2]], 0.05, C.gold);
  },
  distribution(g) {
    base(g, C.cobalt, 7, 4.2);
    box(g, 4.1, 0.24, 1.4, C.navy, -0.8, 0.8, 0, 0.05);
    box(g, 4.1, 2.3, 2.3, C.white, -0.9, 1.12, 0, 0.1);
    box(g, 4.14, 0.5, 2.34, C.coral, -0.9, 1.75, 0, 0.04);
    box(g, 1.6, 1.9, 2.1, C.coral, 2.1, 0.6, 0, 0.26);
    box(g, 0.08, 0.75, 1.7, C.navy, 2.89, 1.5, 0, 0.03);
    box(g, 0.8, 0.7, 0.06, C.navy, 2.2, 1.5, 1.05, 0.03);
    [-2.1, -0.6, 2.0].forEach((x) => [-0.95, 0.95].forEach((z) => {
      cyl(g, 0.55, 0.4, C.navy, x, 0.55, z, 'z');
      cyl(g, 0.24, 0.44, C.cloud, x, 0.55, z, 'z');
    }));
  },
  warehouse(g) {
    base(g, C.sky, 6.4, 5);
    [-2.5, 0.6].forEach((x) => [-1.9, -0.4].forEach((z) => box(g, 0.18, 4.4, 0.18, C.cobalt, x, 0, z, 0.05)));
    [0.3, 1.7, 3.1].forEach((y) => box(g, 3.3, 0.15, 1.75, C.white, -0.95, y, -1.15, 0.05));
    [[-1.75, 0.45], [-0.25, 0.45], [-1.7, 1.85], [-0.2, 1.85], [-1.0, 3.25]].forEach(([x, y]) => carton(g, 1.15, x, y, -1.15));
    box(g, 1.7, 0.75, 1.2, C.coral, 1.0, 0.3, 1.35, 0.2);
    box(g, 0.75, 0.6, 1.1, C.navy, 0.5, 1.0, 1.35, 0.12);
    [[0.35, 0.85], [1.65, 0.85], [0.35, 1.85], [1.65, 1.85]].forEach(([x, z]) => box(g, 0.12, 1.5, 0.12, C.navy, x, 1.0, z, 0.03));
    box(g, 1.55, 0.12, 1.2, C.coral, 1.0, 2.45, 1.35, 0.05);
    [0.95, 1.75].forEach((z) => box(g, 0.13, 2.7, 0.13, C.cloud, 2.0, 0.15, z, 0.03));
    box(g, 1.1, 0.1, 0.9, C.navy, 2.5, 0.75, 1.35, 0.03);
    carton(g, 0.9, 2.6, 0.85, 1.35);
    [0.45, 1.6].forEach((x) => [0.75, 1.95].forEach((z) => cyl(g, 0.32, 0.26, C.navy, x, 0.32, z, 'z')));
  },
  education(g) {
    base(g, C.white, 5.6, 4.6);
    const book = (w, h, d, c, y, turn) => {
      const b = new THREE.Group();
      b.position.y = y;
      b.rotation.y = turn;
      g.add(b);
      box(b, w, h, d, c, 0, 0, 0, 0.1);
      box(b, w - 0.1, h - 0.24, d - 0.1, C.white, 0.09, 0.12, 0.09, 0.03);
    };
    book(3.9, 0.75, 3, C.cobalt, 0, 0.08);
    book(3.5, 0.65, 2.7, C.coral, 0.75, -0.16);
    book(3.2, 0.6, 2.5, C.mint, 1.4, 0.14);
    cyl(g, 0.95, 0.75, C.navy, 0, 2.0, 0, 'y', 0.95);
    const cap = box(g, 2.9, 0.18, 2.9, C.navy, 0, 2.72, 0, 0.06);
    cap.rotation.y = 0.5;
    ball(g, 0.14, C.gold, 0, 2.95, 0);
    tube(g, [[0, 2.96, 0], [0.9, 2.98, 0.75], [1.5, 2.86, 1.2], [1.62, 2.2, 1.3], [1.62, 1.75, 1.3]], 0.05, C.gold);
    cyl(g, 0.15, 0.5, C.gold, 1.62, 1.35, 1.3, 'y', 0.08);
  },
  // Sophia, the assistant. Rendered from the front to public/assets/sophia.webp.
  sophia(g) {
    const hair = '#2b1822';
    const skin = '#eab694';
    const egg = (r, sx, sy, sz, color, x, y, z, options) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), mat(color, options));
      mesh.scale.set(sx, sy, sz);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
      return mesh;
    };
    // Shoulders, blazer and shirt
    egg(1, 1.95, 1.62, 0.95, C.cobalt, 0, -2.95, -0.1);
    egg(1, 0.6, 1.42, 0.74, C.white, 0, -2.62, 0.24);
    [-1, 1].forEach((side) => {
      const lapel = box(g, 0.36, 2.1, 0.12, '#1f3690', side * 0.5, -3.42, 0.78, 0.05);
      lapel.rotation.set(-0.22, side * 0.45, side * 0.3);
    });
    cyl(g, 0.36, 1.0, '#dda482', 0, -1.6, -0.02);
    // Hair behind the head
    egg(1.17, 1.06, 1.06, 0.98, hair, 0, 0.26, -0.2);
    egg(1, 1.12, 1.25, 0.7, hair, 0, -0.55, -0.42);
    [-1, 1].forEach((side) => {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.25, 10, 32), mat(hair));
      lock.position.set(side * 0.94, -0.72, 0.02);
      lock.rotation.z = side * 0.02;
      lock.scale.z = 1.25;
      lock.castShadow = true;
      g.add(lock);
    });
    // Head
    egg(1, 0.93, 1.06, 0.93, skin, 0, 0.12, 0.08);
    // Fringe: a cap of hair, parted to one side
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.12, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.4), mat(hair, { side: THREE.DoubleSide }));
    cap.scale.set(0.98, 1.06, 0.98);
    cap.position.set(0, 0.26, 0.04);
    cap.rotation.set(0.06, 0, -0.26);
    cap.castShadow = true;
    g.add(cap);
    const sweep = new THREE.Mesh(new THREE.SphereGeometry(1.1, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.31), mat(hair, { side: THREE.DoubleSide }));
    sweep.position.set(0, 0.28, 0.06);
    sweep.rotation.set(0.1, 0, 0.5);
    g.add(sweep);
    // Face
    [-0.35, 0.35].forEach((x) => {
      egg(0.13, 0.82, 1.12, 0.45, '#22183a', x, 0.08, 0.93, { roughness: 0.2 });
      egg(0.04, 1, 1, 0.5, '#ffffff', x + 0.045, 0.14, 0.995);
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.026, 10, 24, Math.PI * 0.55), mat(hair));
      brow.position.set(x, 0.2, 0.93);
      brow.rotation.z = Math.PI * 0.225;
      g.add(brow);
      const blush = egg(0.15, 1.1, 0.72, 0.18, '#ef9a86', x * 1.6, -0.24, 0.8, { transparent: true, opacity: 0.55 });
      blush.rotation.y = x * 1.5;
      blush.castShadow = false;
    });
    egg(0.075, 0.9, 0.9, 0.7, '#df9f7e', 0, -0.13, 1.01);
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 12, 32, Math.PI * 0.72), mat('#b8433a'));
    mouth.position.set(0, -0.26, 0.93);
    mouth.rotation.set(0.12, 0, Math.PI * 1.14);
    g.add(mouth);
    // Headset
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.085, 16, 64, Math.PI), mat(C.gold, { roughness: 0.35 }));
    band.position.set(0, 0.2, 0);
    band.scale.y = 1.06;
    band.castShadow = true;
    g.add(band);
    [-1, 1].forEach((side) => {
      cyl(g, 0.3, 0.26, C.gold, side * 1.17, 0.12, 0.06, 'x');
      cyl(g, 0.21, 0.3, C.navy, side * 1.19, 0.12, 0.06, 'x');
    });
    tube(g, [[-1.2, -0.1, 0.14], [-1.12, -0.48, 0.55], [-0.72, -0.66, 0.98], [-0.42, -0.62, 1.1]], 0.036, C.gold);
    ball(g, 0.085, C.navy, -0.4, -0.61, 1.1);
  },
};

// Camera direction per model, as [turn, height] in radians. Everything else is seen from the hero's angle.
export const views = { sophia: [0.16, 0.03] };
