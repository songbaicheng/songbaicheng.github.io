<!--
  SelectionFlower — VuePress Theme Hope root wrapper for LeiBox `selection-flower`.
  See `./selection-flower/SOURCE.md` for verbatim upstream provenance, license notice,
  and boundary between verbatim official files (`./selection-flower/official/`) and
  local VuePress host adaptation (`./selection-flower/hostEngine.ts`).
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vuepress/client";
import {
  mountHostSelectionFlower,
  type HostSelectionFlowerController,
} from "./selection-flower/hostEngine";

const canvasRef = ref<HTMLCanvasElement | null>(null);
const route = useRoute();
let controller: HostSelectionFlowerController | null = null;

watch(
  () => route.path,
  () => {
    controller?.clear();
  },
);

onMounted(() => {
  if (typeof window === "undefined" || !canvasRef.value) return;
  controller = mountHostSelectionFlower(canvasRef.value);
});

onBeforeUnmount(() => {
  controller?.destroy();
  controller = null;
});
</script>

<template>
  <canvas ref="canvasRef" class="sf-canvas" aria-hidden="true" />
</template>

<style scoped>
.sf-canvas {
  position: fixed;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

@media (prefers-reduced-motion: reduce) {
  .sf-canvas {
    display: none;
  }
}
</style>

<style>
/*
 * Official LeiBox layering & selection ground:
 * "The selection is the ground: its fill and glyphs occlude every plant."
 * Official SelectionFlowerEngine.js line 364:
 *   .sf-article ::selection,.sf-article::selection{background:#2fca4e;color:#fff}
 * Scoped strictly to article body text on fine-hover / no-reduced-motion devices,
 * while reverting excluded code/UI subtrees to native browser selection.
 */
main.vp-page [vp-content][data-sf-ground="true"],
main.vp-page .theme-hope-content[data-sf-ground="true"] {
  position: relative;
  z-index: 1;
}

@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  main.vp-page [vp-content] ::selection,
  main.vp-page [vp-content]::selection,
  main.vp-page .theme-hope-content ::selection,
  main.vp-page .theme-hope-content::selection {
    background: #2fca4e;
    color: #fff;
  }

  main.vp-page [vp-content] :is(pre, code, .vp-code, div[class*="language-"], .shiki, kbd, .katex, input, textarea, select, [contenteditable], button, summary, [role="button"], .vp-copy-code-button, .vp-code-tabs-nav, .mermaid-wrapper)::selection,
  main.vp-page [vp-content] :is(pre, code, .vp-code, div[class*="language-"], .shiki, kbd, .katex, input, textarea, select, [contenteditable], button, summary, [role="button"], .vp-copy-code-button, .vp-code-tabs-nav, .mermaid-wrapper) ::selection,
  main.vp-page .theme-hope-content :is(pre, code, .vp-code, div[class*="language-"], .shiki, kbd, .katex, input, textarea, select, [contenteditable], button, summary, [role="button"], .vp-copy-code-button, .vp-code-tabs-nav, .mermaid-wrapper)::selection,
  main.vp-page .theme-hope-content :is(pre, code, .vp-code, div[class*="language-"], .shiki, kbd, .katex, input, textarea, select, [contenteditable], button, summary, [role="button"], .vp-copy-code-button, .vp-code-tabs-nav, .mermaid-wrapper) ::selection {
    background: Highlight;
    color: HighlightText;
  }
}
</style>
