# Card Swap — Upstream Attribution, License Gate & Editorial Host Manifest

## 1. Upstream Source & License Metadata (Verbatim)

Fetched from `ui.byunie.com` (mirrored read-only from `vinyl-shelf-preview`):
- Docs page: `https://ui.byunie.com/docs/animations/card-swap`
- Catalog metadata: `https://ui.byunie.com/ai/components/card-swap.json`
- Vue package manifest: `https://ui.byunie.com/ai/packages/card-swap/vue.json`
- Markdown summary: `https://ui.byunie.com/ai/components/card-swap.md`

```json
{
  "schemaVersion": 1,
  "slug": "card-swap",
  "framework": "vue",
  "component": "CardSwap",
  "dependencies": ["vue"],
  "source": {
    "kind": "project-source",
    "provider": "LeiBox",
    "implementation": "User-provided CardSwap React snippet adapted to a shared DOM core with six native framework entries.",
    "designReference": null,
    "designAuthor": "User-provided React source",
    "license": "No upstream author or code license was supplied. The bundled demonstration photos were generated for this adaptation."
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

Website footer notice on `https://ui.byunie.com/docs/animations/card-swap`:
> 仅供学习使用。 第三方设计、代码与素材的权利归原权利人所有，使用须遵守其许可。

> **Pre-Release License Gate**: `distribution.canRedistributeSource: true` is a catalog redistribution flag, **NOT an explicit open-source license**. Upstream explicitly notes *"No upstream author or code license was supplied."* This repository's `package.json` MIT license does not extend to upstream files; owner review and clearance are required before public commit/release.

## 2. File Provenance & SHA-256

### Upstream Package Reference SHA-256 (Unbundled Demo Archive Removed Before Public Commit)
The unbundled `./official/` directory (including `./official/CardSwapEngine.js` with 4 embedded ~181 KB demonstration base64 photos) was removed before public commit so non-public demonstration imagery is not redistributed. Verbatim upstream hashes recorded at fetch time:
- `CardSwap.vue` — `333c5caf587289549f3d659c3c22c390edcea7f9d10bc51c14736e38095dffd8` (kept byte-for-byte identical at `./CardSwap.vue`)
- `CardSwapEngine.d.ts` — `b1ed8e8208884f24eaa75de4614a3b042d84367018392e91bfa8734960c1596b`
- `motion-runtime.ts` — `17c1eb5d22c3b554dd54ba5489f2724b69ff1a1c78ebb0abc480555c7c88ffb8` (kept byte-for-byte identical at `./motion-runtime.ts`)
- `CardSwapEngine.js` — `43d7b9b5759e83276dde222792ff0811046b40d29f8b59b181001a9a100b2467`

### Active Local Runtime Chain (Zero New `package.json` Dependencies)
- `src/.vuepress/config.ts` (`@theme-hope/components/blog/ProjectPanel` alias)
  → `ProjectCardSwap.vue` (frameless asymmetric editorial composition + spotlight + 7-project interactive rail, `every: 2.5`)
  → `CardSwap.vue` (**byte-for-byte identical** to upstream `CardSwap.vue`)
  → `motion-runtime.ts` (**byte-for-byte identical** to upstream `motion-runtime.ts`)
  → `CardSwapEngine.js` (minimally adapted from upstream `CardSwapEngine.js`)
  → `projectData.ts` (7 real projects from `src/README.md` + local WebP covers in `src/.vuepress/public/assets/card-swap-covers/`)

## 3. Preserved Official Geometry/Physics vs Minimal Engine & Host Adaptations

### 100% Preserved Official CardSwap Geometry & Motion
- `.csw-stack` (`360×350`), `.csw-stage` (`top: 73px; left: 31px; width: 196px; height: 246px; perspective: 850px; perspective-origin: 149px 102px`), `.csw-card` (`border: 5px solid #fdfbf6`, `border-radius: 15px`, `box-shadow: 0 2px 4px #211b161c, 0 9px 18px #211b1630`), `.csw-tag` gradient overlay.
- `slot(index) = translate3d(${index * 34}px, ${-index * 26}px, ${-index * 70}px) skewY(6deg)`, `rubberBand(delta) = 160 * Math.tanh(delta / 160)`, drag rotation `rotate(${x * 0.05}deg)`, swap threshold `distance < 6 || distance > 70 || (speed > 0.6 && distance > 24)`, `cubic-bezier(.22, .77, .23, 1)` easing curve, keyboard `Enter`/`Space`, hover/focus/drag/`visibilitychange`/`IntersectionObserver` pause, and `prefers-reduced-motion: reduce`.

### Minimal Engine Adaptations (`./CardSwapEngine.js`)
1. Support 7 projects (`options.cards?.length` + `cardsKey` diff guard so updates don't wipe active transitions).
2. Cap visible stack depth at official 4 slots (`Math.min(index, 3)`) with `opacity` queueing for cards 5–7.
3. Emit `onActiveChange(index)` & `card-swap:change` event on front-card change.
4. Support `options.selectRequest` (`{ index, nonce }`) to rotate any chosen project card to slot 0 using official `paint()` + `schedule()`.
5. Expose `--csw-scene-bg` (set to `transparent` by the editorial host so 3D cards float directly over the blog canvas).
6. Accelerate transition timing (`transform`: `540ms → 320ms`, `opacity`: `320ms → 200ms`; host auto-rotation `every: 4.5s → 2.5s`) while keeping `cubic-bezier(.22, .77, .23, 1)` and all pause/drag physics unchanged.
7. Strip 4 embedded base64 demo photos (~181 KB) from runtime fallback (`defaults = []`).

### Editorial Host Redesign (`ProjectCardSwap.vue` + `card-swap-projects.scss`)
- Removed outer `.csw-module-frame` box, inner `.csw-panel-shell` box, opaque gray `.csw-stage-pane`, hard vertical `border-left` 50/50 split seam, and duplicate `—— 最新文章 ——` divider.
- Floats official 3D cards over an open transparent stage with soft radial ambient aura.
- Pairs the 3D stack asymmetrically with a borderless active project spotlight + interactive 7-project chip index rail (every repo directly jumpable into the 3D stack and directly linkable via `↗`).
