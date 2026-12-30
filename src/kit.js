import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const cache = new Map();
export function mat(color, rough = 0.75, metal = 0, extra) {
  const key = extra ? null : `${color}|${rough}|${metal}`;
  if (key && cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  if (key) cache.set(key, m);
  return m;
}

export function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const box = (w, h, d, m, x, y, z, r = 0.03) =>
  mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z);
export const cyl = (r1, r2, h, m, x, y, z, seg = 28) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z);
export const sph = (r, m, x, y, z, seg = 24) => mesh(new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)), m, x, y, z);
export const tor = (R, r, m, x, y, z, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(R, r, 10, 32, arc), m, x, y, z);
export const lathe = (pts, m, x, y, z, seg = 32) =>
  mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), m, x, y, z);
export const rot = (o, x = 0, y = 0, z = 0) => (o.rotation.set(x, y, z), o);
export const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };
export const at = (o, x, y, z, ry = 0) => (o.position.set(x, y, z), (o.rotation.y = ry), o);

export function shapeFrom(pts, hole) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  if (hole) s.holes.push(new THREE.Path(hole.map(p => new THREE.Vector2(p[0], p[1]))));
  return s;
}
export const extrude = (shape, depth, m, bevel = 0) =>
  mesh(new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24
  }), m);

/** Collapse a static group into one mesh per material. */
export function bake(src) {
  src.updateMatrixWorld(true);
  const inv = src.matrixWorld.clone().invert();
  const by = new Map();
  src.traverse(o => {
    if (!o.isMesh) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!by.has(o.material)) by.set(o.material, []);
    by.get(o.material).push(g);
  });
  const out = new THREE.Group();
  for (const [m, list] of by) out.add(mesh(mergeGeometries(list), m));
  out.position.copy(src.position);
  out.quaternion.copy(src.quaternion);
  out.scale.copy(src.scale);
  return out;
}

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// Geometric tiles in the spirit of the pattern AfroHeat prints on its site footer.
export function patternTex(bg, colors, cols, repeat) {
  const s = 128;
  return canvasTex(s * cols, s, (c, w) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, s);
    for (let i = 0; i < cols; i++) {
      c.save(); c.translate(i * s + 14, 14);
      const u = s - 28;
      c.fillStyle = colors[i % colors.length];
      c.beginPath();
      switch (i % 6) {
        case 0: c.moveTo(0, 0); c.lineTo(u, 0); c.lineTo(u / 2, u / 2); c.moveTo(0, u); c.lineTo(u, u); c.lineTo(u / 2, u / 2); break;
        case 1: c.moveTo(0, 0); c.arc(0, 0, u, 0, Math.PI / 2); break;
        case 2: for (let k = 0; k < 4; k++) c.rect(0, k * u / 4, u * (k + 1) / 4, u / 4 + 1); break;
        case 3: for (const [x, y] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) { c.moveTo(x * u, y * u); c.arc(x * u, y * u, u * .22, 0, 7); } break;
        case 4: c.moveTo(u / 2, 0); c.lineTo(u, u); c.lineTo(0, u); break;
        case 5: c.moveTo(0, 0); c.lineTo(u / 2, u / 2); c.lineTo(0, u); c.moveTo(u, 0); c.lineTo(u / 2, u / 2); c.lineTo(u, u); break;
      }
      c.fill(); c.restore();
    }
  }, repeat);
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
