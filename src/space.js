// Pieces of the real gym at Liko Building, modelled from photos of the space.
import * as THREE from 'three';
import { mat, mesh, box, cyl, sph, tor, lathe, rot, group, at, bake, canvasTex, extrude, shapeFrom } from './kit.js';
import { layout } from './logo.js';

export const G = { mauve: '#8a4d7c', mauveD: '#5e2f56', night: '#35123d', lilac: '#dcc7ea', white: '#f7eff8', lime: '#d6e052', neon: '#e23cff', charcoal: '#29262c' };
export const steel = () => mat('#cfc9d6', 0.28, 0.85);
export const black = () => mat('#2a2730', 0.5, 0.2);
export const pad = () => mat('#1f1c22', 0.75);
export const face = px => `900 ${px}px "Anybody Variable", sans-serif`;

export const HALF = Math.PI / 6; // half the angle of one room: six rooms make the circle
export const OUT = 1.4; // rooms sit this much further from the middle, so each keeps its width
const K0 = Math.cos(Math.PI / 5);
/** Hang something on a side wall. side: -1 left, 1 right. r: how far along the wall, the bigger the closer to the viewer. */
export function onSide(o, side, r, y, off = 0.12) {
  if (side > 0) off += 0.18; // the right-hand wall is built on the room side of the line
  const S = Math.sin(HALF), K = Math.cos(HALF);
  r = (K0 * r + OUT) / K;
  return at(o, side * (S * r - K * off), y, K * r + S * off - OUT, side * (HALF - Math.PI / 2));
}

/* ---------- paint ---------- */
export function wallArt(w, h, draw, x, y, z, px = 1024) {
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(px, Math.round(px * h / w), draw), roughness: 0.9, transparent: true }), x, y, z);
  m.castShadow = false; return m;
}
function leafPath(c, L, W) {
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(W * 1.25, -L * 0.12, W * 1.05, -L * 0.72, 0, -L);
  c.bezierCurveTo(-W * 1.05, -L * 0.72, -W * 1.25, -L * 0.12, 0, 0);
}
function veins(c, L, W, n, each) {
  for (let i = 1; i < n; i++) for (const s of [-1, 1]) {
    const y = -L * i / n * 0.92;
    c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(s * W * 0.55, y - L * 0.03, s * W * 1.05, y - L * 0.2); each(i);
  }
}
/** One painted leaf. ang in radians, 0 points up. */
export function leaf(c, x, y, L, W, ang, [dark, base, light]) {
  c.save(); c.translate(x, y); c.rotate(ang);
  leafPath(c, L, W);
  const g = c.createLinearGradient(-W, 0, W, 0);
  g.addColorStop(0, light); g.addColorStop(0.3, base); g.addColorStop(0.5, dark); g.addColorStop(0.72, base); g.addColorStop(1, light);
  c.shadowColor = 'rgba(40,12,42,.55)'; c.shadowBlur = L * 0.07; c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
  c.clip(); c.lineCap = 'round';
  veins(c, L, W, 11, () => { c.globalAlpha = 0.45; c.strokeStyle = dark; c.lineWidth = L * 0.022; c.stroke(); });
  c.translate(0, -L * 0.018);
  veins(c, L, W, 11, () => { c.globalAlpha = 0.6; c.strokeStyle = light; c.lineWidth = L * 0.009; c.stroke(); });
  c.globalAlpha = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L); c.strokeStyle = light; c.lineWidth = L * 0.02; c.stroke();
  c.restore();
}
export function leafLine(c, x, y, L, W, ang, color, lw, n = 8) {
  c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round';
  leafPath(c, L, W); c.stroke(); c.clip(); veins(c, L, W, n, () => c.stroke()); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L); c.stroke();
  c.restore();
}
const MAUVE = ['#7a3b6c', '#b06f9f', '#dba4cc'], PLUM = ['#4f2349', '#84457a', '#b678a6'], BLUSH = ['#c790b0', '#f0d3e2', '#fff3f6'], OLIVE = ['#4d5c24', '#83913f', '#b9c26c'], MOSS = ['#38481f', '#667a35', '#94a553'];
/** The tropical wall beside the rack. */
export function paintMural(c, w, h) {
  c.fillStyle = '#5b3a4c'; c.fillRect(0, 0, w, h);
  const u = w / 100, v = h / 100;
  [[8, 40, 46, 12, -0.5, MOSS], [92, 42, 50, 13, 0.35, OLIVE], [72, 26, 40, 12, 0.7, OLIVE], [30, 30, 40, 13, -0.7, OLIVE], [12, 102, 48, 12, -0.25, OLIVE], [40, 106, 40, 13, 0.1, MOSS], [98, 104, 50, 13, -0.3, MOSS],
    [6, 74, 50, 13, 0.15, MAUVE], [36, 44, 52, 18, -0.35, PLUM], [66, 46, 58, 21, 0.42, MAUVE], [98, 70, 52, 17, -0.2, PLUM], [24, 92, 48, 14, -0.1, BLUSH], [56, 36, 32, 8, 0.12, OLIVE],
    [48, 74, 58, 16, -0.12, BLUSH], [18, 84, 36, 10, 0.5, MAUVE], [78, 104, 62, 22, -0.75, MAUVE], [66, 108, 40, 13, -0.5, PLUM], [90, 112, 36, 12, 0.35, BLUSH], [6, 110, 34, 12, 0.5, OLIVE], [60, 112, 30, 10, 0.3, BLUSH]
  ].forEach(([x, y, L, W, a, p]) => leaf(c, x * u, y * v, L * v, W * u, a, p));
  for (let i = 0; i < 70; i++) { // the little blossoms in the corner
    const a = i * 2.4, r = Math.sqrt(i / 70), x = (82 + Math.cos(a) * 17 * r) * u, y = (96 + Math.sin(a) * 6 * r) * v;
    c.fillStyle = i % 3 ? '#e9c3dd' : '#fff1f7'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.57 + i) * u * 0.9, y + Math.sin(k * 1.57 + i) * u * 0.9, u * 0.85, 0, 7); c.fill(); }
  }
}
/** Leaning block capitals, like the painted slogan. lines: [[text, colour], ...] each. */
export function slogan(c, lines, x, y, size, max) {
  c.save(); c.font = face(size); c.textAlign = 'left';
  const wide = Math.max(...lines.map(l => l.reduce((s, [t]) => s + c.measureText(t).width, 0))), k = max / wide;
  lines.forEach((l, i) => {
    c.save(); c.translate(x, y + i * size * 1.12); c.transform(k, 0, -0.17, 1, 0, 0); let at = 0;
    for (const [t, col] of l) { c.fillStyle = col; c.fillText(t, at, 0); at += c.measureText(t).width; }
    c.restore();
  });
  c.restore();
}
const FIRE = [[['HERE, WE ', '#f3edf5'], ['BUILD', G.lime], [' THE FIRE', '#f3edf5'], ['.', G.lime]], [['OUTSIDE, WE BURN ', '#f3edf5'], ['BRIGHT.', G.lime]]];
export function paintFire(c, w, h) {
  const line = 'rgba(226,180,220,.6)', lw = w * 0.0028;
  [[0.1, 1.04, 0.42, 0.1, -0.25], [0.24, 1.06, 0.38, 0.1, 0.35], [0.4, 1.08, 0.42, 0.1, -0.15], [0.55, 1.08, 0.4, 0.1, 0.3]].forEach(([x, y, L, W, a]) => leafLine(c, x * w, y * h, L * h, W * w, a, line, lw));
  [[0.72, 1.06, 0.42, 0.1, -0.5, PLUM], [1.0, 0.9, 0.58, 0.12, -0.5, MAUVE], [0.86, 1.08, 0.46, 0.13, 0.1, MAUVE], [1.02, 1.1, 0.4, 0.12, -0.2, PLUM]].forEach(([x, y, L, W, a, p]) => leaf(c, x * w, y * h, L * h, W * w, a, p));
  slogan(c, FIRE, w * 0.09, h * 0.265, h * 0.092, w * 0.82);
}
const reflectFire = (c, w, h) => {
  c.fillStyle = '#7b4870'; c.fillRect(0, 0, w, h); c.fillStyle = '#dcc7ea'; c.fillRect(0, 0, w * 0.2, h); c.fillStyle = '#4a2145'; c.fillRect(0, 0, w, h * 0.12);
  leaf(c, w * 0.42, h * 1.05, h * 0.6, w * 0.1, -0.2, MAUVE); leaf(c, w * 0.3, h * 1.08, h * 0.45, w * 0.09, -0.6, PLUM);
  c.translate(w, 0); c.scale(-1, 1); slogan(c, FIRE, w * 0.04, h * 0.4, h * 0.13, w * 0.62);
};
/** What the studio mirror sees: the arch and "Main character energy" on the far wall, backwards. */
const reflectEnergy = (c, w, h) => {
  c.fillStyle = '#55284f'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#c9b0dc'; c.fillRect(w * 0.72, 0, w * 0.28, h); c.fillStyle = '#a27fc4'; c.fillRect(w * 0.9, 0, w * 0.1, h);
  c.fillStyle = '#8d76a0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.1); c.lineTo(w * 0.72, h * 0.17); c.lineTo(0, h * 0.1); c.fill();
  c.fillStyle = '#231a28'; c.fillRect(0, h * 0.86, w, h * 0.14);
  c.strokeStyle = '#a07ab4'; c.lineWidth = w * 0.045; c.beginPath(); c.arc(w * 0.35, h * 0.86, w * 0.29, Math.PI, 0); c.stroke();
  for (let i = 0; i < 9; i++) leaf(c, w * 0.1, h * 0.46, h * 0.2, w * 0.014, i * 0.7, ['#cdb2d6', '#e6d3ec', '#fff']);
  c.save(); c.translate(w * 0.7, 0); c.scale(-1, 1); c.textAlign = 'center'; c.font = face(h * 0.13); c.fillStyle = '#efe6f3';
  c.fillText('MAIN', w * 0.35, h * 0.46); c.fillText('CHARACTER', w * 0.35, h * 0.6, w * 0.44); c.fillStyle = G.lime; c.fillText('ENERGY', w * 0.35, h * 0.74); c.restore();
  const cols = ['#d8343f', '#3566c9', '#2a2730']; for (let i = 0; i < 9; i++) { c.fillStyle = cols[i % 3]; c.fillRect(w * 0.77, h * (0.36 + i * 0.053), w * 0.055, h * 0.032); }
};

/* ---------- floors ---------- */
const TILE = {
  foam: () => canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#37343b'; c.fillRect(0, 0, w, w); c.strokeStyle = '#1b191e'; c.lineWidth = 5;
    for (const flip of [0, 1]) { c.beginPath(); for (let i = 0; i <= 32; i++) { const a = i * 16, b = 8 + (Math.floor(i / 2) % 2) * 12; flip ? c.lineTo(b, a) : c.lineTo(a, b); } c.stroke(); }
  }, [0.62, 0.62]),
  speckle: () => canvasTex(512, 512, (c, w) => { c.fillStyle = '#2b2230'; c.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { c.fillStyle = ['#a14a72', '#6d4a7c', '#4b3a52'][i % 3]; c.fillRect((i * 197.3) % w, (i * 331.7) % w, 3, 3); } }, [0.6, 0.6]),
  plank: () => canvasTex(512, 512, (c, w) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#4a2a26', '#54302a', '#442622', '#5a352d'][i % 4]; c.fillRect(0, i * w / 8, w, w / 8); c.fillStyle = '#2c1716'; c.fillRect(0, i * w / 8, w, 4); c.fillRect((i * 197) % w, i * w / 8, 4, w / 8); } }, [0.5, 0.5]),
  marble: () => canvasTex(512, 512, (c, w) => { c.fillStyle = '#f0e0d0'; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(255,250,242,.55)'; c.beginPath(); c.ellipse(w * .4, w * .5, w * .4, w * .18, 0.6, 0, 7); c.fill(); c.strokeStyle = '#cdb7a6'; c.lineWidth = 5; c.strokeRect(0, 0, w, w); }, [0.7, 0.7])
};
const wedge = (r0, r1, half = HALF - 0.012) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, -half, half, false); s.absarc(0, 0, r0, half, -half, true); return s; };
export function floor(kind) {
  const m = mesh(new THREE.ShapeGeometry(wedge(3.9 + OUT, 11.55 + OUT), 40), new THREE.MeshStandardMaterial({ map: TILE[kind](), roughness: kind === 'marble' ? 0.22 : 0.92 }));
  m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); m.position.set(0, 0.008, -OUT); m.castShadow = false; return m;
}
/** The raised step at the front of the studio. */
export function stage(h) {
  const g = group(), f = extrude(wedge(3.7 + OUT, 5.9 + OUT, HALF - 0.03), h, new THREE.MeshStandardMaterial({ map: TILE.speckle(), roughness: 0.92 }));
  f.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); f.position.z = -OUT; g.add(f); return g;
}

/* ---------- light ---------- */
const neonMat = () => mat('#ff9dfb', 0.4, 0, { emissive: G.neon, emissiveIntensity: 1.7 });
let NEON; export const neon = () => (NEON ??= neonMat());
function glowPlane(w, h, draw, z, strength = 1) {
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(768, Math.round(768 * h / w), draw), transparent: true, opacity: strength, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 0, z);
  m.castShadow = m.receiveShadow = false; return m;
}
export function warmSpot(w, h) {
  return glowPlane(w, h, (c, W, H) => { const r = c.createRadialGradient(W / 2, H * .35, 0, W / 2, H * .45, H * .6); r.addColorStop(0, 'rgba(255,190,130,.55)'); r.addColorStop(1, 'rgba(255,170,120,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H); }, 0.01);
}

/* ---------- wordmark ---------- */
function drawLogo(c, x, y, w) {
  const { letters, width } = layout(), k = w / width, p = pts => pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * k, y + (10 - b) * k));
  for (const q of letters.flat()) { c.beginPath(); p(q.o); c.closePath(); if (q.h) { p(q.h); c.closePath(); } c.fill('evenodd'); }
}
let LABEL;
export function label(w) { // the white decal on the machines
  LABEL ??= new THREE.MeshStandardMaterial({ map: canvasTex(512, 88, (c, W) => { c.fillStyle = '#fff'; drawLogo(c, 8, 6, W - 16); }), alphaTest: 0.5, roughness: 0.6 });
  return mesh(new THREE.PlaneGeometry(w, w * 88 / 512), LABEL);
}
export function logoSign(w, color, lit) {
  const { letters, width } = layout(), g = group(), m = mat(color, 0.6);
  for (const p of letters.flat()) g.add(extrude(shapeFrom(p.o, p.h), 0.9, m));
  const b = bake(g), k = w / width; b.scale.setScalar(k); b.position.set(-w / 2, -5 * k, 0.05);
  const out = group(b);
  if (lit) {
    const H = w * 0.42;
    out.add(glowPlane(w * 1.25, H, (c, W, h) => {
      const lw = W / 1.25, y = h / 2 - 5 * lw / width; c.fillStyle = lit; c.shadowColor = lit;
      for (const b of [70, 34, 12]) { c.shadowBlur = b; drawLogo(c, (W - lw) / 2, y, lw); }
    }, 0.02));
  }
  return out;
}

/* ---------- mirrors ---------- */
export function mirror(w, h, scene, lit) {
  const g = group(), draw = scene === 'fire' ? reflectFire : reflectEnergy;
  g.add(box(w + 0.3, h + 0.3, 0.07, mat('#231f27', 0.5), 0, 0, 0, 0.01), box(w + 0.22, h + 0.22, 0.06, mat('#dcd6e2', 0.5), 0, 0, 0.03, 0.01), box(w + 0.03, h + 0.03, 0.06, mat('#231f27', 0.5), 0, 0, 0.045, 0.01));
  const gl = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(1024, Math.round(1024 * h / w), draw), roughness: 0.12, metalness: 0.15, envMapIntensity: 1.5 }), 0, 0, 0.08);
  g.add(gl);
  if (lit) {
    const W = w + 0.34, H = h + 0.34;
    for (const s of [-1, 1]) g.add(box(W, 0.035, 0.04, neon(), 0, s * H / 2, 0, 0.01), box(0.035, H, 0.04, neon(), s * W / 2, 0, 0, 0.01));
    g.add(glowPlane(w + 1.5, h + 1.5, (c, cw, ch) => { const m = cw * 0.55 / (w + 1.5); c.strokeStyle = G.neon; c.shadowColor = G.neon; c.lineWidth = 8; for (const b of [90, 50, 25]) { c.shadowBlur = b; c.strokeRect(m, m, cw - 2 * m, ch - 2 * m); } }, -0.03));
  }
  return g;
}

/* ---------- weights ---------- */
export function plate(r, w, color) {
  const g = group(rot(cyl(r, r, w, mat(color, 0.55), 0, 0, 0, 40), 0, 0, Math.PI / 2));
  g.add(rot(cyl(r * 0.72, r * 0.72, w + 0.012, mat(color, 0.8), 0, 0, 0, 40), 0, 0, Math.PI / 2));
  g.add(rot(cyl(r * 0.22, r * 0.22, w + 0.03, steel(), 0, 0, 0, 24), 0, 0, Math.PI / 2));
  return g;
}
export function kettlebell(s, color) {
  const body = mat(color, 0.6), g = group(sph(0.12, body, 0, 0.115, 0), rot(tor(0.075, 0.021, mat('#2a2730', 0.6), 0, 0.25, 0, Math.PI), 0, 0, 0));
  for (const x of [-0.07, 0.07]) g.add(rot(cyl(0.02, 0.026, 0.09, body, x, 0.21, 0, 12), 0, 0, -x * 2));
  g.scale.setScalar(s); return g;
}
export function dumbbell(color, s = 1) {
  const g = group(rot(cyl(0.014, 0.014, 0.2, steel(), 0, 0, 0, 10), 0, 0, Math.PI / 2));
  for (const x of [-0.1, 0.1]) g.add(rot(cyl(0.055, 0.055, 0.08, mat(color, 0.5), x, 0, 0, 6), 0, 0, Math.PI / 2));
  g.scale.setScalar(s); return g;
}
export function kettlebellRack() {
  const g = group(), R = '#e8402f', B = '#2352b8', K = '#2a2730';
  [[0.42, 0.12, [R, B, K, B], 1.5], [1.0, -0.1, [B, R, B, B], 1.2]].forEach(([y, z, cs, s]) => {
    g.add(box(2.0, 0.05, 0.36, black(), 0, y, z, 0.01)); cs.forEach((c, i) => g.add(at(kettlebell(s, c), -0.72 + i * 0.48, y + 0.025, z)));
  });
  for (const x of [-0.92, 0.92]) g.add(rot(box(0.08, 1.05, 0.1, black(), x, 0.5, -0.05), -0.2), box(0.08, 0.06, 0.6, black(), x, 0.03, 0.05));
  return g;
}
export function dumbbellTower() {
  const g = group(cyl(0.28, 0.32, 0.06, black(), 0, 0.03, 0), box(0.1, 1.75, 0.1, black(), 0, 0.9, 0));
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) g.add(at(dumbbell(['#d8343f', '#2352b8', '#2a2730', '#d8343f', '#e4608f', '#2352b8', '#2a2730'][i], 1.35 - i * 0.05), 0, 0.3 + i * 0.22, s * 0.12));
  return g;
}

/* ---------- machines (built facing +z) ---------- */
export function smith() {
  const g = group(), k = black();
  for (const s of [-1, 1]) {
    const x = s * 0.85;
    g.add(box(0.1, 2.9, 0.12, k, x, 1.5, 0.35, 0.015), rot(box(0.1, 3.0, 0.5, k, x, 1.48, -0.38, 0.1), 0.13), box(0.11, 0.1, 1.75, k, x, 0.06, 0.05, 0.02), box(0.1, 0.1, 0.8, k, x, 2.94, 0.02, 0.02));
    g.add(cyl(0.022, 0.022, 2.75, steel(), s * 0.72, 1.45, 0.22, 12));
    for (let i = 0; i < 9; i++) g.add(rot(cyl(0.018, 0.018, 0.08, steel(), s * 0.93, 0.5 + i * 0.25, 0.35, 8), 0, 0, Math.PI / 2));
    g.add(at(plate(0.32, 0.06, '#1f9440'), s * 0.96, 1.05, -0.4), at(plate(0.33, 0.07, '#ff8fb8'), s * 1.04, 1.05, -0.4), at(plate(0.35, 0.1, '#c4202c'), s * 0.99, 0.4, -0.45), at(plate(0.14, 0.04, '#a02530'), s * 0.94, 1.75, -0.36));
  }
  g.add(box(1.8, 0.16, 0.08, k, 0, 2.86, 0.36, 0.015), box(1.7, 0.08, 0.08, k, 0, 0.1, -0.75, 0.02));
  g.add(at(label(0.75), 0, 2.86, 0.405));
  // the seat for shoulder presses
  g.add(box(0.46, 0.12, 0.5, pad(), 0, 0.52, 0.04, 0.04), rot(box(0.42, 0.86, 0.11, pad(), 0, 0.98, -0.27, 0.04), -0.1), box(0.1, 0.46, 0.1, k, 0, 0.26, -0.02, 0.02), box(0.5, 0.07, 0.1, k, 0, 0.05, 0.3, 0.02), box(0.1, 0.07, 0.9, k, 0, 0.05, -0.1, 0.02));
  return g;
}
/** The bar that slides on the smith machine's rails; its height is set by whoever is lifting. */
export function smithBar() {
  const g = group(rot(cyl(0.022, 0.022, 2.5, steel(), 0, 0, 0.24, 14), 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) g.add(box(0.08, 0.2, 0.1, black(), s * 0.72, 0, 0.22, 0.02), at(plate(0.34, 0.07, '#92aede'), s * 1.08, 0, 0.24));
  return g;
}
export function hackSquat() {
  const g = group(), k = black(), T = -0.717;
  for (const s of [-1, 1]) {
    g.add(box(0.1, 0.1, 2.5, k, s * 0.46, 0.06, 0.1, 0.02), rot(box(0.12, 2.65, 0.16, k, s * 0.46, 1.15, 0.02, 0.02), T), box(0.1, 1.9, 0.12, k, s * 0.46, 1.0, -0.85, 0.02));
    g.add(rot(cyl(0.02, 0.02, 2.3, steel(), s * 0.34, 1.2, 0.1, 10), T), box(0.2, 0.14, 0.34, pad(), s * 0.2, 1.85, -0.2, 0.06));
    [['#a14fc0', 0.96, 0.66], ['#b5d64c', 0.96, 0.58], ['#f6b51f', 0.38, 0.74], ['#24477f', 0.38, 0.66], ['#f29a2b', 0.38, 0.58]].forEach(([c, y, x]) => g.add(at(plate(0.33, 0.07, c), s * x, y, -0.86)));
    const l = label(0.6); l.position.set(s * 0.525, 1.15, 0.02); l.rotation.set(0, s * Math.PI / 2, 0); l.rotateZ(s * (Math.PI / 2 + T)); g.add(l);
  }
  g.add(rot(cyl(0.035, 0.035, 1.9, steel(), 0, 1.95, -0.85, 14), 0, 0, Math.PI / 2), rot(box(0.56, 1.25, 0.13, pad(), 0, 1.25, 0.08, 0.05), T), rot(box(0.56, 0.36, 0.13, pad(), 0, 0.62, 0.62, 0.05), T));
  g.add(rot(box(0.85, 1.1, 0.12, pad(), 0, 0.78, 1.42, 0.05), 0.55), box(0.1, 0.5, 0.1, k, 0, 0.26, 1.32, 0.02), box(0.9, 0.08, 0.1, k, 0, 0.06, 1.32, 0.02), box(0.06, 0.2, 0.08, mat('#f6c81f', 0.5), 0.08, 0.38, 1.36, 0.01));
  return g;
}
export function selector() {
  const g = group(), k = black(), frost = mat('#c3bdcb', 0.25, 0.1);
  g.add(box(0.72, 2.2, 0.34, k, 0, 1.12, -0.1, 0.1), box(0.52, 1.6, 0.03, frost, 0, 1.05, 0.08, 0.01), box(0.46, 0.2, 0.02, mat('#4a4452', 0.6), 0, 2.02, 0.08, 0.01));
  for (const x of [-0.14, 0.14]) g.add(cyl(0.012, 0.012, 1.6, steel(), x, 1.05, 0.1, 8));
  g.add(box(0.1, 0.1, 1.4, k, 0.62, 0.06, 0.3, 0.02), box(0.8, 0.08, 0.1, k, 0.35, 0.06, 0.3, 0.02), box(0.42, 0.12, 0.44, pad(), 0.62, 0.62, 0.35, 0.05), rot(box(0.4, 0.75, 0.12, pad(), 0.62, 1.05, 0.05, 0.05), -0.18), box(0.08, 0.55, 0.08, k, 0.62, 0.32, 0.3), rot(cyl(0.09, 0.09, 0.5, pad(), 0.62, 0.32, 0.85, 18), 0, 0, Math.PI / 2));
  const l = label(0.6); l.position.set(0.365, 1.45, -0.1); l.rotation.y = Math.PI / 2; l.rotateZ(Math.PI / 2); g.add(l);
  return g;
}
/** Treadmill: you run toward -z, the console end. */
export function treadmill() {
  const g = group(), k = black();
  g.add(box(0.98, 0.2, 2.3, k, 0, 0.13, 0, 0.05), box(0.66, 0.02, 2.1, mat('#141216', 0.95), 0, 0.24, 0.05, 0.004), box(0.9, 0.24, 0.42, mat(G.mauve, 0.6), 0, 0.27, -1.0, 0.09));
  for (const s of [-1, 1]) g.add(box(0.1, 0.03, 2.1, steel(), s * 0.4, 0.245, 0.05, 0.01), rot(box(0.1, 1.55, 0.12, k, s * 0.47, 0.98, -0.95, 0.03), -0.14), rot(box(0.07, 0.07, 0.8, pad(), s * 0.47, 1.36, -0.72, 0.03), 0.12));
  g.add(rot(box(1.02, 0.46, 0.09, k, 0, 1.82, -1.05, 0.04), -0.35), rot(box(0.6, 0.3, 0.02, mat('#5a2b72', 0.3, 0, { emissive: '#b54bd6', emissiveIntensity: 0.9 }), 0, 1.83, -0.995, 0.01), -0.35), rot(cyl(0.03, 0.03, 0.94, pad(), 0, 1.44, -0.86, 12), 0, 0, Math.PI / 2));
  return g;
}
/** Seated hip abduction and adduction, facing +z. */
export function hipMachine() {
  const g = group(), k = black();
  g.add(box(0.62, 1.9, 0.36, k, 0, 0.97, -0.95, 0.08), box(0.44, 1.35, 0.03, mat('#c3bdcb', 0.25, 0.1), 0, 0.95, -0.76, 0.01), box(0.12, 0.1, 1.9, k, 0, 0.07, 0.1, 0.02), box(0.9, 0.08, 0.12, k, 0, 0.06, 0.95, 0.02), box(0.12, 0.5, 0.12, k, 0, 0.32, 0, 0.02));
  g.add(box(0.5, 0.14, 0.56, pad(), 0, 0.64, 0.02, 0.05), rot(box(0.48, 0.92, 0.13, pad(), 0, 1.14, -0.34, 0.05), -0.22));
  for (const s of [-1, 1]) {
    g.add(rot(box(0.08, 0.08, 0.95, k, s * 0.3, 0.5, 0.5, 0.02), 0, s * 0.42), rot(box(0.1, 0.24, 0.42, mat(G.mauve, 0.8), s * 0.5, 0.78, 0.66, 0.05), 0, s * 0.42), rot(box(0.18, 0.05, 0.3, k, s * 0.52, 0.24, 0.98, 0.02), 0, s * 0.42), box(0.05, 0.3, 0.05, k, s * 0.5, 0.64, 0.7, 0.01));
    g.add(rot(cyl(0.025, 0.025, 0.34, steel(), s * 0.34, 0.74, 0.02, 10), Math.PI / 2));
  }
  g.add(at(label(0.5), 0, 1.78, -0.76)); return g;
}
/** Cable machine: two towers, two stacks, a handle on each side. */
export function cableMachine() {
  const g = group(), k = black(), frost = mat('#c3bdcb', 0.25, 0.1);
  for (const s of [-1, 1]) {
    const x = s * 0.92;
    g.add(box(0.36, 2.75, 0.34, k, x, 1.4, -0.1, 0.05), box(0.24, 1.5, 0.03, frost, x, 0.95, 0.08, 0.01), box(0.5, 0.08, 0.8, k, x, 0.05, 0.08, 0.02), cyl(0.024, 0.024, 2.4, steel(), s * 0.62, 1.4, 0.05, 12), box(0.14, 0.2, 0.16, mat(G.mauve, 0.6), s * 0.62, 1.95, 0.07, 0.03), rot(cyl(0.07, 0.07, 0.04, steel(), s * 0.54, 1.95, 0.17, 20), 0, 0, Math.PI / 2));
    g.add(rot(cyl(0.008, 0.008, 0.66, k, s * 0.5, 1.63, 0.23, 6), -0.12, 0, s * 0.12), rot(cyl(0.02, 0.02, 0.17, pad(), s * 0.46, 1.24, 0.27, 10), 0, 0, Math.PI / 2));
    for (let i = 0; i < 9; i++) g.add(box(0.22, 0.012, 0.01, k, x, 0.32 + i * 0.14, 0.098, 0.002));
  }
  g.add(box(2.2, 0.2, 0.22, k, 0, 2.74, -0.05, 0.03), rot(cyl(0.028, 0.028, 1.3, steel(), 0, 2.45, 0.2, 12), 0, 0, Math.PI / 2), at(label(0.8), 0, 2.74, 0.075)); return g;
}
/** Two tiers of dumbbells, light on top. */
export function dumbbellRack() {
  const g = group(), k = black(), c = ['#e4608f', '#8a4d7c', '#2352b8', '#d8343f', '#2a2730'];
  for (const [y, z, s] of [[0.9, -0.12, 1.45], [0.42, 0.12, 1.9]]) {
    g.add(rot(box(2.1, 0.05, 0.34, k, 0, y, z, 0.01), 0.2));
    for (let i = 0; i < 6; i++) g.add(rot(at(dumbbell(c[(i + (s > 1.5 ? 2 : 0)) % 5], s), -0.86 + i * 0.345, y + 0.1, z + 0.01), 0.2, Math.PI / 2));
  }
  for (const x of [-0.98, 0.98]) g.add(rot(box(0.08, 1.1, 0.1, k, x, 0.52, -0.05), -0.2), box(0.08, 0.06, 0.66, k, x, 0.03, 0.05)); return g;
}
export function bench() {
  const g = group(), k = black();
  g.add(box(0.36, 0.1, 1.05, pad(), 0, 0.58, -0.25, 0.04), box(0.36, 0.1, 0.42, pad(), 0, 0.57, 0.55, 0.04), box(0.08, 0.08, 1.4, k, 0, 0.42, 0.05, 0.02), rot(box(0.08, 0.5, 0.08, k, 0, 0.24, 0.72, 0.02), -0.25), rot(box(0.08, 0.5, 0.08, k, 0, 0.24, -0.6, 0.02), 0.25), box(0.6, 0.07, 0.1, k, 0, 0.04, 0.8, 0.02), box(0.5, 0.07, 0.1, k, 0, 0.04, -0.68, 0.02));
  return g;
}
export function wallRack() { // bolted to the wall, open side to the room
  const g = group(), k = black();
  for (const s of [-1, 1]) {
    const x = s * 0.72;
    g.add(box(0.12, 3.1, 0.12, k, x, 1.55, 0.9, 0.012), box(0.07, 0.07, 1.0, k, x, 2.95, 0.4), box(0.07, 0.07, 1.0, k, x, 2.6, 0.4), box(0.07, 0.36, 0.07, k, x, 2.78, 0.35), box(0.12, 0.6, 0.05, k, x, 2.78, -0.06), box(0.1, 0.16, 0.85, k, x, 1.05, 1.35, 0.02), box(0.09, 0.2, 0.05, k, x, 1.18, 1.77, 0.01), box(0.09, 0.09, 0.22, k, x, 1.75, 1.04, 0.02), box(0.09, 0.2, 0.05, k, x, 1.82, 1.15, 0.01));
    for (let i = 0; i < 12; i++) g.add(rot(cyl(0.022, 0.022, 0.13, mat('#8f8a98', 0.5), x, 0.35 + i * 0.22, 0.9, 8), Math.PI / 2));
  }
  for (const [y, z] of [[2.95, 0.9], [2.62, 0.9], [2.8, 1.25]]) g.add(rot(cyl(0.028, 0.028, 1.44, k, 0, y, z, 12), 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) g.add(rot(box(0.05, 0.05, 0.42, k, s * 0.71, 2.87, 1.07), 0.4));
  return g;
}
export function barbell(len, color) { return group(rot(cyl(0.018, 0.018, len, color ? mat(color, 0.5) : steel(), 0, 0.04, 0, 10), 0, 0, Math.PI / 2), ...[-1, 1].map(s => rot(cyl(0.032, 0.032, len * 0.18, steel(), s * len * 0.41, 0.04, 0, 12), 0, 0, Math.PI / 2))); }
export function trapBar() {
  const g = group(), s = steel(), pts = [[-0.65, 0], [-0.32, 0.34], [0.32, 0.34], [0.65, 0], [0.32, -0.34], [-0.32, -0.34]];
  pts.forEach((p, i) => { const q = pts[(i + 1) % 6], dx = q[0] - p[0], dz = q[1] - p[1], c = cyl(0.024, 0.024, Math.hypot(dx, dz) + 0.03, s, (p[0] + q[0]) / 2, 0.05, (p[1] + q[1]) / 2, 10); c.rotation.set(0, -Math.atan2(dz, dx), Math.PI / 2, 'YXZ'); g.add(c); });
  for (const x of [-1, 1]) g.add(rot(cyl(0.045, 0.045, 0.4, s, x * 0.84, 0.05, 0, 14), 0, 0, Math.PI / 2), rot(cyl(0.02, 0.02, 0.3, s, x * 0.33, 0.2, 0, 10), Math.PI / 2), ...[-0.15, 0.15].map(z => cyl(0.018, 0.018, 0.15, s, x * 0.33, 0.13, z, 8)));
  return g;
}
export function stepper(color = '#159488') {
  return group(box(0.95, 0.07, 0.34, mat(color, 0.8), 0, 0.19, 0), box(0.97, 0.03, 0.36, mat('#ff8fb8', 0.8), 0, 0.145, 0), box(0.22, 0.12, 0.34, black(), -0.34, 0.06, 0), box(0.22, 0.12, 0.34, black(), 0.34, 0.06, 0));
}

/* ---------- studio kit ---------- */
export function fan() {
  const g = group(cyl(0.3, 0.33, 0.05, black(), 0, 0.03, 0), cyl(0.025, 0.03, 1.75, black(), 0, 0.9, 0, 12)), head = group(), spin = group();
  for (const [r, z] of [[0.42, 0.1], [0.42, -0.04], [0.3, 0.14], [0.17, 0.15]]) head.add(tor(r, 0.011, black(), 0, 0, z));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI, b = box(0.84, 0.01, 0.01, black(), 0, 0, 0.14, 0.004); b.rotation.z = a; head.add(b); }
  head.add(rot(cyl(0.1, 0.12, 0.2, black(), 0, 0, -0.14), Math.PI / 2), rot(cyl(0.05, 0.05, 0.03, steel(), 0, 0, 0.16), Math.PI / 2));
  const cage = bake(head); cage.position.set(0, 1.9, 0);
  for (let i = 0; i < 3; i++) { const b = box(0.2, 0.32, 0.015, mat('#5f8f9c', 0.4), 0, 0.2, 0, 0.007); const h = group(b); b.rotation.y = 0.45; h.rotation.z = i * Math.PI * 2 / 3; spin.add(h); }
  spin.position.set(0, 1.9, 0.04);
  const out = group(bake(g), cage, spin); out.spin = spin; return out;
}
export function whiteboard() {
  const g = group(rot(box(0.95, 1.3, 0.04, mat('#e9e4ee', 0.5), 0, 0.72, 0, 0.01), -0.16));
  const t = mesh(new THREE.PlaneGeometry(0.88, 1.22), new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasTex(352, 488, (c, w, h) => { c.fillStyle = '#fdfbff'; c.fillRect(0, 0, w, h); c.fillStyle = '#c42a4e'; c.font = '600 44px "Segoe Print", "Bradley Hand", cursive'; ['1. Squats', '2. Plank jacks', '3. Step ups', '4. Wall sit'].forEach((s, i) => c.fillText(s, 26, 90 + i * 98, w - 50)); }) }), 0, 0.725, 0.025);
  t.rotation.x = -0.16; g.add(t); return g;
}

/* ---------- reception ---------- */
export const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.absarc(0, h, w, 0, Math.PI); s.lineTo(-w, 0); return s; };
export function facePot(s = 1, k = 0) {
  const m = mat('#26222a', 0.4), g = group(lathe([[0.001, 0], [0.1, 0], [0.14, 0.12], [0.15, 0.32], [0.13, 0.32], [0.001, 0.29]], m, 0, 0, 0, 24));
  const hi = mat('#57505f', 0.4), eye = x => { const e = sph(0.03, hi, x, 0.2, 0.135, 12); e.scale.set(1, 0.45, 0.5); return e; };
  const mouth = sph(0.026, hi, 0, 0.08, 0.125, 12); mouth.scale.set(k % 2 ? 0.8 : 1.3, k % 2 ? 1 : 0.45, 0.5);
  g.add(eye(-0.055), eye(0.055), box(0.028, 0.11, 0.05, hi, 0, 0.155, 0.145, 0.01), mouth);
  const dry = mat('#c9a05c', 0.95), tan = mat('#e2c58c', 0.95);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(i / 22); g.add(sph(0.03 + (i % 3) * 0.008, i % 2 ? dry : tan, Math.cos(a) * r, 0.42 + 0.1 * (1 - r * 4) + (i % 4) * 0.02, Math.sin(a) * r, 7)); }
  g.scale.setScalar(s); return g;
}
export function shelves() {
  const g = group(), M = mat(G.mauve, 0.8), D = mat(G.mauveD, 0.85), W = mat(G.white, 0.7), z = 3.7;
  g.add(box(4.28, 4.3, 0.06, W, 0, 2.2, z, 0.01));
  const niche = (x, w, h, ys) => {
    const o = extrude(arch(w + 0.05, h), 0.06, M), i = extrude(arch(w - 0.02, h), 0.03, D); o.position.set(x, 0.3, z + 0.03); i.position.set(x, 0.33, z + 0.075); g.add(o, i);
    for (const y of ys) g.add(box(w * 2, 0.05, 0.3, M, x, y, z + 0.18, 0.01));
  };
  niche(-1.32, 0.52, 2.55, [1.2, 1.85, 2.5]); niche(1.32, 0.62, 2.5, [1.2, 1.85, 2.5]);
  g.add(box(0.72, 4.3, 0.06, D, 0, 2.2, z + 0.03, 0.01)); for (const x of [-0.38, 0.38]) g.add(box(0.05, 4.3, 0.26, M, x, 2.2, z + 0.14, 0.01));
  for (const y of [1.95, 2.65, 3.35]) g.add(box(0.72, 0.05, 0.26, M, 0, y, z + 0.14, 0.01));
  const ring = mesh(new THREE.TorusGeometry(0.32, 0.05, 12, 40), M, 0, 1.45, z + 0.24); g.add(ring);
  // books, pots, juices
  const book = ['#1f8f9c', '#e8604c', '#f6ead9', '#2f4fa0', '#e9b23a', '#f3e9f5', '#c23a4a'];
  [[-1.7, 1.875, 6], [-1.7, 1.225, 4], [-1.15, 1.225, 3]].forEach(([x, y, n]) => { for (let i = 0; i < n; i++) { const h = 0.27 + (i * 5 % 3) * 0.035; g.add(box(0.055, h, 0.2, mat(book[(i + n) % 7], 0.8), x + i * 0.065, y + h / 2, z + 0.18, 0.008)); } });
  [[1.05, 2.53, 1.15, 0], [1.55, 2.53, 1.3, 1], [1.4, 1.88, 1.1, 0], [1.2, 1.23, 1.15, 1], [0, 2.68, 0.9, 0], [-1.3, 2.53, 1.0, 1]].forEach(([x, y, s, k]) => g.add(at(facePot(s, k), x, y, z + 0.2)));
  [[0.86, 1.88, 2], [1.62, 1.23, 3]].forEach(([x, y, n], q) => { for (let i = 0; i < n; i++) g.add(cyl(0.036, 0.036, 0.2, mat(['#c93a2e', '#f08a2c', '#7fae3c'][(i + q) % 3], 0.3), x + i * 0.09, y + 0.1, z + 0.22, 14), cyl(0.02, 0.022, 0.06, mat('#fff', 0.5), x + i * 0.09, y + 0.23, z + 0.22, 12)); });
  return g;
}
/** The figure-eight desk with the light under its lip. */
export function desk() {
  const g = group(), M = mat(G.mauve, 0.7), W = mat('#fffafc', 0.55);
  for (const [x, z, r] of [[-0.72, 0.1, 0.82], [0.62, -0.12, 0.64]]) g.add(cyl(r + 0.02, r + 0.02, 0.16, M, x, 0.08, z, 56), cyl(r, r, 0.8, W, x, 0.55, z, 56), cyl(r + 0.05, r + 0.05, 0.04, neon(), x, 0.95, z, 56), cyl(r + 0.13, r + 0.13, 0.3, M, x, 1.1, z, 56), cyl(r - 0.05, r - 0.05, 0.02, mat(G.mauveD, 0.9), x, 1.255, z, 56));
  g.add(box(0.62, 0.16, 0.46, mat('#d9d5de', 0.5), -0.8, 1.34, 0.05, 0.03), box(0.6, 0.03, 0.44, mat('#8f8a98', 0.5), -0.8, 1.43, 0.05, 0.01));
  g.add(box(0.36, 0.02, 0.26, black(), 0.62, 1.28, -0.05, 0.005), rot(box(0.36, 0.25, 0.02, black(), 0.62, 1.4, 0.1, 0.005), 0.25));
  return g;
}
export function pendant() { // long loop lamp
  const m = mat('#fff', 0.4, 0, { emissive: '#fff3e2', emissiveIntensity: 0.9 }), g = group(), L = 0.62, R = 0.24;
  for (const s of [-1, 1]) { const t = mesh(new THREE.TorusGeometry(R, 0.045, 12, 28, Math.PI), m, s * L, 0, 0); t.rotation.set(Math.PI / 2, 0, -s * Math.PI / 2); g.add(t, rot(cyl(0.045, 0.045, L * 2, m, 0, 0, s * R, 14), 0, 0, Math.PI / 2)); for (const z of [-R, R]) g.add(cyl(0.006, 0.006, 0.85, mat('#b9a37c', 0.4, 0.5), s * 0.4, 0.42, z, 6)); }
  g.add(box(1.0, 0.05, 0.56, mat('#c9a765', 0.4, 0.4), 0, 0.86, 0, 0.02)); return g;
}
export function sofa() {
  const m = mat('#a39385', 0.95), d = mat('#8d7e72', 0.95);
  return group(box(2.0, 0.34, 0.9, d, 0, 0.27, 0, 0.06), box(0.96, 0.2, 0.86, m, -0.49, 0.52, 0.03, 0.07), box(0.96, 0.2, 0.86, m, 0.49, 0.52, 0.03, 0.07), box(2.0, 0.62, 0.24, m, 0, 0.8, -0.42, 0.09), box(0.24, 0.5, 0.9, d, -1.06, 0.45, 0, 0.08), box(0.24, 0.5, 0.9, d, 1.06, 0.45, 0, 0.08), rot(box(0.42, 0.4, 0.14, mat(G.mauve, 0.9), -0.65, 0.82, -0.18, 0.06), -0.25, 0.2), rot(box(0.42, 0.4, 0.14, mat('#e9dcf2', 0.9), 0.68, 0.82, -0.18, 0.06), -0.25, -0.2));
}
export function shagRug(w, d) {
  const t = canvasTex(512, 384, (c, W, H) => { c.fillStyle = '#a9a3b8'; c.fillRect(0, 0, W, H); c.lineCap = 'round'; for (let i = 0; i < 5200; i++) { const x = (i * 173.13) % W, y = (i * 97.71) % H, a = i * 1.7; c.strokeStyle = ['#8f89a0', '#c9c4d6', '#e3dfeb', '#9b95ad'][i % 4]; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); c.stroke(); } });
  const g = group(box(w, 0.07, d, mat('#a9a3b8', 1), 0, 0.035, 0, 0.03)), top = mesh(new THREE.PlaneGeometry(w - 0.05, d - 0.05), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), 0, 0.073, 0); top.rotation.x = -Math.PI / 2; g.add(top); return g;
}
export function glassDoors(w, h) {
  const g = group(), k = mat('#1f1c22', 0.4, 0.3), f = mat('#e9e2ee', 0.25, 0.05);
  g.add(box(w, h, 0.04, f, 0, h / 2, 0, 0.005));
  for (let i = 0; i <= 4; i++) g.add(box(0.07, h, 0.1, k, -w / 2 + i * w / 4, h / 2, 0.02, 0.01));
  for (const y of [0.05, 0.95, 2.15, h]) g.add(box(w + 0.07, 0.08, 0.1, k, 0, y, 0.02, 0.01));
  g.add(cyl(0.02, 0.02, 0.4, steel(), 0.08, 1.25, 0.12, 10)); return g;
}
