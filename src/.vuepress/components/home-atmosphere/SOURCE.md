# Home Atmosphere — Upstream Attribution, Licensing & Exact Diff

This module integrates two independent upstream visual backgrounds into the VuePress Theme Hope homepage (`/`) using a **sibling-isolated architecture** (zero nested `content="drawable"` surfaces) and **zero new npm runtime dependencies**.

> **Explicit exclusions**: `Orbit 404` (license unclear), `ParticleObject`, and LeiBox's `createFallbackCapture` DOM-snapshot fallback are **NOT** included.

---

## 1. Upstream Sources & License Distinction

### A. Canvas UI (`ParticleScroll` + `GlyphRain`) — **MIT + Commons Clause License Condition v1.0**
- **Upstream repository**: `https://github.com/DavidHDev/canvas-ui`
- **Pinned revision**: `004b8332a4cc63b49a0d56c62a5f34e1245c75ee`
- **License**: **MIT + Commons Clause License Condition v1.0** (`Copyright (c) 2026 David Haz`) — preserved verbatim in `./vendor/LICENSE-CANVAS-UI.md`.
- **Important distinction**: This is **NOT** plain MIT. It permits free use, modification, and inclusion **as part of an application, website, or blog** with the copyright notice preserved, while prohibiting selling, sublicensing, or redistributing the components themselves (standalone, bundled, or ported).
- **Fallback behavior**: Uses upstream `DavidHDev/canvas-ui` native `supportsHtmlInCanvas()` detection only (no DOM-snapshot fallback):
  - When `html-in-canvas` is unavailable, `ParticleScroll` is skipped completely so `.vp-blog-hero` remains in normal document flow with no GPU overlay.
  - When `html-in-canvas` is unavailable, `GlyphRain` automatically runs upstream `uHasContent = 0` rain-only overlay mode without capturing or hiding any page DOM.

### B. ASCII Sharks (`AsciiSharks`) — **MIT License** (+ Geist OFL / Lucide ISC notices)
- **LeiBox source revision**: `leishifu666/LeiBox` `021b400375a4dd7ae896a3bd29d026719be81701`
- **Upstream simulation**: `https://github.com/stackedlol/ascii-sharks` (`a0074c16a106f0abc665fe9712ca445f8f98ad8e`)
- **License**: **MIT License** (`Copyright (c) 2026 drewdi`) — preserved verbatim in `./vendor/LICENSE-ASCII-SHARKS` and inside the self-contained runtime `src/.vuepress/public/vendor/ascii-sharks-live.js`.
- **Embedded asset notices** (preserved verbatim inside `ascii-sharks-live.js`):
  - Geist Mono SemiBold / Geist Sans Light: **SIL Open Font License 1.1** (`Copyright (c) 2023 Vercel, in collaboration with basement.studio`)
  - Lucide icons: **ISC License** (`Copyright (c) 2026 Lucide Icons and Contributors`) + Feather MIT notice (`Copyright (c) 2013-present Cole Bemis`)

---

## 2. Verbatim Upstream File Manifest (SHA-256)

Every upstream runtime and license file below is copied **byte-for-byte unmodified**:

| Path | Upstream Origin | License | SHA-256 |
| --- | --- | --- | --- |
| `./vendor/ParticleScroll/ParticleScrollVanilla.ts` | `DavidHDev/canvas-ui@004b8332` | MIT + Commons Clause v1.0 | `80449b87357fbe661cdb2409e59d65ee394a545ab220b79ef1e5470706db7d3f` |
| `./vendor/GlyphRain/GlyphRainVanilla.ts` | `DavidHDev/canvas-ui@004b8332` | MIT + Commons Clause v1.0 | `dce16419a64b6b67caf945ad693fe01016351ddbb31bba3ffb10b58a95947a3c` |
| `./vendor/html-in-canvas.ts` | `DavidHDev/canvas-ui@004b8332` | MIT + Commons Clause v1.0 | `15a4fc600a7aa7324774073cadda39c2dd09183802c6e069d7f312f616941ab0` |
| `./vendor/canvas-viewport.ts` | `DavidHDev/canvas-ui@004b8332` | MIT + Commons Clause v1.0 | `f4eb7e27ecfdc123d535189174c95823178c55d17e520c0c175c29f29dfd8443` |
| `./vendor/options.ts` | `DavidHDev/canvas-ui@004b8332` | MIT + Commons Clause v1.0 | `2c591b7c8fdc5d3cf8275948565c7283b5f6a10934f8f7ac9d0fce12b9860f9d` |
| `./vendor/LICENSE-CANVAS-UI.md` | `DavidHDev/canvas-ui@004b8332` | MIT + Commons Clause v1.0 | `2a9a221a47f581d7984ca3a568e38fb17d5b6e43164db3f3482b4767c8e8e5b3` |
| `./vendor/LICENSE-ASCII-SHARKS` | `stackedlol/ascii-sharks@a0074c16` | MIT | `c5caff4e891468c982ad58d5491fd30631ab9543188407390fa4bfdb711b4718` |
| `../../public/vendor/ascii-sharks-live.js` | `leishifu666/LeiBox@021b4003` (`stackedlol/ascii-sharks@a0074c16`) | MIT (+ OFL / ISC) | `7c6d805f9b85149bd740b45b8fdfc89a5da30c1a27987044864084f3501850d3` |

---

## 3. Exact Configuration Overrides & Local VuePress Wiring

Zero upstream shaders, physics, or animation engines are modified. Local files contain only VuePress Theme Hope lifecycle wiring and two documented official parameter overrides:

1. **`ParticleScroll` official option overrides** (all other 10 options match upstream `DEFAULTS`):
   - `point: 0.72` (upstream default: `0.68`) — frames the lower hero ocean band cleanly above the seam.
   - `band: 240` (upstream default: `420`) — keeps the dissolve/reassemble transition tight along the hero shoreline.
2. **`GlyphRain` (dark mode)**: 100% upstream demo defaults (`cell: 15, speed: 0.2, speedVariance: 0.5, density: 0.15, trail: 0.65, glow: 1.75, mutate: 0, flicker: 0, layers: 2, dim: 0.5, light: 2.8, lightRadius: 240, lightHeight: 172, relief: 0.05, stir: 0.7, stirRadius: 260, settle: 0.9, color: [0.267, 0.455, 1], headColor: [0.169, 0.416, 1]`).
3. **`AsciiSharks` (light mode)**: Official options `theme: "light", showComposer: false` with dynamic `height` matching `.blog-page-wrapper` + footer.
4. **Local VuePress host files**:
   - `./siblingController.ts`: Client-only sibling mount/teardown controller isolating `#ps-hero-host` (`uBg` matched to exact rendered hero bottom-row ocean RGB: `rgb(57,63,82)` light / `rgb(17,43,69)` dark) and `#below-hero-host`, placing continuous same-cover ocean continuation + light `AsciiSharks` (`mix-blend-mode: multiply`) / dark `GlyphRain` (background-only capture keeping exact official `dim: 0.5`) inside `#below-hero-bg-stack` (`z-index: 0`) strictly behind foreground readable content (`#home-fg-content`, `z-index: 3`), forwarding passive pointer events and open-water clicks, and fully restoring original DOM/styles on route leave.
   - `../../public/assets/home-atmosphere/ocean-ext-light.webp` & `ocean-ext-dark.webp`: Pure-ocean seamless vertical continuation textures derived directly from `src/.vuepress/public/icon/background-optimized.webp` and `background-dark-optimized.webp` (pure water rows `y=920..1079` composited with Theme Hope's `.vp-blog-mask::after` tint, fading smoothly into `#ffffff` / `#1b1b1f` over `960px`).
   - `../HomeAtmosphere.vue` + `../../client.ts`: SSR-safe route-aware root component activating only on `/`, tearing down synchronously on `router.beforeEach` before Vue swaps layouts.
   - `../../styles/home-atmosphere.scss` + `../../styles/index.scss`: Continuous ocean `cover`-aligned positioning, multiply blend + seam feathering, luminous white double-chevron arrow with dark drop shadow over the deep ocean seam, and frosted readable foreground surfaces.

---

## 4. Dark `GlyphRain` Scope Comparison (Why Outer-Wiring Background-Only Was Chosen)

| Approach | Official `GlyphRain` Engine & `dim: 0.5` | Dark Readability (NO Mouse Hover) | Visual Effect Scope |
| --- | --- | --- | --- |
| **Chosen Wiring (Background-only `GlyphRain` behind `#home-fg-content`)** | **100% unmodified** (verbatim `GlyphRainVanilla.ts`, exact official `dim: 0.5`, `light: 2.8`, `relief: 0.05`, `stir: 0.7`) | Foreground cards, buttons, chips, articles, and sidebar sit strictly above `GlyphRain` (`z-index: 3`) with `>= 4.5:1` / `>= 3:1` contrast and zero glyphs cutting through text. | `GlyphRain` captures and illuminates the continuous dark ocean texture & gutters behind/around cards (shifted from full-DOM dimming to ocean-backdrop illumination; explicitly not identical to dimming the blog's article text). |
| **Candidate B (Full-DOM `GlyphRain` with `dim: 0.0`)** | Alters official demo `dim` (`0.5 -> 0.0`), weakening point-light contrast on the background | Glowing blue rain glyphs still render on top of DOM text strokes and cut across letters/buttons. | Full-DOM capture, but degrades legibility and alters upstream demo parameters. |
