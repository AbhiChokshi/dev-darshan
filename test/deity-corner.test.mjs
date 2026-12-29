import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const { CATEGORIES, DEITIES, searchDeities } = require('../data/deities.js');
const { FESTIVALS, NAVRATRI_ROTATION, resolveActiveFestival } = require('../data/festivals.js');

test('dataset includes all 56 unique deities with valid categories, offerings, and blessings', () => {
  assert.equal(DEITIES.length, 56);
  const ids = new Set();
  const nums = new Set();
  for (const d of DEITIES) {
    assert.ok(!ids.has(d.id), `Duplicate id: ${d.id}`);
    assert.ok(!nums.has(d.number), `Duplicate number: ${d.number}`);
    ids.add(d.id);
    nums.add(d.number);
    assert.ok(CATEGORIES.includes(d.category), `Unknown category for ${d.name}: ${d.category}`);
    assert.ok(d.vahan.length > 0);
    assert.ok(d.offerings.length >= 2);
    assert.ok(d.acceptanceText.length > 15);
    assert.ok(d.blessing.length > 10);
    for (const o of d.offerings) {
      assert.ok(['sweet', 'drink', 'reverent'].includes(o.kind), `Invalid offering kind: ${o.kind}`);
    }
  }
  assert.equal(DEITIES[0].name, 'Ganesh Bhagwan');
  assert.equal(DEITIES[55].name, 'Subhadra Mata');
});

test('non-food offerings use reverent acceptance instead of eating', () => {
  const nonFood = /flower|lotus|hibiscus|rose|marigold|jasmine|bilva|tulsi|durva|neem|jal|diya|chunri|garland|sindoor|vermilion|rudraksha|bangles|sandalwood|bhasma|haldi|kumkum|mor pankh|bell|samidha|akshat/i;
  for (const d of DEITIES) {
    for (const o of d.offerings) {
      if (nonFood.test(o.name) && !/kheer|rice|amrit/i.test(o.name) && o.name !== 'Pure Jal') {
        assert.equal(o.kind, 'reverent', `Expected reverent acceptance for ${d.name} -> ${o.name}`);
      }
    }
  }
});

test('search matches by name, vahan, and offering, and pins favorites first', () => {
  const byVahan = searchDeities('mushak');
  assert.equal(byVahan[0].id, 'ganesh-bhagwan');

  const byOffering = searchDeities('makhan');
  assert.ok(byOffering.some((d) => d.id === 'shri-krishna'));

  const byCat = searchDeities('', 'Devi & Navdurga');
  assert.ok(byCat.length >= 15);

  const favFirst = searchDeities('', 'All', ['subhadra-mata']);
  assert.equal(favFirst[0].id, 'subhadra-mata');
});

test('offline 2026-2035 festival table covers every year and rotates Navratri Days 1-9', () => {
  assert.equal(NAVRATRI_ROTATION.length, 9);
  for (const f of FESTIVALS) {
    for (let y = 2026; y <= 2035; y++) {
      assert.match(f.dates[y], new RegExp(`^${y}-\\d{2}-\\d{2}$`), `Missing ${f.id} for ${y}`);
    }
    for (const did of f.deities) {
      assert.ok(DEITIES.some((d) => d.id === did), `Unknown deity ${did} in ${f.id}`);
    }
  }

  // Verify Makar Sankranti fixed solar date in IST
  const ms = resolveActiveFestival(new Date('2027-01-14T06:00:00+05:30'), 'Asia/Kolkata');
  assert.equal(ms.festival.id, 'makar-sankranti');
  assert.equal(ms.featuredDeityId, 'surya-dev');

  // Verify Sharad Navratri 2026 Day 1 -> Day 9 rotation
  for (let i = 0; i < 9; i++) {
    const day = 11 + i;
    const active = resolveActiveFestival(new Date(`2026-10-${String(day).padStart(2, '0')}T08:00:00+05:30`), 'Asia/Kolkata');
    assert.equal(active.festival.id, 'sharad-navratri');
    assert.equal(active.dayNumber, i + 1);
    assert.equal(active.featuredDeityId, NAVRATRI_ROTATION[i]);
  }

  // Verify Diwali 2026 & preview override
  const diwali = resolveActiveFestival(new Date('2026-11-08T19:00:00+05:30'), 'Asia/Kolkata');
  assert.equal(diwali.festival.id, 'diwali');
  const preview = resolveActiveFestival(new Date('2026-05-05T12:00:00+05:30'), 'Asia/Kolkata', 'rath-yatra');
  assert.equal(preview.isPreview, true);
  assert.equal(preview.festival.id, 'rath-yatra');
  assert.deepEqual(preview.festival.deities, ['jagannath-bhagwan', 'balram-ji', 'subhadra-mata']);
});

test('all generated offline SVG assets exist on disk with 3D shading and blink/wink layers', () => {
  for (const d of DEITIES) {
    const dp = path.join(root, 'media', 'deities', `${d.id}.svg`);
    assert.ok(fs.existsSync(dp), `Missing deity SVG: ${dp}`);
    const svg = fs.readFileSync(dp, 'utf8');
    assert.ok(svg.includes('<svg'), `Invalid SVG: ${dp}`);
    assert.ok(svg.includes('<radialGradient') && svg.includes('<linearGradient'), `Missing 3D gradients: ${d.id}`);
    assert.ok(svg.includes('<filter'), `Missing AO/rim filter: ${d.id}`);
    assert.ok(svg.includes('dc-blink-lid') && svg.includes('dc-wink-lid'), `Missing blink/wink lids: ${d.id}`);
    assert.ok(svg.includes('dc-eye-left') && svg.includes('dc-eye-right'), `Missing split eyes for proper wink: ${d.id}`);
    assert.ok(svg.includes('dc-inscene-vahan'), `Missing in-scene vahan companion: ${d.id}`);
    assert.ok(svg.includes('dc-cheeks'), `Missing blush layer: ${d.id}`);
    const vp = path.join(root, 'media', 'vahans', `${d.vahanKey}.svg`);
    assert.ok(fs.existsSync(vp) && fs.readFileSync(vp, 'utf8').includes('<svg'), `Missing vahan SVG: ${vp}`);
    for (const o of d.offerings) {
      const op = path.join(root, 'media', 'offerings', `${o.iconKey}.svg`);
      assert.ok(fs.existsSync(op) && fs.readFileSync(op, 'utf8').includes('<svg'), `Missing offering SVG: ${op}`);
    }
  }
  for (const f of FESTIVALS) {
    const fp = path.join(root, 'media', 'festivals', `${f.id}.svg`);
    assert.ok(fs.existsSync(fp) && fs.readFileSync(fp, 'utf8').includes('<svg'), `Missing festival SVG: ${fp}`);
  }
});

test('offline Three.js r188 bundle, import map, and scene3d follow r188 rules with zero CDN URLs', () => {
  const requiredVendor = [
    'three.module.js',
    'three.core.js',
    'loaders/GLTFLoader.js',
    'loaders/DRACOLoader.js',
    'libs/meshopt_decoder.module.js',
    'libs/draco/gltf/draco_decoder.wasm',
    'libs/draco/gltf/draco_wasm_wrapper.js',
    'geometries/RoundedBoxGeometry.js',
    'environments/RoomEnvironment.js',
    'postprocessing/EffectComposer.js',
    'postprocessing/RenderPass.js',
    'postprocessing/UnrealBloomPass.js',
    'postprocessing/OutputPass.js',
    'utils/BufferGeometryUtils.js',
    'utils/SkeletonUtils.js',
  ];
  for (const rel of requiredVendor) {
    const full = path.join(root, 'media', 'vendor', 'three', rel);
    assert.ok(fs.existsSync(full), `Missing vendored Three.js file: ${rel}`);
    if (rel.endsWith('.js') && !rel.includes('draco_decoder')) {
      const src = fs.readFileSync(full, 'utf8');
      assert.ok(!/https?:\/\/(cdn|unpkg|jsdelivr)/i.test(src), `CDN URL found in vendor/${rel}`);
    }
  }

  const sceneSrc = fs.readFileSync(path.join(root, 'webview', 'scene3d.js'), 'utf8');
  assert.ok(sceneSrc.includes('new THREE.Timer()'), 'scene3d.js must use THREE.Timer');
  assert.ok(!sceneSrc.includes('new THREE.Clock'), 'scene3d.js must not use deprecated THREE.Clock');
  assert.ok(sceneSrc.includes('THREE.PCFShadowMap'), 'scene3d.js must use PCFShadowMap');
  assert.ok(!sceneSrc.includes('PCFSoftShadowMap'), 'scene3d.js must not use deprecated PCFSoftShadowMap');
  assert.ok(sceneSrc.includes('setAnimationLoop'), 'scene3d.js must use setAnimationLoop');
  assert.ok(sceneSrc.includes('forceContextLoss'), 'scene3d.js must release WebGL context on dispose');
  assert.ok(sceneSrc.includes('RoundedBoxGeometry') && sceneSrc.includes('buildMarigoldToran'), 'scene3d.js must build sculpted 3D temple arch with marigold toran');
  assert.ok(!sceneSrc.includes('buildDeitySculpt'), 'scene3d.js must NOT use primitive sphere/cone deity heads');
  assert.ok(sceneSrc.includes('playful_leela') && sceneSrc.includes('bless_abhaya') && sceneSrc.includes('accept_offering'), 'scene3d.js must bind named GLTF clips');
  assert.ok(sceneSrc.includes('UnrealBloomPass') && sceneSrc.includes('DRACOLoader') && sceneSrc.includes('MeshoptDecoder'), 'scene3d.js must wire bloom, Draco, and Meshopt');
  assert.ok(sceneSrc.includes('MATA_GRACE') && sceneSrc.includes('PLAYFUL_LEELA') && sceneSrc.includes('SERENE_BLESSING'), 'scene3d.js must enforce all 3 animProfiles');
  assert.ok(sceneSrc.includes('MathUtils.damp'), 'scene3d.js must damp-interpolate transitions');
  assert.ok(!/https?:\/\//i.test(sceneSrc), 'scene3d.js must stay 100% offline');

  const extSrc = fs.readFileSync(path.join(root, 'extension.js'), 'utf8');
  assert.ok(extSrc.includes('type="importmap"'), 'extension.js must emit a nonce import map');
  assert.ok(extSrc.includes('connect-src') && extSrc.includes("'wasm-unsafe-eval'"), 'extension.js CSP must support GLTFLoader & Draco WASM');
  assert.ok(extSrc.includes('resolveDeityGlb') && extSrc.includes('resolveDeityPortraitPlate'), 'extension.js must resolve custom .glb and portrait plate assets');
  assert.ok(extSrc.includes('onDidChangeVisibility'), 'extension.js must pause WebGL on view hide');
  assert.ok(extSrc.includes('triggerWindowBlessingGlow') && extSrc.includes('onDidSaveTextDocument') && extSrc.includes('onDidChangeTextEditorSelection'), 'extension.js must trigger window glow & cursor gaze');
  assert.ok(sceneSrc.includes('setGazeTarget') && sceneSrc.includes('ringOuter') && sceneSrc.includes('onRingWave'), 'scene3d.js must implement 3-source gaze and synced expanding blessing ring');
  assert.ok(extSrc.includes('<title>Dev Darshan</title>'), 'extension.js must use Dev Darshan name');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.match(pkg.displayName, /Dev Darshan/i);
  assert.equal(pkg.contributes.views.explorer[0].name, 'Dev Darshan');

  const fallback3dIds = ['ganesh-bhagwan', 'shiv-bhagwan', 'shri-krishna', 'kartikeya-murugan', 'hanuman-ji', 'lakshmi-mata', 'saraswati-mata'];
  for (const id of fallback3dIds) {
    assert.ok(fs.existsSync(path.join(root, 'media', 'deities', id, 'portrait-3d.jpg')), `Missing classical portrait plate: ${id}`);
    assert.ok(fs.existsSync(path.join(root, 'media', 'deities', id, 'depth.png')), `Missing 3D relief depth map: ${id}`);
  }
  assert.ok(sceneSrc.includes('ShaderMaterial') && sceneSrc.includes('OutputPass') && !sceneSrc.includes('tonemapping_fragment'), 'scene3d.js must use linear GLSL 3D relief shader with single OutputPass tone mapping');
  assert.ok(fs.existsSync(path.join(root, 'docs', '3D-ASSET-GUIDE.md')), 'Missing 3D-ASSET-GUIDE.md');
  assert.ok(fs.existsSync(path.join(root, 'media', 'offerings', 'laddu.jpg')), 'Missing laddu.jpg 3D icon');
});
