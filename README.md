# Dev Darshan — Sanatan Mandir

A serene, respectful, offline-first **Sanatan Mandir** inside your built-in **Explorer** sidebar (`views.explorer`) — zero Activity Bar clutter, zero runtime npm dependencies, zero external CDN calls. Works in **VS Code**, **Antigravity IDE**, **Cursor**, **Windsurf**, **Kiro**, and **VSCodium**.

## Highlights (v0.8.3)

- **Zero Primitive Cartoon Heads — `.glb`-Primary + Classical Temple Portrait Stage (`webview/scene3d.js`):**
  - **Priority 1:** Real sculpted `media/deities/<id>.glb` via `GLTFLoader` (offline Draco + Meshopt) driving `idle`, `bless_abhaya`, `accept_offering`, and `playful_leela` (hard-guarded strictly for `PLAYFUL_LEELA` deities) via `AnimationMixer`.
  - **Priority 2:** High-resolution classical temple portrait plate (`media/deities/<id>/portrait-3d.jpg` / `.png` / `.webp`) mounted inside a sculpted 3D antique-brass temple arch stage with **marigold toran**, swaying brass bells, flickering brass diya, hammered brass offering thali, animated 3D offerings, subtle 3-source depth parallax (`mouse` → `typing cursor` → `random`), and synced expanding golden aashirvad wave → whole-editor shimmer!
  - **Top 10 Focus (Asset-Gated):** UI shows only deities in `TOP_10_ORDER` that have a real `.glb` or classical portrait plate on disk (**7/10 active right now**; drop `shri-ram`, `shri-vishnu`, or `durga-mata` art/GLB to auto-enable them with zero code changes). All 56 deities stay preserved in `data/deities.js`.
  - See [docs/3D-ASSET-GUIDE.md](docs/3D-ASSET-GUIDE.md) for `.glb` clip specs and classical **Hanuman Ji** & **Shiv Bhagwan** temple iconography standards.

- **Real-Time Sculpted Three.js r188 3D Stage (`webview/scene3d.js`):**
  - Procedural **CanvasTexture PBR maps** (matte clay bump/roughness, silk zari weave & borders, hammered brass dimples, brushed gold crowns) shared across all 56 deity switches.
  - **Articulated 2-Arm & 4-Arm (`chaturbhuja`) Hands & Mudras** (`RoundedBoxGeometry` palms, thumb + 4 curved `CapsuleGeometry` fingers, gold *keyura* armlets & *kankan* bangles) smoothly damp-interpolated via `THREE.MathUtils.damp` between `REST_HOLD`, `ACCEPT_PRASAD`, `ABHAYA_AASHIRVAD`, and `VARADA_AASHIRVAD`.
  - **Strict Personality-Matched Animation Profiles** (enforced in code + automated verification):
    - **`PLAYFUL_LEELA`** (ONLY Ganesh Bhagwan, Hanuman Ji, Shri Krishna, Balram Ji, Vaman Bhagwan): glances left & right, warm affectionate wink, lifts prasad happily.
    - **`MATA_GRACE`** (MANDATORY for ALL Matas / Devis — zero winking, zero sneaky glances): calm steady compassionate gaze, motherly incline, *Abhaya* / *Varada* Mudra emitting a golden mandala ring.
    - **`SERENE_BLESSING`** (Trimurti, Shri Ram, Lakshman Ji, Kartikeya, Navagraha, Vedic Devas, Narasimha, Parashurama, Venkateswara, Jagannath): dignified steady gaze, gentle nod, *Abhaya* Mudra.
  - **Selective HDR Bloom (`UnrealBloomPass`, threshold `1.12`)**: only the diya flame core, halo ring, golden palm mandala, and sparkles bloom — faces remain crisp and natural.
  - **Offline Draco + Meshopt `.glb` Pipeline:** drop `<deity-id>.glb` in `media/deities/` (or `devDarshan.customMediaFolder`) — `DRACOLoader` (local WASM in `media/vendor/three/libs/draco/gltf/`) and `MeshoptDecoder` load fast offline.
  - **Editor Gaze & Whole-Window Aashirvad Glow:** switching files or saving makes the deity glance gently toward the editor pane; clean task/build exit `0` or offering acceptance pulses a soft 900 ms warm-gold editor decoration shimmer (`devDarshan.windowBlessingGlow`) plus status bar blessing (auto-disabled under reduced motion).
  - **GPU Performance & Clean Fallback:** pixel ratio capped at `2`, frozen shadow updates refreshed only on switch, `pause()`/`resume()` when Explorer hides, and automatic 2D fallback (`portrait-3d.jpg`, layered sprites, or upgraded SVGs) when WebGL is unavailable or `Motion` is turned off.
- **Optional Global IDE Gaze (Windows, read-only):** `devDarshan.globalMouseTracking` gently follows your cursor across Editor, Terminal, Explorer, and Chat (safely paused when unfocused/hidden; gracefully no-ops on Linux/macOS where Explorer & typing-cursor gaze still work).
- **Offline 2026–2035 Panchang Festival Auto-Switch** (`data/festivals.js`, including Day 1–9 Navratri rotation, Ganeshotsav, Rath Yatra, Diwali, Dev Deepawali, Vishwakarma Puja), **56 Iconographically Verified Deities** (`data/deities.js`), **22 3D vahan companions**, **search + category filter dropdown**, **Aarti Diya**, optional muted-by-default brass **ghanti** bell, and **daily streak / offering counters**.

## Verification, Packaging & Launch (`F5`)

```bash
node scripts/verify-deities.js
node scripts/generate-media.js
node --test test/*.test.mjs
npx @vscode/vsce package --no-dependencies
# outputs dev-darshan-0.8.3.vsix
```

- **Press `F5`** inside the repo root to launch the Extension Development Host and open **Explorer → Dev Darshan**.
- **Install `.vsix`:** `code --install-extension dev-darshan-0.8.3.vsix` (or Extensions → `...` → *Install from VSIX...*).

## License

MIT © 2026 Abhi Chokshi
