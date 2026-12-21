# Stacked Metadata Tags — Upstream Attribution, License Notice & Adaptation Manifest

## 1. Upstream Source & License Metadata (Verbatim)

Fetched on `2026-12-21` from:
- Docs page: `https://ui.byunie.com/docs/animations/stacked-metadata`
- Catalog metadata: `https://ui.byunie.com/ai/components/stacked-metadata.json`
- Vue package manifest: `https://ui.byunie.com/ai/packages/stacked-metadata/vue.json`
- Markdown summary: `https://ui.byunie.com/ai/components/stacked-metadata.md`

```json
{
  "schemaVersion": 1,
  "slug": "stacked-metadata",
  "framework": "vue",
  "component": "StackedMetadata",
  "dependencies": ["vue"],
  "source": {
    "kind": "project-source",
    "provider": "LeiBox",
    "implementation": "Independent scoped DOM/CSS implementation with a measured analytic damped spring, velocity-preserving interruptions and six framework lifecycle wrappers. No original footage, remote assets or author implementation is distributed.",
    "designReference": "https://x.com/gabriell_lab/status/2117611847805272267/video/1",
    "designAuthor": "Gabriel",
    "license": "Design reference by Gabriel; no author code or redistribution permission is claimed. Independently written DOM/CSS implementation. Lucide icons retain ISC and embedded Inter retains OFL. Original footage and extracted frames stay internal."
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

Website footer notice on `https://ui.byunie.com/docs/animations/stacked-metadata`:
> 仅供学习使用。 第三方设计、代码与素材的权利归原权利人所有，使用须遵守其许可。

> **Important License Notice (Local Preview Only)**: The LeiBox catalog marks `distribution.canRedistributeSource: true` and requires retaining source notices and design-reference attribution (`Gabriel`), noting that Lucide icons retain ISC (and Feather-derived icons MIT) and embedded Inter retains SIL OFL 1.1, while **no blanket OSI license (such as MIT)** is assigned to the overall component/design reference. This repository's `package.json` MIT declaration does **not** extend to upstream files; owner review is required before committing or publishing publicly.

## 2. File Provenance & SHA-256

### Upstream Package Reference SHA-256 (Unbundled Demo Archive Removed Before Public Commit)
The unbundled `./official/` archive directory (including `./official/StackedMetadataEngine.js` with its 173 KB embedded English-only Inter base64 WOFF) was removed prior to public commit so unused demo assets are not redistributed. Verbatim upstream hashes recorded at fetch time:

| Upstream File | Bytes | SHA-256 |
| --- | ---: | --- |
| `StackedMetadata.vue` (kept byte-for-byte identical at `./StackedMetadata.vue`) | 710 | `d94fd899dabb4de07c284670056a1462c81e40667332599d92c077d9ecb64339` |
| `StackedMetadataEngine.d.ts` | 509 | `49a76a154cfcdf31518645873359225479249a907fecbe59a9b0608aaf75040f` |
| `StackedMetadataEngine.js` | 196,824 | `bf89f46c9a7c739bdf96deef5354d525bec8955dfdbb4f91ca95475900ef2330` |
| `motion-runtime.ts` (kept byte-for-byte identical at `./motion-runtime.ts`) | 10,658 | `17c1eb5d22c3b554dd54ba5489f2724b69ff1a1c78ebb0abc480555c7c88ffb8` |

### Active Local Runtime Chain (Zero New `package.json` Dependencies)

- `src/.vuepress/config.ts` (`@theme-hope/components/blog/BlogHome` alias)
  → `src/.vuepress/components/stacked-metadata/BlogHomeWithStackedArticles.vue` (homepage mount point preserving stock `BlogHero`, `ProjectPanel`, `InfoPanel`, `MarkdownContent` and swapping only homepage `ArticleList`)
  → `src/.vuepress/components/stacked-metadata/StackedArticleList.vue` (VuePress real article data, ordering, pagination, `?page=N` query sync, SPA router navigation, and reactive light/dark theme sync)
  → `src/.vuepress/components/stacked-metadata/StackedMetadata.vue` (**byte-for-byte identical** to `./official/StackedMetadata.vue`, SHA-256 `d94fd899dabb4de07c284670056a1462c81e40667332599d92c077d9ecb64339`)
  → `src/.vuepress/components/stacked-metadata/motion-runtime.ts` (**byte-for-byte identical** to `./official/motion-runtime.ts`, SHA-256 `17c1eb5d22c3b554dd54ba5489f2724b69ff1a1c78ebb0abc480555c7c88ffb8`)
  → `src/.vuepress/components/stacked-metadata/StackedMetadataEngine.js` (minimally adapted from `./official/StackedMetadataEngine.js`)
- Styles: `src/.vuepress/styles/index.scss` → `src/.vuepress/styles/stacked-metadata-articles.scss`.

## 3. Exact Preserved Official Motion vs Minimal Host Adaptations

### Preserved 100% Verbatim from Official `StackedMetadataEngine.js`
1. **Spring physics constants**: `METADATA_SPRING = { mass: 1, stiffness: 175, damping: 20 }`, `decay = damping / (2 * mass)`, `frequency = sqrt(stiffness / mass - decay^2)`.
2. **Analytic damped spring integrator**: `advanceMetadataSpring(state, seconds)` with velocity-preserving interruption (`advance(now)` before changing target) and exact settle threshold (`|value - target| < 1e-4 && |velocity| < 1e-3`).
3. **Stacked pill displacement math & visual silhouette**: `--sm-phase`, `--sm-stack`, `--sm-full`, `--sm-shift`, `transform: translateX(calc(var(--sm-shift, 0px) * (1 - var(--sm-phase, 0))))`, layered `z-index`, and cutout ring `box-shadow: 0 0 0 var(--sm-cutout) var(--sm-row-bg)`.
4. **Lifecycle & reduced-motion behavior**: `IntersectionObserver`, `ResizeObserver`, `visibilitychange`, `document.fonts.ready`, keyboard `ArrowDown`/`ArrowUp`/`Home`/`End`/`Escape`, and `prefers-reduced-motion: reduce` immediate `settle()` (zero spring rAF loop while keeping tags expandable/collapsible).

### Minimal Host Adaptations in `./StackedMetadataEngine.js`
1. **VuePress article data & variable pill count (`0..4` pills)**: Generalized hardcoded 3 task slots (`priority`/`date`/`assignee`) and hardcoded `2` in `gap * 2`, `2 - index`, `2 * row.overlap` to `gaps = Math.max(0, tags.length - 1)` (mathematically identical when `tags.length === 3`, safe for articles missing date, category, or tags). Removed `12`-row demo slice cap.
2. **Clickable article link + isolated tag trigger**: Replaced single non-navigating `<button class="sm-row">` with `<article class="sm-row">` containing sibling `<a class="sm-title-link">` (VuePress `onNavigate` SPA route + native modifier clicks) and `<button type="button" class="sm-tags-trigger">` (`stopPropagation()` click toggle for pin/unpin, strict hit-area isolation on mobile).
3. **Blog theme tokens, compact typography & Chinese long-title legibility**: Stripped the `173 KB` English-only base64 Inter WOFF from runtime CSS, removed demo `.sm-progress` ring & `600px` fixed canvas height (`height: 0`), synced light/dark palette tokens to the blog theme, and switched `@container (max-width: 580px)` rows to a clean two-zone layout (full-width wrapping title above, right-aligned stacked metadata spreading left below).
4. **Items diff guard in `update()`**: Compared serialized `itemsKey` before rebuilding rows so toggling light/dark theme updates styling in place without rebuilding DOM or resetting interaction state; pagination changes `itemsKey` and cleanly rebuilds + re-measures rows.
