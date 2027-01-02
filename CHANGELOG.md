# Changelog

## 0.13.2
- **DOM Safety Hardening:** Replaced `row.innerHTML` template rendering in the deity list (`webview/panel.js`) with explicit `document.createElement` + `textContent` nodes.

## 0.13.1
- **GitHub Sponsors Integration:** Wired live [GitHub Sponsors](https://github.com/sponsors/AbhiChokshi) across `package.json`, `.github/FUNDING.yml`, top & bottom `README.md` badges, and a quiet `Dev Darshan: Support on GitHub Sponsors` entry at the bottom of the `...` overflow menu / Command Palette (zero popups).

## 0.13.0
- **Authentic Sacred Artwork for All 35 Offering Icons (`webview/svgArt.js` + `media/offerings/`):** Replaced all 8 identical generic cream-circle fallbacks (`Tulsi Mala`, `Sindoor`, `Batasha`, `Chandan`, `Chunri`, `Mishri`, `Sweet Pongal/Rice`, `Vel`) and upgraded `Hibiscus`, `Rose`, `Marigold`, `Barfi`, `Bilva`, `Tulsi`, `Lotus`, `Halwa`, `Modak`, `Laddu`, `Makhan`, `Kheer`, `Panchamrit`, and `Morpankh` with detailed traditional illustrations.
- **Delicate Always-On Marigold & Mango-Leaf Toran:** Added a thin, respectful SVG *toran* with hanging side flower strands & tiny brass bells framing the outer edge of the razor-sharp portrait (never covering the deity's face).
- **Graceful Devotional Circular Aarti (`requestAnimationFrame`):** Replaced the fast 5-point square CSS keyframes with a buttery-smooth 60fps trigonometric circle (`~9.1s` total: gentle lift → **3 slow clockwise 2.4s rounds** with glowing golden ember trail & bell chime each round → serene settle back to the stand).

## 0.12.0
- **Razor-Sharp Retina Sanctum (Fixes Blur Completely):** Portrait plates (`portrait-3d.jpg`) now render natively full-bleed inside the live CSS 3D perspective rig (`dc-3d-rig`) — matching the ultra-sharp clarity of Calm mode with full live 3D tilt tracking your GNOME Wayland/X11/Windows cursor, breathing float, flickering diya, real 3-circle clockwise Aarti orbit, flying prasad offering, petals, sparkles, aura burst, and editor glow (zero WebGL bloom/MSAA blur, zero chunky frame shrinking the deity). Sculpted `.glb` 3D meshes continue mounting Three.js WebGL automatically.
- **Fixed Fatal Offering Lock Bug:** Guarded missing `#dcVahanBadge` in minimal mode (`if (vahan)`) and wrapped offering/Aarti flows in `try/finally` so `Offer Prasad`, `Choose Specific Prasad…`, and `Perform Aarti` can never throw or hang mid-animation again.

## 0.11.2
- **Fixed Real 3D Aarti Orbit (`scene3d.js`):** `Perform Aarti` previously animated the hidden 2D CSS diya behind WebGL; now orbits the live 3D brass diya & flickering flame in 3 smooth clockwise circles directly in front of the deity with golden aura, sparkles, bell sway, optional ghanti/shankh, and window-wide blessing glow.
- **Fixed `Give Aashirvad Glow`, `Preview Festival Theme`, & `Toggle Ghanti & Shankh`:** Aashirvad now also fires the 3D golden ring wave & sparkles; festival overlay now renders above the stage border (`z-index: 7`) with status-bar confirmation; toggling sound ON plays an immediate bell chime; soundscape cycling posts status-bar feedback.
- **Distinct Toolbar Icon:** Changed `Give Aashirvad Glow` to `$(sparkle)` so it no longer looks identical to `Pin / Unpin Favorite` (`$(star-empty)`).

## 0.11.1
- **Sharp HD Portrait Fix (`webview/scene3d.js`):** Fixed blurry/hazy rendering caused by double tone-mapping & double sRGB encoding (`#include <tonemapping_fragment>` / `<colorspace_fragment>` inside `RELIEF_FRAG` combined with `OutputPass`), aggressive parallax UV warp (`0.058 → 0.016`), high Z-relief (`0.34 → 0.12`), mipmap softening, and under-sized HiDPI composer target.

## 0.11.0
- **Cross-Platform Global Eye Tracking (Linux GNOME Wayland D-Bus + X11/XWayland + Windows):** Added Linux D-Bus pointer auto-detect (`io.github.abofficial.DevDioramaPointer.GetPointer`) and X11/XWayland `XQueryPointer` fallback alongside Windows `FromPoint`, plus editor scroll gaze hooks.
- **Offline Sacred Soundscape (`webview/audio.js`):** Added 4 serene procedural modes (`Off`, `Tanpura`, `Om Hum`, `Temple` with distant bell) plus resonant brass **Ghanti** and mellow **Shankh** conch swell.
- **3-Circle Aarti Ritual & Offering Chooser:** Added `Perform Aarti` (clockwise lit-diya orbit + aura + editor glow) and `Choose Specific Prasad…` QuickPick to offer any of the deity's 3 traditional offerings.
- **Quiet Daily Streak Status Bar Chip & Zero `settings.json` Churn:** Added `devDarshan.showStatusBar` chip and persisted `soundEnabled`/`reducedMotion` toggles cleanly in `context.globalState`.
- **Updated `README.md`:** Refreshed documentation from `v0.8.3` to `v0.11.0`.

## 0.10.0
- Added `devDarshan.position` setting + **`Move Position…`** QuickPick command so users can place Dev Darshan in **Explorer** *(default)*, **Source Control**, **Bottom Panel (Terminal area)**, or **Dedicated Activity Bar Tab**.

## 0.9.0
- Redesigned Explorer view to minimal, serene **VS Code Pets–style** layout: full-bleed 3D sanctum with zero button rows, dropdowns, search bars, or card clutter inside the panel.
- Moved all actions to native VS Code `view/title` Codicon header icons (`Diya`, `Offer Prasad`, `Aashirvad`, `Switch Deity` fuzzy QuickPick, `Favorite` + overflow menu).
- Updated Marketplace publisher ID to `abofficial`.

## 0.8.3
- Encoded optional Windows read-only global mouse gaze helper via UTF-16LE `-EncodedCommand` with comma-concatenated output.
- Added VS Code Marketplace icon (`media/icon.png`) and gallery banner metadata.

## 0.8.2
- Added optional read-only global IDE mouse gaze tracking (Windows, paused when unfocused/hidden) + typing cursor priority.

## 0.8.1
- Fixed sequential 1..N numbering and rank-order sorting in deity selector.

## 0.8.0
- Renamed extension ID, view ID, commands, and settings to `AbhiChokshi.dev-darshan`.

## 0.7.0
- Living GLSL 3D depth-relief sanctum with subtle breathing, dynamic diya normals, dust motes, and falling petals.

## 0.6.0
- Classical 3D temple stage (`.glb`-primary with portrait plate stage, marigold toran, Top 10 asset-gated list).

## 0.5.0
- Rich sanctum lighting, visible vahans, synced expanding blessing ring, 3-source gaze, and traditional names.

## 0.4.0
- 56 iconographic 3D deity rigs, mudras, PBR maps, HDR bloom, offline Draco/Meshopt, and editor-wide aashirvad shimmer.
