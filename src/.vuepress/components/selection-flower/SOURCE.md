# Selection Flower — Upstream Attribution, License Notice & Adaptation Boundary

## 1. Upstream Source & License Metadata (Verbatim)

Fetched from: `https://ui.byunie.com/ai/packages/selection-flower/vue.json`

Docs page: `https://ui.byunie.com/docs/animations/selection-flower`

```json
{
  "schemaVersion": 1,
  "slug": "selection-flower",
  "framework": "vue",
  "component": "SelectionFlower",
  "dependencies": ["vue"],
  "source": {
    "kind": "project-source",
    "provider": "LeiBox",
    "implementation": "Independent DOM Selection/Range and Canvas 2D implementation from observed video frames. Flower geometry and deterministic generator are newly written local reconstruction code.",
    "designReference": "https://x.com/omer_assa/status/2083862523640496179/video/1",
    "designAuthor": "Omerico",
    "license": "Original design/source license not supplied or independently verified. Reference footage is internal evidence only; no original source, font files or vector artwork are redistributed."
  }
}
```

> **Important License Notice**: The upstream design/source license (including Omerico's original design reference) has **not** been supplied or independently verified. Retaining these files and building a local VuePress host adapter does **not** resolve or supersede upstream copyright/licensing status.

## 2. File Provenance & Runtime Boundary

### Verbatim Official Package Files (`./official/` — Reference Archive, Not Bundled)

Stored byte-for-byte as distributed in `vue.json`. Because `official/SelectionFlowerEngine.js` hardcodes an `822×720` Shadow DOM surface and 4 English demo paragraphs, these files are **not** imported into the VuePress runtime bundle; they are preserved unmodified for source provenance and auditability:

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `official/SelectionFlowerEngine.js` | 16,901 | `dc52a06b530f1dff1370e3662fbde4f28e656d9517ab07f185eaeaa3a55d1bf8` |
| `official/motion-runtime.ts` | 10,658 | `17c1eb5d22c3b554dd54ba5489f2724b69ff1a1c78ebb0abc480555c7c88ffb8` |
| `official/SelectionFlowerEngine.d.ts` | 236 | `04ea65d3bc7c22f649e8568048e1ef82860316d5f53939ecc3d533676418044b` |
| `official/SelectionFlower.vue` | 710 | `c98703b10e2b4341a20b2c9a6e49f9c475fec6b84c2c6b95efe65c486ddaba1c` |

### Local VuePress Host Adapter (Runtime Entry — Not Official VuePress Support)

- `hostEngine.ts` — Local VuePress Theme Hope runtime engine adapted from `official/SelectionFlowerEngine.js`.
  - **Preserved from official engine**: 7-color palette (`#f21b3f`, `#ffb35b`, `#f4d64c`, `#9bc9ec`, `#a47bdf`, `#f1afd0`, `#fff7db`), 3 flower centres, 5 petal families (`[5, 6, 8, 4, 0]`), xorshift32 `randomFor`, Bezier stem/leaf/petal/bud/core Canvas 2D renderer, sway, `+3.3 / -2.7` growth and release un-grow rates, 0-based document-order `TreeWalker(articleRoot, 4)` text-node indexing (rebuilt on drag start / cleared on route switch to avoid stale SPA indices), whitespace character filtering (`!/\s/.test(text.data[i])`, in-memory single-character check only; never logs, persists, uploads, or calls `selection.toString()`), and 160-slot stride sampling (`stride = Math.max(1, Math.ceil(selected.length / 160))`).
  - **Local VuePress adaptations**: fixed viewport `<canvas class="sf-canvas">` (`z-index: 0`) instead of `822×720` Shadow DOM; temporary `data-sf-ground="true"` (`position: relative; z-index: 1`) on `main.vp-page [vp-content]` while plants are active; article body whitelist and endpoint + strict open-interval `Range` overlap exclusion for navbar, sidebar, TOC, inputs, buttons, `pre`/`code`/Shiki/KaTeX, breadcrumbs, page meta/nav, and home/list pages; SSR guards; immediate cleanup on `scroll`, `resize`, `visibilitychange`, Vue route change, and component unmount.
- `../SelectionFlower.vue` — Vue 3 root component mounting `hostEngine.ts` via `../client.ts` and scoping the official `::selection` highlight (`background: #2fca4e; color: #fff`, from `official/SelectionFlowerEngine.js` line 364) to non-excluded article text under `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`.

### Known Retained Differences vs Official Demo

1. **No keyboard auto-selection (`tabindex` + `Enter`/`Space`/`Shift+Arrow`)**: Omitted to avoid interfering with blog article keyboard navigation and focus outlines.
2. **Mobile / touch disabled by default**: Guarded by `(hover: hover) and (pointer: fine)` and `pointerType === "mouse"` to preserve native mobile long-press selection and handles.
3. **Reduced-motion behavior**: Completely skips spawning and clears canvas under `prefers-reduced-motion: reduce` (whereas the official demo renders static `progress = 1` plants).
4. **Immediate clear on scroll / resize / route switch**: Because the host canvas is viewport-fixed over scrollable blog pages, scrolling or resizing clears active plants rather than leaving them detached from moved text.
5. **Code/UI exclusions**: Selections touching or crossing `pre`, `code`, `button`, `input`, `kbd`, `.katex`, navbar, sidebar, TOC, or home/list pages do not sprout flowers and revert `::selection` to native browser styling.
