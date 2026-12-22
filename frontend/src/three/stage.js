// Runs the hero animation: one renderer, one camera, Sophia with her threads, and whichever industry
// scene is chosen. Scenes are built the first time they are shown and then kept.
//
// To stay smooth on ordinary laptops the stage watches its own frame time and lowers sharpness, then
// frame rate. It stops completely when it is off screen, in a hidden tab or paused.
import * as THREE from 'three';
import { C, bake, ball, createRenderer, live, spool, tube } from './kit.js';
import { EVENT_SECONDS, builders } from './scenes.js';

const AZIMUTH = 0.7;
const HOME = new THREE.Vector3(-1.4, 7, -4.2);
const LEVELS = [
  { ratio: 1.5, fps: 60 },
  { ratio: 1, fps: 60 },
  { ratio: 1, fps: 30 },
  { ratio: 0.75, fps: 24 },
];

export function createStage(canvas, { scene: first = 'garments', onLabels, onPhase, reducedMotion = false }) {
  const { renderer, scene, environment } = createRenderer(canvas);
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 120);
  const center = new THREE.Vector3(-0.6, 1.4, 1.7);
  camera.position.set(
    center.x + Math.sin(AZIMUTH) * Math.cos(0.56) * 50,
    center.y + Math.sin(0.56) * 50,
    center.z + Math.cos(AZIMUTH) * Math.cos(0.56) * 50,
  );
  camera.lookAt(center);

  const sophia = spool(scene, 1.18);
  sophia.group.position.copy(HOME);

  const sets = {};
  let current = null;
  let clock = 0;
  let event = null; // { t, phase }
  let entrance = 1;
  let width = 1;
  let height = 1;
  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };

  function build(id) {
    const root = new THREE.Group();
    const world = live(new THREE.Group());
    root.add(world);
    scene.add(root);
    const set = builders[id](world);
    set.root = root;
    set.beads = set.threads.map((to, i) => {
      const from = new THREE.Vector3(HOME.x, HOME.y - 0.5, HOME.z);
      const end = new THREE.Vector3(...to);
      const middle = from.clone().lerp(end, 0.5);
      middle.y = Math.max(from.y, end.y) - 0.6 + from.distanceTo(end) * 0.08;
      const curve = new THREE.QuadraticBezierCurve3(from, middle, end);
      tube(world, curve, 0.035, C.gold).castShadow = false;
      ball(world, 0.1, C.gold, ...to);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: C.white }));
      world.add(bead);
      return { curve, bead, offset: i * 0.37 };
    });
    bake(world);
    set.clock = 0;
    for (let i = 0; i < 600; i++) {
      set.clock += 1 / 30;
      set.update(1 / 30, set.clock, { active: false, t: 0 });
    }
    return set;
  }

  function phase(name) {
    if (!event || event.phase === name) return;
    event.phase = name;
    onPhase?.(name);
  }

  function finish(silent) {
    if (!event) return;
    current.end();
    if (!silent) phase('running');
    event = null;
  }

  function step(dt) {
    clock += dt;
    current.clock += dt;
    if (event) {
      event.t += dt;
      if (event.t > 1.4) phase('rerouted');
      if (event.t > 3.2) phase('notified');
      if (event.t >= EVENT_SECONDS) finish();
    }
    current.update(dt, current.clock, event ? { active: true, t: event.t } : { active: false, t: 0 });

    entrance = Math.min(1, entrance + dt * 2.2);
    const settle = 1 - (1 - entrance) ** 3;
    current.root.scale.setScalar(0.92 + 0.08 * settle);
    current.root.position.y = -1.2 * (1 - settle);

    const glance = event ? { x: -0.15, y: -0.14 } : { x: pointer.x * 0.55, y: -pointer.y * 0.12 };
    look.x += (glance.x - look.x) * Math.min(1, dt * 5);
    look.y += (glance.y - look.y) * Math.min(1, dt * 5);
    sophia.group.position.y = HOME.y + Math.sin(clock * 1.5) * 0.1;
    sophia.group.rotation.set(0.14, AZIMUTH + look.x, Math.sin(clock * 1.1) * 0.03);
    sophia.face.position.y = look.y;
    const blink = clock % 3.7 < 0.13 ? 0.1 : 1;
    sophia.eyes.forEach((eye) => {
      eye.scale.y = blink;
    });

    current.beads.forEach(({ curve, bead, offset }, i) => {
      const alert = event && i === current.alert;
      const run = clock * (alert ? 1.1 : 0.36) + offset;
      // Status travels up to Sophia, then instructions travel back down.
      const inbound = Math.floor(run) % 2 === 0;
      curve.getPoint(inbound ? 1 - (run % 1) : run % 1, bead.position);
      bead.material.color.set(alert ? C.coral : inbound ? C.white : C.mint);
      bead.scale.setScalar(alert ? 1.7 : 1);
    });
  }

  const v = new THREE.Vector3();
  let odd = false;
  function draw() {
    odd = !odd;
    if (odd || !running) renderer.shadowMap.needsUpdate = true; // shadows at half the frame rate
    renderer.render(scene, camera);
    onLabels?.(current.labels.map(({ at }) => {
      v.set(...at).project(camera);
      return [Math.round(((v.x + 1) / 2) * width), Math.round(((1 - v.y) / 2) * height)];
    }));
  }

  let level = 0;
  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LEVELS[level].ratio));
    renderer.setSize(width, height, false);
    const units = Math.max(26 / width, 21 / height);
    camera.left = (-width * units) / 2;
    camera.right = (width * units) / 2;
    camera.top = (height * units) / 2;
    camera.bottom = (-height * units) / 2;
    camera.updateProjectionMatrix();
    draw();
  }

  function show(id) {
    if (sets[id] && sets[id] === current) return;
    finish(true);
    if (current) current.root.visible = false;
    sets[id] ||= build(id);
    current = sets[id];
    current.root.visible = true;
    entrance = reducedMotion || !running ? 1 : 0;
    step(0.001);
    draw();
  }

  /* Loop */
  let frame = 0;
  let last = 0;
  let running = false;
  let inView = false;
  let paused = reducedMotion;
  let samples = 0;
  let slow = 0;

  function loop(now) {
    frame = requestAnimationFrame(loop);
    const gap = now - last;
    if (gap < 1000 / LEVELS[level].fps - 4) return;
    last = now;
    // Every 45 frames, step down a level if most of them were late.
    samples += 1;
    if (gap > (1000 / LEVELS[level].fps) * 1.7) slow += 1;
    if (samples === 45) {
      if (slow > 22 && level < LEVELS.length - 1) {
        level += 1;
        resize();
      }
      samples = 0;
      slow = 0;
    }
    step(Math.min(0.06, gap / 1000));
    draw();
  }

  function sync() {
    const next = inView && !paused && !document.hidden;
    if (next === running) return;
    running = next;
    cancelAnimationFrame(frame);
    if (running) {
      last = performance.now();
      samples = 0;
      slow = 0;
      frame = requestAnimationFrame(loop);
    }
  }

  show(first);
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const viewObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  viewObserver.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  resize();

  return {
    show,
    trigger() {
      if (event) return false;
      event = { t: 0, phase: '' };
      current.begin();
      phase('stopped');
      if (paused) {
        // Motion is off: show the handled state, then the recovered one.
        for (let i = 0; i < 120; i++) step(1 / 30);
        draw();
        window.setTimeout(() => {
          while (event) step(1 / 30);
          draw();
        }, 5000);
      }
      return true;
    },
    labels: () => current.labels.map(({ text, alert }) => ({ text, alert })),
    setPaused(next) {
      paused = next;
      sync();
    },
    point(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    advance(seconds) {
      for (let t = 0; t < seconds; t += 1 / 30) step(1 / 30);
      draw();
    },
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, level }),
    dispose() {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      environment.dispose();
      renderer.dispose();
    },
  };
}
