// Dev Darshan — Real-time Three.js r188 classical temple stage (NO primitive sphere/cone deity heads!).
// Priority 1: Loads real sculpted media/deities/<id>.glb via GLTFLoader (Draco + Meshopt offline) with AnimationMixer
//             clips: idle, bless_abhaya, accept_offering, and playful_leela (ONLY for PLAYFUL_LEELA deities).
// Priority 2: Mounts a dignified classical high-resolution portrait plate inside a sculpted 3D temple arch stage
//             with marigold toran, hanging brass bells, flickering brass diya, hammered brass offering thali,
//             depth parallax (mouse -> editor typing cursor -> gentle random), and expanding golden aashirvad wave.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const MATA_NAME_RE = /\b(mata|rani|devi|sita|radha|rukmini|sundari|subhadra|shailaputri|brahmacharini|chandraghanta|kushmanda|skandamata|katyayani|kalaratri|mahagauri|siddhidatri)\b/i;
function resolveAnimProfile(deity) {
  if (!deity) return 'SERENE_BLESSING';
  if (MATA_NAME_RE.test(deity.name || '')) return 'MATA_GRACE';
  if (deity.animProfile === 'PLAYFUL_LEELA') return 'PLAYFUL_LEELA';
  if (deity.animProfile === 'MATA_GRACE') return 'MATA_GRACE';
  return 'SERENE_BLESSING';
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function lcg(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function createSharedAssets() {
  const textures = [];
  const trackTex = (canvas, isColor, repeat = 1) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repeat !== 1) tex.repeat.set(repeat, repeat);
    tex.needsUpdate = true;
    textures.push(tex);
    return tex;
  };

  // Hammered brass bump/roughness maps (thali, diya, bells, pillars)
  const [bbC, bb] = makeCanvas(128, 128);
  const [brC, br] = makeCanvas(128, 128);
  const r = lcg(216);
  bb.fillStyle = '#808080'; bb.fillRect(0, 0, 128, 128);
  br.fillStyle = '#585858'; br.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    const x = r() * 128, y = r() * 128, rad = 4 + r() * 7;
    const g = bb.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, '#5a5a5a'); g.addColorStop(1, '#9c9c9c');
    bb.fillStyle = g; bb.beginPath(); bb.arc(x, y, rad, 0, Math.PI * 2); bb.fill();
    const rv = Math.floor(65 + r() * 45);
    br.fillStyle = `rgb(${rv},${rv},${rv})`;
    br.beginPath(); br.arc(x, y, rad * 0.85, 0, Math.PI * 2); br.fill();
  }
  const brassBump = trackTex(bbC, false, 2);
  const brassRough = trackTex(brC, false, 2);

  // Soft marigold/matte clay bump
  const [cbC, cb] = makeCanvas(64, 64);
  const r2 = lcg(108);
  cb.fillStyle = '#808080'; cb.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 200; i++) {
    const v = Math.floor(110 + r2() * 34);
    cb.fillStyle = `rgb(${v},${v},${v})`;
    cb.beginPath(); cb.arc(r2() * 64, r2() * 64, 1 + r2() * 2.4, 0, Math.PI * 2); cb.fill();
  }
  const clayBump = trackTex(cbC, false, 2);

  const geo = {
    sphereLow: new THREE.SphereGeometry(1, 14, 10),
    petal: new THREE.SphereGeometry(0.14, 10, 8),
    leaf: new THREE.SphereGeometry(0.08, 8, 6),
    bellCone: new THREE.ConeGeometry(0.072, 0.115, 16),
    bellChain: new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6),
    pillar: new THREE.CylinderGeometry(0.072, 0.084, 2.35, 16),
    pillarCap: new RoundedBoxGeometry(0.24, 0.12, 0.22, 2, 0.02),
  };

  const mat = {
    brass: new THREE.MeshPhysicalMaterial({ color: 0xb8841e, metalness: 0.78, roughness: 0.36, bumpMap: brassBump, bumpScale: 0.007, roughnessMap: brassRough }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xcfa026, metalness: 0.76, roughness: 0.34, bumpMap: brassBump, bumpScale: 0.004, roughnessMap: brassRough, clearcoat: 0.16 }),
    velvetBack: new THREE.MeshStandardMaterial({ color: 0x240c14, roughness: 0.92, metalness: 0.0 }),
    clay: new THREE.MeshPhysicalMaterial({ color: 0xb44619, roughness: 0.72, bumpMap: clayBump, bumpScale: 0.008 }),
    ivory: new THREE.MeshPhysicalMaterial({ color: 0xefe7d6, roughness: 0.44 }),
    marigoldOrange: new THREE.MeshStandardMaterial({ color: 0xea6d14, roughness: 0.75, bumpMap: clayBump, bumpScale: 0.012 }),
    marigoldYellow: new THREE.MeshStandardMaterial({ color: 0xf4b41a, roughness: 0.75, bumpMap: clayBump, bumpScale: 0.012 }),
    ashokaGreen: new THREE.MeshStandardMaterial({ color: 0x1e6b32, roughness: 0.65 }),
    // Selective HDR emissive materials (> 1.40 threshold so artwork NEVER blooms or washes out!)
    flameOuter: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf59e0b).multiplyScalar(1.52), toneMapped: false, transparent: true, opacity: 0.92 }),
    flameInner: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff3c4).multiplyScalar(1.92), toneMapped: false }),
    ringGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd54f).multiplyScalar(1.65), toneMapped: false, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    auraPulse: new THREE.MeshBasicMaterial({ color: 0xffc845, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }),
  };

  return {
    textures,
    geo,
    mat,
    clayBump,
    makeClayMat(hex) {
      return new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.54, clearcoat: 0.14, bumpMap: clayBump, bumpScale: 0.005 });
    },
    dispose() {
      for (const g of Object.values(geo)) g.dispose();
      for (const m of Object.values(mat)) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}

function disposeOwnedSubtree(root, shared) {
  if (!root) return;
  const sharedGeos = new Set(Object.values(shared.geo));
  const sharedMats = new Set(Object.values(shared.mat));
  const sharedTexs = new Set(shared.textures);
  const seenG = new Set(), seenM = new Set(), seenT = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !sharedGeos.has(obj.geometry) && !seenG.has(obj.geometry)) {
      seenG.add(obj.geometry);
      obj.geometry.dispose();
    }
    const mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
    for (const m of mats) {
      if (!m || sharedMats.has(m) || seenM.has(m)) continue;
      seenM.add(m);
      for (const v of Object.values(m)) {
        if (v && v.isTexture && !sharedTexs.has(v) && !seenT.has(v)) {
          seenT.add(v);
          v.dispose();
        }
      }
      if (m.uniforms) {
        for (const u of Object.values(m.uniforms)) {
          const val = u && u.value;
          if (val && val.isTexture && !sharedTexs.has(val) && !seenT.has(val)) {
            seenT.add(val);
            val.dispose();
          }
        }
      }
      m.dispose();
    }
  });
}

function buildMarigoldToran(shared) {
  const g = new THREE.Group();
  // Draped upper temple marigold garland + ashoka leaves across the arch top
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = -1.32 + t * 2.64;
    const sag = Math.sin(t * Math.PI * 2);
    const y = 1.07 - Math.abs(sag) * 0.10;
    const leaf = new THREE.Mesh(shared.geo.leaf, shared.mat.ashokaGreen);
    leaf.scale.set(0.55, 1.35, 0.25);
    leaf.position.set(x, y - 0.06, 0.06);
    leaf.rotation.z = (t - 0.5) * 0.25;
    g.add(leaf);

    const flower = new THREE.Mesh(shared.geo.sphereLow, i % 2 === 0 ? shared.mat.marigoldOrange : shared.mat.marigoldYellow);
    flower.scale.setScalar(0.062);
    flower.position.set(x, y, 0.09);
    g.add(flower);
  }
  // Tiny corner side tassels
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const f = new THREE.Mesh(shared.geo.sphereLow, j % 2 === 0 ? shared.mat.marigoldYellow : shared.mat.marigoldOrange);
      f.scale.setScalar(0.056);
      f.position.set(s * 1.34, 1.00 - j * 0.12, 0.09);
      g.add(f);
    }
  }
  return g;
}

function buildSanctumFrame(shared) {
  const g = new THREE.Group();
  // Carved side temple pillars
  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(shared.geo.pillar, shared.mat.brass);
    pillar.position.set(s * 1.44, -0.02, 0.0);
    pillar.receiveShadow = true;
    const baseCap = new THREE.Mesh(shared.geo.pillarCap, shared.mat.gold);
    baseCap.position.set(s * 1.44, -1.08, 0.02);
    const topCap = new THREE.Mesh(shared.geo.pillarCap, shared.mat.gold);
    topCap.position.set(s * 1.44, 1.08, 0.02);
    g.add(pillar, baseCap, topCap);
  }

  // Carved top beam + antique-gold decorative crest
  const topBeam = new THREE.Mesh(new RoundedBoxGeometry(3.22, 0.14, 0.24, 2, 0.03), shared.mat.gold);
  topBeam.position.set(0, 1.15, 0.02);
  const archTop = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 10, 32, Math.PI), shared.mat.gold);
  archTop.position.set(0, 1.16, 0.06);
  const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), shared.mat.gold);
  kalash.position.set(0, 1.66, 0.06);
  g.add(topBeam, archTop, kalash);

  // Hanging brass temple bells (sway softly in idle & offering!)
  const bells = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 1.12, 1.08, 0.16);
    const chain = new THREE.Mesh(shared.geo.bellChain, shared.mat.brass);
    chain.position.y = -0.11;
    const bell = new THREE.Mesh(shared.geo.bellCone, shared.mat.gold);
    bell.position.y = -0.24;
    pivot.add(chain, bell);
    g.add(pivot);
    bells.push(pivot);
  }

  // Marigold toran garland across the upper frame
  const toran = buildMarigoldToran(shared);
  g.add(toran);

  // Subtle floor sill anchoring the brass thali & diya
  const sill = new THREE.Mesh(new RoundedBoxGeometry(3.50, 0.20, 1.55, 2, 0.03), shared.mat.velvetBack);
  sill.position.set(0, -1.04, 0.34);
  sill.receiveShadow = true;
  g.add(sill);

  return { group: g, bells };
}

function buildBrassThali(shared) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0), new THREE.Vector2(0.38, 0.03),
      new THREE.Vector2(0.43, 0.068), new THREE.Vector2(0.40, 0.074), new THREE.Vector2(0.33, 0.022),
      new THREE.Vector2(0, 0.018),
    ], 36),
    shared.mat.brass,
  );
  plate.receiveShadow = true; plate.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.418, 0.012, 8, 36), shared.mat.gold);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.070;
  g.add(plate, rim);
  return g;
}

function buildDiyaMesh(shared) {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.11, 0), new THREE.Vector2(0.18, 0.06),
      new THREE.Vector2(0.19, 0.095), new THREE.Vector2(0.155, 0.092), new THREE.Vector2(0.11, 0.03),
      new THREE.Vector2(0, 0.028),
    ], 24),
    shared.mat.clay,
  );
  bowl.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.176, 0.01, 8, 24), shared.mat.brass);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.094;
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0.02, 0.11, 0.03);
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.16, 12), shared.mat.flameOuter);
  outer.position.y = 0.060;
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.094, 10), shared.mat.flameInner);
  inner.position.y = 0.044;
  flameGroup.add(outer, inner);
  g.add(bowl, rim, flameGroup);
  return { group: g, flameGroup };
}

function buildOffering3D(iconKey, shared) {
  const g = new THREE.Group();
  if (iconKey === 'modak') {
    g.add(new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.14, 0.01), new THREE.Vector2(0.16, 0.07),
      new THREE.Vector2(0.12, 0.16), new THREE.Vector2(0.05, 0.24), new THREE.Vector2(0, 0.29),
    ], 14), shared.makeClayMat('#fde68a')));
    return g;
  }
  if (iconKey === 'makhan' || iconKey === 'mishri') {
    const pot = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.11, 0), new THREE.Vector2(0.16, 0.08),
      new THREE.Vector2(0.13, 0.16), new THREE.Vector2(0.11, 0.20), new THREE.Vector2(0.08, 0.14), new THREE.Vector2(0, 0.14),
    ], 18), shared.mat.clay);
    const butter = new THREE.Mesh(shared.geo.sphereLow, shared.mat.ivory);
    butter.scale.set(0.10, 0.07, 0.10); butter.position.y = 0.21;
    g.add(pot, butter); return g;
  }
  if (iconKey === 'laddu' || iconKey === 'laddu-yellow' || iconKey === 'laddu-til') {
    const hex = iconKey === 'laddu-til' ? '#3f3f46' : iconKey === 'laddu-yellow' ? '#facc15' : '#f59e0b';
    const ball = new THREE.Mesh(shared.geo.sphereLow, shared.makeClayMat(hex));
    ball.scale.setScalar(0.135); ball.position.y = 0.135;
    const pista = new THREE.Mesh(shared.geo.sphereLow, shared.mat.ashokaGreen);
    pista.scale.set(0.04, 0.014, 0.024); pista.position.y = 0.275;
    g.add(ball, pista); return g;
  }
  if (iconKey === 'kheer' || iconKey === 'bowl' || iconKey === 'rice' || iconKey === 'halwa' || iconKey === 'cup') {
    const bowl = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.09, 0), new THREE.Vector2(0.17, 0.08),
      new THREE.Vector2(0.19, 0.15), new THREE.Vector2(0.165, 0.15), new THREE.Vector2(0.09, 0.05), new THREE.Vector2(0, 0.05),
    ], 20), shared.mat.gold);
    const fill = new THREE.Mesh(shared.geo.sphereLow, shared.makeClayMat(iconKey === 'halwa' ? '#ea580c' : iconKey === 'rice' ? '#facc15' : '#fffbeb'));
    fill.scale.set(0.155, 0.045, 0.155); fill.position.y = 0.14;
    g.add(bowl, fill); return g;
  }
  if (iconKey === 'diya') {
    const d = buildDiyaMesh(shared); d.group.scale.setScalar(0.95); g.add(d.group); return g;
  }
  if (iconKey === 'bilva' || iconKey === 'tulsi' || iconKey === 'durva') {
    for (const [x, y, rz] of [[0, 0.15, 0], [-0.08, 0.09, 0.65], [0.08, 0.09, -0.65]]) {
      const lf = new THREE.Mesh(shared.geo.leaf, shared.mat.ashokaGreen);
      lf.scale.set(0.65, 1.35, 0.25); lf.position.set(x, y, 0); lf.rotation.z = rz; g.add(lf);
    }
    return g;
  }
  if (/lotus|flower|hibiscus|rose|marigold|garland|vel/.test(iconKey)) {
    const mat = shared.makeClayMat(iconKey === 'lotus-white' || iconKey === 'flower-white' ? '#f5f2eb' : iconKey === 'hibiscus' ? '#dc2626' : iconKey === 'marigold' || iconKey === 'garland' ? '#f59e0b' : '#ec4899');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(shared.geo.petal, mat);
      p.scale.set(0.55, 0.35, 1.05); p.position.set(Math.sin(a) * 0.09, 0.08, Math.cos(a) * 0.09); p.rotation.set(0.32, a, 0);
      g.add(p);
    }
    const c = new THREE.Mesh(shared.geo.sphereLow, shared.mat.gold); c.scale.setScalar(0.052); c.position.y = 0.11; g.add(c);
    return g;
  }
  const item = new THREE.Mesh(
    iconKey === 'barfi' ? new THREE.BoxGeometry(0.18, 0.08, 0.18) : shared.geo.sphereLow,
    shared.makeClayMat(iconKey === 'jal' ? '#38bdf8' : iconKey === 'kumkum' || iconKey === 'chunri' ? '#dc2626' : iconKey === 'barfi' ? '#f8fafc' : '#f59e0b'),
  );
  if (iconKey !== 'barfi') item.scale.set(0.13, 0.10, 0.13);
  item.position.y = 0.10;
  g.add(item);
  return g;
}

const RELIEF_VERT = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uHasDepth;
  uniform float uTime;
  uniform float uMotion;
  uniform float uDepthScale;
  uniform float uBless;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    float d = uHasDepth > 0.5 ? texture2D(uDepthMap, uv).r : 0.0;
    vDepth = d;
    vec3 pos = position;
    // Real 3D sculpted relief pushed forward along Z
    pos.z += d * uDepthScale;
    // Gentle living breathing expansion centered on chest/torso
    vec2 chest = vec2(0.5, 0.45);
    float chestMask = exp(-dot((uv - chest) / vec2(0.24, 0.22), (uv - chest) / vec2(0.24, 0.22)));
    float breath = sin(uTime * 1.75) * 0.026 * uMotion * chestMask;
    pos.z += breath;
    pos.y += sin(uTime * 1.75) * 0.010 * uMotion * chestMask;
    // Soft blessing swell radiating gently forward during aashirvad
    pos.z += uBless * 0.032 * d;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RELIEF_FRAG = /* glsl */ `
  uniform sampler2D uColorMap;
  uniform sampler2D uDepthMap;
  uniform float uHasDepth;
  uniform vec2 uGaze;
  uniform float uTime;
  uniform float uDiya;
  uniform float uBless;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vec2 uv = vUv;
    float d = uHasDepth > 0.5 ? texture2D(uDepthMap, uv).r : 0.5;
    // Gentle, crisp depth-aware parallax UV warp (zero face distortion even at full screen gaze!)
    vec2 shift = (d - 0.35) * uGaze * 0.016;
    vec2 suv = clamp(uv - shift, 0.004, 0.996);
    vec4 tex = texture2D(uColorMap, suv);
    vec3 col = tex.rgb;

    // Subtle finite-difference surface normals from depth map for gentle diya rim warmth
    if (uHasDepth > 0.5) {
      vec2 eps = vec2(1.0 / 320.0, 1.0 / 240.0);
      float dx = texture2D(uDepthMap, clamp(suv + vec2(eps.x, 0.0), 0.0, 1.0)).r
               - texture2D(uDepthMap, clamp(suv - vec2(eps.x, 0.0), 0.0, 1.0)).r;
      float dy = texture2D(uDepthMap, clamp(suv + vec2(0.0, eps.y), 0.0, 1.0)).r
               - texture2D(uDepthMap, clamp(suv - vec2(0.0, eps.y), 0.0, 1.0)).r;
      vec3 N = normalize(vec3(-dx * 2.4, -dy * 2.4, 1.0));
      vec3 diyaDir = normalize(vec3(-0.78 + sin(uTime * 3.1) * 0.03, -0.58 + cos(uTime * 4.2) * 0.02, 0.72));
      float ndl = max(dot(N, diyaDir), 0.0);
      vec3 warmLight = vec3(1.0, 0.66, 0.24) * ndl * uDiya * 0.08 * (0.3 + 0.7 * d);
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      float spec = pow(max(dot(reflect(-diyaDir, N), vec3(0.0, 0.0, 1.0)), 0.0), 18.0);
      col += warmLight + vec3(1.0, 0.84, 0.44) * spec * smoothstep(0.55, 0.92, lum) * uDiya * 0.10;
    }

    // Soft golden aashirvad light sweep only during blessing/offering (never washes out image!)
    float sweepY = fract(uTime * 0.42);
    float haloCenter = length((uv - vec2(0.5, 0.60)) * vec2(1.0, 1.2));
    float haloGlow = exp(-haloCenter * haloCenter * 5.2) * (0.14 * uBless);
    float waveBand = exp(-pow((uv.y - sweepY) * 6.0, 2.0)) * uBless * 0.12 * d;
    col += vec3(1.0, 0.82, 0.36) * (haloGlow + waveBand);

    // Output LINEAR color — OutputPass handles tone mapping + sRGB encoding ONCE (prevents hazy double-gamma!).
    gl_FragColor = vec4(col, 1.0);
  }
`;

function buildAmbientDust() {
  const count = 26;
  const pos = new Float32Array(count * 3);
  const speed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 2.5;
    pos[i * 3 + 1] = -0.85 + Math.random() * 1.95;
    pos[i * 3 + 2] = 0.22 + Math.random() * 0.55;
    speed[i] = 0.08 + Math.random() * 0.14;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xffdf80,
    size: 0.036,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { points: new THREE.Points(geo, mat), geo, mat, pos, speed, count };
}

function buildFallingPetals(shared) {
  const group = new THREE.Group();
  const items = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      shared.geo.petal,
      i % 3 === 0 ? shared.mat.marigoldYellow : shared.mat.marigoldOrange,
    );
    m.scale.set(0.32, 0.14, 0.42);
    m.visible = false;
    group.add(m);
    items.push({ mesh: m, vy: 0, vx: 0, rot: 0, life: 0, active: false });
  }
  return { group, items };
}

function buildSparkles() {
  const count = 32;
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: new THREE.Color(0xffe082).multiplyScalar(1.72),
    toneMapped: false,
    size: 0.075,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { points: new THREE.Points(geo, mat), geo, mat, pos, vel, active: false, life: 0, count };
}

function makeRichBacking(bgTop, bgBot) {
  const [c, ctx] = makeCanvas(256, 192);
  const g = ctx.createLinearGradient(0, 0, 0, 192);
  g.addColorStop(0, '#12070d');
  g.addColorStop(0.5, bgTop || '#2c1122');
  g.addColorStop(1, bgBot || '#421626');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 192);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDeityScene3D(container, options = {}, callbacks = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) { renderer.dispose(); return null; }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const canvas = renderer.domElement;
  canvas.className = 'dc-stage-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.borderRadius = '14px';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x12070d);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.36;

  const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 25);
  camera.position.set(0, 0.10, 4.30);
  camera.lookAt(0, 0.06, 0);

  const initW = Math.max(120, Math.floor(container.clientWidth || 240));
  const initH = Math.max(90, Math.floor(container.clientHeight || initW * 0.75));
  const composerTarget = new THREE.WebGLRenderTarget(Math.max(1, Math.round(initW * dpr)), Math.max(1, Math.round(initH * dpr)), {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 4 : 0,
  });
  const composer = new EffectComposer(renderer, composerTarget);
  composer.setPixelRatio(dpr);
  composer.setSize(initW, initH);
  composer.addPass(new RenderPass(scene, camera));
  // Ultra-subtle selective bloom strictly on emissive diya flame, blessing ring & sparkles — portrait stays razor-sharp!
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW * dpr, initH * dpr), 0.06, 0.18, 1.65);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x24130d, 0.28));
  const keyLight = new THREE.DirectionalLight(0xfff0dc, 1.12);
  keyLight.position.set(2.0, 3.0, 3.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffca4b, 0.56);
  rimLight.position.set(-1.8, 1.8, -2.2);
  scene.add(rimLight);

  const diyaLight = new THREE.PointLight(0xffa726, 0.65, 4.5, 1.6);
  diyaLight.position.set(-1.05, -0.58, 1.15);
  scene.add(diyaLight);

  const shared = createSharedAssets();

  // Full-bleed dark temple backdrop
  const backdropMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.4), backdropMat);
  backdropMesh.position.set(0, 0.08, -1.25);

  // Expanding concentric golden blessing ring behind the portrait frame (never covers deity face!)
  const waveGroup = new THREE.Group();
  waveGroup.position.set(0, 0.14, -0.22);
  const ringInner = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.49, 64), shared.mat.ringGlow);
  const ringOuter = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.59, 64), shared.mat.ringGlow);
  waveGroup.add(ringInner, ringOuter);

  const frame = buildSanctumFrame(shared);
  frame.group.position.set(0, 0.02, -0.02);

  const thali = buildBrassThali(shared);
  thali.position.set(0.06, -0.94, 0.72);
  thali.scale.setScalar(0.86);

  const diya = buildDiyaMesh(shared);
  diya.group.position.set(-1.06, -0.94, 0.72);
  diya.group.scale.setScalar(0.88);

  const dust = buildAmbientDust();
  const petals = buildFallingPetals(shared);
  const sparkles = buildSparkles();
  scene.add(backdropMesh, waveGroup, frame.group, thali, diya.group, dust.points, petals.group, sparkles.points);

  const modelSlot = new THREE.Group();
  scene.add(modelSlot);

  const offeringSlot = new THREE.Group();
  offeringSlot.position.set(0.06, -0.88, 0.72);
  scene.add(offeringSlot);

  // Offline Draco + Meshopt GLTFLoader + TextureLoader for classical portrait plates
  const dracoLoader = new DRACOLoader();
  if (options.dracoBaseUri) dracoLoader.setDecoderPath(options.dracoBaseUri);
  const gltfLoader = new GLTFLoader().setDRACOLoader(dracoLoader).setMeshoptDecoder(MeshoptDecoder);
  const texLoader = new THREE.TextureLoader();

  let currentDeity = null;
  let currentProfile = 'SERENE_BLESSING';
  let currentPlate = null;
  let currentReliefMat = null;
  let currentGltf = null;
  let currentOffering = null;
  let mixer = null;
  let gltfActions = {};
  let loadToken = 0;

  let reducedMotion = false;
  let diyaLit = true;
  let paused = false;
  let disposed = false;
  let pointerX = 0, pointerY = 0;
  let gazeSource = 'random';
  let randomGaze = { x: 0, y: 0, nextAt: 4.5 };
  let ringWave = null;
  let offerSeq = null;
  let aartiSeq = null;
  let glanceEditorTimer = 0;
  let bellSwing = 0;

  const damp = { rotY: 0, rotX: 0, liftY: 0, aura: 0 };
  const timer = new THREE.Timer();
  timer.connect(document);

  function resize() {
    if (disposed) return;
    const w = Math.max(120, Math.floor(container.clientWidth || 240));
    const h = Math.max(90, Math.floor(container.clientHeight || w * 0.75));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const curDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(curDpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(curDpr);
    composer.setSize(w, h);
    bloomPass.resolution.set(Math.max(1, Math.round(w * curDpr)), Math.max(1, Math.round(h * curDpr)));
  }
  const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (resizeObs) resizeObs.observe(container);
  resize();

  function burstSparkles(x, y, z) {
    sparkles.active = true; sparkles.life = 0;
    for (let i = 0; i < sparkles.count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 0.2 + Math.random() * 0.75;
      sparkles.pos[i * 3] = x + (Math.random() - 0.5) * 0.28;
      sparkles.pos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.12;
      sparkles.pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.14;
      sparkles.vel[i * 3] = Math.cos(a) * sp * 0.55;
      sparkles.vel[i * 3 + 1] = 0.42 + Math.random() * 0.85;
      sparkles.vel[i * 3 + 2] = Math.sin(a) * sp * 0.30;
    }
    sparkles.geo.attributes.position.needsUpdate = true;
    sparkles.mat.opacity = 1;
  }

  function clearSlot(slot) {
    while (slot.children.length) {
      const ch = slot.children[0];
      slot.remove(ch);
      disposeOwnedSubtree(ch, shared);
    }
  }

  function cancelOfferingSeq() {
    if (offerSeq) {
      const done = offerSeq.resolve;
      offerSeq = null;
      done(false);
    }
    clearSlot(offeringSlot);
    currentOffering = null;
  }

  function playGltfClip(name, loopOnce = true) {
    // Strictly guard playful_leela clip against ever firing on MATA_GRACE / SERENE_BLESSING!
    if (name === 'playful_leela' && currentProfile !== 'PLAYFUL_LEELA') return false;
    const next = gltfActions[name];
    if (!next) return false;
    for (const [k, act] of Object.entries(gltfActions)) {
      if (k !== name && k !== 'idle') act.fadeOut(0.2);
    }
    next.reset().setLoop(loopOnce ? THREE.LoopOnce : THREE.LoopRepeat, loopOnce ? 1 : Infinity);
    next.clampWhenFinished = loopOnce;
    next.fadeIn(0.22).play();
    return true;
  }

  function triggerPetalShower() {
    if (reducedMotion) return;
    for (const p of petals.items) {
      p.active = true;
      p.life = 0;
      p.vy = -0.52 - Math.random() * 0.35;
      p.vx = (Math.random() - 0.5) * 0.22;
      p.rot = (Math.random() - 0.5) * 3.0;
      p.mesh.position.set((Math.random() - 0.5) * 2.2, 1.05 + Math.random() * 0.45, 0.32 + Math.random() * 0.42);
      p.mesh.visible = true;
    }
  }

  function mountPortraitPlate(uri, depthUri, token) {
    if (!uri) return;
    texLoader.load(uri, (colorTex) => {
      if (token !== loadToken || disposed) { colorTex.dispose(); return; }
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.minFilter = THREE.LinearFilter;
      colorTex.magFilter = THREE.LinearFilter;
      colorTex.generateMipmaps = false;
      colorTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      colorTex.needsUpdate = true;

      const buildMesh = (depthTex) => {
        if (token !== loadToken || disposed) {
          colorTex.dispose();
          if (depthTex) depthTex.dispose();
          return;
        }
        if (depthTex) {
          depthTex.colorSpace = THREE.NoColorSpace;
          depthTex.needsUpdate = true;
        }
        const group = new THREE.Group();
        const aspect = (colorTex.image && colorTex.image.height) ? colorTex.image.width / colorTex.image.height : (4 / 3);
        const plateH = 2.02;
        const plateW = Math.min(2.74, plateH * aspect);

        const backing = new THREE.Mesh(
          new RoundedBoxGeometry(plateW + 0.08, plateH + 0.08, 0.06, 2, 0.02),
          shared.mat.gold,
        );
        backing.position.z = -0.05;
        group.add(backing);

        // High-res vertex-displaced 3D relief shader (breathing, parallax, moving diya speculars, aashirvad sweep!)
        const reliefMat = new THREE.ShaderMaterial({
          uniforms: {
            uColorMap: { value: colorTex },
            uDepthMap: { value: depthTex || colorTex },
            uHasDepth: { value: depthTex ? 1.0 : 0.0 },
            uGaze: { value: new THREE.Vector2(0, 0) },
            uTime: { value: 0 },
            uMotion: { value: reducedMotion ? 0.0 : 1.0 },
            uDepthScale: { value: 0.12 },
            uDiya: { value: diyaLit ? 1.0 : 0.0 },
            uBless: { value: 0.0 },
          },
          vertexShader: RELIEF_VERT,
          fragmentShader: RELIEF_FRAG,
        });
        currentReliefMat = reliefMat;
        const plate = new THREE.Mesh(new THREE.PlaneGeometry(plateW, plateH, 112, 84), reliefMat);
        plate.position.z = -0.01;
        group.add(plate);

        const glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(plateW + 0.34, plateH + 0.34), shared.mat.auraPulse);
        glowMesh.position.z = -0.10;
        group.add(glowMesh);

        group.position.set(0, 0.06, -0.08);
        modelSlot.add(group);
        currentPlate = group;
      };

      if (depthUri) {
        texLoader.load(depthUri, (dTex) => buildMesh(dTex), undefined, () => buildMesh(null));
      } else {
        buildMesh(null);
      }
    });
  }

  function setDeity(deity, glbUri, plateUri, depthUri) {
    if (disposed || !deity) return;
    const token = ++loadToken;
    currentDeity = deity;
    currentProfile = resolveAnimProfile(deity);
    cancelOfferingSeq();
    if (mixer) { mixer.stopAllAction(); mixer = null; }
    gltfActions = {};
    clearSlot(modelSlot);
    currentPlate = null;
    currentReliefMat = null;
    currentGltf = null;

    const oldTex = backdropMat.map;
    backdropMat.map = makeRichBacking(deity.visual.bgTop, deity.visual.bgBot);
    backdropMat.needsUpdate = true;
    if (oldTex) oldTex.dispose();
    rimLight.color.set(deity.visual.aura || '#ffca4b');

    if (glbUri) {
      gltfLoader.loadAsync(glbUri).then((gltf) => {
        if (token !== loadToken || disposed) { disposeOwnedSubtree(gltf.scene, shared); return; }
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const scale = 1.95 / Math.max(0.01, size.y);
        root.scale.setScalar(scale);
        const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale);
        root.position.set(-center.x, -box.min.y * scale - 0.92, -center.z);
        root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        modelSlot.add(root);
        currentGltf = root;

        if (gltf.animations?.length) {
          mixer = new THREE.AnimationMixer(root);
          for (const clip of gltf.animations) gltfActions[clip.name] = mixer.clipAction(clip);
          playGltfClip('idle', false);
        }
      }).catch(() => mountPortraitPlate(plateUri, depthUri, token));
    } else {
      mountPortraitPlate(plateUri, depthUri, token);
    }
  }

  function startRingWave() {
    ringWave = { t: 0, fired: false };
    bellSwing = 1.0;
    triggerPetalShower();
  }

  function triggerAashirvad() {
    if (disposed) return;
    startRingWave();
    burstSparkles(0, 0.14, 0.35);
    if (currentGltf) playGltfClip('bless_abhaya', true);
    if (typeof callbacks.onAashirvad === 'function' && currentDeity) callbacks.onAashirvad(currentDeity);
  }

  function playAarti() {
    if (disposed) return Promise.resolve(false);
    setDiyaLit(true);
    bellSwing = 1.0;
    triggerPetalShower();
    burstSparkles(0, 0.1, 0.65);
    return new Promise((resolve) => {
      aartiSeq = { t: 0, dur: 3.0, waveFired: false, resolve };
    });
  }

  function playOffering(offering) {
    if (disposed || offerSeq) return Promise.resolve(false);
    clearSlot(offeringSlot);
    currentOffering = buildOffering3D(offering.iconKey, shared);
    currentOffering.position.set(0, -0.35, 0.35);
    currentOffering.scale.setScalar(0.5);
    offeringSlot.add(currentOffering);
    burstSparkles(0.06, -0.78, 0.72);
    bellSwing = 0.85;

    if (currentGltf) {
      if (currentProfile === 'PLAYFUL_LEELA' && !playGltfClip('playful_leela', true)) {
        playGltfClip('accept_offering', true);
      } else if (currentProfile !== 'PLAYFUL_LEELA') {
        playGltfClip('bless_abhaya', true) || playGltfClip('accept_offering', true);
      }
    }

    return new Promise((resolve) => {
      offerSeq = {
        t: 0,
        profile: currentProfile,
        reverent: offering.kind === 'reverent' || currentProfile !== 'PLAYFUL_LEELA',
        acceptedFired: false,
        waveFired: false,
        resolve,
      };
    });
  }

  function reactEditorEvent(kind) {
    if (disposed || offerSeq || reducedMotion) return;
    if (kind === 'editorChanged' || kind === 'fileSaved') {
      glanceEditorTimer = 1.6;
    } else if (kind === 'buildSucceeded') {
      startRingWave();
      burstSparkles(0, 0.14, 0.35);
      if (currentGltf) playGltfClip('bless_abhaya', true);
      if (typeof callbacks.onAashirvad === 'function' && currentDeity) callbacks.onAashirvad(currentDeity);
    }
  }

  function greetVahan() {
    bellSwing = 0.7;
    burstSparkles(-0.62, -0.60, 0.25);
  }

  function setDiyaLit(lit) {
    diyaLit = Boolean(lit);
    diya.flameGroup.visible = diyaLit;
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag);
  }

  function setGazeTarget(nx, ny, source = 'mouse') {
    gazeSource = source;
    if (source !== 'random') {
      pointerX = Math.max(-1, Math.min(1, nx));
      pointerY = Math.max(-1, Math.min(1, ny));
    }
  }

  function animate() {
    if (disposed || paused) return;
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const elapsed = timer.getElapsed();
    if (mixer) mixer.update(dt);

    // Warm flickering brass diya (orbits 3 clockwise circles during Perform Aarti!)
    if (aartiSeq) {
      aartiSeq.t += dt;
      const p = Math.min(1, aartiSeq.t / aartiSeq.dur);
      const ang = -p * Math.PI * 6; // 3 smooth clockwise circles
      const env = Math.sin(p * Math.PI);
      const tx = THREE.MathUtils.lerp(-1.06, Math.cos(ang) * 0.72, Math.min(1, env * 2.2));
      const ty = THREE.MathUtils.lerp(-0.94, 0.08 + Math.sin(ang) * 0.62, Math.min(1, env * 2.2));
      const tz = THREE.MathUtils.lerp(0.72, 1.02, Math.min(1, env * 2.2));
      diya.group.position.set(tx, ty, tz);
      diya.group.scale.setScalar(0.88 + env * 0.22);
      diyaLight.position.set(tx, ty + 0.18, tz + 0.25);
      if (p >= 0.45 && !aartiSeq.waveFired) {
        aartiSeq.waveFired = true;
        startRingWave();
        burstSparkles(0, 0.12, 0.45);
      }
      if (p >= 1) {
        diya.group.position.set(-1.06, -0.94, 0.72);
        diya.group.scale.setScalar(0.88);
        diyaLight.position.set(-1.05, -0.58, 1.15);
        const done = aartiSeq.resolve;
        aartiSeq = null;
        done(true);
      }
    }
    if (diyaLit) {
      const fl = 1 + Math.sin(elapsed * 9.5) * 0.08 + Math.sin(elapsed * 15.2) * 0.04;
      diya.flameGroup.scale.set(0.96 + fl * 0.04, fl, 0.96 + fl * 0.04);
      diya.flameGroup.rotation.z = Math.sin(elapsed * 6.5) * 0.07;
      diyaLight.intensity = 0.62 + Math.sin(elapsed * 8.2) * 0.16 + (offerSeq || aartiSeq ? 0.42 : 0);
    } else {
      diyaLight.intensity = 0;
    }

    // Gentle brass temple bell sway
    bellSwing = Math.max(0, bellSwing - dt * 0.45);
    const bellAmp = (reducedMotion ? 0 : 0.025) + bellSwing * 0.16;
    frame.bells.forEach((b, i) => { b.rotation.z = Math.sin(elapsed * 3.8 + i * 1.4) * bellAmp; });

    // 3-source subtle parallax gaze (mouse -> typing cursor -> gentle random)
    if (gazeSource === 'random' && elapsed >= randomGaze.nextAt) {
      randomGaze.x = (Math.random() - 0.38) * 0.8;
      randomGaze.y = (Math.random() - 0.5) * 0.45;
      randomGaze.nextAt = elapsed + 3.5 + Math.random() * 3.5;
    }
    const gx = gazeSource === 'random' ? randomGaze.x : pointerX;
    const gy = gazeSource === 'random' ? randomGaze.y : pointerY;

    let tRotY = gx * 0.14;
    let tRotX = gy * 0.075;
    let tLift = reducedMotion ? 0 : Math.sin(elapsed * 1.5) * 0.014;
    let tAura = 0;

    if (glanceEditorTimer > 0) {
      glanceEditorTimer = Math.max(0, glanceEditorTimer - dt);
      tRotY = 0.10 * Math.sin((glanceEditorTimer / 1.6) * Math.PI);
    }

    if (offerSeq) {
      offerSeq.t += dt;
      const t = offerSeq.t;
      if (currentOffering) {
        if (t < 0.65) {
          const u = 1 - Math.pow(1 - t / 0.65, 3);
          currentOffering.position.set(0, THREE.MathUtils.lerp(-0.35, 0.04, u), THREE.MathUtils.lerp(0.35, 0, u));
          currentOffering.scale.setScalar(THREE.MathUtils.lerp(0.45, 1.06, u));
        } else if (t < 2.0) {
          currentOffering.position.set(0, 0.04 + Math.sin(elapsed * 3) * 0.012, 0);
          currentOffering.rotation.y = elapsed * 0.9;
        } else if (t < 2.9) {
          const u = (t - 2.0) / 0.9;
          currentOffering.position.set(0, 0.04 + u * (offerSeq.reverent ? 0.18 : 0.48), -u * 0.35);
          currentOffering.scale.setScalar(Math.max(0.01, (1 - u * 0.92) * 1.06));
        }
      }
      if (t >= 1.4 && !offerSeq.waveFired) {
        offerSeq.waveFired = true;
        startRingWave();
        burstSparkles(0, 0.12, 0.35);
      }
      tAura = Math.max(tAura, Math.sin(Math.min(1, t / 2.8) * Math.PI) * 0.28);
      if (offerSeq.profile === 'PLAYFUL_LEELA' && t >= 1.1 && t < 1.9) {
        tLift += Math.sin(((t - 1.1) / 0.8) * Math.PI) * 0.032;
      }
      if (t >= 2.85 && !offerSeq.acceptedFired) {
        offerSeq.acceptedFired = true;
        if (typeof callbacks.onOfferingAccepted === 'function') callbacks.onOfferingAccepted();
      }
      if (t >= 3.2) {
        clearSlot(offeringSlot);
        currentOffering = null;
        const done = offerSeq.resolve;
        offerSeq = null;
        done(true);
      }
    }

    if (aartiSeq) {
      tAura = Math.max(tAura, Math.sin(Math.min(1, aartiSeq.t / aartiSeq.dur) * Math.PI) * 0.42);
    }
    damp.rotY = THREE.MathUtils.damp(damp.rotY, tRotY, 9, dt);
    damp.rotX = THREE.MathUtils.damp(damp.rotX, tRotX, 9, dt);
    damp.liftY = THREE.MathUtils.damp(damp.liftY, tLift, 6, dt);
    damp.aura = THREE.MathUtils.damp(damp.aura, tAura, 5, dt);

    modelSlot.rotation.set(damp.rotX, damp.rotY, 0);
    modelSlot.position.y = damp.liftY;
    shared.mat.auraPulse.opacity = damp.aura;

    // Drive live GLSL depth-relief uniforms (breathing, parallax gaze, diya speculars, golden blessing sweep)
    if (currentReliefMat) {
      currentReliefMat.uniforms.uTime.value = elapsed;
      currentReliefMat.uniforms.uMotion.value = reducedMotion ? 0.0 : 1.0;
      currentReliefMat.uniforms.uDiya.value = diyaLit ? (0.78 + Math.sin(elapsed * 8.2) * 0.22) : 0.0;
      currentReliefMat.uniforms.uBless.value = damp.aura * 3.2;
      currentReliefMat.uniforms.uGaze.value.x = THREE.MathUtils.damp(currentReliefMat.uniforms.uGaze.value.x, gx, 6, dt);
      currentReliefMat.uniforms.uGaze.value.y = THREE.MathUtils.damp(currentReliefMat.uniforms.uGaze.value.y, -gy, 6, dt);
    }

    // Rising ambient temple dust motes
    if (!reducedMotion) {
      for (let i = 0; i < dust.count; i++) {
        dust.pos[i * 3 + 1] += dust.speed[i] * dt;
        dust.pos[i * 3] += Math.sin(elapsed * 0.9 + i) * 0.025 * dt;
        if (dust.pos[i * 3 + 1] > 1.15) dust.pos[i * 3 + 1] = -0.88;
      }
      dust.geo.attributes.position.needsUpdate = true;
    }

    // Falling marigold petals during blessing/offering
    for (const p of petals.items) {
      if (!p.active) continue;
      p.life += dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.x += (p.vx + Math.sin(elapsed * 3.2 + p.rot) * 0.08) * dt;
      p.mesh.rotation.z += p.rot * dt;
      p.mesh.rotation.x += p.rot * 0.6 * dt;
      if (p.mesh.position.y < -1.05 || p.life > 3.5) { p.active = false; p.mesh.visible = false; }
    }

    // Expanding concentric golden blessing wave (small -> wide) synced with editor file blink!
    if (ringWave) {
      ringWave.t += dt;
      const p = Math.min(1, ringWave.t / 1.05);
      const ease = 1 - Math.pow(1 - p, 2);
      ringInner.scale.setScalar(0.35 + ease * 3.1);
      ringOuter.scale.setScalar(0.25 + ease * 3.6);
      shared.mat.ringGlow.opacity = (1 - p) * 0.90;
      if (p >= 0.30 && !ringWave.fired) {
        ringWave.fired = true;
        if (typeof callbacks.onRingWave === 'function') callbacks.onRingWave(currentDeity);
      }
      if (p >= 1) { ringWave = null; shared.mat.ringGlow.opacity = 0; }
    } else {
      shared.mat.ringGlow.opacity = 0;
    }

    if (sparkles.active) {
      sparkles.life += dt;
      for (let i = 0; i < sparkles.count; i++) {
        sparkles.pos[i * 3] += sparkles.vel[i * 3] * dt;
        sparkles.pos[i * 3 + 1] += sparkles.vel[i * 3 + 1] * dt;
        sparkles.pos[i * 3 + 2] += sparkles.vel[i * 3 + 2] * dt;
      }
      sparkles.geo.attributes.position.needsUpdate = true;
      sparkles.mat.opacity = Math.max(0, 1 - sparkles.life / 1.2);
      if (sparkles.life >= 1.2) sparkles.active = false;
    }

    composer.render();
  }

  renderer.setAnimationLoop(animate);

  return {
    setDeity,
    playOffering,
    playAarti,
    triggerAashirvad,
    reactEditorEvent,
    greetVahan,
    setDiyaLit,
    setReducedMotion,
    setGazeTarget,
    setPointer: (nx, ny) => setGazeTarget(nx, ny, 'mouse'),
    pause() { paused = true; renderer.setAnimationLoop(null); },
    resume() { if (!disposed && paused) { paused = false; renderer.setAnimationLoop(animate); } },
    isBusy: () => Boolean(offerSeq),
    dispose() {
      if (disposed) return;
      disposed = true;
      loadToken++;
      cancelOfferingSeq();
      renderer.setAnimationLoop(null);
      if (resizeObs) resizeObs.disconnect();
      clearSlot(modelSlot);
      if (backdropMat.map) backdropMat.map.dispose();
      backdropMat.dispose();
      backdropMesh.geometry.dispose();
      ringInner.geometry.dispose();
      ringOuter.geometry.dispose();
      sparkles.geo.dispose();
      sparkles.mat.dispose();
      dust.geo.dispose();
      dust.mat.dispose();
      shared.dispose();
      dracoLoader.dispose();
      composer.dispose();
      composerTarget.dispose();
      envRT.dispose();
      pmrem.dispose();
      timer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
}
