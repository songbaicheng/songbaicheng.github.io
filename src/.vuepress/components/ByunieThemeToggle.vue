<!--
  ByunieThemeToggle — VuePress Theme Hope host button wired directly to the
  verbatim official MIT `bilalgursen/liquid-glass` / LeiBox `liquid-glass-theme-toggle`
  WebGL2 gather + View Transition + cosine-palette band sweep engine.
  See `./liquid-glass-theme-toggle/SOURCE.md` for verbatim MIT license, SHA-256
  inventory, and exact upstream diff (1-line relative import path in `theme-turn.ts`).
-->
<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import { useDarkMode } from "@theme-hope/composables/useDarkMode";
import { usePure } from "@theme-hope/composables/usePure";
import {
  turnGlassTheme,
  warmThemeSweep,
  type GlassTheme,
} from "./liquid-glass-theme-toggle/theme-turn";

type DarkModeStatus = "auto" | "light" | "dark";

const { config, isDarkMode, status } = useDarkMode();
const isPure = usePure();

const buttonRef = ref<HTMLButtonElement | null>(null);
const isMounted = ref(false);

onMounted(() => {
  isMounted.value = true;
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
  const nextLabel = displayDark.value ? "浅色模式" : "深色模式";
  if (isTriState.value) {
    if (displayStatus.value === "auto") {
      return `切换主题：当前跟随系统（${displayDark.value ? "深色" : "浅色"}），点击切换至${nextLabel}`;
    }
    if (displayStatus.value === "light") {
      return "切换主题：当前浅色模式，点击切换至深色模式";
    }
    return "切换主题：当前深色模式，点击切换至浅色模式";
  }
  return displayDark.value
    ? "切换主题：当前深色模式，点击切换至浅色模式"
    : "切换主题：当前浅色模式，点击切换至深色模式";
});

const ariaPressed = computed<"true" | "false" | "mixed">(() => {
  if (isTriState.value && displayStatus.value === "auto") return "mixed";
  return displayDark.value ? "true" : "false";
});

let isStartingSweep = false;

function getSystemIsDark(): boolean {
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return isDarkMode.value;
}

function getNextStatus(): DarkModeStatus {
  const wantDark = !isDarkMode.value;
  if (config.value === "switch") {
    const systemIsDark = getSystemIsDark();
    // Always flip directly to the visually opposite light/dark mode on every click.
    // Return to "auto" whenever the opposite visual mode matches system preference,
    // preserving automatic OS theme sync while eliminating zero-visual-change clicks.
    return wantDark === systemIsDark ? "auto" : wantDark ? "dark" : "light";
  }
  return wantDark ? "dark" : "light";
}

function predictIsDark(nextStatus: DarkModeStatus): boolean {
  if (nextStatus === "dark") return true;
  if (nextStatus === "light") return false;
  return getSystemIsDark();
}

function onWarm(): void {
  if (typeof document === "undefined" || isPure.value) return;
  warmThemeSweep();
}

function toggleDarkmode(): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    status.value = getNextStatus();
    return;
  }

  // Rapid-click protection across async chunk load, gather phase, and active WebGL2 sweep
  if (
    isStartingSweep ||
    buttonRef.value?.inert ||
    document.documentElement.hasAttribute("data-sweep")
  ) {
    return;
  }

  const nextStatus = getNextStatus();
  const prevIsDark = isDarkMode.value;
  const nextIsDark = predictIsDark(nextStatus);
  const nextTheme: GlassTheme = nextIsDark ? "dark" : "light";

  const commit = async (): Promise<void> => {
    isStartingSweep = false;
    status.value = nextStatus;
    document.documentElement.dataset.theme = nextTheme;
    await nextTick();
  };

  // Only invoke the full official gather + band sweep when the visual light/dark theme actually flips
  if (isPure.value || nextIsDark === prevIsDark) {
    void commit();
    return;
  }

  isStartingSweep = true;
  turnGlassTheme(nextTheme, buttonRef.value ?? undefined, () => {
    void commit();
  });
}
</script>

<template>
  <button
    ref="buttonRef"
    id="color-mode-switch"
    type="button"
    data-theme-toggle
    class="vp-color-mode-switch byunie-theme-toggle"
    :data-mode="displayStatus"
    :aria-label="ariaLabel"
    :title="ariaLabel"
    :aria-pressed="ariaPressed"
    @pointerenter="onWarm"
    @focus="onWarm"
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

      <!-- Light mode: sun -->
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

      <!-- Dark mode: crescent moon with stars -->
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
