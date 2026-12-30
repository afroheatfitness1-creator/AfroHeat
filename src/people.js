import * as THREE from 'three';
import { mat, mesh, sph, cyl, tor, lathe, group, bake } from './kit.js';

// Stylised, faceless figures on a simple joint rig. Facing +z, about 1.7 tall.
export const L = { thigh: 0.43, shin: 0.43, foot: 0.07, torso: 0.44, upper: 0.28, fore: 0.27 };

function limb(r1, r2, len, m) {
  const p = [], n = 7;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; p.push([Math.max(0.0001, Math.sin(a) * r2), -len - Math.cos(a) * r2]); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; p.push([Math.max(0.0001, Math.cos(a) * r1), Math.sin(a) * r1]); }
  return lathe(p, m, 0, 0, 0, 18);
}

function hairdo(style, color, accent) {
  const m = mat(color, 0.95), g = group();
  const cap = (r = 0.128) => { const s = mesh(new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), m, 0, 0.018, -0.012); s.rotation.x = -0.32; return s; };
  if (style === 'afro' || style === 'curls') {
    const n = style === 'afro' ? 95 : 60, R = style === 'afro' ? 0.13 : 0.115;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 1.45, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y));
      const v = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (v.z > 0.45 && v.y < 0.5) continue; // keep the face clear
      g.add(sph(style === 'afro' ? 0.07 : 0.05, m, v.x * R, v.y * R + 0.05, v.z * R - 0.035, 8));
    }
  } else if (style === 'bun') {
    g.add(cap(), sph(0.075, m, 0, 0.155, -0.075), tor(0.05, 0.016, mat(accent, 0.6), 0, 0.12, -0.055));
    g.children[2].rotation.x = 1.1;
  } else if (style === 'braids') {
    g.add(cap(0.132));
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.08 + 0.84 * i / 10);
      const b = limb(0.02, 0.013, 0.27 + 0.05 * Math.sin(i * 2), m);
      b.position.set(Math.cos(a) * 0.115, 0.0, -Math.sin(a) * 0.115);
      b.rotation.x = 0.12;
      g.add(b, sph(0.017, mat(accent, 0.4), b.position.x, -0.27, b.position.z - 0.035, 8));
    }
  } else if (style === 'ponytail') {
    const t = limb(0.055, 0.02, 0.3, m); t.position.set(0, 0.06, -0.12); t.rotation.x = 0.35;
    g.add(cap(), t, tor(0.045, 0.014, mat(accent, 0.6), 0, 0.055, -0.13));
  } else if (style === 'long') {
    g.add(cap(0.135));
    for (let i = 0; i < 15; i++) { // loose waves down the back
      const a = Math.PI * (0.02 + 0.96 * i / 14);
      for (let k = 0; k < 4; k++) g.add(sph(0.05 - k * 0.004, m, Math.cos(a) * (0.108 + k * 0.012 + Math.sin(k * 2 + i) * 0.008), -0.02 - k * 0.075, -Math.sin(a) * (0.1 + k * 0.012), 8));
    }
  } else if (style === 'puffs') {
    g.add(cap());
    for (const s of [-1, 1]) g.add(sph(0.075, m, s * 0.1, 0.12, -0.03, 14), sph(0.02, mat(accent, 0.5), s * 0.07, 0.085, 0.0, 8));
  } else if (style === 'wrap') {
    const w = mat(accent, 0.85);
    const c = mesh(new THREE.SphereGeometry(0.136, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), w, 0, 0.022, -0.012); c.rotation.x = -0.3;
    const k = sph(0.085, w, 0, 0.13, -0.05); k.scale.set(1.15, 0.85, 1);
    const b = tor(0.124, 0.022, w, 0, 0.05, -0.006); b.rotation.x = Math.PI / 2 - 0.3;
    g.add(c, k, b);
  }
  return bake(g);
}

export function person({ skin = '#8a5a3c', top = '#c9a5ea', legs = '#2b2130', shoe = '#ffffff', hair = 'afro', hairColor = '#1d1216', accent = '#f7b733', sleeves = true }) {
  const S = mat(skin, 0.62), T = mat(top, 0.85), G = mat(legs, 0.7), W = mat(shoe, 0.6);
  const root = group(), hips = group(), torso = group(), neck = group();
  root.add(hips); hips.add(torso);
  const pel = lathe([[0.001, -0.13], [0.09, -0.12], [0.145, -0.05], [0.152, 0], [0.135, 0.07], [0.115, 0.12], [0.001, 0.13]], G);
  pel.scale.z = 0.76; hips.add(pel);
  const chest = lathe([[0.001, 0.05], [0.119, 0.06], [0.118, 0.13], [0.135, 0.24], [0.148, 0.33], [0.142, 0.4], [0.1, 0.455], [0.05, 0.478], [0.001, 0.48]], T);
  chest.scale.set(1.08, 1, 0.74); torso.add(chest);
  neck.position.y = 0.46; torso.add(neck);
  neck.add(cyl(0.043, 0.05, 0.12, S, 0, 0.045, 0.004, 16));
  const head = group(); head.position.y = 0.2; neck.add(head);
  const skull = sph(0.12, S, 0, 0, 0); skull.scale.set(0.9, 1.1, 0.96);
  head.add(skull, sph(0.024, S, 0.108, -0.01, 0, 10), sph(0.024, S, -0.108, -0.01, 0, 10), hairdo(hair, hairColor, accent));

  const arm = s => {
    const sh = group(), el = group(), hand = group();
    sh.position.set(0.165 * s, 0.405, 0); torso.add(sh);
    sh.add(limb(0.048, 0.037, L.upper, S), limb(sleeves ? 0.062 : 0.056, sleeves ? 0.056 : 0.05, sleeves ? 0.13 : 0.02, T));
    el.position.y = -L.upper; sh.add(el);
    el.add(limb(0.038, 0.027, L.fore - 0.03, S));
    hand.position.y = -L.fore; el.add(hand);
    const h = sph(0.04, S, 0, -0.02, 0, 14); h.scale.set(0.75, 1.2, 1); hand.add(h);
    return { sh, el, hand };
  };
  const leg = s => {
    const hp = group(), kn = group(), an = group();
    hp.position.set(0.082 * s, 0, 0); hips.add(hp);
    hp.add(limb(0.092, 0.06, L.thigh, G));
    kn.position.y = -L.thigh; hp.add(kn);
    kn.add(limb(0.061, 0.038, L.shin, G));
    an.position.y = -L.shin; kn.add(an);
    const f = mesh(new THREE.CapsuleGeometry(0.047, 0.13, 6, 14), W, 0, -0.03, 0.05); f.rotation.x = Math.PI / 2; f.scale.set(1, 1, 0.85);
    an.add(f);
    return { hp, kn, an };
  };
  const p = { root, hips, torso, neck, head, l: { ...arm(1), ...leg(1) }, r: { ...arm(-1), ...leg(-1) } };
  stand(p);
  return p;
}

export function stand(p) { squat(p, 0); arms(p, 0, 0.12, -0.15); p.torso.rotation.set(0, 0, 0); p.neck.rotation.set(0, 0, 0); p.hips.rotation.set(0, 0, 0); }

/** Bend both knees by angle a while the feet stay flat under the hips. */
export function squat(p, a, spread = 0.1) {
  p.hips.position.y = L.foot + 2 * L.thigh * Math.cos(a) * Math.cos(spread);
  p.hips.position.z = 0;
  for (const [s, q] of [[1, p.l], [-1, p.r]]) {
    q.hp.rotation.set(-a, 0, spread * s);
    q.kn.rotation.set(2 * a, 0, 0);
    q.an.rotation.set(-a, 0, -spread * s);
  }
}
/** x: swing forward is negative. out: away from the body. bend: elbow, negative folds up. */
export function arm(p, side, x, out, bend, twist = 0) {
  const s = side === 'l' ? 1 : -1;
  p[side].sh.rotation.set(x, twist * s, out * s);
  p[side].el.rotation.set(bend, 0, 0);
}
export function arms(p, x, out, bend, twist = 0) { arm(p, 'l', x, out, bend, twist); arm(p, 'r', x, out, bend, twist); }

export function sit(p, seat) {
  p.hips.position.y = seat + 0.1;
  for (const [s, q] of [[1, p.l], [-1, p.r]]) {
    q.hp.rotation.set(-1.5, 0.12 * s, 0);
    q.kn.rotation.set(1.5, 0, 0);
    q.an.rotation.set(0, 0, 0);
  }
}
export function crossLegged(p) {
  p.hips.position.y = 0.12;
  for (const [s, q] of [[1, p.l], [-1, p.r]]) {
    q.hp.rotation.set(-1.42, 0.95 * s, 0, 'YXZ');
    q.kn.rotation.set(2.35, 0, 0);
    q.an.rotation.set(0.6, 0, 0);
  }
}
/** A running stride at phase f. The hips ride at the height that keeps the lower foot on the ground. */
export function run(p, f, power = 1) {
  let h = 0;
  for (const [q, side, o] of [[p.l, 'l', 0], [p.r, 'r', Math.PI]]) {
    const w = Math.sin(f + o), th = -0.22 - 0.62 * power * w, kn = 0.28 + 1.2 * power * Math.pow(Math.max(0, Math.cos(f + o)), 1.3);
    q.hp.rotation.set(th, 0, 0); q.kn.rotation.set(kn, 0, 0); q.an.rotation.set(-0.12 + Math.max(0, -w) * 0.55, 0, 0);
    h = Math.max(h, L.thigh * Math.cos(th) + L.shin * Math.cos(th + kn));
    arm(p, side, 0.12 + 0.75 * power * w, 0.14, -1.65, 0.12);
  }
  p.hips.position.y = L.foot + h + 0.025 * Math.abs(Math.cos(f));
  p.hips.rotation.set(0, Math.sin(f) * 0.12, 0); p.torso.rotation.set(0.14, -Math.sin(f) * 0.26, 0); p.neck.rotation.set(-0.08, Math.sin(f) * 0.12, 0);
}
const d = new THREE.Vector3(), e = new THREE.Vector3(), u = new THREE.Vector3(), c = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
/** Put a hand on a point given in the torso's space; the elbow points towards (px, py, pz). */
export function reach(p, side, x, y, z, px, py, pz) {
  const j = p[side], A = L.upper, B = L.fore + 0.02;
  d.set(x, y, z).sub(j.sh.position); const D = Math.min(d.length(), (A + B) * 0.995); d.normalize();
  const bend = Math.PI - Math.acos((A * A + B * B - D * D) / (2 * A * B));
  j.el.rotation.set(-bend, 0, 0);
  q1.setFromUnitVectors(e.set(0, -A - B * Math.cos(bend), B * Math.sin(bend)).normalize(), d);
  e.set(0, -1, 0).applyQuaternion(q1).projectOnPlane(d).normalize(); u.set(px, py, pz).projectOnPlane(d).normalize();
  j.sh.quaternion.copy(q2.setFromAxisAngle(d, Math.atan2(c.crossVectors(e, u).dot(d), e.dot(u)))).multiply(q1);
}
const a = new THREE.Vector3(), b = new THREE.Vector3();
/** Midpoint between the hands, in the space of `space`. */
export function handsMid(p, space, out) {
  p.root.updateWorldMatrix(true, true);
  p.l.hand.getWorldPosition(a); p.r.hand.getWorldPosition(b);
  out.addVectors(a, b).multiplyScalar(0.5);
  return space.worldToLocal(out);
}
