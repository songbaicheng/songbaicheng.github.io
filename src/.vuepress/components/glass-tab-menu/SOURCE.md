# Glass Tab Menu — Upstream Attribution, License Notice & Adaptation Boundary

## 1. Upstream Source & License Metadata (Verbatim)

Fetched from:
- Package: `https://ui.byunie.com/ai/packages/glass-tab-menu/vue.json`
- Catalog metadata: `https://ui.byunie.com/ai/components/glass-tab-menu.json`
- Docs page: `https://ui.byunie.com/docs/animations/glass-tab-menu`

```json
{
  "schemaVersion": 1,
  "slug": "glass-tab-menu",
  "framework": "vue",
  "component": "GlassTabMenu",
  "dependencies": ["vue"],
  "source": {
    "kind": "project-source",
    "provider": "LeiBox",
    "implementation": "LeiBox component package",
    "designReference": "https://x.com/SolutionB2u/status/2113575003341881728/video/1",
    "designAuthor": "solutionb",
    "license": "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."
  },
  "distribution": {
    "canRedistributeSource": true,
    "installFromThisSite": true,
    "installProvider": "leibox",
    "notice": {
      "en": "Complete source files from this project's existing framework package. Preserve included notices and reference attribution.",
      "zh": "提供本站已有框架代码包的完整文件，保留源码声明与设计参考署名。"
    }
  }
}
```

> **Important License Notice**: The LeiBox catalog marks `distribution.canRedistributeSource: true` and requires retaining source notices and design-reference attribution (`solutionb`), with **no blanket license (such as MIT)** assigned by the catalog. The repository's own `package.json` MIT declaration does **not** extend to these upstream archive files, and retaining them or building a local VuePress host adapter does **not** claim or imply upstream copyright/design-license clearance beyond the catalog notice above.

## 2. File Provenance & Actual Runtime Chain

### Verbatim Official Package Files (`./official/` — Reference Archive Only, Not Bundled)

Stored byte-for-byte as distributed in `vue.json`. Because `official/GlassTabMenuEngine.js` hardcodes a `1080×1080` Shadow DOM stage, an embedded `172,864`-byte `GlassTabInter` `data:font/woff` URI, 4 English demo icon tabs (`Calendar` / `Notes` / `People` / `Files`), 6 demo creation actions, and `"Local demonstration."` screen-reader nodes, **`./official/*` is never imported into the VuePress runtime bundle**; it is kept unmodified solely for source provenance and auditability:

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `official/GlassTabMenu.vue` | 693 | `9aa949c3f2e63587efc069b56efac5346e7c1e9ded4b7a17fe2eb63b26753501` |
| `official/GlassTabMenuEngine.js` | 209,556 | `6a64020d304d78bdbf51cf44947a6d4ceb87fc676856b77b8295716b4815fee5` |
| `official/motion-runtime.ts` | 10,658 | `17c1eb5d22c3b554dd54ba5489f2724b69ff1a1c78ebb0abc480555c7c88ffb8` |
| `official/GlassTabMenuEngine.d.ts` | 227 | `b884e34e61098c560fe2d148c24fa5dd2306ced59c6cbb6f1ce78725d9112804` |

### Active Local Runtime Chain (Host Adapter — Not Direct Upstream Runtime)

- `src/.vuepress/config.ts` (`@theme-hope/components/navbar/Navbar` alias)
  → `src/.vuepress/components/GlassNavbar.vue` (host floating three-segment navbar shell)
  → `src/.vuepress/components/glass-tab-menu/GlassTabNavMenu.vue` (VuePress navbar data & route adapter)
  → `src/.vuepress/components/glass-tab-menu/hostMotion.ts` (local host motion controller)
- Styles: `src/.vuepress/styles/index.scss` → `src/.vuepress/styles/glass-navbar.scss`.

## 3. Physics Integrator & Timing Matching Official `GlassTabMenuEngine.js`

The following spring-physics parameters and timing logic in `hostMotion.ts` match `official/GlassTabMenuEngine.js`:

1. **Five spring state channels & stiffness/damping constants**: `opening` (`400 / 26`), `selection` (`330 / 26`), `compression` (`400 / 22`), `press` (`420 / 24`), `content` (`480 / 30`).
2. **Substep integrator & settle thresholds**: `dt = Math.min(0.032, ...)`, 3 substeps per frame (`h = dt / 3`), settle threshold `|p - target| < 0.0001 && |v| < 0.001`.
3. **Morph stagger delays & open/close asymmetry**: `morphDelay = 0.075s`, `compressionDelay = 0.09s`, `contentDelay = 0.17s` (applied on open when `gap > 0.95`; `0` on close).
4. **Impulses**: `pendingKick = 17 * gap` into `compression.v` (capped at `20`), and `press.v = Math.min(18, press.v + 16)` on toggle.
5. **Interaction gating & lens stretch**: `inert` thresholds (`reveal > 0.62` for menu, `p > 0.38` for tabs), `travel = clamp(|selection.v| / 7)`, `scale(1 + travel * 0.08, 1 + travel * 0.25)` on `.gt-selection` & `.gt-lens`, synchronized tabs/menu cross-fade, and `+` `45deg` rotation into `×`.

## 4. Local Host Adaptations & Visual / Amplitude / Layout / A11y / Lifecycle Differences

The following behaviors intentionally diverge from `official/GlassTabMenuEngine.js` for VuePress Theme Hope top-navbar integration:

1. **Horizontal compression amplitude reduced (`0.55` vs official `1.0`)**: `hostMotion.ts` computes `width = baseWidth * (1 - c * 0.55)` (centered inside fixed-width `.gt-panel-slot` via `left = (baseWidth - width) / 2`, with `min-width: 0` when mounted so actual rendered width shrinks and rebounds around the slot centerline) instead of official `762 * (1 - c)`, avoiding severe horizontal clipping on compact Chinese labels.
2. **Toggle press scale amplitude reduced (`0.34` vs official `0.6`)**: `.gt-toggle` pulses with `scale(1 + pulse * 0.34)` instead of official `scale(1 + pulse * 0.6)` so the circular button does not collide with adjacent top-bar capsules.
3. **Dimensions, corner radius & blur remapped for top-navbar scale**: Closed capsule height is `46px` (desktop) / `42px` (tablet `720–959px`) instead of `147px` in a `1080×1080` stage; border radius morphs from `closedHeight / 2` to `min(26px, closedHeight / 2 + 3px)`; cross-blur peak is remapped proportionally via `max(4, (closedHeight / 147) * 22)` (`~6.9px` at `46px` height vs `22px` in official demo).
4. **Dynamic `--gt-travel` & `--gt-pulse` visual mappings adapted to light/dark host tokens**:
   - `.gt-selection` consumes `--gt-travel` in `glass-navbar.scss` to modulate pill background opacity (`0.96 → 0.06` light scrolled, `0.95 → 0.06` light hero-top, `0.22 → 0.08` dark scrolled, `0.26 → 0.10` dark hero-top — retaining a visible emerald floor in dark mode) and lift/soften its shadow (`y: 5px → 2.5px`, `blur: 14px → 19px`, reduced alpha) instead of hardcoding light-only `rgba(255,255,255,...)` / `rgba(82,77,99,...)`.
   - `.gt-toggle` consumes `--gt-pulse` via a layered `155deg` highlight sheen gradient over `--gn-surface` (white `2.0 / 2.2` ramp on light hero-top, soft pearl-mint sheen on light scrolled, translucent luminous sheen in dark mode) instead of overwriting the theme surface with light-only white gradients. Both variables reset to `0.0000` at rest and stay `0.0000` under `prefers-reduced-motion: reduce`.
5. **Lifecycle & teardown boundary (`pagehide` vs `onBeforeUnmount`)**: `pagehide` **only cancels any in-flight `requestAnimationFrame`** (`cancelAnimationFrame`) and leaves listeners intact; full teardown (removing `document`/`window`/`matchMedia` listeners, calling `ResizeObserver.disconnect()`, and stopping rAF) happens in Vue `onBeforeUnmount` via `controller.destroy()`.
6. **Three-segment floating outer navbar & downward expansion**: The outer three-segment layout (`GlassNavbar.vue`: Brand capsule + `GlassTabNavMenu` center + Tools capsule) is a local host wrapper, **not** part of upstream `glass-tab-menu`. `.gt-panel`, `.gt-tabs`, and `.gt-menu` are anchored at `top: 0` (`transform-origin: center top`) to expand **downward** from the top bar rather than upward from `bottom: 0`.
7. **Real VuePress routes, `过去` external links & dynamic Chinese width measurement**: Replaced the 4 English icon tabs and 6 demo actions with `useNavbarItems()` data (`主页`, `学习之路`, `工作任务`, `资源分享` as `<RouteLink>` / `<a href>`; `过去` children `阿里云`, `博客园` as `<a target="_blank" rel="noopener noreferrer">`), measured dynamically via `ResizeObserver` + `window.resize` + `document.fonts.ready`, with empty-selection fallback (`activeIndex < 0`) on non-tab routes (e.g. `/timeline/`, `/404.html`).
8. **Embedded WOFF font, `"Local demonstration."` & Shadow DOM removed**: Stripped the `172,864`-byte `GlassTabInter` base64 WOFF (`@font-face`) and demo screen-reader nodes; rendered in Light DOM inside `<header id="navbar" class="vp-navbar">` for SSR, Vue Router, SEO, and `SelectionFlower` exclusion.
9. **ARIA semantics boundary**: `role="tablist"` / `role="tab"` (`aria-selected`, `aria-current="page"`) are used on page-navigation links with `tabindex="0"` on all 4 links (enabling sequential `Tab` traversal in addition to `ArrowLeft`/`ArrowRight`/`Home`/`End` focus movement) and without `role="tabpanel"` nodes; `+` menu uses `aria-expanded`/`aria-controls`/`role="menu"`/`role="menuitem"`, `inert` toggling, `Escape` focus return, and click-outside/focusout close. This is a navigation-adapted ARIA pattern and should not be represented as a full WAI-ARIA Tabs widget or screen-reader certification.
10. **Reduced motion**: Under `prefers-reduced-motion: reduce`, `hostMotion.ts` snaps state immediately with zero spring overshoot, blur, compression, scale pulse, or animated rotation, keeping `--gt-travel` and `--gt-pulse` at `0.0000`.
