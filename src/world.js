import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mat, mesh, box, cyl, group, at, bake, extrude, shapeFrom, lerp, clamp, smooth, damp } from './kit.js';
import { ROOMS, C } from './rooms.js';
import { HALF, OUT } from './space.js';
import { likoBuilding, avenue, GYM_FLOOR, YAW } from './building.js';
import { layout } from './logo.js';

const TAU = Math.PI * 2, STEP = HALF * 2, N = ROOMS.length, R0 = 4.2 + OUT, R1 = 11.6 + OUT;

// Camera and light for each scroll stop: hero, one per room, finale.
const stop = (o) => ({ yaw: 0, dist: 16.5 + OUT, h: 5.1, ty: 1.42, tz: 6.9 + OUT, need: 9.6, sun: '#fff0dc', sunI: 3.1, sunY: 14, sunX: -9, hemi: 1.05, stack: 0, glow: 0, up: 0.235, ...o });
const STOPS = [
  stop({ yaw: 0.62, dist: 38, h: 20, ty: 1.35, tz: 0, need: 29.8, sun: '#ffd2a0', sunI: 3.4, sunY: 9, sunX: -13 }),
  ...ROOMS.map((_, i) => stop({ yaw: -i * STEP, sunX: -9 + i * 2.9, sunY: 12 + Math.sin((i + 1) / (N + 1) * Math.PI) * 5, sun: ['#ffe2bd', '#fff0dc', '#fff8ee', '#ffe3c8', '#ffb48a', '#fff4e2'][i], up: 0.185, ...({ 1: { sunI: 1.9, hemi: 0.75 }, 3: { sunI: 2.3, hemi: 0.85 }, 4: { sunI: 1.5, hemi: 0.6 } })[i] })),
  stop({ yaw: -(N - 1) * STEP - 0.62, dist: 61, h: 15.6, tall: 54, ty: 1.4, tz: 0, need: 34, sun: '#e9e0ff', sunI: 2.3, sunY: 12, sunX: 7, hemi: 0.75, stack: 1, glow: 1, up: 0.243 })
];

export function createWorld(canvas, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.98;
  const scene = new THREE.Scene();
  const env = new THREE.PMREMGenerator(renderer);
  scene.environment = env.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.38;
  const cam = new THREE.PerspectiveCamera(32, 1, 0.5, 260);

  const hemi = new THREE.HemisphereLight('#fff4ff', '#b98aa6', 1);
  const sun = new THREE.DirectionalLight('#fff', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14.5, right: 14.5, top: 14.5, bottom: -14.5, near: 1, far: 60 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 5;
  scene.add(hemi, sun, sun.target);

  const table = group(); scene.add(table);
  const shell = group();

  /* shell: floors, walls that swoop down toward the open edge, core */
  const sector = (r0, r1, half) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, -half, half, false); s.absarc(0, 0, r0, half, -half, true); return s; };
  const wall = new THREE.Shape();
  wall.moveTo(R0 - 0.2, 0); wall.lineTo(R1 - 0.5, 0); wall.lineTo(R1 - 0.5, 0.35); wall.bezierCurveTo(9.4 + OUT, 0.4, 8.6 + OUT, 1.4, 7.4 + OUT, 3.1); wall.bezierCurveTo(6.7 + OUT, 4.1, 6.1 + OUT, 4.6, 5.1 + OUT, 4.6); wall.lineTo(R0 - 0.2, 4.6);
  ROOMS.forEach((r, i) => {
    const b = group(); b.rotation.y = i * STEP;
    const f = extrude(sector(3 + OUT, R1, STEP / 2), 0.42, mat(r.floor, 0.86)); f.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); f.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); f.position.y = -0.42;
    b.add(f, box(2 * (3.6 + OUT) * Math.tan(HALF) + 0.1, 4.6, 0.12, mat(r.wall, 0.92), 0, 2.3, 3.6 + OUT, 0.01));
    for (const s of [-1, 1]) {
      const w = extrude(wall, 0.09, mat(r.wall, 0.92));
      const a = s * STEP / 2; // radial direction in local space
      w.rotation.y = a - Math.PI / 2;
      const nx = Math.cos(a), nz = -Math.sin(a); // tangent
      const off = s > 0 ? -0.1 : 0.05;
      w.position.set(nx * off, 0, nz * off);
      b.add(w);
    }
    shell.add(b);
  });
  // round roof and round plinth, in the same purple
  shell.add(cyl(6.12, 6.12, 0.24, mat('#3c1662', 0.8), 0, 4.72, 0, 96));
  shell.add(cyl(R1 + 0.25, R1 + 0.25, 0.6, mat('#3c1662', 0.8), 0, -0.63, 0, 96));
  table.add(bake(shell));
  // the roof rises in the same soft curve as the walls, to a peak in the exact middle where the logo stands
  const PEAK = 2.55, crown = group(); crown.position.y = 4.84; table.add(crown);
  {
    const curve = []; for (let i = 0; i <= 56; i++) { const x = i / 56; curve.push(new THREE.Vector2(6.12 - 5.92 * x, PEAK * Math.pow(x, 1.9))); }
    curve.push(new THREE.Vector2(0.1, PEAK + 0.05), new THREE.Vector2(0, PEAK + 0.06));
    crown.add(mesh(new THREE.LatheGeometry(curve, 96), mat('#4a1a82', 0.62)));
  }

  /* the name: raised white letters with a pink glow, as on their own wall. Shown in the closing scene */
  const sign = group(); scene.add(sign);
  const { letters, width } = layout(), white = mat('#fffaf5', 0.5), glow = new THREE.MeshStandardMaterial({ color: '#ff3fa4', emissive: '#ff2d98', emissiveIntensity: 0.9 });
  const lg = group(), lt = [];
  letters.forEach(ps => {
    const cx = (Math.min(...ps.flatMap(p => p.o.map(q => q[0]))) + Math.max(...ps.flatMap(p => p.o.map(q => q[0])))) / 2;
    const g = group();
    for (const p of ps) {
      const sh = o => o?.map(([x, y]) => [x - cx, y]);
      g.add(extrude(shapeFrom(sh(p.o), sh(p.h)), 1.6, white, 0.12));
      const h = extrude(shapeFrom(sh(p.o), sh(p.h)), 0.3, glow, 0.34); h.position.z = -0.6; g.add(h);
    }
    const b = bake(g); b.position.x = cx - width / 2; lt.push(b); lg.add(b);
  });
  sign.add(lg);

  /* the round logo on the roof: a hollow white ring with the purple A standing in the middle. It always faces the
     visitor. The peak lifts it so the whole A is seen against the sky and not against the roof */
  const coin = group(), CR = 2.45; scene.add(coin);
  {
    const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, emissive: '#f6efff', emissiveIntensity: 0.34 }), k = 0.1375 * CR;
    const ring = mesh(new THREE.TorusGeometry(CR, 0.155, 24, 128), white);
    const [A] = letters[0], mid = o => o.map(([x, y]) => [x - 4.275, y - 5]), a = extrude(shapeFrom(mid(A.o), mid(A.h)), 0.4 / k, mat('#4a1a82', 0.6), 0.1);
    a.scale.setScalar(k); a.position.set(0, 0.08 * CR, -0.2);
    const c = group(ring, a); c.position.y = CR + 0.05; c.rotation.x = -0.1;
    coin.add(bake(group(c)));
  }
  /* rooms */
  const rooms = ROOMS.map((r, i) => {
    const room = r.make(); room.group.rotation.y = i * STEP; room.group.position.set(Math.sin(i * STEP) * OUT, 0, Math.cos(i * STEP) * OUT); table.add(room.group);
    room.hit.forEach(h => h.traverse(o => { o.userData.room = i; o.userData.root = h; }));
    const lamp = new THREE.PointLight(['#ff9ad8', '#ff5cf0', '#ff9a70', '#ffc48a', '#ff7a5a', '#ffd9a6'][i], 0, 11, 1.4);
    lamp.position.set(0, 3.6, 7); room.group.add(lamp); room.lamp = lamp; room.base = r.lamp || 0;
    return room;
  });

  /* the rest of the building, only in the closing scene */
  const tower = group(), STREET = -8.4; scene.add(tower);
  tower.add(at(likoBuilding(), 0, 0, -3.4), avenue()); tower.rotation.y = YAW;
  const ground = mesh(new THREE.CircleGeometry(46, 64), new THREE.ShadowMaterial({ opacity: 0.26, color: '#2b0b3a' }), 0, -0.95, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false; scene.add(ground);

  /* state */
  let W = 1, H = 1, S = 1, target = 0, pos = 0, spin = 0, drag = 0, dragV = 0, mx = 0, my = 0, sx = 0, sy = 0, visible = true, t = 0, ratio = Math.min(devicePixelRatio || 1, 1.75), slow = 0, intro = reduced ? 1 : 0;
  const col = new THREE.Color(), col2 = new THREE.Color();
  // S: the height while the browser bar is open. On phones the text is placed by it, so the gym is too: a shrinking bar moves neither
  const small = document.createElement('i'); small.className = 'svh'; document.body.append(small);
  function resize() {
    W = innerWidth; H = innerHeight; S = Math.min(H, small.offsetHeight || H); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); cam.aspect = W / H;
  }
  resize(); addEventListener('resize', resize);

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(x, y) {
    if (!table.visible) return null;
    ndc.set(x / W * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(ndc, cam);
    const near = Math.round(pos) - 1, list = rooms[near] ? rooms[near].hit : rooms.flatMap(r => r.hit);
    const h = ray.intersectObjects(list, true)[0];
    return h && { room: h.object.userData.room, root: h.object.userData.root, hero: !rooms[near] };
  }

  function frame(dt) {
    t += dt;
    pos = reduced ? Math.round(target) : damp(pos, target, 7, dt);
    if (Math.abs(pos - target) < 0.0005) pos = target;
    const i = clamp(Math.floor(pos), 0, STOPS.length - 2), f = clamp(pos - i), A = STOPS[i], B = STOPS[i + 1];
    const k = n => lerp(A[n], B[n], f);
    intro = Math.min(1, intro + dt / 2.2); const io = 1 - Math.pow(1 - intro, 4);
    // idle spin belongs to the wide shots only; it unwinds as you enter a room
    const wide = Math.max(1 - pos, pos - N, 0);
    if (!reduced && wide > 0.95) spin += dt * 0.07; if (wide < 0.02) spin = 0;
    spin = ((spin + Math.PI) % TAU + TAU) % TAU - Math.PI;
    if (!dragging) { drag += dragV * dt; dragV = damp(dragV, 0, 3, dt); if (wide < 0.5) drag = damp(drag, 0, 3.5, dt); }
    table.rotation.y = k('yaw') + (spin + 0) * smooth(wide) + drag + (1 - io) * -2.2;

    const portrait = W / H < 1.15; // matches the stacked layout in app.css
    const mid = Math.sin(f * Math.PI) * (i > 0 && i < N ? 1 : 0); // ease back between rooms
    let d = k('dist') + mid * 4.5, h = k('h') + mid * 1.6;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), span = portrait ? 0.98 : 0.62;
    const fit = Math.max(k('need') / (2 * tan * cam.aspect * span), portrait ? (lerp(A.tall || A.need, B.tall || B.need, f) * 0.8 + 2.4) / tan * lerp(Math.max(1, 770 / S), 1, clamp(pos)) * H / S : 0), z = Math.max(1, fit / (d - k('tz') * 0.35));
    d = k('tz') + (d - k('tz')) * z * lerp(1.35, 1, io); h = k('ty') + (h - k('ty')) * z;
    sx = damp(sx, mx, 3, dt); sy = damp(sy, my, 3, dt);
    const o = reduced ? 0 : 1;
    cam.position.set(sx * 1.3 * o, h - sy * 0.8 * o, d); cam.lookAt(0, k('ty'), k('tz'));
    cam.setViewOffset(W, H, portrait ? 0 : -W * lerp(0.2, 0.2, f), portrait ? H / 2 - S * (0.5 - lerp(A.up, B.up, f)) : -Math.max(0, 112 - H * 0.1), W, H);

    sun.color.copy(col.set(A.sun)).lerp(col2.set(B.sun), f); sun.intensity = k('sunI'); sun.position.set(k('sunX'), k('sunY'), 13);
    hemi.intensity = k('hemi'); const gl = smooth(k('glow')); scene.environmentIntensity = lerp(0.38, 0.12, gl);
    glow.emissiveIntensity = 0.55 + gl * 1.7 + Math.sin(t * 3) * 0.04;
    white.emissive.set('#ffd6f3'); white.emissiveIntensity = gl * 0.55;
    const st = smooth(k('stack')); tower.visible = st > 0.01; ground.visible = !tower.visible;
    tower.position.set(0, STREET - (1 - st) * 26, (1 - st) * -24);
    table.visible = st < 0.3; table.scale.setScalar(Math.max(0.001, 1 - st / 0.3)); // the round gym makes way for the building

    // the coin pops up on the roof; in the closing scene it makes way for the full name
    const up = reduced ? 1 : smooth(clamp(intro * 2 - 0.5)) * (1 + 0.12 * Math.sin(clamp(intro * 2 - 0.5) * Math.PI)), gone = smooth(clamp(st / 0.3));
    coin.visible = gone < 1; coin.scale.setScalar(Math.max(0.001, up * (1 - gone))); coin.position.y = 4.84 + PEAK - 0.06; crown.scale.y = Math.max(0.001, 1 - st); coin.rotation.y = sx * 0.08 + (1 - Math.min(1, up)) * -2.4;
    lg.visible = st > 0.25; lg.scale.setScalar(0.15 * Math.max(0.001, smooth(clamp((st - 0.25) / 0.5))));
    // the name on the glass front of our floor
    sign.scale.setScalar(0.78); sign.position.set(Math.sin(YAW) * -1.55, STREET + GYM_FLOOR + 0.52 - (1 - st) * 26, Math.cos(YAW) * -1.55); sign.rotation.y = YAW;
    lt.forEach((l, n) => { l.position.y = Math.sin(t * 1.4 + n * 0.6) * 0.18 * o; });

    rooms.forEach((r, n) => {
      let a = Math.abs(((n * STEP + table.rotation.y) % TAU + TAU * 1.5) % TAU - Math.PI);
      const front = a < (wide > 0.02 ? 1.9 : STEP * 1.1);
      r.group.visible = front; if (front) r.update(reduced ? t * 0.35 : t, reduced ? dt * 0.5 : dt);
      r.lamp.intensity = lerp(r.base, 60, gl);
    });
    renderer.render(scene, cam);
  }

  let dragging = false, last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const raw = (now - last) / 1000; last = now;
    if (!visible || document.hidden) return;
    // step resolution down on machines that cannot keep up
    if (raw > 0.034 && raw < 0.3) slow++; else slow = Math.max(0, slow - 0.5);
    if (slow > 50 && ratio > 0.8) { ratio = Math.max(0.8, ratio - 0.3); slow = 0; resize(); }
    frame(Math.min(raw, 0.05));
  }
  frame(0.016);
  requestAnimationFrame(loop);

  return {
    rooms, pick, frame, info: renderer.info, get pos() { return pos; },
    go(v) { target = v; }, setVisible(v) { visible = v; },
    pointer(x, y) { mx = x / W * 2 - 1; my = y / H * 2 - 1; },
    dragStart() { dragging = true; dragV = 0; },
    // by touch inside a room, a swipe across the whole screen turns the gym by one room
    dragMove(dx, dt, room) { const r = dx / W * (room ? STEP : 3.6); drag += r; dragV = room ? 0 : r / Math.max(dt, 0.008); },
    dragEnd() { dragging = false; dragV = clamp(dragV, -4, 4); }
  };
}
