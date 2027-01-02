<div align="center">

# Dev Darshan — Sanatan Mandir

**A serene, respectful, offline-first Sanatan Mandir inside your IDE — sculpted Three.js 3D sanctum, cross-platform live eye tracking, 3-circle Aarti ritual, offering chooser, sacred Tanpura / Om / Temple soundscape, daily darshan streak chip, 2026–2035 festival auto-switch, and golden editor-wide blessing glow.**

[![Version](https://img.shields.io/badge/version-0.13.1-f59e0b.svg)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-fde047.svg)](LICENSE)
[![Deps](https://img.shields.io/badge/deps-0-brightgreen.svg)](package.json)
[![Offline](https://img.shields.io/badge/offline-100%25-38bdf8.svg)](#sacred-soundscape)
[![IDEs](https://img.shields.io/badge/IDEs-VS%20Code%20%7C%20Antigravity%20%7C%20Cursor%20%7C%20Windsurf%20%7C%20Kiro-a78bfa.svg)](#install)
[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/i/abofficial.dev-darshan?label=VS%20Code%20Marketplace&color=38bdf8)](https://marketplace.visualstudio.com/items?itemName=abofficial.dev-darshan)
[![Open VSX](https://img.shields.io/open-vsx/dt/abofficial/dev-darshan?label=Open%20VSX&color=a78bfa)](https://open-vsx.org/extension/abofficial/dev-darshan)
[![Sponsor](https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-ea4aaa?logo=github)](https://github.com/sponsors/AbhiChokshi)

</div>

---


## Benchmarks

![Dev Darshan Sandbox Benchmark Comparison](media/benchmark.png)

## Highlights (`v0.13.1`)

- **Minimal VS Code Pets–Style Sanctum:** Full-bleed 3D temple stage inside **Explorer**, **Source Control**, **Bottom Panel**, or its own **Activity Bar** tab (`Dev Darshan: Move Position`). All actions sit cleanly in the native `view/title` Codicon toolbar.
- **Cross-Platform Live Eye Tracking:**
  - **Linux native GNOME Wayland:** Auto-detects the optional read-only D-Bus pointer helper (`devdiorama-pointer@abofficial`, no `unsafe_mode`, no root, no keyboard access) at 25Hz.
  - **Linux X11 / XWayland:** Per-monitor 25Hz `XQueryPointer` helper.
  - **Windows:** Multi-monitor `Screen::FromPoint` PowerShell helper.
  - **All OSes:** Webview pointer tracking + active editor cursor, scroll, and file-switch gaze with gentle idle return.
- **Offline Sacred Soundscape (`webview/audio.js`):** Zero MP3s, zero static hiss, soft dynamics limiter — cycle anytime via **`Cycle Soundscape`**:
  - **Tanpura** — serene Sa–Pa–Sa–Sa drone harmonics
  - **Om Hum** — resonant `136.1 Hz` singing-bowl drone
  - **Temple** — peaceful Tanpura with occasional soft distant brass ghanti bell
  - Plus warm **Ghanti** bell & **Shankh** conch swell during Aarti / Aashirvad (when sound is enabled).
- **Aarti Ritual & Specific Offering Chooser:**
  - **Perform Aarti:** Orbits the lit diya smoothly in 3 clockwise circles around the sanctum with soft aura pulse, sparkles, optional ghanti/shankh, and editor-wide golden shimmer.
  - **Choose Specific Prasad…:** Pick any of the 3 traditional offerings per deity (`Modak`, `Motichoor Laddu`, `Durva Grass`, etc.) — non-food offerings always use reverent acceptance.
- **Quiet Daily Streak Status Bar Chip:** `$(flame) 3d · Ganesh` with total offerings and active festival tooltip (`devDarshan.showStatusBar`).
- **Real-Time Sculpted Three.js r188 3D Stage:**
  - **`.glb`-Primary** (offline Draco + Meshopt) + **Classical Temple Portrait Plate** inside an antique-brass arch with marigold toran, brass diya, offering thali, animated petals & dust motes, and selective HDR bloom.
  - **7/10 Top Deities Active** (`Ganesh Bhagwan`, `Shiv Bhagwan`, `Shri Krishna`, `Hanuman Ji`, `Lakshmi Mata`, `Saraswati Mata`, `Kartikeya (Murugan)`); all **56 deities** stay preserved in `data/deities.js`.
  - **Strict Respectful Profiles:** `MATA_GRACE` (27/27 zero-wink guarantee for all Matas/Devis), `SERENE_BLESSING`, and `PLAYFUL_LEELA`.
- **Offline 2026–2035 Panchang Festival Auto-Switch:** Includes Day 1–9 Navratri rotation, Ganeshotsav, Rath Yatra, Diwali, Dev Deepawali, Vishwakarma Puja, and more.

## Install

Search **`Dev Darshan`** (or **`abofficial.dev-darshan`**) directly inside your IDE's **Extensions** tab (`Ctrl+Shift+X` / `Cmd+Shift+X`) — or install from the store:

- **VS Code:** [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=abofficial.dev-darshan)
- **Antigravity IDE, Cursor, Windsurf, Kiro & VSCodium:** [Open VSX Registry](https://open-vsx.org/extension/abofficial/dev-darshan)

## Verification & Packaging

```bash
node scripts/verify-deities.js
npm test
npx @vscode/vsce package --no-dependencies
# outputs dev-darshan-0.13.1.vsix
```

Extensions → `...` → **Install from VSIX…** → `dev-darshan-0.13.1.vsix`.

## Support

Dev Darshan is free and offline-first. If it brings a moment of calm to your coding day, optional support helps maintain new art and updates:

[![Sponsor on GitHub](https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-ea4aaa?logo=github)](https://github.com/sponsors/AbhiChokshi)

## License

MIT © 2026 Abhi Chokshi
