// The "photo studio" for the Solutions page pictures. Nothing here is published: it only makes the still pictures.
// It draws each scene many times with the light, camera and lens moved slightly each time, then averages the results.
// That gives the soft shadows and smooth edges of a studio photo.
import * as THREE from '../scroll-story/three/three.module.js';
import { RoomEnvironment } from '../scroll-story/three/RoomEnvironment.js';

export function makeStudio(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const quadScene = new THREE.Scene(); quadScene.add(quad);
  const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const add = new THREE.ShaderMaterial({
    vertexShader, depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null } },
    fragmentShader: 'varying vec2 vUv; uniform sampler2D a, b; void main() { gl_FragColor = texture2D(a, vUv) + clamp(texture2D(b, vUv), 0.0, 1.3); }',
  });
  // the finished picture: average, gentle highlight roll-off, then the plain backdrop behind it
  const develop = new THREE.ShaderMaterial({
    vertexShader, depthTest: false, depthWrite: false,
    uniforms: { a: { value: null }, n: { value: 1 }, exposure: { value: 1 }, top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, at: { value: new THREE.Vector3(0.5, 0.5, 0.6) }, aspect: { value: 1 }, edge: { value: 0 } },
    fragmentShader: `
      varying vec2 vUv; uniform sampler2D a; uniform float n, exposure, aspect, edge; uniform vec3 top, low, glow, at;
      vec3 neutral(vec3 c) {
        float x = min(c.r, min(c.g, c.b)); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= off * 0.6;
        float p = max(c.r, max(c.g, c.b)); const float S = 0.78; if (p < S) return c;
        float d = 1.0 - S, np = 1.0 - d * d / (p + d - S); c *= np / p; return mix(c, vec3(np), 1.0 - 1.0 / (0.12 * (p - np) + 1.0));
      }
      vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec4 s = texture2D(a, vUv) / n;
        // where the picture has to melt into the page, the faint outer part of the floor shadow is dropped, so no box shows around it (solid objects stay as they are)
        if (edge > 0.0) { vec2 m = min(vUv, 1.0 - vUv); s *= mix(smoothstep(0.012, 0.1, s.a) * smoothstep(0.0, edge, m.x) * smoothstep(0.0, edge, m.y), 1.0, smoothstep(0.6, 0.95, s.a)); }
        vec3 back = mix(low, top, smoothstep(0.0, 1.0, vUv.y));
        back = mix(back, glow, 1.0 - smoothstep(0.0, at.z, length((vUv - at.xy) * vec2(aspect, 1.0))));
        vec3 c = neutral(s.rgb * exposure) + back * (1.0 - clamp(s.a, 0.0, 1.0));
        gl_FragColor = vec4(srgb(c) + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
      }`,
  });
  const draw = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); };

  // evenly spread numbers, so the average settles quickly
  let phi = 2; for (let i = 0; i < 40; i++) phi = Math.pow(1 + phi, 1 / 9);
  const spread = (n, k) => (0.5 + n * Math.pow(1 / phi, k + 1)) % 1;

  const tent = u => (u < 0.5 ? Math.sqrt(2 * u) - 1 : 1 - Math.sqrt(2 - 2 * u));

  async function shoot(spec, W, H, N, onStep) {
    const { root, eye, look, fov = 20, aperture = 0.03, key = [5, 11, 7], keySoft = 0.16, keyPower = 1.75, dome = 1.95, envPower = 0.42, reach = 6, shadow = 0.55, exposure = 0.95, back } = spec;
    renderer.setSize(W, H, false);
    const opts = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true };
    const shot = new THREE.WebGLRenderTarget(W, H, opts);
    const sums = [0, 1].map(() => new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }));

    const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = envPower; scene.add(root);
    scene.add(new THREE.HemisphereLight(0xEAF0FF, 0xCBD5EA, 0.32));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: 0x1A2A5E, opacity: shadow }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = root.userData.ground || 0; floor.receiveShadow = true; scene.add(floor);
    const lamp = (size) => {
      const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(size, size);
      Object.assign(l.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 60 });
      l.shadow.bias = -0.0003; l.shadow.normalBias = 0.018; l.shadow.radius = 1; l.target.position.copy(look); scene.add(l, l.target); return l;
    };
    const sun = lamp(4096), sky = lamp(2048);
    sun.color.setHex(0xFFF8EE); sky.color.setHex(0xF1F5FF);
    sun.intensity = keyPower; sky.intensity = dome;

    const camera = new THREE.PerspectiveCamera(fov, W / H, 0.5, 200);
    camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    const pins = {};
    Object.entries(spec.pins || {}).forEach(([k, p]) => { const q = p.clone().project(camera); pins[k] = [+((q.x + 1) * 50).toFixed(2), +((1 - q.y) * 50).toFixed(2)]; });
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const kd = new THREE.Vector3(...key).normalize(), k1 = new THREE.Vector3(0, 1, 0).cross(kd).normalize(), k2 = kd.clone().cross(k1);

    renderer.setClearColor(0x000000, 0);
    sums.forEach(t => { renderer.setRenderTarget(t); renderer.clear(); });
    let a = 0;
    for (let i = 0; i < N; i++) {
      const r = k => spread(i, k), TAU = Math.PI * 2;
      const kr = Math.sqrt(r(0)) * keySoft, ka = r(1) * TAU;
      sun.position.copy(look).addScaledVector(kd.clone().addScaledVector(k1, Math.cos(ka) * kr).addScaledVector(k2, Math.sin(ka) * kr).normalize(), 26);
      const y = 0.06 + r(2) * 0.94, s = Math.sqrt(1 - y * y), da = r(3) * TAU;
      sky.position.copy(look).add(new THREE.Vector3(Math.cos(da) * s, y, Math.sin(da) * s).multiplyScalar(26));
      const lr = Math.sqrt(r(4)) * aperture, la = r(5) * TAU;
      camera.position.copy(eye).addScaledVector(right, Math.cos(la) * lr).addScaledVector(up, Math.sin(la) * lr); camera.lookAt(look);
      camera.setViewOffset(W, H, tent(r(6)), tent(r(7)), W, H);
      renderer.setRenderTarget(shot); renderer.clear(); renderer.render(scene, camera);
      add.uniforms.a.value = sums[a].texture; add.uniforms.b.value = shot.texture; draw(add, sums[1 - a]); a = 1 - a;
      if (i % 16 === 15) { renderer.getContext().finish(); if (onStep) onStep(i + 1, N); await new Promise(res => setTimeout(res, 0)); }
    }
    const u = develop.uniforms; u.a.value = sums[a].texture; u.n.value = N; u.exposure.value = exposure; u.aspect.value = W / H;
    const b = Object.assign({ top: 0xE4EAF7, low: 0xE4EAF7, glow: 0xF1F4FC, at: [0.5, 0.56, 0.8], edge: 0 }, back);
    u.top.value.setHex(b.top); u.low.value.setHex(b.low); u.glow.value.setHex(b.glow); u.at.value.set(...b.at); u.edge.value = b.edge;
    draw(develop, null);
    shot.dispose(); sums.forEach(t => t.dispose()); scene.remove(root); sun.shadow.map && sun.shadow.map.dispose(); sky.shadow.map && sky.shadow.map.dispose(); floor.geometry.dispose(); floor.material.dispose();
    return { pins, W, H, N };
  }
  return { shoot, renderer };
}
