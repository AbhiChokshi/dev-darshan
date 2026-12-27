// Real-time sculpted 3D devotional stage powered by offline Three.js r188 (WebGLRenderer).
// Dual loader: custom <deity-id>.glb via GLTFLoader + AnimationMixer, with sculpted vinyl/clay 3D bust fallback for all 56 deities.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const GOLD = 0xf6c945;
const BRASS = 0xd99b26;
const DARK_BROWN = 0x241610;
const EYE_WHITE = 0xfefcf8;

function disposeObject(root) {
  if (!root) return;
  const seenGeo = new Set();
  const seenMat = new Set();
  const seenTex = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      obj.geometry.dispose();
    }
    const mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
    for (const mat of mats) {
      if (!mat || seenMat.has(mat)) continue;
      seenMat.add(mat);
      for (const val of Object.values(mat)) {
        if (val && val.isTexture && !seenTex.has(val)) {
          seenTex.add(val);
          val.dispose();
        }
      }
      mat.dispose();
    }
    if (typeof obj.dispose === 'function') obj.dispose();
  });
}

function makeClayMat(color, roughness = 0.54, clearcoat = 0.22) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.0,
    clearcoat,
    clearcoatRoughness: 0.46,
    diffuseRoughness: 0.32,
  });
}

function makeRobeMat(color, trimHex) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.45,
    sheenColor: new THREE.Color(trimHex || GOLD),
    sheenRoughness: 0.65,
  });
}

function makeGoldMat(color = GOLD, roughness = 0.24) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.88,
    roughness,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
  });
}

function makeBackdropTexture(bgTop, bgBot, aura) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 192);
  g.addColorStop(0, bgTop || '#3b1c2c');
  g.addColorStop(1, bgBot || '#7a2f3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 192);
  const rg = ctx.createRadialGradient(128, 86, 10, 128, 86, 120);
  rg.addColorStop(0, `${aura || '#ffd166'}66`);
  rg.addColorStop(0.55, `${aura || '#ffd166'}1c`);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 256, 192);
  // Subtle corner bokeh motes
  ctx.fillStyle = 'rgba(255,244,200,0.09)';
  for (const [x, y, r] of [[34, 42, 18], [220, 52, 22], [58, 152, 14], [210, 140, 16]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildLotusPedestal() {
  const group = new THREE.Group();
  const brassBase = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.0, -0.18),
      new THREE.Vector2(0.84, -0.18),
      new THREE.Vector2(0.88, -0.10),
      new THREE.Vector2(0.76, -0.02),
      new THREE.Vector2(0.68, 0.02),
      new THREE.Vector2(0.0, 0.02),
    ], 32),
    makeGoldMat(BRASS, 0.28),
  );
  brassBase.receiveShadow = true;
  brassBase.castShadow = true;
  group.add(brassBase);

  const outerPetalMat = makeClayMat(0xe86c96, 0.44, 0.28);
  const innerPetalMat = makeClayMat(0xf8a6c1, 0.42, 0.3);
  const petalGeo = new THREE.SphereGeometry(0.19, 14, 10);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, outerPetalMat);
    p.scale.set(0.82, 0.42, 1.45);
    p.position.set(Math.sin(a) * 0.62, 0.02, Math.cos(a) * 0.62);
    p.rotation.y = a;
    p.rotation.x = 0.28;
    p.receiveShadow = true;
    group.add(p);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const p = new THREE.Mesh(petalGeo, innerPetalMat);
    p.scale.set(0.72, 0.38, 1.18);
    p.position.set(Math.sin(a) * 0.45, 0.08, Math.cos(a) * 0.45);
    p.rotation.y = a;
    p.rotation.x = 0.42;
    group.add(p);
  }
  return group;
}

function buildBrassThali() {
  const group = new THREE.Group();
  const plateGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.30, 0.0),
    new THREE.Vector2(0.36, 0.03),
    new THREE.Vector2(0.41, 0.065),
    new THREE.Vector2(0.39, 0.072),
    new THREE.Vector2(0.32, 0.022),
    new THREE.Vector2(0.0, 0.018),
  ], 36);
  const plate = new THREE.Mesh(plateGeo, makeGoldMat(0xf4c430, 0.22));
  plate.receiveShadow = true;
  plate.castShadow = true;
  group.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.398, 0.012, 8, 36), makeGoldMat(0xffe082, 0.18));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.068;
  group.add(rim);
  return group;
}

function buildDiyaMesh() {
  const group = new THREE.Group();
  const clay = makeClayMat(0xc24f1f, 0.65, 0.1);
  const bowlGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.18, 0.06),
    new THREE.Vector2(0.19, 0.095),
    new THREE.Vector2(0.155, 0.092),
    new THREE.Vector2(0.11, 0.03),
    new THREE.Vector2(0.0, 0.028),
  ], 24);
  const bowl = new THREE.Mesh(bowlGeo, clay);
  bowl.castShadow = true;
  group.add(bowl);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.176, 0.01, 8, 24), makeGoldMat(BRASS, 0.3));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.094;
  group.add(rim);

  const oil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.014, 20),
    new THREE.MeshPhysicalMaterial({ color: 0x78350f, roughness: 0.18, clearcoat: 0.8 }),
  );
  oil.position.y = 0.062;
  group.add(oil);

  const flameGroup = new THREE.Group();
  flameGroup.position.set(0.03, 0.11, 0.04);
  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.052, 0.16, 12),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 }),
  );
  outerFlame.position.y = 0.06;
  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.028, 0.095, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
  );
  innerFlame.position.y = 0.042;
  flameGroup.add(outerFlame, innerFlame);
  group.add(flameGroup);

  return { group, flameGroup };
}

function buildEyeRig(skinHex, isWideJoy = false) {
  const root = new THREE.Group();
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: EYE_WHITE, roughness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.1 });
  const irisColor = isWideJoy ? 0x111111 : DARK_BROWN;
  const irisMat = new THREE.MeshPhysicalMaterial({ color: irisColor, roughness: 0.12, clearcoat: 0.9 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lidMat = makeClayMat(skinHex, 0.54, 0.22);
  const lashMat = new THREE.MeshBasicMaterial({ color: 0x2b1810 });

  const makeOneEye = (side) => {
    const g = new THREE.Group();
    const rx = isWideJoy ? 0.105 : 0.088;
    const ry = isWideJoy ? 0.105 : 0.092;
    g.position.set(side * 0.142, 0.032, 0.345);
    g.rotation.y = side * 0.30;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(rx, 20, 16), whiteMat);
    sclera.scale.set(1, ry / rx, 0.58);
    g.add(sclera);

    if (isWideJoy) {
      const redRing = new THREE.Mesh(new THREE.TorusGeometry(rx * 0.94, 0.011, 8, 24), new THREE.MeshBasicMaterial({ color: 0xc81e1e }));
      redRing.position.z = 0.018;
      g.add(redRing);
    }

    const pupilPivot = new THREE.Group();
    pupilPivot.position.set(0, -0.004, rx * 0.50);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(isWideJoy ? 0.056 : 0.050, 16, 12), irisMat);
    iris.scale.set(1, 1.05, 0.45);
    pupilPivot.add(iris);

    const catch1 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), catchMat);
    catch1.position.set(-0.018, 0.02, 0.022);
    const catch2 = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), catchMat);
    catch2.position.set(0.018, -0.016, 0.021);
    pupilPivot.add(catch1, catch2);
    g.add(pupilPivot);

    // Upper eyelid shell rotates down around eye center to cover sclera + iris completely on blink/wink.
    const lidPivot = new THREE.Group();
    const lidGeo = new THREE.SphereGeometry(rx * 1.13, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58);
    const lidMesh = new THREE.Mesh(lidGeo, lidMat);
    lidMesh.scale.set(1.04, (ry / rx) * 1.06, 0.72);
    lidPivot.rotation.x = -1.16;
    lidPivot.add(lidMesh);
    g.add(lidPivot);

    // Gentle smiling lash arc revealed when winking/blinking.
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(rx * 0.78, 0.010, 8, 16, Math.PI * 0.85),
      lashMat,
    );
    arc.rotation.z = Math.PI * 1.075;
    arc.position.set(0, -0.008, rx * 0.86);
    arc.visible = false;
    g.add(arc);

    // Subtle arched eyebrow
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.011, 6, 14, Math.PI * 0.62),
      lashMat,
    );
    brow.position.set(0, 0.056, 0.044);
    brow.rotation.z = Math.PI * 0.19;
    g.add(brow);

    root.add(g);
    return { g, pupilPivot, lidPivot, arc };
  };

  const left = makeOneEye(-1);
  const right = makeOneEye(1);

  // Soft rosy blush ovals below outer eyes (brighten during affectionate wink)
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.28, depthWrite: false });
  for (const side of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.068, 16), blushMat);
    b.scale.set(1.25, 0.72, 1);
    b.position.set(side * 0.225, -0.072, 0.342);
    b.rotation.y = side * 0.50;
    root.add(b);
  }

  return { root, left, right, blushMat };
}

function buildCrown(crownType, trimHex) {
  const g = new THREE.Group();
  const gold = makeGoldMat(trimHex || GOLD, 0.22);
  const ruby = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.12, metalness: 0.2, clearcoat: 1 });
  const emerald = new THREE.MeshPhysicalMaterial({ color: 0x059669, roughness: 0.14, metalness: 0.2, clearcoat: 1 });

  if (crownType === 'jata') {
    const hair = makeClayMat(0x272026, 0.78, 0.08);
    const bun = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.32, 0.0),
        new THREE.Vector2(0.30, 0.14),
        new THREE.Vector2(0.20, 0.30),
        new THREE.Vector2(0.14, 0.42),
        new THREE.Vector2(0.0, 0.48),
      ], 24),
      hair,
    );
    g.add(bun);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.024, 8, 28), makeClayMat(0x9a3412, 0.55, 0.15));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.03;
    g.add(band);
    return g;
  }

  if (crownType === 'leaf') {
    const leafMat = makeClayMat(0x16a34a, 0.5, 0.2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), leafMat);
      leaf.scale.set(0.7, 1.5, 0.35);
      leaf.position.set(Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15);
      leaf.rotation.set(0.45, a, 0);
      g.add(leaf);
    }
    return g;
  }

  const pts = crownType === 'kirit'
    ? [[0, 0], [0.33, 0], [0.35, 0.08], [0.27, 0.18], [0.22, 0.38], [0.16, 0.50], [0.06, 0.58], [0, 0.62]]
    : [[0, 0], [0.33, 0], [0.36, 0.09], [0.28, 0.16], [0.21, 0.32], [0.10, 0.42], [0, 0.48]];
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28), gold);
  mesh.castShadow = true;
  g.add(mesh);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 10, 28), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;
  g.add(rim);
  const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.055), ruby);
  jewel.position.set(0, 0.14, 0.30);
  g.add(jewel);
  for (const s of [-1, 1]) {
    const sideGem = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), emerald);
    sideGem.position.set(s * 0.21, 0.10, 0.23);
    g.add(sideGem);
  }
  const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), gold);
  kalash.position.y = crownType === 'kirit' ? 0.64 : 0.50;
  g.add(kalash);

  if (crownType === 'flame') {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.24, 12),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    flame.position.y = 0.58;
    g.add(flame);
  }

  if (crownType === 'morpankh') {
    const feather = new THREE.Group();
    feather.position.set(0.18, 0.34, 0.06);
    feather.rotation.z = -0.34;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.42, 8), makeGoldMat(0x16a34a, 0.4));
    feather.add(stem);
    const fan = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), makeClayMat(0x0f766e, 0.35, 0.4));
    fan.scale.set(0.88, 1.28, 0.24);
    fan.position.y = 0.21;
    feather.add(fan);
    const eyeRing = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 8), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    eyeRing.scale.set(0.9, 1.1, 0.3);
    eyeRing.position.set(0, 0.22, 0.024);
    feather.add(eyeRing);
    const eyeCore = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0x1e3a8a }));
    eyeCore.scale.set(0.9, 1.1, 0.32);
    eyeCore.position.set(0, 0.22, 0.036);
    feather.add(eyeCore);
    g.add(feather);
  }
  return g;
}

function buildTilak(tilakType) {
  const g = new THREE.Group();
  const white = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const red = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const gold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  if (tilakType === 'tripundra' || tilakType === 'tripundra-eye' || tilakType === 'vibhuti') {
    for (const dy of [-0.032, 0, 0.032]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.012), white);
      line.position.set(0, 0.165 + dy, 0.382 - Math.abs(dy) * 0.2);
      g.add(line);
    }
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(tilakType === 'tripundra-eye' ? 0.024 : 0.020, 10, 8),
      red,
    );
    dot.scale.set(0.75, tilakType === 'tripundra-eye' ? 1.4 : 1, 0.4);
    dot.position.set(0, 0.165, 0.390);
    g.add(dot);
  } else if (tilakType === 'urdhva' || tilakType === 'namam') {
    for (const s of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.012), white);
      bar.position.set(s * 0.028, 0.18, 0.380);
      bar.rotation.z = s * -0.18;
      g.add(bar);
    }
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.08, 0.014), red);
    mid.position.set(0, 0.175, 0.386);
    g.add(mid);
  } else if (tilakType === 'sun') {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), gold);
    sun.scale.set(1, 1, 0.35);
    sun.position.set(0, 0.175, 0.382);
    g.add(sun);
  } else if (tilakType === 'crescent') {
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 16, Math.PI), white);
    c.rotation.z = Math.PI;
    c.position.set(0, 0.18, 0.380);
    g.add(c);
  } else {
    const bindi = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), tilakType === 'chandan' ? gold : red);
    bindi.scale.set(1, 1.08, 0.38);
    bindi.position.set(0, 0.175, 0.384);
    g.add(bindi);
  }
  return g;
}

function buildSideEmblem(emblem) {
  const g = new THREE.Group();
  const gold = makeGoldMat(GOLD, 0.22);
  if (emblem === 'trishul') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.35, 10), gold);
    g.add(shaft);
    const mid = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.24, 10), gold);
    mid.position.y = 0.72;
    g.add(mid);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 8, 20, Math.PI), gold);
    arc.rotation.z = Math.PI;
    arc.position.y = 0.56;
    g.add(arc);
    for (const s of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 8), gold);
      tip.position.set(s * 0.11, 0.62, 0);
      g.add(tip);
    }
  } else if (emblem === 'gada') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 1.0, 10), gold);
    g.add(shaft);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), gold);
    head.position.y = 0.48;
    g.add(head);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 10), gold);
    finial.position.y = 0.64;
    g.add(finial);
  } else if (emblem === 'vel') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.25, 10), gold);
    g.add(shaft);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.34, 4), gold);
    blade.scale.set(1, 1, 0.32);
    blade.position.y = 0.68;
    g.add(blade);
  } else if (emblem === 'gear') {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.036, 8, 20), gold);
    g.add(wheel);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), gold);
      t.position.set(Math.sin(a) * 0.21, Math.cos(a) * 0.21, 0);
      t.rotation.z = -a;
      g.add(t);
    }
  } else if (emblem === 'bow') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.022, 8, 28, Math.PI * 0.85), gold);
    bow.rotation.z = -Math.PI * 0.42;
    g.add(bow);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.84, 6), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    str.position.x = 0.12;
    g.add(str);
  } else if (emblem === 'veena') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), makeClayMat(0x9a4b1e, 0.35, 0.4));
    body.position.y = -0.22;
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.86, 10), gold);
    neck.position.y = 0.20;
    neck.rotation.z = 0.18;
    g.add(neck);
    const gourd = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), gold);
    gourd.position.set(-0.08, 0.56, 0);
    g.add(gourd);
  } else if (emblem === 'flute') {
    const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.92, 12), gold);
    flute.rotation.z = Math.PI / 2 - 0.16;
    g.add(flute);
    return g;
  } else {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 20), gold);
    g.add(halo);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), makeClayMat(0xf472b6, 0.4, 0.35));
    g.add(orb);
  }
  return g;
}

function buildDeityBust(deity) {
  const v = deity.visual;
  const root = new THREE.Group();
  const isTulsi = v.kind === 'nature-tulsi';
  const skinMat = makeClayMat(v.skin, 0.52, 0.24);
  const robeMat = makeRobeMat(v.robe, v.trim);
  const goldMat = makeGoldMat(v.trim || GOLD, 0.24);

  // Soft golden aura halo behind head
  const auraMat = new THREE.MeshBasicMaterial({ color: v.aura || 0xffd166, transparent: true, opacity: 0.26, depthWrite: false });
  const auraDisc = new THREE.Mesh(new THREE.CircleGeometry(0.66, 36), auraMat);
  auraDisc.position.set(0, 0.54, -0.44);
  root.add(auraDisc);
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.024, 10, 48), makeGoldMat(GOLD, 0.2));
  haloRing.position.set(0, 0.54, -0.42);
  root.add(haloRing);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.46, 0);

  if (isTulsi) {
    // Tulsi Mata: sculpted terracotta Vrinda pot + lush layered leaves + subtle serene smile.
    const pot = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, -0.42),
        new THREE.Vector2(0.28, -0.42),
        new THREE.Vector2(0.36, -0.10),
        new THREE.Vector2(0.38, 0.06),
        new THREE.Vector2(0.42, 0.14),
        new THREE.Vector2(0.35, 0.16),
        new THREE.Vector2(0.32, 0.08),
        new THREE.Vector2(0, 0.08),
      ], 28),
      makeClayMat(0xc24f1f, 0.58, 0.16),
    );
    pot.castShadow = true;
    root.add(pot);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.02, 8, 28), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.02;
    root.add(band);

    const leafMat = makeClayMat(0x22c55e, 0.42, 0.28);
    const deepLeafMat = makeClayMat(0x15803d, 0.48, 0.2);
    for (let ring = 0; ring < 3; ring++) {
      const count = 8 - ring * 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring * 0.4;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16 - ring * 0.025, 12, 8), ring % 2 ? leafMat : deepLeafMat);
        leaf.scale.set(0.65, 1.35, 0.28);
        leaf.position.set(Math.sin(a) * (0.28 - ring * 0.09), -0.16 + ring * 0.18, Math.cos(a) * (0.28 - ring * 0.09));
        leaf.rotation.set(0.55 - ring * 0.15, a, 0);
        headPivot.add(leaf);
      }
    }
    const manjari = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.26, 8), makeClayMat(0xa855f7, 0.5, 0.2));
    manjari.position.y = 0.34;
    headPivot.add(manjari);
    root.add(headPivot);
    return { root, headPivot, eyeRig: null, haloRing, auraMat, isTulsi: true };
  }

  // Sculpted Bal-Leela Torso
  const torso = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.50, -0.44),
      new THREE.Vector2(0.49, -0.22),
      new THREE.Vector2(0.40, 0.02),
      new THREE.Vector2(0.28, 0.16),
      new THREE.Vector2(0.16, 0.22),
      new THREE.Vector2(0.0, 0.23),
    ], 32),
    robeMat,
  );
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Metallic gold collar & draped necklace (haar)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.030, 10, 28), goldMat);
  collar.rotation.x = Math.PI / 2 + 0.22;
  collar.position.set(0, 0.14, 0.05);
  root.add(collar);
  const haar = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 8, 28, Math.PI * 1.15), goldMat);
  haar.position.set(0, -0.02, 0.26);
  haar.rotation.z = Math.PI * 0.92;
  root.add(haar);

  // Soft rounded shoulders & hands resting warmly toward viewer (Blessing / Abhaya & Modak poise)
  for (const s of [-1, 1]) {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), skinMat);
    hand.position.set(s * 0.30, -0.20, 0.35);
    hand.castShadow = true;
    root.add(hand);
    const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.015, 8, 16), goldMat);
    bangle.position.set(s * 0.30, -0.17, 0.29);
    bangle.rotation.x = Math.PI / 2.2;
    root.add(bangle);
  }

  // Head Sphere (warm sculpted vinyl proportions)
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.415, 32, 24), skinMat);
  headMesh.scale.set(1.03, 0.98, 0.96);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Ears + gold ear ornaments (kundal)
  if (v.kind === 'ganesh') {
    const innerEarMat = makeClayMat(0xf4a9a8, 0.55, 0.15);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 14), skinMat);
      ear.scale.set(0.72, 1.06, 0.24);
      ear.position.set(s * 0.48, 0.03, -0.06);
      ear.rotation.y = s * -0.28;
      ear.castShadow = true;
      headPivot.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 10), innerEarMat);
      inner.scale.set(0.62, 0.92, 0.18);
      inner.position.set(s * 0.46, 0.03, -0.01);
      inner.rotation.y = s * -0.28;
      headPivot.add(inner);
    }
    // Gracefully curved trunk (TubeGeometry) + tusks!
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.02, 0.34),
      new THREE.Vector3(0, -0.12, 0.46),
      new THREE.Vector3(-0.04, -0.28, 0.47),
      new THREE.Vector3(-0.15, -0.37, 0.40),
      new THREE.Vector3(-0.20, -0.31, 0.35),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 22, 0.088, 16, false), skinMat);
    trunk.castShadow = true;
    headPivot.add(trunk);
    const trunkTip = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 10), skinMat);
    trunkTip.position.set(-0.20, -0.31, 0.35);
    headPivot.add(trunkTip);
    const trunkBand = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.012, 8, 18), goldMat);
    trunkBand.position.set(-0.02, -0.20, 0.47);
    trunkBand.rotation.x = Math.PI / 2.2;
    headPivot.add(trunkBand);
    const ivory = makeClayMat(0xfffbeb, 0.28, 0.4);
    const rightTusk = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.15, 10), ivory);
    rightTusk.position.set(0.14, -0.16, 0.35);
    rightTusk.rotation.set(0.9, 0.25, -0.32);
    const leftTusk = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 10), ivory);
    leftTusk.position.set(-0.14, -0.15, 0.35);
    leftTusk.rotation.set(0.9, -0.25, 0.32);
    headPivot.add(rightTusk, leftTusk);
  } else {
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), skinMat);
      ear.scale.set(0.55, 1.0, 0.65);
      ear.position.set(s * 0.40, -0.02, 0.0);
      headPivot.add(ear);
      const kundal = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 14), goldMat);
      kundal.position.set(s * 0.415, -0.09, 0.02);
      kundal.rotation.y = Math.PI / 2;
      headPivot.add(kundal);
    }
    // Gentle small nose & warm smile arc
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), skinMat);
    nose.scale.set(0.85, 1.05, 0.9);
    nose.position.set(0, -0.055, 0.388);
    headPivot.add(nose);
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.014, 8, 18, Math.PI * 0.72),
      makeClayMat(0x9f2c3f, 0.35, 0.35),
    );
    smile.position.set(0, -0.118, 0.348);
    smile.rotation.z = Math.PI * 1.14;
    headPivot.add(smile);
  }

  // Flowing hair locks for Devi / Subhadra / gentle mane halo for Narasimha
  if (v.kind === 'devi' || v.kind === 'subhadra') {
    const hairMat = makeClayMat(0x231a21, 0.65, 0.14);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.45, 22, 16), hairMat);
    backHair.scale.set(1.06, 1.15, 0.72);
    backHair.position.set(0, -0.06, -0.16);
    headPivot.add(backHair);
    for (const s of [-1, 1]) {
      const sideHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.34, 6, 10), hairMat);
      sideHair.position.set(s * 0.38, -0.22, -0.05);
      headPivot.add(sideHair);
    }
  } else if (v.kind === 'narasimha') {
    const maneMat = makeClayMat(0xd97706, 0.68, 0.12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), maneMat);
      tuft.position.set(Math.sin(a) * 0.44, Math.cos(a) * 0.44, -0.10);
      headPivot.add(tuft);
    }
  }

  if (v.beard) {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), makeClayMat(0xf1f5f9, 0.72, 0.05));
    beard.scale.set(0.95, 1.12, 0.56);
    beard.position.set(0, -0.34, 0.23);
    headPivot.add(beard);
  }

  // Glossy 3D eyes with eyelid shells & rosy blush
  const eyeRig = buildEyeRig(v.skin, v.kind === 'jagannath' || v.kind === 'subhadra');
  headPivot.add(eyeRig.root);

  // Forehead Tilak
  headPivot.add(buildTilak(v.tilak));

  // Crown / Jata
  const crown = buildCrown(v.crown, v.trim);
  crown.position.y = 0.27;
  headPivot.add(crown);

  // Shiva's silver crescent moon beside Jata
  if (v.kind === 'shiva') {
    const moon = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.022, 8, 18, Math.PI * 1.25), new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
    moon.position.set(0.24, 0.46, 0.08);
    moon.rotation.z = -0.7;
    headPivot.add(moon);
  }

  root.add(headPivot);

  // Held flute for Krishna or side sacred emblem
  if (v.emblem === 'flute') {
    const flute = buildSideEmblem('flute');
    flute.position.set(0.06, -0.06, 0.42);
    root.add(flute);
  } else if (v.emblem) {
    const emb = buildSideEmblem(v.emblem);
    emb.position.set(0.76, 0.16, -0.06);
    emb.scale.setScalar(0.84);
    root.add(emb);
  }

  return { root, headPivot, eyeRig, haloRing, auraMat, isTulsi: false };
}

function buildVahan3D(vahanKey) {
  const g = new THREE.Group();
  const gold = makeGoldMat(GOLD, 0.24);
  const darkEye = new THREE.MeshBasicMaterial({ color: 0x1a120d });
  const eyeCatch = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const addTinyEyes = (parent, x, y, z, r = 0.026) => {
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), darkEye);
      e.position.set(s * x, y, z);
      const c = new THREE.Mesh(new THREE.SphereGeometry(r * 0.34, 6, 6), eyeCatch);
      c.position.set(s * x - r * 0.25, y + r * 0.25, z + r * 0.85);
      parent.add(e, c);
    }
  };

  if (vahanKey === 'mushak') {
    // Adorable plump 3D Mushak beside Ganesh's lotus pedestal!
    const grey = makeClayMat(0x8d95a5, 0.56, 0.18);
    const pink = makeClayMat(0xf4a9a8, 0.5, 0.18);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 14), grey);
    body.scale.set(0.95, 0.86, 1.12);
    body.position.set(0, 0.14, 0);
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), grey);
    head.position.set(0.05, 0.26, 0.16);
    head.castShadow = true;
    g.add(head);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), pink);
    snout.position.set(0.06, 0.24, 0.295);
    g.add(snout);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 10), grey);
      ear.scale.set(0.92, 0.96, 0.34);
      ear.position.set(0.05 + s * 0.105, 0.37, 0.12);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), pink);
      inner.scale.set(0.9, 0.9, 0.3);
      inner.position.set(0.05 + s * 0.105, 0.37, 0.145);
      g.add(ear, inner);
    }
    const eyes = new THREE.Group();
    eyes.position.set(0.05, 0.285, 0.265);
    addTinyEyes(eyes, 0.052, 0, 0, 0.022);
    g.add(eyes);
    const tail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.08, -0.18),
        new THREE.Vector3(-0.14, 0.07, -0.26),
        new THREE.Vector3(-0.24, 0.16, -0.20),
        new THREE.Vector3(-0.18, 0.24, -0.12),
      ]), 14, 0.018, 8, false),
      pink,
    );
    g.add(tail);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), gold);
    bell.position.set(0.03, 0.16, 0.20);
    g.add(bell);
    g.rotation.y = 0.42;
    return g;
  }

  if (vahanKey === 'nandi' || vahanKey === 'kamadhenu') {
    const white = makeClayMat(0xf8fafc, 0.48, 0.22);
    const cloth = makeRobeMat(vahanKey === 'nandi' ? 0xc2410c : 0xea580c, GOLD);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 14), white);
    body.scale.set(0.95, 0.80, 1.32);
    body.position.set(0, 0.15, 0);
    body.castShadow = true;
    g.add(body);
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.26), cloth);
    drape.position.set(0, 0.22, -0.02);
    g.add(drape);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), white);
    head.position.set(0.04, 0.29, 0.22);
    g.add(head);
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 8), gold);
      horn.position.set(0.04 + s * 0.09, 0.41, 0.18);
      horn.rotation.z = s * -0.42;
      g.add(horn);
    }
    const eyes = new THREE.Group();
    eyes.position.set(0.04, 0.31, 0.33);
    addTinyEyes(eyes, 0.055, 0, 0, 0.022);
    g.add(eyes);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), gold);
    bell.position.set(0.04, 0.18, 0.26);
    g.add(bell);
    g.rotation.y = 0.48;
    return g;
  }

  if (vahanKey === 'mayura') {
    const teal = makeClayMat(0x0f766e, 0.34, 0.45);
    const blue = makeClayMat(0x1d4ed8, 0.34, 0.48);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), blue);
    body.scale.set(0.85, 1.0, 1.15);
    body.position.set(0, 0.18, 0);
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 0.26, 10), blue);
    neck.position.set(0.04, 0.34, 0.10);
    neck.rotation.x = 0.2;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), blue);
    head.position.set(0.05, 0.46, 0.13);
    g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 8), gold);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0.05, 0.45, 0.21);
    g.add(beak);
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.28;
      const fan = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), teal);
      fan.scale.set(0.75, 1.35, 0.18);
      fan.position.set(Math.sin(a) * 0.28, 0.28 + Math.cos(a) * 0.16, -0.14);
      fan.rotation.z = -a;
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), gold);
      spot.position.set(Math.sin(a) * 0.34, 0.33 + Math.cos(a) * 0.18, -0.11);
      g.add(fan, spot);
    }
    g.rotation.y = 0.42;
    return g;
  }

  if (vahanKey === 'simha' || vahanKey === 'tiger') {
    const fur = makeClayMat(vahanKey === 'tiger' ? 0xea580c : 0xeab308, 0.56, 0.16);
    const mane = makeClayMat(vahanKey === 'tiger' ? 0x1e1b18 : 0xb45309, 0.68, 0.1);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), fur);
    body.scale.set(0.92, 0.84, 1.25);
    body.position.y = 0.15;
    g.add(body);
    if (vahanKey === 'simha') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), mane);
      m.position.set(0, 0.28, 0.14);
      g.add(m);
    }
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), fur);
    head.position.set(0, 0.28, 0.21);
    g.add(head);
    const eyes = new THREE.Group();
    eyes.position.set(0, 0.30, 0.325);
    addTinyEyes(eyes, 0.052, 0, 0, 0.022);
    g.add(eyes);
    g.rotation.y = 0.42;
    return g;
  }

  if (vahanKey === 'uluka' || vahanKey === 'garuda' || vahanKey === 'crow') {
    const bodyColor = vahanKey === 'uluka' ? 0xf5f5f4 : vahanKey === 'crow' ? 0x334155 : 0xd97706;
    const mat = makeClayMat(bodyColor, 0.48, 0.24);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), mat);
    body.scale.set(0.95, 1.15, 0.9);
    body.position.y = 0.19;
    body.castShadow = true;
    g.add(body);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), vahanKey === 'garuda' ? gold : mat);
      wing.scale.set(0.45, 1.25, 0.72);
      wing.position.set(s * 0.17, 0.20, -0.02);
      wing.rotation.z = s * 0.28;
      g.add(wing);
    }
    const eyes = new THREE.Group();
    eyes.position.set(0, 0.26, 0.145);
    addTinyEyes(eyes, 0.058, 0, 0, vahanKey === 'uluka' ? 0.030 : 0.022);
    g.add(eyes);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 8), gold);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.21, 0.185);
    g.add(beak);
    g.rotation.y = 0.45;
    return g;
  }

  if (vahanKey === 'hamsa') {
    const white = makeClayMat(0xf8fafc, 0.36, 0.34);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), white);
    body.scale.set(0.9, 0.75, 1.3);
    body.position.y = 0.12;
    g.add(body);
    const neck = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.16, 0.14),
        new THREE.Vector3(0, 0.32, 0.22),
        new THREE.Vector3(0, 0.42, 0.14),
        new THREE.Vector3(0, 0.42, 0.22),
      ]), 16, 0.042, 10, false),
      white,
    );
    g.add(neck);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 8), makeClayMat(0xf97316, 0.4, 0.2));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.42, 0.27);
    g.add(beak);
    g.rotation.y = 0.42;
    return g;
  }

  if (vahanKey === 'vayu') {
    for (let i = 0; i < 3; i++) {
      const swirl = new THREE.Mesh(
        new THREE.TorusGeometry(0.15 + i * 0.04, 0.016, 8, 22, Math.PI * 1.4),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7 }),
      );
      swirl.position.set(0, 0.14 + i * 0.11, 0);
      swirl.rotation.set(Math.PI / 2.6, 0, i * 0.9);
      g.add(swirl);
    }
    return g;
  }

  if (vahanKey === 'lotus-seat') {
    const miniLotus = new THREE.Group();
    const petalMat = makeClayMat(0xf472b6, 0.4, 0.3);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), petalMat);
      p.scale.set(0.6, 0.45, 1.3);
      p.position.set(Math.sin(a) * 0.12, 0.12, Math.cos(a) * 0.12);
      p.rotation.set(0.35, a, 0);
      miniLotus.add(p);
    }
    return miniLotus;
  }

  // Remaining distinct companions (elephant, makara, kurma, chariot, antelope, ram, horse, mongoose, gardabha, sheshnag)
  const palette = {
    elephant: 0xf1f5f9,
    makara: 0x0d9488,
    kurma: 0x0f766e,
    chariot: 0xd97706,
    antelope: 0xc2956b,
    ram: 0xf59e0b,
    horse: 0xf8fafc,
    mongoose: 0xa16207,
    gardabha: 0x94a3b8,
    sheshnag: 0x475569,
  };
  const mat = makeClayMat(palette[vahanKey] || 0xf4c430, 0.5, 0.22);
  if (vahanKey === 'chariot') {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.026, 8, 20), gold);
    wheel.position.y = 0.19;
    g.add(wheel);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), gold);
      spoke.position.y = 0.19;
      spoke.rotation.z = (i / 6) * Math.PI;
      g.add(spoke);
    }
    return g;
  }
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), mat);
  body.scale.set(0.95, 0.85, 1.25);
  body.position.y = 0.14;
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), mat);
  head.position.set(0, 0.26, 0.19);
  g.add(head);
  const eyes = new THREE.Group();
  eyes.position.set(0, 0.28, 0.285);
  addTinyEyes(eyes, 0.045, 0, 0, 0.019);
  g.add(eyes);
  if (vahanKey === 'elephant') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.22, 8), mat);
    trunk.position.set(0, 0.16, 0.31);
    trunk.rotation.x = 0.35;
    g.add(trunk);
  }
  g.rotation.y = 0.42;
  return g;
}

function buildOffering3D(iconKey) {
  const g = new THREE.Group();
  const gold = makeGoldMat(GOLD, 0.24);
  if (iconKey === 'modak') {
    const m = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.14, 0.01),
        new THREE.Vector2(0.16, 0.07),
        new THREE.Vector2(0.12, 0.16),
        new THREE.Vector2(0.05, 0.24),
        new THREE.Vector2(0, 0.29),
      ], 14),
      makeClayMat(0xfde68a, 0.38, 0.32),
    );
    m.castShadow = true;
    g.add(m);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), makeClayMat(0xd97706, 0.4, 0.2));
    tip.position.y = 0.29;
    g.add(tip);
    return g;
  }
  if (iconKey === 'makhan' || iconKey === 'mishri') {
    const pot = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.11, 0),
        new THREE.Vector2(0.16, 0.08),
        new THREE.Vector2(0.13, 0.16),
        new THREE.Vector2(0.10, 0.18),
        new THREE.Vector2(0.12, 0.21),
        new THREE.Vector2(0.09, 0.21),
        new THREE.Vector2(0.08, 0.14),
        new THREE.Vector2(0, 0.14),
      ], 20),
      makeClayMat(0xb45309, 0.56, 0.15),
    );
    g.add(pot);
    const butterMat = makeClayMat(0xfffbeb, 0.32, 0.35);
    for (const [x, y, z, r] of [[0, 0.21, 0, 0.08], [-0.05, 0.20, 0.04, 0.055], [0.05, 0.20, 0.03, 0.055]]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), butterMat);
      b.position.set(x, y, z);
      g.add(b);
    }
    for (const [x, y, z] of [[0.04, 0.27, 0.02], [-0.04, 0.25, 0.05]]) {
      const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.026), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.1, clearcoat: 1 }));
      cr.position.set(x, y, z);
      g.add(cr);
    }
    return g;
  }
  if (iconKey === 'laddu' || iconKey === 'laddu-yellow' || iconKey === 'laddu-til') {
    const c = iconKey === 'laddu-til' ? 0x3f3f46 : iconKey === 'laddu-yellow' ? 0xfacc15 : 0xf59e0b;
    const mat = makeClayMat(c, 0.46, 0.24);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), mat);
    core.position.y = 0.13;
    g.add(core);
    for (let i = 0; i < 18; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / 18);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), mat);
      bead.position.set(Math.sin(phi) * Math.cos(theta) * 0.13, 0.13 + Math.cos(phi) * 0.13, Math.sin(phi) * Math.sin(theta) * 0.13);
      g.add(bead);
    }
    const pista = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), makeClayMat(0x84cc16, 0.4, 0.2));
    pista.scale.set(1.2, 0.35, 0.7);
    pista.position.set(0, 0.275, 0);
    g.add(pista);
    return g;
  }
  if (iconKey === 'kheer' || iconKey === 'bowl' || iconKey === 'rice' || iconKey === 'halwa' || iconKey === 'cup') {
    const bowl = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.09, 0),
        new THREE.Vector2(0.17, 0.08),
        new THREE.Vector2(0.19, 0.16),
        new THREE.Vector2(0.165, 0.16),
        new THREE.Vector2(0.10, 0.05),
        new THREE.Vector2(0, 0.05),
      ], 22),
      gold,
    );
    g.add(bowl);
    const fillHex = iconKey === 'halwa' ? 0xea580c : iconKey === 'rice' ? 0xfacc15 : 0xfffbeb;
    const fill = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 10), makeClayMat(fillHex, 0.28, 0.45));
    fill.scale.set(1, 0.28, 1);
    fill.position.y = 0.145;
    g.add(fill);
    return g;
  }
  if (iconKey === 'bilva' || iconKey === 'tulsi' || iconKey === 'durva') {
    const leafMat = makeClayMat(iconKey === 'bilva' ? 0x15803d : 0x22c55e, 0.42, 0.26);
    for (const [x, y, z, rz] of [[0, 0.16, 0, 0], [-0.11, 0.09, 0.02, 0.7], [0.11, 0.09, 0.02, -0.7]]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), leafMat);
      leaf.scale.set(0.65, 1.3, 0.25);
      leaf.position.set(x, y, z);
      leaf.rotation.z = rz;
      g.add(leaf);
    }
    return g;
  }
  if (iconKey === 'diya') {
    const d = buildDiyaMesh();
    d.group.scale.setScalar(0.95);
    g.add(d.group);
    return g;
  }
  if (iconKey === 'lotus' || iconKey === 'lotus-white' || iconKey === 'hibiscus' || iconKey === 'rose' || iconKey === 'marigold' || iconKey === 'flower-white' || iconKey === 'garland') {
    const hex = iconKey === 'lotus-white' || iconKey === 'flower-white' ? 0xf8fafc : iconKey === 'hibiscus' ? 0xe11d48 : iconKey === 'marigold' || iconKey === 'garland' ? 0xf59e0b : 0xf472b6;
    const mat = makeClayMat(hex, 0.36, 0.32);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat);
      p.scale.set(0.65, 0.42, 1.25);
      p.position.set(Math.sin(a) * 0.09, 0.08, Math.cos(a) * 0.09);
      p.rotation.set(0.32, a, 0);
      g.add(p);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), gold);
    core.position.y = 0.11;
    g.add(core);
    return g;
  }
  // Sweet barfi / peda / jal / other clean rounded offering
  const sweetHex = iconKey === 'jal' ? 0x38bdf8 : iconKey === 'barfi' ? 0xf8fafc : iconKey === 'gud' ? 0xb45309 : iconKey === 'kumkum' || iconKey === 'chunri' ? 0xdc2626 : 0xf59e0b;
  const shape = iconKey === 'barfi'
    ? new THREE.BoxGeometry(0.18, 0.08, 0.18)
    : new THREE.SphereGeometry(0.13, 16, 12);
  const mesh = new THREE.Mesh(shape, makeClayMat(sweetHex, iconKey === 'jal' ? 0.15 : 0.42, iconKey === 'jal' ? 0.9 : 0.28));
  mesh.scale.y = iconKey === 'barfi' ? 1 : 0.78;
  mesh.position.y = 0.10;
  g.add(mesh);
  return g;
}

function buildSparkles() {
  const count = 24;
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xfef08a, size: 0.085, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  return { points, geo, mat, pos, vel, active: false, life: 0 };
}

export function createDeityStage3D(container, callbacks = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) {
    renderer.dispose();
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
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
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.68;

  const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 25);
  camera.position.set(0, 0.34, 4.78);
  camera.lookAt(0, 0.02, 0);

  // Studio + warm flickering diya lighting (PointLight candela tuned for decay 2 close-up diorama)
  scene.add(new THREE.HemisphereLight(0xfff7ed, 0x3b2318, 0.52));
  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
  keyLight.position.set(2.4, 3.6, 3.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
  keyLight.shadow.camera.left = -2.4;
  keyLight.shadow.camera.right = 2.4;
  keyLight.shadow.camera.top = 2.2;
  keyLight.shadow.camera.bottom = -2.0;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 12;
  keyLight.shadow.normalBias = 0.03;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffd166, 1.15);
  rimLight.position.set(-1.9, 2.0, -2.5);
  scene.add(rimLight);

  const diyaLight = new THREE.PointLight(0xffb74d, 3.6, 6.5, 2);
  diyaLight.position.set(-1.12, -0.45, 1.05);
  scene.add(diyaLight);

  // Fixed shrine stage: arched backdrop + lotus pedestal + foreground brass thali + diya
  const backdropMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), backdropMat);
  backdropMesh.position.set(0, 0.08, -1.05);
  scene.add(backdropMesh);

  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.038, 10, 48, Math.PI), makeGoldMat(GOLD, 0.24));
  arch.position.set(0, 0.04, -0.82);
  scene.add(arch);

  const pedestal = buildLotusPedestal();
  pedestal.position.set(0.10, -0.66, 0);
  scene.add(pedestal);

  const thali = buildBrassThali();
  thali.position.set(0.10, -0.82, 0.88);
  scene.add(thali);

  const diya = buildDiyaMesh();
  diya.group.position.set(-1.26, -0.82, 0.82);
  scene.add(diya.group);

  const blessingRingMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const blessingRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 36), blessingRingMat);
  blessingRing.position.set(0.10, 0.16, 0.35);
  scene.add(blessingRing);

  const sparkles = buildSparkles();
  scene.add(sparkles.points);

  const modelSlot = new THREE.Group();
  modelSlot.position.set(0.10, -0.22, 0);
  scene.add(modelSlot);

  const vahanSlot = new THREE.Group();
  vahanSlot.position.set(-0.96, -0.78, 0.44);
  scene.add(vahanSlot);

  const offeringSlot = new THREE.Group();
  offeringSlot.position.set(0.10, -0.75, 0.88);
  scene.add(offeringSlot);

  const gltfLoader = new GLTFLoader();
  let currentBust = null;
  let currentGltf = null;
  let currentVahan = null;
  let currentOffering = null;
  let mixer = null;
  let gltfActions = {};
  let loadToken = 0;

  let reducedMotion = false;
  let diyaLit = true;
  let pointerX = 0;
  let pointerY = 0;
  let blinkAt = 3.5;
  let blinkTimer = 0;
  let vahanHopTimer = 0;
  let offerSeq = null;
  let disposed = false;

  const timer = new THREE.Timer();
  timer.connect(document);

  function resize() {
    if (disposed) return;
    const w = Math.max(120, Math.floor(container.clientWidth || 240));
    const h = Math.max(90, Math.floor(container.clientHeight || w * 0.75));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (resizeObs) resizeObs.observe(container);
  resize();

  function clearModel() {
    if (mixer) {
      mixer.stopAllAction();
      mixer = null;
    }
    gltfActions = {};
    while (modelSlot.children.length) {
      const ch = modelSlot.children[0];
      modelSlot.remove(ch);
      disposeObject(ch);
    }
    currentBust = null;
    currentGltf = null;
  }

  function clearVahan() {
    while (vahanSlot.children.length) {
      const ch = vahanSlot.children[0];
      vahanSlot.remove(ch);
      disposeObject(ch);
    }
    currentVahan = null;
  }

  function clearOffering() {
    while (offeringSlot.children.length) {
      const ch = offeringSlot.children[0];
      offeringSlot.remove(ch);
      disposeObject(ch);
    }
    currentOffering = null;
  }

  function burstSparkles(originX, originY, originZ) {
    sparkles.active = true;
    sparkles.life = 0;
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.25 + Math.random() * 0.75;
      sparkles.pos[i * 3] = originX + (Math.random() - 0.5) * 0.14;
      sparkles.pos[i * 3 + 1] = originY + (Math.random() - 0.5) * 0.08;
      sparkles.pos[i * 3 + 2] = originZ + (Math.random() - 0.5) * 0.14;
      sparkles.vel[i * 3] = Math.cos(a) * sp * 0.55;
      sparkles.vel[i * 3 + 1] = 0.45 + Math.random() * 0.85;
      sparkles.vel[i * 3 + 2] = Math.sin(a) * sp * 0.35;
    }
    sparkles.geo.attributes.position.needsUpdate = true;
    sparkles.mat.opacity = 1;
  }

  function playGltfClip(name, loopOnce = true) {
    const act = gltfActions[name];
    if (!act) return false;
    act.reset();
    act.setLoop(loopOnce ? THREE.LoopOnce : THREE.LoopRepeat, loopOnce ? 1 : Infinity);
    act.clampWhenFinished = loopOnce;
    act.fadeIn(0.18).play();
    return true;
  }

  function cancelOfferingSeq() {
    if (offerSeq) {
      const done = offerSeq.resolve;
      offerSeq = null;
      done(false);
    }
    blessingRingMat.opacity = 0;
    clearOffering();
  }

  function setDeity(deity, glbUri) {
    if (disposed || !deity) return;
    const token = ++loadToken;
    cancelOfferingSeq();
    clearModel();
    clearVahan();

    // Update shrine backdrop & studio rim glow
    const oldTex = backdropMat.map;
    backdropMat.map = makeBackdropTexture(deity.visual.bgTop, deity.visual.bgBot, deity.visual.aura);
    backdropMat.needsUpdate = true;
    if (oldTex) oldTex.dispose();
    rimLight.color.set(deity.visual.aura || '#ffd166');

    // Always place clearly visible 3D vahan companion beside the lotus pedestal
    currentVahan = buildVahan3D(deity.vahanKey);
    currentVahan.scale.setScalar(1.18);
    vahanSlot.add(currentVahan);

    const mountProcedural = () => {
      if (token !== loadToken || disposed) return;
      currentBust = buildDeityBust(deity);
      modelSlot.add(currentBust.root);
    };

    if (glbUri) {
      gltfLoader.loadAsync(glbUri).then((gltf) => {
        if (token !== loadToken || disposed) {
          disposeObject(gltf.scene);
          return;
        }
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const scale = 1.65 / Math.max(0.01, size.y);
        root.scale.setScalar(scale);
        const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale);
        root.position.set(-center.x, -box.min.y * scale - 0.36, -center.z);
        root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        modelSlot.add(root);
        currentGltf = root;

        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(root);
          for (const clip of gltf.animations) {
            gltfActions[clip.name] = mixer.clipAction(clip);
          }
          playGltfClip('idle', false);
        }
      }).catch(() => mountProcedural());
    } else {
      mountProcedural();
    }
  }

  function playOffering(offering) {
    if (disposed || offerSeq) return Promise.resolve(false);
    clearOffering();
    currentOffering = buildOffering3D(offering.iconKey);
    currentOffering.position.set(0, -0.35, 0.35);
    currentOffering.scale.setScalar(0.5);
    offeringSlot.add(currentOffering);
    burstSparkles(0.10, -0.68, 0.88);
    playGltfClip('glance_left_right', true);

    return new Promise((resolve) => {
      offerSeq = {
        t: 0,
        reverent: offering.kind === 'reverent',
        acceptedFired: false,
        winkClipFired: false,
        acceptClipFired: false,
        resolve,
      };
    });
  }

  function greetVahan() {
    vahanHopTimer = 0.65;
  }

  function setDiyaLit(lit) {
    diyaLit = Boolean(lit);
    diya.flameGroup.visible = diyaLit;
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag);
  }

  function setPointer(nx, ny) {
    pointerX = Math.max(-1, Math.min(1, nx));
    pointerY = Math.max(-1, Math.min(1, ny));
  }

  function animate() {
    if (disposed) return;
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const elapsed = timer.getElapsed();

    if (mixer) mixer.update(dt);

    // Warm flickering diya flame & light
    if (diyaLit) {
      const f = 1 + Math.sin(elapsed * 9.5) * 0.1 + Math.sin(elapsed * 15.2) * 0.05;
      diya.flameGroup.scale.set(0.95 + f * 0.05, f, 0.95 + f * 0.05);
      diya.flameGroup.rotation.z = Math.sin(elapsed * 6.5) * 0.08;
      diyaLight.intensity = 3.2 + Math.sin(elapsed * 8.2) * 0.55 + (offerSeq && offerSeq.t < 0.7 ? 1.8 : 0);
    } else {
      diyaLight.intensity = 0;
    }

    // Subtle mouse parallax + idle breathing bob
    const breath = reducedMotion ? 0 : Math.sin(elapsed * 1.9) * 0.025;
    modelSlot.position.y = -0.22 + breath;
    const baseRotY = pointerX * 0.16;
    const baseRotX = pointerY * 0.10;

    let headYaw = 0;
    let headPitch = 0;
    let headRoll = 0;
    let pupilX = 0;
    let rightLid = -1.16;
    let leftLid = -1.16;
    let lashRight = false;
    let lashLeft = false;
    let blushOpacity = 0.28;
    let haloScale = 1.0;
    let auraOpacity = 0.26;

    // Gentle periodic natural blink when idle
    if (!offerSeq && currentBust && currentBust.eyeRig && !reducedMotion) {
      if (elapsed >= blinkAt) {
        blinkTimer += dt;
        if (blinkTimer < 0.17) {
          const b = Math.sin((blinkTimer / 0.17) * Math.PI);
          leftLid = THREE.MathUtils.lerp(-1.16, 1.50, b);
          rightLid = leftLid;
          if (b > 0.65) { lashLeft = true; lashRight = true; }
        } else {
          blinkTimer = 0;
          blinkAt = elapsed + 3.8 + Math.random() * 2.8;
        }
      }
    }

    // 5-Step Offering Animation Sequence
    if (offerSeq) {
      offerSeq.t += dt;
      const t = offerSeq.t;
      if (currentOffering) {
        if (t < 0.65) {
          // 1. Arrive cleanly onto brass lotus thali
          const u = 1 - Math.pow(1 - t / 0.65, 3);
          currentOffering.position.set(0, THREE.MathUtils.lerp(-0.35, 0.04, u), THREE.MathUtils.lerp(0.35, 0.0, u));
          currentOffering.scale.setScalar(THREE.MathUtils.lerp(0.45, 1.08, u));
          currentOffering.rotation.y = elapsed * 1.4;
        } else if (t < 2.28) {
          currentOffering.position.set(0, 0.04 + Math.sin(elapsed * 3) * 0.015, 0);
          currentOffering.scale.setScalar(1.04);
          currentOffering.rotation.y = elapsed * 0.9;
        } else if (t < 3.05) {
          // 4. Lore-accurate acceptance!
          const u = (t - 2.28) / 0.77;
          if (offerSeq.reverent) {
            currentOffering.position.set(0, 0.05 + u * 0.14, 0);
            currentOffering.scale.setScalar(1.05 + Math.sin(u * Math.PI) * 0.16);
            blessingRing.scale.setScalar(0.8 + u * 1.65);
            blessingRingMat.opacity = (1 - u) * 0.85;
            auraOpacity = 0.26 + Math.sin(u * Math.PI) * 0.45;
            haloScale = 1.0 + Math.sin(u * Math.PI) * 0.16;
          } else {
            currentOffering.position.set(0, 0.04 + u * 0.62, -u * 0.55);
            currentOffering.scale.setScalar(Math.max(0.01, (1 - u) * 1.08));
          }
        }
      }

      if (t >= 0.65 && t < 1.12) {
        // 2a. Glance left (checking nobody is watching)
        const u = Math.sin(((t - 0.65) / 0.47) * Math.PI);
        headYaw = -0.22 * u;
        pupilX = -0.032 * u;
      } else if (t >= 1.26 && t < 1.72) {
        // 2b. Glance right
        const u = Math.sin(((t - 1.26) / 0.46) * Math.PI);
        headYaw = 0.22 * u;
        pupilX = 0.032 * u;
      } else if (t >= 1.72 && t < 2.30) {
        // 3. Warm affectionate wink + rosy cheek blush glow!
        if (!offerSeq.winkClipFired) { offerSeq.winkClipFired = true; playGltfClip('wink', true); }
        const u = Math.min(1, Math.sin(((t - 1.72) / 0.58) * Math.PI) * 1.5);
        headRoll = -0.085 * u;
        headPitch = 0.06 * u;
        rightLid = THREE.MathUtils.lerp(-1.16, 1.50, u);
        if (u > 0.6) lashRight = true;
        blushOpacity = 0.28 + u * 0.44;
      } else if (t >= 2.28 && t < 3.05) {
        if (!offerSeq.acceptClipFired) {
          offerSeq.acceptClipFired = true;
          playGltfClip('accept_offering', true);
          vahanHopTimer = 0.72;
          burstSparkles(0.10, 0.05, 0.42);
        }
        const u = Math.sin(((t - 2.28) / 0.77) * Math.PI);
        headPitch = (offerSeq.reverent ? 0.14 : 0.18) * u;
        headRoll = offerSeq.reverent ? 0 : -0.04 * u;
        blushOpacity = 0.28 + u * 0.30;
      }

      if (t >= 3.02 && !offerSeq.acceptedFired) {
        offerSeq.acceptedFired = true;
        if (typeof callbacks.onOfferingAccepted === 'function') callbacks.onOfferingAccepted();
      }
      if (t >= 3.45) {
        blessingRingMat.opacity = 0;
        clearOffering();
        const done = offerSeq.resolve;
        offerSeq = null;
        done(true);
      }
    }

    // Apply transforms to procedural bust or GLB root
    if (currentBust) {
      currentBust.root.rotation.y = THREE.MathUtils.lerp(currentBust.root.rotation.y, baseRotY, 0.12);
      currentBust.root.rotation.x = THREE.MathUtils.lerp(currentBust.root.rotation.x, baseRotX * 0.5, 0.12);
      if (currentBust.isTulsi) {
        currentBust.headPivot.rotation.z = headYaw * 0.7 + headRoll + Math.sin(elapsed * 2.2) * 0.03;
      } else {
        currentBust.headPivot.rotation.set(headPitch + baseRotX * 0.4, headYaw, headRoll);
        if (currentBust.eyeRig) {
          currentBust.eyeRig.left.pupilPivot.position.x = pupilX;
          currentBust.eyeRig.right.pupilPivot.position.x = pupilX;
          currentBust.eyeRig.left.lidPivot.rotation.x = leftLid;
          currentBust.eyeRig.right.lidPivot.rotation.x = rightLid;
          currentBust.eyeRig.left.arc.visible = lashLeft;
          currentBust.eyeRig.right.arc.visible = lashRight;
          currentBust.eyeRig.blushMat.opacity = blushOpacity;
        }
      }
      currentBust.haloRing.scale.setScalar(haloScale);
      currentBust.auraMat.opacity = auraOpacity;
    } else if (currentGltf) {
      modelSlot.rotation.set(headPitch + baseRotX * 0.35, headYaw + baseRotY, headRoll);
    }

    // Gentle vahan sway / hop beside the lotus pedestal
    if (currentVahan) {
      let hopY = reducedMotion ? 0 : Math.sin(elapsed * 2.4 + 0.6) * 0.016;
      if (vahanHopTimer > 0) {
        vahanHopTimer = Math.max(0, vahanHopTimer - dt);
        hopY += Math.abs(Math.sin((vahanHopTimer / 0.72) * Math.PI * 2)) * 0.16;
      }
      vahanSlot.position.y = -0.78 + hopY;
    }

    // Update golden sparkle burst particles
    if (sparkles.active) {
      sparkles.life += dt;
      for (let i = 0; i < 24; i++) {
        sparkles.pos[i * 3] += sparkles.vel[i * 3] * dt;
        sparkles.pos[i * 3 + 1] += sparkles.vel[i * 3 + 1] * dt;
        sparkles.pos[i * 3 + 2] += sparkles.vel[i * 3 + 2] * dt;
      }
      sparkles.geo.attributes.position.needsUpdate = true;
      sparkles.mat.opacity = Math.max(0, 1 - sparkles.life / 1.15);
      if (sparkles.life >= 1.15) sparkles.active = false;
    }

    renderer.render(scene, camera);
  }

  renderer.setAnimationLoop(animate);

  return {
    setDeity,
    playOffering,
    greetVahan,
    setDiyaLit,
    setReducedMotion,
    setPointer,
    isBusy: () => Boolean(offerSeq),
    dispose() {
      if (disposed) return;
      disposed = true;
      loadToken++;
      cancelOfferingSeq();
      renderer.setAnimationLoop(null);
      if (resizeObs) resizeObs.disconnect();
      clearModel();
      clearVahan();
      disposeObject(scene);
      envRT.dispose();
      pmrem.dispose();
      timer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
}
