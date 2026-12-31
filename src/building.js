// Liko Building, modelled after how it looks from the street. Front faces +z, pavement at y 0.
import * as THREE from 'three';
import { mat, mesh, box, cyl, sph, group, at, rot, bake, canvasTex } from './kit.js';

const W = 12.6, D = 7.6, G = 2.1, LOW = 1.75, FLOOR = 1.08, N = 12; // ground, two glass floors, twelve flats floors
export const GYM_FLOOR = G + LOW; // the gym is on the second floor
export const YAW = 0.42; // how the building is turned in the closing scene
const TOP = G + LOW * 2 + FLOOR * N;

const plain = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
function sign(w, h, px, draw) {
  const t = canvasTex(px, Math.round(px * h / w), draw);
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: 1.1, transparent: true, side: THREE.DoubleSide }));
  m.castShadow = false; return m;
}
/** A slab whose front edge swells and dips like the glass floors above the entrance. */
function wave(h, inset, m, y) {
  const s = new THREE.Shape(), X = 3.95 - inset;
  s.moveTo(-X, 1.6); for (let i = 0; i <= 48; i++) { const x = -X + i / 48 * X * 2; s.lineTo(x, -(0.1 + 0.42 * Math.cos(x * 1.62)) + inset); } s.lineTo(X, 1.6);
  const o = mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), m); o.rotation.x = Math.PI / 2; o.position.y = y + h; return o;
}

export function likoBuilding() {
  const g = group(), wall = mat('#f3eaf0', 0.8), shade = mat('#cdbfd2', 0.85), dark = mat('#2b2346', 0.25, 0.2), frame = mat('#4a3f66', 0.6);
  const lit = mat('#ffd9a0', 0.6, 0, { emissive: '#ffb25c', emissiveIntensity: 0.8 }), pink = mat('#a321c9', 0.4, 0, { emissive: '#7d12b0', emissiveIntensity: 0.9 });
  let seed = 3; const glass = () => ((seed = (seed * 73 + 41) % 101) < 24 ? lit : dark);
  const win = (w, h, x, y, z, side) => { const f = group(plain(w + 0.08, h + 0.08, 0.05, frame, 0, 0, 0), plain(w, h, 0.07, glass(), 0, 0, 0), plain(0.04, h, 0.09, frame, 0, 0, 0)); g.add(at(f, x, y, z, side || 0)); };

  // body, two wings, and the recess between them
  g.add(box(W - 0.3, TOP, D - 1.7, shade, 0, TOP / 2, -1.7 - (D - 1.7) / 2, 0.02));
  for (const s of [-1, 1]) g.add(box(2.7, TOP + 0.5, D, wall, s * (W / 2 - 1.35), TOP / 2 + 0.25, -D / 2, 0.03), box(2.9, 0.16, D + 0.15, wall, s * (W / 2 - 1.35), TOP + 0.55, -D / 2, 0.02));
  g.add(box(6.6, 1.0, 2.6, dark, 0, TOP + 0.35, -3.4, 0.02), box(7.2, 0.14, 3.4, wall, 0, TOP + 0.9, -3.4, 0.02));

  for (let i = 0; i < N; i++) {
    const y = G + LOW * 2 + FLOOR * (i + 0.5);
    for (const s of [-1, 1]) {
      win(1.65, 0.6, s * (W / 2 - 1.35), y + 0.05, 0.02);
      win(1.5, 0.66, s * 2.75, y + 0.05, -1.68);
      g.add(box(1.35, 0.42, 1.55, wall, s * 2.95, y - 0.4, -0.95, 0.03)); // balcony
      if (i % 2 === 0) g.add(box(0.95, 0.5, 0.5, frame, s * 1.55, y - 0.3, -1.45, 0.02));
    }
    win(0.8, 0.5, 0, y + 0.05, -1.68); g.add(plain(4, 0.1, 0.08, wall, 0, y - 0.5, -1.68));
    // the long side wall: small windows and balconies toward the back
    win(0.5, 0.42, -W / 2 - 0.02, y, -2.6, -Math.PI / 2); win(1.2, 0.6, W / 2 + 0.02, y, -3.4, Math.PI / 2);
    g.add(box(0.9, 0.36, 1.5, wall, -W / 2 - 0.35, y - 0.36, -D + 0.9, 0.03));
  }

  // the two curved glass floors; the upper one is ours and glows
  for (let i = 0; i < 2; i++) {
    const y = G + LOW * i;
    g.add(wave(0.5, 0, wall, y), wave(LOW - 0.5, 0.14, i ? pink : dark, y + 0.5));
    for (const s of [-1, 1]) win(1.9, 1.05, s * (W / 2 - 1.35), y + 1.05, 0.02);
    for (let k = -5; k <= 5; k++) { const x = k * 0.68; g.add(plain(0.05, LOW - 0.5, 0.06, frame, x, y + 0.5 + (LOW - 0.5) / 2, 0.42 * Math.cos(x * 1.62) - 0.02)); }
  }
  g.add(wave(0.2, 0, wall, G + LOW * 2));
  // street level
  for (const x of [-3.5, -1.2, 1.2, 3.5]) g.add(box(0.45, G, 0.5, wall, x, G / 2, -0.1, 0.03));
  g.add(plain(7, G - 0.4, 0.08, lit, 0, G / 2 - 0.15, -1.6)); for (const s of [-1, 1]) g.add(plain(1.9, 1.2, 0.08, dark, s * (W / 2 - 1.35), 0.95, 0.01));

  const out = group(bake(g));
  // its name stands clear above the roof, behind a map pin, and faces the visitor
  const roof = sign(13.4, 2.5, 1340, (c, w, h) => {
    const x = h * .4, y = h * .37, r = h * .29;
    c.fillStyle = '#f60696'; c.beginPath(); c.arc(x, y, r, Math.PI * .86, Math.PI * .14); c.quadraticCurveTo(x + r * .62, y + r * 1.2, x, h * .97); c.quadraticCurveTo(x - r * .62, y + r * 1.2, x - r * .91, y + r * .43); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * .42, 0, 7); c.fill(); c.textBaseline = 'middle'; c.font = `700 ${h * .64}px "Inter", sans-serif`; c.fillText('Liko Building', h * .84, h * .54, w - h * .9);
  });
  roof.position.set(0, TOP + 3.5, 0.4); roof.rotation.y = -YAW; out.add(roof);
  const gold = sign(11.4, 1.15, 1024, (c, w, h) => { c.textAlign = 'center'; c.fillStyle = '#ffc94a'; c.font = `800 ${h * 0.8}px "Inter", sans-serif`; c.fillText('LIKO LUXURY APARTMENTS', w / 2, h * 0.82, w * 0.98); });
  gold.rotation.set(0, -Math.PI / 2, Math.PI / 2, 'YXZ'); gold.position.set(-W / 2 - 0.03, TOP - 6.2, -4.3); out.add(gold);
  return out;
}

/** A slice of the avenue: pavement, painted kerb, median trees, a yellow taxi. */
export function avenue() {
  const g = group(), pave = mat('#7b5a8f', 0.95), road = mat('#33204a', 0.9), red = mat('#e2563a', 0.8), blk = mat('#2a1c38', 0.8);
  g.add(box(21, 0.5, 18.6, mat('#4a2560', 0.9), 0, -0.45, 0.4, 0.12), box(20.6, 0.14, 11.2, pave, 0, -0.14, -3.2, 0.04), box(20.6, 0.1, 6.9, road, 0, -0.2, 6.05, 0.03));
  for (let i = 0; i < 20; i++) g.add(box(1.0, 0.22, 0.24, i % 2 ? red : blk, -9.8 + i * 1.03, -0.08, 2.55, 0.03));
  for (let i = 0; i < 5; i++) g.add(plain(1.9, 0.02, 0.16, mat('#fff1e6', 0.8), -8 + i * 4, -0.14, 6.1));
  const tree = (x, z, s) => { const t = group(cyl(0.07, 0.1, 1.3, mat('#6b4632', 0.9), 0, 0.6, 0, 8)), a = mat('#2f8a57', 0.85), b = mat('#46a86c', 0.85); [[0, 1.6, 0, 0.62], [0.4, 1.35, 0.1, 0.42], [-0.38, 1.4, -0.1, 0.45], [0.05, 2.1, 0, 0.42]].forEach(([X, Y, Z, r], i) => t.add(sph(r, i % 2 ? b : a, X, Y, Z, 12))); t.scale.setScalar(s); g.add(at(t, x, -0.1, z)); };
  tree(-8.6, 1.6, 1.15); tree(8.7, 1.5, 1.25); tree(-9.2, -5, 1.4); tree(9.3, -5.4, 1.3); 
  const car = (x, z, c, ry) => { const k = group(box(2.5, 0.5, 1.1, mat(c, 0.35, 0.1), 0, 0.45, 0, 0.16), box(1.4, 0.45, 0.96, mat('#2b2346', 0.2, 0.2), -0.1, 0.86, 0, 0.16), box(1.1, 0.06, 0.86, mat(c, 0.35, 0.1), -0.1, 1.09, 0, 0.02)); for (const X of [-0.8, 0.8]) for (const Z of [-0.5, 0.5]) k.add(rot(cyl(0.25, 0.25, 0.16, blk, X, 0.25, Z, 18), Math.PI / 2)); k.add(box(0.05, 0.14, 0.7, mat('#ffd9a0', 0.6, 0, { emissive: '#ffb25c', emissiveIntensity: 1 }), 1.25, 0.5, 0, 0.01)); g.add(at(k, x, -0.14, z, ry)); };
  car(-5.4, 7.6, '#f2b51f', 0); car(6.2, 4.3, '#f4eef6', Math.PI);
  g.add(cyl(0.06, 0.08, 5.2, mat('#159488', 0.5), -9.9, 2.5, 2.0, 10), box(1.2, 0.08, 0.16, mat('#159488', 0.5), -9.4, 5.1, 2.0, 0.02));
  return bake(g);
}
