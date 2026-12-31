import * as THREE from 'three';
import { mat, mesh, box, cyl, sph, tor, lathe, rot, group, at, bake, canvasTex, patternTex, extrude, shapeFrom, damp, lerp, clamp, smooth } from './kit.js';
import { G, plate, kettlebell, dumbbell, wallArt, paintFire, paintMural, leafLine, floor, stage, neon, warmSpot, logoSign, mirror, onSide, kettlebellRack, dumbbellTower, smith, smithBar, hackSquat, treadmill, hipMachine, cableMachine, dumbbellRack, bench, wallRack, barbell, stepper, fan, whiteboard, shelves, desk, pendant, sofa, shagRug, glassDoors } from './space.js';
import { glam, massage, children } from './comfort.js';
import { person, stand, squat, arm, arms, handsMid, run, reach, sit } from './people.js';

const C = {
  plum: '#7b2b86', deep: '#3b1246', lav: '#c9a5ea', salmon: '#f7a79a', coral: '#ee6449', teal: '#159488', mint: '#8fdcc4',
  amber: '#f7b733', wood: '#c98a4e', woodD: '#9a5f33', leaf: '#2f8a57', cream: '#fff1e6', ink: '#241629', steel: '#cfc9d6', blue: '#8fb7ea', pink: '#ff8fb8', red: '#d8343f'
};
export { C };
const steel = () => mat(C.steel, 0.28, 0.85);
const black = () => mat('#2a2430', 0.55, 0.2);
const rubber = () => mat('#231d29', 0.92);

/* ---------- shared equipment ---------- */
export function monstera(size, m) {
  const pts = [], N = 90;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2 - Math.PI / 2;
    let r = 0.62 + 0.38 * Math.sin((t + Math.PI / 2) / 2);
    const cut = Math.pow(Math.max(0, Math.sin((t + Math.PI / 2) * 6.5)), 8);
    if (i > 8 && i < N - 8 && Math.abs(i - N / 2) > 5) r *= 1 - 0.42 * cut;
    pts.push([Math.cos(t) * r * 0.8, Math.sin(t) * r + 0.6]);
  }
  const geo = new THREE.ShapeGeometry(shapeFrom(pts), 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -0.35 * x * x - 0.16 * y * y); }
  geo.computeVertexNormals();
  const g = group(mesh(geo, m));
  g.scale.setScalar(size); return g;
}
const leafMats = () => [
  mat(C.leaf, 0.6, 0, { side: THREE.DoubleSide }), mat('#46a86c', 0.6, 0, { side: THREE.DoubleSide }),
  mat('#b48be0', 0.6, 0, { side: THREE.DoubleSide }), mat('#e2b6ee', 0.6, 0, { side: THREE.DoubleSide })
];
export function plant(h = 1, pot = C.cream, seed = 1) {
  const g = group(lathe([[0.001, 0], [0.16, 0], [0.2, 0.08], [0.23, 0.3], [0.2, 0.32], [0.001, 0.3]], mat(pot, 0.8)));
  const ms = leafMats();
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4 + seed, tilt = 0.3 + (i % 4) * 0.2, len = h * (0.95 - (i % 4) * 0.14);
    const s = group(cyl(0.012, 0.016, len, mat('#2b6b42', 0.8), 0, len / 2, 0, 6));
    const l = monstera(0.27 * (0.8 + (i % 3) * 0.2), ms[i % 2]); l.position.y = len; l.rotation.x = -0.9; s.add(l);
    s.position.y = 0.28; s.rotation.set(tilt, a, 0, 'YXZ'); g.add(s);
  }
  return g;
}
const onlyShadow = o => (o.traverse(m => (m.castShadow = false)), o);

/* ---------- rooms: each returns { group, update(t,dt), act(), hit[] } ---------- */

// 0. Strength floor
function strength() {
  const st = group(), g = group(), S = [1.45, 0, 5.75, -0.22], T = [-1.45, 0, 7.45, 0.28 - Math.PI / 2];
  st.add(at(smith(), ...S), at(cableMachine(), -1.7, 0, 4.25, 0.12), at(hackSquat(), 3.05, 0, 7.4, -0.95), at(hipMachine(), -0.5, 0, 5.3, 0.2), at(treadmill(), ...T));
  st.add(onSide(kettlebellRack(), -1, 6.05, 0, 0.42), onSide(mirror(1.75, 1.05, 'fire'), -1, 6.0, 2.3, 0.1), onSide(dumbbellRack(), -1, 8.4, 0, 0.42));
  g.add(floor('foam'), wallArt(4.7, 4.3, paintFire, 0, 2.3, 3.72));

  // she runs on the treadmill; stripes on the belt slide back under her feet
  const p = person({ skin: '#8b5a3a', top: C.lav, legs: '#2b2130', hair: 'ponytail', accent: C.pink });
  p.root.scale.setScalar(1.35); at(p.root, 0, 0.25, 0.12, Math.PI);
  const stripes = [0, 1, 2, 3].map(() => box(0.6, 0.006, 0.035, mat('#5b5262', 0.9), 0, 0.252, 0, 0.002)), tread = at(group(p.root, ...stripes), ...T); g.add(tread);
  // the second woman presses the bar overhead, seated in the smith machine
  const m = person({ skin: '#5e3823', top: C.coral, legs: '#7b2b86', hair: 'bun', accent: '#c0f675' }), bar = smithBar();
  m.root.scale.setScalar(1.35); g.add(at(group(m.root, bar), ...S)); m.root.position.z = -0.06;
  let f = 0, ph = 0, fast = 0, push = 0;
  g.add(bake(st));
  return {
    group: g, hit: [p.root, m.root],
    act(o) { if (o !== m.root) fast = 1; if (o !== p.root) push = 1; },
    update(t, dt) {
      fast = damp(fast, 0, 0.5, dt); push = damp(push, 0, 0.9, dt);
      f += dt * (8.2 + fast * 4.5); run(p, f, 0.9 + fast * 0.2);
      stripes.forEach((q, i) => { q.position.z = ((f * 0.24 + i * 0.5) % 2) - 0.95; });
      ph += dt * (1.6 + push * 3.4);
      const up = smooth((Math.sin(ph) + 1) / 2 * 1.2 - 0.1), y = lerp(0.42, 0.88, up); // hands, in her torso's space
      sit(m, 0.37); m.torso.rotation.set(-0.06, 0, 0); m.neck.rotation.set(-0.05 - up * 0.12, 0, 0);
      for (const [s, k] of [[1, 'l'], [-1, 'r']]) { m[k].hp.rotation.set(-1.45, 0.2 * s, 0); m[k].kn.rotation.set(1.42, 0, 0); reach(m, k, 0.29 * s, y, 0.235, s, -0.9, -0.1); }
      bar.position.y = (m.hips.position.y + y * Math.cos(0.06) + 0.235 * Math.sin(0.06)) * 1.35;
    }
  };
}

// 1. Kickboxing
function kickbox() {
  const g = group(), st = group();
  st.add(box(5.0, 0.05, 3.6, mat('#f9c9b6', 0.9), 0, 0.025, 7.4, 0.02));
  st.add(box(4.6, 0.02, 3.2, mat(C.plum, 0.9), 0, 0.055, 7.4, 0.01));
  // frame the bags hang from
  for (const x of [-2.3, 2.3]) st.add(box(0.14, 4.1, 0.14, mat(C.deep, 0.5), x, 2.05, 5.6), box(0.14, 0.14, 2.4, mat(C.deep, 0.5), x, 4.1, 6.6), rot(box(0.1, 1.6, 0.1, mat(C.deep, 0.5), x, 3.55, 6.1), 0.75));
  st.add(box(4.74, 0.14, 0.14, mat(C.deep, 0.5), 0, 4.1, 5.7), box(4.74, 0.16, 0.16, mat(C.amber, 0.5), 0, 4.1, 7.6));
  // glove shelf
  st.add(box(2.6, 0.06, 0.4, mat(C.cream, 0.8), 0, 1.35, 3.95));
  const glove = c => {
    const q = group(sph(0.13, mat(c, 0.4), 0, 0.13, 0), cyl(0.075, 0.085, 0.13, mat(C.cream, 0.6), 0, 0.02, -0.08, 18), sph(0.055, mat(c, 0.4), 0.11, 0.11, 0.02));
    q.children[0].scale.set(0.9, 1, 1.15); q.children[1].rotation.x = 1.0; return q;
  };
  [-1, -0.7, 0.05, 0.35, 0.95].forEach((x, i) => st.add(at(glove([C.plum, C.plum, C.amber, C.amber, C.teal][i]), x, 1.4, 4.0, 0.3)));
  g.add(bake(st));
  g.add(wallArt(4.8, 4.2, (c, w, h) => {
    [[.2, .98, .62, .13, -.12], [.5, .9, .74, .15, .05], [.8, .98, .62, .13, .14]].forEach(([x, y, L, W, a]) => leafLine(c, x * w, y * h, L * h, W * w, a, '#ffd6ca', 6, 6));
  }, 0, 2.3, 3.72));

  const bags = [];
  const mk = (x, z, c1, c2, len) => {
    const pv = group(); pv.position.set(x, 4.05, z);
    const y = -(4.05 - 0.75 - len / 2);
    pv.add(cyl(0.29, 0.29, len, mat(c1, 0.45), 0, y, 0, 36), cyl(0.294, 0.294, len * 0.2, mat(c2, 0.5), 0, y + len * 0.12, 0, 36), cyl(0.27, 0.29, 0.06, black(), 0, y + len / 2 + 0.03, 0, 36), cyl(0.29, 0.25, 0.06, black(), 0, y - len / 2 - 0.03, 0, 36));
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.78, top = y + len / 2, L = -top;
      const s = cyl(0.014, 0.014, Math.hypot(L, 0.22), steel(), Math.cos(a) * 0.11, top + L / 2, Math.sin(a) * 0.11, 6);
      s.rotation.set(-Math.sin(a) * 0.22 / L, 0, Math.cos(a) * 0.22 / L); pv.add(s);
    }
    const b = { pv, x: 0, z: 0, vx: 0, vz: 0 }; pv.userData.bag = b; bags.push(b); g.add(pv);
  };
  mk(0.45, 7.55, C.red, C.cream, 1.75); mk(-1.55, 5.75, C.amber, C.plum, 1.5); mk(1.65, 5.75, C.teal, C.amber, 1.5);

  const p = person({ skin: '#6b4128', top: '#241629', legs: C.teal, hair: 'braids', accent: C.amber, sleeves: false });
  p.root.scale.setScalar(1.4); at(p.root, -0.95, 0.06, 7.75, Math.PI / 2 - 0.12); g.add(p.root);
  for (const s of ['l', 'r']) { const b = sph(0.088, mat(C.amber, 0.4), 0, -0.05, 0.01); b.scale.set(0.9, 1.15, 1); p[s].hand.add(b, cyl(0.05, 0.055, 0.08, mat(C.cream, 0.6), 0, 0.055, 0, 16)); }
  let q = [], cur = null, idle = 1.2, side = 0;
  const hitBag = (b, vx, vz) => { b.vx += vx; b.vz += vz; };
  return {
    group: g, hit: [...bags.map(b => b.pv), p.root],
    act(obj, dir) {
      const b = obj?.userData.bag;
      if (b && b !== bags[0]) { hitBag(b, (dir?.x ?? 1) * 2.4, (dir?.z ?? -1) * 2.4); return; }
      if (q.length < 6) q.push(1);
    },
    update(t, dt) {
      idle -= dt;
      if (!cur && !q.length && idle < 0) { q.push(0.6, 0.6); idle = 3.4; }
      if (!cur && q.length) { cur = { t: 0, f: q.shift(), s: side++ % 2 ? 'l' : 'r', done: false }; }
      let ext = 0;
      if (cur) {
        cur.t += dt / 0.3; ext = Math.sin(clamp(cur.t) * Math.PI);
        if (cur.t > 0.42 && !cur.done) { cur.done = true; hitBag(bags[0], 1.9 * cur.f, (cur.s === 'l' ? 0.5 : -0.5) * cur.f); this.onHit?.(cur.f === 1); }
      }
      const bob = Math.sin(t * 5) * 0.03;
      squat(p, 0.32 + bob, 0.16);
      p.l.hp.rotation.x -= 0.28; p.r.hp.rotation.x += 0.28; p.l.an.rotation.x += 0.28; p.r.an.rotation.x -= 0.1;
      const s = cur?.s ?? 'l', tw = ext * 0.55 * (s === 'l' ? -1 : 1);
      p.torso.rotation.set(0.14 + ext * 0.08, tw - 0.1, 0);
      for (const k of ['l', 'r']) {
        const e = k === s ? ext : 0;
        arm(p, k, lerp(-0.75, -1.62, e), lerp(0.12, -0.06, e), lerp(-2.15, -0.08, e), -0.15);
      }
      p.neck.rotation.set(-0.05, -tw * 0.8, 0);
      if (cur && cur.t >= 1) cur = null;
      for (const b of bags) {
        for (const k of ['x', 'z']) { const v = 'v' + k; b[v] += (-13 * b[k] - 1.1 * b[v]) * dt; b[k] += b[v] * dt; b[k] = clamp(b[k], -0.42, 0.42); }
        b.pv.rotation.set(-b.z, 0, b.x);
      }
    }
  };
}

// 2. Studio: a group class. The instructor squats on the stage, four women follow her.
/** A real squat: hips travel back, feet stay where they are. s: 0 standing, 1 deep. */
function airSquat(p, s) {
  const a = 0.06 + 1.2 * s, b = 0.06 + 0.56 * s, w = 0.17;
  p.hips.position.set(0, 0.07 + 0.43 * (Math.cos(a) + Math.cos(b)) * Math.cos(w), -0.43 * (Math.sin(a) - Math.sin(b)));
  for (const [k, q] of [[1, p.l], [-1, p.r]]) { q.hp.rotation.set(-a, 0, w * k); q.kn.rotation.set(a + b, 0, 0); q.an.rotation.set(-b, 0, -w * k); }
  p.torso.rotation.set(0.03 + s * 0.6, 0, 0); p.neck.rotation.set(-s * 0.45, 0, 0);
  arms(p, lerp(-0.45, -2.1, s), lerp(0.16, 0.02, s), lerp(-1.75, -0.15, s), 0.2);
}
function studio() {
  const g = group(), st = group(), H = 0.42;
  g.add(floor('speckle'), onlyShadow(stage(H)), at(mirror(3.0, 1.6, 'energy', true), 0, 1.75, 3.76), at(logoSign(2.6, '#4a4152', G.neon), 0, 3.3, 3.72));
  for (const s of [-1, 1]) st.add(onSide(box(3.2, 0.05, 0.05, neon(), 0, 0, 0, 0.01), s, 6.15, 0.55, 0.12));
  st.add(at(dumbbellTower(), -3.4, 0, 6.1, 0.5), at(whiteboard(), 3.6, 0, 6.35, -0.7), at(stepper(), -3.85, 0, 8.2, 0.6), at(stepper('#8d3a9a'), 3.85, 0, 8.3, -0.5));
  const fn = at(fan(), 2.3, H, 4.9, -0.45); g.add(fn);
  const stripe = c => new THREE.MeshStandardMaterial({ roughness: 0.95, map: patternTex(c, ['#fff1e6', '#3b1246', '#fff1e6'], 6, [1, 1]) });
  const mt = (x, y, z, c, a) => { const m = group(box(0.95, 0.035, 1.8, mat(c, 0.95), 0, 0.018, 0, 0.01)); const b = mesh(new THREE.PlaneGeometry(0.86, 0.144), stripe(c), 0, 0.038, 0.78); b.rotation.x = -Math.PI / 2; const b2 = b.clone(); b2.position.z = -0.78; m.add(b, b2); st.add(at(m, x, y, z, a)); };
  // speaker
  const sp = group(box(0.62, 1.15, 0.5, mat(C.deep, 0.6), 0, 0.58, 0, 0.05));
  const cone = rot(cyl(0.21, 0.13, 0.05, mat(C.amber, 0.6), 0, 0.4, 0.25), Math.PI / 2), tw = rot(cyl(0.11, 0.07, 0.04, mat(C.pink, 0.6), 0, 0.86, 0.25), Math.PI / 2);
  sp.add(cone, tw); at(sp, -2.15, H, 4.85, 0.4); g.add(sp);
  // the instructor, facing her class, with a headset
  const put = (o, x, y, z, a) => { const p = person(o); p.root.scale.setScalar(1.35); g.add(at(p.root, x, y, z, a)); return p; };
  const lead = put({ skin: '#7a4a2e', top: '#ee3a12', legs: '#1f1530', hair: 'ponytail', accent: '#c0f675' }, 0, H, 5.0, 0);
  const band = tor(0.128, 0.009, black(), 0, 0.02, 0), mic = rot(cyl(0.006, 0.006, 0.1, black(), 0.085, -0.055, 0.09, 8), 1.2, 0.5); lead.head.add(band, mic, sph(0.018, black(), 0.06, -0.075, 0.125, 10));
  // four women on their mats, facing the stage
  const row = [
    [{ skin: '#a87450', top: C.amber, legs: C.plum, hair: 'bun', accent: C.pink }, -2.35, 6.65, C.salmon],
    [{ skin: '#5e3823', top: C.pink, legs: '#5d2a92', hair: 'afro' }, -0.95, 7.15, C.amber],
    [{ skin: '#8b5a3a', top: '#5edce4', legs: '#264b8a', hair: 'braids', accent: C.amber }, 0.95, 7.15, C.lav],
    [{ skin: '#d6a27c', top: C.lav, legs: C.teal, hair: 'curls', hairColor: '#5b2c1c' }, 2.35, 6.65, C.salmon]
  ].map(([o, x, z, c]) => { const a = Math.PI + Math.atan2(x, z - 5) * 0.6; mt(x, 0, z, c, a); return put(o, x, 0.035, z, a); });
  g.add(bake(st));

  const S = { group: g, hit: [sp, lead.root, ...row.map(p => p.root)], act() { push = 1; } }; // a tap speeds the class up for a moment
  let ph = 0, push = 0; const depth = f => smooth(clamp((Math.sin(f) + 1) / 2 * 1.35 - 0.17, 0, 1));
  S.update = (t, dt) => {
    push = damp(push, 0, 0.6, dt);
    const k = 1 + Math.pow(Math.max(0, Math.sin(ph * 4)), 6) * 0.1; cone.scale.set(k, 1, k); tw.scale.set(k, 1, k);
    fn.spin.rotation.z = -t * 9;
    ph += dt * (1.9 + push * 1.6);
    airSquat(lead, depth(ph)); lead.neck.rotation.y = Math.sin(t * 0.7) * 0.35 * (1 - depth(ph)); // she looks along the row
    row.forEach((p, i) => airSquat(p, depth(ph - 0.22 - (i * 7 % 4) * 0.09) * (0.94 - (i % 2) * 0.08))); // a moment behind her
  };
  return S;
}

export const ROOMS = [
  { make: strength, wall: G.mauve, floor: '#37343b' },
  { make: studio, wall: G.night, floor: '#2b2230', lamp: 26 },
  { make: kickbox, wall: '#f58a72', floor: '#f3b09c' },
  { make: glam, wall: '#efbe9f', floor: '#c98f74', lamp: 12 },
  { make: massage, wall: '#4a1540', floor: '#4a2a26', lamp: 30 },
  { make: children, wall: '#f6a3cb', floor: '#c0f675' }
];
