// The Industries page: one long line that passes through ten industries. Scrolling moves sideways along it.
// This is the readable source: it is bundled into site/assets/industries3d.min.js (see README.md), and
// site/assets/industries-loader.js loads that file.
import * as THREE from './three/three.module.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';
import { clamp, seg, ease, lerp, V, rbox, cyl, ball, cube, cluster, lathe, facePlane, makeMaterials, makeProducts } from './kit.js';

const root = document.querySelector('.ind');
const canvas = root && root.querySelector('.ind-canvas');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
if (root && canvas && webglOK()) start();
else if (root) { root.classList.remove('ind-live', 'ind-reduced'); root.classList.add('ind-static'); }

function start() {
  root.classList.remove('ind-static');
  root.classList.add('ind-live');
  if (reduce) root.classList.add('ind-reduced');

  const stage = root.querySelector('.ind-stage');
  const S = 9;            // distance from one industry to the next
  const N = 10;           // industries
  const LAST = N + 1;     // stops: 0 is the opening, 1 to 10 the industries, 11 the closing panel
  const BELT_Y = 0.9, GX = 1.0;
  const PI = Math.PI;

  // ---------- renderer, scene, light ----------
  const small = window.matchMedia('(max-width: 760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  scene.fog = new THREE.Fog(0xEEF0F4, 18, 80);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 300);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xC9CFDC, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1536 : 2048, small ? 1536 : 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6;
  scene.add(sun, sun.target);

  // ---------- finishes ----------
  const { M, Q } = makeMaterials();
  const { KINDS, crate, flat } = makeProducts(M, Q);
  const std = (color, roughness = 0.8, more) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness }, more));
  const basic = (color, more) => new THREE.MeshBasicMaterial(Object.assign({ color }, more));
  const P = {
    grass: std(0xC3D2B0, 1), floor: std(0xE1E6EE, 0.75), cool: std(0xD6E2F0, 0.6), warm: std(0xEBE1D2, 0.85),
    soil: std(0xA58B6F, 1), sprout: std(0x679A45, 0.8), leafA: std(0x7DA35C, 0.9), leafB: std(0x92B371, 0.9), bark: std(0x8A6F55, 1),
    hay: std(0xDDBC6E, 1), hayLine: std(0xB08E46, 1), tin: std(0xD4DAE3, 0.36, { metalness: 0.62 }), roof: std(0x59647A, 0.5, { metalness: 0.25 }),
    pane: new THREE.MeshPhysicalMaterial({ color: 0xBCD0FF, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.2, depthWrite: false }),
    dark: new THREE.MeshPhysicalMaterial({ color: 0x141C32, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.78 }),
    fire: basic(0xFFB870), cold: basic(0xDCE9FF), lamp: basic(0xFFFFFF), ok: basic(0x35C07F),
    coat: std(0xF5F7FA, 0.75), scrub: std(0xAEC2F4, 0.8), shirt: std(0x3A5BE0, 0.7), jean: std(0x3B4B6B, 0.8),
    sack: std(0xE4D7BB, 0.95), potato: std(0xC79C62, 0.9), tomato: new THREE.MeshPhysicalMaterial({ color: 0xD63A2A, roughness: 0.3, clearcoat: 0.5 }),
    lettuce: std(0x8CC152, 0.8, { flatShading: true }), pumpkin: std(0xE5862B, 0.6),
    salmon: new THREE.MeshPhysicalMaterial({ color: 0xF0784A, roughness: 0.4, clearcoat: 0.4 }), fish: std(0x9FB2C8, 0.28, { metalness: 0.5 }), ice: std(0xF1F7FF, 0.35),
    cheese: std(0xF1C453, 0.6), rind: std(0xD99A2B, 0.6), crust: std(0xC58843, 0.75), crustTop: std(0xE8C08A, 0.85),
    pcb: std(0x1C7A4B, 0.45), chip: std(0x14171F, 0.5), gold: std(0xE2B64A, 0.3, { metalness: 0.8 }),
    orange: std(0xF08A2A, 0.5), kraft: std(0xCDAA7D, 0.95), paper: std(0xFAFAF7, 0.9, { side: THREE.DoubleSide }), foil: std(0xD9DEE8, 0.25, { metalness: 0.85 }),
    hill: basic(0xE4E8F0, { fog: false, toneMapped: false }), hill2: basic(0xE9ECF2, { fog: false, toneMapped: false }),
    beam: basic(0x4D73FF, { transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
  };
  const noShadow = new Set([Q.film, Q.label, Q.labelBad, Q.medicine, P.pane, P.fire, P.cold, P.lamp, P.ok, P.hill, P.hill2, P.beam, P.grass, P.floor, P.cool, P.warm, M.blueGlow]);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -PI / 2; floor.receiveShadow = true; scene.add(floor);

  // ---------- everything that stands still is merged by finish, so each scene is only a few things to draw ----------
  const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), UP = V(0, 1, 0);
  const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), q0.setFromEuler(e0.set(rx, ry, rz)), V(sx, sy, sz));
  function merge(list) {
    let nv = 0, ni = 0;
    list.forEach(([g]) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const p = V(0, 0, 0), nm = new THREE.Matrix3(); let v = 0, i = 0;
    list.forEach(([g, m]) => {
      const A = g.attributes.position, B = g.attributes.normal; nm.getNormalMatrix(m);
      for (let k = 0; k < A.count; k++) {
        p.fromBufferAttribute(A, k).applyMatrix4(m).toArray(pos, (v + k) * 3);
        p.fromBufferAttribute(B, k).applyMatrix3(nm).normalize().toArray(nor, (v + k) * 3);
      }
      if (g.index) for (let k = 0; k < g.index.count; k++) idx[i++] = g.index.getX(k) + v; else for (let k = 0; k < A.count; k++) idx[i++] = k + v;
      v += A.count;
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1));
    return out;
  }
  class Batch {
    constructor() { this.by = new Map(); this.base = new THREE.Matrix4(); }
    put(geo, mat, m) { if (!this.by.has(mat)) this.by.set(mat, []); this.by.get(mat).push([geo, m.premultiply(this.base)]); return this; }
    add(geo, mat, ...at) { return this.put(geo, mat, mat4(...at)); }
    box(mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { return this.put(cube, mat, mat4(x, y, z, rx, ry, rz, w, h, d)); }
    rod(mat, a, c, r = 0.03, s = 10) {
      const p = V(...a), d = V(...c).sub(p), len = d.length();
      return this.put(cyl(r, r, len, s), mat, new THREE.Matrix4().compose(p.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1)));
    }
    at(x, y, z, ry, fn) { const was = this.base; this.base = was.clone().multiply(mat4(x, y, z, 0, ry, 0)); fn(); this.base = was; return this; }
    build(parent) {
      this.by.forEach((list, mat) => { const m = new THREE.Mesh(merge(list), mat); m.castShadow = !noShadow.has(mat); m.receiveShadow = true; parent.add(m); });
      return parent;
    }
  }
  const part = fill => { const b = new Batch(), g = new THREE.Group(); fill(b); return b.build(g); };
  // a small screen or sign drawn on a canvas
  function screen(w, h, px, draw) {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
    draw(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  }

  // ---------- products ----------
  const lens = new THREE.IcosahedronGeometry(1, 1);
  const label = (x, y, z, w = 0.13, d = 0.09) => [[rbox(w, 0.004, d, 0.002), Q.label, x, y, z], [rbox(w * 0.7, 0.003, 0.014, 0.001), M.white, x, y + 0.0025, z - d * 0.15]];
  const noLeaf = kind => ({ size: kind.size, parts: kind.parts.filter((_, i) => i !== 2) });
  const printed = (a, b, c) => {
    const s = document.createElement('canvas'); s.width = 240; s.height = 180; const g = s.getContext('2d');
    g.fillStyle = a; g.fillRect(0, 0, 240, 180);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      g.fillStyle = (i + j) % 3 === 0 ? b : (i + j) % 3 === 1 ? c : '#FFFFFF'; g.beginPath();
      const x = i * 60, y = j * 60, k = (i * 3 + j) % 4; g.moveTo(x + (k % 2) * 60, y + (k > 1 ? 60 : 0)); g.arc(x + (k % 2) * 60, y + (k > 1 ? 60 : 0), 60, [0, PI / 2, -PI / 2, PI][k], [PI / 2, PI, 0, PI * 1.5][k]); g.fill();
    }
    const t = new THREE.CanvasTexture(s); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }); noShadow.add(m);
    return { size: [0.32, 0.25, 0.22], parts: [[rbox(0.32, 0.25, 0.22, 0.006), M.white, 0, 0.125, 0], [facePlane(0.312, 0.242), m, 0, 0.125, 0.1112], [facePlane(0.312, 0.212, true), m, 0, 0.2512, 0]] };
  };
  const chips = [[-0.07, 0.054, 0.02, 0.08, 0.018, 0.08], [0.06, 0.052, -0.05, 0.05, 0.014, 0.05], [0.07, 0.052, 0.045, 0.07, 0.014, 0.035], [-0.03, 0.05, -0.075, 0.03, 0.01, 0.03], [0.02, 0.05, 0.075, 0.03, 0.01, 0.018], [-0.12, 0.05, -0.07, 0.03, 0.01, 0.02]];
  const pins = [...Array(12)].map((_, i) => [-0.125 + i * 0.0145, 0.049, 0.105, 0.008, 0.008, 0.018]);
  const caps = [[0.125, 0.06, -0.075], [0.125, 0.06, -0.035], [0.02, 0.06, -0.085]];
  const board = { size: [0.42, 0.075, 0.3], parts: [
    [rbox(0.42, 0.03, 0.3, 0.012), M.graphite, 0, 0.015, 0], [rbox(0.33, 0.014, 0.24, 0.005), P.pcb, 0, 0.038, 0], [cluster(cube, chips), P.chip, 0, 0, 0],
    [cluster(cube, pins), P.gold, 0, 0, 0], [cluster(cyl(0.014, 0.014, 0.034, 14), caps), P.foil, 0, 0, 0], [rbox(0.03, 0.03, 0.09, 0.004), M.white, 0.14, 0.058, 0.045],
  ] };
  const gearGeo = (() => {
    const s = new THREE.Shape(), T = 14;
    for (let i = 0; i < T * 4; i++) { const a = i / (T * 4) * PI * 2, r = i % 4 < 2 ? 0.175 : 0.142; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    s.closePath();
    const h = new THREE.Path(); h.absarc(0, 0, 0.05, 0, PI * 2, true); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 20 }); g.rotateX(-PI / 2); return g;
  })();
  const bracket = bad => ({ size: [0.36, 0.2, 0.24], parts: [
    [rbox(0.34, 0.045, 0.24, 0.012), M.steel, 0.02, 0.0225, 0], [rbox(0.045, 0.2, 0.24, 0.012), M.steel, -0.13, 0.1, 0], [cluster(cyl(0.024, 0.024, 0.006, 16), [[0.1, 0.046, 0.06], [0.1, 0.046, -0.06]]), M.darkSteel, 0, 0, 0],
    ...(bad ? [[cluster(cube, [[0.02, 0.047, 0, 0.17, 0.008, 0.035, 0.45]]), Q.labelBad, 0, 0, 0]] : []),
  ] });
  const wrongTin = { size: KINDS.tin.size, parts: KINDS.tin.parts.map(p => p[1] === Q.label ? [p[0], Q.labelBad, ...p.slice(2)] : p) };
  Object.assign(KINDS, {
    wrongTin, board,
    sack: { size: [0.46, 0.17, 0.3], parts: [[rbox(0.43, 0.165, 0.3, 0.07), P.sack, 0, 0.0825, 0], [cluster(cube, [[0.225, 0.08, 0, 0.05, 0.014, 0.23], [-0.225, 0.08, 0, 0.05, 0.014, 0.23]]), P.sack, 0, 0, 0], ...label(0, 0.166, 0, 0.2, 0.15)] },
    potatoes: noLeaf(crate(P.potato)), tomatoes: crate(P.tomato),
    lettuces: { size: [0.42, 0.22, 0.3], parts: [crate(P.lettuce).parts[0], [cluster(lens, [[-0.13, 0.13, 0.06, 0.082, 0.07], [0, 0.135, 0.065, 0.082, 0.07], [0.13, 0.13, 0.06, 0.082, 0.07], [-0.13, 0.13, -0.075, 0.082, 0.07], [0.005, 0.13, -0.075, 0.082, 0.07], [0.13, 0.135, -0.07, 0.082, 0.07]].map(a => [a[0], a[1], a[2], a[3], a[4], a[3], a[0] * 9])), P.lettuce, 0, 0, 0], crate(P.lettuce).parts[3]] },
    pumpkin: { size: [0.32, 0.24, 0.32], parts: [[cluster(ball, [...Array(9)].map((_, i) => { const a = i / 9 * PI * 2; return [Math.cos(a) * 0.075, 0.1, Math.sin(a) * 0.075, 0.075, 0.098, 0.075]; })), P.pumpkin, 0, 0, 0], [cyl(0.014, 0.022, 0.07, 10), P.sprout, 0, 0.215, 0]] },
    salmon: { size: [0.42, 0.11, 0.3], parts: [[rbox(0.42, 0.045, 0.3, 0.02), M.graphite, 0, 0.0225, 0], [cluster(rbox(0.34, 0.045, 0.1, 0.02), [[0, 0.064, -0.062], [0, 0.064, 0.062]]), P.salmon, 0, 0, 0],
      [cluster(cube, [...Array(12)].map((_, i) => [-0.13 + (i % 6) * 0.05, 0.0868, i < 6 ? -0.062 : 0.062, 0.006, 0.002, 0.084, 0.45])), Q.fat, 0, 0, 0], [rbox(0.408, 0.062, 0.288, 0.026), Q.film, 0, 0.072, 0], ...label(0.125, 0.105, 0.085)] },
    fish: { size: [0.44, 0.12, 0.3], parts: [[rbox(0.44, 0.06, 0.3, 0.02), M.white, 0, 0.03, 0], [cluster(cube, [...Array(26)].map((_, i) => [((i * 7) % 13 - 6) * 0.031, 0.062, ((i * 5) % 9 - 4) * 0.029, 0.034, 0.024, 0.03, i])), P.ice, 0, 0, 0],
      [cluster(ball, [[-0.01, 0.092, -0.06, 0.15, 0.026, 0.042], [0.01, 0.092, 0.06, 0.15, 0.026, 0.042]]), P.fish, 0, 0, 0], [cluster(new THREE.ConeGeometry(1, 1, 4).rotateZ(-PI / 2), [[-0.17, 0.092, -0.06, 0.07, 0.008, 0.05], [-0.15, 0.092, 0.06, 0.07, 0.008, 0.05]]), P.fish, 0, 0, 0]] },
    yoghurt: { size: [0.3, 0.13, 0.3], parts: [[cluster(cyl(0.062, 0.05, 0.12, 24), [[-0.07, 0.06, -0.07], [0.07, 0.06, -0.07], [-0.07, 0.06, 0.07], [0.07, 0.06, 0.07]]), M.white, 0, 0, 0], [rbox(0.275, 0.008, 0.275, 0.003), Q.label, 0, 0.124, 0], [cluster(cyl(0.04, 0.04, 0.003, 24), [[-0.07, 0.129, -0.07], [0.07, 0.129, -0.07], [-0.07, 0.129, 0.07], [0.07, 0.129, 0.07]]), M.white, 0, 0, 0]] },
    cheese: { size: [0.34, 0.16, 0.26], parts: [[(() => { const s = new THREE.Shape(); s.moveTo(-0.17, -0.02); s.lineTo(0.15, -0.13); s.quadraticCurveTo(0.2, 0, 0.15, 0.13); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); g.rotateX(-PI / 2); return g; })(), P.cheese, 0, 0.01, 0],
      [cluster(ball, [[-0.02, 0.158, 0.02, 0.02, 0.004], [0.07, 0.158, -0.05, 0.026, 0.004], [0.08, 0.158, 0.06, 0.018, 0.004], [-0.02, 0.09, 0.083, 0.018, 0.018, 0.006], [0.07, 0.06, 0.111, 0.024, 0.024, 0.006]]), P.rind, 0, 0, 0]] },
    bread: { size: [0.38, 0.2, 0.18], parts: [[rbox(0.37, 0.16, 0.17, 0.06), P.crust, 0, 0.08, 0], [cluster(ball, [[-0.12, 0.13, 0, 0.075, 0.055, 0.092], [-0.04, 0.135, 0, 0.075, 0.057, 0.094], [0.04, 0.135, 0, 0.075, 0.057, 0.094], [0.12, 0.13, 0, 0.075, 0.055, 0.092]]), P.crust, 0, 0, 0], [cluster(cube, [[-0.08, 0.186, 0, 0.012, 0.012, 0.1, 0.5], [0, 0.19, 0, 0.012, 0.012, 0.1, 0.5], [0.08, 0.186, 0, 0.012, 0.012, 0.1, 0.5]]), P.crustTop, 0, 0, 0], [rbox(0.12, 0.07, 0.004, 0.0015), Q.label, 0, 0.07, 0.087]] },
    cans: { size: [0.34, 0.19, 0.22], parts: [[cluster(cyl(0.05, 0.05, 0.17, 24), [...Array(6)].map((_, i) => [((i % 3) - 1) * 0.106, 0.085, i < 3 ? -0.053 : 0.053])), M.blue, 0, 0, 0], [cluster(cyl(0.042, 0.05, 0.014, 24), [...Array(6)].map((_, i) => [((i % 3) - 1) * 0.106, 0.177, i < 3 ? -0.053 : 0.053])), P.foil, 0, 0, 0], [cluster(cyl(0.0508, 0.0508, 0.03, 24), [...Array(6)].map((_, i) => [((i % 3) - 1) * 0.106, 0.1, i < 3 ? -0.053 : 0.053])), M.white, 0, 0, 0]] },
    printA: printed('#2350F5', '#8EA6FF', '#0E1530'), printB: printed('#F4B740', '#E2553A', '#0E1530'), printC: printed('#1E9E8A', '#BFE8DC', '#0E1530'),
    flatpack: { size: [0.44, 0.09, 0.32], parts: [[cluster(cube, [...Array(6)].map((_, i) => [((i * 5) % 3 - 1) * 0.006, 0.008 + i * 0.015, ((i * 7) % 3 - 1) * 0.005, 0.43, 0.012, 0.31])), P.kraft, 0, 0, 0], [cluster(cube, [[0, 0.0905, 0, 0.012, 0.002, 0.31], [0.12, 0.0905, 0, 0.004, 0.002, 0.31], [-0.12, 0.0905, 0, 0.004, 0.002, 0.31]]), M.tape, 0, 0, 0]] },
    tub: { size: [0.25, 0.18, 0.25], parts: [[cyl(0.118, 0.1, 0.15, 36), M.white, 0, 0.075, 0], [cyl(0.125, 0.125, 0.026, 36), M.blue, 0, 0.163, 0], [cyl(0.1125, 0.106, 0.06, 36), Q.label, 0, 0.08, 0]] },
    blister: { size: [0.36, 0.05, 0.28], parts: [[rbox(0.36, 0.025, 0.28, 0.01), M.tote, 0, 0.0125, 0], [cluster(rbox(0.3, 0.008, 0.11, 0.003), [[0, 0.03, -0.062], [0, 0.03, 0.062]]), P.foil, 0, 0, 0], [cluster(ball, [...Array(20)].map((_, i) => [((i % 5) - 2) * 0.056, 0.036, [-0.088, -0.036, 0.036, 0.088][Math.floor(i / 5)], 0.02, 0.012, 0.016])), M.blue, 0, 0, 0]] },
    device: { size: [0.36, 0.06, 0.28], parts: [[rbox(0.36, 0.026, 0.28, 0.01), M.tote, 0, 0.013, 0], [rbox(0.29, 0.022, 0.2, 0.01), M.graphite, 0, 0.037, 0], [rbox(0.262, 0.003, 0.172, 0.001), M.glass, 0, 0.049, 0], [rbox(0.07, 0.002, 0.07, 0.001), M.blueGlow, 0, 0.0515, 0]] },
    bracket: bracket(false), badBracket: bracket(true),
    gear: { size: [0.36, 0.09, 0.36], parts: [[gearGeo, M.steel, 0, 0.006, 0], [cyl(0.075, 0.075, 0.03, 28), M.darkSteel, 0, 0.07, 0]] },
    rim: { size: [0.42, 0.14, 0.42], parts: [[lathe([[0.15, 0], [0.19, 0], [0.208, 0.02], [0.208, 0.11], [0.19, 0.13], [0.15, 0.13], [0.145, 0.115], [0.145, 0.015], [0.15, 0]]), M.rubber, 0, 0, 0], [cluster(cube, [0, 1, 2, 3, 4].map(i => { const a = i / 5 * PI * 2; return [Math.cos(a) * 0.08, 0.11, -Math.sin(a) * 0.08, 0.14, 0.018, 0.034, a]; })), P.foil, 0, 0, 0], [cyl(0.038, 0.038, 0.03, 24), P.foil, 0, 0.115, 0], [new THREE.TorusGeometry(0.147, 0.012, 8, 40).rotateX(PI / 2), P.foil, 0, 0.118, 0]] },
    plastic: { size: [0.4, 0.2, 0.28], parts: [[cluster(cube, [[0, 0.008, 0, 0.38, 0.016, 0.26], [0, 0.1, 0.132, 0.4, 0.2, 0.016], [0, 0.1, -0.132, 0.4, 0.2, 0.016], [0.192, 0.1, 0, 0.016, 0.2, 0.25], [-0.192, 0.1, 0, 0.016, 0.2, 0.25], [0, 0.19, 0.143, 0.42, 0.024, 0.02], [0, 0.19, -0.143, 0.42, 0.024, 0.02]]), M.blue, 0, 0, 0]] },
    carton: { size: [0.44, 0.32, 0.36], parts: [[rbox(0.44, 0.32, 0.36, 0.012), M.carton, 0, 0.16, 0], [new THREE.BoxGeometry(0.07, 0.004, 0.364), M.tape, 0, 0.3205, 0], [rbox(0.15, 0.1, 0.004, 0.0015), M.white, -0.09, 0.18, 0.1815]] },
  });
  // each product as a few merged shapes, ready to be repeated along the belt
  const ready = {};
  function shapesOf(name) {
    if (ready[name]) return ready[name];
    const kind = KINDS[name], groups = new Map(), out = [];
    kind.parts.forEach(([geo, mat, x, y, z]) => {
      if (mat.map) { out.push({ geo: geo.clone().translate(x, y, z), mat, cast: false }); return; }
      const cast = !(noShadow.has(mat) || flat(kind, geo, mat)), key = mat.uuid + cast;
      if (!groups.has(key)) groups.set(key, { mat, cast, list: [] });
      groups.get(key).list.push([geo, mat4(x, y, z)]);
    });
    groups.forEach(g => out.push({ geo: merge(g.list), mat: g.mat, cast: g.cast }));
    return (ready[name] = out);
  }

  // ---------- parts of every scene: the belt, the hatch between industries and the AI camera ----------
  function belt(b, x0, x1) {
    const len = x1 - x0, cx = (x0 + x1) / 2;
    b.box(M.belt, len, 0.06, 0.52, cx, BELT_Y - 0.03, 0);
    [0.29, -0.29].forEach(z => b.add(rbox(len, 0.14, 0.05, 0.02), M.steel, cx, BELT_Y - 0.02, z));
    for (let x = x0 + 1.15; x < x1 - 0.3; x += 2.25) {
      [0.27, -0.27].forEach(z => { b.box(M.steel, 0.06, BELT_Y - 0.08, 0.06, x, (BELT_Y - 0.08) / 2, z); b.add(cyl(0.05, 0.05, 0.03, 16), M.rubber, x, 0.015, z); });
      b.box(M.steel, 0.06, 0.04, 0.6, x, 0.25, 0);
    }
  }
  // the hatch hides the moment one industry's products give way to the next
  function hatch(b, x) {
    b.add(rbox(1.0, 0.86, 0.9, 0.07), M.paint, x, BELT_Y + 0.43, 0);
    b.add(rbox(0.94, 0.78, 0.84, 0.05), M.white, x, 0.41, 0);
    b.box(M.graphite, 0.96, 0.05, 0.86, x, 0.025, 0);
    [-0.503, 0.503].forEach(o => b.box(M.rubber, 0.012, 0.46, 0.54, x + o, BELT_Y + 0.23, 0));
    b.add(rbox(1.015, 0.06, 0.915, 0.02), M.blue, x, BELT_Y + 0.7, 0);
  }
  const archGeo = (() => {
    const w = 0.7, h = 2.06, a = 0.11, r = 0.26, s = new THREE.Shape();
    s.moveTo(w, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2, false); s.lineTo(-0.14, h); s.absarc(-0.14, h - a / 2, a / 2, PI / 2, PI * 1.5, false);
    s.lineTo(w - r, h - a); s.absarc(w - r, h - r, r - a, PI / 2, 0, true); s.lineTo(w - a, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 12 });
    g.rotateY(PI / 2); g.translate(-0.065, 0, 0); return g;
  })();
  const beamGeo = new THREE.ConeGeometry(0.4, 0.86, 4, 1, true).rotateY(PI / 4);
  function arch(b, x) {
    b.add(archGeo, M.paint, x, 0, 0); b.add(rbox(0.36, 0.05, 0.36, 0.02), M.graphite, x, 0.025, -0.645); b.add(rbox(0.158, 0.07, 0.14, 0.02), M.blue, x, 1.5, -0.645);
    b.add(rbox(0.3, 0.2, 0.26, 0.04), M.graphite, x, 1.84, 0); b.add(cyl(0.07, 0.08, 0.07, 28), M.glass, x, 1.72, 0);
    b.box(M.blueGlow, 0.16, 0.014, 0.012, x, 1.88, 0.131);
    b.add(beamGeo, P.beam, x, BELT_Y + 0.43, 0);
  }
  function slab(b, x0, x1, z0, z1, mat) {
    const w = (x1 - x0) / 2, d = (z1 - z0) / 2, r = 0.5, s = new THREE.Shape();
    s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.absarc(w - r, -d + r, r, -PI / 2, 0); s.lineTo(w, d - r); s.absarc(w - r, d - r, r, 0, PI / 2); s.lineTo(-w + r, d); s.absarc(-w + r, d - r, r, PI / 2, PI); s.lineTo(-w, -d + r); s.absarc(-w + r, -d + r, r, PI, PI * 1.5);
    b.add(new THREE.ShapeGeometry(s, 8).rotateX(-PI / 2), mat, (x0 + x1) / 2, 0.004, (z0 + z1) / 2);
  }
  const capsule = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 14);
  function person(b, x, z, ry, top, { hat = 'hard', legs = M.navy, reach = 0, apron = null } = {}) {
    b.at(x, 0, z, ry, () => {
      [-0.1, 0.1].forEach(o => { b.add(capsule(0.075, 0.68), legs, 0, 0.44, o); b.add(rbox(0.24, 0.08, 0.12, 0.03), M.rubber, 0.05, 0.04, o); });
      b.add(rbox(0.26, 0.2, 0.4, 0.08), legs, 0, 0.88, 0); b.add(rbox(0.28, 0.56, 0.46, 0.11), top, 0, 1.2, 0);
      if (top === M.hivis) b.add(rbox(0.285, 0.05, 0.465, 0.02), M.paint, 0, 1.1, 0);
      if (top === P.coat || top === P.scrub) b.add(rbox(0.29, 0.5, 0.47, 0.08), top, 0, 0.82, 0);
      if (apron) { b.add(rbox(0.05, 0.74, 0.4, 0.02), apron, 0.135, 0.96, 0); b.add(rbox(0.05, 0.3, 0.24, 0.02), apron, 0.135, 1.36, 0); }
      [-0.29, 0.29].forEach(o => b.add(capsule(0.06, 0.46), top, reach ? 0.2 : 0.02, reach ? 1.24 : 1.13, o * (reach ? 0.9 : 1), 0, 0, reach));
      b.add(cyl(0.055, 0.06, 0.08, 16), M.skin, 0, 1.52, 0); b.add(new THREE.SphereGeometry(0.115, 24, 18), M.skin, 0, 1.66, 0);
      const dome = new THREE.SphereGeometry(0.128, 24, 12, 0, PI * 2, 0, PI / 2), cap = hat === 'straw' ? P.hay : hat === 'hard' ? M.paint : hat === 'blue' ? P.scrub : P.coat;
      const soft = hat === 'net' || hat === 'blue'; b.add(dome, cap, soft ? -0.012 : 0, soft ? 1.675 : 1.7, 0);
      if (!soft) b.add(cyl(hat === 'straw' ? 0.23 : 0.16, hat === 'straw' ? 0.23 : 0.16, 0.012, 28), cap, hat === 'straw' ? 0 : 0.03, 1.7, 0);
    });
  }
  const corrugated = (r, h, n = 24) => lathe([...Array(n + 1)].map((_, i) => [r + (i % 2 ? 0.018 : 0), h * i / n]));
  const turn = (g, k) => { g.rotation.z = k; };

  // ---------- the ten industries ----------
  // each one: products on the belt, what stands behind it, what moves, and where its label points
  const SETS = [
    { // 1. Farms
      line: ['sack', 'potatoes', 'pumpkin', 'sack', 'potatoes', 'sack', 'pumpkin', 'potatoes', 'sack', 'pumpkin'],
      pin: V(-1.3, 1.62, -1.85),
      make(b, g) {
        slab(b, -9.5, 4.35, -11, 1.5, P.grass);
        // young plants in rows
        const spots = [];
        for (let r = 0; r < 6; r++) {
          const z = -2.6 - r * 0.95;
          b.add(rbox(6.2, 0.12, 0.36, 0.055), P.soil, -5.6, 0.04, z);
          for (let i = 0; i < 17; i++) { const x = -8.5 + i * 0.36, k = 0.9 + ((i * 7 + r * 3) % 5) * 0.07; spots.push([x, 0.17, z, 0.09 * k, 0.09 * k, 0.05, i], [x, 0.16, z, 0.05, 0.07 * k, 0.1 * k, i + 0.6]); }
        }
        b.add(cluster(new THREE.SphereGeometry(1, 8, 6), spots), P.sprout);
        // machinery shed
        b.at(1.5, 0, -7.4, 0, () => {
          [-2.2, -0.75, 0.75, 2.2].forEach(x => b.box(M.steel, 0.1, 2.3, 0.1, x, 1.15, 1.5));
          b.box(P.tin, 4.6, 2.3, 0.08, 0, 1.15, -1.5); [-2.3, 2.3].forEach(x => b.box(P.tin, 0.08, 2.3, 3.0, x, 1.15, 0));
          [-1, 1].forEach(s => b.box(P.roof, 5.0, 0.08, 1.85, 0, 2.62, s * 0.85, s * 0.36));
          b.box(M.blue, 5.02, 0.12, 0.05, 0, 2.28, 1.72);
          for (let i = 0; i < 6; i++) b.box(P.hay, 0.8, 0.42, 0.5, -1.4 + (i % 3) * 0.86, 0.21 + Math.floor(i / 3) * 0.43, -0.6);
        });
        // grain silos
        [[3.35, -3.9, 0.78, 2.3], [3.0, -6.0, 0.7, 2.7]].forEach(([x, z, r, h]) => {
          const y = 0.95;
          for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.3; b.rod(M.steel, [x + Math.cos(a) * r * 0.93, 0, z + Math.sin(a) * r * 0.93], [x + Math.cos(a) * r * 0.93, y + 0.2, z + Math.sin(a) * r * 0.93], 0.035); }
          b.add(new THREE.ConeGeometry(r, 0.72, 40), P.tin, x, y - 0.33, z, PI); b.add(corrugated(r, h), P.tin, x, y, z);
          b.add(new THREE.ConeGeometry(r * 1.05, 0.5, 40), P.tin, x, y + h + 0.25, z); b.add(cyl(0.1, 0.1, 0.1, 20), M.steel, x, y + h + 0.5, z);
          b.add(cyl(r + 0.026, r + 0.026, 0.16, 40), M.blue, x, y + h - 0.32, z);
          [-0.13, 0.13].forEach(o => b.rod(M.steel, [x + o, 0.3, z + r + 0.07], [x + o, y + h, z + r + 0.07], 0.014, 6));
          for (let i = 0; i < 13; i++) b.rod(M.steel, [x - 0.13, 0.45 + i * 0.23, z + r + 0.07], [x + 0.13, 0.45 + i * 0.23, z + r + 0.07], 0.01, 6);
        });
        // water tank and pump
        b.add(corrugated(0.72, 1.45, 18), P.tin, 0.05, 0, -2.75); b.add(new THREE.ConeGeometry(0.77, 0.22, 40), P.roof, 0.05, 1.56, -2.75);
        b.add(rbox(1.0, 0.8, 0.62, 0.04), M.tote, -1.42, 0.4, -1.85);
        b.at(-1.42, 0.8, -1.85, 0, () => {
          b.add(rbox(0.76, 0.08, 0.46, 0.03), M.darkSteel, 0, 0.04, 0); b.add(cyl(0.17, 0.17, 0.42, 28), M.blue, -0.1, 0.31, 0, 0, 0, PI / 2); b.add(cyl(0.12, 0.17, 0.05, 28), M.graphite, -0.33, 0.31, 0, 0, 0, PI / 2);
          for (let i = 0; i < 5; i++) b.add(cyl(0.184, 0.184, 0.014, 28), M.blue, -0.24 + i * 0.07, 0.31, 0, 0, 0, PI / 2);
          b.add(cyl(0.22, 0.22, 0.17, 32), M.blue, 0.22, 0.33, 0, 0, 0, PI / 2); b.rod(M.steel, [0.3, 0.33, 0], [0.62, 0.33, 0], 0.05, 16); b.rod(M.steel, [0.62, 0.33, 0], [0.98, 0.33, -0.5], 0.05, 16); b.add(ball, M.steel, 0.62, 0.33, 0, 0, 0, 0, 0.056);
          b.add(cyl(0.06, 0.06, 0.05, 20), M.blueGlow, -0.02, 0.51, 0);
        });
        // tractor
        b.at(-3.45, 0, -2.25, 0.32, () => {
          const wheel = (x, r, z, w) => { b.add(cyl(r, r, w, 32), M.rubber, x, r, z, PI / 2); b.add(cyl(r * 0.56, r * 0.56, w + 0.03, 28), M.paint, x, r, z, PI / 2); b.add(cyl(r * 0.18, r * 0.18, w + 0.07, 16), M.graphite, x, r, z, PI / 2); const n = Math.round(r * 34); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; b.box(M.rubber, 0.055, 0.05, w * 0.98, x + Math.cos(a) * r, r + Math.sin(a) * r, z, 0, 0, a); } };
          [-1, 1].forEach(s => { wheel(-0.62, 0.62, s * 0.52, 0.32); wheel(0.86, 0.38, s * 0.48, 0.22); b.add(rbox(1.0, 0.08, 0.4, 0.035), M.blue, -0.62, 1.3, s * 0.54); });
          b.add(rbox(1.9, 0.22, 0.4, 0.05), M.graphite, 0.1, 0.66, 0); b.add(rbox(1.2, 0.48, 0.56, 0.12), M.blue, 0.62, 1.0, 0); b.box(M.graphite, 0.03, 0.34, 0.4, 1.225, 0.98, 0);
          b.box(P.lamp, 0.03, 0.07, 0.12, 1.232, 1.1, 0.17); b.box(P.lamp, 0.03, 0.07, 0.12, 1.232, 1.1, -0.17);
          b.add(rbox(0.9, 0.86, 0.86, 0.06), P.dark, -0.42, 1.62, 0); b.add(rbox(1.04, 0.09, 1.0, 0.04), M.paint, -0.42, 2.09, 0); b.add(rbox(0.94, 0.12, 0.9, 0.04), M.blue, -0.42, 1.2, 0);
          [[-0.85, 0.41], [0.01, 0.41], [-0.85, -0.41], [0.01, -0.41]].forEach(([x, z]) => b.box(M.graphite, 0.05, 0.88, 0.05, x, 1.62, z));
          b.rod(M.steel, [0.7, 1.2, -0.2], [0.7, 1.78, -0.2], 0.035, 14);
        });
        // windmill tower
        const H = 3.7, X = 1.55, Z = -3.6, half = k => lerp(0.5, 0.07, k);
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => b.rod(P.tin, [X + a * 0.5, 0, Z + c * 0.5], [X + a * 0.07, H, Z + c * 0.07], 0.022, 8));
        const lv = [0, 0.26, 0.48, 0.66, 0.82], ring = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
        lv.forEach((k, i) => ring.forEach((r0, j) => {
          const r1 = ring[(j + 1) % 4], w = half(k), y = H * k;
          if (k) b.rod(P.tin, [X + r0[0] * w, y, Z + r0[1] * w], [X + r1[0] * w, y, Z + r1[1] * w], 0.013, 6);
          if (i < lv.length - 1) { const w2 = half(lv[i + 1]), y2 = H * lv[i + 1]; b.rod(P.tin, [X + r0[0] * w, y, Z + r0[1] * w], [X + r1[0] * w2, y2, Z + r1[1] * w2], 0.007, 5); }
        }));
        const head = new THREE.Group(); head.position.set(X, H + 0.1, Z); head.rotation.y = -0.5; g.add(head);
        head.add(part(c => { c.add(rbox(0.16, 0.16, 0.34, 0.04), M.graphite, 0, 0, 0); c.rod(P.tin, [0, 0, -0.1], [0, 0.06, -1.05], 0.014, 6); c.box(M.blue, 0.012, 0.42, 0.52, 0, 0.08, -1.2); }));
        const fan = part(c => {
          for (let i = 0; i < 18; i++) { const m = new THREE.Matrix4().makeRotationZ(i / 18 * PI * 2).multiply(mat4(0.5, 0, 0, 0.55, 0, 0, 0.44, 0.15, 0.01)); c.put(cube, P.tin, m); }
          [0.36, 0.64].forEach(r => c.add(new THREE.TorusGeometry(r, 0.01, 6, 44), P.tin, 0, 0, 0.01)); c.add(cyl(0.07, 0.07, 0.1, 20), M.graphite, 0, 0, 0, PI / 2);
        });
        fan.position.z = 0.26; head.add(fan);
        const waves = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.182, 48), basic(0x4D73FF, { transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.position.set(-1.44, 1.34, -1.85); g.add(m); return m; });
        return t => { turn(fan, t * 1.5); waves.forEach((w, i) => { const k = (t * 0.55 + i / 3) % 1; w.scale.setScalar(1 + k * 3); w.material.opacity = (1 - k) * 0.75; }); };
      },
    },
    { // 2. Fruit and vegetables
      line: ['apples', 'tomatoes', 'oranges', 'lettuces', 'apples', 'oranges', 'tomatoes', 'lettuces', 'oranges', 'apples'],
      pin: V(GX, 2.12, 0),
      make(b) {
        slab(b, -4.35, 4.35, -11, 1.5, P.grass);
        const fol = new THREE.SphereGeometry(1, 12, 9);
        const crown = cluster(fol, [[0, 1.5, 0, 0.6], [0.42, 1.32, 0.12, 0.44], [-0.42, 1.36, -0.02, 0.46], [0.08, 1.3, 0.42, 0.42], [-0.08, 1.28, -0.42, 0.42], [0.1, 1.92, 0.02, 0.42]]);
        const dots = r => cluster(new THREE.SphereGeometry(1, 10, 8), [[0.2, 1.72, 0.52], [-0.24, 1.55, 0.55], [0.5, 1.4, 0.5], [-0.56, 1.3, 0.38], [0.06, 1.18, 0.82], [0.72, 1.25, 0.34], [-0.2, 1.98, 0.34], [0.36, 2.06, 0.3], [-0.72, 1.5, 0.28], [0.3, 1.1, 0.7], [-0.36, 1.12, 0.66]].map(p => [...p, r]));
        const row = (z, xs, s) => xs.forEach((x, i) => {
          const k = s * (0.94 + ((i * 5) % 4) * 0.04); b.rod(P.bark, [x, 0, z], [x, 1.2 * k, z], 0.07 * k, 10);
          b.add(crown, i % 2 ? P.leafA : P.leafB, x, 0, z, 0, i * 1.3, 0, k); b.add(dots(0.07), i % 2 ? Q.orange : P.tomato, x, 0, z, 0, 0, 0, k);
        });
        row(-4.1, [-3.75, -2.0, -0.25], 1.0); row(-5.9, [-3.0, -1.2, 0.6, 2.4, 4.0], 1.06); row(-7.9, [-3.8, -2.0, -0.2, 1.6, 3.4], 1.1);
        // big wooden bins, heaped with fruit
        const bin = (x, y, z, ry, mat) => b.at(x, y, z, ry, () => {
          const w = 1.16, h = 0.72, d = 0.98;
          for (let i = 0; i < 4; i++) { const yy = 0.15 + i * 0.165; [d / 2, -d / 2].forEach(zz => b.box(M.pallet, w, 0.13, 0.03, 0, yy, zz)); [w / 2, -w / 2].forEach(xx => b.box(M.pallet, 0.03, 0.13, d, xx, yy, 0)); }
          [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => b.box(M.tape, 0.07, h, 0.07, a * (w / 2 - 0.05), h / 2, c * (d / 2 - 0.05)));
          b.box(M.tape, w, 0.05, d, 0, h - 0.13, 0);
          if (mat) { const sp = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) sp.push([(i - 3.5) * 0.132 + (j % 2) * 0.05 - 0.025, h - 0.05 + 0.05 * Math.cos((i - 3.5) * 0.42) * Math.cos((j - 3) * 0.45), (j - 3) * 0.125, 0.073]); b.add(cluster(new THREE.SphereGeometry(1, 12, 9), sp), mat); }
        });
        bin(2.25, 0, -2.1, 0.06, null); bin(2.25, 0.74, -2.1, 0.02, Q.apple); bin(3.6, 0, -2.25, -0.08, Q.orange);
        person(b, -2.35, -2.35, -PI / 2 + 0.5, P.shirt, { hat: 'straw', legs: P.jean, reach: -1.1 });
        b.at(-2.13, 1.02, -2.02, -PI / 2 + 0.5, () => { crate(Q.apple).parts.forEach(([geo, mat, x, y, z]) => b.add(geo, mat, x, y, z, 0, PI / 2, 0)); });
      },
    },
    { // 3. Meat and seafood
      line: ['meat', 'salmon', 'meat', 'fish', 'salmon', 'meat', 'fish', 'meat', 'salmon', 'fish'],
      pin: V(GX, 2.12, 0),
      make(b, g) {
        slab(b, -4.35, 4.35, -6.2, 1.5, P.cool);
        // insulated cold room wall with a sliding door
        const Z = -3.5, H = 3.0;
        b.box(M.white, 3.3, H, 0.2, -0.35, H / 2, Z); b.box(M.white, 1.0, H, 0.2, 3.85, H / 2, Z); b.box(M.white, 2.1, H - 2.3, 0.2, 2.35, 2.3 + (H - 2.3) / 2, Z);
        for (let x = -1.9; x < 4.4; x += 0.82) if (x < 1.3 || x > 3.4) b.box(M.tote, 0.012, H, 0.012, x, H / 2, Z + 0.103);
        b.box(M.blue, 6.4, 0.1, 0.22, 1.18, H + 0.02, Z); b.box(M.steel, 6.4, 0.22, 0.03, 1.18, 0.11, Z + 0.112);
        b.box(P.cold, 2.05, 2.28, 0.02, 2.35, 1.14, Z - 0.9);
        [[1.32, 0.09], [3.38, 0.09]].forEach(([x, w]) => b.box(M.blue, w, 2.35, 0.26, x, 1.17, Z)); b.box(M.blue, 2.14, 0.09, 0.26, 2.35, 2.34, Z);
        b.add(rbox(1.25, 2.3, 0.1, 0.03), M.paint, 3.55, 1.16, Z + 0.22); b.box(M.steel, 3.5, 0.08, 0.08, 2.9, 2.5, Z + 0.2); b.box(M.steel, 0.05, 0.4, 0.06, 3.05, 1.15, Z + 0.3); b.box(P.pane, 0.5, 0.4, 0.02, 3.65, 1.65, Z + 0.28);
        // trays on a rack inside the cold room
        for (let i = 0; i < 3; i++) { b.box(M.steel, 1.5, 0.03, 0.5, 2.1, 0.5 + i * 0.6, Z - 0.5); for (let j = 0; j < 3; j++) { b.box(M.graphite, 0.4, 0.05, 0.3, 1.6 + j * 0.46, 0.54 + i * 0.6, Z - 0.45); b.box(i % 2 ? P.salmon : Q.meat, 0.32, 0.05, 0.2, 1.6 + j * 0.46, 0.59 + i * 0.6, Z - 0.45); } }
        // fan unit
        b.add(rbox(2.0, 0.6, 0.5, 0.05), M.paint, -0.55, 2.4, Z + 0.36);
        const fans = [-1.2, -0.55, 0.1].map(x => {
          b.add(cyl(0.24, 0.24, 0.05, 32), M.graphite, x, 2.4, Z + 0.62, PI / 2); b.add(new THREE.TorusGeometry(0.24, 0.018, 8, 36), M.steel, x, 2.4, Z + 0.65);
          const f = part(c => { for (let i = 0; i < 5; i++) c.put(cube, M.steel, new THREE.Matrix4().makeRotationZ(i / 5 * PI * 2).multiply(mat4(0.115, 0, 0, 0.5, 0, 0, 0.18, 0.09, 0.008))); c.add(cyl(0.045, 0.045, 0.04, 16), M.blue, 0, 0, 0, PI / 2); });
          f.position.set(x, 2.4, Z + 0.66); g.add(f); return f;
        });
        const temp = screen(0.46, 0.24, 230, (c, w, h) => { c.fillStyle = '#0B1230'; c.fillRect(0, 0, w, h); c.fillStyle = '#8FD0FF'; c.font = '600 78px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2 °C', w / 2, h / 2 + 4); });
        b.add(rbox(0.54, 0.32, 0.06, 0.02), M.graphite, 0.86, 1.62, Z + 0.13); temp.position.set(0.86, 1.62, Z + 0.163); g.add(temp);
        // steel bench with tubs of fish on ice
        b.at(-2.9, 0, -2.0, 0, () => {
          b.add(rbox(2.1, 0.05, 0.8, 0.015), M.steel, 0, 0.9, 0); b.box(M.steel, 2.0, 0.03, 0.7, 0, 0.3, 0);
          [[-0.95, 0.33], [0.95, 0.33], [-0.95, -0.33], [0.95, -0.33]].forEach(([x, z]) => b.box(M.steel, 0.05, 0.9, 0.05, x, 0.45, z));
          [-0.6, 0.12].forEach(x => {
            b.add(rbox(0.62, 0.24, 0.5, 0.03), M.blue, x, 1.05, 0); b.box(P.ice, 0.54, 0.02, 0.42, x, 1.17, 0);
            b.add(cluster(cube, [...Array(22)].map((_, i) => [((i * 7) % 11 - 5) * 0.045, 1.19, ((i * 5) % 7 - 3) * 0.055, 0.06, 0.05, 0.055, i])), P.ice, x, 0, 0);
            b.add(cluster(ball, [[-0.05, 1.23, -0.1, 0.22, 0.035, 0.055, 0.1], [0.02, 1.235, 0.02, 0.22, 0.035, 0.055, -0.12], [-0.02, 1.23, 0.13, 0.22, 0.035, 0.055, 0.05]]), P.fish, x, 0, 0);
          });
        });
        person(b, -1.35, -2.35, PI + 0.5, P.shirt, { hat: 'net', legs: P.coat, reach: -1.15, apron: P.coat });
        return t => fans.forEach((f, i) => turn(f, -t * 5 + i));
      },
    },
    { // 4. Dairy and eggs
      line: ['milk', 'eggs', 'yoghurt', 'cheese', 'milk', 'eggs', 'milk', 'yoghurt', 'eggs', 'cheese'],
      pin: V(GX, 2.12, 0),
      make(b) {
        slab(b, -4.35, 4.35, -6.6, 1.5, P.cool);
        const vat = (x, z, r, h) => {
          const y = 0.55, dome = new THREE.SphereGeometry(r, 40, 14, 0, PI * 2, 0, PI / 2);
          for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + 0.7; b.rod(M.steel, [x + Math.cos(a) * r * 0.8, 0, z + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.8, y + 0.15, z + Math.sin(a) * r * 0.8], 0.045, 12); }
          b.add(cyl(r, r, h, 48), P.tin, x, y + h / 2, z); b.add(dome, P.tin, x, y + h, z, 0, 0, 0, 1, 0.36, 1); b.add(dome, P.tin, x, y, z, PI, 0, 0, 1, 0.3, 1);
          [0.16, 0.84].forEach(k => b.add(cyl(r + 0.012, r + 0.012, 0.05, 48), M.steel, x, y + h * k, z)); b.add(cyl(r + 0.014, r + 0.014, 0.2, 48), M.blue, x, y + h * 0.6, z);
          b.add(cyl(0.16, 0.16, 0.08, 28), M.steel, x, y + h + r * 0.36, z);
          [-0.12, 0.12].forEach(o => b.rod(M.steel, [x + r * 0.5 + o, 0.2, z + r * 0.92], [x + r * 0.5 + o, y + h + 0.25, z + r * 0.92], 0.014, 6)); for (let i = 0; i < 11; i++) b.rod(M.steel, [x + r * 0.5 - 0.12, 0.4 + i * 0.24, z + r * 0.92], [x + r * 0.5 + 0.12, 0.4 + i * 0.24, z + r * 0.92], 0.01, 6);
        };
        vat(3.5, -3.1, 0.78, 2.5); vat(1.75, -3.7, 0.78, 2.9); vat(0.0, -4.2, 0.74, 2.5);
        // pipes from the vats to the filler
        b.rod(M.steel, [3.5, 0.3, -2.0], [-2.0, 0.3, -2.0], 0.05, 16); [3.5, 1.75, 0].forEach((x, i) => { b.rod(M.steel, [x, 0.3, -2.0], [x, 0.3, [-3.1, -3.7, -4.2][i]], 0.05, 16); b.add(cyl(0.1, 0.1, 0.05, 20), M.blue, x, 0.44, -2.0); b.rod(M.steel, [x, 0.3, -2.0], [x, 0.44, -2.0], 0.02, 8); });
        // filler
        b.at(-2.1, 0, -2.05, 0, () => {
          b.add(rbox(1.5, 0.85, 0.95, 0.05), M.paint, 0, 0.45, 0); b.add(rbox(1.5, 0.3, 0.95, 0.05), M.paint, 0, 1.92, 0); b.box(P.pane, 1.42, 0.9, 0.86, 0, 1.32, 0); b.box(M.blue, 1.52, 0.05, 0.97, 0, 1.76, 0);
          [[-0.72, 0.44], [0.72, 0.44], [-0.72, -0.44], [0.72, -0.44]].forEach(([x, z]) => b.box(M.steel, 0.05, 0.95, 0.05, x, 1.34, z));
          [-0.45, -0.15, 0.15, 0.45].forEach(x => { b.rod(M.steel, [x, 1.78, 0], [x, 1.42, 0], 0.03, 12); KINDS.milk.parts.forEach(([geo, mat, px, py, pz]) => b.add(geo, mat, x + px, 0.9 + py, pz)); });
        });
        // a stand of egg trays
        for (let i = 0; i < 7; i++) b.add(rbox(1.0, 0.075, 0.72, 0.02), Q.pulp, -3.75, 0.2 + i * 0.085, -2.0, 0, (i % 3 - 1) * 0.02, 0);
        [[-0.38], [0], [0.38]].forEach(([o]) => b.box(M.pallet, 0.12, 0.12, 0.76, -3.75 + o, 0.08, -2.0)); b.box(M.pallet, 1.06, 0.03, 0.78, -3.75, 0.15, -2.0);
        b.add(cluster(ball, [...Array(48)].map((_, i) => [((i % 8) - 3.5) * 0.118, 0, (Math.floor(i / 8) - 2.5) * 0.11, 0.045, 0.06, 0.045])), Q.egg, -3.75, 0.77, -2.0);
      },
    },
    { // 5. Bakery, food and drink
      line: ['bread', 'tin', 'jar', 'cans', 'bread', 'wrongTin', 'jar', 'box', 'cans', 'tin'], bad: 5,
      pin: V(GX, 2.12, 0),
      make(b, g) {
        slab(b, -4.35, 4.35, -5.8, 1.5, P.warm);
        const loaf = (x, y, z, s = 1, ry = 0) => KINDS.bread.parts.slice(0, 3).forEach(([geo, mat, px, py, pz]) => b.put(geo, mat, mat4(x, y, z, 0, ry, 0, s).multiply(mat4(px, py, pz))));
        // oven
        b.at(2.75, 0, -2.9, 0, () => {
          b.add(rbox(3.1, 0.95, 1.7, 0.06), M.paint, 0, 0.55, 0); b.add(rbox(3.1, 0.75, 1.7, 0.06), M.paint, 0, 1.95, 0); b.box(M.graphite, 3.0, 0.12, 1.6, 0, 0.06, 0);
          [-1.45, 1.45].forEach(x => b.add(rbox(0.2, 0.7, 1.7, 0.04), M.paint, x, 1.3, 0)); b.box(M.graphite, 2.75, 0.62, 0.05, 0, 1.3, -0.75);
          b.box(P.fire, 2.7, 0.05, 1.3, 0, 1.585, 0); b.box(P.fire, 2.7, 0.62, 0.02, 0, 1.3, -0.72); b.box(M.darkSteel, 2.7, 0.04, 1.6, 0, 1.03, 0.05);
          [-0.95, -0.32, 0.32, 0.95].forEach(x => { loaf(x, 1.05, 0.35, 1.3, 0.05); loaf(x + 0.1, 1.05, -0.2, 1.3, -0.04); });
          b.box(M.blue, 3.12, 0.06, 1.72, 0, 2.2, 0); b.rod(M.steel, [0.9, 2.3, -0.3], [0.9, 3.3, -0.3], 0.16, 28); b.rod(M.steel, [-0.8, 2.3, -0.3], [-0.8, 3.0, -0.3], 0.12, 28);
          b.add(rbox(0.5, 0.34, 0.05, 0.02), M.graphite, -1.0, 1.95, 0.87); [0.5, 0.8, 1.1].forEach(x => b.add(cyl(0.06, 0.06, 0.05, 24), M.graphite, x, 1.95, 0.87, PI / 2));
        });
        const hmi = screen(0.42, 0.26, 210, (c, w, h) => { c.fillStyle = '#0B1230'; c.fillRect(0, 0, w, h); c.strokeStyle = '#FFB870'; c.lineWidth = 6; c.beginPath(); [80, 60, 66, 44, 52, 40].forEach((y, i) => c[i ? 'lineTo' : 'moveTo'](24 + i * 32, y)); c.stroke(); c.fillStyle = '#5BD69A'; c.beginPath(); c.arc(32, h - 26, 9, 0, 7); c.fill(); });
        hmi.position.set(1.75, 1.95, -2.9 + 0.898); g.add(hmi);
        // rack of loaves cooling
        [-3.4, -2.1].forEach((X, n) => {
          [[-0.5, 0.3], [0.5, 0.3], [-0.5, -0.3], [0.5, -0.3]].forEach(([x, z]) => { b.box(M.steel, 0.04, 1.85, 0.04, X + x, 1.0, -2.3 + z); b.add(cyl(0.06, 0.06, 0.04, 16), M.rubber, X + x, 0.06, -2.3 + z, PI / 2); });
          for (let i = 0; i < 5; i++) { b.box(M.steel, 1.0, 0.025, 0.62, X, 0.24 + i * 0.36, -2.3); [-0.25, 0.22].forEach((x, k) => { if ((i + k + n) % 5) loaf(X + x, 0.255 + i * 0.36, -2.18, 1.08, 0.04 * k); loaf(X + x, 0.255 + i * 0.36, -2.42, 1.08, 0); }); }
        });
        person(b, -0.6, -2.35, -PI / 2 - 0.3, P.coat, { hat: 'net', legs: P.jean, apron: P.shirt });
      },
    },
    { // 6. Packaging
      line: ['printA', 'flatpack', 'printB', 'tub', 'printC', 'flatpack', 'printA', 'tub', 'printB', 'printC'],
      pin: V(GX, 2.12, 0),
      make(b, g) {
        slab(b, -4.35, 4.35, -5.8, 1.5, P.floor);
        // reels of board and paper
        const reel = (x, y, mat, r) => { b.add(cyl(r, r, 1.15, 48), mat, x, y, -2.5, PI / 2); b.add(cyl(0.11, 0.11, 1.17, 24), M.graphite, x, y, -2.5, PI / 2); [0.24, 0.36, 0.48].forEach(k => { if (k < r - 0.04) b.add(new THREE.TorusGeometry(k, 0.006, 5, 40), M.tape, x, y, -1.922); }); };
        reel(-3.55, 0.56, P.kraft, 0.56); reel(-2.4, 0.56, P.paper, 0.56); reel(-2.97, 1.53, P.kraft, 0.56);
        // printing press: a web of paper running over and under its rollers
        const Z0 = -3.3, Z1 = -2.2, R = 0.24, rolls = [[0.35, 0.75], [1.15, 1.95], [1.95, 0.75], [2.75, 1.95], [3.6, 0.95]];
        b.box(M.graphite, 4.2, 0.3, 1.5, 2.0, 0.15, (Z0 + Z1) / 2); b.add(rbox(4.2, 2.35, 0.1, 0.04), M.paint, 2.0, 1.45, Z0 - 0.12); b.box(M.blue, 4.22, 0.08, 0.12, 2.0, 2.6, Z0 - 0.12);
        rolls.forEach(([x, y], i) => { b.add(cyl(R, R, Z1 - Z0 + 0.06, 36), i % 2 ? M.darkSteel : M.steel, x, y, (Z0 + Z1) / 2, PI / 2); b.add(cyl(0.05, 0.05, Z1 - Z0 + 0.2, 16), M.graphite, x, y, (Z0 + Z1) / 2, PI / 2); });
        [1.95, 3.6].forEach((x, i) => { const y = [0.75, 0.95][i] + 0.47; b.add(cyl(0.2, 0.2, Z1 - Z0, 32), i ? P.orange : M.blue, x, y + 0.0, (Z0 + Z1) / 2, PI / 2); });
        // the path of the paper around the rollers
        const path = [[-0.6, 0.75 - R]]; rolls.forEach(([x, y], i) => { const up = i % 2, n = 12; for (let k = 0; k <= n; k++) { const a = up ? lerp(PI * 0.94, PI * 0.06, k / n) : lerp(-PI * 0.94, -PI * 0.06, k / n); path.push([x + Math.cos(a) * (R + 0.008), y + Math.sin(a) * (R + 0.008)]); } });
        path.push([4.2, 1.5]);
        const vs = [], ns = [], ix = [];
        path.forEach(([x, y], i) => { const a = path[Math.max(0, i - 1)], c = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l; [Z0 + 0.06, Z1 - 0.02].forEach(z => { vs.push(x, y, z); ns.push(nx, ny, 0); }); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
        const web = new THREE.BufferGeometry(); web.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); web.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); web.setIndex(ix);
        b.add(web, P.paper);
        // flat board ready to fold
        [[-1.05, 0.0]].forEach(([x]) => { for (let i = -1; i <= 1; i++) b.box(M.pallet, 0.12, 0.1, 0.8, x + i * 0.42, 0.05, -2.2); b.box(M.pallet, 1.0, 0.03, 0.82, x, 0.115, -2.2); for (let i = 0; i < 13; i++) b.box(P.kraft, 0.92, 0.036, 0.74, x + ((i * 5) % 3 - 1) * 0.01, 0.15 + i * 0.042, -2.2 + ((i * 7) % 3 - 1) * 0.01); });
        const hmi = screen(0.5, 0.32, 250, (c, w, h) => { c.fillStyle = '#0B1230'; c.fillRect(0, 0, w, h); ['#2350F5', '#F08A2A', '#35C07F', '#E9ECF2'].forEach((k, i) => { c.fillStyle = k; c.fillRect(22 + i * 54, 28, 42, 60); }); c.fillStyle = '#5BD69A'; c.fillRect(22, 112, 150, 14); });
        b.add(rbox(0.6, 0.42, 0.06, 0.02), M.graphite, 0.35, 2.05, Z0 - 0.03); hmi.position.set(0.35, 2.05, Z0 + 0.003); g.add(hmi);
      },
    },
    { // 7. Medical and pharmaceutical
      line: ['medicine', 'blister', 'medicine', 'tub', 'medicine', 'blister', 'medicine', 'blister', 'tub', 'medicine'],
      pin: V(GX, 2.12, 0),
      make(b, g) {
        slab(b, -4.35, 4.35, -6.2, 1.5, P.cool);
        // clean room behind glass
        const Z = -2.7, H = 2.85;
        b.box(M.white, 4.7, H, 0.12, 2.0, H / 2, -5.2); b.box(M.paint, 4.7, 0.16, 2.6, 2.0, H + 0.06, -3.95); b.box(M.paint, 4.7, 0.5, 0.1, 2.0, 0.25, Z);
        [-0.35, 0.82, 2.0, 3.18, 4.35].forEach(x => b.box(M.paint, 0.08, H, 0.1, x, H / 2, Z)); b.box(P.pane, 4.6, H - 0.55, 0.03, 2.0, 0.5 + (H - 0.55) / 2, Z); b.box(M.blue, 4.72, 0.06, 0.12, 2.0, 0.52, Z);
        [0.6, 2.0, 3.4].forEach(x => b.box(P.lamp, 0.95, 0.03, 0.6, x, H - 0.05, -3.9));
        b.at(2.7, 0, -4.1, 0, () => { b.add(rbox(1.9, 0.9, 0.9, 0.08), M.paint, 0, 0.5, 0); b.add(rbox(1.7, 0.75, 0.75, 0.12), P.pane, 0, 1.32, 0); b.add(rbox(1.9, 0.12, 0.9, 0.05), M.blue, 0, 1.75, 0); [-0.55, -0.2, 0.15, 0.5].forEach((x, i) => { KINDS.medicine.parts.slice(0, 2).forEach(([geo, mat, px, py, pz]) => b.add(geo, mat, x + px, 0.95 + py, pz)); }); });
        person(b, 0.55, -4.0, 0.15, P.scrub, { hat: 'blue', legs: P.scrub, reach: -1.15 });
        // blister packing machine
        b.at(-2.5, 0, -2.2, 0, () => {
          b.add(rbox(2.3, 0.95, 1.0, 0.08), M.paint, 0, 0.52, 0); b.box(M.graphite, 2.2, 0.08, 0.9, 0, 0.04, 0); b.add(rbox(1.5, 0.62, 0.8, 0.14), P.pane, -0.25, 1.3, 0); b.box(M.steel, 1.5, 0.05, 0.6, -0.25, 1.02, 0);
          b.box(P.foil, 1.45, 0.012, 0.34, -0.25, 1.06, 0.02); b.add(cluster(ball, [...Array(36)].map((_, i) => [-0.92 + (i % 12) * 0.122, 1.07, -0.08 + Math.floor(i / 12) * 0.1, 0.038, 0.022, 0.03])), M.blue);
          b.add(cyl(0.3, 0.3, 0.3, 40), P.foil, 0.85, 1.42, 0, PI / 2); b.add(cyl(0.07, 0.07, 0.34, 20), M.graphite, 0.85, 1.42, 0, PI / 2); b.box(M.blue, 2.32, 0.05, 1.02, 0, 0.86, 0);
          b.rod(M.graphite, [-1.0, 1.0, 0.36], [-1.0, 1.75, 0.36], 0.022, 10); b.add(rbox(0.5, 0.34, 0.05, 0.02), M.graphite, -1.0, 1.86, 0.38);
        });
        const hmi = screen(0.43, 0.27, 215, (c, w, h) => { c.fillStyle = '#0B1230'; c.fillRect(0, 0, w, h); c.fillStyle = '#8FA6FF'; c.fillRect(22, 26, 110, 14); c.fillStyle = '#5BD69A'; [0, 1, 2].forEach(i => { c.beginPath(); c.arc(34, 66 + i * 24, 8, 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.5)'; [0, 1, 2].forEach(i => c.fillRect(54, 60 + i * 24, 120 - i * 20, 11)); });
        hmi.position.set(-3.5, 1.86, -2.2 + 0.407); g.add(hmi);
      },
    },
    { // 8. Electronics
      line: ['board', 'device', 'board', 'board', 'device', 'board', 'board', 'device', 'board', 'board'],
      pin: V(-2.1, 2.2, -2.2), phone: -1.25,
      make(b, g) {
        slab(b, -4.35, 4.35, -5.6, 1.5, P.floor);
        // placement machines with their parts reels
        [1.75, 3.45].forEach((x, n) => b.at(x, 0, -2.7, 0, () => {
          b.add(rbox(1.6, 1.0, 1.3, 0.06), M.paint, 0, 0.56, 0); b.box(M.graphite, 1.5, 0.1, 1.2, 0, 0.05, 0); b.add(rbox(1.56, 0.62, 1.2, 0.12), P.dark, 0, 1.36, 0); b.add(rbox(1.6, 0.14, 1.3, 0.05), M.paint, 0, 1.72, 0); b.box(M.blue, 1.62, 0.05, 1.32, 0, 1.03, 0);
          for (let i = 0; i < 9; i++) { b.add(cyl(0.13, 0.13, 0.05, 28), [M.blue, M.white, M.graphite][i % 3], -0.6 + i * 0.15, 0.72, 0.72, PI / 2, 0.9, 0); b.add(cyl(0.04, 0.04, 0.06, 16), P.foil, -0.6 + i * 0.15, 0.72, 0.725, PI / 2, 0.9, 0); }
          b.rod(M.steel, [0.6, 1.78, -0.3], [0.6, 2.05, -0.3], 0.02, 8); b.add(cyl(0.045, 0.045, 0.09, 18), P.ok, 0.6, 2.1, -0.3); b.add(cyl(0.045, 0.045, 0.09, 18), M.tote, 0.6, 2.2, -0.3);
          b.add(rbox(0.44, 0.3, 0.05, 0.02), M.graphite, -0.45, 1.38, 0.63);
        }));
        // assembly bench with a camera and step-by-step screen
        b.at(-2.3, 0, -2.3, 0, () => {
          b.add(rbox(2.5, 0.06, 0.9, 0.02), M.paint, 0, 0.92, 0); [[-1.15, -0.38], [1.15, -0.38], [-1.15, 0.38], [1.15, 0.38]].forEach(([x, z]) => b.box(M.steel, 0.06, 0.9, 0.06, x, 0.45, z));
          b.box(M.paint, 0.06, 1.5, 0.06, 1.2, 1.65, -0.4); b.box(M.paint, 0.06, 1.5, 0.06, -1.2, 1.65, -0.4); b.box(M.paint, 2.46, 0.06, 0.06, 0, 2.38, -0.4); b.box(P.lamp, 1.7, 0.03, 0.1, 0, 2.33, -0.34);
          b.box(M.paint, 0.05, 0.05, 0.5, 0.2, 2.38, -0.17); b.add(rbox(0.2, 0.15, 0.18, 0.03), M.graphite, 0.2, 2.28, 0.05); b.add(cyl(0.045, 0.055, 0.05, 22), M.glass, 0.2, 2.18, 0.05);
          b.add(new THREE.ConeGeometry(0.42, 1.12, 4, 1, true).rotateY(PI / 4), P.beam, 0.2, 1.52, 0.05);
          [-1.0, -0.72, -0.44].forEach((x, i) => b.add(rbox(0.24, 0.15, 0.22, 0.02), i % 2 ? M.blue : M.tote, x, 1.02, -0.28));
          board.parts.forEach(([geo, mat, x, y, z]) => b.put(geo, mat, mat4(0.2, 0.95, 0.08, 0, 0.1, 0, 1.15).multiply(mat4(x, y, z))));
          b.add(rbox(0.76, 0.5, 0.04, 0.02), M.graphite, 0.72, 1.72, -0.33);
        });
        const steps = screen(0.7, 0.44, 420, (c, w, h) => {
          c.fillStyle = '#0B1230'; c.fillRect(0, 0, w, h);
          [1, 1, 1, 0].forEach((done, i) => { const y = 26 + i * 58; c.fillStyle = i === 3 ? '#2350F5' : 'rgba(255,255,255,.07)'; c.fillRect(22, y, w - 44, 46); c.fillStyle = done ? '#5BD69A' : '#FFFFFF'; c.beginPath(); c.arc(50, y + 23, 11, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(78, y + 17, [210, 160, 240, 190][i], 13); });
        });
        steps.position.set(-2.3 + 0.72, 1.72, -2.3 - 0.308); g.add(steps);
        person(b, -2.35, -3.15, -PI / 2, P.shirt, { hat: 'net', legs: P.jean, reach: -1.05 });
      },
    },
    { // 9. Automotive, metal and plastics
      line: ['bracket', 'gear', 'rim', 'plastic', 'badBracket', 'gear', 'rim', 'bracket', 'plastic', 'gear'], bad: 4,
      pin: V(GX, 2.12, 0),
      make(b, g) {
        slab(b, -4.35, 4.35, -6.2, 1.5, P.floor);
        // car body on a stand
        b.at(-2.35, 0.34, -3.3, 0, () => {
          const s = new THREE.Shape(); s.moveTo(-1.78, 0.3); s.lineTo(-1.8, 0.62); s.quadraticCurveTo(-1.76, 0.84, -1.5, 0.88); s.lineTo(-1.12, 0.93); s.quadraticCurveTo(-0.7, 1.4, -0.3, 1.42); s.lineTo(0.35, 1.4); s.quadraticCurveTo(0.7, 1.34, 1.02, 0.92); s.lineTo(1.62, 0.8); s.quadraticCurveTo(1.86, 0.74, 1.86, 0.5); s.lineTo(1.84, 0.3);
          s.lineTo(1.6, 0.26); s.absarc(1.22, 0.3, 0.38, 0, PI, false); s.lineTo(-0.76, 0.24); s.absarc(-1.14, 0.3, 0.38, 0, PI, false); s.closePath();
          b.add(new THREE.ExtrudeGeometry(s, { depth: 1.36, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.09, bevelSegments: 5, curveSegments: 16 }), M.paint, 0, 0, -0.68);
          const w = new THREE.Shape(); w.moveTo(-0.92, 0.98); w.quadraticCurveTo(-0.62, 1.3, -0.3, 1.32); w.lineTo(-0.02, 1.315); w.lineTo(-0.02, 0.97); w.closePath(); const w2 = new THREE.Shape(); w2.moveTo(0.06, 0.97); w2.lineTo(0.06, 1.31); w2.lineTo(0.33, 1.3); w2.quadraticCurveTo(0.6, 1.24, 0.86, 0.95); w2.closePath();
          [w, w2].forEach(k => b.add(new THREE.ExtrudeGeometry(k, { depth: 0.012, bevelEnabled: false }), M.glass, 0, 0, 0.772));
          b.box(M.graphite, 0.012, 0.6, 0.008, 0.02, 0.68, 0.775); b.box(M.steel, 0.16, 0.022, 0.02, -0.2, 0.86, 0.782); b.box(M.steel, 0.16, 0.022, 0.02, 0.62, 0.84, 0.782);
          b.box(P.lamp, 0.05, 0.09, 0.3, 1.9, 0.62, 0.42);
          [[1.22, 0.3], [-1.14, 0.3]].forEach(([x, y]) => { b.add(cyl(0.33, 0.33, 0.24, 36), M.rubber, x, y, 0.62, PI / 2); b.add(cyl(0.2, 0.2, 0.26, 28), P.foil, x, y, 0.625, PI / 2); b.add(cyl(0.05, 0.05, 0.28, 16), M.graphite, x, y, 0.625, PI / 2); });
        });
        [-3.2, -1.5].forEach(x => { b.box(M.blue, 0.16, 0.5, 1.2, x, 0.25, -3.3); b.box(M.graphite, 0.5, 0.06, 1.5, x, 0.03, -3.3); });
        // press
        const X = 3.25, Z = -2.8;
        [-0.95, 0.95].forEach(o => b.add(rbox(0.34, 2.9, 1.2, 0.06), M.graphite, X + o, 1.45, Z)); b.add(rbox(2.3, 0.72, 1.3, 0.08), M.blue, X, 2.75, Z); b.add(rbox(2.0, 0.75, 1.25, 0.05), M.graphite, X, 0.38, Z); b.box(M.steel, 1.4, 0.1, 0.95, X, 0.8, Z); b.box(M.steel, 0.5, 0.05, 0.4, X, 0.87, Z);
        const ram = part(c => { c.add(rbox(1.35, 0.34, 0.95, 0.04), M.steel, 0, 0, 0); c.box(M.darkSteel, 0.9, 0.16, 0.7, 0, -0.24, 0); [-0.4, 0.4].forEach(x => c.rod(M.steel, [x, 0.1, 0], [x, 1.1, 0], 0.09, 20)); });
        g.add(ram);
        // robot arm
        const arm = new THREE.Group(); arm.position.set(0.75, 0, -2.55); g.add(arm);
        arm.add(part(c => { c.add(cyl(0.34, 0.38, 0.12, 40), M.graphite, 0, 0.06, 0); }));
        const yaw = part(c => { c.add(cyl(0.26, 0.3, 0.5, 40), M.paint, 0, 0.37, 0); c.add(cyl(0.305, 0.305, 0.05, 40), M.blue, 0, 0.62, 0); c.add(cyl(0.2, 0.2, 0.42, 36), M.paint, 0, 0.78, 0, PI / 2); }); arm.add(yaw);
        const shoulder = part(c => { c.add(rbox(1.05, 0.22, 0.24, 0.1), M.paint, 0.525, 0, 0); c.add(cyl(0.15, 0.15, 0.34, 32), M.graphite, 1.05, 0, 0, PI / 2); c.add(cyl(0.155, 0.155, 0.04, 32), M.blue, 1.05, 0, 0.17, PI / 2); }); shoulder.position.y = 0.78; yaw.add(shoulder);
        const elbow = part(c => { c.add(rbox(1.0, 0.16, 0.18, 0.08), M.paint, 0.5, 0, 0); c.add(cyl(0.1, 0.1, 0.22, 28), M.graphite, 1.0, 0, 0, PI / 2); }); elbow.position.x = 1.05; shoulder.add(elbow);
        const wrist = part(c => { c.rod(M.steel, [0, 0, 0], [0, -0.2, 0], 0.06, 20); c.add(rbox(0.3, 0.05, 0.26, 0.015), M.graphite, 0, -0.23, 0); KINDS.gear.parts.forEach(([geo, mat, x, y, z]) => c.add(geo, mat, x, y - 0.34, z, 0, 0, 0, 1.1)); }); wrist.position.x = 1.0; elbow.add(wrist);
        return t => {
          const k = t * 0.5, down = Math.pow(0.5 + 0.5 * Math.sin(t * 1.1), 3); ram.position.set(X, lerp(1.95, 1.3, down), Z);
          yaw.rotation.y = -0.35 + Math.sin(k) * 0.35; const a = 1.12 + Math.sin(k * 1.3) * 0.1, c = -1.55 + Math.cos(k * 1.3) * 0.14; shoulder.rotation.z = a; elbow.rotation.z = c; wrist.rotation.z = -(a + c);
        };
      },
    },
    { // 10. Warehouses and cold storage
      line: ['carton', 'box', 'carton', 'carton', 'box', 'carton', 'box', 'carton', 'carton', 'box'], end: 0.35, gate: -1.15, phone: 2.1,
      pin: null,
      make(b, g) {
        slab(b, -4.35, 4.35, -7.4, 1.5, P.floor);
        // pallet racking
        const Z = -4.9, bays = [-0.55, 2.0, 4.55], levels = [0.02, 1.42, 2.72];
        bays.forEach(x => [-0.45, 0.45].forEach(o => b.box(M.blue, 0.09, 3.7, 0.09, x, 1.85, Z + o)));
        levels.slice(1).forEach(y => [-0.45, 0.45].forEach(o => b.box(P.orange, 5.1, 0.12, 0.06, 2.0, y - 0.07, Z + o)));
        const stack = (x, y, z, n, seed) => {
          for (let i = -1; i <= 1; i++) b.box(M.pallet, 0.12, 0.1, 0.86, x + i * 0.43, y + 0.05, z); b.box(M.pallet, 1.04, 0.03, 0.88, x, y + 0.115, z);
          for (let i = 0; i < n; i++) { const l = Math.floor(i / 4), c = i % 4; b.box((i + seed) % 7 === 3 ? M.white : M.carton, 0.48, 0.38, 0.41, x + (c % 2 ? 0.25 : -0.25), y + 0.325 + l * 0.39, z + (c > 1 ? 0.215 : -0.215)); b.box(M.tape, 0.06, 0.382, 0.412, x + (c % 2 ? 0.25 : -0.25), y + 0.326 + l * 0.39, z + (c > 1 ? 0.216 : -0.214)); }
        };
        levels.forEach((y, l) => bays.slice(0, 2).forEach((x, i) => [0.68, 1.87].forEach((o, k) => { const n = [8, 8, 4, 8, 6, 8][(l * 2 + i + k) % 6]; if ((l + i * 2 + k) % 8 !== 5) stack(x + o, y, Z, n, l + i + k); })));
        // cold store door
        b.at(-3.2, 0, -3.1, 0.24, () => { b.add(rbox(2.1, 2.6, 0.18, 0.04), M.white, 0, 1.3, 0); b.box(M.blue, 1.42, 2.22, 0.2, -0.1, 1.11, 0.01); b.box(P.cold, 1.24, 2.08, 0.2, -0.1, 1.04, 0.02); for (let i = 0; i < 7; i++) b.box(P.pane, 0.16, 2.06, 0.012, -0.63 + i * 0.177, 1.04, 0.13 + (i % 2) * 0.012); });
        // forklift, driver and the zone around it
        const lift = new THREE.Group(); g.add(lift);
        const FL = new THREE.MeshPhysicalMaterial({ color: 0xF0A23C, roughness: 0.4, clearcoat: 0.6 });
        lift.add(part(c => {
          c.add(rbox(1.3, 0.62, 1.0, 0.08), FL, 0, 0.52, 0); c.add(rbox(0.42, 0.85, 1.0, 0.08), M.graphite, -0.6, 0.62, 0); c.add(rbox(0.4, 0.42, 0.5, 0.06), M.graphite, -0.1, 1.04, 0);
          [[-0.5, 0.42], [-0.5, -0.42], [0.42, 0.42], [0.42, -0.42]].forEach(([x, z]) => c.box(M.graphite, 0.05, 1.3, 0.05, x, 1.48, z)); c.add(rbox(1.05, 0.05, 0.95, 0.02), M.graphite, -0.04, 2.14, 0);
          [-0.3, 0.3].forEach(z => c.box(M.darkSteel, 0.08, 2.2, 0.08, 0.75, 1.1, z)); c.box(M.darkSteel, 0.06, 0.55, 0.8, 0.82, 0.45, 0); [-0.24, 0.24].forEach(z => c.box(M.darkSteel, 1.0, 0.05, 0.12, 1.35, 0.12, z));
          [[-0.45, 0.52], [-0.45, -0.52], [0.45, 0.52], [0.45, -0.52]].forEach(([x, z]) => { c.add(cyl(0.24, 0.24, 0.2, 28), M.rubber, x, 0.24, z, PI / 2); c.add(cyl(0.12, 0.12, 0.21, 20), M.steel, x, 0.24, z, PI / 2); });
          c.at(1.35, 0.15, 0, 0, () => { for (let i = -1; i <= 1; i++) c.box(M.pallet, 1.0, 0.1, 0.12, 0, 0.05, i * 0.38); [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]].forEach(([x, z]) => { c.box(M.carton, 0.46, 0.36, 0.42, x, 0.28, z); c.box(M.tape, 0.06, 0.362, 0.422, x, 0.281, z); }); });
          c.add(rbox(0.3, 0.44, 0.4, 0.1), M.hivis, -0.12, 1.42, 0); c.add(new THREE.SphereGeometry(0.11, 22, 16), M.skin, -0.1, 1.77, 0); c.add(new THREE.SphereGeometry(0.122, 22, 12, 0, PI * 2, 0, PI / 2), M.paint, -0.1, 1.8, 0); c.add(cyl(0.15, 0.15, 0.012, 24), M.paint, -0.07, 1.8, 0);
          [-0.17, 0.17].forEach(z => c.add(capsule(0.05, 0.3), M.hivis, 0.05, 1.44, z, 0, 0, -1.15)); c.add(new THREE.TorusGeometry(0.13, 0.018, 10, 28), M.graphite, 0.24, 1.34, 0, 0, PI / 2, 0); c.add(cyl(0.05, 0.05, 0.06, 16), M.blueGlow, -0.4, 2.2, 0);
        }));
        const ringMat = basic(0x4D73FF, { transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }), fillMat = basic(0xE2553A, { transparent: true, opacity: 0, depthWrite: false });
        const zone = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.77, 96), ringMat), fill = new THREE.Mesh(new THREE.CircleGeometry(1.7, 96), fillMat);
        [zone, fill].forEach((m, i) => { m.rotation.x = -PI / 2; m.position.set(0.55, 0.014 - i * 0.003, 0); m.scale.set(1.25, 0.86, 1); lift.add(m); });
        const walker = part(c => person(c, 0, 0, 0, M.hivis)); g.add(walker);
        this.walker = walker;
        let k = 0.16;
        return (t, dt, here) => {
          // the forklift rolls in and stops; the person waits until someone arrives at this stop, steps into its zone, then back out
          if (here || k < 0.16 || k > 0.2) k = (k + dt * 0.11) % 1;
          const go = ease(seg(k, 0, 0.16)) - ease(seg(k, 0.86, 1)), step = ease(seg(k, 0.16, 0.3)) - ease(seg(k, 0.6, 0.74));
          lift.position.set(lerp(1.2, 1.75, go), 0, -1.35); walker.position.set(4.15 - step * 0.35, Math.abs(Math.sin(step * 9)) * 0.02, lerp(-3.75, -2.15, step)); walker.rotation.y = -PI / 2 - 0.25 - step * 0.45;
          const near = step > 0.55; this.near = near;
          ringMat.color.setHex(near ? 0xE2553A : 0x4D73FF); fillMat.opacity = near ? 0.13 + 0.05 * Math.sin(t * 7) : 0;
        };
      },
    },
    { // the closing panel: an empty place on the line
      line: [], pin: V(GX, 1.5, 0), empty: true,
      make(b) { slab(b, -4.35, 9.5, -5.8, 1.5, P.floor); },
    },
  ];

  // ---------- put the line together ----------
  const mtx = new THREE.Matrix4(), one = V(1, 1, 1), spot = V(0, 0, 0);
  const sets = SETS.map((d, i) => {
    const g = new THREE.Group(); g.position.x = i * S; scene.add(g);
    const b = new Batch(), moving = new THREE.Group(), gate = d.gate === undefined ? GX : d.gate, end = d.end === undefined ? S / 2 : d.end;
    g.add(moving);
    const tick = d.make.call(d, b, moving);
    belt(b, i ? -S / 2 : -S / 2, d.empty ? S * 1.1 : end); hatch(b, -S / 2); if (d.end !== undefined) hatch(b, end + 0.1); arch(b, gate);
    b.build(g);
    // products: one repeated shape per kind and finish
    const byKind = {}; d.line.forEach((k, n) => (byKind[k] = byKind[k] || []).push(n));
    const fleets = Object.keys(byKind).map(k => ({ at: byKind[k], meshes: shapesOf(k).map(s => { const m = new THREE.InstancedMesh(s.geo, s.mat, byKind[k].length); m.castShadow = s.cast; m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; }) }));
    return { g, x: i * S, d, tick, gate, end, fleets, items: d.line.map((k, n) => ({ slot: n, x: 0, on: true, kind: KINDS[k], turn: (((n * 37) % 7) - 3) * 0.02 })) };
  });
  const GAP = S / 10;
  let fresh = true; // the first picture, or the first after a jump: nothing has been seen yet, so anything can move
  const offScreen = x => { const o = toScreen(corner.set(x, BELT_Y, 0), [0, 0]), m = view.pxPerUnit * 0.5; return o[0] < -m || o[0] > view.w + m; };
  // Until a stop's camera comes into view, its faulty product is always the next one to reach that camera, so the label shows
  // as soon as someone arrives. It gets there by trading places with another product, and only while both are off screen.
  function lineUpFault(s) {
    const from = s.gate - 0.69, bad = s.items[s.d.bad], next = s.items.find(it => it.x > from && it.x <= from + GAP);
    if (!next || next === bad || !(fresh || (offScreen(s.x + bad.x) && offScreen(s.x + next.x)))) return;
    [bad.slot, next.slot, bad.x, next.x] = [next.slot, bad.slot, next.x, bad.x];
  }
  function moveProducts(s, t) {
    s.items.forEach(it => { it.x = -S / 2 + ((it.slot * GAP + t * 0.34) % S); });
    if (s.d.bad !== undefined) lineUpFault(s);
    s.fleets.forEach(f => {
      f.at.forEach((n, j) => {
        const it = s.items[n];
        it.on = it.x > -S / 2 + 0.36 && it.x < Math.min(S / 2 - 0.36, s.end - 0.1);
        mtx.compose(spot.set(it.x, BELT_Y, 0), q0.setFromAxisAngle(UP, it.turn), it.on ? one : tiny);
        f.meshes.forEach(m => m.setMatrixAt(j, mtx));
      });
      f.meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    });
  }
  const tiny = V(1e-4, 1e-4, 1e-4);

  // green ticks that rise from each product once it has been checked
  const tickTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill(); g.fillStyle = '#1E9E6A'; g.beginPath(); g.arc(48, 48, 40, 0, 7); g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(30, 50); g.lineTo(43, 63); g.lineTo(67, 35); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const ticks = [...Array(6)].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tickTex, transparent: true, depthWrite: false, toneMapped: false })); m.visible = false; scene.add(m); return m; });

  // pale hills, then factory roofs, far behind the line
  (() => {
    const g = new THREE.Group(); scene.add(g);
    const shape = (pts, mat, z) => { const s = new THREE.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1])); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); m.position.z = z; g.add(m); };
    const hills = (x0, x1, h, z, mat, w, o) => { const p = [[x0, 0]]; for (let x = x0; x <= x1; x += 0.6) { const f = Math.min(1, (x - x0) / 8, (x1 - x) / 9); p.push([x, Math.max(0, f) * h * (0.62 + 0.24 * Math.sin(x * w + o) + 0.14 * Math.sin(x * w * 2.3 + o * 2))]); } p.push([x1, 0]); shape(p, mat, z); };
    hills(-60, 40, 5.4, -27, P.hill2, 0.16, 1); hills(-52, 30, 3.4, -21, P.hill, 0.22, 3);
    const roofs = (x0, x1, z, mat, k, seed) => {
      let x = x0, i = seed; const p = [[x0, 0]];
      while (x < x1) {
        const w = 5 + (i * 7 % 5) * 1.5, h = k * (2.2 + (i * 5 % 4) * 0.7), kind = i % 4;
        if (kind === 0) { const n = 4; for (let j = 0; j < n; j++) p.push([x + w * j / n, h], [x + w * j / n, h + 0.9 * k], [x + w * (j + 1) / n, h]); }
        else if (kind === 1) p.push([x, h], [x + w / 2, h + 0.7 * k], [x + w, h]);
        else if (kind === 2) p.push([x, h], [x + w * 0.62, h], [x + w * 0.62, h + 2.4 * k], [x + w * 0.7, h + 2.4 * k], [x + w * 0.7, h], [x + w, h]);
        else p.push([x, h * 1.25], [x + w, h * 1.25]);
        p.push([x + w, 0.7 * k], [x + w + 1.4, 0.7 * k]); x += w + 1.4; i++;
      }
      p.push([x, 0]); shape(p, mat, z);
    };
    roofs(26, 150, -27, P.hill2, 1.0, 1); roofs(20, 140, -21, P.hill, 0.62, 2);
  })();

  // ---------- where the camera stands ----------
  const view = { d: 11, ty: 1.9, w: 1, h: 1, pxPerUnit: 1, gap: 1, phone: false };
  const camPos = V(0, 0, 0), camTgt = V(0, 0, 0), pA = V(0, 0, 0), tA = V(0, 0, 0);
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === view.w && h === view.h)) return;
    const a = w / h, phone = window.matchMedia('(max-width: 760px)').matches && a < 1.15;
    renderer.setSize(w, h, false);
    camera.fov = phone ? 30 : 26; camera.aspect = a;
    const W = phone ? 4.7 : a < 1.3 ? lerp(6.4, 9.0, clamp((a - 0.7) / 0.6, 0, 1)) : 9.2;
    const H = Math.max(W / a, 4.5), tan = Math.tan(camera.fov * PI / 360);
    Object.assign(view, { d: H / (2 * tan), ty: BELT_Y + H * (phone ? 0.25 : 0.215), w, h, phone, pxPerUnit: h / H });
    view.gap = phone ? w : Math.max(w * 0.9, S * view.pxPerUnit);
    scene.fog.near = view.d + 7; scene.fog.far = view.d + 66;
    camera.updateProjectionMatrix();
  }
  const shiftAt = s => { if (!view.phone) return 0; const u = Math.max(1, s) - 1, i = Math.floor(u), a = SETS[i], b = SETS[Math.min(i + 1, SETS.length - 1)]; return lerp(a.phone || 0, b.phone || 0, u - i); };
  function cameraAt(s, drag) {
    const x = (Math.max(1, s) - 1) * S + shiftAt(s) - drag, d = view.d;
    camPos.set(x - d * 0.085, view.ty + d * 0.1, d); camTgt.set(x, view.ty, 0);
    if (s < 1) {
      // the opening looks down the whole line, then comes round to the first industry
      const k = ease(1 - clamp(s, 0, 1)), z = view.phone ? 1.3 : 1;
      pA.set(-12.5 * z, 5.6 * z, 11.5 * z); tA.set(5.0, view.phone ? 3.0 : 2.25, -3.2);
      camPos.lerp(pA, k); camTgt.lerp(tA, k);
    }
    camera.position.copy(camPos); camera.lookAt(camTgt); camera.updateMatrixWorld();
    const sx = s < 1 ? lerp(3, x, clamp(s, 0, 1)) : x;
    sun.position.set(sx + 5, 14, 8); sun.target.position.set(sx, 0, -1.5);
  }

  // ---------- text, labels and boxes over the scene ----------
  const panels = [...root.querySelectorAll('.ind-panel')], pinEls = [...root.querySelectorAll('.ind-pin')];
  const num = root.querySelector('.ind-num'), bar = root.querySelector('.ind-bar i'), hint = root.querySelector('.ind-hint');
  const prev = root.querySelector('.ind-prev'), next = root.querySelector('.ind-next');
  const boxEl = document.createElement('div'); boxEl.className = 'ind-box'; root.querySelector('.ind-labels').prepend(boxEl);
  const corner = V(0, 0, 0), tmp = V(0, 0, 0);
  const toScreen = (v, out) => { tmp.copy(v).project(camera); out[0] = (tmp.x * 0.5 + 0.5) * view.w; out[1] = (-tmp.y * 0.5 + 0.5) * view.h; return out; };
  function drawBox(cx, cy, cz, hx, hy, hz, ry = 0) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const o = [0, 0], c = Math.cos(ry), s = Math.sin(ry);
    for (let i = 0; i < 8; i++) { const a = i & 1 ? hx : -hx, b = i & 4 ? hz : -hz; corner.set(cx + a * c + b * s, cy + (i & 2 ? hy : -hy), cz - a * s + b * c); toScreen(corner, o); x0 = Math.min(x0, o[0]); x1 = Math.max(x1, o[0]); y0 = Math.min(y0, o[1]); y1 = Math.max(y1, o[1]); }
    boxEl.style.transform = 'translate(' + (x0 - 4).toFixed(1) + 'px,' + (y0 - 4).toFixed(1) + 'px)'; boxEl.style.width = (x1 - x0 + 8).toFixed(1) + 'px'; boxEl.style.height = (y1 - y0 + 8).toFixed(1) + 'px';
  }
  const AT_STOP = 0.2; // this close to a stop counts as being there: its label can show
  let active = -1, cut = 0;
  const keepClear = () => { const c = Math.max(0, Math.round(stage.getBoundingClientRect().bottom - window.innerHeight)); if (c !== cut) { cut = c; stage.style.setProperty('--ind-cut', c + 'px'); } };
  function overlay(s, dragPx) {
    const k = clamp(Math.round(s), 0, LAST), off = Math.abs(s - k);
    panels.forEach((el, i) => {
      const u = i - s, far = Math.abs(u) > 0.75;
      if (far) { if (el.style.opacity !== '0') el.style.opacity = '0'; return; }
      el.style.opacity = (1 - clamp((Math.abs(u) - 0.16) / 0.42, 0, 1)).toFixed(3);
      el.style.transform = 'translate3d(' + (u * view.gap + dragPx).toFixed(1) + 'px,0,0)';
    });
    if (k !== active) {
      active = k;
      panels.forEach((el, i) => el.classList.toggle('ind-on', i === k));
      if (num) num.textContent = String(clamp(k, 1, N)).padStart(2, '0');
      if (prev) prev.disabled = k === 0; if (next) next.disabled = k === LAST;
    }
    if (bar) bar.style.transform = 'scaleX(' + clamp((s - 0.5) / N, 0, 1).toFixed(4) + ')';
    if (hint) hint.style.opacity = s > 0.12 ? 0 : 1;
    // the label and the detection box belong to the industry in view
    const set = sets[k - 1], show = !!set && off < AT_STOP; let boxed = false, bad = false, pinAt = set && set.d.pin, pinOn = !!pinAt;
    if (show) {
      if (set.d.empty) { drawBox(set.x + GX, BELT_Y + 0.23, 0, 0.27, 0.22, 0.2); boxed = true; }
      else if (set.d.walker) { const w = set.d.walker.position; pinAt = corner.set(w.x, 1.98, w.z); pinOn = set.d.near; if (pinOn) { const p = pinAt.clone(); drawBox(set.x + w.x, 0.95, w.z, 0.32, 0.98, 0.32); pinAt = p; boxed = bad = true; } }
      else {
        const n = set.items.findIndex(it => it.on && Math.abs(it.x - set.gate) < 0.36);
        if (n >= 0) { const it = set.items[n], z = it.kind.size; bad = n === set.d.bad; drawBox(set.x + it.x, BELT_Y + z[1] / 2, 0, z[0] / 2 + 0.02, z[1] / 2 + 0.01, z[2] / 2 + 0.02, it.turn); boxed = true; }
        if (set.d.bad !== undefined) { const it = set.items[set.d.bad]; pinOn = it.on && it.x > set.gate - 0.34 && it.x < set.gate + 1.9; pinAt = pinOn ? tmpPin.set(it.x, BELT_Y + it.kind.size[1] + 0.16, 0) : pinAt; }
      }
    }
    boxEl.classList.toggle('ind-on', boxed); boxEl.classList.toggle('ind-bad', bad); boxEl.classList.toggle('ind-empty', !!(show && set.d.empty));
    pinEls.forEach(el => {
      const on = show && !!pinOn && +el.dataset.stop === k; el.classList.toggle('ind-on', on); if (!on) return;
      const o = toScreen(corner.set(set.x + pinAt.x, pinAt.y, pinAt.z), [0, 0]), sp = el.firstElementChild, half = sp.offsetWidth / 2, dx = Math.min(0, view.w - 10 - (o[0] + half)) + Math.max(0, 10 - (o[0] - half));
      el.style.transform = 'translate(' + o[0].toFixed(1) + 'px,' + o[1].toFixed(1) + 'px)'; sp.style.transform = 'translateX(calc(-50% + ' + dx.toFixed(1) + 'px))';
    });
    // ticks over the products that have passed
    let used = 0;
    if (set && !set.d.empty && !set.d.walker && off < 0.45) set.items.forEach((it, n) => {
      const p = it.x - set.gate; if (!it.on || n === set.d.bad || p < 0.42 || p > 1.9 || used >= ticks.length) return;
      const m = ticks[used++], a = ease(seg(p, 0.42, 0.62)) * (1 - ease(seg(p, 1.6, 1.9))); m.visible = a > 0.01; m.scale.setScalar(0.2 * a + 1e-4); m.position.set(set.x + it.x, BELT_Y + it.kind.size[1] + 0.2 + 0.03 * a, 0);
    });
    for (; used < ticks.length; used++) ticks[used].visible = false;
  }
  const tmpPin = V(0, 0, 0);

  // ---------- scrolling ----------
  const headH = () => { const h = document.querySelector('.site-header'); return h ? h.offsetHeight : 73; };
  const travel = () => root.offsetHeight - stage.offsetHeight;
  const progress = () => clamp((headH() - root.getBoundingClientRect().top) / travel(), 0, 1);
  // each industry gets a moment of rest: the line slows down near a stop and speeds up between stops
  const stopAt = p => { const u = p * LAST, k = Math.min(LAST - 1, Math.floor(u)), t = u - k; return k + lerp(t, t * t * t * (t * (t * 6 - 15) + 10), 0.84); };
  const goTo = (k, how = 'smooth') => { const y = root.getBoundingClientRect().top + window.scrollY - headH() + clamp(k, 0, LAST) / LAST * travel(); window.scrollTo({ top: Math.round(y) + (k > 0 ? 1 : 0), behavior: how }); };
  const near = () => clamp(Math.round(stopAt(progress())), 0, LAST);
  const inView = () => { const r = root.getBoundingClientRect(); return r.top <= headH() + 60 && r.bottom > window.innerHeight * 0.6; };

  const warm = () => { sets.forEach(s => { s.g.visible = true; }); return renderer.compileAsync ? renderer.compileAsync(scene, camera).catch(() => {}) : Promise.resolve(); };
  // someone who scrolled before the 3D arrived glides on from the opening; a page reopened further along starts there
  let target = stopAt(progress()), current = target < 1 ? 0 : target, visible = true, last = performance.now(), clock = 0, drawn = 0, drag = 0, dragTo = 0;
  function render(s, t, dt = 0) {
    cameraAt(s, drag / view.pxPerUnit);
    const cx = (Math.max(1, s) - 1) * S, reach = s < 1 ? lerp(46, 13, clamp(s, 0, 1)) : view.d * 0.6 + 7.5;
    sets.forEach((set, i) => { if (set.tick) set.tick(t, dt, Math.abs(s - i - 1) < AT_STOP); set.g.visible = Math.abs(set.x - cx) < reach; if (set.g.visible) moveProducts(set, t); });
    fresh = false;
    overlay(s, drag);
    renderer.render(scene, camera);
  }
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05); last = now; // the first frame can carry a time from before the page was ready
    if (visible) {
      clock += dt; target = stopAt(progress()); current += (target - current) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(target - current) < 0.0004) current = target;
      drag += (dragTo - drag) * (1 - Math.exp(-dt * 16));
      render(current, clock, dt); keepClear();
      // fade the scene in once its first frames are drawn, so it never appears half ready
      if (drawn < 3 && ++drawn === 3) root.classList.add('ind-ready');
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => { resize(); if (reduce) render(0, 4); });
  resize();
  if (reduce) { render(0, 4); render(0, 4); panels.forEach(el => el.removeAttribute('style')); root.classList.add('ind-ready'); return; }

  // sideways: trackpads, swipes, the arrow keys and the two buttons all move the same scroll position
  stage.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); window.scrollBy(0, e.deltaX * 1.1); } }, { passive: false });
  let grab = null;
  stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') grab = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  window.addEventListener('pointermove', e => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x; if (Math.abs(dx) > 8) dragTo = clamp(dx, -view.w * 0.45, view.w * 0.45); }, { passive: true });
  const drop = e => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; grab = null; dragTo = 0; if (e.type === 'pointerup' && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) goTo(near() + (dx < 0 ? 1 : -1)); };
  window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
  if (prev) prev.addEventListener('click', () => goTo(near() - 1));
  if (next) next.addEventListener('click', () => goTo(near() + 1));
  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !inView() || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault(); goTo(near() + (e.key === 'ArrowRight' ? 1 : -1));
  });
  // tabbing to a link in a panel brings that panel into view
  root.querySelector('.ind-track').addEventListener('focusin', e => { const i = panels.indexOf(e.target.closest('.ind-panel')); if (i >= 0 && i !== near()) goTo(i, 'auto'); });
  stage.addEventListener('scroll', () => { stage.scrollLeft = 0; stage.scrollTop = 0; });
  // links such as industries.html#dairy-and-eggs open on that industry
  const jump = () => { const i = location.hash.length > 1 ? panels.findIndex(el => el.id === decodeURIComponent(location.hash.slice(1))) : -1; if (i > 0) { goTo(i, 'auto'); current = target = stopAt(progress()); fresh = true; } };
  window.addEventListener('hashchange', jump); jump();
  warm();
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(root);
  requestAnimationFrame(frame);
}
