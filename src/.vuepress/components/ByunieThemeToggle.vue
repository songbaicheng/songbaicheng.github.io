<!--
  Glass Theme Toggle (昼夜光带切换) for VuePress Theme Hope
  Reference: Byunie / LeiBox `liquid-glass-theme-toggle`
  https://ui.byunie.com/docs/animations/liquid-glass-theme-toggle
  Upstream: https://github.com/bilalgursen/liquid-glass
  MIT License - Copyright (c) 2026 Bilal Abdullah Gürşen
  Adapted without WebGL/React to Vue 3 + inline SVG + CSS + View Transitions API.
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useDarkMode } from "@theme-hope/composables/useDarkMode";
import { usePure } from "@theme-hope/composables/usePure";

type DarkModeStatus = "auto" | "light" | "dark";

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionLike;
};

// Exact cosine-palette stops from MIT `bilalgursen/liquid-glass` (`lib/liquid-glass/theme-turn.ts`)
const DARK_PALETTE = ["#ef8a1c", "#ff4b49", "#ed269e", "#ad30e8", "#6e65fc"] as const;
const LIGHT_PALETTE = ["#10c3b9", "#00c5d9", "#02a7f7", "#2d7bff", "#5e5af1"] as const;

const SWEEP_DURATION_MS = 780;
const SWEEP_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";
const PULL_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const SWEEP_CURVE = 0.12;
const START_PROGRESS = -0.16;
const END_PROGRESS = 1.04;
const CLIP_SEGMENTS = 20;

let activeSweepId = 0;
let activeCancelSweep: (() => void) | null = null;
let pendingTargetStatus: DarkModeStatus | null = null;

function clearGlobalSweepState(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  delete root.dataset.themeSweep;
  root.style.removeProperty("--byunie-sweep-ox");
  root.style.removeProperty("--byunie-sweep-oy");
  for (const node of document.querySelectorAll(".byunie-theme-sweep-overlay")) {
    node.remove();
  }
}

function abortActiveSweep(): void {
  activeSweepId += 1;
  const cancel = activeCancelSweep;
  activeCancelSweep = null;
  if (cancel) {
    cancel();
  }
  clearGlobalSweepState();
}

function buildCurvedClipPolygon(progress: number): string {
  const points: string[] = [];
  for (let i = 0; i <= CLIP_SEGMENTS; i += 1) {
    const u = i / CLIP_SEGMENTS;
    const xPct = (u * 100).toFixed(2);
    const yPct = ((progress + SWEEP_CURVE * 4 * u * (1 - u)) * 100).toFixed(2);
    points.push(`${xPct}% ${yPct}%`);
  }
  // Keep bottom corners well below END_PROGRESS + SWEEP_CURVE (116%) so the polygon never self-intersects
  points.push("100% 135%", "0% 135%");
  return `polygon(${points.join(", ")})`;
}

function createSweepBandOverlay(
  toDark: boolean,
  vw: number,
  vh: number,
  runId: number,
): { el: HTMLDivElement; startY: number; endY: number } {
  const palette = toDark ? DARK_PALETTE : LIGHT_PALETTE;
  const sag = SWEEP_CURVE * vh;
  const glowPad = Math.max(88, Math.round(vh * 0.12));
  const bandHeight = Math.ceil(sag + glowPad * 2);

  const gradId = `byunie-sweep-grad-${runId}`;
  const wideFilterId = `byunie-sweep-wide-${runId}`;
  const midFilterId = `byunie-sweep-mid-${runId}`;
  const coreFilterId = `byunie-sweep-core-${runId}`;

  // Quadratic Bezier B(u) = glowPad + 4 * sag * u * (1 - u), pixel-locked to buildCurvedClipPolygon
  const curvePath = `M 0 ${glowPad.toFixed(1)} Q ${(vw / 2).toFixed(1)} ${(glowPad + 2 * sag).toFixed(1)} ${vw.toFixed(1)} ${glowPad.toFixed(1)}`;
  const stops = palette
    .map((color, idx) => `<stop offset="${idx * 25}%" stop-color="${color}" />`)
    .join("");

  const wrapper = document.createElement("div");
  wrapper.className = "byunie-theme-sweep-overlay";
  wrapper.setAttribute("aria-hidden", "true");
  wrapper.style.height = `${bandHeight}px`;
  wrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${bandHeight}" viewBox="0 0 ${vw} ${bandHeight}" fill="none" overflow="visible">
    <defs>
      <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">${stops}</linearGradient>
      <filter id="${wideFilterId}" filterUnits="userSpaceOnUse" x="-80" y="0" width="${vw + 160}" height="${bandHeight}">
        <feGaussianBlur stdDeviation="20" />
      </filter>
      <filter id="${midFilterId}" filterUnits="userSpaceOnUse" x="-80" y="0" width="${vw + 160}" height="${bandHeight}">
        <feGaussianBlur stdDeviation="7" />
      </filter>
      <filter id="${coreFilterId}" filterUnits="userSpaceOnUse" x="-80" y="0" width="${vw + 160}" height="${bandHeight}">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
    </defs>
    <path d="${curvePath}" stroke="url(#${gradId})" stroke-width="64" stroke-opacity="0.30" stroke-linecap="round" filter="url(#${wideFilterId})" />
    <path d="${curvePath}" stroke="url(#${gradId})" stroke-width="22" stroke-opacity="0.74" stroke-linecap="round" filter="url(#${midFilterId})" />
    <path d="${curvePath}" stroke="url(#${gradId})" stroke-width="6" stroke-opacity="0.98" stroke-linecap="round" filter="url(#${coreFilterId})" />
    <path d="${curvePath}" stroke="#ffffff" stroke-width="2" stroke-opacity="0.84" stroke-linecap="round" filter="url(#${coreFilterId})" />
  </svg>`;

  return {
    el: wrapper,
    startY: START_PROGRESS * vh - glowPad,
    endY: END_PROGRESS * vh - glowPad,
  };
}

const { config, isDarkMode, status } = useDarkMode();
const isPure = usePure();

const buttonRef = ref<HTMLButtonElement | null>(null);
const isMounted = ref(false);

onMounted(() => {
  isMounted.value = true;
});

onBeforeUnmount(() => {
  if (pendingTargetStatus !== null) {
    const pending = pendingTargetStatus;
    pendingTargetStatus = null;
    status.value = pending;
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = predictIsDark(pending) ? "dark" : "light";
    }
  }
  abortActiveSweep();
});

// Hydration-safe display values: match SSR initial render ("auto", light) until mounted
const displayStatus = computed<DarkModeStatus>(() =>
  isMounted.value ? status.value : "auto",
);
const displayDark = computed<boolean>(() =>
  isMounted.value ? isDarkMode.value : false,
);

const isTriState = computed<boolean>(() => config.value === "switch");

const ariaLabel = computed<string>(() => {
  if (isTriState.value) {
    if (displayStatus.value === "auto") {
      return `切换主题：当前跟随系统（${displayDark.value ? "深色" : "浅色"}），点击切换至浅色模式`;
    }
    if (displayStatus.value === "light") {
      return "切换主题：当前浅色模式，点击切换至深色模式";
    }
    return "切换主题：当前深色模式，点击切换至跟随系统";
  }
  return displayDark.value
    ? "切换主题：当前深色模式，点击切换至浅色模式"
    : "切换主题：当前浅色模式，点击切换至深色模式";
});

const ariaPressed = computed<"true" | "false" | "mixed">(() => {
  if (isTriState.value && displayStatus.value === "auto") return "mixed";
  return displayDark.value ? "true" : "false";
});

function getNextStatus(currentStatus: DarkModeStatus): DarkModeStatus {
  if (config.value === "switch") {
    const cycle: Record<DarkModeStatus, DarkModeStatus> = {
      light: "dark",
      dark: "auto",
      auto: "light",
    };
    return cycle[currentStatus] ?? "light";
  }
  return currentStatus === "light" ? "dark" : "light";
}

function predictIsDark(nextStatus: DarkModeStatus): boolean {
  if (nextStatus === "dark") return true;
  if (nextStatus === "light") return false;
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return isDarkMode.value;
}

async function toggleDarkmode(): Promise<void> {
  // Always advance from the latest decided logical status so rapid clicks before an async
  // ViewTransition update callback runs are never swallowed or double-applied.
  const baseStatus = pendingTargetStatus ?? status.value;
  const nextStatus = getNextStatus(baseStatus);
  const prevIsDark = isDarkMode.value;
  const nextIsDark = predictIsDark(nextStatus);

  if (typeof document === "undefined" || typeof window === "undefined") {
    pendingTargetStatus = null;
    status.value = nextStatus;
    return;
  }

  const doc = document as DocumentWithViewTransition;
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const shouldAnimate =
    typeof doc.startViewTransition === "function" &&
    !document.hidden &&
    !reducedMotion &&
    !isPure.value &&
    nextIsDark !== prevIsDark;

  if (!shouldAnimate) {
    if (activeCancelSweep || pendingTargetStatus !== null) {
      abortActiveSweep();
    }
    pendingTargetStatus = null;
    status.value = nextStatus;
    document.documentElement.dataset.theme = nextIsDark ? "dark" : "light";
    return;
  }

  // Safely preempt any in-flight sweep before starting a new round
  const token = ++activeSweepId;
  const prevCancel = activeCancelSweep;
  activeCancelSweep = null;
  if (prevCancel) {
    prevCancel();
  }
  clearGlobalSweepState();

  pendingTargetStatus = nextStatus;

  const root = document.documentElement;
  const vw = Math.max(window.innerWidth, 1);
  const vh = Math.max(window.innerHeight, 1);

  // Use button center so both mouse clicks and keyboard Enter/Space share accurate origin
  const rect = buttonRef.value?.getBoundingClientRect();
  const hasRect = Boolean(rect && rect.width > 0 && rect.height > 0);
  const ox = hasRect ? rect!.left + rect!.width / 2 : vw / 2;
  const oy = hasRect ? rect!.top + rect!.height / 2 : 28;

  root.style.setProperty("--byunie-sweep-ox", `${ox.toFixed(1)}px`);
  root.style.setProperty("--byunie-sweep-oy", `${oy.toFixed(1)}px`);
  root.dataset.themeSweep = nextIsDark ? "to-dark" : "to-light";

  const { el: overlayEl, startY, endY } = createSweepBandOverlay(nextIsDark, vw, vh, token);

  let roundTransition: ViewTransitionLike | null = null;
  let roundAnimations: Animation[] = [];
  let appliedStatus = false;
  let cleaned = false;

  const commitTargetStatusIfCurrent = (): void => {
    if (appliedStatus || token !== activeSweepId) return;
    appliedStatus = true;
    if (pendingTargetStatus === nextStatus) {
      pendingTargetStatus = null;
    }
    status.value = nextStatus;
    root.dataset.theme = nextIsDark ? "dark" : "light";
  };

  const cleanupRound = (skipTransition = false): void => {
    if (cleaned) return;
    cleaned = true;

    const isCurrent = token === activeSweepId;
    if (isCurrent) {
      commitTargetStatusIfCurrent();
    }

    for (const anim of roundAnimations) {
      try {
        anim.cancel();
      } catch {
        // Ignore cancellation errors on finished animations
      }
    }
    roundAnimations = [];

    if (skipTransition && roundTransition) {
      try {
        roundTransition.skipTransition?.();
      } catch {
        // Ignore skip errors on already finished/skipped transitions
      }
    }
    roundTransition = null;

    // Always remove this round's own overlay even when preempted by a newer round
    overlayEl.remove();

    // Only clear shared root sweep state when this round is still the active owner
    if (isCurrent) {
      if (activeCancelSweep === cancelThisRound) {
        activeCancelSweep = null;
      }
      clearGlobalSweepState();
    }
  };

  const cancelThisRound = (): void => {
    cleanupRound(true);
  };

  activeCancelSweep = cancelThisRound;

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition!(async () => {
      if (token !== activeSweepId || cleaned) {
        overlayEl.remove();
        return;
      }

      appliedStatus = true;
      if (pendingTargetStatus === nextStatus) {
        pendingTargetStatus = null;
      }
      status.value = nextStatus;
      document.body.appendChild(overlayEl);
      await nextTick();

      if (token !== activeSweepId || cleaned) {
        overlayEl.remove();
        return;
      }

      root.dataset.theme = nextIsDark ? "dark" : "light";
    });
  } catch {
    cleanupRound(false);
    return;
  }

  if (token !== activeSweepId || cleaned) {
    try {
      transition.skipTransition?.();
    } catch {
      // Ignore skip errors
    }
    overlayEl.remove();
    return;
  }

  roundTransition = transition;

  void transition.finished
    .catch(() => {
      // Ignore expected AbortError / InvalidStateError when a sweep is skipped or preempted
    })
    .finally(() => {
      cleanupRound(false);
    });

  try {
    await transition.ready;
  } catch {
    cleanupRound(false);
    return;
  }

  if (token !== activeSweepId || cleaned) {
    cleanupRound(false);
    return;
  }

  try {
    const startClip = buildCurvedClipPolygon(START_PROGRESS);
    const endClip = buildCurvedClipPolygon(END_PROGRESS);
    const pullKeyframes: Keyframe[] = [
      { transform: "scale(1)", offset: 0 },
      { transform: "scale(0.985)", offset: 0.36 },
      { transform: "scale(1)", offset: 1 },
    ];

    const anims: Animation[] = [
      root.animate(
        [{ clipPath: startClip }, { clipPath: endClip }],
        {
          duration: SWEEP_DURATION_MS,
          easing: SWEEP_EASING,
          fill: "forwards",
          pseudoElement: "::view-transition-old(root)",
        },
      ),
      root.animate(pullKeyframes, {
        duration: SWEEP_DURATION_MS,
        easing: PULL_EASING,
        fill: "forwards",
        pseudoElement: "::view-transition-old(root)",
      }),
      root.animate(pullKeyframes, {
        duration: SWEEP_DURATION_MS,
        easing: PULL_EASING,
        fill: "forwards",
        pseudoElement: "::view-transition-new(root)",
      }),
      root.animate(pullKeyframes, {
        duration: SWEEP_DURATION_MS,
        easing: PULL_EASING,
        fill: "forwards",
        pseudoElement: "::view-transition-group(byunie-theme-sweep-band)",
      }),
      // Animate `top` so the band shares the exact Blink main-thread frame commit with `clipPath` (0px drift)
      root.animate(
        [
          { top: `${startY.toFixed(1)}px` },
          { top: `${endY.toFixed(1)}px` },
        ],
        {
          duration: SWEEP_DURATION_MS,
          easing: SWEEP_EASING,
          fill: "forwards",
          pseudoElement: "::view-transition-new(byunie-theme-sweep-band)",
        },
      ),
      root.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.08 },
          { opacity: 1, offset: 0.84 },
          { opacity: 0, offset: 1 },
        ],
        {
          duration: SWEEP_DURATION_MS,
          easing: "linear",
          fill: "forwards",
          pseudoElement: "::view-transition-new(byunie-theme-sweep-band)",
        },
      ),
      // Fade the live overlay to opacity 0 before teardown so no 1-frame flash can occur
      overlayEl.animate(
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.88 },
          { opacity: 0, offset: 1 },
        ],
        {
          duration: SWEEP_DURATION_MS,
          easing: "linear",
          fill: "forwards",
        },
      ),
    ];

    if (token !== activeSweepId || cleaned) {
      for (const anim of anims) {
        try {
          anim.cancel();
        } catch {
          // Ignore cancellation errors
        }
      }
      cleanupRound(false);
      return;
    }

    roundAnimations = anims;
  } catch {
    cleanupRound(false);
  }
}
</script>

<template>
  <button
    ref="buttonRef"
    id="color-mode-switch"
    type="button"
    class="vp-color-mode-switch byunie-theme-toggle"
    :data-mode="displayStatus"
    :aria-label="ariaLabel"
    :title="ariaLabel"
    :aria-pressed="ariaPressed"
    @click="toggleDarkmode"
  >
    <span class="byunie-theme-toggle__icon-wrap" aria-hidden="true">
      <!-- Auto (follow system preference): balanced day-night circle -->
      <svg
        v-show="displayStatus === 'auto'"
        class="icon byunie-theme-toggle__svg byunie-theme-toggle__svg--auto"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12" cy="12" r="8.25" stroke="currentColor" stroke-width="1.8" />
        <path d="M12 3.75A8.25 8.25 0 0 1 12 20.25V3.75Z" fill="currentColor" />
        <circle cx="8.2" cy="10.2" r="0.95" fill="currentColor" opacity="0.65" />
      </svg>

      <!-- Light mode: crisp geometric sun -->
      <svg
        v-show="displayStatus === 'light'"
        class="icon byunie-theme-toggle__svg byunie-theme-toggle__svg--sun"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12" cy="12" r="4.25" stroke="currentColor" stroke-width="1.85" />
        <path
          d="M12 2.75V4.85M12 19.15V21.25M4.85 12H2.75M21.25 12H19.15M6.94 6.94L5.46 5.46M18.54 18.54L17.06 17.06M17.06 6.94L18.54 5.46M5.46 18.54L6.94 17.06"
          stroke="currentColor"
          stroke-width="1.85"
          stroke-linecap="round"
        />
      </svg>

      <!-- Dark mode: crescent moon with subtle twin stars -->
      <svg
        v-show="displayStatus === 'dark'"
        class="icon byunie-theme-toggle__svg byunie-theme-toggle__svg--moon"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19.35 14.32A7.55 7.55 0 0 1 9.68 4.65a7.75 7.75 0 1 0 9.67 9.67Z"
          stroke="currentColor"
          stroke-width="1.85"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M16.85 4.25L17.35 5.65L18.75 6.15L17.35 6.65L16.85 8.05L16.35 6.65L14.95 6.15L16.35 5.65L16.85 4.25Z"
          fill="currentColor"
        />
        <circle cx="19.65" cy="9.55" r="0.95" fill="currentColor" />
      </svg>
    </span>
  </button>
</template>
