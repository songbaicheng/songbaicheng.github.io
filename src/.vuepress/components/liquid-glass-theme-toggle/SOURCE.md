# Liquid Glass Theme Toggle — Upstream Attribution, MIT License & Exact Diff

## 1. Upstream Source & License Metadata (Verbatim)

Fetched on `2026-12-21` from:
- Docs page: `https://ui.byunie.com/docs/animations/liquid-glass-theme-toggle`
- Catalog metadata: `https://ui.byunie.com/ai/components/liquid-glass-theme-toggle.json`
- React package manifest: `https://ui.byunie.com/ai/packages/liquid-glass-theme-toggle/react.json`
- Markdown summary: `https://ui.byunie.com/ai/components/liquid-glass-theme-toggle.md`
- Standalone preview: `https://ui.byunie.com/motion/liquid-glass-theme-toggle.html`
- Design reference: `https://liquidglass.onemorethink.dev/docs/sweep`
- Upstream repository: `https://github.com/bilalgursen/liquid-glass`

```json
{
  "slug": "liquid-glass-theme-toggle",
  "framework": "react",
  "component": "GlassThemeToggle",
  "source": {
    "kind": "project-source",
    "provider": "LeiBox",
    "implementation": "LeiBox theme adapter · original Liquid Glass UI band engine and palettes, MIT",
    "designReference": "https://liquidglass.onemorethink.dev/docs/sweep",
    "designAuthor": "Bilal Abdullah Gürşen",
    "upstreamSource": "https://github.com/bilalgursen/liquid-glass",
    "license": "MIT · Copyright (c) 2026 Bilal Abdullah Gürşen. Original license included in every source package."
  },
  "distribution": {
    "canRedistributeSource": true,
    "installFromThisSite": true,
    "installProvider": "leibox"
  }
}
```

### Verbatim MIT License (`./LICENSE`)
```text
MIT License

Copyright (c) 2026 Bilal Abdullah Gürşen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 2. File Provenance & Verbatim Runtime Verification

Although LeiBox distributes the UI shell as React (`glass-theme-toggle.tsx`), all 6 core WebGL2/DOM/View-Transition engine modules have **zero external framework dependencies** (pure TypeScript) and are mounted **byte-for-byte verbatim** at runtime via dynamic `import('./glass-sweep')` (lazy-loaded on hover/focus/click, zero SSR impact, zero new `package.json` dependencies):

The redundant `./official/` archive copy (including the unused React `glass-theme-toggle.tsx` shell) was removed prior to public commit; all 6 core WebGL2/DOM/View-Transition engine files and `LICENSE` at this directory level remain **byte-for-byte verbatim** with the upstream MIT package:

| File | Verbatim? | SHA-256 |
| --- | --- | --- |
| `./LICENSE` | Byte-for-byte identical | `d2efc5797d974d50e4a7e6270bd6564be163ce3406d58398c5ddbc886e08d669` |
| `./glass-sweep.ts` | Byte-for-byte identical | `863bb1c22b9f32f2a6d2ea33f63f380a98a7bfd547815960fc64948c58ddad1d` |
| `./glass-gather.ts` | Byte-for-byte identical | `d475a518ad5d16cfb1d3878b229e793bf8cba6a4e6c440de0298ef7564a125a9` |
| `./glass-wave-model.ts` | Byte-for-byte identical | `0ec20c8d04d18912d7ed7081582a462dbfe6c06d04b9bbcfb900cd594637acce` |
| `./glass-wave-renderer.ts` | Byte-for-byte identical | `630e15a89e3035214bda24337e9b6ec63de6df1d2281febf82209c1935c6b70c` |
| `./dom-snapshot.ts` | Byte-for-byte identical | `219d64087296dc4e6890f986cd5a6f4ec48d20418b4b4926392a3965ae5f7866` |
| `./engine.ts` | Byte-for-byte identical | `039cdf773335016243c7db7e60faf7038e555878bd8b6f34295e9a280acbd680` |
| `./theme-turn.ts` | 1-line relative import diff vs upstream (`80a89f61...`) | — |

## 3. Exact Minimal Differences vs Verbatim Upstream

1. **`./theme-turn.ts`**: Only 1 code line differs from `./official/theme-turn.ts` — changing `import('@/components/liquid-glass/glass-sweep')` to `import('./glass-sweep')` so Vite/VuePress resolves it without React/Next `@/` path aliases. All `THEME_TURN` timing parameters (`gather: 620, hold: 1, strike: 1, snap: 440, release: 220, run: 2700, tight: 28, curve: 0.12, alpha: 1.1, brightness: 1.15, dim: 1.15, swell: 0.15, tones: 0, soft: 1.2, dusk: 0.09`), `THEME_PALETTE`, and `turnGlassTheme` logic are untouched.
2. **Host button (`../ByunieThemeToggle.vue`)**: Bridges the 24-line React button wrapper (`./official/glass-theme-toggle.tsx`) to Vue 3 & VuePress Theme Hope's `useDarkMode()` (`auto`/`light`/`dark`, `localStorage['vuepress-theme-hope-scheme']`, `data-theme`), calling official `warmThemeSweep()` on hover/focus and `turnGlassTheme(...)` on click.
3. **Host CSS (`../styles/byunie-theme-toggle.scss`)**: Adds `html[data-sweep] { --vp-t-color: 0s; }` so Theme Hope's CSS color transitions pause cleanly while official `glass-sweep.ts` captures View Transition snapshots.
