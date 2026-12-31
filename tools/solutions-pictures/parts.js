// Building blocks for the Solutions page pictures: people, machines, conveyors and small signs.
// Finishes and products come from the homepage's own kit, so the pictures match the 3D on the homepage and Industries page.
import * as THREE from '../scroll-story/three/three.module.js';
import { V, lerp, rbox, cyl, ball, cube, cluster, lathe, makeMaterials, makeProducts } from '../scroll-story/kit.js';

export { THREE, V, lerp, rbox, cyl, ball, cube, cluster, lathe };
export const PI = Math.PI;
export const { M, Q } = makeMaterials();
export const { KINDS } = makeProducts(M, Q);

const std = (color, roughness = 0.6, more) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness }, more));
const phys = (color, roughness = 0.35, more) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness, clearcoat: 0.6, clearcoatRoughness: 0.25 }, more));
const flat = (color, more) => new THREE.MeshBasicMaterial(Object.assign({ color, depthWrite: false, transparent: true, side: THREE.DoubleSide }, more));
export const P = {
  base: std(0xFBFCFE, 0.7), baseEdge: std(0xE3E9F5, 0.7), path: std(0xDCE4F6, 0.8), lineYellow: std(0xF6BE3B, 0.7), lineBlue: std(0x9FB3FF, 0.7),
  yellow: phys(0xF5AE33, 0.35), vest: std(0xF9B62E, 0.65), band: std(0xF4F6FA, 0.4), sleeve: std(0x2F55E8, 0.75), jean: std(0x27325A, 0.8), skin: std(0xE0B598, 0.65), hair: std(0x3A2A22, 0.9),
  sky: phys(0xA9BBFF, 0.35), skyDeep: phys(0x6F8BFF, 0.35), orange: phys(0xF07F34, 0.35), red: phys(0xE2553A, 0.4), green: phys(0x2FB67C, 0.4),
  redGlow: new THREE.MeshStandardMaterial({ color: 0xE2553A, emissive: 0xE2452A, emissiveIntensity: 0.9 }), orangeGlow: new THREE.MeshStandardMaterial({ color: 0xF08A3A, emissive: 0xF07A22, emissiveIntensity: 0.9 }),
  blueGlow: new THREE.MeshStandardMaterial({ color: 0x3D66FF, emissive: 0x2F5BFF, emissiveIntensity: 1.0 }),
  beam: flat(0x3F68FF, { opacity: 0.15 }), beamRed: flat(0xE2553A, { opacity: 0.17 }), zoneFill: flat(0xE2553A, { opacity: 0.16 }), zoneLine: flat(0xE2553A, { opacity: 0.95 }), blueLine: flat(0x2350F5, { opacity: 0.9 }),
  pane: new THREE.MeshPhysicalMaterial({ color: 0xBFD0FF, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false }),
  leaf: std(0x4E9A5B, 0.8), pot: std(0xF1F3F8, 0.6), chrome: std(0xDCE2EC, 0.22, { metalness: 0.9 }), kraft: std(0xCDAA7D, 0.95),
};
const quiet = new Set([Q.film, P.beam, P.beamRed, P.zoneFill, P.zoneLine, P.blueLine, P.pane]);

const UP = V(0, 1, 0);
export const capsule = (r, h) => new THREE.CapsuleGeometry(r, Math.max(h, 0.001), 10, 26);

export class Build {
  constructor() { this.root = new THREE.Group(); this.cur = this.root; }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s);
    m.castShadow = !quiet.has(mat); m.receiveShadow = !quiet.has(mat); this.cur.add(m); return m;
  }
  box(mat, w, h, d, x, y, z, r = 0.02, rx = 0, ry = 0, rz = 0) { return this.add(rbox(w, h, d, r), mat, x, y, z, rx, ry, rz); }
  between(geo, mat, a, c) {
    const p = V(...a), d = V(...c).sub(p), m = new THREE.Mesh(geo(d.length()), mat);
    m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize());
    m.castShadow = m.receiveShadow = !quiet.has(mat); this.cur.add(m); return m;
  }
  rod(mat, a, c, r = 0.03, s = 24) { return this.between(l => cyl(r, r, l, s), mat, a, c); }
  limb(mat, a, c, r) { return this.between(l => capsule(r, l), mat, a, c); }
  at(x, y, z, ry, fn, s = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s);
    const was = this.cur; was.add(g); this.cur = g; fn(g); this.cur = was; return g;
  }
}

// ---------- the plinth each scene stands on ----------
const roundRect = (w, d, r) => {
  const s = new THREE.Shape(), a = w / 2, c = d / 2;
  s.moveTo(-a + r, -c); s.lineTo(a - r, -c); s.absarc(a - r, -c + r, r, -PI / 2, 0); s.lineTo(a, c - r); s.absarc(a - r, c - r, r, 0, PI / 2); s.lineTo(-a + r, c); s.absarc(-a + r, c - r, r, PI / 2, PI); s.lineTo(-a, -c + r); s.absarc(-a + r, -c + r, r, PI, PI * 1.5); return s;
};
export function plinth(b, w, d, { top = 0, h = 0.22, r = 0.55, mat = P.base, x = 0, z = 0 } = {}) {
  const g = new THREE.ExtrudeGeometry(roundRect(w - 0.06, d - 0.06, r), { depth: h - 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 24 });
  g.rotateX(-PI / 2); b.add(g, mat, x, top - h + 0.03, z); b.root.userData.ground = top - h + 0.012;
}
export function patch(b, w, d, mat, x, y, z, r = 0.3) { const g = new THREE.ExtrudeGeometry(roundRect(w, d, r), { depth: 0.006, bevelEnabled: false, curveSegments: 20 }); g.rotateX(-PI / 2); b.add(g, mat, x, y, z); }
export function ring(b, mat, x, y, z, r0, r1, sx = 1, sz = 1) { const m = b.add(new THREE.RingGeometry(r0, r1, 128), mat, x, y, z, -PI / 2); m.scale.set(sx, sz, 1); return m; }
export function disc(b, mat, x, y, z, r, sx = 1, sz = 1) { const m = b.add(new THREE.CircleGeometry(r, 128), mat, x, y, z, -PI / 2); m.scale.set(sx, sz, 1); return m; }

// ---------- people ----------
// they face +x; hands are given as points, and the elbows work themselves out
function elbow(s, h, l1, l2, pole) {
  const S = V(...s), H = V(...h), d = H.clone().sub(S), L = Math.min(d.length(), l1 + l2 - 0.004); d.normalize(); H.copy(S).addScaledVector(d, L);
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), k = Math.sqrt(Math.max(0, l1 * l1 - a * a)), p = V(...pole); p.addScaledVector(d, -p.dot(d)).normalize();
  return [S.clone().addScaledVector(d, a).addScaledVector(p, k).toArray(), H.toArray()];
}
export function person(b, x, y, z, ry, { vest = P.vest, sleeve = P.sleeve, legs = P.jean, hat = M.paint, left, right, step = 0, seated = false, s = 1, headTurn = 0, headTilt = 0 } = {}) {
  b.at(x, y, z, ry, () => {
    if (!seated) [[-1, step], [1, -step]].forEach(([o, k]) => {
      const zz = o * 0.105, foot = [0.17 * k, 0.1, zz], hip = [0, 0.88, zz], [kn, an] = elbow(hip, foot, 0.388, 0.405, [1, 0, 0]);
      b.limb(legs, hip, kn, 0.088); b.limb(legs, kn, an, 0.074); b.box(M.graphite, 0.27, 0.1, 0.125, foot[0] + 0.055, 0.055, zz, 0.045);
    });
    b.box(legs, 0.25, 0.22, 0.37, 0, 0.92, 0, 0.1);
    b.box(vest, 0.28, 0.55, 0.43, 0, 1.215, 0, 0.125); b.add(cyl(0.078, 0.1, 0.07, 36), sleeve, 0.004, 1.488, 0);
    if (vest === P.vest) { b.box(P.band, 0.29, 0.048, 0.44, 0, 1.08, 0, 0.0235); b.box(P.band, 0.29, 0.048, 0.44, 0, 1.2, 0, 0.0235); }
    [[-1, left], [1, right]].forEach(([o, h]) => {
      const sh = [0, 1.385, o * 0.236], hand = h || [0.07, 0.86, o * 0.31], [el, ha] = elbow(sh, hand, 0.29, 0.28, [-0.5, -0.8, o * 0.5]);
      b.add(ball, sleeve, ...sh, 0, 0, 0, 0.076); b.limb(sleeve, sh, el, 0.066); b.limb(sleeve, el, [lerp(el[0], ha[0], 0.86), lerp(el[1], ha[1], 0.86), lerp(el[2], ha[2], 0.86)], 0.058); b.add(ball, P.skin, ...ha, 0, 0, 0, 0.062);
    });
    b.add(cyl(0.056, 0.062, 0.12, 24), P.skin, 0.004, 1.52, 0);
    const head = b.at(0.018, 1.662, 0, headTurn, () => {
      b.add(new THREE.SphereGeometry(0.122, 40, 30), P.skin, 0, 0, 0, 0, 0, 0, [1, 1.1, 0.95]);
      b.box(M.graphite, 0.05, 0.052, 0.19, 0.096, 0.022, 0, 0.022);
      if (hat) {
        b.add(new THREE.SphereGeometry(0.14, 40, 20, 0, PI * 2, 0, PI / 2), hat, -0.006, 0.042, 0, 0, 0, 0, [1.06, 1, 1]);
        b.add(cyl(0.15, 0.155, 0.016, 40), hat, -0.004, 0.044, 0, 0, 0, 0, [1.04, 1, 1]); b.box(hat, 0.1, 0.014, 0.17, 0.15, 0.04, 0, 0.006); b.add(new THREE.TorusGeometry(0.143, 0.017, 12, 48, PI), hat, -0.006, 0.04, 0, 0, 0, 0, [1.05, 1, 1]);
      } else b.add(new THREE.SphereGeometry(0.129, 40, 24, 0, PI * 2, 0, PI * 0.56), P.hair, -0.014, 0.014, 0, 0, 0, 0.28, [1, 1.08, 1]);
    });
    head.rotation.order = 'YXZ'; head.rotation.z = headTilt;
  }, s);
}

// ---------- the line ----------
export const BELT = 0.9;
export function belt(b, x0, x1, z = 0, { foot = 0, legs = true, w = 0.56 } = {}) {
  const len = x1 - x0, cx = (x0 + x1) / 2, e = w / 2 + 0.03;
  b.box(M.belt, len, 0.09, w, cx, BELT - 0.045, z, 0.04);
  [e, -e].forEach(o => { b.box(P.chrome, len - 0.02, 0.15, 0.05, cx, BELT - 0.035, z + o, 0.02); b.box(M.blue, len - 0.3, 0.022, 0.054, cx, BELT - 0.04, z + o, 0.008); });
  if (legs) { const n = Math.max(2, Math.round(len / 1.7)); for (let i = 0; i < n; i++) { const x = lerp(x0 + 0.45, x1 - 0.45, i / (n - 1)); [e - 0.03, -e + 0.03].forEach(o => { b.box(P.chrome, 0.07, BELT - foot - 0.1, 0.07, x, foot + (BELT - foot - 0.1) / 2, z + o, 0.015); b.add(cyl(0.065, 0.075, 0.03, 24), M.graphite, x, foot + 0.015, z + o); }); b.box(P.chrome, 0.05, 0.05, w, x, foot + 0.16, z, 0.012); } }
}
export function put(b, kind, x, y, z, ry = 0, s = 1) { b.at(x, y, z, ry, () => kind.parts.forEach(([g, m, px, py, pz]) => b.add(g, m, px, py, pz)), s); }

const archGeo = (() => {
  const w = 0.74, h = 2.1, a = 0.13, r = 0.28, s = new THREE.Shape();
  s.moveTo(w, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2, false); s.lineTo(-0.16, h); s.absarc(-0.16, h - a / 2, a / 2, PI / 2, PI * 1.5, false);
  s.lineTo(w - r, h - a); s.absarc(w - r, h - r, r - a, PI / 2, 0, true); s.lineTo(w - a, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4, curveSegments: 24 });
  g.rotateY(PI / 2); g.translate(-0.065, 0, 0); return g;
})();
export function arch(b, x, z = 0, { bad = false, foot = 0 } = {}) {
  b.at(x, 0, z, 0, () => {
    b.add(archGeo, M.paint); b.box(M.graphite, 0.36, 0.06, 0.36, 0, foot + 0.03, -0.675, 0.02); b.box(M.blue, 0.17, 0.08, 0.17, 0, 1.52, -0.675, 0.025);
    b.box(M.graphite, 0.34, 0.24, 0.3, 0, 1.86, 0, 0.055); b.add(cyl(0.085, 0.095, 0.08, 40), M.graphite, 0, 1.71, 0); b.add(cyl(0.068, 0.068, 0.02, 36), M.glass, 0, 1.668, 0);
    b.box(bad ? P.redGlow : P.blueGlow, 0.2, 0.02, 0.012, 0, 1.9, 0.151, 0.005);
    b.add(new THREE.ConeGeometry(0.43, 0.78, 4, 1, true).rotateY(PI / 4), bad ? P.beamRed : P.beam, 0, BELT + 0.385, 0);
  });
}

// ---------- machines ----------
export function wheel(b, x, y, z, r, w) { b.add(cyl(r, r, w, 48), M.rubber, x, y, z, PI / 2); b.add(new THREE.TorusGeometry(r - 0.02, 0.03, 14, 48), M.rubber, x, y, z + w / 2 - 0.01); b.add(new THREE.TorusGeometry(r - 0.02, 0.03, 14, 48), M.rubber, x, y, z - w / 2 + 0.01); b.add(cyl(r * 0.56, r * 0.56, w + 0.03, 36), M.paint, x, y, z, PI / 2); b.add(cyl(r * 0.18, r * 0.18, w + 0.06, 20), M.graphite, x, y, z, PI / 2); }
export function forklift(b, x, y, z, ry, { load = true, driver = true } = {}) {
  b.at(x, y, z, ry, () => {
    const s = new THREE.Shape(); s.moveTo(-0.86, 0.26); s.lineTo(-0.94, 0.62); s.quadraticCurveTo(-0.95, 0.98, -0.74, 1.0); s.lineTo(-0.2, 0.98); s.quadraticCurveTo(-0.1, 0.96, -0.08, 0.82); s.lineTo(-0.04, 0.6); s.lineTo(0.28, 0.6); s.lineTo(0.36, 0.88); s.quadraticCurveTo(0.4, 1.0, 0.5, 1.0); s.lineTo(0.58, 1.0); s.quadraticCurveTo(0.66, 0.98, 0.66, 0.88); s.lineTo(0.66, 0.26);
    s.absarc(0.42, 0.26, 0.31, 0, PI, false); s.lineTo(-0.22, 0.22); s.absarc(-0.52, 0.24, 0.29, 0, PI, false); s.closePath();
    b.add(new THREE.ExtrudeGeometry(s, { depth: 0.86, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 20 }), P.yellow, 0, 0, -0.43);
    b.box(M.graphite, 0.34, 0.5, 0.99, -0.83, 0.62, 0, 0.1); b.box(M.graphite, 0.9, 0.16, 0.7, -0.05, 0.26, 0, 0.03);
    b.box(M.graphite, 0.44, 0.12, 0.52, -0.38, 1.05, 0, 0.05); b.box(M.graphite, 0.12, 0.46, 0.5, -0.6, 1.28, 0, 0.05, 0, 0, 0.14);
    [[-0.74, -0.68, 0.42], [-0.74, -0.68, -0.42], [0.62, 0.38, 0.42], [0.62, 0.38, -0.42]].forEach(([x0, x1, zz]) => b.rod(M.graphite, [x0, 0.98, zz], [x1, 2.12, zz], 0.032));
    b.box(M.graphite, 1.22, 0.06, 0.98, -0.15, 2.14, 0, 0.03); for (let i = 0; i < 5; i++) b.box(P.yellow, 0.05, 0.075, 0.86, -0.55 + i * 0.2, 2.142, 0, 0.015);
    [-0.3, 0.3].forEach(zz => { b.box(M.darkSteel, 0.09, 2.36, 0.09, 0.8, 1.24, zz, 0.018); b.rod(P.chrome, [0.86, 0.3, zz * 0.62], [0.86, 2.0, zz * 0.62], 0.024); }); [0.5, 1.4, 2.36].forEach(yy => b.box(M.darkSteel, 0.07, 0.09, 0.66, 0.8, yy, 0, 0.018));
    b.box(M.darkSteel, 0.06, 0.09, 0.86, 0.9, 0.62, 0, 0.018); b.box(M.darkSteel, 0.06, 0.09, 0.86, 0.9, 0.24, 0, 0.018);
    [-0.25, 0.25].forEach(zz => { b.box(M.darkSteel, 0.05, 0.62, 0.12, 0.95, 0.42, zz, 0.014); b.box(M.darkSteel, 1.12, 0.05, 0.13, 1.48, 0.13, zz, 0.018); });
    [[-0.52, 0.45], [-0.52, -0.45]].forEach(([a, c]) => wheel(b, a, 0.24, c, 0.24, 0.17)); [[0.42, 0.45], [0.42, -0.45]].forEach(([a, c]) => wheel(b, a, 0.27, c, 0.27, 0.2));
    b.add(cyl(0.055, 0.065, 0.09, 28), P.orangeGlow, -0.5, 2.21, 0); [-0.3, 0.3].forEach(zz => b.add(cyl(0.055, 0.055, 0.05, 28), P.band, 0.69, 0.86, zz, 0, 0, PI / 2));
    b.rod(M.graphite, [0.42, 0.98, 0], [0.24, 1.28, 0], 0.028); b.add(new THREE.TorusGeometry(0.16, 0.022, 14, 44), M.graphite, 0.23, 1.3, 0, 0, PI / 2, 0).rotation.set(0, PI / 2, 0.55, 'YXZ');
    if (load) b.at(1.52, 0.16, 0, 0, () => pallet(b, 4));
    if (driver) {
      b.box(P.jean, 0.3, 0.17, 0.36, -0.36, 1.18, 0, 0.08); [-0.1, 0.1].forEach(o => { b.limb(P.jean, [-0.3, 1.18, o], [0.08, 1.16, o * 1.1], 0.082); b.limb(P.jean, [0.08, 1.16, o * 1.1], [0.16, 0.78, o * 1.1], 0.07); });
      b.at(-0.4, 0.27, 0, 0, () => person(b, 0, 0, 0, 0, { seated: true, left: [0.56, 1.1, -0.12], right: [0.56, 1.1, 0.12] }));
    }
  });
}
export function pallet(b, n = 4, { s = 1 } = {}) {
  [-1, 0, 1].forEach(i => b.box(M.pallet, 1.06, 0.09, 0.1, 0, 0.05, i * 0.38, 0.01)); [-2, -1, 0, 1, 2].forEach(i => b.box(M.pallet, 0.16, 0.025, 0.88, i * 0.225, 0.107, 0, 0.006));
  for (let i = 0; i < n; i++) { const l = Math.floor(i / 4), c = i % 4, x = c % 2 ? 0.255 : -0.255, z = c > 1 ? 0.225 : -0.225, y = 0.12 + 0.19 + l * 0.385; b.box(M.carton, 0.49, 0.38, 0.43, x, y, z, 0.014); b.box(M.tape, 0.075, 0.384, 0.434, x, y, z, 0.01); b.box(P.band, 0.17, 0.11, 0.004, x - 0.1, y + 0.03, z + 0.217, 0.002); }
}
// a CCTV camera on a pole, looking at a point
export function cctv(b, x, y0, z, h, aim, { spread = 0.95, mat = P.beam, wall = false } = {}) {
  if (!wall) { b.rod(M.paint, [x, y0, z], [x, y0 + h, z], 0.05); b.add(cyl(0.17, 0.19, 0.04, 36), M.graphite, x, y0 + 0.02, z); }
  const dir = V(aim[0] - x, 0, aim[2] - z).normalize(), c = V(x, y0 + h - 0.06, z).addScaledVector(dir, 0.32); b.rod(M.paint, [x, y0 + h - 0.05, z], c.toArray(), 0.032); b.add(ball, M.paint, x, y0 + h - 0.04, z, 0, 0, 0, 0.066);
  const g = new THREE.Group(); g.position.copy(c); b.cur.add(g); g.lookAt(b.cur.localToWorld(V(...aim))); const was = b.cur; b.cur = g;
  b.box(M.paint, 0.2, 0.19, 0.46, 0, 0, 0.08, 0.055); b.box(M.paint, 0.23, 0.03, 0.54, 0, 0.11, 0.12, 0.012); b.add(cyl(0.072, 0.072, 0.03, 36), M.graphite, 0, 0, 0.32, PI / 2); b.add(cyl(0.05, 0.05, 0.032, 32), M.glass, 0, 0, 0.324, PI / 2); b.add(ball, P.blueGlow, 0.065, 0.065, 0.312, 0, 0, 0, 0.012);
  const len = c.distanceTo(V(...aim)); if (spread) b.add(new THREE.ConeGeometry(spread, len, 4, 1, true).rotateY(PI / 4).rotateX(-PI / 2).translate(0, 0, len / 2), mat, 0, 0, 0.3); b.cur = was;
}
// a flat picture drawn on a canvas, used for screens
export function screen(b, w, h, px, x, y, z, draw, { glow = 1, r = 0 } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d');
  if (r) { g.beginPath(); g.roundRect(0, 0, c.width, c.height, r * px / w); g.clip(); }
  draw(g, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: !!r, color: new THREE.Color(glow, glow, glow) })); m.position.set(x, y, z); b.cur.add(m); return m;
}
export function monitor(b, x, y, z, ry, w, h, draw, { stand = 0, px = 900 } = {}) {
  b.at(x, y, z, ry, () => { b.box(M.graphite, w + 0.08, h + 0.08, 0.06, 0, 0, 0, 0.04); screen(b, w, h, px, 0, 0, 0.0315, draw, { r: 0.02 }); if (stand) { b.rod(M.graphite, [0, -h / 2, -0.02], [0, -h / 2 - stand, -0.02], 0.026); b.add(cyl(0.16, 0.18, 0.025, 36), M.graphite, 0, -h / 2 - stand + 0.012, -0.02); } });
}
// round badge with a raised tick or cross
const tickGeo = (() => { const s = new THREE.Shape(); [[-0.5, 0.02], [-0.34, 0.18], [-0.12, -0.04], [0.36, 0.44], [0.52, 0.28], [-0.12, -0.36]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }); })();
export function badge(b, x, y, z, r, ok = true, ry = 0, rx = 0) {
  const g = b.at(x, y, z, ry, () => {
    b.add(cyl(r, r, r * 0.3, 56), ok ? M.blue : P.red, 0, 0, 0, PI / 2);
    if (ok) b.add(tickGeo, M.paint, -r * 0.01, -r * 0.03, r * 0.14, 0, 0, 0, r * 0.98); else [PI / 4, -PI / 4].forEach(a => b.box(M.paint, r * 1.05, r * 0.26, r * 0.14, 0, 0, r * 0.2, r * 0.06, 0, 0, a));
  }); g.rotation.order = 'YXZ'; g.rotation.x = rx; return g;
}
export function plant(b, x, y, z, s = 1) { b.at(x, y, z, 0.4, () => { b.add(cyl(0.17, 0.13, 0.28, 32), P.pot, 0, 0.14, 0); for (let i = 0; i < 11; i++) { const a = i * 2.4, t = 0.35 + (i % 4) * 0.14, h = 0.42 + (i % 5) * 0.1; const m = b.add(ball, P.leaf, Math.cos(a) * 0.13 * (1 + t), 0.26 + h * 0.8, Math.sin(a) * 0.13 * (1 + t), 0, -a, t, [0.055, h * 0.62, 0.028]); m.rotation.set(0, -a, -t, 'YXZ'); } }, s); }
export const softBox = (w, h, d, dent) => { // a carton with one corner crushed in
  const g = new THREE.BoxGeometry(w, h, d, 30, 24, 30), p = g.attributes.position, c = V(w / 2, h / 2, d / 2), v = V(0, 0, 0), n = V(0.62, 0.62, 0.48).normalize(), far = n.dot(c);
  for (let i = 0; i < p.count; i++) { // everything past a slanted plane is pushed back to it, with a fold line across the dent
    v.fromBufferAttribute(p, i); const over = v.dot(n) - (far - dent); if (over > 0) { const fold = Math.abs(v.x - v.z * 1.15 - 0.02) * 0.42; v.addScaledVector(n, -over * 1.28 + Math.min(fold, over * 0.7)); } p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
};
export const view = (look, az, el, dist) => { const a = az * PI / 180, e = el * PI / 180; return look.clone().add(V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist)); };

export function fit(root, { az, el, fov = 19, aspect = 4 / 3, pad = {} }) {
  const { l = 0.05, r = 0.05, t = 0.08, b = 0.05 } = pad, pts = [], v = V(0, 0, 0); root.updateMatrixWorld(true);
  root.traverse(m => { if (!m.isMesh || quiet.has(m.material) || m.userData.skipFit) return; const p = m.geometry.attributes.position, step = Math.max(1, Math.floor(p.count / 160)); for (let i = 0; i < p.count; i += step) pts.push(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).clone()); });
  const box = new THREE.Box3().setFromPoints(pts), look = box.getCenter(V(0, 0, 0)), cam = new THREE.PerspectiveCamera(fov, aspect, 0.5, 200); let dist = 14;
  for (let k = 0; k < 40; k++) {
    cam.position.copy(view(look, az, el, dist)); cam.lookAt(look); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    pts.forEach(q => { v.copy(q).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
    const wx = 2 - 2 * (l + r), wy = 2 - 2 * (t + b), cx = (x0 + x1) / 2 - (l - r), cy = (y0 + y1) / 2 - (b - t), H = Math.tan(fov * PI / 360) * dist;
    dist *= Math.max((x1 - x0) / wx, (y1 - y0) / wy); look.addScaledVector(V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), cx * H * aspect).addScaledVector(V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1), cy * H);
  }
  return { eye: view(look, az, el, dist), look, fov, dist };
}

// a thin box drawn around a product, as the AI marks it
export function wire(b, x, y, z, w, h, d, mat, t = 0.0085) {
  [-1, 1].forEach(i => [-1, 1].forEach(j => { b.limb(mat, [x + i * w / 2, y - h / 2, z + j * d / 2], [x + i * w / 2, y + h / 2, z + j * d / 2], t); b.limb(mat, [x - w / 2, y + i * h / 2, z + j * d / 2], [x + w / 2, y + i * h / 2, z + j * d / 2], t); b.limb(mat, [x + i * w / 2, y + j * h / 2, z - d / 2], [x + i * w / 2, y + j * h / 2, z + d / 2], t); }));
}
// the machine that packs cartons at the end of the line
export function packer(b, x, z, { w = 1.8, h = 1.75, d = 1.5 } = {}) {
  b.at(x, 0, z, 0, () => {
    b.box(M.graphite, w + 0.02, 0.16, d + 0.02, 0, 0.08, 0, 0.03); b.box(M.paint, w, h - 0.12, d, 0, 0.12 + (h - 0.12) / 2, 0, 0.09); b.box(M.blue, w + 0.03, 0.09, d + 0.03, 0, h - 0.02, 0, 0.035);
    b.box(M.glass, w * 0.58, 0.62, 0.03, -w * 0.12, 1.12, d / 2 + 0.004, 0.05); b.box(M.graphite, 0.34, 0.44, 0.05, w * 0.33, 1.14, d / 2 + 0.01, 0.03); b.box(P.blueGlow, 0.25, 0.17, 0.02, w * 0.33, 1.23, d / 2 + 0.036, 0.012); [-0.07, 0.07].forEach((o, i) => b.add(cyl(0.028, 0.028, 0.02, 24), i ? P.green : P.red, w * 0.33 + o, 1.02, d / 2 + 0.036, PI / 2));
    b.box(M.rubber, 0.03, 0.5, 0.6, -w / 2 - 0.003, BELT + 0.24, 0, 0.01); b.box(M.rubber, 0.03, 0.5, 0.6, w / 2 + 0.003, BELT + 0.24, 0, 0.01);
    b.rod(P.chrome, [w * 0.36, h, -d * 0.3], [w * 0.36, h + 0.3, -d * 0.3], 0.02); b.add(cyl(0.05, 0.05, 0.12, 28), P.orangeGlow, w * 0.36, h + 0.35, -d * 0.3);
  });
}
// pallet racking, two bays wide
export function racking(b, x, z, { bays = 2, levels = [0.02, 1.36], bay = 1.35, h = 2.55 } = {}) {
  b.at(x, 0, z, 0, () => {
    const w = bays * bay; for (let i = 0; i <= bays; i++) [-0.44, 0.44].forEach(o => b.box(M.blue, 0.085, h, 0.085, i * bay - w / 2, h / 2, o, 0.012));
    levels.slice(1).forEach(y => [-0.44, 0.44].forEach(o => b.box(P.orange, w, 0.11, 0.055, 0, y - 0.06, o, 0.012)));
    levels.forEach((y, l) => { for (let i = 0; i < bays; i++) b.at((i + 0.5) * bay - w / 2, y, 0, 0, () => pallet(b, [8, 4, 4, 8][(l * 2 + i) % 4])); });
  });
}
