// Automated verification script for Dev Darshan (Sanatan Mandir) 56-deity dataset.
// Confirms exact count, strict MATA_GRACE guard (zero playful winking for any Mata/Devi),
// exact PLAYFUL_LEELA allowlist, and complete iconographic 3D specs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DEITIES, ACTIVE_DEITIES } = require('../data/deities');

const MATA_RE = /\b(Mata|Rani|Devi|Sita|Radha|Rukmini|Ashok Sundari|Shailaputri|Brahmacharini|Chandraghanta|Kushmanda|Skandamata|Katyayani|Kalaratri|Mahagauri|Siddhidatri)\b/i;
const ALLOWED_PLAYFUL = new Set([
  'ganesh-bhagwan',
  'hanuman-ji',
  'shri-krishna',
  'balram-ji',
  'vaman-bhagwan',
]);

assert.equal(DEITIES.length, 56, `Expected 56 deities, got ${DEITIES.length}`);

let playfulCount = 0;
let mataCount = 0;
let sereneCount = 0;

for (const d of DEITIES) {
  assert.ok(['PLAYFUL_LEELA', 'MATA_GRACE', 'SERENE_BLESSING'].includes(d.animProfile), `Invalid animProfile on ${d.id}: ${d.animProfile}`);
  assert.ok(d.arms === 2 || d.arms === 4, `Invalid arms on ${d.id}: ${d.arms}`);
  assert.match(d.skinHex || '', /^#[0-9A-Fa-f]{6}$/, `Invalid skinHex on ${d.id}`);
  assert.match(d.garmentHex || '', /^#[0-9A-Fa-f]{6}$/, `Invalid garmentHex on ${d.id}`);
  assert.match(d.accentHex || '', /^#[0-9A-Fa-f]{6}$/, `Invalid accentHex on ${d.id}`);
  assert.ok(typeof d.crownStyle === 'string' && d.crownStyle.length > 0, `Missing crownStyle on ${d.id}`);
  assert.ok(typeof d.tilakStyle === 'string' && d.tilakStyle.length > 0, `Missing tilakStyle on ${d.id}`);
  assert.ok(Array.isArray(d.attributes) && d.attributes.length > 0, `Missing attributes on ${d.id}`);
  assert.ok(typeof d.vahan === 'string' && d.vahan.length > 0, `Missing vahan on ${d.id}`);
  assert.ok(!/\((Sacred Bull|Bull|White Bull|Donkey|Mouse|Crocodile|Tortoise)\)/i.test(d.vahan), `Avoid English parenthetical vahan label on ${d.id}: ${d.vahan}`);
  assert.ok(typeof d.blessingText === 'string' && d.blessingText.length > 10, `Missing blessingText on ${d.id}`);
  assert.ok(Array.isArray(d.offerings) && d.offerings.length >= 2, `Expected >= 2 offerings on ${d.id}`);

  if (MATA_RE.test(d.name)) {
    assert.notEqual(d.animProfile, 'PLAYFUL_LEELA', `RESPECT VIOLATION: ${d.name} must never use PLAYFUL_LEELA`);
    assert.equal(d.animProfile, 'MATA_GRACE', `RESPECT VIOLATION: ${d.name} must use MATA_GRACE (got ${d.animProfile})`);
  }
  if (d.animProfile === 'PLAYFUL_LEELA') {
    assert.ok(ALLOWED_PLAYFUL.has(d.id), `Unexpected PLAYFUL_LEELA deity: ${d.id}`);
    playfulCount++;
  } else if (d.animProfile === 'MATA_GRACE') {
    mataCount++;
    assert.ok(!/\bwink|sneak|peek/i.test(d.acceptanceText), `Respect wording violation in ${d.name}: ${d.acceptanceText}`);
  } else {
    sereneCount++;
    assert.ok(!/\bwink|sneak|peek/i.test(d.acceptanceText), `Respect wording violation in ${d.name}: ${d.acceptanceText}`);
  }
}

assert.equal(playfulCount, 5, `Expected exactly 5 PLAYFUL_LEELA deities, got ${playfulCount}`);
assert.equal(ACTIVE_DEITIES.length, 10, `Expected Top 10 active slots, got ${ACTIVE_DEITIES.length}`);
const hanuman = DEITIES.find((d) => d.id === 'hanuman-ji');
assert.ok(hanuman && /vanara/i.test(hanuman.murtiSpec || '') && /gada/i.test(hanuman.murtiSpec || ''), 'Hanuman Ji murtiSpec iconography must be documented');

const mediaRoot = path.resolve(__dirname, '..', 'media', 'deities');
const ready = ACTIVE_DEITIES.filter((d) =>
  ['.glb', '.webp', '.png', '.jpg'].some((ext) => fs.existsSync(path.join(mediaRoot, `${d.id}${ext}`)) || fs.existsSync(path.join(mediaRoot, d.id, `portrait-3d${ext}`))),
);
const pending = ACTIVE_DEITIES.filter((d) => !ready.includes(d));

console.log(`PASS verify-deities: total=${DEITIES.length} top10Slots=${ACTIVE_DEITIES.length} readyPlatesOrGlb=${ready.length} PLAYFUL_LEELA=${playfulCount} MATA_GRACE=${mataCount} SERENE_BLESSING=${sereneCount}`);
console.log(`Active ready in UI (${ready.length}): ${ready.map((d) => d.name).join(', ')}`);
if (pending.length) console.log(`Pending real .glb/portrait (${pending.length}): ${pending.map((d) => d.name).join(', ')}`);
console.log(`PLAYFUL_LEELA: ${DEITIES.filter((d) => d.animProfile === 'PLAYFUL_LEELA').map((d) => d.name).join(', ')}`);
console.log(`MATA_GRACE zero-wink check: ${mataCount}/${mataCount} OK`);
console.log(`Iconography fields (arms, skinHex, garmentHex, accentHex, crownStyle, tilakStyle, attributes, vahan, offerings>=2): 56/56 OK`);
