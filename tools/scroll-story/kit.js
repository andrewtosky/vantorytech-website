// Shared by the homepage story (story3d.js) and the Industries page (industries3d.js):
// small helpers, the paint and metal finishes, and the products that ride on the lines.
import * as THREE from './three/three.module.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- shapes ----------
export const rbox = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
export const cyl = (rt, rb, h, s = 32) => new THREE.CylinderGeometry(rt, rb, h, s);
// several copies of one shape as a single geometry, so a crate of fruit is one thing to draw
// each spot: [x, y, z, scale x, scale y, scale z, turn]
export function cluster(base, spots) {
  const src = base.index ? base.toNonIndexed() : base, n = src.attributes.position.count * 3;
  const pos = new Float32Array(n * spots.length), nor = new Float32Array(n * spots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
  spots.forEach(([x, y, z, sx = 1, sy = sx, sz = sx, turn = 0], k) => {
    const c = src.clone().applyMatrix4(m.compose(V(x, y, z), q.setFromAxisAngle(up, turn), V(sx, sy, sz)));
    pos.set(c.attributes.position.array, k * n); nor.set(c.attributes.normal.array, k * n);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}
export const ball = new THREE.SphereGeometry(1, 16, 12), cube = new THREE.BoxGeometry(1, 1, 1);
export const sleeve = (r, h) => new THREE.CylinderGeometry(r, r, h, 40, 1, true);
export const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 40);
// a flat face for printed artwork; flat = true lays it on top of the pack
export const facePlane = (w, h, flat = false) => { const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); return g; };
// the printed side of the medicine pack
function medicineArt() {
  const c = document.createElement('canvas'); c.width = 380; c.height = 340;
  const g = c.getContext('2d');
  g.fillStyle = '#F7F8FB'; g.fillRect(0, 0, 380, 340);
  g.save(); g.translate(190, 118); g.rotate(-0.42);
  g.lineWidth = 64; g.lineCap = 'round'; g.strokeStyle = '#2350F5'; g.beginPath(); g.moveTo(-58, 0); g.lineTo(0, 0); g.stroke();
  g.strokeStyle = '#B9C6EE'; g.beginPath(); g.moveTo(4, 0); g.lineTo(58, 0); g.stroke();
  g.fillStyle = '#2350F5'; g.fillRect(-36, -32, 38, 64);
  g.restore();
  g.fillStyle = '#4F5975'; g.fillRect(60, 232, 260, 16); g.fillStyle = '#A9B3C9'; g.fillRect(60, 264, 190, 12); g.fillRect(60, 290, 220, 12);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- finishes ----------
export function makeMaterials() {
  const M = {
    white: new THREE.MeshPhysicalMaterial({ color: 0xF4F5F8, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    paint: new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xC9CED8, metalness: 0.9, roughness: 0.32 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x3A404D, metalness: 0.7, roughness: 0.4 }),
    graphite: new THREE.MeshPhysicalMaterial({ color: 0x1E2230, roughness: 0.45, metalness: 0.2, clearcoat: 0.5 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x15171D, roughness: 0.85 }),
    belt: new THREE.MeshStandardMaterial({ color: 0x23262F, roughness: 0.7 }),
    blue: new THREE.MeshPhysicalMaterial({ color: 0x2350F5, roughness: 0.3, clearcoat: 0.8 }),
    blueGlow: new THREE.MeshStandardMaterial({ color: 0x2350F5, emissive: 0x3D6BFF, emissiveIntensity: 1.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0B1020, roughness: 0.05, metalness: 0.1, clearcoat: 1 }),
    cap: new THREE.MeshPhysicalMaterial({ color: 0x2350F5, roughness: 0.35, clearcoat: 0.6 }),
    capBad: new THREE.MeshPhysicalMaterial({ color: 0xE2553A, roughness: 0.35, clearcoat: 0.6 }),
    carton: new THREE.MeshStandardMaterial({ color: 0xC8A77E, roughness: 0.92 }),
    tape: new THREE.MeshStandardMaterial({ color: 0xB08E64, roughness: 0.7 }),
    pallet: new THREE.MeshStandardMaterial({ color: 0xB99467, roughness: 0.95 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xD9B396, roughness: 0.7 }),
    hivis: new THREE.MeshStandardMaterial({ color: 0xF2A43A, roughness: 0.6, emissive: 0x3A1E00, emissiveIntensity: .2 }),
    navy: new THREE.MeshStandardMaterial({ color: 0x1C2440, roughness: 0.7 }),
    tote: new THREE.MeshStandardMaterial({ color: 0xE9ECF2, roughness: 0.5 }),
  };
  const Q = {
    label: new THREE.MeshStandardMaterial({ color: 0x2350F5, roughness: 0.5, side: THREE.DoubleSide }),
    labelBad: new THREE.MeshStandardMaterial({ color: 0xE2553A, roughness: 0.5, side: THREE.DoubleSide }),
    meat: new THREE.MeshPhysicalMaterial({ color: 0xA82A38, roughness: 0.42, clearcoat: 0.35 }),
    fat: new THREE.MeshStandardMaterial({ color: 0xF6E2D8, roughness: 0.6 }),
    film: new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.14, depthWrite: false }),
    orange: new THREE.MeshStandardMaterial({ color: 0xF08A1D, roughness: 0.55 }),
    apple: new THREE.MeshPhysicalMaterial({ color: 0x7FB02E, roughness: 0.35, clearcoat: 0.4 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x3F7A2A, roughness: 0.7 }),
    egg: new THREE.MeshStandardMaterial({ color: 0xE6BE94, roughness: 0.55 }),
    pulp: new THREE.MeshStandardMaterial({ color: 0x9C968B, roughness: 0.95 }),
    medicine: new THREE.MeshStandardMaterial({ map: medicineArt(), roughness: 0.55 }),
    honey: new THREE.MeshPhysicalMaterial({ color: 0xD8860F, roughness: 0.12, clearcoat: 1 }),
  };
  return { M, Q };
}

// ---------- products: a mix, because the system suits any production line ----------
export function makeProducts(M, Q) {
  // a slatted crate, piled with fruit
  const crateGeo = cluster(cube, [
    [0, 0.008, 0, 0.42, 0.016, 0.3],
    [0, 0.04, 0.144, 0.42, 0.05, 0.012], [0, 0.104, 0.144, 0.42, 0.05, 0.012],
    [0, 0.04, -0.144, 0.42, 0.05, 0.012], [0, 0.104, -0.144, 0.42, 0.05, 0.012],
    [0.204, 0.068, 0, 0.012, 0.122, 0.276], [-0.204, 0.068, 0, 0.012, 0.122, 0.276],
  ]);
  const fruitGeo = (() => {
    const s = [];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) s.push([(a - 1.5) * 0.097, 0.092, (b - 1) * 0.089, 0.047]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) s.push([(a - 1) * 0.1, 0.152, (b - 0.5) * 0.094, 0.047]);
    return cluster(ball, s);
  })();
  const leafGeo = cluster(ball, [[0.07, 0.196, 0.05, 0.03, 0.005, 0.015, 0.5], [-0.09, 0.196, -0.03, 0.03, 0.005, 0.015, -0.7], [0.02, 0.194, -0.06, 0.026, 0.005, 0.013, 1.2]]);
  const crate = fruit => ({ size: [0.42, 0.2, 0.3], parts: [
    [crateGeo, M.pallet, 0, 0, 0], [fruitGeo, fruit, 0, 0, 0], [leafGeo, Q.leaf, 0, 0, 0],
    [rbox(0.15, 0.07, 0.004, 0.0015), Q.label, 0, 0.072, 0.153],
  ] });
  // the sloping top of a milk carton
  const gableGeo = (() => {
    const s = new THREE.Shape(); s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.lineTo(0, 0.09); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-0.1, 0.268, 0); return g;
  })();
  const spoutGeo = cyl(0.03, 0.03, 0.022, 24); spoutGeo.rotateX(0.733);
  const milk = band => ({ size: [0.2, 0.4, 0.2], parts: [
    [rbox(0.2, 0.27, 0.2, 0.01), M.white, 0, 0.135, 0], [gableGeo, M.white, 0, 0, 0], [rbox(0.2, 0.05, 0.014, 0.005), M.white, 0, 0.376, 0],
    [rbox(0.204, 0.12, 0.204, 0.008), band, 0, 0.13, 0], [spoutGeo, M.cap, 0, 0.32, 0.057],
  ] });
  // what each product is made of: [shape, material, x, y, z]; size is [width, height, depth] for the detection boxes
  const KINDS = {
    meat: { size: [0.42, 0.11, 0.3], parts: [
      [rbox(0.42, 0.045, 0.3, 0.02), M.graphite, 0, 0.0225, 0],
      [cluster(rbox(0.178, 0.046, 0.24, 0.022), [[-0.094, 0.064, 0], [0.094, 0.064, 0]]), Q.meat, 0, 0, 0],
      [cluster(cube, [[-0.177, 0.064, 0, 0.016, 0.046, 0.2], [0.011, 0.064, 0, 0.016, 0.046, 0.2],
        [-0.1, 0.0874, -0.055, 0.07, 0.002, 0.007, 0.5], [-0.065, 0.0874, 0.035, 0.06, 0.002, 0.006, -0.5], [-0.115, 0.0874, 0.07, 0.05, 0.002, 0.006, 0.2],
        [0.085, 0.0874, -0.06, 0.06, 0.002, 0.007, -0.5], [0.125, 0.0874, -0.01, 0.06, 0.002, 0.006, 0.6], [0.07, 0.0874, 0.045, 0.05, 0.002, 0.006, 0.1]]), Q.fat, 0, 0, 0],
      [rbox(0.408, 0.062, 0.288, 0.026), Q.film, 0, 0.072, 0],
      [rbox(0.13, 0.004, 0.09, 0.002), Q.label, 0.115, 0.105, 0.075], [rbox(0.09, 0.003, 0.016, 0.001), M.white, 0.115, 0.1075, 0.062],
    ] },
    oranges: crate(Q.orange),
    milk: milk(Q.label),
    tin: { size: [0.205, 0.24, 0.205], parts: [
      [cyl(0.098, 0.098, 0.236, 40), M.steel, 0, 0.12, 0], [cluster(cyl(0.102, 0.102, 0.012, 40), [[0, 0.007, 0], [0, 0.233, 0]]), M.steel, 0, 0, 0],
      [sleeve(0.0995, 0.17), Q.label, 0, 0.12, 0], [sleeve(0.1003, 0.03), M.white, 0, 0.12, 0],
    ] },
    eggs: { size: [0.4, 0.105, 0.28], parts: [
      [rbox(0.4, 0.052, 0.28, 0.02), Q.pulp, 0, 0.026, 0],
      [cluster(ball, [...Array(15)].map((_, k) => [((k % 5) - 2) * 0.074, 0.064, (Math.floor(k / 5) - 1) * 0.085, 0.031, 0.041, 0.031])), Q.egg, 0, 0, 0],
      [rbox(0.15, 0.036, 0.004, 0.0015), Q.label, 0, 0.027, 0.1415],
    ] },
    box: { size: [0.34, 0.225, 0.26], parts: [
      [rbox(0.34, 0.22, 0.26, 0.012), M.carton, 0, 0.11, 0], [new THREE.BoxGeometry(0.06, 0.004, 0.264), M.tape, 0, 0.2205, 0],
      [rbox(0.14, 0.09, 0.004, 0.0015), Q.label, 0.06, 0.12, 0.1315], [rbox(0.1, 0.014, 0.003, 0.001), M.white, 0.06, 0.137, 0.134],
    ] },
    // a medicine pack: white carton, blue band, and a printed capsule on the front and top
    medicine: { size: [0.27, 0.19, 0.12], parts: [
      [rbox(0.27, 0.19, 0.12, 0.006), M.white, 0, 0.095, 0], [rbox(0.0725, 0.192, 0.122, 0.006), Q.label, -0.1, 0.0955, 0],
      [facePlane(0.19, 0.17), Q.medicine, 0.036, 0.095, 0.0612], [facePlane(0.19, 0.1, true), Q.medicine, 0.036, 0.1914, 0],
    ] },
    apples: crate(Q.apple),
    jar: { size: [0.19, 0.225, 0.19], parts: [
      [lathe([[0, 0], [0.085, 0], [0.095, 0.012], [0.095, 0.145], [0.084, 0.17], [0.07, 0.178], [0.07, 0.19], [0, 0.19]]), Q.honey, 0, 0, 0],
      [cyl(0.077, 0.077, 0.038, 32), M.cap, 0, 0.206, 0], [sleeve(0.0965, 0.075), M.white, 0, 0.08, 0], [sleeve(0.0973, 0.03), Q.label, 0, 0.08, 0],
    ] },
    wrongLabel: milk(Q.labelBad),
  };
  // small flat labels and clear film throw no shadow
  const flat = (kind, geo, mat) => mat === Q.film || mat === Q.label || mat === Q.labelBad || mat === Q.medicine || mat === M.white && geo !== gableGeo && kind !== KINDS.milk && kind !== KINDS.wrongLabel && kind !== KINDS.medicine;
  return { KINDS, crate, milk, flat };
}
