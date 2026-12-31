// The scenes: one for each product on the Solutions page.
// Each returns what to photograph, where the camera stands, and where the page's labels should point.
import { THREE, V, PI, lerp, rbox, cyl, ball, lathe, cluster, M, Q, P, KINDS, Build, plinth, patch, ring, disc, person, BELT, belt, put, arch, forklift, pallet, cctv, screen, monitor, badge, plant, softBox, fit, wire, packer, racking, capsule } from './parts.js';

const bars = (g, x, y, w, h, n, col, seed = 1) => { for (let i = 0; i < n; i++) { const k = 0.35 + 0.6 * Math.abs(Math.sin(i * 1.7 + seed)); g.fillStyle = typeof col === 'function' ? col(i) : col; const bw = w / n * 0.62; g.beginPath(); g.roundRect(x + i * w / n, y + h * (1 - k), bw, h * k, bw * 0.25); g.fill(); } };
const pill = (g, x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); };
const card = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const dot = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const tick = (g, x, y, r, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r * 0.45, y + r * 0.02); g.lineTo(x - r * 0.1, y + r * 0.36); g.lineTo(x + r * 0.48, y - r * 0.32); g.stroke(); };
const NIGHT = '#101A3C', BLUE = '#2350F5';

export const SCENES = {
  // the picture at the top of the page: one site, with everything the system watches
  site() {
    const b = new Build(); plinth(b, 13.6, 9.6, { r: 0.9, h: 0.34 });
    // two low walls, cut away so we can see in
    const wall = (w, x, z, ry, holes) => b.at(x, 0, z, ry, () => { const H = 2.45, s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, H); s.lineTo(-w / 2, H); s.closePath(); holes.forEach(([a, y0, c, y1]) => { const h = new THREE.Path(); h.moveTo(a, y0); h.lineTo(a, y1); h.lineTo(c, y1); h.lineTo(c, y0); h.closePath(); s.holes.push(h); }); b.add(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }), P.base, 0, 0, -0.08); b.box(M.blue, w + 0.03, 0.1, 0.2, 0, H + 0.03, 0, 0.03); holes.forEach(([a, y0, c, y1]) => { b.box(P.pane, c - a, y1 - y0, 0.03, (a + c) / 2, (y0 + y1) / 2, 0, 0.004); b.box(M.paint, 0.05, y1 - y0, 0.09, (a + c) / 2, (y0 + y1) / 2, 0, 0.01); }); });
    wall(12.7, 0.05, -4.35, 0, [[-5.6, 1.15, -4.1, 2.05], [-3.5, 1.15, -2.0, 2.05], [-1.4, 1.15, 0.1, 2.05], [0.7, 1.15, 2.2, 2.05]]); wall(6.4, -6.34, -1.15, PI / 2, []);
    patch(b, 12.4, 0.9, P.path, 0.2, 0.002, 4.05, 0.12); [3.56, 4.54].forEach(z => b.box(P.lineYellow, 12.4, 0.012, 0.075, 0.2, 0.005, z, 0.004));
    // the line, the camera over it and the packing machine
    const Z = 0.75, C = -0.57; belt(b, -5.5, 0.95, Z); arch(b, C, Z); packer(b, 1.75, Z, { h: 1.6 }); belt(b, 2.55, 6.1, Z);
    ['apples', 'meat', 'medicine', 'eggs', 'jar', 'oranges', 'milk', 'tin'].forEach((k, i) => put(b, KINDS[k], C + (i - 6) * 0.75, BELT, Z + ((i * 7) % 3 - 1) * 0.02, ((i * 5) % 5 - 2) * 0.03, 1.3)); [3.35, 4.3, 5.25].forEach(x => put(b, KINDS.box, x, BELT, Z, 0.04, 1.5)); wire(b, C, BELT + 0.28, Z, 0.36, 0.58, 0.36, P.blueGlow, 0.009);
    // packing bench
    b.at(-3.9, 0, -2.45, 0, () => {
      b.box(M.paint, 2.7, 0.09, 0.95, 0, 0.95, 0, 0.035); b.box(M.blue, 2.6, 0.03, 0.02, 0, 0.95, 0.477, 0.008); [[-1.24, -0.38], [1.24, -0.38], [-1.24, 0.38], [1.24, 0.38]].forEach(([x, z]) => b.box(P.chrome, 0.075, 0.92, 0.075, x, 0.46, z, 0.015)); b.box(P.chrome, 2.5, 0.05, 0.76, 0, 0.26, 0, 0.015); [-0.75, 0, 0.75].forEach(x => put(b, KINDS.box, x, 0.285, 0.05, 0.05, 1.35));
      b.rod(M.paint, [-1.28, 0.98, -0.42], [-1.28, 2.55, -0.42], 0.045); b.rod(M.paint, [-1.28, 2.52, -0.42], [0, 2.52, -0.42], 0.04); b.rod(M.paint, [0, 2.52, -0.42], [0, 2.52, 0.1], 0.036); [[-1.28, -0.42], [0, -0.42]].forEach(([x, z]) => b.add(ball, M.paint, x, 2.52, z, 0, 0, 0, 0.056)); b.box(M.graphite, 0.3, 0.2, 0.28, 0, 2.42, 0.1, 0.05); b.add(new THREE.ConeGeometry(0.6, 1.25, 4, 1, true).rotateY(PI / 4), P.beam, 0, 1.65, 0.1);
      b.at(0, 0.995, 0.14, 0, () => { b.box(P.sky, 0.7, 0.03, 0.5, 0, 0.015, 0, 0.01); [0.245, -0.245].forEach(z => b.box(P.sky, 0.7, 0.24, 0.026, 0, 0.13, z, 0.01)); [-0.34, 0.34].forEach(x => b.box(P.sky, 0.026, 0.24, 0.48, x, 0.13, 0, 0.01)); [-0.16, 0.09].forEach(x => put(b, KINDS.milk, x, 0.03, 0.02, 0.04, 0.9)); }); put(b, KINDS.milk, 0.72, 0.995, 0.08, 0.2, 0.9);
    });
    person(b, -3.85, 0, -3.3, -PI / 2, { left: [0.66, 1.34, -0.24], right: [0.64, 1.3, 0.26], headTilt: -0.25 });
    // motor and pump with a wear sensor
    b.at(1.2, 0, -2.75, 0, () => {
      b.box(M.graphite, 2.5, 0.16, 0.95, 0, 0.09, 0, 0.04);
      b.at(-0.58, 0.74, 0, 0, () => { [-0.24, 0.24].forEach(x => b.box(M.darkSteel, 0.1, 0.4, 0.56, x, -0.4, 0, 0.03)); b.add(cyl(0.36, 0.36, 0.86, 56), M.blue, 0, 0, 0, 0, 0, PI / 2); for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2; if (Math.sin(a) > -0.7) b.box(M.blue, 0.7, 0.06, 0.02, 0, Math.sin(a) * 0.38, Math.cos(a) * 0.38, 0.007, -a); } b.add(cyl(0.385, 0.34, 0.2, 56), M.graphite, -0.5, 0, 0, 0, 0, PI / 2); b.rod(P.chrome, [0.42, 0, 0], [0.75, 0, 0], 0.06); b.add(cyl(0.15, 0.15, 0.16, 40), P.orange, 0.6, 0, 0, 0, 0, PI / 2); });
      b.at(0.72, 0.74, 0, 0, () => { b.box(M.darkSteel, 0.3, 0.42, 0.4, 0, -0.4, 0, 0.04); b.add(cyl(0.2, 0.25, 0.36, 48), P.chrome, -0.34, 0, 0, 0, 0, PI / 2); b.add(cyl(0.44, 0.44, 0.32, 64), M.paint, 0.02, 0, 0, 0, 0, PI / 2); [0.18, -0.14].forEach(x => b.add(new THREE.TorusGeometry(0.41, 0.06, 18, 64), M.paint, x, 0, 0, 0, PI / 2, 0)); b.add(cyl(0.14, 0.14, 1.0, 40), P.chrome, 0.02, 0.85, -0.12); [0.5, 1.33].forEach(y => b.add(cyl(0.21, 0.21, 0.06, 40), P.chrome, 0.02, y, -0.12)); });
      b.add(cyl(0.11, 0.125, 0.12, 40), P.orangeGlow, -0.68, 1.18, 0.05); [0.26, 0.4, 0.54].forEach((r, i) => { const m = b.add(new THREE.TorusGeometry(r, 0.014, 12, 80), new THREE.MeshBasicMaterial({ color: 0xF07A22, transparent: true, opacity: [0.95, 0.6, 0.32][i], depthWrite: false }), -0.68, 1.27 + i * 0.12, 0.05, PI / 2); m.castShadow = m.receiveShadow = false; });
    });
    // power board, with a bar for each area
    b.at(3.35, 0, -3.95, 0, () => { b.box(M.paint, 1.5, 1.75, 0.5, 0, 0.9, 0, 0.05); b.box(M.graphite, 1.52, 0.1, 0.52, 0, 0.05, 0, 0.02); b.box(M.graphite, 0.018, 1.5, 0.02, 0, 0.95, 0.25, 0.005); [-0.1, 0.1].forEach(x => b.box(P.chrome, 0.03, 0.22, 0.04, x, 0.95, 0.27, 0.01)); b.box(P.blueGlow, 0.34, 0.2, 0.02, -0.4, 1.4, 0.255, 0.012); [0.34, 0.55, 0.95, 0.42].forEach((h, i) => b.box(i === 2 ? P.orange : M.blue, 0.24, h, 0.24, -0.51 + i * 0.34, 1.78 + h / 2, 0, 0.05)); });
    racking(b, 5.45, -2.9, { bays: 1, bay: 1.5, h: 2.35 });
    // screens on the wall for the whole operation
    b.at(-6.22, 1.5, -1.55, PI / 2, () => { [[-1.12, 0], [1.12, 0]].forEach(([x], i) => monitor(b, x, 0, 0, 0, 1.95, 1.12, (g, w, h) => { g.fillStyle = NIGHT; g.fillRect(0, 0, w, h); pill(g, w * 0.05, h * 0.09, w * 0.3, h * 0.05, 'rgba(255,255,255,.8)'); if (i) { bars(g, w * 0.05, h * 0.26, w * 0.52, h * 0.62, 7, k => k === 4 ? '#FF8A3D' : '#5B7FFF'); [0, 1, 2].forEach(k => { card(g, w * 0.63, h * (0.26 + k * 0.215), w * 0.32, h * 0.175, 14, 'rgba(255,255,255,.1)'); dot(g, w * 0.68, h * (0.347 + k * 0.215), 14, k === 1 ? '#FF8A3D' : '#46D391'); pill(g, w * 0.725, h * (0.327 + k * 0.215), w * 0.18, h * 0.04, 'rgba(255,255,255,.6)'); }); } else { g.strokeStyle = 'rgba(143,166,255,.6)'; g.lineWidth = 6; const n = [[0.5, 0.32], [0.24, 0.6], [0.5, 0.6], [0.76, 0.6], [0.14, 0.86], [0.34, 0.86], [0.66, 0.86], [0.86, 0.86]]; [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [3, 6], [3, 7]].forEach(([a, c]) => { g.beginPath(); g.moveTo(n[a][0] * w, n[a][1] * h); g.lineTo(n[c][0] * w, n[c][1] * h); g.stroke(); }); n.forEach(([x0, y0], k) => dot(g, x0 * w, y0 * h, k ? 26 : 38, k === 6 ? '#FF8A3D' : k ? '#5B7FFF' : '#fff')); } })); });
    // someone asking the plant assistant, and a forklift that a person has walked in front of
    person(b, -4.35, 0, 2.55, -0.75, { left: [0.36, 1.2, -0.13], right: [0.34, 1.17, 0.15], headTilt: -0.26 }); b.at(-4.35, 0, 2.55, -0.75, () => b.at(0.42, 1.22, 0.01, 0, g => { g.rotation.set(0, 0, 0.95); b.box(M.graphite, 0.3, 0.026, 0.42, 0, 0, 0, 0.02); b.box(P.blueGlow, 0.26, 0.004, 0.38, 0, 0.0145, 0, 0.002); }));
    forklift(b, 4.2, 0, 2.62, PI + 0.08); disc(b, P.zoneFill, 3.2, 0.012, 2.6, 1.5, 1.42, 0.86); ring(b, P.zoneLine, 3.2, 0.016, 2.6, 1.5, 1.57, 1.42, 0.86); person(b, 1.35, 0, 2.95, 0.35, { step: 1, left: [0.26, 1.1, -0.24], right: [-0.14, 0.9, 0.34] });
    cctv(b, 6.3, 0, 2.0, 2.75, [2.6, 0, 2.7], { spread: 0 }); plant(b, -5.75, 0, 2.6, 1.1); plant(b, -1.75, 0, -3.95, 1.0);
    return { root: b.root, ...fit(b.root, { az: 27, el: 27, fov: 16, aspect: 1.5, pad: { l: 0.035, r: 0.035, t: 0.07, b: 0.035 } }), reach: 10.5, aperture: 0.05, back: { glow: 0xE4EAF7, edge: 0.16 }, pins: { quality: V(C, 2.12, Z), workstations: V(-3.9, 2.56, -2.3), machines: V(0.52, 1.6, -2.7), energy: V(3.52, 2.76, -3.95), safety: V(1.35, 1.9, 2.95), assistant: V(-4.35, 1.95, 2.55), 'control-tower': V(-6.2, 2.1, -1.5) } };
  },

  // a person steps into a forklift's path, seen by the CCTV
  safety() {
    const b = new Build(); plinth(b, 6.0, 4.3, { r: 0.7 });
    patch(b, 5.3, 0.8, P.path, 0, 0.002, 1.42, 0.1); [0.98, 1.86].forEach(z => b.box(P.lineYellow, 5.3, 0.012, 0.07, 0, 0.005, z, 0.004));
    forklift(b, -1.2, 0, -0.3, -0.12);
    disc(b, P.zoneFill, -0.2, 0.012, -0.35, 1.62, 1.36, 0.9); ring(b, P.zoneLine, -0.2, 0.016, -0.35, 1.62, 1.69, 1.36, 0.9);
    person(b, 1.62, 0, 0.3, PI + 0.5, { step: 1, left: [0.3, 1.16, -0.2], right: [-0.16, 0.9, 0.34] });
    cctv(b, 2.4, 0, -1.6, 2.95, [0.45, 0, 0.0], { spread: 1.4, mat: P.beamRed });
    b.at(-2.2, 0, -1.6, 0, () => pallet(b, 8)); b.at(-1.0, 0, -1.65, 0, () => pallet(b, 4));
return { root: b.root, ...fit(b.root, { az: 24, el: 22 }), pins: { a: V(1.62, 1.98, 0.3), b: V(2.3, 3.2, -1.6) } };
  },

  // the camera over the line catches the wrong label
  quality() {
    const b = new Build(), f = 0.42; plinth(b, 4.5, 2.7, { top: f, r: 0.55 });
    belt(b, -2.25, 2.25, 0, { foot: f }); arch(b, -0.2, 0, { foot: f, bad: true });
    const S = 1.42; put(b, KINDS.apples, -1.78, BELT, 0, 0.03, S); put(b, KINDS.milk, -0.98, BELT, 0, 0.05, S); put(b, KINDS.wrongLabel, -0.2, BELT, 0, 0, S); put(b, KINDS.meat, 0.72, BELT, 0, -0.03, S); put(b, KINDS.medicine, 1.36, BELT, 0.02, 0.04, S); put(b, KINDS.jar, 1.88, BELT, 0, 0, S);
    wire(b, -0.2, BELT + 0.3, 0, 0.38, 0.62, 0.38, P.redGlow);
    b.at(1.0, f, 0.9, 0.14, () => { b.box(M.tote, 0.86, 0.04, 0.6, 0, 0.02, 0, 0.015); [[0, 0.3], [0, -0.3]].forEach(([x, z]) => b.box(M.tote, 0.86, 0.34, 0.03, x, 0.19, z, 0.012)); [-0.42, 0.42].forEach(x => b.box(M.tote, 0.03, 0.34, 0.6, x, 0.19, 0, 0.012)); b.box(P.red, 0.9, 0.05, 0.05, 0, 0.36, 0.3, 0.015); b.at(-0.1, 0.06, 0.0, 0.5, g => { put(b, KINDS.wrongLabel, 0, 0, 0, 0, 1.1); g.rotation.z = 0.55; }); });
    return { root: b.root, ...fit(b.root, { az: 26, el: 20 }), pins: { a: V(-0.2, BELT + 0.66, 0.2) } };
  },

  // packing a crate: the camera follows each step, the screen shows what is next
  workstations() {
    const b = new Build(); plinth(b, 4.4, 2.9, { r: 0.55 });
    b.at(0.1, 0, 0.15, 0, () => {
      b.box(M.paint, 3.1, 0.09, 1.0, 0, 0.95, 0, 0.035); b.box(M.blue, 3.0, 0.03, 0.02, 0, 0.95, 0.502, 0.008);
      [[-1.42, -0.4], [1.42, -0.4], [-1.42, 0.4], [1.42, 0.4]].forEach(([x, z]) => b.box(P.chrome, 0.075, 0.92, 0.075, x, 0.46, z, 0.015)); b.box(P.chrome, 2.86, 0.05, 0.8, 0, 0.26, 0, 0.015);
      [-0.95, -0.3, 0.35, 0.98].forEach((x, i) => put(b, i === 1 ? KINDS.medicine : KINDS.box, x, 0.285, 0.05, 0.06 * (i - 1.5), 1.35));
      // camera above the bench
      b.rod(M.paint, [1.45, 0.98, -0.44], [1.45, 2.75, -0.44], 0.045); b.rod(M.paint, [1.45, 2.72, -0.44], [0.02, 2.72, -0.44], 0.04); b.add(ball, M.paint, 1.45, 2.72, -0.44, 0, 0, 0, 0.06); b.rod(M.paint, [0.02, 2.72, -0.44], [0.02, 2.72, 0.1], 0.036); b.add(ball, M.paint, 0.02, 2.72, -0.44, 0, 0, 0, 0.05);
      b.box(M.graphite, 0.3, 0.2, 0.28, 0.02, 2.6, 0.1, 0.05); b.add(cyl(0.075, 0.085, 0.07, 36), M.graphite, 0.02, 2.47, 0.1); b.add(cyl(0.06, 0.06, 0.02, 32), M.glass, 0.02, 2.43, 0.1);
      b.add(new THREE.ConeGeometry(0.66, 1.42, 4, 1, true).rotateY(PI / 4), P.beam, 0.02, 1.71, 0.1);
      // the crate being packed, its lid, and what is still to go in
      b.at(0.02, 0.995, 0.14, 0, () => { b.box(P.sky, 0.72, 0.03, 0.5, 0, 0.015, 0, 0.01); [[0, 0.245], [0, -0.245]].forEach(([x, z]) => b.box(P.sky, 0.72, 0.24, 0.026, x, 0.13, z, 0.01)); [-0.35, 0.35].forEach(x => b.box(P.sky, 0.026, 0.24, 0.48, x, 0.13, 0, 0.01)); [[-0.17, 0.02], [0.08, 0.02]].forEach(([x, z]) => put(b, KINDS.milk, x, 0.03, z, 0.04, 0.92)); });
      put(b, KINDS.milk, 0.72, 0.995, 0.08, 0.2, 0.92); put(b, KINDS.milk, 1.02, 0.995, -0.08, -0.15, 0.92);
    });
    person(b, 0.12, 0, -0.75, -PI / 2, { left: [0.68, 1.36, -0.24], right: [0.66, 1.3, 0.27], headTilt: -0.3 });
    monitor(b, -1.12, 1.68, 0.02, 0.32, 1.05, 0.72, (g, w, h) => {
      g.fillStyle = NIGHT; g.fillRect(0, 0, w, h); pill(g, w * 0.07, h * 0.09, w * 0.34, h * 0.055, '#8FA6FF');
      [0, 1, 2, 3].forEach(i => { const y = h * (0.23 + i * 0.185), on = i === 3; card(g, w * 0.055, y, w * 0.89, h * 0.155, 16, on ? BLUE : 'rgba(255,255,255,.09)'); dot(g, w * 0.13, y + h * 0.0775, h * 0.048, on ? '#fff' : '#46D391'); if (!on) tick(g, w * 0.13, y + h * 0.0775, h * 0.046, NIGHT, 7); pill(g, w * 0.21, y + h * 0.055, w * [0.46, 0.36, 0.55, 0.42][i], h * 0.045, on ? '#fff' : 'rgba(255,255,255,.55)'); });
    }, { stand: 0.32 });
return { root: b.root, ...fit(b.root, { az: 20, el: 16 }), pins: { a: V(0.12, 2.76, 0.2) } };
  },

  // someone on the floor asks about the conveyor in front of them
  assistant() {
    const b = new Build(); plinth(b, 4.5, 2.7, { r: 0.55 });
    b.at(0.55, 0, -0.5, 0, () => {
      belt(b, -1.55, 1.65, 0, {}); put(b, KINDS.box, -0.75, BELT, 0, 0.05, 1.3); put(b, KINDS.oranges, 0.1, BELT, 0, -0.04, 1.25); put(b, KINDS.box, 0.95, BELT, 0, 0.08, 1.3);
      b.box(M.graphite, 0.42, 0.34, 0.3, 1.2, 0.62, 0.42, 0.05); b.add(cyl(0.12, 0.12, 0.3, 36), M.blue, 1.2, 0.62, 0.66, PI / 2); b.rod(P.chrome, [-1.35, 0.84, -0.35], [-1.35, 1.62, -0.35], 0.03); b.add(cyl(0.062, 0.062, 0.12, 32), P.redGlow, -1.35, 1.68, -0.35); b.add(cyl(0.062, 0.062, 0.1, 32), M.paint, -1.35, 1.79, -0.35);
    });
    person(b, -1.3, 0, 0.4, -0.62, { left: [0.36, 1.2, -0.13], right: [0.34, 1.17, 0.15], headTilt: -0.26 });
    b.at(-1.3, 0, 0.4, -0.62, () => { b.at(0.42, 1.22, 0.01, 0, g => { g.rotation.set(0, 0, 0.95); b.box(M.graphite, 0.3, 0.026, 0.42, 0, 0, 0, 0.02); b.box(P.blueGlow, 0.26, 0.004, 0.38, 0, 0.0145, 0, 0.002); [0.07, 0, -0.07].forEach((x, i) => b.box(M.paint, 0.036, 0.004, [0.2, 0.28, 0.16][i], x, 0.0175, [-0.05, 0.02, -0.07][i], 0.0015)); }); });
return { root: b.root, ...fit(b.root, { az: 14, el: 15, pad: { t: 0.2 } }), pins: { a: V(-1.2, 1.9, 0.4), b: V(1.2, 1.4, -0.4) } };
  },

  // one of the team shows the AI which packs are damaged
  build() {
    const b = new Build(); plinth(b, 4.8, 2.3, { r: 0.55, z: 0.1 });
    const bw = 3.25, bh = 2.18, cell = 0.96;
    b.at(0.52, 0, -0.35, -0.1, () => {
      [-1.1, 1.1].forEach(x => { b.box(M.graphite, 0.09, 0.62, 0.09, x, 0.31, -0.06, 0.02); b.box(M.graphite, 0.16, 0.05, 0.86, x, 0.03, 0, 0.02); });
      b.box(M.graphite, bw + 0.14, bh + 0.14, 0.12, 0, 1.6, -0.05, 0.09); b.box(P.path, bw, bh, 0.03, 0, 1.6, 0.02, 0.05);
      [0, 1, 2, 3, 4, 5].forEach(i => {
        const x = (i % 3 - 1) * 1.04, y = 1.6 + (i < 3 ? 0.51 : -0.51), bad = i === 4;
        b.box(M.paint, cell, cell - 0.03, 0.05, x, y, 0.05, 0.08);
        if (bad) { const k = cell / 2 - 0.035, l = [[-k, k - 0.015, k, k - 0.015], [k, k - 0.015, k, -k + 0.015], [k, -k + 0.015, -k, -k + 0.015], [-k, -k + 0.015, -k, k - 0.015]]; l.forEach(([x0, y0, x1, y1]) => b.limb(P.redGlow, [x + x0, y + y0, 0.085], [x + x1, y + y1, 0.085], 0.017)); }
        b.at(x - 0.02, y - 0.03, 0.27, 0, g => {
          g.rotation.set(0.3, -0.5 + (i % 2) * 0.16, 0);
          if (bad) { b.add(softBox(0.5, 0.36, 0.38, 0.26), M.carton); b.box(M.tape, 0.08, 0.006, 0.2, -0.08, 0.178, -0.08, 0.002); b.box(Q.label, 0.17, 0.1, 0.005, -0.1, 0, 0.192, 0.002); }
          else { b.box(M.carton, 0.5, 0.36, 0.38, 0, 0, 0, 0.016); b.box(M.tape, 0.08, 0.364, 0.384, 0, 0, 0, 0.01); b.box(Q.label, 0.17, 0.1, 0.005, 0.12, 0.02, 0.192, 0.002); }
        });
        badge(b, x + 0.33, y + 0.31, 0.12, 0.11, !bad);
      });
    });
    person(b, -1.5, 0, 0.62, 0.3, { left: [0.06, 0.87, -0.31], right: [0.52, 1.28, 0.1], headTurn: 0.05 });
return { root: b.root, ...fit(b.root, { az: 13, el: 11 }), pins: { a: V(0.42, 2.72, 0) } };
  },

  // one tower watching over every site
  'control-tower'() {
    const b = new Build(); plinth(b, 7.2, 5.6, { r: 0.8 });
    const saw = (w, d, n, mat) => { const s = new THREE.Shape(), k = w / n; for (let i = 0; i < n; i++) { const t = new THREE.Shape(); t.moveTo(i * k, 0); t.lineTo((i + 1) * k, 0); t.lineTo((i + 1) * k, 0.3); t.closePath(); b.add(new THREE.ExtrudeGeometry(t, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), mat, -w / 2, 0, -d / 2); b.box(P.pane, 0.016, 0.22, d * 0.86, -w / 2 + (i + 1) * k + 0.016, 0.14, 0, 0.004); } return s; };
    const wins = (n, w, y, z) => { for (let i = 0; i < n; i++) b.box(M.glass, w / n * 0.62, 0.17, 0.02, (i - (n - 1) / 2) * w / n, y, z, 0.012); };
    // factory
    b.at(-2.25, 0, -1.55, 0.12, () => { b.box(M.paint, 1.75, 0.68, 1.25, 0, 0.34, 0, 0.04); b.at(0, 0.68, 0, 0, () => saw(1.72, 1.2, 3, P.sky)); wins(5, 1.5, 0.42, 0.63); b.box(M.blue, 1.77, 0.05, 1.27, 0, 0.18, 0, 0.012); b.add(cyl(0.09, 0.12, 1.0, 32), M.paint, -0.62, 1.05, -0.38); b.add(cyl(0.104, 0.108, 0.12, 32), M.blue, -0.62, 1.38, -0.38); });
    // farm and packing shed with silos
    b.at(2.2, 0, -1.6, -0.12, () => { b.box(M.paint, 1.25, 0.62, 1.05, -0.24, 0.31, 0, 0.04); [-1, 1].forEach(s => b.box(P.red, 1.36, 0.05, 0.64, -0.24, 0.76, s * 0.27, 0.014, s * 0.5)); b.box(P.red, 0.4, 0.42, 0.03, -0.24, 0.22, 0.53, 0.012); [0.68, 1.12].forEach((x, i) => { const h = [1.2, 0.95][i]; b.add(cyl(0.21, 0.21, h, 40), P.chrome, x, h / 2, -0.1 + i * 0.12); b.add(new THREE.ConeGeometry(0.23, 0.18, 40), P.skyDeep, x, h + 0.09, -0.1 + i * 0.12); [0.35, 0.7].forEach(k => b.add(cyl(0.215, 0.215, 0.02, 40), M.steel, x, h * k, -0.1 + i * 0.12)); }); });
    // warehouse with docks and a truck
    b.at(-2.2, 0, 1.6, 0.1, () => { b.box(M.paint, 1.9, 0.62, 1.1, 0, 0.31, -0.12, 0.04); b.box(P.sky, 1.98, 0.08, 1.18, 0, 0.66, -0.12, 0.025); [-0.6, 0, 0.6].forEach(x => { b.box(M.graphite, 0.42, 0.4, 0.03, x, 0.21, 0.435, 0.012); b.box(P.skyDeep, 0.36, 0.34, 0.03, x, 0.19, 0.445, 0.01); }); b.at(0.6, 0, 0.98, PI / 2, () => { b.box(M.paint, 0.66, 0.34, 0.34, 0.08, 0.27, 0, 0.02); b.box(M.blue, 0.24, 0.28, 0.33, -0.42, 0.23, 0, 0.05); b.box(M.glass, 0.02, 0.1, 0.27, -0.542, 0.28, 0, 0.006); [[-0.42, 0.15], [-0.42, -0.15], [0.02, 0.15], [0.02, -0.15], [0.28, 0.15], [0.28, -0.15]].forEach(([x, z]) => b.add(cyl(0.066, 0.066, 0.06, 24), M.rubber, x, 0.066, z, PI / 2)); }); });
    // dairy, winery or brewery with tanks: the site with the early warning
    b.at(2.25, 0, 1.45, -0.08, () => { b.box(M.paint, 1.0, 0.7, 1.05, -0.42, 0.35, 0, 0.04); b.box(P.sky, 1.08, 0.07, 1.13, -0.42, 0.735, 0, 0.022); b.at(-0.42, 0, 0, 0, () => wins(3, 0.86, 0.42, 0.53)); b.box(M.blue, 1.02, 0.05, 1.07, -0.42, 0.18, 0, 0.012); [[0.42, -0.24], [0.42, 0.28], [0.9, 0.02]].forEach(([x, z]) => { b.add(cyl(0.21, 0.21, 0.72, 40), P.chrome, x, 0.52, z); b.add(new THREE.SphereGeometry(0.21, 40, 16, 0, PI * 2, 0, PI / 2), P.chrome, x, 0.88, z, 0, 0, 0, [1, 0.5, 1]); b.add(new THREE.ConeGeometry(0.21, 0.16, 40), P.chrome, x, 0.08, z, PI); b.add(cyl(0.214, 0.214, 0.05, 40), M.blue, x, 0.66, z); });
      ring(b, new THREE.MeshBasicMaterial({ color: 0xF07A22 }), 0.08, 0.012, 0.02, 1.12, 1.18, 1, 0.84); });
    // the tower
    b.add(lathe([[0, 0], [0.62, 0], [0.62, 0.1], [0.5, 0.16], [0, 0.16]]), M.graphite); b.add(lathe([[0.4, 0.14], [0.3, 0.5], [0.23, 1.2], [0.25, 1.85], [0.42, 2.12], [0, 2.12]]), M.paint); b.add(cyl(0.253, 0.249, 0.1, 48), M.blue, 0, 1.52, 0); b.add(cyl(0.29, 0.31, 0.06, 48), P.blueGlow, 0, 0.5, 0);
    b.add(lathe([[0, 0], [0.5, 0], [0.56, 0.07], [0.5, 0.1], [0, 0.1]]), M.paint, 0, 2.1, 0); b.add(lathe([[0.46, 0], [0.62, 0.4], [0, 0.4]]), M.glass, 0, 2.19, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.rod(M.paint, [Math.cos(a) * 0.468, 2.19, Math.sin(a) * 0.468], [Math.cos(a) * 0.63, 2.6, Math.sin(a) * 0.63], 0.014, 8); }
    b.add(lathe([[0, 0], [0.7, 0], [0.74, 0.05], [0.66, 0.12], [0.2, 0.2], [0, 0.2]]), M.paint, 0, 2.58, 0); b.add(cyl(0.705, 0.705, 0.02, 64), P.blueGlow, 0, 2.6, 0); b.rod(P.chrome, [0, 2.76, 0], [0, 3.25, 0], 0.018); b.add(ball, P.blueGlow, 0, 3.27, 0, 0, 0, 0, 0.055);
    // links between the tower and each site
    const link = (pts, mat) => { const c = new THREE.CurvePath(); const p = pts.map(q => V(q[0], 0.03, q[1])); let a = p[0]; for (let i = 1; i < p.length - 1; i++) { const u = p[i].clone().sub(a).normalize(), v = p[i + 1].clone().sub(p[i]).normalize(), r = 0.22, s = p[i].clone().addScaledVector(u, -r), e = p[i].clone().addScaledVector(v, r); c.add(new THREE.LineCurve3(a, s)); c.add(new THREE.QuadraticBezierCurve3(s, p[i], e)); a = e; } c.add(new THREE.LineCurve3(a, p[p.length - 1])); const m = b.add(new THREE.TubeGeometry(c, 90, 0.032, 12), mat); m.castShadow = false; [0.3, 0.62].forEach(k => b.add(ball, mat, ...c.getPointAt(k).toArray(), 0, 0, 0, 0.066)); };
    link([[-0.5, -0.2], [-0.95, -0.2], [-0.95, -1.5], [-1.35, -1.5]], P.blueGlow); link([[0.5, -0.2], [0.95, -0.2], [0.95, -1.5], [1.3, -1.5]], P.blueGlow); link([[-0.5, 0.25], [-0.85, 0.25], [-0.85, 1.35], [-1.25, 1.35]], P.blueGlow); link([[0.5, 0.25], [0.85, 0.25], [0.85, 1.35], [1.2, 1.35]], P.orangeGlow);
    [[-3.25, 0.05], [3.25, -0.2], [-0.35, 2.4], [0.4, -2.4]].forEach(([x, z], i) => { b.rod(P.pallet || M.pallet, [x, 0, z], [x, 0.22, z], 0.028, 10); b.add(new THREE.SphereGeometry(0.19, 28, 20), P.leaf, x, 0.36, z, 0, i, 0, [1, 1.15, 1]); b.add(new THREE.SphereGeometry(0.13, 24, 18), P.leaf, x + 0.1, 0.5, z + 0.03); });
return { root: b.root, ...fit(b.root, { az: 16, el: 31, pad: { l: 0.06, r: 0.06, t: 0.04, b: 0.17 } }), pins: { a: V(2.0, 1.02, 1.5), b: V(0, 2.4, 0) } };
  },

  // a form that puts itself together on a phone
  'app-builder'() {
    const b = new Build(); plinth(b, 4.3, 2.3, { r: 0.55, x: 0.2 });
    b.at(-0.72, 0, 0, 0.3, () => {
      const w = 1.6, h = 3.05, y = 0.16 + h / 2; b.box(M.graphite, 1.05, 0.16, 0.8, 0, 0.08, -0.02, 0.06);
      b.box(P.chrome, w + 0.04, h + 0.04, 0.15, 0, y, 0, 0.074); b.box(M.graphite, w, h, 0.17, 0, y, 0, 0.08);
      screen(b, w - 0.12, h - 0.12, 900, 0, y, 0.0862, (g, W, H) => {
        g.fillStyle = '#F4F6FC'; g.fillRect(0, 0, W, H); g.fillStyle = BLUE; g.fillRect(0, 0, W, H * 0.145); pill(g, W * 0.09, H * 0.075, W * 0.46, H * 0.024, '#fff'); dot(g, W * 0.87, H * 0.087, W * 0.045, 'rgba(255,255,255,.35)');
        [0, 1, 2].forEach(i => { const yy = H * (0.185 + i * 0.122); card(g, W * 0.07, yy, W * 0.86, H * 0.1, 30, '#fff'); card(g, W * 0.12, yy + H * 0.026, H * 0.048, H * 0.048, 14, BLUE); tick(g, W * 0.12 + H * 0.024, yy + H * 0.05, H * 0.026, '#fff', 12); pill(g, W * 0.29, yy + H * 0.03, W * [0.46, 0.36, 0.52][i], H * 0.017, '#26304F'); pill(g, W * 0.29, yy + H * 0.057, W * [0.3, 0.42, 0.26][i], H * 0.012, '#B4BED6'); });
        g.setLineDash([26, 20]); g.strokeStyle = '#8EA6FF'; g.lineWidth = 7; g.beginPath(); g.roundRect(W * 0.08, H * 0.557, W * 0.84, H * 0.185, 34); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(35,80,245,.07)'; g.fill();
        g.strokeStyle = '#26304F'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); const sx = W * 0.14, sy = H * 0.803; g.moveTo(sx, sy); g.bezierCurveTo(sx + 60, sy - 80, sx + 80, sy + 50, sx + 130, sy - 10); g.bezierCurveTo(sx + 160, sy - 60, sx + 190, sy + 50, sx + 250, sy - 14); g.bezierCurveTo(sx + 290, sy - 40, sx + 300, sy + 20, sx + 380, sy - 12); g.stroke(); g.fillStyle = '#C9D2E6'; g.fillRect(W * 0.12, H * 0.826, W * 0.76, 5);
        card(g, W * 0.07, H * 0.868, W * 0.86, H * 0.082, 40, BLUE); pill(g, W * 0.34, H * 0.9, W * 0.32, H * 0.02, '#fff');
      }, { r: 0.14 });
    });
    // ready-made parts on their way in
    const tile = (x, y, z, ry, rz, w, h, fill, mat = M.paint) => b.at(x, y, z, ry, g => { g.rotation.set(0, ry, rz, 'YXZ'); b.box(mat, w, h, 0.13, 0, 0, 0, 0.12); fill(); });
    tile(0.62, 1.42, 0.42, 0.22, -0.1, 1.32, 0.62, () => { [0.2, 0.34, 0.26, 0.42, 0.3].forEach((h, i) => b.box(i === 3 ? P.orange : M.blue, 0.13, h, 0.09, -0.42 + i * 0.21, -0.22 + h / 2, 0.08, 0.03)); });
    tile(1.34, 2.42, 0.0, 0.05, 0.12, 0.84, 0.84, () => badge(b, 0, 0, 0.09, 0.27, true));
    tile(1.72, 1.52, -0.42, -0.1, 0.06, 0.82, 0.82, () => { b.box(M.graphite, 0.5, 0.36, 0.12, 0, -0.02, 0.08, 0.06); b.box(M.graphite, 0.2, 0.09, 0.12, -0.06, 0.18, 0.08, 0.03); b.add(cyl(0.135, 0.135, 0.09, 44), P.chrome, 0, -0.02, 0.15, PI / 2); b.add(cyl(0.105, 0.105, 0.1, 44), M.glass, 0, -0.02, 0.155, PI / 2); });
    tile(1.52, 0.66, 0.38, 0.05, -0.05, 1.0, 0.5, () => { b.add(capsule(0.13, 0.34), M.blue, 0, 0, 0.07, 0, 0, PI / 2, [1, 1, 0.6]); b.add(new THREE.SphereGeometry(0.115, 36, 24), M.paint, 0.17, 0, 0.14, 0, 0, 0, [1, 1, 0.6]); });
return { root: b.root, ...fit(b.root, { az: 8, el: 12, pad: { t: 0.09 } }), pins: { a: V(1.4, 2.86, 0.0) } };
  },

  // a sensor on a motor picks up wear
  machines() {
    const b = new Build(); plinth(b, 4.4, 2.7, { r: 0.55, x: -0.05 });
    b.box(M.graphite, 3.5, 0.16, 1.15, -0.1, 0.13, 0.15, 0.04); [-1.55, 1.35].forEach(x => b.box(P.chrome, 0.2, 0.05, 1.3, x, 0.05, 0.15, 0.015));
    // motor
    b.at(-1.0, 0.86, 0.15, 0, () => {
      b.box(M.darkSteel, 0.95, 0.12, 0.8, 0, -0.6, 0, 0.03); [-0.3, 0.3].forEach(x => b.box(M.darkSteel, 0.12, 0.34, 0.66, x, -0.42, 0, 0.03));
      b.add(cyl(0.44, 0.44, 1.05, 64), M.blue, 0, 0, 0, 0, 0, PI / 2); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; if (Math.sin(a) < -0.72) continue; b.box(M.blue, 0.86, 0.075, 0.024, 0, Math.sin(a) * 0.465, Math.cos(a) * 0.465, 0.008, -a + PI / 2 + PI / 2); }
      b.add(cyl(0.47, 0.47, 0.09, 64), M.blue, 0.5, 0, 0, 0, 0, PI / 2); b.add(cyl(0.47, 0.42, 0.24, 64), M.graphite, -0.6, 0, 0, 0, 0, PI / 2); for (let i = 0; i < 9; i++) b.box(M.rubber, 0.02, 0.03, 0.62 - Math.abs(i - 4) * 0.07, -0.725, (i - 4) * 0.075, 0, 0.006);
      b.box(M.blue, 0.36, 0.2, 0.36, 0.12, 0.5, -0.16, 0.05); b.rod(P.chrome, [0.55, 0, 0], [0.98, 0, 0], 0.075);
    });
    // coupling and pump
    b.add(cyl(0.2, 0.2, 0.2, 48), P.orange, -0.12, 0.86, 0.15, 0, 0, PI / 2); b.add(cyl(0.16, 0.16, 0.3, 48), P.chrome, -0.12, 0.86, 0.15, 0, 0, PI / 2);
    b.at(0.95, 0.86, 0.15, 0, () => {
      b.box(M.darkSteel, 0.9, 0.12, 0.7, -0.1, -0.6, 0, 0.03); b.box(M.darkSteel, 0.3, 0.4, 0.4, 0.05, -0.4, 0, 0.04); b.add(cyl(0.24, 0.3, 0.55, 56), P.chrome, -0.5, 0, 0, 0, 0, PI / 2);
      b.add(cyl(0.54, 0.54, 0.4, 72), M.paint, 0.05, 0, 0, 0, 0, PI / 2); b.add(new THREE.TorusGeometry(0.5, 0.075, 20, 72), M.paint, 0.25, 0, 0, 0, PI / 2, 0); b.add(new THREE.TorusGeometry(0.5, 0.075, 20, 72), M.paint, -0.15, 0, 0, 0, PI / 2, 0);
      b.add(cyl(0.2, 0.2, 0.5, 48), P.chrome, 0.45, 0, 0, 0, 0, PI / 2); b.add(cyl(0.3, 0.3, 0.07, 48), P.chrome, 0.72, 0, 0, 0, 0, PI / 2); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.add(cyl(0.028, 0.028, 0.1, 12), M.darkSteel, 0.74, Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0, 0, PI / 2); }
      b.add(cyl(0.17, 0.17, 0.6, 48), P.chrome, 0.05, 0.68, -0.1); [0.6, 0.96].forEach(y => b.add(cyl(0.25, 0.25, 0.07, 48), P.chrome, 0.05, y, -0.1)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.add(cyl(0.024, 0.024, 0.1, 12), M.darkSteel, 0.05 + Math.cos(a) * 0.205, 0.96, -0.1 + Math.sin(a) * 0.205); }
    });
    // the sensor and the pulse it sends
    b.add(cyl(0.15, 0.17, 0.05, 48), M.graphite, -1.2, 1.335, 0.2); b.add(cyl(0.13, 0.145, 0.11, 48), P.orangeGlow, -1.2, 1.41, 0.2);
    [0.3, 0.46, 0.62].forEach((r, i) => { const m = new THREE.MeshBasicMaterial({ color: 0xF07A22, transparent: true, opacity: [0.95, 0.6, 0.3][i], depthWrite: false }); const t = b.add(new THREE.TorusGeometry(r, 0.014, 12, 90), m, -1.2, 1.5 + i * 0.13, 0.2, PI / 2); t.castShadow = t.receiveShadow = false; });
    // its reading
    monitor(b, 1.42, 2.52, -0.75, 0, 1.7, 0.95, (g, w, h) => {
      g.fillStyle = NIGHT; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(94,128,255,.22)'; g.fillRect(0, h * 0.46, w, h * 0.3); [0.46, 0.76].forEach(k => { g.fillStyle = 'rgba(143,166,255,.6)'; g.fillRect(0, h * k, w, 3); });
      const y = t => h * (0.61 + 0.045 * Math.sin(t * 34) + 0.03 * Math.sin(t * 57 + 1) - Math.pow(Math.max(0, t - 0.52) / 0.48, 1.7) * 0.4); g.lineWidth = 12; g.lineCap = g.lineJoin = 'round';
      const line = (a, c, col) => { g.strokeStyle = col; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = lerp(a, c, i / 90); g[i ? 'lineTo' : 'moveTo'](w * (0.04 + t * 0.9), y(t)); } g.stroke(); }; line(0, 0.74, '#8FA6FF'); line(0.74, 1, '#FF8A3D'); dot(g, w * 0.94, y(1), 24, 'rgba(255,138,61,.35)'); dot(g, w * 0.94, y(1), 13, '#FF8A3D');
      pill(g, w * 0.05, h * 0.1, w * 0.26, h * 0.05, 'rgba(255,255,255,.75)'); pill(g, w * 0.05, h * 0.19, w * 0.16, h * 0.035, 'rgba(255,255,255,.35)');
    });
    b.box(M.graphite, 0.09, 2.0, 0.07, 1.42, 1.0, -0.8, 0.02);
return { root: b.root, ...fit(b.root, { az: -17, el: 16 }), pins: { a: V(-1.2, 1.86, 0.2) } };
  },

  // each machine stands on the power it uses
  energy() {
    const b = new Build(); plinth(b, 5.4, 2.1, { r: 0.55 });
    const col = (x, h, mat) => { b.box(mat, 1.06, h, 1.06, x, h / 2, 0, 0.07); b.box(M.paint, 1.1, 0.06, 1.1, x, h + 0.03, 0, 0.025); };
    const X = [-1.92, -0.64, 0.64, 1.92], HT = [0.62, 0.95, 1.95, 0.42]; HT.forEach((h, i) => col(X[i], h, i === 2 ? P.orange : P.sky));
    // compressor
    b.at(X[0], HT[0] + 0.06, 0, 0, () => { b.add(capsule(0.23, 0.42), M.blue, 0, 0.33, 0.04, 0, 0, PI / 2); [-0.2, 0.2].forEach(x => b.box(M.graphite, 0.06, 0.2, 0.36, x, 0.1, 0.04, 0.015)); b.box(M.graphite, 0.36, 0.2, 0.28, -0.1, 0.64, 0.04, 0.04); b.add(cyl(0.13, 0.13, 0.06, 40), P.chrome, 0.2, 0.66, 0.04, PI / 2); b.rod(P.chrome, [0.16, 0.56, -0.1], [0.3, 0.42, -0.1], 0.02); });
    // oven
    b.at(X[1], HT[1] + 0.06, 0, 0, () => { b.box(M.paint, 0.82, 0.82, 0.74, 0, 0.43, 0, 0.05); b.box(M.graphite, 0.62, 0.44, 0.03, -0.03, 0.42, 0.375, 0.03); b.box(new THREE.MeshStandardMaterial({ color: 0xFFB45E, emissive: 0xFF9A3A, emissiveIntensity: 0.75 }), 0.52, 0.33, 0.02, -0.03, 0.42, 0.388, 0.02); [0.36, 0.47].forEach(y => b.box(M.graphite, 0.52, 0.012, 0.02, -0.03, y, 0.394, 0.003)); b.rod(P.chrome, [-0.31, 0.7, 0.42], [0.25, 0.7, 0.42], 0.016); b.add(cyl(0.09, 0.09, 0.2, 32), P.chrome, 0.18, 0.92, -0.1); });
    // packer
    b.at(X[2], HT[2] + 0.06, 0, 0, () => { b.box(M.paint, 0.88, 0.72, 0.8, 0, 0.42, 0, 0.05); b.box(M.graphite, 0.9, 0.09, 0.82, 0, 0.05, 0, 0.02); b.box(M.glass, 0.56, 0.3, 0.02, -0.08, 0.5, 0.402, 0.02); b.box(M.blue, 0.9, 0.05, 0.82, 0, 0.8, 0, 0.018); b.box(M.graphite, 0.16, 0.2, 0.03, 0.32, 0.5, 0.41, 0.015); b.box(P.blueGlow, 0.12, 0.08, 0.02, 0.32, 0.54, 0.424, 0.006); put(b, KINDS.box, 0.58 - 0.1, 0.1, 0.58, 0.3, 0.0001); b.rod(P.chrome, [-0.34, 0.8, -0.28], [-0.34, 1.02, -0.28], 0.018); b.add(cyl(0.042, 0.042, 0.1, 28), P.orangeGlow, -0.34, 1.06, -0.28); });
    // chiller
    b.at(X[3], HT[3] + 0.06, 0, 0, () => { b.box(M.paint, 0.86, 0.72, 0.6, 0, 0.38, 0, 0.05); b.add(cyl(0.26, 0.26, 0.02, 56), M.graphite, -0.08, 0.38, 0.305, PI / 2); b.add(new THREE.TorusGeometry(0.26, 0.022, 14, 60), M.blue, -0.08, 0.38, 0.315); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.box(P.chrome, 0.2, 0.075, 0.014, -0.08 + Math.cos(a) * 0.12, 0.38 + Math.sin(a) * 0.12, 0.32, 0.006, 0.3, 0, a); } b.add(cyl(0.05, 0.05, 0.04, 28), M.graphite, -0.08, 0.38, 0.33, PI / 2); [0.24, 0.33, 0.42, 0.51].forEach(y => b.box(M.graphite, 0.12, 0.022, 0.014, 0.31, y, 0.302, 0.004)); });
return { root: b.root, ...fit(b.root, { az: 19, el: 16, pad: { t: 0.18 } }), pins: { a: V(X[2], 3.0, 0) } };
  },

  // ---------- small pictures for the "Also possible" list ----------
  // a good pack is taken back out of the reject bin
  'mini-recheck'() {
    const b = new Build(); plinth(b, 2.3, 2.0, { r: 0.45 });
    b.box(M.tote, 1.4, 0.05, 1.05, 0, 0.03, 0, 0.02); [-0.51, 0.51].forEach(z => b.box(M.tote, 1.4, 0.62, 0.05, 0, 0.33, z, 0.02)); [-0.68, 0.68].forEach(x => b.box(M.tote, 0.05, 0.62, 1.05, x, 0.33, 0, 0.02)); [-0.51, 0.51].forEach(z => b.box(P.red, 1.46, 0.09, 0.09, 0, 0.64, z, 0.03)); [-0.69, 0.69].forEach(x => b.box(P.red, 0.09, 0.09, 1.1, x, 0.64, 0, 0.03));
    b.at(-0.02, 0.98, 0, 0.25, g => { g.rotation.set(0.06, 0.25, 0.08); b.box(M.carton, 0.82, 0.62, 0.62, 0, 0, 0, 0.025); b.box(M.tape, 0.13, 0.628, 0.628, 0, 0, 0, 0.012); b.box(Q.label, 0.26, 0.17, 0.006, 0.22, 0.02, 0.312, 0.002); }); badge(b, 0.55, 1.42, 0.35, 0.3, true);
    return { root: b.root, ...fit(b.root, { az: 24, el: 22, aspect: 1, pad: { l: 0.04, r: 0.04, t: 0.06, b: 0.04 } }), reach: 3.5 };
  },
  // one screen for the whole factory
  'mini-software'() {
    const b = new Build(); plinth(b, 2.3, 1.7, { r: 0.45 });
    monitor(b, 0, 1.12, 0, 0, 1.95, 1.22, (g, w, h) => { g.fillStyle = '#F4F6FC'; g.fillRect(0, 0, w, h); g.fillStyle = NIGHT; g.fillRect(0, 0, w * 0.19, h); [0, 1, 2, 3].forEach(k => pill(g, w * 0.04, h * (0.16 + k * 0.15), w * 0.11, h * 0.055, k ? 'rgba(255,255,255,.4)' : '#6F8BFF')); [0, 1, 2].forEach(k => { card(g, w * (0.23 + k * 0.255), h * 0.09, w * 0.225, h * 0.25, 18, '#fff'); dot(g, w * (0.275 + k * 0.255), h * 0.215, h * 0.055, ['#2FB67C', BLUE, '#F08A3A'][k]); pill(g, w * (0.325 + k * 0.255), h * 0.19, w * 0.1, h * 0.05, '#26304F'); }); card(g, w * 0.23, h * 0.4, w * 0.735, h * 0.51, 18, '#fff'); bars(g, w * 0.27, h * 0.47, w * 0.67, h * 0.38, 8, k => k === 5 ? '#F08A3A' : BLUE, 2); });
    b.box(M.graphite, 0.18, 0.5, 0.1, 0, 0.3, -0.05, 0.03); b.box(M.graphite, 0.9, 0.06, 0.5, 0, 0.03, 0, 0.03);
    return { root: b.root, ...fit(b.root, { az: 20, el: 16, aspect: 1, pad: { l: 0.04, r: 0.04, t: 0.06, b: 0.04 } }), reach: 3.5 };
  },
  // step by step guidance for new starters
  'mini-training'() {
    const b = new Build(); plinth(b, 2.4, 2.0, { r: 0.45 });
    b.at(-0.36, 0.92, -0.3, 0.12, g => { g.rotation.set(-0.2, 0.12, 0); b.box(M.graphite, 1.16, 1.56, 0.09, 0, 0, 0, 0.044); screen(b, 1.04, 1.42, 700, 0, 0, 0.047, (c, w, h) => { c.fillStyle = '#F4F6FC'; c.fillRect(0, 0, w, h); c.fillStyle = BLUE; c.fillRect(0, 0, w, h * 0.17); pill(c, w * 0.1, h * 0.07, w * 0.5, h * 0.035, '#fff'); [0, 1, 2, 3].forEach(i => { const y = h * (0.23 + i * 0.185); card(c, w * 0.07, y, w * 0.86, h * 0.15, 22, '#fff'); dot(c, w * 0.19, y + h * 0.075, h * 0.044, i < 3 ? '#2FB67C' : '#C9D3E8'); if (i < 3) tick(c, w * 0.19, y + h * 0.075, h * 0.042, '#fff', 9); pill(c, w * 0.32, y + h * 0.055, w * [0.5, 0.4, 0.46, 0.36][i], h * 0.036, i < 3 ? '#26304F' : '#B4BED6'); }); }, { r: 0.06 }); });
    b.at(0.42, 0.03, 0.38, -0.75, () => { const m = P.yellow; b.add(new THREE.SphereGeometry(0.44, 64, 32, 0, PI * 2, 0, PI / 2), m, 0, 0, 0, 0, 0, 0, [1.12, 0.98, 1]); b.add(cyl(0.5, 0.52, 0.045, 64), m, 0, 0, 0, 0, 0, 0, [1.08, 1, 1]); b.box(m, 0.34, 0.045, 0.6, 0.52, -0.005, 0, 0.02); [-0.14, 0, 0.14].forEach(z => b.add(new THREE.TorusGeometry(0.44, 0.03, 14, 60, PI), m, 0, 0.0, z, 0, 0, 0, [1.12 * Math.sqrt(1 - z * z * 5), 0.99 * Math.sqrt(1 - z * z * 5), 1])); });
    return { root: b.root, ...fit(b.root, { az: 18, el: 18, aspect: 1, pad: { l: 0.04, r: 0.04, t: 0.06, b: 0.04 } }), reach: 3.5 };
  },
  // a flat plan becomes a 3D model
  'mini-building'() {
    const b = new Build(); plinth(b, 2.5, 2.1, { r: 0.45 }); b.box(P.sky, 2.0, 0.03, 1.6, 0, 0.02, 0, 0.012);
    const l = (x0, z0, x1, z1, w = 0.028) => b.box(M.paint, Math.abs(x1 - x0) + w, 0.012, Math.abs(z1 - z0) + w, (x0 + x1) / 2, 0.04, (z0 + z1) / 2, 0.004); [[-0.86, -0.64, 0.86, -0.64], [-0.86, 0.64, 0.86, 0.64], [-0.86, -0.64, -0.86, 0.64], [0.86, -0.64, 0.86, 0.64], [-0.1, -0.64, -0.1, 0.64], [-0.86, 0.08, -0.1, 0.08], [-0.46, 0.08, -0.46, 0.64]].forEach(q => l(...q));
    b.at(0.38, 0.04, 0, 0, () => { b.box(M.paint, 0.94, 0.92, 1.26, 0, 0.46, 0, 0.03); b.box(M.blue, 0.98, 0.06, 1.3, 0, 0.94, 0, 0.022); [0.3, 0.62].forEach(y => { [-0.26, 0.0, 0.26].forEach(x => b.box(M.glass, 0.16, 0.17, 0.02, x, y, 0.635, 0.01)); [-0.4, -0.13, 0.14, 0.41].forEach(z => { b.box(M.glass, 0.02, 0.17, 0.17, 0.475, y, z, 0.01); b.box(M.glass, 0.02, 0.17, 0.17, -0.475, y, z, 0.01); }); }); b.box(M.graphite, 0.3, 0.14, 0.24, -0.16, 1.03, -0.25, 0.03); b.box(P.skyDeep, 0.24, 0.12, 0.24, 0.22, 1.02, 0.15, 0.03); });
    [[-0.62, -0.28], [-0.28, 0.36], [-0.66, 0.36]].forEach(([x, z], i) => { b.rod([M.blue, P.green, P.orange][i], [x, 0.04, z], [x, 0.36, z], 0.018); b.add(ball, [M.blue, P.green, P.orange][i], x, 0.42, z, 0, 0, 0, 0.095); });
    return { root: b.root, ...fit(b.root, { az: -26, el: 28, aspect: 1, pad: { l: 0.04, r: 0.04, t: 0.08, b: 0.04 } }), reach: 3.5 };
  },
  // a small mobile robot with a load
  'mini-robots'() {
    const b = new Build(); plinth(b, 2.3, 1.8, { r: 0.45 });
    b.at(0, 0, 0, 0.0, () => { b.box(M.paint, 1.5, 0.3, 0.98, 0, 0.27, 0, 0.12); b.box(M.graphite, 1.52, 0.09, 1.0, 0, 0.19, 0, 0.04); b.box(P.blueGlow, 1.12, 0.035, 0.02, 0, 0.3, 0.488, 0.01); b.box(P.blueGlow, 0.02, 0.035, 0.6, 0.748, 0.3, 0, 0.01); b.box(M.graphite, 1.3, 0.05, 0.86, 0, 0.44, 0, 0.02); b.add(cyl(0.1, 0.1, 0.08, 40), M.graphite, 0.6, 0.47, 0.0); [[-0.45, 0.36], [0.45, 0.36], [-0.45, -0.36], [0.45, -0.36]].forEach(([x, z]) => b.add(cyl(0.12, 0.12, 0.09, 36), M.rubber, x, 0.12, z, PI / 2));
      [[-0.32, 0, -0.17, 0], [0.18, 0, -0.17, 0.04], [-0.32, 0, 0.2, 0.02], [0.18, 0, 0.2, 0], [-0.09, 0.4, 0.0, 0.14]].forEach(([x, y, z, r]) => b.at(x, 0.65 + y, z, r, () => { b.box(M.carton, 0.48, 0.38, 0.35, 0, 0, 0, 0.018); b.box(M.tape, 0.08, 0.386, 0.356, 0, 0, 0, 0.008); b.box(Q.label, 0.15, 0.1, 0.005, 0.12, 0.02, 0.176, 0.002); })); });
    return { root: b.root, ...fit(b.root, { az: 28, el: 20, aspect: 1, pad: { l: 0.04, r: 0.04, t: 0.08, b: 0.04 } }), reach: 3.5 };
  },
  // something that does not exist yet
  'mini-else'() {
    const b = new Build(); plinth(b, 2.3, 1.9, { r: 0.45 });
    const cubeAt = (m, x, y, z, s, r) => b.at(x, y, z, r, () => b.box(m, s, s, s, 0, s / 2, 0, 0.07)); cubeAt(P.sky, -0.5, 0, -0.1, 0.72, 0.12); cubeAt(M.paint, 0.34, 0, -0.16, 0.72, -0.08); cubeAt(M.blue, -0.08, 0.72, -0.12, 0.72, 0.2);
    b.at(0.62, 0.42, 0.55, -0.1, g => { g.rotation.set(0, -0.1, 0.0); b.box(P.orange, 0.6, 0.6, 0.6, 0, 0, 0, 0.08); b.box(M.paint, 0.34, 0.09, 0.03, 0, 0, 0.305, 0.012); b.box(M.paint, 0.09, 0.34, 0.03, 0, 0, 0.305, 0.012); b.box(M.paint, 0.03, 0.09, 0.34, 0.305, 0, 0, 0.012); b.box(M.paint, 0.03, 0.34, 0.09, 0.305, 0, 0, 0.012); });
    return { root: b.root, ...fit(b.root, { az: 24, el: 22, aspect: 1, pad: { l: 0.04, r: 0.04, t: 0.06, b: 0.04 } }), reach: 3.5 };
  },
};
