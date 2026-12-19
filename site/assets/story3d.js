// Scroll story, 3D version (test page only).
// One product's trip through a site: line, AI inspection, robot packing, dispatch, then the whole system.
import * as THREE from './three/three.module.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';

const root = document.querySelector('.s3d');
const canvas = root && root.querySelector('.s3d-canvas');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
if (root && canvas && webglOK()) start(); else if (root) root.classList.add('s3d-static');

function start() {
  root.classList.add('s3d-live');
  if (reduce) root.classList.add('s3d-reduced');

  // ---------- helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- renderer, scene, camera ----------
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xC9CFDC, 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1536 : 2048, mobile ? 1536 : 2048);
  sun.shadow.camera.left = -11; sun.shadow.camera.right = 11;
  sun.shadow.camera.top = 11; sun.shadow.camera.bottom = -11;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 60;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 6;
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0x6F8CFF, 0.0);
  rim.position.set(-20, 12, -18);
  scene.add(rim);

  // ---------- materials ----------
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
    bottle: new THREE.MeshPhysicalMaterial({ color: 0xF7F8FB, roughness: 0.22, clearcoat: 0.7, sheen: 0.2 }),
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
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.16 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    parent.add(m); return m;
  }
  const rbox = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
  const cyl = (rt, rb, h, s = 32) => new THREE.CylinderGeometry(rt, rb, h, s);

  // ---------- conveyors: the bottle line and a parts line behind it ----------
  const BELT_Y = 0.9, CX0 = -10, CX1 = 13.6;
  const PZ = -1.3, PX0 = -10, PX1 = 7.4;
  function conveyor(x0, x1, z) {
    const len = x1 - x0, cx = (x0 + x1) / 2;
    mesh(rbox(len, 0.06, 0.52, 0.02), M.belt, cx, BELT_Y - 0.03, z);
    mesh(rbox(len, 0.14, 0.05, 0.02), M.steel, cx, BELT_Y - 0.02, z + 0.29);
    mesh(rbox(len, 0.14, 0.05, 0.02), M.steel, cx, BELT_Y - 0.02, z - 0.29);
    for (let x = x0 + 0.6; x < x1; x += 2.2) {
      mesh(rbox(0.06, BELT_Y - 0.08, 0.06, 0.01), M.steel, x, (BELT_Y - 0.08) / 2, z + 0.27);
      mesh(rbox(0.06, BELT_Y - 0.08, 0.06, 0.01), M.steel, x, (BELT_Y - 0.08) / 2, z - 0.27);
      mesh(rbox(0.06, 0.04, 0.6, 0.01), M.steel, x, 0.25, z);
      mesh(cyl(0.05, 0.05, 0.03, 16), M.rubber, x, 0.015, z + 0.27);
      mesh(cyl(0.05, 0.05, 0.03, 16), M.rubber, x, 0.015, z - 0.27);
    }
  }
  conveyor(CX0, CX1, 0);
  conveyor(PX0, PX1, PZ);

  // soft round texture for smoke and glows
  const softTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();

  // ---------- bottles ----------
  const bottleGeo = (() => {
    const pts = [[0, 0], [0.095, 0], [0.105, 0.012], [0.105, 0.2], [0.098, 0.24], [0.06, 0.29], [0.038, 0.31], [0.036, 0.35], [0, 0.35]];
    return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 40);
  })();
  const capGeo = cyl(0.042, 0.042, 0.05, 28);
  const labelGeo = cyl(0.107, 0.107, 0.11, 40, 1, true);
  const labelMat = new THREE.MeshStandardMaterial({ color: 0x2350F5, roughness: 0.5, side: THREE.DoubleSide });
  const N_BOTTLES = 27, GAP = 0.86, SPAN = N_BOTTLES * GAP, FAULT = 12, GANTRY_X = 6;
  const bottles = [];
  for (let i = 0; i < N_BOTTLES; i++) {
    const g = new THREE.Group();
    mesh(bottleGeo, M.bottle, 0, 0, 0, g);
    const l = mesh(new THREE.CylinderGeometry(0.1065, 0.1065, 0.1, 40, 1, true), labelMat, 0, 0.12, 0, g); l.castShadow = false;
    mesh(capGeo, i === FAULT ? M.capBad : M.cap, 0, 0.375, 0, g);
    scene.add(g); bottles.push(g);
  }

  // ---------- inspection gantry ----------
  const gantry = new THREE.Group(); gantry.position.set(GANTRY_X, 0, 0); scene.add(gantry);
  // one gantry spans both lines, with a camera over each
  mesh(rbox(0.12, 2.2, 0.12, 0.03), M.paint, 0, 1.1, PZ - 0.55, gantry);
  mesh(rbox(0.12, 2.2, 0.12, 0.03), M.paint, 0, 1.1, 0.55, gantry);
  mesh(rbox(0.16, 0.14, 0.55 - PZ + 0.68, 0.04), M.paint, 0, 2.2, (0.55 + PZ - 0.55) / 2, gantry);
  mesh(rbox(0.13, 0.03, 0.13, 0.01), M.blue, 0, 2.13, 0.55, gantry);
  mesh(rbox(0.13, 0.03, 0.13, 0.01), M.blue, 0, 2.13, PZ - 0.55, gantry);
  mesh(rbox(0.3, 0.22, 0.26, 0.04), M.graphite, 0, 1.98, PZ, gantry);
  mesh(cyl(0.07, 0.08, 0.08, 32), M.glass, 0, 1.84, PZ, gantry);
  const camBody = mesh(rbox(0.3, 0.22, 0.26, 0.04), M.graphite, 0, 1.98, 0, gantry);
  mesh(cyl(0.07, 0.08, 0.08, 32), M.glass, 0, 1.84, 0, gantry);
  const camLed = mesh(cyl(0.02, 0.02, 0.01, 16), M.blueGlow, 0.12, 2.06, 0.131, gantry); camLed.rotation.x = Math.PI / 2;
  // scan beam
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x4D73FF, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beamGeo = new THREE.ConeGeometry(0.42, 0.95, 4, 1, true); beamGeo.rotateY(Math.PI / 4);
  const beam = new THREE.Mesh(beamGeo, beamMat); beam.position.set(0, 1.33, 0); gantry.add(beam);
  const scanLineMat = new THREE.MeshBasicMaterial({ color: 0x6F8CFF, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const scanLine = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.6), scanLineMat); scanLine.rotation.x = -Math.PI / 2; scanLine.position.set(0, BELT_Y + 0.005, 0); gantry.add(scanLine);
  const beamMat2 = beamMat.clone(), scanLineMat2 = scanLineMat.clone();
  const beam2 = new THREE.Mesh(beamGeo, beamMat2); beam2.position.set(0, 1.33, PZ); gantry.add(beam2);
  const scanLine2 = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.6), scanLineMat2); scanLine2.rotation.x = -Math.PI / 2; scanLine2.position.set(0, BELT_Y + 0.005, PZ); gantry.add(scanLine2);
  // pusher and reject tote
  const pusher = new THREE.Group(); pusher.position.set(GANTRY_X + 1.0, BELT_Y + 0.12, -0.55); scene.add(pusher);
  mesh(rbox(0.2, 0.16, 0.3, 0.03), M.graphite, 0, 0, -0.1, pusher);
  const rod = mesh(cyl(0.02, 0.02, 0.4, 12), M.steel, 0, 0, 0.1, pusher); rod.rotation.x = Math.PI / 2;
  const paddle = mesh(rbox(0.22, 0.14, 0.03, 0.01), M.blue, 0, 0, 0.3, pusher);
  const tote = new THREE.Group(); tote.position.set(GANTRY_X + 1.0, 0, 0.95); scene.add(tote);
  mesh(rbox(0.6, 0.04, 0.5, 0.02), M.tote, 0, 0.02, 0, tote);
  mesh(rbox(0.6, 0.36, 0.03, 0.01), M.tote, 0, 0.2, 0.24, tote);
  mesh(rbox(0.6, 0.36, 0.03, 0.01), M.tote, 0, 0.2, -0.24, tote);
  mesh(rbox(0.03, 0.36, 0.5, 0.01), M.tote, 0.29, 0.2, 0, tote);
  mesh(rbox(0.03, 0.36, 0.5, 0.01), M.tote, -0.29, 0.2, 0, tote);
  mesh(rbox(0.62, 0.05, 0.03, 0.01), M.capBad, 0, 0.36, 0.255, tote);

  // ---------- metal parts on the second line, one with a surface defect ----------
  const defectMat = new THREE.MeshStandardMaterial({ color: 0xE2553A, emissive: 0x8A1E0A, emissiveIntensity: 0.7, roughness: 0.5 });
  const plateGeo = rbox(0.34, 0.045, 0.24, 0.012), uprightGeo = rbox(0.045, 0.2, 0.24, 0.012), holeGeo = cyl(0.024, 0.024, 0.006, 16);
  const N_PARTS = 23, PGAP = 0.76, PSPAN = N_PARTS * PGAP, PF = 16;
  const parts = [];
  for (let i = 0; i < N_PARTS; i++) {
    const g = new THREE.Group();
    mesh(plateGeo, M.steel, 0.02, 0.0225, 0, g);
    mesh(uprightGeo, M.steel, -0.13, 0.1, 0, g);
    [0.06, -0.06].forEach(z => { const h = mesh(holeGeo, M.darkSteel, 0.1, 0.046, z, g); h.castShadow = false; });
    if (i === PF) { const s = mesh(new THREE.BoxGeometry(0.17, 0.008, 0.035), defectMat, 0.02, 0.047, 0, g); s.rotation.y = 0.45; s.castShadow = false; }
    scene.add(g); parts.push(g);
  }
  // end of the parts line: a tote for good parts and a hold tote for flagged ones
  function makeTote(x, z, rim) {
    const t = new THREE.Group(); t.position.set(x, 0, z); scene.add(t);
    mesh(rbox(0.6, 0.04, 0.5, 0.02), M.tote, 0, 0.02, 0, t);
    mesh(rbox(0.6, 0.36, 0.03, 0.01), M.tote, 0, 0.2, 0.24, t);
    mesh(rbox(0.6, 0.36, 0.03, 0.01), M.tote, 0, 0.2, -0.24, t);
    mesh(rbox(0.03, 0.36, 0.5, 0.01), M.tote, 0.29, 0.2, 0, t);
    mesh(rbox(0.03, 0.36, 0.5, 0.01), M.tote, -0.29, 0.2, 0, t);
    mesh(rbox(0.62, 0.05, 0.03, 0.01), rim, 0, 0.36, 0.255, t);
    return t;
  }
  makeTote(PX1 + 0.4, PZ, M.blue);
  const HOLD = V(PX1 + 0.4, 0, PZ - 0.6);
  makeTote(HOLD.x, HOLD.z, M.capBad);

  // ---------- case packer ----------
  const packer = new THREE.Group(); packer.position.set(14.6, 0, 0); scene.add(packer);
  mesh(rbox(2.0, 1.9, 1.5, 0.08), M.paint, 0, 1.15, 0, packer);
  mesh(rbox(2.04, 0.2, 1.54, 0.05), M.graphite, 0, 0.1, 0, packer);
  mesh(rbox(1.3, 0.7, 0.02, 0.02), M.glass, -0.15, 1.3, 0.76, packer);
  mesh(rbox(2.02, 0.05, 1.52, 0.02), M.blueGlow, 0, 2.1, 0, packer);
  const hmi = mesh(rbox(0.32, 0.24, 0.04, 0.02), M.graphite, 0.75, 1.35, 0.78, packer);
  const hmiScreen = mesh(new THREE.PlaneGeometry(0.26, 0.17), new THREE.MeshBasicMaterial({ color: 0x3D6BFF }), 0.75, 1.35, 0.802, packer); hmiScreen.castShadow = false;
  const status = mesh(cyl(0.035, 0.035, 0.22, 16), M.blueGlow, 0.85, 2.25, -0.6, packer);

  // outfeed conveyor
  const OUT_Y = 0.78, OX0 = 15.6, OX1 = 17.7;
  mesh(rbox(OX1 - OX0, 0.05, 0.6, 0.02), M.belt, (OX0 + OX1) / 2, OUT_Y - 0.025, 0);
  mesh(rbox(OX1 - OX0, 0.12, 0.05, 0.02), M.steel, (OX0 + OX1) / 2, OUT_Y - 0.02, 0.33);
  mesh(rbox(OX1 - OX0, 0.12, 0.05, 0.02), M.steel, (OX0 + OX1) / 2, OUT_Y - 0.02, -0.33);
  [OX0 + 0.3, OX1 - 0.2].forEach(x => { mesh(rbox(0.06, OUT_Y, 0.06, 0.01), M.steel, x, OUT_Y / 2, 0.3); mesh(rbox(0.06, OUT_Y, 0.06, 0.01), M.steel, x, OUT_Y / 2, -0.3); });

  // ---------- cartons ----------
  const CW = 0.38, CH = 0.3, CD = 0.38;
  const cartonGeo = rbox(CW, CH, CD, 0.015);
  const tapeGeo = new THREE.BoxGeometry(0.07, 0.004, CD + 0.004);
  function makeCarton() {
    const g = new THREE.Group();
    mesh(cartonGeo, M.carton, 0, 0, 0, g);
    const t = mesh(tapeGeo, M.tape, 0, CH / 2 + 0.001, 0, g); t.castShadow = false;
    scene.add(g); return g;
  }
  const N_CART = 12;
  const cartons = []; for (let i = 0; i < N_CART + 2; i++) cartons.push(makeCarton());

  // ---------- pallet ----------
  const PAL = V(19.3, 0, 1.25);
  const palletG = new THREE.Group(); scene.add(palletG);
  for (let i = -1; i <= 1; i++) mesh(rbox(1.2, 0.025, 0.14, 0.005), M.pallet, 0, 0.14, i * 0.33, palletG);
  for (let i = -1; i <= 1; i++) mesh(rbox(0.14, 0.1, 0.8, 0.005), M.pallet, i * 0.53, 0.075, 0, palletG);
  for (let i = -2; i <= 2; i++) mesh(rbox(0.16, 0.025, 0.8, 0.005), M.pallet, i * 0.26, 0.0125 + 0.14, 0, palletG);
  const wrapMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.0, transmission: 0, clearcoat: 1, depthWrite: false });
  const wrap = mesh(rbox(1.18, CH * 2 + 0.02, 0.8, 0.03), wrapMat, 0, 0.155 + CH + 0.01, 0, palletG); wrap.castShadow = false;
  const slot = i => { const layer = Math.floor(i / 6), k = i % 6; return V(-0.4 + (k % 3) * 0.4, 0.155 + CH / 2 + layer * CH, -0.2 + Math.floor(k / 3) * 0.4); };

  // ---------- robot arm ----------
  const RB = V(19.1, 0, -0.45);
  const L1 = 1.05, L2 = 1.0, SH = 0.78, TOOL = 0.28;
  const arm = new THREE.Group(); arm.position.copy(RB); scene.add(arm);
  mesh(cyl(0.34, 0.38, 0.12, 48), M.graphite, 0, 0.06, 0, arm);
  const yaw = new THREE.Group(); yaw.position.y = 0.12; arm.add(yaw);
  mesh(cyl(0.26, 0.3, 0.5, 48), M.paint, 0, 0.25, 0, yaw);
  mesh(cyl(0.305, 0.305, 0.05, 48), M.blue, 0, 0.5, 0, yaw);
  const shoulderHub = mesh(cyl(0.2, 0.2, 0.42, 40), M.paint, 0, SH - 0.12, 0, yaw); shoulderHub.rotation.x = Math.PI / 2;
  const shoulder = new THREE.Group(); shoulder.position.y = SH - 0.12; yaw.add(shoulder);
  mesh(rbox(L1, 0.22, 0.24, 0.1), M.paint, L1 / 2, 0, 0, shoulder);
  const elbow = new THREE.Group(); elbow.position.x = L1; shoulder.add(elbow);
  const elbowHub = mesh(cyl(0.15, 0.15, 0.34, 36), M.graphite, 0, 0, 0, elbow); elbowHub.rotation.x = Math.PI / 2;
  mesh(cyl(0.155, 0.155, 0.04, 36), M.blue, 0, 0, 0.17, elbow).rotation.x = Math.PI / 2;
  mesh(rbox(L2, 0.16, 0.18, 0.08), M.paint, L2 / 2, 0, 0, elbow);
  const wrist = new THREE.Group(); wrist.position.x = L2; elbow.add(wrist);
  const wristHub = mesh(cyl(0.1, 0.1, 0.22, 32), M.graphite, 0, 0, 0, wrist); wristHub.rotation.x = Math.PI / 2;
  mesh(cyl(0.06, 0.06, 0.16, 24), M.steel, 0, -0.1, 0, wrist);
  mesh(rbox(0.34, 0.04, 0.3, 0.015), M.graphite, 0, -TOOL + 0.02, 0, wrist);
  [[-0.1, -0.09], [0.1, -0.09], [-0.1, 0.09], [0.1, 0.09]].forEach(c => mesh(cyl(0.035, 0.03, 0.03, 16), M.rubber, c[0], -TOOL - 0.005, c[1], wrist));
  // camera on the wrist checks each carton as it is picked
  mesh(rbox(0.1, 0.07, 0.12, 0.02), M.graphite, 0.21, -0.13, 0, wrist);
  mesh(cyl(0.028, 0.028, 0.02, 16), M.glass, 0.21, -0.17, 0, wrist);
  const armScanMat = beamMat.clone(); armScanMat.opacity = 0;
  const armScan = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4, 1, true).rotateY(Math.PI / 4), armScanMat); armScan.position.set(0.21, -0.43, 0); wrist.add(armScan);

  function solveArm(target) {
    const d = target.clone().sub(RB);
    const phi = Math.atan2(-d.z, d.x);
    yaw.rotation.y = phi;
    const r = Math.sqrt(d.x * d.x + d.z * d.z);
    const h = (target.y + TOOL) - (0.12 + SH - 0.12);
    const D = clamp(Math.sqrt(r * r + h * h), 0.3, L1 + L2 - 0.02);
    const q2 = Math.acos(clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    const a1 = Math.atan2(h, r) + Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    shoulder.rotation.z = a1;
    elbow.rotation.z = -q2;
    wrist.rotation.z = -(a1 - q2);
  }
  // safety zone ring around the robot
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x4D73FF, transparent: true, opacity: 0, depthWrite: false });
  const robotRing = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.3, 96), ringMat); robotRing.rotation.x = -Math.PI / 2; robotRing.position.set(RB.x, 0.01, RB.z); scene.add(robotRing);

  // ---------- two-armed robot at an assembly bench ----------
  const TA = V(21.7, 0, -1.7), AL1 = 0.34, AL2 = 0.36;
  const twin = new THREE.Group(); twin.position.copy(TA); scene.add(twin);
  mesh(rbox(1.5, 0.06, 0.72, 0.02), M.paint, 0, 0.9, 0.55, twin);
  [[-0.68, 0.24], [0.68, 0.24], [-0.68, 0.86], [0.68, 0.86]].forEach(c => mesh(rbox(0.06, 0.88, 0.06, 0.01), M.steel, c[0], 0.44, c[1], twin));
  mesh(rbox(1.4, 0.04, 0.6, 0.01), M.steel, 0, 0.3, 0.55, twin);
  mesh(cyl(0.2, 0.26, 0.86, 32), M.graphite, 0, 0.43, -0.05, twin);
  mesh(rbox(0.46, 0.5, 0.32, 0.12), M.paint, 0, 1.12, -0.05, twin);
  mesh(rbox(0.47, 0.05, 0.33, 0.02), M.blue, 0, 0.9, -0.05, twin);
  mesh(cyl(0.05, 0.06, 0.1, 16), M.graphite, 0, 1.41, -0.04, twin);
  mesh(rbox(0.3, 0.22, 0.24, 0.08), M.paint, 0, 1.56, -0.03, twin);
  mesh(rbox(0.24, 0.07, 0.02, 0.02), M.glass, 0, 1.58, 0.095, twin);
  [-0.06, 0.06].forEach(x => mesh(rbox(0.035, 0.02, 0.01, 0.005), M.blueGlow, x, 1.585, 0.107, twin));
  function twinArm(side) {
    const sh = new THREE.Group(); sh.position.set(side * 0.29, 1.3, -0.05); twin.add(sh);
    mesh(new THREE.SphereGeometry(0.085, 20, 14), M.graphite, 0, 0, 0, sh);
    const up = new THREE.Group(); sh.add(up);
    mesh(rbox(0.1, AL1, 0.1, 0.045), M.paint, 0, -AL1 / 2, 0, up);
    const el = new THREE.Group(); el.position.y = -AL1; up.add(el);
    mesh(new THREE.SphereGeometry(0.06, 16, 12), M.graphite, 0, 0, 0, el);
    mesh(rbox(0.085, AL2 - 0.05, 0.085, 0.04), M.paint, 0, -(AL2 - 0.05) / 2, 0, el);
    const hand = new THREE.Group(); hand.position.y = -AL2; el.add(hand);
    mesh(cyl(0.045, 0.05, 0.06, 16), M.graphite, 0, 0.02, 0, hand);
    return { sh, up, el, hand };
  }
  const twinL = twinArm(-1), twinR = twinArm(1);
  [-1, 1].forEach(s => mesh(rbox(0.02, 0.08, 0.04, 0.008), M.darkSteel, s * 0.035, -0.04, 0, twinL.hand));
  const driverBit = new THREE.Group(); twinR.hand.add(driverBit);
  mesh(cyl(0.032, 0.032, 0.08, 12), M.blue, 0, -0.03, 0, driverBit);
  mesh(cyl(0.009, 0.009, 0.07, 8), M.steel, 0, -0.105, 0, driverBit);
  mesh(rbox(0.5, 0.1, 0.26, 0.02), M.steel, 0, 0.98, 0.5, twin);
  mesh(rbox(0.46, 0.012, 0.22, 0.005), M.darkSteel, 0, 1.036, 0.5, twin);
  const TW_A = V(0.17, 1.18, 0.43), TW_B = V(0.17, 1.18, 0.57), TW_HOLD = V(-0.2, 1.11, 0.5);
  function solveTwin(a, t) {
    const dz = t.z - a.sh.position.z, dy = t.y - a.sh.position.y;
    const D = clamp(Math.hypot(dz, dy), 0.1, AL1 + AL2 - 0.005);
    const q2 = Math.acos(clamp((D * D - AL1 * AL1 - AL2 * AL2) / (2 * AL1 * AL2), -1, 1));
    const phi1 = Math.atan2(dz, -dy) - Math.atan2(AL2 * Math.sin(q2), AL1 + AL2 * Math.cos(q2));
    a.up.rotation.x = -phi1; a.el.rotation.x = -q2; a.hand.rotation.x = phi1 + q2;
  }

  // ---------- AMR (mobile robot) ----------
  const amr = new THREE.Group(); scene.add(amr);
  mesh(rbox(1.1, 0.24, 0.74, 0.07), M.graphite, 0, 0.16, 0, amr);
  mesh(rbox(1.12, 0.03, 0.76, 0.015), M.blueGlow, 0, 0.12, 0, amr);
  mesh(cyl(0.07, 0.07, 0.06, 24), M.rubber, 0.42, 0.31, 0, amr);
  [[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]].forEach(c => mesh(cyl(0.05, 0.05, 0.04, 16), M.rubber, c[0], 0.05, c[1], amr).rotation.x = Math.PI / 2);

  // ---------- ramp and truck ----------
  const RAMP0 = 23.0, RAMP1 = 25.4, FLOOR = 1.02;
  const rampLen = Math.hypot(RAMP1 - RAMP0, FLOOR);
  const ramp = mesh(rbox(rampLen, 0.05, 1.3, 0.02), M.steel, (RAMP0 + RAMP1) / 2, FLOOR / 2, PAL.z);
  ramp.rotation.z = Math.atan2(FLOOR, RAMP1 - RAMP0);
  const truck = new THREE.Group(); scene.add(truck);
  const TZ = PAL.z, TL = 8.2, TX0 = RAMP1;
  // trailer box (open at the back)
  const trailer = new THREE.Group(); trailer.position.set(TX0, 0, TZ); truck.add(trailer);
  const TH = 2.7;
  mesh(rbox(TL, 0.08, 2.5, 0.02), M.paint, TL / 2, FLOOR + TH, 0, trailer);
  mesh(rbox(TL, TH, 0.06, 0.02), M.paint, TL / 2, FLOOR + TH / 2, 1.22, trailer);
  mesh(rbox(TL, TH, 0.06, 0.02), M.paint, TL / 2, FLOOR + TH / 2, -1.22, trailer);
  mesh(rbox(0.06, TH, 2.5, 0.02), M.paint, TL, FLOOR + TH / 2, 0, trailer);
  mesh(rbox(TL, 0.06, 2.5, 0.02), M.darkSteel, TL / 2, FLOOR - 0.03, 0, trailer);
  for (let x = 0.5; x < TL; x += 0.55) mesh(new THREE.BoxGeometry(0.03, TH - 0.2, 0.02), M.white, x, FLOOR + TH / 2, 1.26, trailer);
  mesh(rbox(TL, 0.12, 0.08, 0.02), M.blue, TL / 2, FLOOR + 0.25, 1.27, trailer);
  mesh(rbox(TL - 1.5, 0.35, 1.6, 0.03), M.graphite, TL / 2 + 0.6, FLOOR - 0.24, 0, trailer);
  // side skirts, tank, mudguards
  [1.24, -1.24].forEach(zz => mesh(rbox(4.6, 0.42, 0.04, 0.02), M.graphite, 0.5 + 2.3, FLOOR - 0.45, zz, trailer));
  const tank = mesh(cyl(0.28, 0.28, 1.0, 28), M.steel, TL + 1.55, 0.62, 1.05, trailer); tank.rotation.z = Math.PI / 2;
  // doors
  const doorL = new THREE.Group(); doorL.position.set(0, FLOOR, 1.25); trailer.add(doorL);
  mesh(rbox(0.05, TH - 0.05, 1.22, 0.02), M.paint, 0, TH / 2, -0.61, doorL);
  const doorR = new THREE.Group(); doorR.position.set(0, FLOOR, -1.25); trailer.add(doorR);
  mesh(rbox(0.05, TH - 0.05, 1.22, 0.02), M.paint, 0, TH / 2, 0.61, doorR);
  // cab
  const cab = new THREE.Group(); cab.position.set(TX0 + TL + 0.25, 0, TZ); truck.add(cab);
  mesh(rbox(2.3, 1.9, 2.4, 0.2), M.graphite, 1.15, 1.85, 0, cab);
  mesh(rbox(1.0, 0.9, 2.3, 0.12), M.graphite, 1.85, 0.95, 0, cab);
  mesh(rbox(0.06, 0.9, 2.1, 0.04), M.glass, 2.31, 2.15, 0, cab);
  mesh(rbox(0.9, 0.7, 0.04, 0.04), M.glass, 1.6, 2.2, 1.205, cab);
  mesh(rbox(0.9, 0.7, 0.04, 0.04), M.glass, 1.6, 2.2, -1.205, cab);
  mesh(rbox(0.04, 0.12, 0.4, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 }), 2.37, 0.95, 0.85, cab);
  mesh(rbox(0.04, 0.12, 0.4, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 }), 2.37, 0.95, -0.85, cab);
  mesh(rbox(2.3, 0.06, 2.42, 0.02), M.blue, 1.15, 1.45, 0, cab);
  mesh(rbox(3.2, 0.3, 1.4, 0.03), M.darkSteel, 0.6, 0.55, 0, cab);
  for (let i = 0; i < 4; i++) mesh(rbox(0.03, 0.05, 1.5, 0.01), M.steel, 2.36, 0.72 + i * 0.12, 0, cab);
  mesh(rbox(0.5, 0.7, 2.3, 0.15), M.graphite, 0.9, 3.0, 0, cab);
  [1.21, -1.21].forEach(zz => { mesh(rbox(0.06, 0.32, 0.03, 0.01), M.graphite, 2.25, 2.25, zz * 1.06, cab); });
  // wheels
  const wheels = [];
  const tyreGeo = cyl(0.5, 0.5, 0.36, 40), hubGeo = cyl(0.26, 0.26, 0.38, 24);
  [[TX0 + 5.7, 1], [TX0 + 6.8, 1], [TX0 + 7.9, 1], [TX0 + TL + 0.8, 1], [TX0 + TL + 2.0, 1]].forEach(w => {
    [-1.0, 1.0].forEach(s => {
      const g = new THREE.Group(); g.position.set(w[0], 0.5, TZ + s); truck.add(g);
      const t = mesh(tyreGeo, M.rubber, 0, 0, 0, g); t.rotation.x = Math.PI / 2;
      const hb = mesh(hubGeo, M.steel, 0, 0, 0, g); hb.rotation.x = Math.PI / 2;
      wheels.push(g);
    });
  });

  // ---------- people ----------
  function person(x, z, rotY, vest) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
    const top = vest ? M.hivis : M.navy;
    [-0.1, 0.1].forEach(o => { mesh(new THREE.CapsuleGeometry(0.075, 0.68, 6, 16), M.navy, 0, 0.44, o, g); mesh(rbox(0.24, 0.08, 0.12, 0.03), M.rubber, 0.05, 0.04, o, g); });
    mesh(rbox(0.26, 0.2, 0.4, 0.08), M.navy, 0, 0.88, 0, g);
    mesh(rbox(0.28, 0.56, 0.46, 0.11), top, 0, 1.2, 0, g);
    mesh(rbox(0.285, 0.05, 0.465, 0.02), M.paint, 0, 1.1, 0, g);
    [-0.29, 0.29].forEach(o => mesh(new THREE.CapsuleGeometry(0.06, 0.5, 6, 12), top, 0.02, 1.13, o, g));
    mesh(cyl(0.055, 0.06, 0.08, 16), M.skin, 0, 1.52, 0, g);
    mesh(new THREE.SphereGeometry(0.115, 28, 20), M.skin, 0, 1.66, 0, g);
    mesh(new THREE.SphereGeometry(0.128, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.paint, 0, 1.7, 0, g);
    mesh(cyl(0.16, 0.16, 0.012, 28), M.paint, 0.03, 1.7, 0, g);
    return g;
  }
  const worker1 = person(8.8, -3.6, -Math.PI / 2, true);
  const worker2 = person(12.9, -1.75, -Math.PI / 2, true);
  const personRing = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.74, 64), ringMat.clone()); personRing.rotation.x = -Math.PI / 2; personRing.position.set(14.9, 0.01, 1.55); scene.add(personRing);

  // ---------- energy cabinet and AI hub ----------
  const cabinet = new THREE.Group(); cabinet.position.set(11.4, 0, -3.1); scene.add(cabinet);
  mesh(rbox(1.2, 2.0, 0.5, 0.04), M.paint, 0, 1.0, 0, cabinet);
  mesh(rbox(0.02, 1.8, 0.02, 0.005), M.graphite, 0, 1.0, 0.255, cabinet);
  const meterScreen = mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ color: 0x3D6BFF }), 0.3, 1.5, 0.26, cabinet); meterScreen.castShadow = false;
  const hub = new THREE.Group(); hub.position.set(13.6, 0, -3.4); scene.add(hub);
  mesh(rbox(0.7, 1.7, 0.8, 0.05), M.graphite, 0, 0.85, 0, hub);
  for (let i = 0; i < 6; i++) mesh(rbox(0.6, 0.02, 0.02, 0.005), M.blueGlow, 0, 0.35 + i * 0.22, 0.41, hub);


  // ---------- workstation with camera and guidance screen ----------
  const WS = V(8.8, 0, -2.9);
  const ws = new THREE.Group(); ws.position.copy(WS); scene.add(ws);
  mesh(rbox(1.9, 0.06, 0.85, 0.02), M.paint, 0, 0.92, 0, ws);
  [[-0.85, -0.36], [0.85, -0.36], [-0.85, 0.36], [0.85, 0.36]].forEach(c => mesh(rbox(0.06, 0.9, 0.06, 0.01), M.steel, c[0], 0.45, c[1], ws));
  mesh(rbox(1.8, 0.04, 0.7, 0.01), M.steel, 0, 0.3, 0, ws);
  [-0.6, -0.2, 0.2, 0.6].forEach((x, i) => mesh(rbox(0.3, 0.16, 0.24, 0.03), i % 2 ? M.blue : M.tote, x, 1.03, -0.26, ws));
  const wsItem = new THREE.Group(); wsItem.position.set(0, 0.95, 0.12); ws.add(wsItem);
  mesh(bottleGeo, M.bottle, 0, 0, 0, wsItem); const wsCap = mesh(capGeo, M.cap, 0, 0.375, 0, wsItem);
  mesh(rbox(0.06, 1.5, 0.06, 0.01), M.paint, 0.95, 1.6, -0.4, ws);
  mesh(rbox(1.0, 0.06, 0.06, 0.01), M.paint, 0.48, 2.33, -0.4, ws);
  mesh(rbox(0.06, 0.06, 0.45, 0.01), M.paint, 0.0, 2.33, -0.2, ws);
  mesh(rbox(0.22, 0.16, 0.2, 0.03), M.graphite, 0, 2.22, 0.02, ws);
  mesh(cyl(0.05, 0.06, 0.05, 24), M.glass, 0, 2.12, 0.02, ws);
  const wsBeam = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 4, 1, true).rotateY(Math.PI / 4), beamMat.clone()); wsBeam.position.set(0, 1.53, 0.02); ws.add(wsBeam);
  // guidance screen
  const scr = document.createElement('canvas'); scr.width = 640; scr.height = 400;
  const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 4;
  mesh(rbox(0.04, 0.9, 0.04, 0.01), M.graphite, -1.05, 1.35, 0.25, ws);
  const mon = new THREE.Group(); mon.position.set(-1.05, 1.62, 0.3); mon.rotation.y = 0.35; ws.add(mon);
  mesh(rbox(0.66, 0.44, 0.04, 0.02), M.graphite, 0, 0, 0, mon);
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.375), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false })); monScreen.position.z = 0.021; mon.add(monScreen);
  const STEPS = ['Pick parts', 'Fit the cap', 'Check the seal', 'Place in tray'];
  let lastStep = -2;
  function drawScreen(cur) {
    if (cur === lastStep) return; lastStep = cur;
    const c = scr.getContext('2d');
    c.fillStyle = '#0B1230'; c.fillRect(0, 0, 640, 400);
    c.fillStyle = '#8FA6FF'; c.font = '600 26px Inter, system-ui, sans-serif'; c.fillText('STATION 2  ·  GUIDANCE', 36, 56);
    STEPS.forEach((t, i) => {
      const y = 112 + i * 66, done = i < cur, now = i === cur;
      c.fillStyle = now ? '#2350F5' : 'rgba(255,255,255,0.06)'; roundRect(c, 28, y - 38, 584, 54, 12); c.fill();
      c.fillStyle = done ? '#5BD69A' : now ? '#FFFFFF' : 'rgba(255,255,255,0.45)';
      c.beginPath(); c.arc(62, y - 11, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = now ? '#2350F5' : '#0B1230'; c.font = '700 16px Inter, system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(done ? '✓' : String(i + 1), 62, y - 5); c.textAlign = 'left';
      c.fillStyle = done ? 'rgba(255,255,255,0.6)' : '#FFFFFF'; c.font = (now ? '600 ' : '500 ') + '28px Inter, system-ui, sans-serif';
      c.fillText(t, 92, y - 1);
    });
    scrTex.needsUpdate = true;
  }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  drawScreen(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const k = lastStep; lastStep = -2; drawScreen(k); });

  // ---------- motor with a wear sensor on the packer ----------
  const MOTOR = V(13.85, 0, 0.98);
  const motor = new THREE.Group(); motor.position.copy(MOTOR); scene.add(motor);
  mesh(rbox(0.7, 0.32, 0.4, 0.03), M.darkSteel, 0, 0.16, 0, motor);
  const mBody = mesh(cyl(0.2, 0.2, 0.52, 40), M.graphite, -0.05, 0.53, 0, motor); mBody.rotation.z = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const f = mesh(cyl(0.215, 0.215, 0.015, 40), M.darkSteel, -0.25 + i * 0.08, 0.53, 0, motor); f.rotation.z = Math.PI / 2; }
  const shaft = mesh(cyl(0.04, 0.04, 0.2, 16), M.steel, 0.3, 0.53, 0, motor); shaft.rotation.z = Math.PI / 2;
  mesh(rbox(0.22, 0.3, 0.3, 0.03), M.paint, 0.48, 0.53, 0, motor);
  const sensorMat = new THREE.MeshStandardMaterial({ color: 0x2350F5, emissive: 0x3D6BFF, emissiveIntensity: 1.4 });
  const sensor = mesh(cyl(0.06, 0.06, 0.05, 24), sensorMat, -0.05, 0.76, 0, motor);
  const waveMat = new THREE.MeshBasicMaterial({ color: 0x4D73FF, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const waves = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.225, 64), waveMat.clone()); r.rotation.x = -Math.PI / 2; r.position.set(MOTOR.x - 0.05, 0.8, MOTOR.z); scene.add(r); return r; });

  // ---------- pump with a pressure gauge ----------
  const GAUGE = V(12.6, 0, 1.15);
  const pump = new THREE.Group(); pump.position.copy(GAUGE); scene.add(pump);
  mesh(rbox(0.66, 0.1, 0.44, 0.03), M.darkSteel, 0, 0.05, 0, pump);
  const pBody = mesh(cyl(0.15, 0.15, 0.4, 32), M.blue, -0.1, 0.3, 0, pump); pBody.rotation.z = Math.PI / 2;
  const volute = mesh(cyl(0.21, 0.21, 0.16, 36), M.blue, 0.2, 0.32, 0, pump); volute.rotation.z = Math.PI / 2;
  mesh(cyl(0.05, 0.05, 0.98, 20), M.steel, 0.2, 0.92, 0, pump);
  [0.6, 1.2].forEach(y => mesh(cyl(0.075, 0.075, 0.04, 20), M.steel, 0.2, y, 0, pump));
  const dial = document.createElement('canvas'); dial.width = dial.height = 256;
  (() => {
    const g = dial.getContext('2d');
    g.fillStyle = '#F7F8FB'; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
    const band = (a0, a1, col) => { g.strokeStyle = col; g.lineWidth = 18; g.beginPath(); g.arc(128, 128, 94, a0, a1); g.stroke(); };
    band(0.75 * Math.PI, 1.8 * Math.PI, '#5BD69A'); band(1.8 * Math.PI, 2.05 * Math.PI, '#F2A43A'); band(2.05 * Math.PI, 2.25 * Math.PI, '#E2553A');
    g.strokeStyle = '#1E2230'; g.lineWidth = 5;
    for (let i = 0; i <= 10; i++) { const a = 0.75 * Math.PI + i * 0.15 * Math.PI; g.beginPath(); g.moveTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.lineTo(128 + Math.cos(a) * 122, 128 + Math.sin(a) * 122); g.stroke(); }
  })();
  const dialTex = new THREE.CanvasTexture(dial); dialTex.colorSpace = THREE.SRGBColorSpace;
  const gaugeG = new THREE.Group(); gaugeG.position.set(0.2, 1.5, 0.02); pump.add(gaugeG);
  const gCase = mesh(cyl(0.15, 0.15, 0.07, 40), M.steel, 0, 0, 0, gaugeG); gCase.rotation.x = Math.PI / 2;
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.128, 48), new THREE.MeshBasicMaterial({ map: dialTex, toneMapped: false })); dialFace.position.z = 0.037; gaugeG.add(dialFace);
  const gaugeNeedle = new THREE.Group(); gaugeNeedle.position.z = 0.042; gaugeG.add(gaugeNeedle);
  mesh(new THREE.BoxGeometry(0.012, 0.1, 0.004), M.capBad, 0, 0.045, 0, gaugeNeedle).castShadow = false;
  mesh(cyl(0.014, 0.014, 0.01, 16), M.graphite, 0, 0, 0.003, gaugeNeedle).rotation.x = Math.PI / 2;
  const GAUGE_W = V(GAUGE.x + 0.2, 1.5, GAUGE.z + 0.04);

  // ---------- patrol robot dog that reads gauges ----------
  const DOG0 = V(9.6, 0, 2.3), DOG_STOP = GAUGE.x + 0.2;
  const dog = new THREE.Group(); dog.position.copy(DOG0); scene.add(dog);
  const dogBody = new THREE.Group(); dogBody.position.y = 0.54; dog.add(dogBody);
  mesh(rbox(0.74, 0.2, 0.3, 0.07), M.paint, 0, 0, 0, dogBody);
  mesh(rbox(0.58, 0.07, 0.31, 0.02), M.graphite, -0.02, -0.07, 0, dogBody);
  mesh(rbox(0.5, 0.02, 0.12, 0.01), M.blueGlow, -0.04, 0.1, 0, dogBody);
  const dogHead = new THREE.Group(); dogHead.position.set(0.41, 0, 0); dogBody.add(dogHead);
  mesh(rbox(0.14, 0.14, 0.24, 0.05), M.graphite, 0, 0, 0, dogHead);
  [0.055, -0.055].forEach(z => { mesh(cyl(0.032, 0.032, 0.02, 20), M.glass, 0.072, 0.01, z, dogHead).rotation.z = Math.PI / 2; });
  mesh(rbox(0.02, 0.03, 0.16, 0.01), M.blueGlow, 0.071, -0.045, 0, dogHead);
  const dogLegs = [];
  [[0.27, 0.175], [-0.27, -0.175], [0.27, -0.175], [-0.27, 0.175]].forEach((c, i) => {
    const hip = new THREE.Group(); hip.position.set(c[0], -0.07, c[1]); dogBody.add(hip);
    mesh(cyl(0.055, 0.055, 0.07, 20), M.graphite, 0, 0, 0, hip).rotation.x = Math.PI / 2;
    mesh(rbox(0.075, 0.25, 0.065, 0.03), M.paint, 0, -0.12, 0, hip);
    const knee = new THREE.Group(); knee.position.y = -0.24; hip.add(knee);
    mesh(cyl(0.038, 0.038, 0.07, 16), M.graphite, 0, 0, 0, knee).rotation.x = Math.PI / 2;
    mesh(rbox(0.045, 0.24, 0.045, 0.02), M.graphite, 0, -0.12, 0, knee);
    mesh(new THREE.SphereGeometry(0.036, 14, 10), M.rubber, 0, -0.24, 0, knee);
    dogLegs.push({ hip, knee, ph: i < 2 ? 0 : Math.PI });
  });
  const dogBeamMat = beamMat.clone(); dogBeamMat.opacity = 0;
  const dogBeam = new THREE.Mesh(new THREE.ConeGeometry(0.15, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, -0.5, 0).rotateX(-Math.PI / 2), dogBeamMat);
  dogBeam.visible = false; scene.add(dogBeam);

  // ---------- live energy bars ----------
  const barSpots = [V(GANTRY_X, 2.4, 0), V(WS.x, 2.5, WS.z), V(14.6, 2.25, 0), V(11.4, 2.1, -3.1), V(RB.x + 0.9, 0.05, RB.z - 1.0)];
  const bars = barSpots.map((b, i) => {
    const g = new THREE.Group(); g.position.copy(b); scene.add(g);
    const mat = new THREE.MeshBasicMaterial({ color: 0x4D73FF, transparent: true, opacity: 0.85, depthWrite: false });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 28).translate(0, 0.5, 0), mat); g.add(col);
    const base = new THREE.Mesh(new THREE.RingGeometry(0.21, 0.25, 40), new THREE.MeshBasicMaterial({ color: 0x4D73FF, transparent: true, opacity: 0.9, side: THREE.DoubleSide })); base.rotation.x = -Math.PI / 2; g.add(base);
    g.visible = false; return { g, col, mat };
  });

  // ---------- safety: CCTV, forklift and a person walking ----------
  const CCTV = V(11.6, 0, 1.45), CCTV_CAM = V(11.6, 3.3, 1.95), CCTV_AIM = V(14.6, 0, 3.9);
  const cctv = new THREE.Group(); cctv.position.copy(CCTV); scene.add(cctv);
  mesh(cyl(0.06, 0.08, 3.4, 16), M.paint, 0, 1.7, 0, cctv);
  mesh(rbox(0.06, 0.06, 0.55, 0.01), M.paint, 0, 3.35, 0.25, cctv);
  const camHead = new THREE.Group(); camHead.position.copy(CCTV_CAM); scene.add(camHead); camHead.lookAt(CCTV_AIM);
  mesh(rbox(0.16, 0.16, 0.38, 0.04), M.paint, 0, 0, 0, camHead);
  mesh(cyl(0.05, 0.05, 0.02, 20), M.glass, 0, 0, 0.2, camHead).rotation.x = Math.PI / 2;
  const beamLen = CCTV_CAM.distanceTo(CCTV_AIM);
  const cctvBeam = new THREE.Mesh(new THREE.ConeGeometry(1.5, beamLen, 4, 1, true).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).translate(0, 0, beamLen / 2), beamMat.clone());
  camHead.add(cctvBeam);
  const forklift = new THREE.Group(); scene.add(forklift);
  const FLOR = new THREE.MeshPhysicalMaterial({ color: 0xF0A23C, roughness: 0.4, clearcoat: 0.6 });
  mesh(rbox(1.3, 0.62, 1.0, 0.08), FLOR, 0, 0.52, 0, forklift);
  mesh(rbox(0.42, 0.85, 1.0, 0.08), M.graphite, -0.6, 0.62, 0, forklift);
  mesh(rbox(0.4, 0.42, 0.5, 0.06), M.graphite, -0.1, 1.04, 0, forklift);
  [[-0.5, 0.42], [-0.5, -0.42], [0.42, 0.42], [0.42, -0.42]].forEach(c => mesh(rbox(0.05, 1.3, 0.05, 0.01), M.graphite, c[0], 1.48, c[1], forklift));
  mesh(rbox(1.05, 0.05, 0.95, 0.02), M.graphite, -0.04, 2.14, 0, forklift);
  [-0.3, 0.3].forEach(z => mesh(rbox(0.08, 2.2, 0.08, 0.01), M.darkSteel, 0.75, 1.1, z, forklift));
  mesh(rbox(0.06, 0.55, 0.8, 0.01), M.darkSteel, 0.82, 0.45, 0, forklift);
  [-0.24, 0.24].forEach(z => mesh(rbox(1.0, 0.05, 0.12, 0.01), M.darkSteel, 1.35, 0.12, z, forklift));
  [[-0.45, 0.52], [-0.45, -0.52], [0.45, 0.52], [0.45, -0.52]].forEach(c => mesh(cyl(0.24, 0.24, 0.2, 28), M.rubber, c[0], 0.24, c[1], forklift).rotation.x = Math.PI / 2);
  const flLight = mesh(cyl(0.05, 0.05, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0x2350F5, emissive: 0x3D6BFF, emissiveIntensity: 2 }), -0.4, 2.2, 0, forklift);
  const flLoad = new THREE.Group(); flLoad.position.set(1.35, 0.15, 0); forklift.add(flLoad);
  for (let i = -1; i <= 1; i++) mesh(rbox(1.0, 0.1, 0.12, 0.005), M.pallet, 0, 0.05, i * 0.38, flLoad);
  [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].forEach(c => mesh(cartonGeo, M.carton, c[0], 0.1 + CH / 2, c[1], flLoad));
  const zoneMat = new THREE.MeshBasicMaterial({ color: 0x4D73FF, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const zone = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.82, 96), zoneMat); zone.rotation.x = -Math.PI / 2; zone.position.y = 0.012; forklift.add(zone);
  const zoneFill = new THREE.Mesh(new THREE.CircleGeometry(1.75, 96), new THREE.MeshBasicMaterial({ color: 0xE2553A, transparent: true, opacity: 0, depthWrite: false })); zoneFill.rotation.x = -Math.PI / 2; zoneFill.position.y = 0.01; forklift.add(zoneFill);
  // the zone stretches ahead of the forklift, in the direction it drives
  zone.scale.set(1.5, 1, 1); zone.position.x = 1.0; zoneFill.scale.set(1.5, 1, 1); zoneFill.position.x = 1.0;
  const beaconHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xFF4A2A, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  beaconHalo.position.set(-0.4, 2.24, 0); beaconHalo.scale.setScalar(0.9); forklift.add(beaconHalo);
  // the driver, who gets the alert and stops
  const driver = new THREE.Group(); driver.position.set(-0.12, 0, 0); forklift.add(driver);
  mesh(rbox(0.3, 0.44, 0.4, 0.1), M.hivis, 0, 1.42, 0, driver);
  mesh(new THREE.SphereGeometry(0.11, 24, 18), M.skin, 0.02, 1.77, 0, driver);
  mesh(new THREE.SphereGeometry(0.122, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.paint, 0.02, 1.8, 0, driver);
  mesh(cyl(0.15, 0.15, 0.012, 24), M.paint, 0.05, 1.8, 0, driver);
  [-0.17, 0.17].forEach(z => { mesh(new THREE.CapsuleGeometry(0.05, 0.3, 6, 12), M.hivis, 0.17, 1.44, z, driver).rotation.z = -1.15; });
  mesh(rbox(0.22, 0.36, 0.5, 0.04), M.graphite, 0.42, 1.0, 0, driver);
  mesh(new THREE.TorusGeometry(0.13, 0.018, 10, 28), M.graphite, 0.36, 1.34, 0, driver).rotation.y = Math.PI / 2;
  const worker3 = person(14.9, 6.2, Math.PI / 2, true);

  // ---------- safety: a blocked exit and smoke, both seen by a CCTV camera ----------
  const EXIT = V(20.3, 0, 4.9), DXL = -0.55, SWX = 0.8;
  const exitG = new THREE.Group(); exitG.position.copy(EXIT); exitG.rotation.y = -0.5; scene.add(exitG);
  const exitInner = new THREE.Group(); exitG.add(exitInner);
  mesh(rbox(3.0, 2.7, 0.14, 0.03), M.white, 0, 1.35, 0, exitInner);
  mesh(rbox(3.02, 0.12, 0.16, 0.02), M.graphite, 0, 0.06, 0, exitInner);
  mesh(rbox(1.1, 2.22, 0.06, 0.02), M.graphite, DXL, 1.11, 0.08, exitInner);
  const doorMat = new THREE.MeshPhysicalMaterial({ color: 0xDDE3EE, roughness: 0.4, clearcoat: 0.5 });
  mesh(rbox(0.96, 2.1, 0.05, 0.02), doorMat, DXL, 1.07, 0.11, exitInner);
  mesh(rbox(0.72, 0.05, 0.06, 0.02), M.steel, DXL, 1.0, 0.16, exitInner);
  const signCan = document.createElement('canvas'); signCan.width = 256; signCan.height = 112;
  (() => {
    const g = signCan.getContext('2d');
    g.fillStyle = '#0B8A4C'; g.fillRect(0, 0, 256, 112);
    g.strokeStyle = '#FFFFFF'; g.fillStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 6; g.strokeRect(152, 18, 62, 78);
    g.lineWidth = 10;
    g.beginPath(); g.arc(96, 26, 11, 0, Math.PI * 2); g.fill();
    [[[88, 42], [76, 68]], [[88, 45], [106, 54], [122, 46]], [[86, 47], [68, 52], [56, 66]], [[76, 68], [94, 80], [92, 98]], [[76, 68], [62, 84], [42, 86]]].forEach(l => {
      g.beginPath(); g.moveTo(l[0][0], l[0][1]); l.slice(1).forEach(q => g.lineTo(q[0], q[1])); g.stroke();
    });
  })();
  const signTex = new THREE.CanvasTexture(signCan); signTex.colorSpace = THREE.SRGBColorSpace;
  mesh(rbox(0.62, 0.29, 0.06, 0.02), M.graphite, DXL, 2.44, 0.1, exitInner);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.254), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false })); sign.position.set(DXL, 2.44, 0.132); exitInner.add(sign);
  // a pallet of cartons left in front of the door
  const block = new THREE.Group(); block.position.set(DXL, 0, 0.72); exitInner.add(block);
  for (let i = -1; i <= 1; i++) mesh(rbox(1.0, 0.1, 0.12, 0.005), M.pallet, 0, 0.05, i * 0.33, block);
  mesh(rbox(1.0, 0.025, 0.8, 0.005), M.pallet, 0, 0.112, 0, block);
  for (let k = 0; k < 8; k++) mesh(cartonGeo, M.carton, (k % 2 ? 0.21 : -0.21), 0.125 + CH / 2 + Math.floor(k / 4) * CH, (Math.floor(k / 2) % 2 ? 0.2 : -0.2), block);
  // switchboard with smoke coming out of it
  mesh(rbox(0.64, 0.86, 0.2, 0.03), M.tote, SWX, 1.3, 0.16, exitInner);
  for (let i = 0; i < 4; i++) mesh(rbox(0.44, 0.02, 0.02, 0.005), M.graphite, SWX, 1.42 - i * 0.07, 0.27, exitInner);
  const ventMat = new THREE.MeshStandardMaterial({ color: 0x3A1E10, emissive: 0xFF6A2A, emissiveIntensity: 0 });
  mesh(rbox(0.44, 0.09, 0.02, 0.01), ventMat, SWX, 1.6, 0.27, exitInner);
  // CCTV on the wall
  mesh(rbox(0.08, 0.08, 0.22, 0.02), M.paint, 1.3, 2.52, 0.16, exitInner);
  const wallCam = new THREE.Group(); wallCam.position.set(1.3, 2.46, 0.3); exitInner.add(wallCam);
  exitG.updateMatrixWorld(true);
  wallCam.lookAt(exitInner.localToWorld(V(0.1, 0.9, 0.9)));
  mesh(rbox(0.14, 0.14, 0.32, 0.04), M.paint, 0, 0, 0, wallCam);
  mesh(cyl(0.045, 0.045, 0.02, 20), M.glass, 0, 0, 0.165, wallCam).rotation.x = Math.PI / 2;
  const wallBeamMat = beamMat.clone(); wallBeamMat.opacity = 0; wallBeamMat.blending = THREE.NormalBlending;
  const wallBeam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, -0.5, 0).rotateX(-Math.PI / 2), wallBeamMat);
  wallBeam.position.z = 0.17; wallBeam.scale.z = 2.3; wallCam.add(wallBeam);
  const smoke = [];
  for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0x5C6374, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); smoke.push(s); }
  const SMOKE0 = exitInner.localToWorld(V(SWX, 1.66, 0.3));
  const BLOCK_W = exitInner.localToWorld(V(DXL, 0.45, 0.72));

  // ---------- drone ----------
  const drone = new THREE.Group(); scene.add(drone);
  mesh(rbox(0.42, 0.12, 0.3, 0.05), M.paint, 0, 0, 0, drone);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(c => {
    const arm = mesh(rbox(0.36, 0.03, 0.04, 0.01), M.graphite, c[0] * 0.2, 0.02, c[1] * 0.16, drone); arm.rotation.y = Math.atan2(c[1], c[0]) * -1;
    mesh(cyl(0.035, 0.035, 0.06, 16), M.graphite, c[0] * 0.33, 0.05, c[1] * 0.27, drone);
  });
  const rotorMat = new THREE.MeshBasicMaterial({ color: 0x9AA6C2, transparent: true, opacity: 0.35, depthWrite: false });
  const rotors = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(c => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.005, 32), rotorMat); r.position.set(c[0] * 0.33, 0.09, c[1] * 0.27); drone.add(r); return r; });
  mesh(new THREE.SphereGeometry(0.06, 20, 14), M.glass, 0.1, -0.1, 0, drone);
  mesh(rbox(0.08, 0.02, 0.06, 0.005), M.blueGlow, -0.2, 0.04, 0, drone);
  drone.scale.setScalar(1.6);

  // ---------- 3D building model outline for the finale ----------
  const bldMat = new THREE.LineBasicMaterial({ color: 0x6F8CFF, transparent: true, opacity: 0 });
  const bld = new THREE.Group(); scene.add(bld);
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(34, 7, 13)), bldMat); shell.position.set(7.5, 3.5, 0.6); bld.add(shell);
  const roofPts = [];
  for (let x = -9.5; x <= 24.5; x += 3.4) { roofPts.push(x, 7, -5.9, x, 7, 7.1); roofPts.push(x, 0, -5.9, x, 7, -5.9); }
  const roofGeo = new THREE.BufferGeometry(); roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(roofPts, 3));
  bld.add(new THREE.LineSegments(roofGeo, bldMat));

  // network lines for the finale
  const netMat = new THREE.MeshBasicMaterial({ color: 0x5B7FFF, transparent: true, opacity: 0.95 });
  const netEnds = [V(GANTRY_X, 2.3, 0), V(WS.x, 2.3, WS.z), V(MOTOR.x, 0.8, MOTOR.z), V(11.4, 2.05, -3.1), V(RB.x, 2.1, RB.z), V(11.6, 3.4, 1.95)];
  const hubTop = V(13.6, 1.75, -3.4);
  const nets = netEnds.map(e => {
    const mid = hubTop.clone().add(e).multiplyScalar(0.5); mid.y = Math.max(hubTop.y, e.y) + 1.6;
    const curve = new THREE.QuadraticBezierCurve3(hubTop, mid, e);
    const geo = new THREE.TubeGeometry(curve, 64, 0.025, 8, false);
    const m = new THREE.Mesh(geo, netMat); m.visible = false; scene.add(m);
    return { m, count: geo.index.count, curve };
  });
  const pulseGeo = new THREE.SphereGeometry(0.07, 16, 12);
  const pulses = nets.map(n => { const s = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0xBFD0FF })); s.visible = false; scene.add(s); return s; });

  // floor grid for the finale
  const grid = new THREE.GridHelper(80, 80, 0x2C46B8, 0x22325F);
  grid.position.set(14, 0.003, 0); grid.material.transparent = true; grid.material.opacity = 0; scene.add(grid);

  // ---------- camera path ----------
  // [progress, camera position, look target]
  const KEYS = [
    [0.00, V(-1.2, 1.5, 6.2), V(2.4, 1.0, 0)],
    [0.05, V(2.4, 2.4, 5.6), V(4.8, 0.95, -0.6)],
    [0.11, V(4.4, 3.45, 5.2), V(6.8, 0.9, -0.75)],
    [0.15, V(4.7, 3.55, 5.4), V(7.0, 0.9, -0.75)],
    [0.21, V(10.4, 3.3, 1.2), V(8.7, 1.35, -2.9)],
    [0.25, V(10.6, 3.4, 1.4), V(8.7, 1.35, -2.9)],
    [0.30, V(10.5, 2.95, 7.3), V(13.1, 0.95, 1.2)],
    [0.33, V(10.7, 3.05, 7.5), V(13.2, 0.95, 1.2)],
    [0.38, V(6.5, 7.8, 13.5), V(11.6, 1.2, -1.0)],
    [0.41, V(7.0, 8.1, 13.9), V(11.9, 1.2, -1.0)],
    [0.45, V(8.4, 4.2, 12.4), V(13.5, 0.9, 3.2)],
    [0.48, V(8.7, 4.3, 12.7), V(13.7, 0.9, 3.2)],
    [0.505, V(14.9, 3.9, 14.4), V(20.4, 1.75, 4.9)],
    [0.53, V(15.2, 4.0, 14.7), V(20.6, 1.75, 4.9)],
    [0.565, V(16.0, 2.9, 5.6), V(19.2, 1.1, 0.0)],
    [0.60, V(17.2, 2.2, 6.2), V(19.8, 0.95, 0.5)],
    [0.64, V(17.4, 2.5, 9.2), V(21.6, 1.0, 0.9)],
    [0.67, V(19.8, 2.6, 10.5), V(24.6, 1.2, 0.8)],
    [0.72, V(25.5, 3.0, 17.5), V(30.8, 1.7, 0.8)],
    [0.78, V(37.0, 3.0, 19.0), V(45.0, 1.8, 0.8)],
    [0.85, V(12.0, 18.0, 18.0), V(12.0, 0.0, -0.6)],
    [0.90, V(12.3, 20.0, 18.5), V(12.3, 0.0, -0.6)],
    [1.00, V(8.5, 26.0, 30.0), V(9.5, 1.0, 0.2)],
  ];
  const camPos = V(0, 0, 0), camTgt = V(0, 0, 0);
  function cameraAt(p) {
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const t = ease(clamp((p - a[0]) / (b[0] - a[0]), 0, 1));
    camPos.lerpVectors(a[1], b[1], t); camTgt.lerpVectors(a[2], b[2], t);
    // narrow screens: pull back so the subject fits
    const aspect = camera.aspect;
    if (aspect < 1.2) {
      const f = seg(p, 0.8, 1), k = 1 + (1.2 - aspect) * (1.1 + f * 0.35);
      camPos.x += f * 1.6; camTgt.x += f * 1.6;
      camPos.sub(camTgt).multiplyScalar(k).add(camTgt);
    }
    camera.position.copy(camPos); camera.lookAt(camTgt);
    sun.position.copy(camTgt).add(V(6, 14, 8)); sun.target.position.copy(camTgt);
  }

  // ---------- scene state for a given progress ----------
  const tmp = V(0, 0, 0);
  const bgLight = new THREE.Color(0xEEF0F4), bgDark = new THREE.Color(0x060B1C), bgNow = new THREE.Color();
  let faultOn = false, defectOn = false, dangerOn = false;
  const boxes = {};
  const box = (c, hx, hy, hz, bad) => ({ c, h: V(hx, hy, hz), bad });
  function update(p, time) {
    // bottles
    const run = p * 46;
    faultOn = false; let scanning = false, bottleUnder = -1;
    bottles.forEach((b, i) => {
      const u = i * GAP + run;
      let x = CX0 + (u % SPAN), y = BELT_Y, z = 0, rx = 0, rz = 0, show = true;
      if (i === FAULT) {
        const ux = CX0 + u; // first pass only
        if (ux < CX1) { x = ux; }
        if (ux > GANTRY_X - 0.4 && ux < GANTRY_X + 1.6) faultOn = true;
        if (ux >= GANTRY_X + 1.0) {
          const t = clamp((ux - (GANTRY_X + 1.0)) / 0.9, 0, 1);
          x = GANTRY_X + 1.0; z = lerp(0, 0.95, ease(t)); y = t < 0.5 ? BELT_Y : lerp(BELT_Y, 0.05, ease((t - 0.5) * 2));
          rx = t * 1.4; rz = t * 0.5;
        }
      } else if (x > CX1 - 0.2) show = false;
      if (Math.abs(x - GANTRY_X) < 0.35 && z === 0) { scanning = true; if (show) bottleUnder = i; }
      b.visible = show; b.position.set(x, y, z); b.rotation.set(rx, 0, rz);
    });
    const early = p < 0.17;
    boxes.bottle = early && bottleUnder >= 0 && bottleUnder !== FAULT ? box(bottles[bottleUnder].position.clone().add(V(0, 0.2, 0)), 0.12, 0.21, 0.12, false) : null;
    boxes.fault = early && faultOn ? box(bottles[FAULT].position.clone().add(V(0, 0.2, 0)), 0.14, 0.22, 0.14, true) : null;

    // parts line: a part with a surface defect is flagged and moved to the hold tote
    defectOn = false; let partUnder = -1;
    parts.forEach((g, i) => {
      const u = i * PGAP + run;
      let x = PX0 + (u % PSPAN), y = BELT_Y, z = PZ, show = true;
      if (i === PF) {
        x = PX0 + u;
        if (x > GANTRY_X - 0.3) defectOn = true;
        if (x >= PX1 - 0.05) {
          const t = ease(clamp((x - (PX1 - 0.05)) / 0.6, 0, 1));
          x = lerp(PX1 - 0.05, HOLD.x, t); z = lerp(PZ, HOLD.z, t); y = t < 0.4 ? BELT_Y : lerp(BELT_Y, 0.06, (t - 0.4) / 0.6);
        }
      } else if (x > PX1 - 0.12) show = false;
      if (show && z === PZ && Math.abs(x - GANTRY_X) < 0.3) partUnder = i;
      g.visible = show; g.position.set(x, y, z);
    });
    const defUnder = partUnder === PF;
    beamMat2.color.setHex(defUnder ? 0xE2553A : 0x4D73FF); scanLineMat2.color.setHex(defUnder ? 0xFF7A5E : 0x6F8CFF);
    beamMat2.opacity = defUnder ? 0.32 : partUnder >= 0 ? 0.26 : 0.12;
    scanLine2.position.x = Math.sin(time * 4 + 1.3) * 0.18;
    boxes.part = early && partUnder >= 0 && !defUnder ? box(parts[partUnder].position.clone().add(V(0, 0.1, 0)), 0.2, 0.12, 0.15, false) : null;
    boxes.defect = defectOn && p < 0.122 ? box(parts[PF].position.clone().add(V(0, 0.1, 0)), 0.21, 0.13, 0.16, true) : null;
    // pusher
    const fu = CX0 + FAULT * GAP + run;
    const push = clamp((fu - (GANTRY_X + 0.9)) / 0.35, 0, 1) * (1 - clamp((fu - (GANTRY_X + 1.5)) / 0.4, 0, 1));
    paddle.position.z = 0.3 + push * 0.5; rod.position.z = 0.1 + push * 0.25; rod.scale.y = 1 + push * 1.2;
    // scanner
    const col = faultOn ? 0xE2553A : 0x4D73FF;
    beamMat.color.setHex(col); scanLineMat.color.setHex(faultOn ? 0xFF7A5E : 0x6F8CFF);
    beamMat.opacity = faultOn ? 0.32 : scanning ? 0.26 : 0.12;
    scanLine.position.x = Math.sin(time * 4) * 0.18;
    camLed.material = faultOn ? M.capBad : M.blueGlow;

    // workstation: steps checked in order, guidance on screen
    const wsT = seg(p, 0.165, 0.255);
    drawScreen(wsT >= 1 ? 4 : Math.floor(wsT * 4));
    wsCap.visible = wsT > 0.25;
    wsBeam.material.opacity = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(time * 3));
    worker1.rotation.z = Math.sin(time * 1.3) * 0.015;

    // machine health: wear warning on the motor
    const mh = seg(p, 0.265, 0.29) * (1 - seg(p, 0.345, 0.36));
    const warn = p > 0.3 && p < 0.36;
    sensorMat.color.setHex(warn ? 0xE8803A : 0x2350F5); sensorMat.emissive.setHex(warn ? 0xFF8A3D : 0x3D6BFF);
    waves.forEach((w, i) => {
      const t = ((time * 0.7 + i / 3) % 1);
      w.scale.setScalar(1 + t * 4); w.material.opacity = mh * (1 - t) * 0.8;
      w.material.color.setHex(warn ? 0xFF8A3D : 0x4D73FF);
    });
    mBody.rotation.x = time * (warn ? 6 : 10);
    // patrol robot walks to the pump, turns and reads the gauge
    const dWalk = seg(p, 0.266, 0.298), dTurn = seg(p, 0.298, 0.307);
    const dX = lerp(DOG0.x, DOG_STOP, dWalk * dWalk * (3 - 2 * dWalk));
    dog.position.set(dX, 0, DOG0.z);
    dog.rotation.y = ease(dTurn) * Math.PI / 2;
    const gait = (dX - DOG0.x) * 15 + dTurn * 9;
    const wAmt = clamp(Math.min((p - 0.266) / 0.003, (0.307 - p) / 0.003), 0, 1);
    dogLegs.forEach(L => {
      const s = Math.sin(gait + L.ph), c = Math.cos(gait + L.ph);
      L.hip.rotation.z = -0.42 + 0.3 * s * wAmt;
      L.knee.rotation.z = 0.84 + 0.35 * Math.max(0, c) * wAmt;
    });
    dogBody.position.y = 0.54 + 0.012 * Math.abs(Math.sin(gait)) * wAmt;
    dogHead.rotation.z = 0.34 * ease(seg(p, 0.305, 0.313));
    const reading = p > 0.31 && p < 0.338;
    dogBeam.visible = reading;
    if (reading) {
      dog.updateMatrixWorld(true);
      dogBeam.position.copy(dogHead.localToWorld(V(0.085, 0.01, 0)));
      dogBeam.lookAt(GAUGE_W); dogBeam.scale.set(1, 1, dogBeam.position.distanceTo(GAUGE_W));
      dogBeamMat.opacity = 0.16 + 0.1 * (0.5 + 0.5 * Math.sin(time * 6));
    }
    gaugeNeedle.rotation.z = 0.55 + Math.sin(time * 2.3) * 0.035;
    boxes.gauge = reading ? box(GAUGE_W, 0.17, 0.17, 0.06, false) : null;

    // energy: live use by machine
    const en = seg(p, 0.345, 0.37) * (1 - seg(p, 0.425, 0.44));
    const jump = seg(p, 0.385, 0.395);
    bars.forEach((b, i) => {
      b.g.visible = en > 0;
      const base = [0.7, 0.45, 0.9, 1.2, 1.0][i];
      let hgt = base * (0.8 + 0.2 * Math.sin(time * 1.7 + i * 1.3));
      if (i === 2) hgt += jump * 1.1;
      b.col.scale.y = Math.max(0.001, hgt * en);
      b.mat.color.setHex(i === 2 && jump > 0.5 ? 0xFF8A3D : 0x4D73FF);
    });

    // safety: CCTV spots a person too close to a forklift. The AI alerts the driver and
    // supervisor, and the driver stops. The AI does not drive the forklift.
    const sf = p > 0.415 && p < 0.56;
    forklift.visible = sf; worker3.visible = p > 0.415 && p < 0.56; cctv.visible = true; camHead.visible = true;
    let fxp;
    if (p <= 0.42) fxp = 8.2;
    else if (p <= 0.452) fxp = 8.2 + (p - 0.42) * 130;
    else { const t = seg(p, 0.452, 0.462); fxp = 8.2 + 0.032 * 130 + 0.65 * (1 - (1 - t) * (1 - t)); }
    forklift.position.set(fxp, 0, 3.55);
    const walk = seg(p, 0.435, 0.49);
    worker3.position.set(14.9, walk > 0 && walk < 1 ? Math.abs(Math.sin(walk * 40)) * 0.03 : 0, lerp(6.2, 1.55, walk));
    const ezx = (worker3.position.x - (fxp + 1.0)) / 2.68, ezz = (worker3.position.z - 3.55) / 1.79;
    const danger = sf && p < 0.5 && ezx * ezx + ezz * ezz < 1;
    dangerOn = danger;
    zoneMat.opacity = sf ? 0.9 : 0; zoneMat.color.setHex(danger ? 0xE2553A : 0x4D73FF);
    zoneFill.material.opacity = danger ? 0.14 + 0.06 * Math.sin(time * 8) : 0;
    const flash = danger && Math.sin(time * 16) > 0;
    flLight.material.emissive.setHex(danger ? 0xFF4A2A : 0x3D6BFF);
    flLight.material.emissiveIntensity = danger ? (flash ? 5 : 0.6) : 2;
    beaconHalo.material.opacity = danger ? (flash ? 0.9 : 0.12) : 0;
    const cctvOn = seg(p, 0.42, 0.44) * (1 - seg(p, 0.49, 0.505));
    cctvBeam.material.opacity = cctvOn * (danger ? 0.2 : 0.1); cctvBeam.material.color.setHex(danger ? 0xE2553A : 0x4D73FF);
    cctvBeam.visible = cctvOn > 0;

    // safety, part two: a blocked exit and smoke at a switchboard
    const exUp = ease(seg(p, 0.482, 0.498)) * (1 - ease(seg(p, 0.545, 0.56)));
    exitG.visible = exUp > 0.002; exitInner.scale.y = Math.max(0.002, exUp);
    const exAlert = p > 0.5 && p < 0.537;
    wallBeamMat.opacity = exUp > 0.98 ? (exAlert ? 0.13 : 0.08) : 0; wallBeamMat.color.setHex(exAlert ? 0xE2553A : 0x4D73FF);
    const smokeAmt = seg(p, 0.5, 0.508) * (1 - seg(p, 0.537, 0.547));
    ventMat.emissiveIntensity = smokeAmt * (1.4 + Math.sin(time * 23) * 0.5 + Math.sin(time * 9) * 0.4);
    smoke.forEach((s, i) => {
      const t = (time * 0.32 + i / smoke.length) % 1;
      s.visible = smokeAmt > 0;
      if (!s.visible) return;
      s.position.set(SMOKE0.x + Math.sin(i * 1.7 + time * 0.7) * 0.12 * t + t * 0.25, SMOKE0.y + t * 1.9, SMOKE0.z + Math.cos(i * 2.3) * 0.08 * t);
      s.scale.setScalar(0.22 + t * 1.05);
      s.material.opacity = smokeAmt * 0.5 * (t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88);
    });
    boxes.exit = exAlert && exUp > 0.98 ? box(BLOCK_W, 0.62, 0.52, 0.62, true) : null;
    boxes.smoke = p > 0.505 && p < 0.537 ? box(SMOKE0.clone().add(V(0.1, 0.55, 0)), 0.45, 0.85, 0.3, true) : null;

    // workstation robot: picks each carton, checks it with its wrist camera, places it
    const stackT = seg(p, 0.528, 0.6);
    const flow = stackT * N_CART;
    const placed = Math.min(N_CART, Math.floor(flow + 1e-6));
    const phase = flow - Math.floor(flow);
    const pick = V(OX1 - 0.25, OUT_Y + CH / 2, 0);
    for (let k = 0; k < N_CART; k++) {
      const c = cartons[k];
      if (k < placed) { c.visible = true; c.position.copy(slot(k)).add(palletG.position); c.rotation.set(0, 0, 0); continue; }
      if (k === placed && placed < N_CART && stackT > 0) {
        const carrying = phase > 0.18 && phase < 0.82;
        if (phase <= 0.18) c.position.copy(pick);
        else if (carrying) { const g = gripPoint(phase, pick, slot(k).add(palletG.position)); c.position.set(g.x, g.y - CH / 2, g.z); }
        else c.position.copy(slot(k)).add(palletG.position);
        c.rotation.set(0, carrying ? yaw.rotation.y : 0, 0);
        c.visible = true; continue;
      }
      const q = k - placed - (stackT > 0 ? 1 : 0);
      const qx = pick.x - 0.45 * (q + 1) + (stackT > 0 ? phase * 0.45 : 0);
      c.visible = qx > OX0 + 0.1 && p < 0.62;
      c.position.set(qx, OUT_Y + CH / 2, 0); c.rotation.set(0, 0, 0);
    }
    cartons[N_CART].visible = false; cartons[N_CART + 1].visible = false;
    if (stackT > 0 && placed < N_CART) solveArm(gripPoint(phase, pick, slot(placed).add(palletG.position)));
    else solveArm(stackT >= 1 ? V(RB.x + 0.5, 1.9, RB.z + 0.6) : V(pick.x, pick.y + CH / 2 + 0.6, pick.z));
    wrapMat.opacity = seg(p, 0.598, 0.612) * 0.35;
    const checking = stackT > 0 && placed < N_CART && phase > 0.02 && phase < 0.3;
    armScanMat.opacity = checking && phase < 0.2 ? 0.22 + 0.1 * Math.sin(time * 10) : 0;
    boxes.carton = checking && p > 0.54 ? box(cartons[placed].position.clone(), 0.21, 0.17, 0.21, false) : null;

    // two-armed robot: one hand holds the part, the other drives screws (a steady loop)
    {
      const k = time * 0.42, n = Math.floor(k), c = k - n;
      const cur = n % 2 ? TW_B : TW_A, prev = n % 2 ? TW_A : TW_B, hv = 0.14;
      let pt;
      if (c < 0.2) pt = prev.clone().lerp(cur, ease(c / 0.2)).add(V(0, hv, 0));
      else if (c < 0.35) pt = cur.clone().add(V(0, hv * (1 - ease((c - 0.2) / 0.15)), 0));
      else if (c < 0.7) pt = cur.clone();
      else if (c < 0.85) pt = cur.clone().add(V(0, hv * ease((c - 0.7) / 0.15), 0));
      else pt = cur.clone().add(V(0, hv, 0));
      solveTwin(twinR, pt);
      driverBit.rotation.y = c >= 0.35 && c < 0.7 ? time * 16 : 0;
      solveTwin(twinL, TW_HOLD.clone().add(V(0, Math.sin(time * 0.9) * 0.004, 0)));
    }

    // AMR takes the pallet to the truck
    const go = ease(seg(p, 0.615, 0.69));
    const px = lerp(PAL.x, TX0 + 2.0, go);
    const lift = seg(p, 0.605, 0.615) * 0.12 * (1 - seg(p, 0.69, 0.7));
    const py = px < RAMP0 ? 0 : px < RAMP1 ? (px - RAMP0) / (RAMP1 - RAMP0) * FLOOR : FLOOR;
    const pitch = px > RAMP0 && px < RAMP1 ? ramp.rotation.z : 0;
    amr.visible = p > 0.585 && p < 0.705;
    const amrX = p < 0.615 ? lerp(PAL.x - 3.5, PAL.x, ease(seg(p, 0.585, 0.605))) : px;
    amr.position.set(amrX, p < 0.615 ? 0 : py, PAL.z); amr.rotation.z = p < 0.615 ? 0 : pitch;
    palletG.position.set(px, py + lift + (amr.visible && p >= 0.605 ? 0.2 : 0), PAL.z); palletG.rotation.z = pitch;
    palletG.visible = p < 0.705;
    if (!palletG.visible) cartons.forEach(c => c.visible = false);

    // doors close, truck leaves
    const close = ease(seg(p, 0.695, 0.712));
    doorL.rotation.y = lerp(-1.9, 0, close); doorR.rotation.y = lerp(1.9, 0, close);
    const drive = seg(p, 0.715, 0.79);
    const dx = drive * drive * 34;
    truck.position.x = dx;
    wheels.forEach(w => w.rotation.z = -dx / 0.5);
    truck.visible = p < 0.84; ramp.visible = p < 0.84;

    // drone survey over the yard
    const dr = seg(p, 0.61, 0.8);
    drone.visible = dr > 0 && dr < 1;
    drone.position.set(lerp(17, 34, dr), 2.3 + Math.sin(time * 1.6) * 0.08 + dr * 1.2, lerp(5.2, -0.5, dr));
    drone.rotation.set(0.08, -0.35, -0.06);
    rotors.forEach(r => r.rotation.y = time * 40);

    // finale: dark, networked overview, then the building model
    const fin = seg(p, 0.79, 0.86);
    bgNow.copy(bgLight).lerp(bgDark, fin);
    root.style.setProperty('--s3d-bg', '#' + bgNow.getHexString());
    root.classList.toggle('s3d-dark', fin > 0.5);
    shadowFloor.material.opacity = lerp(0.16, 0.55, fin);
    grid.material.opacity = fin * 0.55;
    hemi.intensity = lerp(0.9, 0.35, fin);
    sun.intensity = lerp(2.6, 1.3, fin);
    rim.intensity = fin * 2.2;
    scene.environmentIntensity = lerp(0.75, 0.35, fin);
    const grow = seg(p, 0.86, 0.95);
    nets.forEach((n, i) => {
      const g = clamp(grow * 1.4 - i * 0.07, 0, 1);
      n.m.visible = g > 0; n.m.geometry.setDrawRange(0, Math.floor(n.count * g / 6) * 6);
      const s = pulses[i]; s.visible = g >= 1;
      if (s.visible) s.position.copy(n.curve.getPoint(((time * 0.35 + i * 0.17) % 1)));
    });
    bldMat.opacity = seg(p, 0.9, 0.97) * 0.85;
    bld.visible = bldMat.opacity > 0;
    ringMat.opacity = fin * 0.9; personRing.material.opacity = fin * 0.9;
    worker3.visible = worker3.visible || fin > 0;
    if (fin > 0) worker3.position.set(14.9, 0, 1.55);
    const pulse = 1 + Math.sin(time * 3) * 0.03; robotRing.scale.setScalar(pulse); personRing.scale.setScalar(pulse);
    status.material.emissiveIntensity = 1.2 + Math.sin(time * 5) * 0.5;
    meterScreen.material.color.setHSL(0.63, 0.9, 0.5 + Math.sin(time * 2) * 0.08);
  }
  function gripPoint(phase, pick, place) {
    const above = 0.55;
    const pk = pick.clone().add(V(0, CH / 2, 0)), pl = place.clone().add(V(0, CH / 2, 0));
    if (phase < 0.1) return pk.clone().add(V(0, above * (1 - phase / 0.1), 0));
    if (phase < 0.18) return pk;
    if (phase < 0.3) return pk.clone().add(V(0, above * (phase - 0.18) / 0.12, 0));
    if (phase < 0.7) { const t = ease((phase - 0.3) / 0.4); const a = pk.clone().add(V(0, above, 0)), b = pl.clone().add(V(0, above, 0)); const v = a.lerp(b, t); v.y += Math.sin(t * Math.PI) * 0.35; return v; }
    if (phase < 0.82) return pl.clone().add(V(0, above * (1 - (phase - 0.7) / 0.12), 0));
    return pl.clone().add(V(0, above * (phase - 0.82) / 0.18, 0));
  }

  // ---------- HTML overlay: steps, words, labels ----------
  const steps = [...root.querySelectorAll('.s3d-step')];
  const words = [...root.querySelectorAll('.s3d-word')];
  const STAGES = [0, 0.075, 0.165, 0.26, 0.34, 0.415, 0.535, 0.605, 0.79, 0.88];
  const report = root.querySelector('.s3d-report');
  const num = root.querySelector('.s3d-num'), bar = root.querySelector('.s3d-bar i');
  const pins = [...root.querySelectorAll('.s3d-pin')];
  const FIN = p => p > 0.935;
  const EXIT_PIN = exitInner.localToWorld(V(DXL, 2.75, 0.3)), SMOKE_PIN = SMOKE0.clone().add(V(0.25, 1.55, 0));
  const PINS = {
    fault: [null, p => faultOn && p < 0.17, () => bottles[FAULT].position.clone().add(V(0, 0.78, 0))],
    label: [V(GANTRY_X + 0.95, 1.95, 0.55), p => p > 0.082 && p < 0.112],
    defect: [null, p => defectOn && p < 0.122, () => parts[PF].position.clone().add(V(0, 0.42, 0))],
    steps: [V(WS.x + 0.2, 1.75, WS.z + 0.2), p => p > 0.18 && p < 0.255],
    guide: [V(WS.x - 1.05, 2.0, WS.z + 0.3), p => p > 0.19 && p < 0.255],
    wear: [V(MOTOR.x, 1.05, MOTOR.z), p => p > 0.3 && p < 0.338],
    gauge: [V(GAUGE_W.x, GAUGE_W.y + 0.3, GAUGE_W.z), p => p > 0.312 && p < 0.338],
    elec: [V(14.6, 3.6, 0), p => p > 0.39 && p < 0.42],
    cctv: [V(11.6, 3.65, 1.95), p => p > 0.425 && p < 0.47],
    close: [null, p => dangerOn, () => V(forklift.position.x + 1.55, 1.15, 3.55)],
    alert: [null, p => p > 0.453 && p < 0.488, () => forklift.position.clone().add(V(-0.1, 2.75, 0))],
    ppe: [null, p => p > 0.466 && p < 0.492, () => worker3.position.clone().add(V(0, 1.98, 0))],
    exit: [EXIT_PIN, p => p > 0.5 && p < 0.535],
    smoke: [SMOKE_PIN, p => p > 0.507 && p < 0.537],
    pick: [null, p => p > 0.545 && p < 0.6, () => wrist.getWorldPosition(V(0, 0, 0)).add(V(0, 0.55, 0))],
    twin: [V(TA.x, 2.05, TA.z), p => p > 0.552 && p < 0.6],
    drone: [V(0, 0, 0), p => p > 0.64 && p < 0.77, () => drone.position.clone().add(V(0, 0.4, 0))],
    quality: [V(GANTRY_X, 2.45, 0), FIN], work: [V(WS.x, 2.5, WS.z), FIN], safety: [V(11.6, 3.65, 1.95), FIN],
    health: [V(MOTOR.x, 1.0, MOTOR.z), FIN], energy: [V(11.4, 2.2, -3.1), FIN], robots: [V(RB.x, 2.4, RB.z), FIN],
  };
  // AI detection boxes, drawn crisp in HTML over the 3D scene
  const labelLayer = root.querySelector('.s3d-labels');
  const BOX_NAMES = ['bottle', 'fault', 'part', 'defect', 'gauge', 'exit', 'smoke', 'carton'];
  const boxEls = {};
  BOX_NAMES.forEach(n => { const d = document.createElement('div'); d.className = 's3d-box'; d.dataset.box = n; if (labelLayer) labelLayer.prepend(d); boxEls[n] = d; });
  const corner = V(0, 0, 0);
  function drawBoxes(w, h) {
    BOX_NAMES.forEach(n => {
      const el = boxEls[n], b = boxes[n];
      if (!b) { el.classList.remove('on'); return; }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, behind = false;
      for (let i = 0; i < 8; i++) {
        corner.set(b.c.x + (i & 1 ? b.h.x : -b.h.x), b.c.y + (i & 2 ? b.h.y : -b.h.y), b.c.z + (i & 4 ? b.h.z : -b.h.z)).project(camera);
        if (corner.z > 1) behind = true;
        const sx = (corner.x * 0.5 + 0.5) * w, sy = (-corner.y * 0.5 + 0.5) * h;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      if (behind) { el.classList.remove('on'); return; }
      el.classList.add('on'); el.classList.toggle('bad', b.bad);
      el.style.transform = 'translate(' + (x0 - 3).toFixed(1) + 'px,' + (y0 - 3).toFixed(1) + 'px)';
      el.style.width = (x1 - x0 + 6).toFixed(1) + 'px'; el.style.height = (y1 - y0 + 6).toFixed(1) + 'px';
    });
  }
  let stage = -1;
  function overlay(p) {
    let s = 0; STAGES.forEach((v, i) => { if (p >= v) s = i; });
    if (s !== stage) {
      stage = s;
      steps.forEach((el, i) => { el.classList.toggle('on', i === s); el.setAttribute('aria-hidden', i === s ? 'false' : 'true'); });
      words.forEach((el, i) => el.classList.toggle('on', i === s));
      if (num) num.textContent = String(s + 1).padStart(2, '0');
    }
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    // background word drifts with the stage
    const a = STAGES[s], b = STAGES[s + 1] || 1, local = (p - a) / (b - a);
    if (words[s]) words[s].style.setProperty('--drift', (8 - local * 16).toFixed(2) + 'vw');
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const hdr = document.querySelector('.site-header');
    const topSafe = Math.max(0, (hdr ? hdr.getBoundingClientRect().bottom : 64) - canvas.getBoundingClientRect().top) + 46;
    pins.forEach(el => {
      const d = PINS[el.dataset.pin]; if (!d) return;
      const show = d[1](p);
      el.classList.toggle('on', show);
      if (!show) return;
      tmp.copy(d[2] ? d[2]() : d[0]).project(camera);
      const sx = (tmp.x * 0.5 + 0.5) * w;
      el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + Math.max(topSafe, (-tmp.y * 0.5 + 0.5) * h).toFixed(1) + 'px)';
      // keep the label pill on screen near the edges
      const sp = el.firstElementChild;
      if (sp) {
        const half = sp.offsetWidth / 2;
        const dx = Math.min(0, w - 8 - (sx + half)) + Math.max(0, 8 - (sx - half));
        sp.style.transform = 'translateX(calc(-50% + ' + dx.toFixed(1) + 'px))';
      }
    });
    drawBoxes(w, h);
    if (report) report.classList.toggle('on', p > 0.81 && p < 0.885);
    const hint = root.querySelector('.s3d-hint'); if (hint) hint.style.opacity = p > 0.02 ? 0 : 1;
  }

  // ---------- sizing, scroll, loop ----------
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 42 : 32;
    const copyEl = root.querySelector('.s3d-copy');
    const copyRight = copyEl && w > 0 ? copyEl.getBoundingClientRect().right / w : 0.46;
    const shift = Math.min(0.26, 0.15 + Math.max(0, copyRight - 0.47) * 0.65);
    if (w / h > 1.15) camera.setViewOffset(w, h, -w * shift, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function scrollProgress() {
    if (reduce) return 0.5;
    const r = root.getBoundingClientRect(), total = root.offsetHeight - window.innerHeight;
    return clamp(-r.top / total, 0, 1);
  }
  let target = scrollProgress(), current = target, visible = true, last = performance.now();
  const clock = { t: 0 };
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible) {
      clock.t += dt;
      target = scrollProgress();
      current += (target - current) * (1 - Math.exp(-dt * 7));
      if (Math.abs(target - current) < 0.00005) current = target;
      update(current, clock.t); cameraAt(current); overlay(current);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(root);
  window.addEventListener('resize', resize);
  resize();
  if (reduce) { update(0.5, 0); cameraAt(0.5); overlay(0.5); renderer.render(scene, camera); steps.forEach(el => { el.classList.add('on'); el.setAttribute('aria-hidden', 'false'); }); }
  else requestAnimationFrame(frame);
  root.classList.add('s3d-ready');
}
