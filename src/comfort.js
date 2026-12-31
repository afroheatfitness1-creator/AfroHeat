// The rooms around the training: glam room, massage room, children's room.
// Glam room: from photos and a video of the real one. Massage room: from the massage poster. Children's room: our own design until there are photos.
import * as THREE from 'three';
import { mat, mesh, box, cyl, sph, tor, lathe, rot, group, at, bake, canvasTex, extrude, shapeFrom, damp, lerp, clamp, smooth } from './kit.js';
import { G, steel, black, onSide, wallArt, floor, neon, arch, face, slogan } from './space.js';
import { person, stand, squat, arm, arms, crossLegged } from './people.js';
import { layout } from './logo.js';

const TAU = Math.PI * 2;

/** A soft round light that adds to whatever is behind it. */
let HALO;
function halo(size, color, strength = 1) {
  HALO ??= canvasTex(256, 256, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.18, 'rgba(255,255,255,.42)'); r.addColorStop(.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const m = mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: HALO, color, transparent: true, opacity: strength, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.castShadow = m.receiveShadow = false; return m;
}
/** The arching potted plant that stands in the glam room and on the massage poster. */
function palm(h = 1, pot = '#f6efe9') {
  const g = group(lathe([[0.001, 0], [0.2, 0], [0.25, 0.42], [0.22, 0.43], [0.2, 0.38], [0.001, 0.38]], mat(pot, 0.7))), ms = ['#2f6b45', '#3f8a59', '#24553a'].map(c => mat(c, 0.6, 0, { side: THREE.DoubleSide }));
  for (let i = 0; i < 34; i++) {
    const len = h * (0.55 + (i * 7 % 10) * 0.035), geo = new THREE.PlaneGeometry(0.075, len, 2, 7), p = geo.attributes.position, lean = 0.25 + (i * 3 % 7) * 0.12;
    for (let k = 0; k < p.count; k++) { const u = p.getY(k) / len + 0.5; p.setXYZ(k, p.getX(k) * Math.sin(Math.PI * (0.12 + u * 0.88)) * 1.3, Math.sin(u * 1.9) * len * 0.62 * (1.15 - lean * 0.45), u * u * len * 0.55 + u * lean * len * 0.55 - Math.abs(p.getX(k)) * 0.5); }
    geo.computeVertexNormals(); g.add(at(mesh(geo, ms[i % 3]), 0, 0.38 + (i % 5) * 0.05 * h, 0, i * 2.4));
  }
  return g;
}

/* ---------- glam room ---------- */
const PEACH = '#efbe9f', PEACH_D = '#d99c7c';
/** Two lockers share one door panel, cut in interlocking Ls, with the big numbers side by side. */
function lockers() {
  const g = group(), P = mat(PEACH, 0.7), D = mat('#7c4a3a', 0.9), pairs = 5, W = 3.5, H = 2.35, B = 0.72;
  const front = canvasTex(1400, 940, (c, w, h) => {
    c.fillStyle = PEACH; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a1a1c'; c.lineWidth = 7; const u = w / pairs;
    for (let i = 0; i < pairs; i++) {
      const x = i * u; c.strokeRect(x, 0, u, h);
      c.beginPath(); c.moveTo(x, h * .77); c.lineTo(x + u * .5, h * .77); c.lineTo(x + u * .5, h * .3); c.lineTo(x + u, h * .3); c.stroke();
      c.fillStyle = '#5c545c'; c.fillRect(x + u * .47, h * .34, u * .055, h * .1); c.fillRect(x + u * .47, h * .62, u * .055, h * .1);
      c.fillStyle = '#231a1e'; c.font = face(66); c.textAlign = 'center'; const n = i * 2 + 1; c.fillText(String(n).padStart(2, '0'), x + u * .25, h * .555); c.fillText(String(n + 1).padStart(2, '0'), x + u * .75, h * .555);
    }
  });
  g.add(box(W, H, 0.42, P, 0, B + H / 2, 0, 0.01), box(W, B - 0.06, 0.05, D, 0, B / 2, -0.17, 0.01), box(W, 0.06, 0.42, P, 0, 0.03, 0, 0.01), box(W, 0.045, 0.42, P, 0, B / 2, 0, 0.01));
  for (let i = 0; i <= 10; i++) g.add(box(0.045, B, 0.42, P, -W / 2 + 0.02 + i * (W - 0.04) / 10, B / 2, 0, 0.01));
  for (const [i, y, c] of [[1, 0, '#c9a5ea'], [4, 1, '#2a2430'], [6, 0, '#ff8fb8'], [8, 1, '#f7f0ea']]) for (const s of [-0.05, 0.05]) g.add(box(0.075, 0.09, 0.24, mat(c, 0.7), -W / 2 + (i + .5) * W / 10 + s, 0.11 + y * B / 2, 0.06, 0.03));
  const f = mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: front, roughness: 0.65 }), 0, B + H / 2, 0.215); g.add(f);
  return g;
}
/** The white swan painted on the wall. */
function swan(c, w, h) {
  const X = v => v * w, Y = v => v * h; c.lineCap = c.lineJoin = 'round';
  c.fillStyle = 'rgba(203,84,88,.75)'; for (const [x, y, r] of [[.16, .84, .07], [.27, .92, .05], [.86, .88, .06], [.9, .3, .035], [.12, .34, .03]]) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.ellipse(X(x) + Math.cos(a) * X(r) * .6, Y(y) + Math.sin(a) * X(r) * .6, X(r) * .55, X(r) * .3, a, 0, TAU); } c.fill(); }
  c.fillStyle = '#fff6ee';
  c.beginPath(); c.moveTo(X(.3), Y(.62)); c.bezierCurveTo(X(.3), Y(.9), X(.72), Y(.92), X(.84), Y(.6)); c.bezierCurveTo(X(.9), Y(.46), X(.92), Y(.42), X(.95), Y(.36)); c.bezierCurveTo(X(.7), Y(.36), X(.56), Y(.48), X(.46), Y(.58)); c.closePath(); c.fill();
  c.strokeStyle = '#fff6ee'; c.lineWidth = X(.085); c.beginPath(); c.moveTo(X(.36), Y(.7)); c.bezierCurveTo(X(.2), Y(.52), X(.5), Y(.38), X(.36), Y(.2)); c.bezierCurveTo(X(.31), Y(.13), X(.24), Y(.14), X(.23), Y(.2)); c.stroke();
  c.fillStyle = '#cf4a4f'; c.beginPath(); c.moveTo(X(.2), Y(.17)); c.lineTo(X(.09), Y(.27)); c.lineTo(X(.225), Y(.245)); c.fill();
  c.fillStyle = '#2a1a1c'; c.beginPath(); c.arc(X(.235), Y(.185), X(.011), 0, 7); c.fill();
  c.strokeStyle = '#e0b7a4'; c.lineWidth = X(.009); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(X(.47 + i * .045), Y(.63 + i * .035)); c.quadraticCurveTo(X(.66 + i * .02), Y(.62 + i * .03), X(.88 - i * .02), Y(.45 + i * .055)); c.stroke(); }
}
/** What the mirror sees behind her: the peach room, a door, the round ceiling lights, the swan. */
function glamMirror(c, w, h) {
  c.beginPath(); c.moveTo(0, h); c.lineTo(0, w / 2); c.arc(w / 2, w / 2, w / 2, Math.PI, 0); c.lineTo(w, h); c.closePath(); c.clip();
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#8d6a63'); g.addColorStop(1, '#c79a84'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#a5807a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * .22); c.lineTo(w * .68, h * .38); c.lineTo(0, h * .38); c.fill();
  c.fillStyle = '#d3a48b'; c.beginPath(); c.moveTo(w * .68, h * .38); c.lineTo(w, h * .22); c.lineTo(w, h); c.lineTo(w * .68, h); c.fill();
  c.fillStyle = '#77605f'; c.fillRect(w * .1, h * .55, w * .22, h * .45); c.fillStyle = '#b99a90'; c.fillRect(w * .4, h * .38, w * .2, h * .62);
  c.fillStyle = '#fff4e6'; for (const [x, y, r] of [[.36, .17, .1], [.2, .33, .06]]) { c.beginPath(); c.ellipse(w * x, h * y, w * r, w * r * .28, 0, 0, 7); c.fill(); }
  c.save(); c.translate(w * .98, h * .36); c.scale(-1, 1); swan(c, w * .3, h * .42); c.restore();
}

export function glam() {
  const g = group(), st = group(), P = mat(PEACH, 0.8), L = mat('#f8d5bd', 0.7), D = mat(PEACH_D, 0.75), Y = 1.42, Aw = 1.05, Ah = 1.2;
  st.add(box(4.9, 4.45, 0.1, P, 0, 2.24, 3.7, 0.02), box(4.8, 0.44, 0.78, P, 0, Y - 0.22, 4.06, 0.03));
  for (const [w, d, m, z] of [[Aw + .2, .07, L, 3.74], [Aw + .1, .03, D, 3.81]]) { const o = extrude(arch(w, Ah), d, m); o.position.set(0, Y - 0.02, z); st.add(o); }
  st.add(box(4.8, 0.14, 0.06, mat('#241a20', 0.6), 0, 0.07, 3.78, 0.01), box(4.6, 0.03, 0.05, neon(), 0, Y - 0.46, 3.95, 0.01));
  // hair iron, comb and a few bottles on the counter
  st.add(rot(box(0.62, 0.05, 0.07, black(), -1.55, Y + 0.03, 4.2, 0.02), 0, 0.15), rot(box(0.6, 0.045, 0.06, black(), -1.55, Y + 0.075, 4.2, 0.02), 0, 0.15, 0.06), rot(box(0.42, 0.02, 0.07, black(), 0.05, Y + 0.015, 4.25, 0.008), 0, -0.1));
  [['#ff8fb8', .26], ['#f7f0ea', .2], ['#c9a5ea', .3], ['#f7b733', .17]].forEach(([c, h], i) => st.add(cyl(0.055, 0.055, h, mat(c, 0.35), 1.45 + i * 0.16, Y + h / 2, 3.98 + (i % 2) * 0.12, 18), cyl(0.028, 0.028, 0.06, mat('#c9a765', 0.35, 0.5), 1.45 + i * 0.16, Y + h + 0.03, 3.98 + (i % 2) * 0.12, 12)));
  const rug = mesh(new THREE.PlaneGeometry(3.5, 3.5), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#ead3bb'; c.fillRect(0, 0, w, h); c.fillStyle = '#4c3434'; for (let i = 0; i < 13; i++) c.fillRect(i * w / 13, 0, w / 26, h); }) }), 0.1, 0.03, 6.45); rug.rotation.x = -Math.PI / 2; g.add(rug);
  st.add(box(3.6, 0.02, 3.6, mat('#4c3434', 0.95), 0.1, 0.014, 6.45, 0.005), onSide(lockers(), -1, 6.1, 0, 0.32));
  st.add(at(palm(1.25), -1.55, 0, 4.9), cyl(0.4, 0.42, 0.42, mat('#c98bb5', 0.95), 2.35, 0.24, 6.75, 40), cyl(0.41, 0.41, 0.06, mat('#dba4cc', 0.95), 2.35, 0.47, 6.75, 40), box(0.5, 0.36, 0.26, mat('#2a2430', 0.8), 2.35, 0.68, 6.7, 0.09), rot(tor(0.13, 0.02, black(), 2.35, 0.86, 6.7, Math.PI), 0));
  g.add(bake(st), onSide(wallArt(2.7, 2.7, swan, 0, 0, 0), 1, 5.75, 2.05, 0.1));
  const glass = mesh(new THREE.PlaneGeometry(Aw * 2, Ah + Aw), new THREE.MeshStandardMaterial({ map: canvasTex(840, 900, glamMirror), alphaTest: 0.5, roughness: 0.18, metalness: 0.1, envMapIntensity: 1.3 }), 0, Y + (Ah + Aw) / 2 - 0.02, 3.85); glass.castShadow = false; g.add(glass);
  // purple light under the counter
  const under = mesh(new THREE.PlaneGeometry(4.75, 0.98), new THREE.MeshStandardMaterial({ roughness: 0.8, color: '#2a0a4a', emissive: '#fff', emissiveMap: canvasTex(64, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#a43bff'); q.addColorStop(.5, '#7420d6'); q.addColorStop(1, '#4a1a8c'); c.fillStyle = q; c.fillRect(0, 0, w, h); }), emissiveIntensity: 1.1 }), 0, 0.5, 3.77); under.castShadow = false; g.add(under);
  // round bulbs up both sides and over the arch
  const cy = Y + Ah, R = Aw + 0.52, spots = [[-R, Y + .3], [-R, Y + .78], [-R, cy + .08]];
  for (let i = 1; i < 6; i++) { const a = Math.PI - i * Math.PI / 6; spots.push([Math.cos(a) * R, cy + .1 + Math.sin(a) * (R - .02)]); }
  spots.push([R, cy + .08], [R, Y + .78], [R, Y + .3]);
  const bulbs = spots.map(([x, y]) => { const m = mat('#fff6e8', 0.4, 0, { emissive: '#ffe2b8', emissiveIntensity: 1.4 }), b = sph(0.095, m, x, y, 3.89, 18), h = halo(0.95, '#ffca8a', 0.7); b.castShadow = false; h.position.set(x, y, 3.82); g.add(b, cyl(0.05, 0.05, 0.1, mat('#fff', 0.5), x, y, 3.8, 12), h); g.children.at(-2).rotation.x = Math.PI / 2; return { m, h }; });

  // she checks her hair; a flattened twin of her is the reflection
  const look = { skin: '#8a5a3c', top: '#1f1b26', legs: '#1b161e', shoe: '#1b161e', hair: 'long', hairColor: '#2a1712' };
  const dress = p => p.hips.add(cyl(0.155, 0.275, 0.36, mat('#a9632f', 0.9), 0, -0.1, 0, 30));
  const p = person(look); dress(p); p.root.scale.setScalar(1.38); g.add(p.root);
  const twin = person(look), flat = group(twin.root); dress(twin); for (const q of [twin.l, twin.r]) q.hp.visible = false; twin.root.scale.setScalar(1.12); flat.scale.z = 0.02; flat.position.set(0.3, 0.3, 3.875); g.add(flat); flat.traverse(o => { o.castShadow = false; });
  let show = 1, turn = 0;
  const pose = (q, t, k) => { stand(q); q.torso.rotation.set(0.05, Math.sin(t * .8) * 0.08, 0); q.neck.rotation.set(-0.04, Math.sin(t * .7) * 0.25, Math.sin(t * .9) * 0.08); arm(q, 'l', lerp(-0.9, -0.25, k), lerp(0.75, 0.5, k), lerp(-2.2 + Math.sin(t * 1.6) * 0.15, -1.7, k), -0.3); arm(q, 'r', lerp(-0.45, -1.1, k), lerp(0.2, 0.7, k), lerp(-0.7, -0.5, k)); };
  return {
    group: g, hit: [p.root, glass],
    act() { show = 0; turn = 1; },
    update(t, dt) {
      show = Math.min(1, show + dt / 1.9); turn = Math.max(0, turn - dt / 4.2);
      bulbs.forEach((b, i) => { const on = smooth(clamp(show * 1.7 - i / bulbs.length)); b.m.emissiveIntensity = 0.05 + on * 1.45; b.h.material.opacity = on * 0.72; });
      const k = smooth(Math.min(turn * 4, (1 - turn) * 6)) * (turn > 0 ? 1 : 0), ry = lerp(Math.PI * 0.86, 0.2, k);
      p.root.position.set(1.0, 0.03, 5.65); p.root.rotation.y = ry; twin.root.rotation.y = Math.PI - ry; pose(p, t, k); pose(twin, t, k);
    }
  };
}

/* ---------- massage room ---------- */
const TOWEL = '#3a333f';
/** Warm light on one side, pink on the other, and the words from the poster. */
function softWall(c, w, h) {
  c.fillStyle = '#3a0f33'; c.fillRect(0, 0, w, h);
  for (const [x, y, r, a] of [[.16, .78, .7, '#d9641f'], [.95, .2, .75, '#c01f7e'], [.55, 1.0, .5, '#7d2a3a']]) { const q = c.createRadialGradient(w * x, h * y, 0, w * x, h * y, w * r); q.addColorStop(0, a); q.addColorStop(1, a + '00'); c.fillStyle = q; c.fillRect(0, 0, w, h); }
  c.shadowColor = '#ff3fa4'; c.shadowBlur = w * .025; slogan(c, [[['STRONG WOMEN', '#ff7cc4']], [['SOFTER LIVES', '#ffd9ec']]], w * .17, h * .36, h * .118, w * .62);
}
export function massage() {
  const g = group(), st = group(), T = mat(TOWEL, 1), W = mat('#7a4a34', 0.6), Z = 7.35, X = 0.1;
  const wall = wallArt(4.95, 4.35, softWall, 0, 2.28, 3.72); wall.material.emissive = new THREE.Color('#fff'); wall.material.emissiveMap = wall.material.map; wall.material.emissiveIntensity = 0.32;
  g.add(floor('plank'), wall);
  // the table, dressed in dark towels with the A on the drape
  for (const x of [-1.15, 1.15]) for (const z of [-.34, .34]) st.add(rot(box(0.1, 0.92, 0.1, W, X + x, 0.45, Z + z, 0.02), z * .2, 0, -x * .06));
  st.add(box(2.7, 0.12, 0.92, W, X, 0.86, Z, 0.03), box(2.86, 0.2, 1.04, mat('#5a4f63', 0.8), X, 0.99, Z, 0.09), box(2.0, 0.6, 1.12, T, X - 0.42, 0.82, Z, 0.07), box(2.0, 0.05, 0.03, mat('#ff4fae', 0.8), X - 0.42, 0.6, Z + 0.56, 0.01));
  st.add(cyl(0.12, 0.12, 0.72, T, X + 1.28, 1.17, Z, 20)); st.children.at(-1).rotation.x = Math.PI / 2;
  const a = group(...layout().letters[0].map(q => extrude(shapeFrom(q.o, q.h), 0.4, mat('#efe6f3', 0.8)))); a.scale.setScalar(0.034); a.position.set(X - 0.2, 0.67, Z + 0.56); st.add(a);
  // the low shelf along the wall: rolled towels, oils, candles
  st.add(box(4.3, 0.1, 0.52, W, 0, 1.0, 4.05, 0.02), box(4.3, 0.1, 0.52, W, 0, 0.42, 4.05, 0.02)); for (const x of [-2.1, 0, 2.1]) st.add(box(0.1, 1.0, 0.5, W, x, 0.5, 4.05, 0.02));
  [[-1.65, .6], [-1.35, .6], [-1.5, .82], [.55, .6], [.85, .6], [1.15, .6]].forEach(([x, y], i) => { const r = cyl(0.13, 0.13, 0.42, mat([TOWEL, '#c98bb5', '#efe3ea'][i % 3], 1), x, y, 4.06, 20); r.rotation.x = Math.PI / 2; st.add(r); });
  [['#b8622a', .3], ['#f0dcc6', .22], ['#7a2a55', .26]].forEach(([c, h], i) => st.add(cyl(0.06, 0.065, h, mat(c, 0.25), 0.25 + i * 0.2, 1.05 + h / 2, 4.05, 18), cyl(0.024, 0.024, 0.08, black(), 0.25 + i * 0.2, 1.09 + h, 4.05, 10)));
  // stool with towels and warm stones, plants in the corners
  st.add(cyl(0.4, 0.36, 0.1, W, 2.5, 0.62, 7.0, 32), cyl(0.07, 0.2, 0.58, W, 2.5, 0.3, 7.0, 18), box(0.46, 0.1, 0.36, T, 2.42, 0.73, 7.0, 0.05), box(0.44, 0.1, 0.34, mat('#c98bb5', 1), 2.42, 0.83, 7.0, 0.05));
  [[.13, 0], [.1, .09], [.07, .16]].forEach(([r, y]) => { const s = sph(r, mat('#29242c', 0.35), 2.42, 0.93 + y, 7.0, 18); s.scale.y = 0.45; st.add(s); });
  st.add(at(palm(1.5, '#3a2a35'), 2.45, 0, 5.35), at(palm(1.4, '#3a2a35'), -2.35, 0, 5.2));
  for (const s of [-1, 1]) st.add(onSide(box(3.0, 0.045, 0.045, mat('#ff8ac6', 0.4, 0, { emissive: '#ff2d98', emissiveIntensity: 1.2 }), 0, 0, 0, 0.01), s, 5.9, 0.18, 0.12));
  // candles
  const wax = mat('#ffe3bd', 0.5, 0, { emissive: '#ff9a3c', emissiveIntensity: 0.35 }), flames = [];
  for (const [x, y, z, h, r] of [[-.95, 1.05, 4.1, .3, .09], [-.68, 1.05, 4.16, .18, .1], [-1.9, 1.05, 4.08, .22, .09], [1.25, 1.05, 4.12, .2, .1], [1.5, 1.05, 4.06, .34, .09], [1.8, 1.05, 4.14, .16, .11], [2.72, .68, 7.12, .16, .08], [-2.5, .02, 7.7, .42, .13], [-2.82, .02, 7.45, .26, .13], [-2.2, .02, 7.95, .2, .12]]) {
    st.add(cyl(r, r, h, wax, x, y + h / 2, z, 20), cyl(0.006, 0.006, 0.05, black(), x, y + h + .02, z, 6));
    const f = sph(0.035, mat('#fff0c0', 0.5, 0, { emissive: '#ffb347', emissiveIntensity: 2.2 }), 0, 0.05, 0, 12), h2 = halo(1.0, '#ff9a3c', 0.6); f.scale.set(1, 2.1, 1); f.castShadow = false; h2.position.set(0, 0.06, 0.03);
    const q = at(group(f, h2), x, y + h + .02, z); q.halo = h2; flames.push(q); g.add(q);
  }
  g.add(bake(st));
  // the guest, face down, tucked in to the shoulders
  const p = person({ skin: '#7d4d31', top: '#7a2a55', legs: TOWEL, hair: 'bun', accent: '#ff4fae', sleeves: false, shoe: '#7d4d31' });
  p.root.scale.setScalar(1.35); p.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0))); p.root.position.set(X - 1.2, 1.26, Z); g.add(p.root);
  stand(p); p.l.an.rotation.x = p.r.an.rotation.x = 1.0; p.neck.rotation.set(-0.12, 0.5, 0); arm(p, 'l', -2.5, 0.35, -1.0, -0.5); arm(p, 'r', -2.5, 0.35, -1.0, -0.5);
  const sheet = box(1.62, 0.36, 0.78, T, X - 0.52, 1.24, Z, 0.16), hem = box(0.16, 0.38, 0.8, mat('#c98bb5', 1), X + 0.27, 1.24, Z, 0.07); g.add(sheet, hem);
  // the therapist
  const m = person({ skin: '#5e3823', top: '#1d1a22', legs: '#1d1a22', shoe: '#1d1a22', hair: 'ponytail', accent: '#ff4fae' }); m.root.scale.setScalar(1.38); g.add(m.root);
  let lit = 1;
  return {
    group: g, hit: [p.root, sheet, m.root, ...flames],
    act() { lit = 0; },
    update(t, dt) {
      lit = Math.min(1, lit + dt / 3.4);
      flames.forEach((q, i) => { const on = smooth(clamp(lit * (flames.length + 2) - i - .5)), f = 1 + Math.sin(t * 9 + i * 2.1) * 0.08 + Math.sin(t * 23 + i) * 0.05; q.visible = on > 0.02; q.scale.set(on, on * f, on); q.halo.material.opacity = 0.62 * on * f; });
      const w = Math.sin(t * 1.15), br = Math.sin(t * 1.3) * 0.008; sheet.scale.y = 1 + br; p.torso.position.z = -br;
      stand(m); squat(m, 0.12 + w * 0.05, 0.12); m.root.position.set(X + 0.42 + w * 0.12, 0, Z - 0.88); m.torso.rotation.set(0.52 + w * 0.06, w * 0.1, 0); m.neck.rotation.set(0.25, 0, 0);
      arm(m, 'l', -1.12 - w * 0.14, 0.04, -0.12); arm(m, 'r', -1.12 + w * 0.14, 0.04, -0.12);
    }
  };
}

/* ---------- children's room ---------- */
function rainbow(c, w, h) {
  const x = w * .5, y = h * .72; ['#ee6449', '#f7b733', '#fff1e6', '#ff8fb8', '#a24f88'].forEach((q, i) => { c.strokeStyle = q; c.lineWidth = w * .05; c.beginPath(); c.arc(x, y, w * (.37 - i * .056), Math.PI, 0); c.stroke(); });
  c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); for (const [a, b, r] of [[0, 0, .06], [.07, .012, .045], [-.07, .012, .045]]) { c.moveTo(x + s * w * .26 + a * w + r * w, y + b * w); c.arc(x + s * w * .26 + a * w, y + b * w, r * w, 0, 7); } c.fill(); }
  c.fillStyle = '#7b2b86'; for (const [a, b, r] of [[.07, .16, .018], [.93, .14, .02], [.15, .36, .012], [.88, .38, .013], [.5, .1, .016]]) { c.save(); c.translate(a * w, b * h); c.beginPath(); for (let i = 0; i < 10; i++) { const q = i / 10 * TAU - Math.PI / 2, e = (i % 2 ? .45 : 1) * r * w; c.lineTo(Math.cos(q) * e, Math.sin(q) * e); } c.fill(); c.restore(); }
}
function tent() {
  const g = group(), cloth = mat('#fff1e6', 0.9, 0, { side: THREE.DoubleSide }), pink = mat('#ff8fb8', 0.9, 0, { side: THREE.DoubleSide }), W = mat('#c98a4e', 0.7), R = 0.95, H = 2.0, P = i => { const a = (i + .5) * TAU / 5 + Math.PI / 2 - TAU / 10 * 0; return [Math.cos(a) * R, Math.sin(a) * R]; };
  const tri = (a, b, c, m) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); q.computeVertexNormals(); return mesh(q, m); };
  const top = [0, H, 0], front = i => i === 4; // the open side faces the room
  for (let i = 0; i < 5; i++) {
    const [x, z] = P(i), [u, v] = P(i + 1);
    if (front(i)) { const e = .32; g.add(tri([x, 0, z], [lerp(x, u, e), 0, lerp(z, v, e)], top, pink), tri([lerp(u, x, e), 0, lerp(v, z, e)], [u, 0, v], top, pink)); } else g.add(tri([x, 0, z], [u, 0, v], top, i % 2 ? pink : cloth));
    const L = Math.hypot(R, H) * 1.13, pole = cyl(0.022, 0.022, L, W, 0, 0, 0, 8), dir = new THREE.Vector3(-x, H, -z).normalize(); pole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); pole.position.set(x, 0, z).addScaledVector(dir, L / 2); g.add(pole);
  }
  g.add(cyl(0.7, 0.7, 0.08, mat('#c9a5ea', 1), 0, 0.05, 0, 30)); return g;
}
export function children() {
  const g = group(), st = group(), COL = ['#ee6449', '#f7b733', '#159488', '#a578d8', '#ff8fb8', '#8fb7ea'];
  g.add(wallArt(4.7, 4.2, rainbow, 0, 2.3, 3.72));
  // foam tiles
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 5; j++) if (Math.abs(i) < 3 || j > 0) st.add(box(0.86, 0.05, 0.86, mat(['#f7a79a', '#fff1e6', '#c9a5ea', '#f9cf70'][(i + 3 + j * 2) % 4], 0.95), i * 0.88, 0.03, 5.3 + j * 0.88, 0.02));
  st.add(at(tent(), -1.75, 0.05, 5.3, 0.45));
  // slide: steps at the back, chute to the front right
  const sl = group(), y = mat('#f7b733', 0.45), pl = mat('#a24f88', 0.5);
  sl.add(box(0.7, 0.08, 0.62, pl, 0, 1.1, -0.75, 0.03), rot(box(0.6, 0.06, 1.9, y, 0, 0.6, 0.38, 0.03), 0.52)); for (const s of [-1, 1]) sl.add(rot(box(0.07, 0.2, 1.95, y, s * 0.32, 0.68, 0.38, 0.03), 0.52), box(0.08, 1.75, 0.08, pl, s * 0.32, 0.9, -1.0, 0.03), box(0.08, 1.75, 0.08, pl, s * 0.32, 0.9, -0.5, 0.03), rot(cyl(0.03, 0.03, 0.55, pl, s * 0.32, 1.72, -0.75, 10), Math.PI / 2)); for (let i = 0; i < 3; i++) sl.add(box(0.62, 0.06, 0.2, y, 0, 0.3 + i * 0.28, -1.18, 0.02));
  st.add(at(sl, 2.25, 0.05, 5.75, -0.35));
  // blocks, book box, bean bag
  [[-.62, 0, 0], [-.3, 0, 1], [.02, 0, 2], [-.46, 1, 3], [-.14, 1, 4], [-.3, 2, 5]].forEach(([x, k, c]) => st.add(rot(box(0.29, 0.29, 0.29, mat(COL[c], 0.6), x - .35, 0.2 + k * 0.29, 7.35, 0.03), 0, (k - 1) * .12)));
  const bag = sph(0.52, mat('#a24f88', 0.95), -2.75, 0.36, 7.3, 30); bag.scale.set(1.1, 0.75, 1); const back = sph(0.38, mat('#a24f88', 0.95), -2.95, 0.68, 7.1, 26); st.add(bag, back);
  st.add(box(1.15, 0.5, 0.34, mat('#c98a4e', 0.7), 0.35, 0.3, 4.15, 0.02)); for (let i = 0; i < 9; i++) st.add(rot(box(0.075, 0.42, 0.28, mat(COL[i % 6], 0.7), -0.1 + i * 0.112, 0.66, 4.15, 0.01), 0, 0, (i % 3 - 1) * .05));
  g.add(bake(st));
  // two children: one builds, one plays with the ball
  const kid = (o, s) => { const p = person(o); p.root.scale.setScalar(s); p.head.scale.setScalar(1.42); p.head.position.y = 0.24; g.add(p.root); return p; };
  const a = kid({ skin: '#7a4a2e', top: '#f7b733', legs: '#159488', hair: 'puffs', accent: '#ff8fb8' }, 0.88), b = kid({ skin: '#8b5a3a', top: '#ff8fb8', legs: '#7b2b86', hair: 'curls', shoe: '#fff1e6' }, 0.95);
  const ball = group(sph(0.24, mat('#ee6449', 0.5), 0, 0, 0, 26), rot(tor(0.241, 0.018, mat('#fff1e6', 0.5), 0, 0, 0), Math.PI / 2), tor(0.241, 0.018, mat('#fff1e6', 0.5), 0, 0, 0)); g.add(ball);
  let up = 0;
  return {
    group: g, hit: [ball, a.root, b.root],
    act() { up = 1; },
    update(t, dt) {
      up = Math.max(0, up - dt / 2.4); const T = (1 - up) * 3, k = up > 0 ? Math.abs(Math.sin(T * Math.PI)) * (1 - T / 3.4) * 1.5 : 0;
      a.root.position.set(-1.45, 0.06, 7.75); a.root.rotation.y = 0.75; crossLegged(a); a.torso.rotation.set(0.18, 0, Math.sin(t * 1.4) * .05); a.neck.rotation.set(up > 0 ? -0.35 : 0.12, Math.sin(t * .8) * .25, 0); arm(a, 'l', -1.0 + Math.sin(t * 2) * .15, .1, -.5); arm(a, 'r', -1.2 + Math.sin(t * 2 + 1.4) * .2, .1, -.4);
      const hop = Math.abs(Math.sin(t * 2.6)) * 0.03 + (up > 0 ? Math.abs(Math.sin(T * Math.PI)) * 0.2 * up : 0);
      b.root.position.set(1.05, 0.06 + hop, 7.55); b.root.rotation.y = -0.15 + Math.sin(t * .6) * .12; squat(b, 0.16, 0.14); b.torso.rotation.set(-0.04, 0, 0); b.neck.rotation.set(-0.12 - Math.min(.45, k * .4), 0, 0); arms(b, lerp(-1.15, -2.4, Math.min(1, k)), 0.18, -0.5);
      ball.position.set(1.0, 1.02 + hop + k, 8.02); ball.rotation.set(t * .6 + T * 2, t * .4, 0);
    }
  };
}
