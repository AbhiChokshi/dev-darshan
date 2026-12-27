// Generates offline storybook SVG assets into media/deities, media/vahans, media/offerings, and media/festivals.
const fs = require('node:fs');
const path = require('node:path');
const { DEITIES } = require('../data/deities');
const { FESTIVALS } = require('../data/festivals');
const {
  renderDeitySvg,
  renderVahanSvg,
  renderOfferingSvg,
  renderFestivalOverlaySvg,
} = require('../webview/svgArt');

const root = path.resolve(__dirname, '..');
const dirs = {
  deities: path.join(root, 'media', 'deities'),
  vahans: path.join(root, 'media', 'vahans'),
  offerings: path.join(root, 'media', 'offerings'),
  festivals: path.join(root, 'media', 'festivals'),
};

for (const d of Object.values(dirs)) fs.mkdirSync(d, { recursive: true });

let deityCount = 0;
const vahanSet = new Set();
const offeringSet = new Set();

for (const deity of DEITIES) {
  fs.writeFileSync(path.join(dirs.deities, `${deity.id}.svg`), renderDeitySvg(deity), 'utf8');
  deityCount++;
  vahanSet.add(deity.vahanKey);
  for (const off of deity.offerings) offeringSet.add(off.iconKey);
}

for (const vk of vahanSet) {
  fs.writeFileSync(path.join(dirs.vahans, `${vk}.svg`), renderVahanSvg(vk), 'utf8');
}
for (const ok of offeringSet) {
  fs.writeFileSync(path.join(dirs.offerings, `${ok}.svg`), renderOfferingSvg(ok), 'utf8');
}
for (const fest of FESTIVALS) {
  fs.writeFileSync(path.join(dirs.festivals, `${fest.id}.svg`), renderFestivalOverlaySvg(fest.id), 'utf8');
}

console.log(
  `Generated offline media SVGs: ${deityCount} deities, ${vahanSet.size} vahans, ${offeringSet.size} offerings, ${FESTIVALS.length} festivals.`,
);
