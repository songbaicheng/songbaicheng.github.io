<!--
  GlassNavbar — Floating three-segment navbar shell for VuePress Theme Hope.
  Aliases `@theme-hope/components/navbar/Navbar` via `src/.vuepress/config.ts`.
  - Left segment: Hope `NavbarBrand` (original BS logo + site title untouched)
  - Center segment: `GlassTabNavMenu` (host adapter of LeiBox `glass-tab-menu`)
  - Right segment: Hope `RepoLink` + `AppearanceButton` (`ByunieThemeToggle`) + `SearchBox`
  - Mobile (<= 719px): compact top bar + Hope `NavScreen` drawer with all links, `过去`, and `ByunieThemeToggle`
-->
<script setup lang="ts">
import {
  computed,
  getCurrentInstance,
  onBeforeUnmount,
  onMounted,
  ref,
  resolveComponent,
  watch,
} from "vue";
import { onContentUpdated, useRoute } from "vuepress/client";
import AppearanceButton from "@theme-hope/components/appearance/AppearanceButton";
import NavbarBrand from "@theme-hope/components/navbar/NavbarBrand";
import NavScreen from "@theme-hope/components/navbar/NavScreen";
import RepoLink from "@theme-hope/components/navbar/RepoLink";
import ToggleNavbarButton from "@theme-hope/components/navbar/ToggleNavbarButton";
import ToggleSidebarButton from "@theme-hope/components/navbar/ToggleSidebarButton";
import { useNavbarAutoHide } from "@theme-hope/composables/navbar/useNavbarAutoHide";
import { useData } from "@theme-hope/composables/useData";
import { useWindowSize } from "@theme-hope/composables/useWindowSize";
import GlassTabNavMenu from "./glass-tab-menu/GlassTabNavMenu.vue";

defineOptions({
  name: "NavBar",
});

const emit = defineEmits<{
  (e: "toggleSidebar"): void;
}>();

const { frontmatter } = useData();
const route = useRoute();
const { isMobile } = useWindowSize();
const autoHide = useNavbarAutoHide();
const instance = getCurrentInstance();

const showScreen = ref(false);
const isScrolled = ref(false);
const tabMenuRef = ref<InstanceType<typeof GlassTabNavMenu> | null>(null);

const searchComponent = computed(() =>
  instance?.appContext.components?.SearchBox ? resolveComponent("SearchBox") : null,
);

const isBlogHome = computed<boolean>(
  () =>
    Boolean(frontmatter.value.home) ||
    frontmatter.value.layout === "Blog" ||
    route.path === "/" ||
    route.path === "/index.html",
);

const isHeroTop = computed<boolean>(() => isBlogHome.value && !isScrolled.value);

function updateScrollState(): void {
  if (typeof window === "undefined") return;
  isScrolled.value = window.scrollY > 48;
}

onContentUpdated(() => {
  showScreen.value = false;
  tabMenuRef.value?.closeMenu(false);
  updateScrollState();
});

watch(isMobile, (mobile) => {
  if (!mobile) {
    showScreen.value = false;
  } else {
    tabMenuRef.value?.closeMenu(false);
  }
});

watch(
  () => route.path,
  () => {
    showScreen.value = false;
    tabMenuRef.value?.closeMenu(false);
    updateScrollState();
  },
);

onMounted(() => {
  updateScrollState();
  window.addEventListener("scroll", updateScrollState, { passive: true });
});

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener("scroll", updateScrollState);
  }
});

function handleToggleSidebar(): void {
  if (showScreen.value) showScreen.value = false;
  emit("toggleSidebar");
}

function handleToggleScreen(): void {
  showScreen.value = !showScreen.value;
}
</script>

<template>
  <header
    id="navbar"
    class="vp-navbar glass-navbar"
    :class="{
      'auto-hide': autoHide,
      'is-hero-top': isHeroTop,
      'is-scrolled': isScrolled,
      'is-screen-open': showScreen,
    }"
    vp-navbar=""
  >
    <div class="glass-navbar__inner">
      <!-- Left segment: Brand capsule (plus mobile sidebar toggle on doc pages) -->
      <div class="vp-navbar-start glass-navbar__segment glass-navbar__brand-pill">
        <ToggleSidebarButton @toggle="handleToggleSidebar" />
        <NavbarBrand />
      </div>

      <!-- Center segment: Official glass-tab-menu host adapter (>= 720px) -->
      <div class="vp-navbar-center glass-navbar__center">
        <GlassTabNavMenu ref="tabMenuRef" />
      </div>

      <!-- Right segment: Tools capsule (GitHub + ByunieThemeToggle + Search + mobile drawer trigger) -->
      <div class="vp-navbar-end glass-navbar__segment glass-navbar__tools-pill">
        <RepoLink />
        <AppearanceButton />
        <component :is="searchComponent" v-if="searchComponent" />
        <ToggleNavbarButton :active="showScreen" @toggle="handleToggleScreen" />
      </div>
    </div>
  </header>

  <NavScreen :show="showScreen">
    <template #navScreenTop>
      <slot name="navScreenTop" />
    </template>
    <template #navScreenBottom>
      <slot name="navScreenBottom" />
    </template>
  </NavScreen>
</template>
