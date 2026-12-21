<!--
  GlassTabNavMenu — VuePress Theme Hope host adapter for LeiBox `glass-tab-menu`.
  See `./SOURCE.md` for verbatim official provenance, license notice (`solutionb` / LeiBox),
  and host adaptation details.
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { RouteLink, useRoute } from "vuepress/client";
import { useNavbarItems } from "@theme-hope/composables/navbar/useNavbarItems";
import {
  createGlassTabMotion,
  type GlassTabMotionController,
} from "./hostMotion";

interface NavTabItem {
  text: string;
  link: string;
  ariaLabel?: string;
}

interface NavActionItem {
  text: string;
  link: string;
  hostHint: string;
  isExternal: boolean;
}

const route = useRoute();
const navbarItems = useNavbarItems();

const rootRef = ref<HTMLElement | null>(null);
const clusterRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const tabsRef = ref<HTMLElement | null>(null);
const indicatorRef = ref<HTMLElement | null>(null);
const lensRef = ref<HTMLElement | null>(null);
const toggleRef = ref<HTMLButtonElement | null>(null);
const plusRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);

const isOpen = ref(false);
const previewIndex = ref<number | null>(null);
let controller: GlassTabMotionController | null = null;

function isExternalLink(link: string): boolean {
  return /^https?:\/\//i.test(link);
}

function extractHostHint(link: string): string {
  try {
    const url = new URL(link);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
}

const directTabs = computed<NavTabItem[]>(() => {
  const result: NavTabItem[] = [];
  for (const item of navbarItems.value) {
    if ("children" in item && Array.isArray(item.children)) continue;
    if ("link" in item && typeof item.link === "string") {
      result.push({
        text: item.text || "主页",
        link: item.link,
        ariaLabel: item.ariaLabel,
      });
    }
  }
  return result;
});

const extraGroup = computed<{ title: string; items: NavActionItem[] }>(() => {
  for (const item of navbarItems.value) {
    if ("children" in item && Array.isArray(item.children)) {
      const actions: NavActionItem[] = [];
      for (const child of item.children) {
        if ("link" in child && typeof child.link === "string") {
          actions.push({
            text: child.text,
            link: child.link,
            hostHint: extractHostHint(child.link),
            isExternal: isExternalLink(child.link),
          });
        }
      }
      return {
        title: item.text || "过去",
        items: actions,
      };
    }
  }
  return { title: "更多", items: [] };
});

function matchesRoute(tabLink: string, currentPath: string): boolean {
  const normalizedPath = currentPath || "/";
  if (tabLink === "/") {
    return normalizedPath === "/" || normalizedPath === "/index.html";
  }
  const normalizedTab = tabLink.endsWith("/") ? tabLink : `${tabLink}/`;
  return (
    normalizedPath === tabLink ||
    normalizedPath === normalizedTab ||
    normalizedPath.startsWith(normalizedTab)
  );
}

const activeRouteIndex = computed<number>(() =>
  directTabs.value.findIndex((tab) => matchesRoute(tab.link, route.path)),
);

const displayedIndex = computed<number>(() =>
  previewIndex.value !== null ? previewIndex.value : activeRouteIndex.value,
);

function getTabElements(): HTMLElement[] {
  if (!tabsRef.value) return [];
  return Array.from(tabsRef.value.querySelectorAll<HTMLElement>(".gt-tab"));
}

function getActionElements(): HTMLElement[] {
  if (!menuRef.value) return [];
  return Array.from(menuRef.value.querySelectorAll<HTMLElement>(".gt-action"));
}

function closeMenu(returnFocusToToggle = false): void {
  controller?.setOpen(false);
  isOpen.value = false;
  if (returnFocusToToggle) {
    toggleRef.value?.focus();
  }
}

function onToggleClick(event: MouseEvent): void {
  const next = !isOpen.value;
  // Keyboard activation has event.detail === 0 -> move focus to first menu item on open
  const focusIdx = event.detail === 0 && next ? 0 : -1;
  controller?.setOpen(next, focusIdx);
}

function onToggleKeydown(event: KeyboardEvent): void {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const lastIdx = Math.max(0, extraGroup.value.items.length - 1);
    controller?.setOpen(true, event.key === "ArrowDown" ? 0 : lastIdx);
  } else if (event.key === "Escape" && isOpen.value) {
    event.preventDefault();
    closeMenu(true);
  }
}

function onTabKeydown(event: KeyboardEvent, index: number): void {
  const tabs = getTabElements();
  const count = tabs.length;
  if (count === 0) return;

  let next = index;
  if (event.key === "ArrowRight") next = (index + 1) % count;
  else if (event.key === "ArrowLeft") next = (index + count - 1) % count;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = count - 1;
  else return;

  event.preventDefault();
  previewIndex.value = next;
  controller?.setSelected(next);
  tabs[next]?.focus();
}

function onTabFocus(index: number): void {
  previewIndex.value = index;
  controller?.setSelected(index);
}

function onTabsFocusout(event: FocusEvent): void {
  const nextTarget = event.relatedTarget as Node | null;
  if (tabsRef.value && nextTarget && tabsRef.value.contains(nextTarget)) return;
  previewIndex.value = null;
  controller?.setSelected(activeRouteIndex.value);
}

function onActionKeydown(event: KeyboardEvent, index: number): void {
  const actions = getActionElements();
  const count = actions.length;
  if (count === 0) return;

  if (event.key === "Escape") {
    event.preventDefault();
    closeMenu(true);
    return;
  }

  let next = index;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    next = (index + 1) % count;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    next = (index + count - 1) % count;
  } else if (event.key === "Home") {
    next = 0;
  } else if (event.key === "End") {
    next = count - 1;
  } else {
    return;
  }

  event.preventDefault();
  actions.forEach((node, i) => {
    node.tabIndex = i === next ? 0 : -1;
  });
  actions[next]?.focus();
}

function onActionClick(): void {
  closeMenu(false);
}

function onClusterFocusout(event: FocusEvent): void {
  if (!isOpen.value) return;
  const nextTarget = event.relatedTarget as Node | null;
  if (clusterRef.value && nextTarget && clusterRef.value.contains(nextTarget)) return;
  closeMenu(false);
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (!isOpen.value || !clusterRef.value) return;
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  if (!path.includes(clusterRef.value)) {
    closeMenu(false);
  }
}

function onDocumentKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape" && isOpen.value) {
    event.preventDefault();
    closeMenu(true);
  }
}

watch(
  () => route.path,
  () => {
    previewIndex.value = null;
    closeMenu(false);
    controller?.setSelected(activeRouteIndex.value);
  },
);

watch(directTabs, async () => {
  await nextTick();
  controller?.measure();
  controller?.setSelected(activeRouteIndex.value, true);
});

onMounted(() => {
  if (
    typeof window === "undefined" ||
    !rootRef.value ||
    !clusterRef.value ||
    !panelRef.value ||
    !tabsRef.value ||
    !indicatorRef.value ||
    !lensRef.value ||
    !toggleRef.value ||
    !plusRef.value ||
    !menuRef.value
  ) {
    return;
  }

  controller = createGlassTabMotion(
    {
      root: rootRef.value,
      cluster: clusterRef.value,
      panel: panelRef.value,
      tabs: tabsRef.value,
      indicator: indicatorRef.value,
      lens: lensRef.value,
      toggle: toggleRef.value,
      plus: plusRef.value,
      menu: menuRef.value,
      getTabElements,
      getActionElements,
      onOpenStateChange: (open) => {
        isOpen.value = open;
      },
    },
    activeRouteIndex.value,
  );

  document.addEventListener("pointerdown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown);
  document.removeEventListener("keydown", onDocumentKeydown);
  controller?.destroy();
  controller = null;
});

defineExpose({
  closeMenu,
});
</script>

<template>
  <nav
    ref="rootRef"
    class="glass-tab-nav"
    aria-label="主导航"
    data-motion-component="glass-tab-menu"
  >
    <div
      ref="clusterRef"
      class="gt-cluster"
      @focusout="onClusterFocusout"
    >
      <div class="gt-panel-slot">
        <div ref="panelRef" class="gt-panel">
          <div
            ref="tabsRef"
            class="gt-tabs"
            role="tablist"
            aria-label="站点分区"
            @focusout="onTabsFocusout"
          >
            <span ref="indicatorRef" class="gt-selection" aria-hidden="true" />
            <span ref="lensRef" class="gt-lens" aria-hidden="true" />
            <RouteLink
              v-for="(tab, index) in directTabs"
              :key="tab.link"
              :to="tab.link"
              class="gt-tab"
              :class="{
                'is-active': index === activeRouteIndex,
                'is-highlighted': index === displayedIndex,
              }"
              role="tab"
              :aria-selected="index === activeRouteIndex ? 'true' : 'false'"
              :aria-current="index === activeRouteIndex ? 'page' : undefined"
              :aria-label="tab.ariaLabel || tab.text"
              tabindex="0"
              @focus="onTabFocus(index)"
              @keydown="onTabKeydown($event, index)"
            >
              <span class="gt-tab__label">{{ tab.text }}</span>
            </RouteLink>
          </div>

          <div
            ref="menuRef"
            id="gt-past-menu"
            class="gt-menu"
            role="menu"
            :aria-label="extraGroup.title"
            :aria-hidden="!isOpen"
          >
            <div class="gt-menu__header">
              <span class="gt-menu__title">
                <svg
                  class="gt-menu__title-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="8.25" stroke="currentColor" stroke-width="1.75" />
                  <path
                    d="M12 7.5V12L15 14"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <span>{{ extraGroup.title }}</span>
              </span>
              <span class="gt-menu__hint">历史站点</span>
            </div>

            <div class="gt-menu__grid">
              <a
                v-for="(action, index) in extraGroup.items"
                :key="action.link"
                class="gt-action"
                role="menuitem"
                :href="action.link"
                :target="action.isExternal ? '_blank' : undefined"
                :rel="action.isExternal ? 'noopener noreferrer' : undefined"
                :tabindex="isOpen ? 0 : -1"
                @click="onActionClick"
                @keydown="onActionKeydown($event, index)"
              >
                <span class="gt-action__top">
                  <span class="gt-action__badge" aria-hidden="true">
                    <!-- Cloud / Server icon for Aliyun, Archive / Journal icon for Cnblogs -->
                    <svg
                      v-if="index === 0"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M7.5 18H17A3.5 3.5 0 0 0 17.6 11.05A5.25 5.25 0 0 0 7.45 9.6A4 4 0 0 0 7.5 18Z"
                        stroke="currentColor"
                        stroke-width="1.75"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                    <svg
                      v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M6.5 4.75H15.5A2.25 2.25 0 0 1 17.75 7V19.25L12.125 16L6.5 19.25V4.75Z"
                        stroke="currentColor"
                        stroke-width="1.75"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </span>
                  <svg
                    v-if="action.isExternal"
                    class="gt-action__ext"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M9 6H18V15M18 6L7 17"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </span>
                <span class="gt-action__text">{{ action.text }}</span>
                <span class="gt-action__host">{{ action.hostHint }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <button
        v-if="extraGroup.items.length > 0"
        ref="toggleRef"
        class="gt-toggle"
        type="button"
        :aria-label="isOpen ? `关闭${extraGroup.title}菜单` : `展开${extraGroup.title}菜单`"
        aria-haspopup="menu"
        aria-controls="gt-past-menu"
        :aria-expanded="isOpen ? 'true' : 'false'"
        @click="onToggleClick"
        @keydown="onToggleKeydown"
      >
        <span ref="plusRef" class="gt-plus" aria-hidden="true" />
      </button>
    </div>
  </nav>
</template>
