# Deity Corner — Explorer Devotion

A warm, respectful, offline-first devotional corner that lives directly inside your built-in **Explorer** sidebar (`views.explorer`) — zero Activity Bar clutter, zero heavy runtime dependencies, zero network calls. Works in **VS Code**, **Antigravity IDE**, **Cursor**, **Windsurf**, **Kiro**, and **VSCodium**.

## Features

- **56 Hindu deities** with instant search (by name, vahan, or offering — e.g. `mushak` → Ganesh Bhagwan, `makhan` → Shri Krishna), 6 category filter tabs, and ★ favorite pinning.
- **Gentle, lore-accurate 5-step offering sequence:** offering glides onto a brass/lotus thali with marigold petals → eyes softly glance left, then right → warm knowing smile/wink → happy savoring for sweets/drinks OR serene blessing halo & nod for flowers/jal/leaves/diyas → dignified one-line blessing toast + counter & daily streak.
- **Interactive vahan companion badge:** click to see Mushak hop, Nandi bow, Mayura fan its feathers, and more.
- **Offline 2026–2035 festival auto-switch** (`Asia/Kolkata` IST by default, or `local` timezone) covering **15 festivals** including **10-day Ganeshotsav**, **Day 1–9 Sharad Navratri rotation**, **Rath Yatra 3-deity switcher**, **Dhanteras**, **Diwali**, **Dev Deepawali**, and **Vishwakarma Puja** — with one-click **Keep Mine** and **Festival Preview Picker**.
- **Light Aarti Diya** toggle + optional muted-by-default synthesized brass **ghanti** bell (Web Audio API, zero MP3s).
- **Optional Coding Milestone Mode** (`deityCorner.codingMilestones`): gentle stretch & prasad reminder on Git commit or after 60 minutes.
- **Custom Local Artwork & Layered 3D Sprites:**
  - Drop `<deity-id>.png` / `.jpg` / `.webp` into `deityCorner.customMediaFolder`, **or**
  - Drop layered 3D PNG/WebP sprites into `media/deities/<id>/` (or `<customMediaFolder>/<id>/`): `base.webp`, `head.webp`, `eyes-open.webp`, `eyes-wink.webp`, `pupils.webp`, `arm-offer.webp`, `vahan.webp` (or a single `portrait-3d.webp` / `portrait-3d.png`) — rendered in a real `perspective: 700px; transform-style: preserve-3d;` parallax stage with distinct `translateZ` depths!
  - Without custom rasters, all 56 deities render with **sculpted 3D clay/vinyl-style SVG shading** (multi-stop radial/linear gradients, metallic gold highlights, AO/rim filters, glossy dual-catchlight eyes, cheek blush glow, idle blink, and dynamic diya front light).
- **Theme Harmony & Accessibility:** uses `--vscode-*` variables (Light, Dark, High-Contrast) and honors `prefers-reduced-motion` plus a manual calm toggle.

## Project Structure

```text
deity-corner/
├── package.json
├── extension.js
├── data/
│   ├── deities.js              # All 56 deities, vahans, offerings, blessings
│   └── festivals.js            # Offline 2026–2035 Panchang table + Navratri Day 1–9
├── webview/
│   ├── svgArt.js               # Storybook SVG renderer (also browser fallback)
│   ├── panel.js                # Search, tabs, 5-step Web Animations API, ghanti synth
│   └── styles.css              # Theme-harmonious CSS + 14 authentic festival frames
├── media/
│   ├── deities/                # 56 generated offline SVG portraits
│   ├── vahans/                 # Companion SVGs
│   ├── offerings/              # Chadhava SVGs
│   └── festivals/              # Traditional festival decoration overlays
├── scripts/
│   └── generate-media.js       # Regenerates media/ SVGs anytime
└── test/
    └── deity-corner.test.mjs   # Automated verification suite
```

## Launch with `F5` (Extension Development Host)

1. Open `k:\GIT\deity-corner` in VS Code or Antigravity IDE.
2. Press **`F5`** (choose *VS Code Extension Development* if prompted).
3. In the new Extension Development Host window, open the **Explorer** sidebar — **Deity Corner** appears directly beneath `Outline` / `Timeline`.

## Run tests & regenerate assets

```bash
npm run generate-media
npm test
```

*(On Windows PowerShell, use `npm.cmd` or `node --test test\*.test.mjs`.)*

## Package as `.vsix` & Install

```bash
npx @vscode/vsce package --no-dependencies
# outputs deity-corner-0.1.0.vsix

# Install in VS Code / Antigravity IDE / Cursor:
code --install-extension deity-corner-0.1.0.vsix
# Or: Extensions -> "..." -> Install from VSIX...
```

## Panchang Note

Dates in `data/festivals.js` reflect standard Drik Panchang India observances (IST). Depending on your city or regional calendar (Amanta vs. Purnimanta), a lunar festival may occasionally differ by one day.

## License

MIT © 2026 Abhi Chokshi
