# Deity Corner — Explorer Devotion

A warm, respectful, offline-first devotional corner that lives directly inside your built-in **Explorer** sidebar (`views.explorer`) — zero Activity Bar clutter, zero runtime npm dependencies, zero external CDN/network calls. Works in **VS Code**, **Antigravity IDE**, **Cursor**, **Windsurf**, **Kiro**, and **VSCodium**.

## Features

- **Hero-First Simple UI:** opens directly to the sculpted **3D shrine stage** (no horizontal category tabs or horizontal scrollbars), with offerings, companion badge, search across all 56 deities, festival preview picker, and pinned favorites below.
- **Real-Time Three.js r188 3D Stage (100% Offline):**
  - Bundled locally in `media/vendor/three/` (`three.module.js`, `three.core.js`, `GLTFLoader.js`, `RoomEnvironment.js`, `BufferGeometryUtils.js`, `SkeletonUtils.js`) and loaded via a strict nonce-based import map.
  - **Custom `.glb` Support:** drop `<deity-id>.glb` inside `media/deities/` (or `deityCorner.customMediaFolder`). Lit with `PMREMGenerator` + `RoomEnvironment` and a warm flickering diya `PointLight`; drives named animation clips (`idle`, `glance_left_right`, `wink`, `accept_offering`) via `AnimationMixer`.
  - **Procedural Sculpted 3D Fallback for All 56 Deities:** warm vinyl/clay `MeshPhysicalMaterial` busts (`LatheGeometry` / `SphereGeometry` / `TubeGeometry`), metallic gold crowns, tilaks, emblems, glossy eyes with dual catchlights, **full-coverage 3D eyelid shells** for natural blink & warm single-eye wink, plus **22 distinct 3D vahan companions** (Mushak, Nandi, Mayura, Simha, Hamsa, Uluka, Garuda, and more) seated beside the lotus pedestal.
  - **3D Offering Sequence:** click any offering (or the deity portrait) to float a reusable 3D offering mesh (`modak`, `makhan-mishri`, `laddu`, `kheer`, `bilva`, `diya`, `lotus`, etc.) onto the brass lotus thali → pupils glance left, pause, glance right → right eyelid closes cleanly into an affectionate wink with rosy blush glow → lore-accurate acceptance (happy savoring for sweets/drinks, radiant golden blessing ring for flowers/jal/leaves/lamps) + vahan hop.
  - **Clean GPU Lifecycle & Static 2D Fallback:** disposes geometries, materials, textures, PMREM targets, `Timer`, `AnimationMixer`, and WebGL context (`forceContextLoss()`) on view hide/dispose. Automatically falls back to the 2D portrait (`media/deities/<id>/portrait-3d.jpg`, layered `.webp`/`.png` sprites, or upgraded SVG) when WebGL is unavailable or `Motion` is turned off (`Calm` mode / `prefers-reduced-motion`).
- **Offline 2026–2035 Festival Auto-Switch** (`Asia/Kolkata` IST by default, or `local` timezone) covering **15 festivals** including **10-day Ganeshotsav**, **Day 1–9 Sharad Navratri rotation**, **Rath Yatra 3-deity switcher**, **Dhanteras**, **Diwali**, **Dev Deepawali**, and **Vishwakarma Puja** — with one-click **Keep Mine** and **Festival Preview Picker**.
- **Light Aarti Diya** toggle + optional muted-by-default synthesized brass **ghanti** bell (Web Audio API, zero MP3s).
- **Optional Coding Milestone Mode** (`deityCorner.codingMilestones`): gentle stretch & prasad reminder on Git commit or after 60 minutes.

## Project Structure

```text
deity-corner/
├── package.json
├── extension.js                 # WebviewViewProvider, nonce import map, .glb/3D/2D resolvers
├── data/
│   ├── deities.js               # All 56 deities, vahans, offerings, blessings
│   └── festivals.js             # Offline 2026–2035 Panchang table + Navratri Day 1–9
├── webview/
│   ├── stage3d.js               # Three.js r188 WebGL stage, GLTFLoader, 56 busts, 22 vahans
│   ├── panel.js                 # Hero-first UI controller, 2D fallback, ghanti synth
│   ├── svgArt.js                # Offline SVG renderer (proper wink + in-scene vahan)
│   └── styles.css               # Theme-harmonious CSS + 14 authentic festival frames
├── media/
│   ├── vendor/three/            # Offline Three.js r188 ESM bundle (zero CDN)
│   ├── deities/                 # 56 SVGs + 6 studio-lit portrait-3d.jpg fallbacks
│   ├── vahans/                  # 22 companion SVGs
│   ├── offerings/               # 35 SVGs + 3D laddu.jpg icon
│   └── festivals/               # 15 traditional festival decoration overlays
├── scripts/
│   └── generate-media.js        # Regenerates media/ SVGs anytime
└── test/
    └── deity-corner.test.mjs    # 6 automated verification tests
```

## Launch, Test & Package

```bash
npm run generate-media
npm test
npx @vscode/vsce package --no-dependencies
# outputs deity-corner-0.3.0.vsix

# Press F5 inside k:\GIT\deity-corner to launch Extension Development Host, or install:
code --install-extension deity-corner-0.3.0.vsix
```

*(On Windows PowerShell, use `npm.cmd` / `npx.cmd` or `node --test test\*.test.mjs`.)*

## Panchang Note

Dates in `data/festivals.js` reflect standard Drik Panchang India observances (IST). Depending on your city or regional calendar (Amanta vs. Purnimanta), a lunar festival may occasionally differ by one day.

## License

MIT © 2026 Abhi Chokshi
