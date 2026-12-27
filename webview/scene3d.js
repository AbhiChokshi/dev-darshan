// Real-time Three.js r188 sculpted 3D stage for Dev Darshan (Sanatan Mandir).
// Features: procedural PBR canvas maps (clay/zari/brass/gold), articulated 2/4-arm hand & mudra rigs,
// strict PLAYFUL_LEELA / MATA_GRACE / SERENE_BLESSING animations, Draco + Meshopt GLTFLoader,
// selective HDR UnrealBloomPass (halo, diya flame, aashirvad mandala), shared asset caching & clean pause/dispose.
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

const GOLD = 0xf4c430;
const BRASS = 0xd99b26;
const DARK_BROWN = 0x241610;
const EYE_WHITE = 0xfefcf8;

// Guard against any Mata / Devi ever triggering PLAYFUL_LEELA winking or side-glances.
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

// Seeded tiny PRNG for deterministic handcrafted surface textures (no frame jitter, instant load).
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

  // 1. Matte clay skin bump & roughness maps (tactile sculpted clay, never shiny plastic)
  const [cbC, cb] = makeCanvas(128, 128);
  const [crC, cr] = makeCanvas(128, 128);
  const r1 = lcg(108);
  cb.fillStyle = '#808080';
  cb.fillRect(0, 0, 128, 128);
  cr.fillStyle = '#b4b4b4';
  cr.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const x = r1() * 128, y = r1() * 128, rad = 1 + r1() * 3.2;
    const v = Math.floor(114 + r1() * 28);
    cb.fillStyle = `rgb(${v},${v},${v})`;
    cb.beginPath(); cb.arc(x, y, rad, 0, Math.PI * 2); cb.fill();
    const rv = Math.floor(165 + r1() * 40);
    cr.fillStyle = `rgb(${rv},${rv},${rv})`;
    cr.beginPath(); cr.arc(x, y, rad * 1.1, 0, Math.PI * 2); cr.fill();
  }

  // 2. Silk zari weave (warm muted silk base + antique gold border band multiplied by garment color — never blows out!)
  const [zmC, zm] = makeCanvas(128, 128);
  const [zrC, zr] = makeCanvas(128, 128);
  zm.fillStyle = '#d8d0c2';
  zm.fillRect(0, 0, 128, 128);
  zr.fillStyle = '#c8c8c8';
  zr.fillRect(0, 0, 128, 128);
  zm.strokeStyle = 'rgba(218, 175, 55, 0.34)';
  zm.lineWidth = 1.4;
  zr.strokeStyle = '#6c6c6c';
  zr.lineWidth = 1.4;
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      zm.beginPath(); zm.moveTo(x + 8, y); zm.lineTo(x + 16, y + 8); zm.lineTo(x + 8, y + 16); zm.lineTo(x, y + 8); zm.closePath(); zm.stroke();
      zr.beginPath(); zr.moveTo(x + 8, y); zr.lineTo(x + 16, y + 8); zr.lineTo(x + 8, y + 16); zr.lineTo(x, y + 8); zr.closePath(); zr.stroke();
    }
  }
  zm.fillStyle = 'rgba(207, 160, 38, 0.52)';
  zm.fillRect(0, 114, 128, 14);
  zr.fillStyle = '#525252';
  zr.fillRect(0, 114, 128, 14);

  // 3. Hammered brass dimples (thali, diya, kalash, bells)
  const [bbC, bb] = makeCanvas(128, 128);
  const [brC, br] = makeCanvas(128, 128);
  const r2 = lcg(216);
  bb.fillStyle = '#828282'; bb.fillRect(0, 0, 128, 128);
  br.fillStyle = '#4f4f4f'; br.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    const x = r2() * 128, y = r2() * 128, rad = 4 + r2() * 7;
    const g = bb.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, '#5a5a5a'); g.addColorStop(1, '#9a9a9a');
    bb.fillStyle = g; bb.beginPath(); bb.arc(x, y, rad, 0, Math.PI * 2); bb.fill();
    const rv = Math.floor(60 + r2() * 48);
    br.fillStyle = `rgb(${rv},${rv},${rv})`;
    br.beginPath(); br.arc(x, y, rad * 0.85, 0, Math.PI * 2); br.fill();
  }

  // 4. Brushed gold linear grain (crowns, armlets, bangles)
  const [gbC, gb] = makeCanvas(128, 128);
  const [grC, gr] = makeCanvas(128, 128);
  const r3 = lcg(324);
  gb.fillStyle = '#808080'; gb.fillRect(0, 0, 128, 128);
  gr.fillStyle = '#484848'; gr.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y++) {
    const v = Math.floor(110 + r3() * 38);
    gb.fillStyle = `rgb(${v},${v},${v})`; gb.fillRect(0, y, 128, 1);
    const rv = Math.floor(54 + r3() * 38);
    gr.fillStyle = `rgb(${rv},${rv},${rv})`; gr.fillRect(0, y, 128, 1);
  }

  const clayBump = trackTex(cbC, false, 2);
  const clayRough = trackTex(crC, false, 2);
  const zariMap = trackTex(zmC, true, 2);
  const zariRough = trackTex(zrC, false, 2);
  const brassBump = trackTex(bbC, false, 2);
  const brassRough = trackTex(brC, false, 2);
  const goldBump = trackTex(gbC, false, 2);
  const goldRough = trackTex(grC, false, 2);

  // Shared base geometries (reused across all 56 deity switches — zero per-switch churn!)
  const geo = {
    sphereUnit: new THREE.SphereGeometry(1, 18, 14),
    sphereLow: new THREE.SphereGeometry(1, 12, 10),
    palm: new RoundedBoxGeometry(0.115, 0.135, 0.048, 3, 0.022),
    upperArm: new THREE.CapsuleGeometry(0.068, 0.24, 6, 12),
    foreArm: new THREE.CapsuleGeometry(0.056, 0.22, 6, 12),
    finger: new THREE.CapsuleGeometry(0.014, 0.068, 4, 8),
    thumb: new THREE.CapsuleGeometry(0.016, 0.052, 4, 8),
    armlet: new THREE.TorusGeometry(0.072, 0.013, 8, 16),
    bangle: new THREE.TorusGeometry(0.062, 0.012, 8, 16),
    eyeCatch1: new THREE.SphereGeometry(0.016, 8, 6),
    eyeCatch2: new THREE.SphereGeometry(0.008, 6, 6),
    blush: new THREE.CircleGeometry(0.066, 14),
    petal: new THREE.SphereGeometry(0.18, 12, 10),
    rubyGem: new THREE.OctahedronGeometry(0.052),
  };

  // Shared invariant materials
  const mat = {
    eyeWhite: new THREE.MeshPhysicalMaterial({ color: EYE_WHITE, roughness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.1 }),
    eyeIris: new THREE.MeshPhysicalMaterial({ color: DARK_BROWN, roughness: 0.12, clearcoat: 0.9 }),
    eyeIrisWide: new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.12, clearcoat: 0.9 }),
    eyeCatch: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    lash: new THREE.MeshBasicMaterial({ color: 0x2b1810 }),
    brass: new THREE.MeshPhysicalMaterial({ color: 0xb8841e, metalness: 0.78, roughness: 0.38, bumpMap: brassBump, bumpScale: 0.008, roughnessMap: brassRough }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xcfa026, metalness: 0.78, roughness: 0.34, bumpMap: goldBump, bumpScale: 0.005, roughnessMap: goldRough, clearcoat: 0.18 }),
    silver: new THREE.MeshPhysicalMaterial({ color: 0xb8c4d4, metalness: 0.76, roughness: 0.34, bumpMap: goldBump, bumpScale: 0.004 }),
    ruby: new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.16, metalness: 0.15, clearcoat: 0.85 }),
    emerald: new THREE.MeshPhysicalMaterial({ color: 0x047857, roughness: 0.18, metalness: 0.15, clearcoat: 0.85 }),
    wood: new THREE.MeshPhysicalMaterial({ color: 0x7c3e18, roughness: 0.68, bumpMap: clayBump, bumpScale: 0.006 }),
    clay: new THREE.MeshPhysicalMaterial({ color: 0xb44619, roughness: 0.70, bumpMap: clayBump, bumpScale: 0.008 }),
    ivory: new THREE.MeshPhysicalMaterial({ color: 0xefe7d6, roughness: 0.44, clearcoat: 0.12 }),
    leafGreen: new THREE.MeshPhysicalMaterial({ color: 0x16a34a, roughness: 0.50, clearcoat: 0.15 }),
    darkLeaf: new THREE.MeshPhysicalMaterial({ color: 0x14532d, roughness: 0.56 }),
    lotusPink: new THREE.MeshPhysicalMaterial({ color: 0xd95884, roughness: 0.50, clearcoat: 0.12 }),
    lotusLight: new THREE.MeshPhysicalMaterial({ color: 0xea8bab, roughness: 0.48, clearcoat: 0.14 }),
    lotusWhite: new THREE.MeshPhysicalMaterial({ color: 0xe5dfd5, roughness: 0.48, clearcoat: 0.12 }),
    lotusBlue: new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.46, clearcoat: 0.18 }),
    darkHair: new THREE.MeshPhysicalMaterial({ color: 0x1d161d, roughness: 0.76, bumpMap: goldBump, bumpScale: 0.005 }),
    whiteBeard: new THREE.MeshPhysicalMaterial({ color: 0xddd6c9, roughness: 0.82, bumpMap: clayBump, bumpScale: 0.006 }),
    // Selective HDR emissive materials (> 1.38 threshold so ONLY diya flame, halo & expanding ring glow subtly!)
    flameOuter: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf59e0b).multiplyScalar(1.48), toneMapped: false, transparent: true, opacity: 0.92 }),
    flameInner: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff3c4).multiplyScalar(1.88), toneMapped: false }),
    haloGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc845).multiplyScalar(1.22), toneMapped: false }),
    mandalaGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd54f).multiplyScalar(1.62), toneMapped: false, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
  };

  return {
    textures,
    geo,
    mat,
    clayBump,
    clayRough,
    zariMap,
    zariRough,
    brassBump,
    brassRough,
    goldBump,
    goldRough,
    makeSkinMat(hex) {
      return new THREE.MeshPhysicalMaterial({
        color: hex,
        roughness: 0.62,
        metalness: 0.0,
        clearcoat: 0.12,
        clearcoatRoughness: 0.58,
        diffuseRoughness: 0.42,
        bumpMap: clayBump,
        bumpScale: 0.0045,
        roughnessMap: clayRough,
      });
    },
    makeGarmentMat(hex, trimHex) {
      return new THREE.MeshPhysicalMaterial({
        color: hex,
        map: zariMap,
        roughness: 0.66,
        metalness: 0.04,
        roughnessMap: zariRough,
        sheen: 0.55,
        sheenColor: new THREE.Color(trimHex || GOLD),
        sheenRoughness: 0.55,
      });
    },
    makeGoldMat(hex = 0xcfa026) {
      return new THREE.MeshPhysicalMaterial({
        color: hex,
        metalness: 0.78,
        roughness: 0.34,
        bumpMap: goldBump,
        bumpScale: 0.004,
        roughnessMap: goldRough,
      });
    },
    dispose() {
      for (const g of Object.values(geo)) g.dispose();
      for (const m of Object.values(mat)) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}

// Mark a subtree's meshes so disposePerDeity leaves shared geometries/materials/textures untouched.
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
      m.dispose();
    }
  });
}

function makeBackdropTexture(bgTop, bgBot, aura) {
  const [canvas, ctx] = makeCanvas(512, 384);
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#14080f');
  g.addColorStop(0.28, bgTop || '#2e1022');
  g.addColorStop(1, bgBot || '#4e1928');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 384);

  // Subtle divine sunburst rays radiating behind the sanctum deity
  ctx.save();
  ctx.translate(264, 152);
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    ctx.fillStyle = 'rgba(255, 210, 95, 0.055)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -240);
    ctx.lineTo(10, -240);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Warm sacred sanctum halo glow behind deity (rich & deep, never washed out)
  const rg = ctx.createRadialGradient(264, 152, 16, 264, 152, 195);
  rg.addColorStop(0, `${aura || '#ffca4b'}48`);
  rg.addColorStop(0.42, `${aura || '#ffca4b'}1a`);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 384);

  // Deep temple vignette for strong godly contrast
  const vig = ctx.createRadialGradient(256, 192, 95, 256, 192, 320);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8, 3, 6, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 512, 384);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildLotusPedestal(shared) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0, -0.18), new THREE.Vector2(0.84, -0.18), new THREE.Vector2(0.88, -0.10),
      new THREE.Vector2(0.76, -0.02), new THREE.Vector2(0.68, 0.02), new THREE.Vector2(0, 0.02),
    ], 32),
    shared.mat.brass,
  );
  base.receiveShadow = true; base.castShadow = true;
  group.add(base);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const p = new THREE.Mesh(shared.geo.petal, shared.mat.lotusPink);
    p.scale.set(0.82, 0.42, 1.45);
    p.position.set(Math.sin(a) * 0.62, 0.02, Math.cos(a) * 0.62);
    p.rotation.set(0.28, a, 0);
    group.add(p);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const p = new THREE.Mesh(shared.geo.petal, shared.mat.lotusLight);
    p.scale.set(0.72, 0.38, 1.18);
    p.position.set(Math.sin(a) * 0.45, 0.08, Math.cos(a) * 0.45);
    p.rotation.set(0.42, a, 0);
    group.add(p);
  }
  return group;
}

function buildBrassThali(shared) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.30, 0), new THREE.Vector2(0.36, 0.03),
      new THREE.Vector2(0.41, 0.068), new THREE.Vector2(0.39, 0.074), new THREE.Vector2(0.32, 0.022),
      new THREE.Vector2(0, 0.018),
    ], 36),
    shared.mat.brass,
  );
  plate.receiveShadow = true; plate.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.398, 0.012, 8, 36), shared.mat.gold);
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
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.050, 0.155, 12), shared.mat.flameOuter);
  outer.position.y = 0.058;
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.092, 10), shared.mat.flameInner);
  inner.position.y = 0.042;
  flameGroup.add(outer, inner);
  g.add(bowl, rim, flameGroup);
  return { group: g, flameGroup };
}

function buildEyeRig(skinMat, shared, isWideJoy = false) {
  const root = new THREE.Group();
  const irisMat = isWideJoy ? shared.mat.eyeIrisWide : shared.mat.eyeIris;
  const makeEye = (side) => {
    const g = new THREE.Group();
    const rx = isWideJoy ? 0.104 : 0.088;
    const ry = isWideJoy ? 0.104 : 0.092;
    g.position.set(side * 0.142, 0.032, 0.342);
    g.rotation.y = side * 0.28;

    const sclera = new THREE.Mesh(shared.geo.sphereUnit, shared.mat.eyeWhite);
    sclera.scale.set(rx, ry, rx * 0.58);
    g.add(sclera);

    if (isWideJoy) {
      const redRing = new THREE.Mesh(new THREE.TorusGeometry(rx * 0.94, 0.011, 8, 24), shared.mat.ruby);
      redRing.position.z = 0.018;
      g.add(redRing);
    }

    const pupilPivot = new THREE.Group();
    pupilPivot.position.set(0, -0.004, rx * 0.50);
    const iris = new THREE.Mesh(shared.geo.sphereLow, irisMat);
    iris.scale.set(isWideJoy ? 0.056 : 0.050, isWideJoy ? 0.058 : 0.052, 0.024);
    const c1 = new THREE.Mesh(shared.geo.eyeCatch1, shared.mat.eyeCatch);
    c1.position.set(-0.018, 0.02, 0.022);
    const c2 = new THREE.Mesh(shared.geo.eyeCatch2, shared.mat.eyeCatch);
    c2.position.set(0.018, -0.016, 0.021);
    pupilPivot.add(iris, c1, c2);
    g.add(pupilPivot);

    // Skin-toned upper eyelid shell rotates from -1.16 (open) to +1.50 (fully closed!)
    const lidPivot = new THREE.Group();
    const lidGeo = new THREE.SphereGeometry(rx * 1.13, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.58);
    const lidMesh = new THREE.Mesh(lidGeo, skinMat);
    lidMesh.scale.set(1.04, (ry / rx) * 1.06, 0.72);
    lidPivot.rotation.x = -1.16;
    lidPivot.add(lidMesh);
    g.add(lidPivot);

    const arc = new THREE.Mesh(new THREE.TorusGeometry(rx * 0.78, 0.010, 6, 14, Math.PI * 0.85), shared.mat.lash);
    arc.rotation.z = Math.PI * 1.075;
    arc.position.set(0, -0.008, rx * 0.86);
    arc.visible = false;
    g.add(arc);

    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.011, 6, 12, Math.PI * 0.62), shared.mat.lash);
    brow.position.set(0, 0.056, 0.044);
    brow.rotation.z = Math.PI * 0.19;
    g.add(brow);

    root.add(g);
    return { g, pupilPivot, lidPivot, arc };
  };

  const left = makeEye(-1);
  const right = makeEye(1);
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.24, depthWrite: false });
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(shared.geo.blush, blushMat);
    b.scale.set(1.22, 0.72, 1);
    b.position.set(s * 0.225, -0.072, 0.340);
    b.rotation.y = s * 0.50;
    root.add(b);
  }
  return { root, left, right, blushMat };
}

// Iconographic attribute mesh factory — every deity holds its authentic emblem(s).
function buildAttributeMesh(attr, shared) {
  const g = new THREE.Group();
  const gold = shared.mat.gold;
  switch (attr) {
    case 'trishul': {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.86, 8), gold);
      s.position.y = 0.26; g.add(s);
      const mid = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.16, 8), gold);
      mid.position.y = 0.72; g.add(mid);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), gold);
      arc.rotation.z = Math.PI; arc.position.y = 0.60; g.add(arc);
      for (const sd of [-1, 1]) {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.10, 8), gold);
        t.position.set(sd * 0.08, 0.64, 0); g.add(t);
      }
      break;
    }
    case 'damaru': {
      const d = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, -0.07), new THREE.Vector2(0.055, -0.07), new THREE.Vector2(0.018, 0), new THREE.Vector2(0.055, 0.07), new THREE.Vector2(0, 0.07)], 14), shared.mat.wood);
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.008, 6, 12), gold);
      b.rotation.x = Math.PI / 2; g.add(d, b);
      break;
    }
    case 'chakra': {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 20), gold);
      g.add(rim);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.18, 0.01), gold);
        sp.rotation.z = a; g.add(sp);
      }
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), shared.mat.flameOuter);
      g.add(flame);
      break;
    }
    case 'shankh': {
      const con = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 12), shared.mat.lotusWhite);
      con.rotation.z = -0.5; g.add(con);
      break;
    }
    case 'gada': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.62, 8), gold);
      shaft.position.y = 0.18; g.add(shaft);
      const head = new THREE.Mesh(shared.geo.sphereLow, gold);
      head.scale.setScalar(0.088); head.position.y = 0.50; g.add(head);
      break;
    }
    case 'vel': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.88, 8), gold);
      shaft.position.y = 0.28; g.add(shaft);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 4), gold);
      blade.scale.set(1, 1, 0.3); blade.position.y = 0.78; g.add(blade);
      break;
    }
    case 'lotus':
    case 'lotus-white':
    case 'lotus-blue':
    case 'lotus-garland': {
      const mat = attr === 'lotus-white' ? shared.mat.lotusWhite : attr === 'lotus-blue' ? shared.mat.lotusBlue : shared.mat.lotusPink;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(shared.geo.petal, mat);
        p.scale.set(0.28, 0.22, 0.55);
        p.position.set(Math.sin(a) * 0.06, 0.08, Math.cos(a) * 0.06);
        p.rotation.set(0.45, a, 0);
        g.add(p);
      }
      const core = new THREE.Mesh(shared.geo.sphereLow, gold);
      core.scale.setScalar(0.032); core.position.y = 0.10; g.add(core);
      break;
    }
    case 'bow': {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 8, 24, Math.PI * 0.85), gold);
      bow.rotation.z = -Math.PI * 0.42; bow.position.y = 0.22; g.add(bow);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.78, 6), shared.mat.lotusWhite);
      str.position.set(0.11, 0.22, 0); g.add(str);
      break;
    }
    case 'flute': {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 10), gold);
      fl.rotation.z = Math.PI / 2 - 0.16; g.add(fl);
      break;
    }
    case 'veena': {
      const body = new THREE.Mesh(shared.geo.sphereLow, shared.mat.wood);
      body.scale.setScalar(0.13); body.position.set(-0.08, -0.06, 0.04); g.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.018, 0.68, 8), gold);
      neck.rotation.z = 0.45; neck.position.set(0.08, 0.14, 0.06); g.add(neck);
      const gourd = new THREE.Mesh(shared.geo.sphereLow, gold);
      gourd.scale.setScalar(0.075); gourd.position.set(0.22, 0.36, 0.06); g.add(gourd);
      break;
    }
    case 'book': {
      const bk = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.042, 0.11, 2, 0.008), shared.mat.ivory);
      g.add(bk);
      const bind = new THREE.Mesh(new THREE.BoxGeometry(0.164, 0.046, 0.022), shared.mat.ruby);
      g.add(bind);
      break;
    }
    case 'kamandalu':
    case 'kalash':
    case 'nidhi-kalash':
    case 'annapatra': {
      const mat = attr === 'kamandalu' ? shared.mat.brass : gold;
      const pot = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0, 0), new THREE.Vector2(0.065, 0), new THREE.Vector2(0.095, 0.055),
        new THREE.Vector2(0.055, 0.12), new THREE.Vector2(0.072, 0.145), new THREE.Vector2(0.045, 0.145), new THREE.Vector2(0, 0.08),
      ], 16), mat);
      g.add(pot);
      if (attr === 'kalash' || attr === 'nidhi-kalash') {
        const coco = new THREE.Mesh(shared.geo.sphereLow, shared.mat.leafGreen);
        coco.scale.setScalar(0.046); coco.position.y = 0.17; g.add(coco);
      }
      break;
    }
    case 'modak-bowl': {
      const b = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.08, 0.02), new THREE.Vector2(0.10, 0.06), new THREE.Vector2(0, 0.05)], 14), shared.mat.brass);
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.095, 10), shared.mat.ivory);
      m.position.y = 0.09; g.add(b, m);
      break;
    }
    case 'mala': {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 6, 16), shared.mat.wood);
      g.add(m);
      break;
    }
    case 'bell': {
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.11, 14), shared.mat.brass);
      b.position.y = 0.04; g.add(b);
      break;
    }
    case 'hala':
    case 'danda':
    case 'parashu':
    case 'umbrella':
    case 'flag': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.82, 8), attr === 'danda' ? shared.mat.silver : gold);
      shaft.position.y = 0.25; g.add(shaft);
      if (attr === 'hala') {
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 6, 12, Math.PI * 0.7), gold);
        hook.position.set(0.07, 0.62, 0); g.add(hook);
      } else if (attr === 'parashu') {
        const axe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.018, 12, 1, false, 0, Math.PI), shared.mat.silver);
        axe.rotation.z = Math.PI / 2; axe.position.set(0.06, 0.60, 0); g.add(axe);
      } else if (attr === 'umbrella') {
        const top = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.10, 14), shared.mat.ivory);
        top.position.y = 0.66; g.add(top);
      } else if (attr === 'flag') {
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.12), shared.mat.flameOuter);
        fl.position.set(0.10, 0.58, 0); g.add(fl);
      }
      break;
    }
    case 'vajra':
    case 'pasha':
    case 'ankusha':
    case 'scale':
    case 'plumb-bob':
    case 'sword':
    case 'sruk':
    case 'ladle': {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 8), gold);
      rod.position.y = 0.12; g.add(rod);
      const tip = new THREE.Mesh(attr === 'pasha' ? new THREE.TorusGeometry(0.065, 0.010, 6, 14) : new THREE.OctahedronGeometry(0.045), gold);
      tip.position.y = 0.30; g.add(tip);
      break;
    }
    case 'diya': {
      const d = buildDiyaMesh(shared); d.group.scale.setScalar(0.52); g.add(d.group);
      break;
    }
    case 'neem':
    case 'tulsi-sprig':
    case 'herb': {
      for (const [x, y, rz] of [[0, 0.09, 0], [-0.045, 0.05, 0.6], [0.045, 0.05, -0.6]]) {
        const lf = new THREE.Mesh(shared.geo.sphereLow, shared.mat.leafGreen);
        lf.scale.set(0.025, 0.065, 0.012); lf.position.set(x, y, 0); lf.rotation.z = rz; g.add(lf);
      }
      break;
    }
    case 'infant-skanda': {
      const fig = new THREE.Mesh(shared.geo.sphereLow, shared.mat.gold);
      fig.scale.set(0.06, 0.08, 0.05); fig.position.y = 0.08; g.add(fig);
      break;
    }
    case 'coin-stream': {
      for (let i = 0; i < 4; i++) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 10), gold);
        coin.rotation.x = Math.PI / 2; coin.position.set(0, -0.05 - i * 0.06, 0.02); g.add(coin);
      }
      break;
    }
    default:
      break;
  }
  return g;
}

// Articulated Arm & Hand Rig Factory (2-arm or 4-arm chaturbhuja silhouettes — zero handless busts!)
function buildDeityHands(spec, skinMat, goldMat, shared) {
  const isPuri = spec.poseStyle === 'puri';
  const makeArm = (side, slot) => {
    const isUpper = slot === 'upper';
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(
      side * (isUpper ? 0.37 : 0.42),
      isUpper ? 0.16 : 0.09,
      isUpper ? -0.06 : 0.12,
    );
    shoulderPivot.scale.setScalar(1.14);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.26, 0);

    const wristPivot = new THREE.Group();
    wristPivot.position.set(0, -0.24, 0);

    if (isPuri) {
      // Authentic Puri Daru-Brahma forward-extended sculpted arms holding lotus emblems
      const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 6, 12), skinMat);
      armMesh.rotation.x = Math.PI / 2;
      armMesh.position.set(0, -0.06, 0.22);
      shoulderPivot.add(armMesh);
      const handTip = new THREE.Group();
      handTip.position.set(0, -0.06, 0.42);
      shoulderPivot.add(handTip);
      const lotus = buildAttributeMesh('lotus', shared);
      lotus.scale.setScalar(0.85);
      handTip.add(lotus);
      return { side, slot, shoulderPivot, elbowPivot, wristPivot: handTip, thumb: null, fingers: [], attachSocket: handTip, restRot: { sx: 0, sy: side * 0.1, sz: side * 0.08, ex: 0, ez: 0, wx: 0, wy: 0, wz: 0 } };
    }

    const upperMesh = new THREE.Mesh(shared.geo.upperArm, skinMat);
    upperMesh.position.y = -0.13; upperMesh.castShadow = true;
    const armlet = new THREE.Mesh(shared.geo.armlet, goldMat);
    armlet.rotation.x = Math.PI / 2; armlet.position.y = -0.11;
    shoulderPivot.add(upperMesh, armlet);

    const foreMesh = new THREE.Mesh(shared.geo.foreArm, skinMat);
    foreMesh.position.y = -0.12; foreMesh.castShadow = true;
    const bangle = new THREE.Mesh(shared.geo.bangle, goldMat);
    bangle.rotation.x = Math.PI / 2; bangle.position.y = -0.20;
    elbowPivot.add(foreMesh, bangle);

    // Sculpted palm (RoundedBoxGeometry) + articulated thumb + 4 curved fingers
    const palm = new THREE.Mesh(shared.geo.palm, skinMat);
    palm.position.y = -0.055;
    wristPivot.add(palm);

    const thumb = new THREE.Mesh(shared.geo.thumb, skinMat);
    thumb.position.set(-side * 0.066, -0.050, 0.014);
    thumb.rotation.z = -side * 0.55;
    wristPivot.add(thumb);

    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(shared.geo.finger, skinMat);
      f.position.set(-0.042 + i * 0.028, -0.145, 0.008);
      wristPivot.add(f);
      fingers.push(f);
    }

    const attachSocket = new THREE.Group();
    attachSocket.position.set(0, -0.06, 0.055);
    wristPivot.add(attachSocket);

    elbowPivot.add(wristPivot);
    shoulderPivot.add(elbowPivot);

    const restRot = isUpper
      ? { sx: -0.28, sy: side * 0.14, sz: side * 0.88, ex: -1.15, ez: side * -0.45, wx: 0.35, wy: 0, wz: 0 }
      : { sx: -0.45, sy: side * -0.12, sz: side * 0.36, ex: -1.05, ez: side * -0.22, wx: 0.28, wy: 0, wz: 0 };
    shoulderPivot.rotation.set(restRot.sx, restRot.sy, restRot.sz);
    elbowPivot.rotation.set(restRot.ex, 0, restRot.ez);
    wristPivot.rotation.set(restRot.wx, restRot.wy, restRot.wz);

    return { side, slot, shoulderPivot, elbowPivot, wristPivot, thumb, fingers, attachSocket, restRot };
  };

  const arms = [];
  const root = new THREE.Group();
  const attrs = Array.isArray(spec.attributes) ? spec.attributes : [];

  if (spec.arms === 4) {
    const uR = makeArm(1, 'upper'), uL = makeArm(-1, 'upper');
    const lR = makeArm(1, 'lower'), lL = makeArm(-1, 'lower');
    arms.push(uR, uL, lR, lL);
    // Bind authentic emblems cleanly to hands (skipping mudra-only tokens)
    const propAttrs = attrs.filter((a) => !['abhaya', 'varada', 'hip', 'quiver', 'garland-vaijayanti', 'laddu-lift', 'lassi-lift'].includes(a));
    const slots = [uR, uL, lL, lR];
    propAttrs.slice(0, 4).forEach((attr, idx) => {
      if (slots[idx] && !(idx === 3 && (spec.poseStyle === 'abhaya' || spec.poseStyle === 'varada'))) {
        const em = buildAttributeMesh(attr, shared);
        em.scale.setScalar(0.95);
        slots[idx].attachSocket.add(em);
      }
    });
  } else {
    const rArm = makeArm(1, 'lower'), lArm = makeArm(-1, 'lower');
    arms.push(lArm, rArm);
    const propAttrs = attrs.filter((a) => !['abhaya', 'varada', 'quiver', 'garland-vaijayanti', 'laddu-lift', 'lassi-lift'].includes(a));
    if (propAttrs[0] && !isPuri) lArm.attachSocket.add(buildAttributeMesh(propAttrs[0], shared));
    if (propAttrs[1] && !isPuri && spec.poseStyle === 'dual-lotus') rArm.attachSocket.add(buildAttributeMesh(propAttrs[1], shared));
    if (propAttrs[1] && !isPuri && spec.poseStyle === 'annapatra') rArm.attachSocket.add(buildAttributeMesh(propAttrs[1], shared));
  }

  for (const a of arms) root.add(a.shoulderPivot);
  const rightBlessArm = arms.find((a) => a.side === 1 && a.slot === 'lower') || arms[arms.length - 1];
  return { root, arms, rightBlessArm, isPuri };
}

function buildCrown(crownStyle, goldMat, shared) {
  const g = new THREE.Group();
  if (crownStyle === 'jata-moon-ganga' || crownStyle === 'four-face-jata' || crownStyle === 'jata-ascetic') {
    const bun = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0), new THREE.Vector2(0.30, 0.14),
      new THREE.Vector2(0.20, 0.30), new THREE.Vector2(0.14, 0.42), new THREE.Vector2(0, 0.48),
    ], 22), shared.mat.darkHair);
    g.add(bun);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.022, 8, 26), shared.mat.clay);
    band.rotation.x = Math.PI / 2; band.position.y = 0.03; g.add(band);
    if (crownStyle === 'jata-moon-ganga') {
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 - i * 0.06, 0.032, 8, 22), shared.mat.darkHair);
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.11 + i * 0.11; g.add(ring);
      }
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 8, 18, Math.PI * 1.25), shared.mat.silver);
      moon.position.set(0.25, 0.24, 0.15); moon.rotation.z = -0.65; g.add(moon);
      const ganga = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.04, 0.46, 0.04), new THREE.Vector3(0.14, 0.36, 0.18), new THREE.Vector3(0.30, 0.18, 0.22),
      ]), 12, 0.024, 8, false), new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.18, clearcoat: 0.8 }));
      g.add(ganga);
    }
    return g;
  }
  if (crownStyle === 'rudraksha-band') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.030, 8, 24), shared.mat.wood);
    band.rotation.x = Math.PI / 2; g.add(band);
    return g;
  }
  if (crownStyle === 'tulsi-crown') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const lf = new THREE.Mesh(shared.geo.sphereLow, shared.mat.leafGreen);
      lf.scale.set(0.06, 0.14, 0.025);
      lf.position.set(Math.sin(a) * 0.24, 0.08, Math.cos(a) * 0.24);
      lf.rotation.set(0.38, a, 0);
      g.add(lf);
    }
    return g;
  }
  if (crownStyle === 'shikha-band') {
    const tuft = new THREE.Mesh(shared.geo.sphereLow, shared.mat.darkHair);
    tuft.scale.set(0.14, 0.18, 0.14); tuft.position.y = 0.12; g.add(tuft);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.020, 8, 24), goldMat);
    band.rotation.x = Math.PI / 2; g.add(band);
    return g;
  }
  if (crownStyle === 'tahia') {
    // Tall iconic Puri floral crown (tahia) for Jagannath & Subhadra
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 8, 24, Math.PI), shared.mat.ivory);
    arch.position.y = 0.12; g.add(arch);
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI;
      const fl = new THREE.Mesh(shared.geo.sphereLow, i % 2 ? shared.mat.ruby : goldMat);
      fl.scale.setScalar(0.052);
      fl.position.set(Math.cos(a) * 0.28, 0.12 + Math.sin(a) * 0.28, 0.04);
      g.add(fl);
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 10), goldMat);
    spire.position.y = 0.44; g.add(spire);
    return g;
  }

  const tall = crownStyle === 'kirita-mukut' || crownStyle === 'tirumala-crown' || crownStyle === 'ambaji-crown';
  const pts = tall
    ? [[0, 0], [0.33, 0], [0.35, 0.08], [0.27, 0.20], [0.22, 0.42], [0.16, 0.56], [0.06, 0.64], [0, 0.68]]
    : crownStyle === 'floral-tiara'
      ? [[0, 0], [0.35, 0], [0.37, 0.08], [0.28, 0.16], [0.16, 0.22], [0, 0.25]]
      : [[0, 0], [0.33, 0], [0.36, 0.09], [0.28, 0.17], [0.20, 0.34], [0.10, 0.44], [0, 0.50]];
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28), goldMat);
  mesh.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 10, 28), goldMat);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.02;
  const jewel = new THREE.Mesh(shared.geo.rubyGem, crownStyle === 'tirumala-crown' ? shared.mat.silver : shared.mat.ruby);
  jewel.position.set(0, 0.14, 0.31);
  g.add(mesh, rim, jewel);

  if (crownStyle === 'solar-ray-crown') {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 6), goldMat);
      ray.position.set(Math.sin(a) * 0.42, 0.18 + Math.cos(a) * 0.28, -0.06);
      ray.rotation.z = -a; g.add(ray);
    }
  } else if (crownStyle === 'lunar-bell-crown') {
    const moon = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 8, 16, Math.PI), shared.mat.silver);
    moon.rotation.z = Math.PI; moon.position.set(0, 0.28, 0.26); g.add(moon);
    const clapper = new THREE.Mesh(shared.geo.sphereLow, goldMat);
    clapper.scale.setScalar(0.032); clapper.position.set(0, 0.22, 0.26); g.add(clapper);
  } else if (crownStyle === 'wave-crown') {
    const wave = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 22, Math.PI), shared.mat.silver);
    wave.position.set(0, 0.18, 0.12); g.add(wave);
  } else if (crownStyle === 'crescent-mukut') {
    const moon = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 16, Math.PI), shared.mat.silver);
    moon.rotation.z = -Math.PI * 0.7; moon.position.set(0.22, 0.28, 0.12); g.add(moon);
  } else if (crownStyle === 'flame-crown') {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.26, 10), shared.mat.flameOuter);
    flame.position.y = 0.62; g.add(flame);
  } else if (crownStyle === 'morpankh-mukut') {
    const feather = new THREE.Group();
    feather.position.set(0.18, 0.36, 0.06); feather.rotation.z = -0.34;
    feather.add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.42, 8), shared.mat.leafGreen));
    const fan = new THREE.Mesh(shared.geo.sphereLow, new THREE.MeshPhysicalMaterial({ color: 0x0f766e, roughness: 0.38, clearcoat: 0.4 }));
    fan.scale.set(0.115, 0.165, 0.03); fan.position.y = 0.21;
    const eyeRing = new THREE.Mesh(shared.geo.sphereLow, goldMat);
    eyeRing.scale.set(0.065, 0.082, 0.024); eyeRing.position.set(0, 0.22, 0.024);
    const eyeCore = new THREE.Mesh(shared.geo.sphereLow, new THREE.MeshBasicMaterial({ color: 0x1e3a8a }));
    eyeCore.scale.set(0.04, 0.052, 0.026); eyeCore.position.set(0, 0.22, 0.036);
    feather.add(fan, eyeRing, eyeCore); g.add(feather);
  }
  return g;
}

function buildTilak(tilakStyle) {
  const g = new THREE.Group();
  const white = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const red = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const gold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  if (tilakStyle === 'namam-tirumala') {
    for (const s of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.145, 0.014), white);
      b.position.set(s * 0.048, 0.165, 0.376); b.rotation.z = s * -0.15; g.add(b);
    }
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.12, 0.016), gold);
    mid.position.set(0, 0.165, 0.386); g.add(mid);
  } else if (tilakStyle === 'tripundra' || tilakStyle === 'tripundra-red' || tilakStyle === 'tripundra-eye' || tilakStyle === 'vibhuti-kumkum') {
    for (const dy of [-0.030, 0, 0.030]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.013, 0.012), white);
      line.position.set(0, 0.168 + dy, 0.380 - Math.abs(dy) * 0.2); g.add(line);
    }
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), red);
    dot.scale.set(0.78, tilakStyle === 'tripundra-eye' ? 1.4 : 1, 0.4);
    dot.position.set(0, 0.168, 0.390); g.add(dot);
  } else if (tilakStyle === 'urdhva' || tilakStyle === 'urdhva-kumkum' || tilakStyle === 'jagannath-tilak') {
    for (const s of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.10, 0.012), white);
      bar.position.set(s * 0.030, 0.18, 0.378); bar.rotation.z = s * -0.18; g.add(bar);
    }
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.085, 0.014), red);
    mid.position.set(0, 0.176, 0.386); g.add(mid);
  } else if (tilakStyle === 'solar') {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), gold);
    s.scale.set(1, 1, 0.35); s.position.set(0, 0.175, 0.382); g.add(s);
  } else if (tilakStyle === 'crescent') {
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 14, Math.PI), white);
    c.rotation.z = Math.PI; c.position.set(0, 0.18, 0.380); g.add(c);
  } else {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), tilakStyle === 'chandan' ? gold : red);
    b.scale.set(1, 1.08, 0.38); b.position.set(0, 0.175, 0.384); g.add(b);
    if (tilakStyle === 'bindi-third-eye') {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), gold);
      e.scale.set(0.65, 1.4, 0.35); e.position.set(0, 0.225, 0.372); g.add(e);
    }
  }
  return g;
}

function buildDeitySculpt(deity, shared) {
  const skinMat = shared.makeSkinMat(deity.skinHex || deity.visual.skin);
  const robeMat = shared.makeGarmentMat(deity.garmentHex || deity.visual.robe, deity.accentHex || deity.visual.trim);
  const goldMat = shared.makeGoldMat(deity.accentHex || GOLD);
  const isMata = resolveAnimProfile(deity) === 'MATA_GRACE';
  const kind = deity.visual.kind;

  const root = new THREE.Group();
  // Selective HDR golden halo ring (glows gently with UnrealBloomPass!)
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.016, 10, 56), shared.mat.haloGlow);
  haloRing.position.set(0, 0.54, -0.44);
  const auraMat = new THREE.MeshBasicMaterial({ color: deity.visual.aura || 0xffc845, transparent: true, opacity: 0.16, depthWrite: false });
  const auraDisc = new THREE.Mesh(new THREE.CircleGeometry(0.66, 36), auraMat);
  auraDisc.position.set(0, 0.54, -0.46);
  root.add(auraDisc, haloRing);

  // Sculpted silk-zari torso
  const torso = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0, -0.44), new THREE.Vector2(0.50, -0.44), new THREE.Vector2(0.49, -0.22),
      new THREE.Vector2(0.40, 0.02), new THREE.Vector2(0.28, 0.16), new THREE.Vector2(0.16, 0.22), new THREE.Vector2(0, 0.23),
    ], 32),
    robeMat,
  );
  torso.castShadow = true; torso.receiveShadow = true;
  root.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 8, 26), goldMat);
  collar.rotation.x = Math.PI / 2 + 0.22; collar.position.set(0, 0.14, 0.05);
  const haar = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 8, 26, Math.PI * 1.15), deity.id === 'shiv-bhagwan' ? shared.mat.wood : goldMat);
  haar.position.set(0, -0.02, 0.26); haar.rotation.z = Math.PI * 0.92;
  root.add(collar, haar);

  // Back arrow quiver for Shri Ram & Lakshman Ji
  if (deity.attributes.includes('quiver')) {
    const q = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.48, 10), goldMat);
    q.position.set(0.32, 0.24, -0.24); q.rotation.z = -0.35; root.add(q);
  }
  // Curved tail silhouette for Hanuman Ji
  if (deity.id === 'hanuman-ji') {
    const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.32, -0.34), new THREE.Vector3(-0.34, -0.18, -0.44),
      new THREE.Vector3(-0.48, 0.24, -0.34), new THREE.Vector3(-0.34, 0.62, -0.18),
    ]), 18, 0.042, 8, false), skinMat);
    root.add(tail);
  }
  // Vrindavan planter base accent for Tulsi Mata
  if (deity.id === 'tulsi-mata') {
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.24, 16), shared.mat.clay);
    planter.position.set(0.62, -0.32, 0.18); root.add(planter);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lf = new THREE.Mesh(shared.geo.sphereLow, shared.mat.leafGreen);
      lf.scale.set(0.05, 0.11, 0.02); lf.position.set(0.62 + Math.sin(a) * 0.09, -0.15, 0.18 + Math.cos(a) * 0.09); lf.rotation.z = Math.sin(a) * 0.5;
      root.add(lf);
    }
  }

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.46, 0);
  const headMesh = new THREE.Mesh(shared.geo.sphereUnit, skinMat);
  headMesh.scale.set(0.425, 0.405, 0.398);
  headMesh.castShadow = true; headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Brahma Dev: iconic side faces (front + left/right profiles!)
  if (deity.crownStyle === 'four-face-jata') {
    for (const s of [-1, 1]) {
      const sh = new THREE.Mesh(shared.geo.sphereLow, skinMat);
      sh.scale.set(0.24, 0.28, 0.22); sh.position.set(s * 0.31, -0.02, -0.08); headPivot.add(sh);
    }
  }

  if (kind === 'ganesh') {
    const innerMat = shared.makeSkinMat('#f4a9a8');
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(shared.geo.sphereUnit, skinMat);
      ear.scale.set(0.21, 0.31, 0.07); ear.position.set(s * 0.48, 0.03, -0.06); ear.rotation.y = s * -0.28;
      const inner = new THREE.Mesh(shared.geo.sphereLow, innerMat);
      inner.scale.set(0.13, 0.20, 0.04); inner.position.set(s * 0.46, 0.03, -0.01); inner.rotation.y = s * -0.28;
      headPivot.add(ear, inner);
    }
    // Vamavarti trunk (curving left) + Ekadanta single intact right tusk!
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.02, 0.34), new THREE.Vector3(0, -0.12, 0.46),
      new THREE.Vector3(-0.04, -0.28, 0.47), new THREE.Vector3(-0.15, -0.37, 0.40), new THREE.Vector3(-0.20, -0.31, 0.35),
    ]), 20, 0.088, 14, false), skinMat);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.012, 8, 18), goldMat);
    band.position.set(-0.02, -0.20, 0.47); band.rotation.x = Math.PI / 2.2;
    const rightTusk = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.155, 10), shared.mat.ivory);
    rightTusk.position.set(0.14, -0.16, 0.35); rightTusk.rotation.set(0.9, 0.25, -0.32);
    const leftTusk = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 10), shared.mat.ivory);
    leftTusk.position.set(-0.14, -0.15, 0.35); leftTusk.rotation.set(0.9, -0.25, 0.32);
    headPivot.add(trunk, band, rightTusk, leftTusk);
  } else {
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(shared.geo.sphereLow, skinMat);
      ear.scale.set(0.040, 0.072, 0.046); ear.position.set(s * 0.40, -0.02, 0);
      const kundal = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.010, 6, 12), goldMat);
      kundal.position.set(s * 0.415, -0.09, 0.02); kundal.rotation.y = Math.PI / 2;
      headPivot.add(ear, kundal);
    }
    const nose = new THREE.Mesh(shared.geo.sphereLow, skinMat);
    nose.scale.set(0.038, 0.048, 0.042); nose.position.set(0, -0.055, 0.388);
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(kind === 'jagannath' || kind === 'subhadra' ? 0.115 : 0.085, 0.014, 8, 18, Math.PI * 0.72),
      shared.mat.ruby,
    );
    smile.position.set(0, -0.118, 0.350); smile.rotation.z = Math.PI * 1.14;
    headPivot.add(nose, smile);
    // Delicate gold nath nose ring for Radha / Jagadamba / Annapurna
    if (deity.tilakStyle === 'bindi-nath') {
      const nath = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.006, 6, 12), goldMat);
      nath.position.set(0.052, -0.075, 0.396); headPivot.add(nath);
    }
  }

  if (isMata) {
    const backHair = new THREE.Mesh(shared.geo.sphereUnit, shared.mat.darkHair);
    backHair.scale.set(0.46, 0.50, 0.32); backHair.position.set(0, -0.06, -0.16);
    headPivot.add(backHair);
    for (const s of [-1, 1]) {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 6, 10), shared.mat.darkHair);
      lock.position.set(s * 0.38, -0.22, -0.06); headPivot.add(lock);
    }
  }
  if (kind === 'narasimha') {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tuft = new THREE.Mesh(shared.geo.sphereLow, goldMat);
      tuft.scale.setScalar(0.15); tuft.position.set(Math.sin(a) * 0.44, Math.cos(a) * 0.44, -0.10);
      headPivot.add(tuft);
    }
  }
  if (deity.visual.beard) {
    const beard = new THREE.Mesh(shared.geo.sphereLow, shared.mat.whiteBeard);
    beard.scale.set(0.23, 0.27, 0.14); beard.position.set(0, -0.34, 0.22); headPivot.add(beard);
  }

  const eyeRig = buildEyeRig(skinMat, shared, kind === 'jagannath' || kind === 'subhadra');
  headPivot.add(eyeRig.root, buildTilak(deity.tilakStyle));
  const crown = buildCrown(deity.crownStyle, goldMat, shared);
  crown.position.y = 0.27;
  headPivot.add(crown);
  root.add(headPivot);

  // Full articulated 2-arm or 4-arm hands & mudras!
  const handRig = buildDeityHands(deity, skinMat, goldMat, shared);
  root.add(handRig.root);

  return { root, headPivot, eyeRig, handRig, haloRing, auraMat };
}

function buildVahan3D(vahanKey, shared) {
  const g = new THREE.Group();
  const addEyes = (parent, x, y, z, r = 0.022) => {
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(shared.geo.sphereLow, shared.mat.eyeIris);
      e.scale.setScalar(r); e.position.set(s * x, y, z);
      const c = new THREE.Mesh(shared.geo.eyeCatch2, shared.mat.eyeCatch);
      c.position.set(s * x - r * 0.25, y + r * 0.25, z + r * 0.85);
      parent.add(e, c);
    }
  };
  if (vahanKey === 'mushak') {
    const grey = shared.makeSkinMat('#8d95a5');
    const pink = shared.makeSkinMat('#f4a9a8');
    const body = new THREE.Mesh(shared.geo.sphereUnit, grey);
    body.scale.set(0.175, 0.158, 0.205); body.position.y = 0.14; body.castShadow = true;
    const head = new THREE.Mesh(shared.geo.sphereLow, grey);
    head.scale.setScalar(0.132); head.position.set(0.05, 0.26, 0.16);
    const snout = new THREE.Mesh(shared.geo.sphereLow, pink);
    snout.scale.setScalar(0.036); snout.position.set(0.06, 0.24, 0.295);
    g.add(body, head, snout);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(shared.geo.sphereLow, grey);
      ear.scale.set(0.078, 0.082, 0.028); ear.position.set(0.05 + s * 0.105, 0.37, 0.12);
      const inner = new THREE.Mesh(shared.geo.sphereLow, pink);
      inner.scale.set(0.048, 0.052, 0.018); inner.position.set(0.05 + s * 0.105, 0.37, 0.144);
      g.add(ear, inner);
    }
    const eyes = new THREE.Group(); eyes.position.set(0.05, 0.285, 0.265); addEyes(eyes, 0.052, 0, 0, 0.022);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, -0.18), new THREE.Vector3(-0.14, 0.07, -0.26), new THREE.Vector3(-0.24, 0.16, -0.20),
    ]), 12, 0.018, 8, false), pink);
    const bell = new THREE.Mesh(shared.geo.sphereLow, shared.mat.gold);
    bell.scale.setScalar(0.032); bell.position.set(0.03, 0.16, 0.20);
    g.add(eyes, tail, bell); g.rotation.y = 0.42; return g;
  }
  if (vahanKey === 'nandi' || vahanKey === 'kamadhenu') {
    // Soft warm stone-cream tone so Nandi never blows out white under diya light!
    const cream = shared.makeSkinMat('#cdc5b8');
    const body = new THREE.Mesh(shared.geo.sphereUnit, cream);
    body.scale.set(0.19, 0.16, 0.26); body.position.y = 0.15; body.castShadow = true;
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.26), shared.makeGarmentMat(0x9a2a10, GOLD));
    drape.position.set(0, 0.22, -0.02);
    const head = new THREE.Mesh(shared.geo.sphereLow, cream);
    head.scale.setScalar(0.132); head.position.set(0.04, 0.29, 0.22);
    g.add(body, drape, head);
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.14, 8), shared.mat.brass);
      horn.position.set(0.04 + s * 0.09, 0.41, 0.18); horn.rotation.z = s * -0.42; g.add(horn);
    }
    const eyes = new THREE.Group(); eyes.position.set(0.04, 0.31, 0.33); addEyes(eyes, 0.055, 0, 0);
    const bell = new THREE.Mesh(shared.geo.sphereLow, shared.mat.brass);
    bell.scale.setScalar(0.036); bell.position.set(0.04, 0.18, 0.26);
    g.add(eyes, bell); g.rotation.y = 0.48; return g;
  }
  if (vahanKey === 'mayura') {
    const blue = shared.makeSkinMat('#1d4ed8');
    const teal = shared.makeSkinMat('#0f766e');
    const body = new THREE.Mesh(shared.geo.sphereLow, blue); body.scale.set(0.14, 0.16, 0.18); body.position.y = 0.18;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.25, 10), blue); neck.position.set(0.04, 0.34, 0.10);
    const head = new THREE.Mesh(shared.geo.sphereLow, blue); head.scale.setScalar(0.075); head.position.set(0.05, 0.46, 0.13);
    g.add(body, neck, head);
    const tailPivot = new THREE.Group();
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.28;
      const fan = new THREE.Mesh(shared.geo.sphereLow, teal);
      fan.scale.set(0.08, 0.14, 0.02); fan.position.set(Math.sin(a) * 0.28, 0.28 + Math.cos(a) * 0.16, -0.14); fan.rotation.z = -a;
      const spot = new THREE.Mesh(shared.geo.sphereLow, shared.mat.gold);
      spot.scale.setScalar(0.032); spot.position.set(Math.sin(a) * 0.34, 0.33 + Math.cos(a) * 0.18, -0.11);
      tailPivot.add(fan, spot);
    }
    g.add(tailPivot); g.userData.tailPivot = tailPivot; g.rotation.y = 0.42; return g;
  }
  if (vahanKey === 'vayu') {
    for (let i = 0; i < 3; i++) {
      const sw = new THREE.Mesh(new THREE.TorusGeometry(0.15 + i * 0.04, 0.015, 6, 20, Math.PI * 1.4), shared.mat.lotusLight);
      sw.position.set(0, 0.14 + i * 0.11, 0); sw.rotation.set(Math.PI / 2.6, 0, i * 0.9); g.add(sw);
    }
    return g;
  }
  if (vahanKey === 'lotus-seat') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(shared.geo.petal, shared.mat.lotusPink);
      p.scale.set(0.32, 0.24, 0.72); p.position.set(Math.sin(a) * 0.12, 0.12, Math.cos(a) * 0.12); p.rotation.set(0.35, a, 0);
      g.add(p);
    }
    return g;
  }
  if (vahanKey === 'chariot') {
    const wh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 8, 20), shared.mat.gold);
    wh.position.y = 0.19; g.add(wh);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.32, 6), shared.mat.gold);
      sp.position.y = 0.19; sp.rotation.z = (i / 6) * Math.PI; g.add(sp);
    }
    return g;
  }
  const palette = {
    simha: '#d49a18', tiger: '#d94e0c', uluka: '#cbc4b8', garuda: '#c26b0c', crow: '#334155',
    hamsa: '#d5dce6', elephant: '#cbd2dc', makara: '#0d7a70', kurma: '#0f625c', antelope: '#a87c54',
    ram: '#d98a0c', horse: '#d4cfc7', mongoose: '#8b5509', gardabha: '#7c8899', sheshnag: '#475569',
  };
  const mat = shared.makeSkinMat(palette[vahanKey] || '#eab308');
  const body = new THREE.Mesh(shared.geo.sphereUnit, mat);
  body.scale.set(0.16, 0.145, 0.21); body.position.y = 0.14; body.castShadow = true;
  const head = new THREE.Mesh(shared.geo.sphereLow, mat);
  head.scale.setScalar(0.115); head.position.set(0, 0.26, 0.18);
  const eyes = new THREE.Group(); eyes.position.set(0, 0.28, 0.275); addEyes(eyes, 0.044, 0, 0, 0.020);
  g.add(body, head, eyes);
  if (vahanKey === 'simha') {
    const mane = new THREE.Mesh(shared.geo.sphereLow, shared.makeSkinMat('#b45309'));
    mane.scale.setScalar(0.165); mane.position.set(0, 0.26, 0.12); g.add(mane);
  } else if (vahanKey === 'uluka' || vahanKey === 'garuda' || vahanKey === 'crow') {
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(shared.geo.sphereLow, vahanKey === 'garuda' ? shared.mat.gold : mat);
      wing.scale.set(0.055, 0.15, 0.09); wing.position.set(s * 0.17, 0.19, -0.02); wing.rotation.z = s * 0.26; g.add(wing);
    }
  } else if (vahanKey === 'hamsa') {
    const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.16, 0.14), new THREE.Vector3(0, 0.34, 0.20), new THREE.Vector3(0, 0.42, 0.15),
    ]), 12, 0.036, 8, false), mat);
    g.add(neck);
  }
  g.rotation.y = 0.42;
  return g;
}

function buildOffering3D(iconKey, shared) {
  const g = new THREE.Group();
  if (iconKey === 'modak') {
    g.add(new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.14, 0.01), new THREE.Vector2(0.16, 0.07),
      new THREE.Vector2(0.12, 0.16), new THREE.Vector2(0.05, 0.24), new THREE.Vector2(0, 0.29),
    ], 14), shared.makeSkinMat('#fde68a')));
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
    const ball = new THREE.Mesh(shared.geo.sphereLow, shared.makeSkinMat(hex));
    ball.scale.setScalar(0.135); ball.position.y = 0.135;
    const pista = new THREE.Mesh(shared.geo.sphereLow, shared.mat.leafGreen);
    pista.scale.set(0.04, 0.014, 0.024); pista.position.y = 0.275;
    g.add(ball, pista); return g;
  }
  if (iconKey === 'kheer' || iconKey === 'bowl' || iconKey === 'rice' || iconKey === 'halwa' || iconKey === 'cup') {
    const bowl = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.09, 0), new THREE.Vector2(0.17, 0.08),
      new THREE.Vector2(0.19, 0.15), new THREE.Vector2(0.165, 0.15), new THREE.Vector2(0.09, 0.05), new THREE.Vector2(0, 0.05),
    ], 20), shared.mat.gold);
    const fillHex = iconKey === 'halwa' ? '#ea580c' : iconKey === 'rice' ? '#facc15' : '#fffbeb';
    const fill = new THREE.Mesh(shared.geo.sphereLow, shared.makeSkinMat(fillHex));
    fill.scale.set(0.155, 0.045, 0.155); fill.position.y = 0.14;
    g.add(bowl, fill); return g;
  }
  if (iconKey === 'diya') {
    const d = buildDiyaMesh(shared); d.group.scale.setScalar(0.95); g.add(d.group); return g;
  }
  if (iconKey === 'bilva' || iconKey === 'tulsi' || iconKey === 'durva') {
    g.add(buildAttributeMesh('tulsi-sprig', shared)); return g;
  }
  if (/lotus|flower|hibiscus|rose|marigold|garland/.test(iconKey)) {
    const em = buildAttributeMesh(iconKey === 'lotus-white' || iconKey === 'flower-white' ? 'lotus-white' : 'lotus', shared);
    em.scale.setScalar(1.3); g.add(em); return g;
  }
  const sweet = new THREE.Mesh(
    iconKey === 'barfi' ? new THREE.BoxGeometry(0.18, 0.08, 0.18) : shared.geo.sphereLow,
    shared.makeSkinMat(iconKey === 'jal' ? '#38bdf8' : iconKey === 'barfi' ? '#f8fafc' : '#f59e0b'),
  );
  if (iconKey !== 'barfi') sweet.scale.set(0.13, 0.10, 0.13);
  sweet.position.y = 0.10;
  g.add(sweet);
  return g;
}

function buildSparkles() {
  const count = 28;
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: new THREE.Color(0xffe082).multiplyScalar(1.7),
    toneMapped: false,
    size: 0.08,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { points: new THREE.Points(geo, mat), geo, mat, pos, vel, active: false, life: 0, count };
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
  renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const canvas = renderer.domElement;
  canvas.className = 'dc-stage-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.borderRadius = '14px';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14080f);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.34;

  const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 25);
  camera.position.set(0, 0.34, 4.92);
  camera.lookAt(0, 0.02, 0);

  // Subtle selective bloom — threshold 1.38 keeps faces, ivory robes & white vahans crisp & rich!
  const initW = Math.max(120, Math.floor(container.clientWidth || 240));
  const initH = Math.max(90, Math.floor(container.clientHeight || initW * 0.75));
  const composerTarget = new THREE.WebGLRenderTarget(initW, initH, {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 2 : 0,
  });
  const composer = new EffectComposer(renderer, composerTarget);
  composer.setPixelRatio(dpr);
  composer.setSize(initW, initH);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.14, 0.34, 1.38);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Balanced sanctum studio lighting — diya gently warms front without blowing out Nandi/Hamsa!
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2b1710, 0.24));
  const keyLight = new THREE.DirectionalLight(0xffedd5, 1.15);
  keyLight.position.set(2.4, 3.6, 3.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
  keyLight.shadow.camera.left = -2.4; keyLight.shadow.camera.right = 2.4;
  keyLight.shadow.camera.top = 2.2; keyLight.shadow.camera.bottom = -2.0;
  keyLight.shadow.normalBias = 0.03; keyLight.shadow.bias = -0.0005; keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffc845, 0.72);
  rimLight.position.set(-1.9, 2.0, -2.5);
  scene.add(rimLight);

  const diyaLight = new THREE.PointLight(0xffa726, 0.62, 4.2, 1.6);
  diyaLight.position.set(-1.35, -0.22, 1.48);
  scene.add(diyaLight);

  // Shared asset bank (persists across all 56 deity switches!)
  const shared = createSharedAssets();

  // Full-bleed sanctum backdrop (zero brown border strip!)
  const backdropMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.4), backdropMat);
  backdropMesh.position.set(0, 0.08, -1.18);

  // Carved antique-brass sanctum arch with tiny hanging temple bells
  const archGroup = new THREE.Group();
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.042, 12, 56, Math.PI), shared.mat.brass);
  arch.position.set(0, 0.04, -0.82);
  archGroup.add(arch);
  for (const s of [-1, 1]) {
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.11, 14), shared.mat.gold);
    bell.position.set(s * 1.18, 0.88, -0.78);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), shared.mat.brass);
    chain.position.set(s * 1.18, 1.0, -0.78);
    archGroup.add(bell, chain);
  }
  const pedestal = buildLotusPedestal(shared); pedestal.position.set(0.10, -0.66, 0);
  const thali = buildBrassThali(shared); thali.position.set(0.10, -0.82, 0.88);
  const diya = buildDiyaMesh(shared); diya.group.position.set(-1.26, -0.82, 0.82);

  // Delicate expanding concentric golden blessing wave (BEHIND deity so face is never obscured!)
  const waveGroup = new THREE.Group();
  waveGroup.position.set(0.10, 0.24, -0.18);
  const ringInner = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.272, 64), shared.mat.mandalaGlow);
  const ringOuter = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.34, 64), shared.mat.mandalaGlow);
  waveGroup.add(ringInner, ringOuter);

  const sparkles = buildSparkles();
  scene.add(backdropMesh, archGroup, pedestal, thali, diya.group, waveGroup, sparkles.points);

  const modelSlot = new THREE.Group(); modelSlot.position.set(0.10, -0.22, 0);
  const vahanSlot = new THREE.Group(); vahanSlot.position.set(-0.96, -0.78, 0.44);
  const offeringSlot = new THREE.Group(); offeringSlot.position.set(0.10, -0.75, 0.88);
  scene.add(modelSlot, vahanSlot, offeringSlot);

  // Draco + Meshopt offline GLTFLoader setup (threejs-asset-pipeline)
  const dracoLoader = new DRACOLoader();
  if (options.dracoBaseUri) dracoLoader.setDecoderPath(options.dracoBaseUri);
  const gltfLoader = new GLTFLoader().setDRACOLoader(dracoLoader).setMeshoptDecoder(MeshoptDecoder);

  let currentDeity = null;
  let currentProfile = 'SERENE_BLESSING';
  let currentSculpt = null;
  let currentGltf = null;
  let currentVahan = null;
  let currentOffering = null;
  let mixer = null;
  let gltfActions = {};
  let gltfHeadBone = null;
  let loadToken = 0;

  let reducedMotion = false;
  let diyaLit = true;
  let paused = false;
  let disposed = false;
  let pointerX = 0, pointerY = 0;
  let gazeSource = 'random';
  let randomGaze = { x: 0, y: 0, nextAt: 4.5 };
  let ringWave = null; // { t, fired }
  let blinkAt = 4.0, blinkTimer = 0;
  let nextIdleMomentAt = 45 + Math.random() * 40;
  let glanceEditorTimer = 0;
  let spontaneousBlessTimer = 0;
  let vahanHopTimer = 0;
  let offerSeq = null;

  // Damped interpolation state (zero snapping across PLAYFUL_LEELA / MATA_GRACE / SERENE_BLESSING!)
  const dampState = { headYaw: 0, headPitch: 0, headRoll: 0, pupilX: 0, pupilY: 0, rightLid: -1.16, leftLid: -1.16, blush: 0.22, mudraWeight: 0, reachWeight: 0, varadaWeight: 0, mandala: 0 };

  const timer = new THREE.Timer();
  timer.connect(document);

  function resize() {
    if (disposed) return;
    const w = Math.max(120, Math.floor(container.clientWidth || 240));
    const h = Math.max(90, Math.floor(container.clientHeight || w * 0.75));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
  }
  const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (resizeObs) resizeObs.observe(container);
  resize();

  function burstSparkles(x, y, z) {
    sparkles.active = true; sparkles.life = 0;
    for (let i = 0; i < sparkles.count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 0.2 + Math.random() * 0.65;
      sparkles.pos[i * 3] = x + (Math.random() - 0.5) * 0.14;
      sparkles.pos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.08;
      sparkles.pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.14;
      sparkles.vel[i * 3] = Math.cos(a) * sp * 0.5;
      sparkles.vel[i * 3 + 1] = 0.4 + Math.random() * 0.8;
      sparkles.vel[i * 3 + 2] = Math.sin(a) * sp * 0.3;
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

  function setDeity(deity, glbUri) {
    if (disposed || !deity) return;
    const token = ++loadToken;
    currentDeity = deity;
    currentProfile = resolveAnimProfile(deity);
    cancelOfferingSeq();
    if (mixer) { mixer.stopAllAction(); mixer = null; }
    gltfActions = {}; gltfHeadBone = null;
    clearSlot(modelSlot); clearSlot(vahanSlot);
    currentSculpt = null; currentGltf = null;

    const oldTex = backdropMat.map;
    backdropMat.map = makeBackdropTexture(deity.visual.bgTop, deity.visual.bgBot, deity.visual.aura);
    backdropMat.needsUpdate = true;
    if (oldTex) oldTex.dispose();
    rimLight.color.set(deity.visual.aura || '#ffd166');

    currentVahan = buildVahan3D(deity.vahanKey, shared);
    currentVahan.scale.setScalar(1.18);
    vahanSlot.add(currentVahan);

    const mountProcedural = () => {
      if (token !== loadToken || disposed) return;
      currentSculpt = buildDeitySculpt(deity, shared);
      modelSlot.add(currentSculpt.root);
      renderer.shadowMap.needsUpdate = true;
    };

    if (glbUri) {
      gltfLoader.loadAsync(glbUri).then((gltf) => {
        if (token !== loadToken || disposed) { disposeOwnedSubtree(gltf.scene, shared); return; }
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const scale = 1.65 / Math.max(0.01, size.y);
        root.scale.setScalar(scale);
        const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale);
        root.position.set(-center.x, -box.min.y * scale - 0.36, -center.z);
        root.traverse((o) => {
          if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
          if (o.isBone && /head/i.test(o.name) && !gltfHeadBone) gltfHeadBone = o;
        });
        modelSlot.add(root);
        currentGltf = root;
        renderer.shadowMap.needsUpdate = true;
        if (gltf.animations?.length) {
          mixer = new THREE.AnimationMixer(root);
          for (const clip of gltf.animations) gltfActions[clip.name] = mixer.clipAction(clip);
          playGltfClip('idle', false);
        }
      }).catch(() => mountProcedural());
    } else {
      mountProcedural();
    }
  }

  function playOffering(offering) {
    if (disposed || offerSeq) return Promise.resolve(false);
    clearSlot(offeringSlot);
    currentOffering = buildOffering3D(offering.iconKey, shared);
    currentOffering.position.set(0, -0.35, 0.35);
    currentOffering.scale.setScalar(0.5);
    offeringSlot.add(currentOffering);
    burstSparkles(0.10, -0.68, 0.88);
    if (currentProfile === 'PLAYFUL_LEELA') playGltfClip('glance_left_right', true);

    return new Promise((resolve) => {
      offerSeq = {
        t: 0,
        profile: currentProfile,
        reverent: offering.kind === 'reverent' || currentProfile !== 'PLAYFUL_LEELA',
        useVarada: currentDeity?.poseStyle === 'varada',
        acceptedFired: false,
        sparkleFired: false,
        clipFired: false,
        resolve,
      };
    });
  }

  function startRingWave() {
    ringWave = { t: 0, fired: false };
  }

  function reactEditorEvent(kind) {
    if (disposed || offerSeq || reducedMotion) return;
    if (kind === 'editorChanged' || kind === 'fileSaved') {
      glanceEditorTimer = 1.85;
    } else if (kind === 'buildSucceeded') {
      spontaneousBlessTimer = 2.6;
      startRingWave();
      burstSparkles(0.46, 0.14, 0.44);
      if (typeof callbacks.onAashirvad === 'function' && currentDeity) {
        callbacks.onAashirvad(currentDeity);
      }
    }
  }

  function greetVahan() {
    vahanHopTimer = 0.72;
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

  function applyArmPose(arm, rightReach, abhayaW, varadaW, dt) {
    if (!arm || currentSculpt?.handRig?.isPuri) return;
    const isBlessHand = arm === currentSculpt?.handRig?.rightBlessArm;
    let tx = arm.restRot.sx, ty = arm.restRot.sy, tz = arm.restRot.sz;
    let tex = arm.restRot.ex, tez = arm.restRot.ez;
    let twx = arm.restRot.wx, twz = arm.restRot.wz;
    if (isBlessHand) {
      if (rightReach > 0.01) {
        tx = THREE.MathUtils.lerp(tx, -0.95, rightReach);
        tz = THREE.MathUtils.lerp(tz, -0.22, rightReach);
        tex = THREE.MathUtils.lerp(tex, -0.45, rightReach);
      }
      if (abhayaW > 0.01) {
        // Open right palm turned gracefully forward toward developer (Abhaya Mudra)
        tx = THREE.MathUtils.lerp(tx, -0.82, abhayaW);
        tz = THREE.MathUtils.lerp(tz, 0.14, abhayaW);
        tex = THREE.MathUtils.lerp(tex, -1.32, abhayaW);
        twx = THREE.MathUtils.lerp(twx, -0.35, abhayaW);
      }
      if (varadaW > 0.01) {
        // Open palm angled softly downward in generous blessing (Varada Mudra)
        tx = THREE.MathUtils.lerp(tx, -0.42, varadaW);
        tz = THREE.MathUtils.lerp(tz, 0.24, varadaW);
        tex = THREE.MathUtils.lerp(tex, -0.58, varadaW);
        twx = THREE.MathUtils.lerp(twx, 0.55, varadaW);
      }
    }
    const r = arm.shoulderPivot.rotation, er = arm.elbowPivot.rotation, wr = arm.wristPivot.rotation;
    r.x = THREE.MathUtils.damp(r.x, tx, 7, dt);
    r.y = THREE.MathUtils.damp(r.y, ty, 7, dt);
    r.z = THREE.MathUtils.damp(r.z, tz, 7, dt);
    er.x = THREE.MathUtils.damp(er.x, tex, 7, dt);
    er.z = THREE.MathUtils.damp(er.z, tez, 7, dt);
    wr.x = THREE.MathUtils.damp(wr.x, twx, 7, dt);
    wr.z = THREE.MathUtils.damp(wr.z, twz, 7, dt);
  }

  function animate() {
    if (disposed || paused) return;
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const elapsed = timer.getElapsed();
    if (mixer) mixer.update(dt);

    // Gentle warm flickering diya flame + subtle inverse-square PointLight (never washes out white vahans!)
    if (diyaLit) {
      const fl = 1 + Math.sin(elapsed * 9.5) * 0.08 + Math.sin(elapsed * 15.2) * 0.04;
      diya.flameGroup.scale.set(0.96 + fl * 0.04, fl, 0.96 + fl * 0.04);
      diya.flameGroup.rotation.z = Math.sin(elapsed * 6.5) * 0.07;
      diyaLight.intensity = 0.58 + Math.sin(elapsed * 8.2) * 0.14 + (offerSeq ? 0.30 : 0);
    } else {
      diyaLight.intensity = 0;
    }

    // Idle ambient living moment every 45–90s when visible
    if (!offerSeq && !reducedMotion && elapsed >= nextIdleMomentAt) {
      const pick = Math.random();
      if (pick < 0.45) glanceEditorTimer = 1.65;
      else if (pick < 0.85) vahanHopTimer = 0.65;
      else blinkAt = elapsed;
      nextIdleMomentAt = elapsed + 45 + Math.random() * 45;
    }

    // Active 3-source gaze target (mouse -> typing cursor -> gentle random glance)
    if (gazeSource === 'random' && elapsed >= randomGaze.nextAt) {
      randomGaze.x = (Math.random() - 0.38) * 1.1; // slightly biases kindly toward editor side
      randomGaze.y = (Math.random() - 0.5) * 0.65;
      randomGaze.nextAt = elapsed + 3.2 + Math.random() * 3.8;
    }
    const activeGX = gazeSource === 'random' ? randomGaze.x : pointerX;
    const activeGY = gazeSource === 'random' ? randomGaze.y : pointerY;

    const breath = reducedMotion ? 0 : Math.sin(elapsed * 1.8) * 0.020;
    modelSlot.position.y = -0.22 + breath;

    let tYaw = activeGX * 0.12, tPitch = activeGY * 0.07, tRoll = 0;
    let tPupilX = activeGX * 0.028, tPupilY = -activeGY * 0.020;
    let tLeftLid = -1.16, tRightLid = -1.16, lashL = false, lashR = false;
    let tBlush = 0.22, tReach = 0, tMudra = 0, tVarada = 0, tMandala = 0;

    // Gentle gaze toward the active editor pane (rightward from Explorer sidebar!)
    if (glanceEditorTimer > 0) {
      glanceEditorTimer = Math.max(0, glanceEditorTimer - dt);
      const u = Math.sin(Math.min(1, glanceEditorTimer / 1.85) * Math.PI);
      tYaw = 0.24 * u;
      tPupilX = 0.030 * u;
      tPitch = 0.05 * u;
    }

    if (spontaneousBlessTimer > 0) {
      spontaneousBlessTimer = Math.max(0, spontaneousBlessTimer - dt);
      const u = Math.sin((spontaneousBlessTimer / 2.6) * Math.PI);
      tMudra = u;
      tMandala = u;
      tPitch = 0.06 * u;
    }

    // Slow natural blink for ALL deities when idle
    if (!offerSeq && currentSculpt?.eyeRig && !reducedMotion && elapsed >= blinkAt) {
      blinkTimer += dt;
      if (blinkTimer < 0.18) {
        const b = Math.sin((blinkTimer / 0.18) * Math.PI);
        tLeftLid = THREE.MathUtils.lerp(-1.16, 1.50, b);
        tRightLid = tLeftLid;
        if (b > 0.65) { lashL = true; lashR = true; }
      } else {
        blinkTimer = 0;
        blinkAt = elapsed + 4.2 + Math.random() * 2.8;
      }
    }

    // Strict Personality-Matched Offering Sequence
    if (offerSeq) {
      offerSeq.t += dt;
      const t = offerSeq.t;
      if (currentOffering) {
        if (t < 0.65) {
          const u = 1 - Math.pow(1 - t / 0.65, 3);
          currentOffering.position.set(0, THREE.MathUtils.lerp(-0.35, 0.04, u), THREE.MathUtils.lerp(0.35, 0, u));
          currentOffering.scale.setScalar(THREE.MathUtils.lerp(0.45, 1.06, u));
        } else if (t < 2.28) {
          currentOffering.position.set(0, 0.04 + Math.sin(elapsed * 3) * 0.012, 0);
          currentOffering.rotation.y = elapsed * 0.8;
        } else if (t < 3.10) {
          const u = (t - 2.28) / 0.82;
          if (offerSeq.profile === 'PLAYFUL_LEELA' && !offerSeq.reverent) {
            currentOffering.position.set(0, 0.04 + u * 0.62, -u * 0.55);
            currentOffering.scale.setScalar(Math.max(0.01, (1 - u) * 1.06));
          } else {
            // MATA_GRACE & SERENE_BLESSING: prasad glows & dissolves reverently into warm light
            currentOffering.position.set(0, 0.05 + u * 0.16, 0);
            currentOffering.scale.setScalar(Math.max(0.01, (1 - u * 0.85) * 1.08));
          }
        }
      }

      if (offerSeq.profile === 'PLAYFUL_LEELA') {
        // PLAYFUL_LEELA: glance left -> pause -> glance right -> affectionate wink -> right hand lifts prasad!
        if (t >= 0.65 && t < 1.12) {
          const u = Math.sin(((t - 0.65) / 0.47) * Math.PI);
          tYaw = -0.22 * u; tPupilX = -0.032 * u;
        } else if (t >= 1.26 && t < 1.72) {
          const u = Math.sin(((t - 1.26) / 0.46) * Math.PI);
          tYaw = 0.22 * u; tPupilX = 0.032 * u;
        } else if (t >= 1.72 && t < 2.30) {
          if (!offerSeq.clipFired) { offerSeq.clipFired = true; playGltfClip('wink', true); }
          const u = Math.min(1, Math.sin(((t - 1.72) / 0.58) * Math.PI) * 1.5);
          tRoll = -0.08 * u; tPitch = 0.06 * u;
          tRightLid = THREE.MathUtils.lerp(-1.16, 1.50, u);
          if (u > 0.6) lashR = true;
          tBlush = 0.24 + u * 0.44;
        } else if (t >= 2.28 && t < 3.10) {
          const u = Math.sin(((t - 2.28) / 0.82) * Math.PI);
          tReach = u; tPitch = 0.14 * u;
          if (!offerSeq.sparkleFired) { offerSeq.sparkleFired = true; vahanHopTimer = 0.72; burstSparkles(0.10, 0.08, 0.45); }
        }
      } else {
        // MATA_GRACE & SERENE_BLESSING: ZERO winking, ZERO sneaky side-glances! Calm gaze + Abhaya/Varada Mudra + golden mandala!
        if (t >= 0.65 && t < 1.65) {
          const u = Math.sin(((t - 0.65) / 1.0) * Math.PI);
          tPitch = 0.10 * u;
        } else if (t >= 1.65 && t < 3.10) {
          const u = Math.sin(((t - 1.65) / 1.45) * Math.PI);
          if (!offerSeq.clipFired) {
            offerSeq.clipFired = true;
            playGltfClip('accept_offering', true);
            vahanHopTimer = 0.62;
            startRingWave();
            burstSparkles(0.46, 0.14, 0.44);
          }
          if (offerSeq.useVarada) tVarada = u;
          else tMudra = u;
          tMandala = u;
          tPitch = 0.07 * u;
        }
      }

      if (t >= 3.05 && !offerSeq.acceptedFired) {
        offerSeq.acceptedFired = true;
        if (offerSeq.profile === 'PLAYFUL_LEELA') startRingWave();
        if (typeof callbacks.onOfferingAccepted === 'function') callbacks.onOfferingAccepted();
      }
      if (t >= 3.45) {
        clearSlot(offeringSlot);
        currentOffering = null;
        const done = offerSeq.resolve;
        offerSeq = null;
        done(true);
      }
    }

    // Smooth damped interpolation across every joint (no snapping!)
    dampState.headYaw = THREE.MathUtils.damp(dampState.headYaw, tYaw, 9, dt);
    dampState.headPitch = THREE.MathUtils.damp(dampState.headPitch, tPitch, 9, dt);
    dampState.headRoll = THREE.MathUtils.damp(dampState.headRoll, tRoll, 9, dt);
    dampState.pupilX = THREE.MathUtils.damp(dampState.pupilX, tPupilX, 12, dt);
    dampState.pupilY = THREE.MathUtils.damp(dampState.pupilY, tPupilY, 12, dt);
    dampState.leftLid = THREE.MathUtils.damp(dampState.leftLid, tLeftLid, 18, dt);
    dampState.rightLid = THREE.MathUtils.damp(dampState.rightLid, tRightLid, 18, dt);
    dampState.blush = THREE.MathUtils.damp(dampState.blush, tBlush, 8, dt);
    dampState.reachWeight = THREE.MathUtils.damp(dampState.reachWeight, tReach, 8, dt);
    dampState.mudraWeight = THREE.MathUtils.damp(dampState.mudraWeight, tMudra, 7, dt);
    dampState.varadaWeight = THREE.MathUtils.damp(dampState.varadaWeight, tVarada, 7, dt);
    dampState.mandala = THREE.MathUtils.damp(dampState.mandala, tMandala, 6, dt);

    if (currentSculpt) {
      currentSculpt.root.rotation.y = THREE.MathUtils.damp(currentSculpt.root.rotation.y, activeGX * 0.09, 7, dt);
      currentSculpt.root.rotation.x = THREE.MathUtils.damp(currentSculpt.root.rotation.x, activeGY * 0.04, 7, dt);
      currentSculpt.headPivot.rotation.set(dampState.headPitch, dampState.headYaw, dampState.headRoll);
      const er = currentSculpt.eyeRig;
      er.left.pupilPivot.position.x = dampState.pupilX;
      er.right.pupilPivot.position.x = dampState.pupilX;
      er.left.pupilPivot.position.y = -0.004 + dampState.pupilY;
      er.right.pupilPivot.position.y = -0.004 + dampState.pupilY;
      er.left.lidPivot.rotation.x = dampState.leftLid;
      er.right.lidPivot.rotation.x = dampState.rightLid;
      er.left.arc.visible = lashL;
      er.right.arc.visible = lashR;
      er.blushMat.opacity = dampState.blush;
      for (const arm of currentSculpt.handRig.arms) {
        applyArmPose(arm, dampState.reachWeight, dampState.mudraWeight, dampState.varadaWeight, dt);
      }
      currentSculpt.auraMat.opacity = 0.16 + dampState.mandala * 0.18;
    } else if (currentGltf) {
      if (gltfHeadBone) gltfHeadBone.rotation.y = dampState.headYaw;
      else modelSlot.rotation.set(dampState.headPitch, dampState.headYaw + activeGX * 0.10, dampState.headRoll);
    }

    // Expanding concentric golden blessing ring (small -> wide) synced with the editor file blink!
    if (ringWave) {
      ringWave.t += dt;
      const p = Math.min(1, ringWave.t / 1.05);
      const ease = 1 - Math.pow(1 - p, 2);
      ringInner.scale.setScalar(0.32 + ease * 3.8);
      ringOuter.scale.setScalar(0.22 + ease * 4.3);
      shared.mat.mandalaGlow.opacity = (1 - p) * 0.88;
      if (p >= 0.30 && !ringWave.fired) {
        ringWave.fired = true;
        if (typeof callbacks.onRingWave === 'function') callbacks.onRingWave(currentDeity);
      }
      if (p >= 1) {
        ringWave = null;
        shared.mat.mandalaGlow.opacity = 0;
      }
    } else {
      shared.mat.mandalaGlow.opacity = 0;
    }

    // Gentle companion vahan sway / peacock tail fan / hop
    if (currentVahan) {
      let hopY = reducedMotion ? 0 : Math.sin(elapsed * 2.3 + 0.6) * 0.015;
      if (vahanHopTimer > 0) {
        vahanHopTimer = Math.max(0, vahanHopTimer - dt);
        hopY += Math.abs(Math.sin((vahanHopTimer / 0.72) * Math.PI * 2)) * 0.14;
        if (currentVahan.userData.tailPivot) {
          currentVahan.userData.tailPivot.scale.setScalar(1 + Math.sin((vahanHopTimer / 0.72) * Math.PI) * 0.18);
        }
      }
      vahanSlot.position.y = -0.78 + hopY;
    }

    if (sparkles.active) {
      sparkles.life += dt;
      for (let i = 0; i < sparkles.count; i++) {
        sparkles.pos[i * 3] += sparkles.vel[i * 3] * dt;
        sparkles.pos[i * 3 + 1] += sparkles.vel[i * 3 + 1] * dt;
        sparkles.pos[i * 3 + 2] += sparkles.vel[i * 3 + 2] * dt;
      }
      sparkles.geo.attributes.position.needsUpdate = true;
      sparkles.mat.opacity = Math.max(0, 1 - sparkles.life / 1.15);
      if (sparkles.life >= 1.15) sparkles.active = false;
    }

    composer.render();
  }

  renderer.setAnimationLoop(animate);

  return {
    setDeity,
    playOffering,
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
      clearSlot(vahanSlot);
      if (backdropMat.map) backdropMat.map.dispose();
      backdropMat.dispose();
      backdropMesh.geometry.dispose();
      arch.geometry.dispose();
      sparkles.geo.dispose();
      sparkles.mat.dispose();
      ringInner.geometry.dispose();
      ringOuter.geometry.dispose();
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
