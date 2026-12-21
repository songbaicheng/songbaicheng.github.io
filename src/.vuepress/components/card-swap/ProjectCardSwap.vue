<!--
  ProjectCardSwap — Frameless asymmetric editorial homepage project showcase
  integrating the official LeiBox `card-swap` Vue component (`./CardSwap.vue` +
  `./motion-runtime.ts` + minimally adapted `./CardSwapEngine.js`).
  Eliminates double-box framing, hard 50/50 split seams, and static whitespace
  while preserving 100% of official CardSwap 3D geometry, drag/throw physics,
  and cubic-bezier(.22, .77, .23, 1) easing (snappier 320ms swap / 2.5s auto).
  See `./SOURCE.md` for upstream attribution, license gate, and exact engine diff.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import CardSwap from "./CardSwap.vue";
import type {
  CardSwapOptions,
  CardSwapSelectRequest,
} from "./CardSwapEngine";
import {
  buildProjectCards,
  type HopeProjectItem,
  type ProjectCardRecord,
} from "./projectData";

defineOptions({
  name: "ProjectPanel",
});

const props = defineProps<{
  items: readonly HopeProjectItem[];
}>();

const projects = computed<ProjectCardRecord[]>(() =>
  buildProjectCards(props.items ?? []),
);

const activeIndex = ref<number>(0);
const selectRequest = ref<CardSwapSelectRequest>({ index: 0, nonce: 0 });
const isInteracting = ref<boolean>(false);

const activeProject = computed<ProjectCardRecord | undefined>(
  () => projects.value[activeIndex.value] ?? projects.value[0],
);

const cardItems = computed(() =>
  projects.value.map((item) => ({
    title: item.name,
    src: item.coverSrc,
  })),
);

function handleActiveChange(index: number): void {
  if (index >= 0 && index < projects.value.length) {
    activeIndex.value = index;
  }
}

function selectProject(index: number): void {
  if (index < 0 || index >= projects.value.length || index === activeIndex.value) {
    return;
  }
  selectRequest.value = {
    index,
    nonce: selectRequest.value.nonce + 1,
  };
}

function selectNext(): void {
  if (projects.value.length < 2) return;
  const next = (activeIndex.value + 1) % projects.value.length;
  selectRequest.value = {
    index: next,
    nonce: selectRequest.value.nonce + 1,
  };
}

const swapOptions = computed<CardSwapOptions>(() => ({
  cards: cardItems.value,
  auto: !isInteracting.value,
  every: 2.5,
  height: 350,
  onActiveChange: handleActiveChange,
  selectRequest: selectRequest.value,
}));

watch(
  () => projects.value.length,
  (len) => {
    if (len === 0 || activeIndex.value >= len) {
      activeIndex.value = 0;
    }
  },
);
</script>

<template>
  <section
    v-if="projects.length > 0"
    class="vp-project-panel csw-editorial"
    :data-current-index="activeIndex"
    :data-current-name="activeProject?.name ?? ''"
    aria-label="个人项目"
    @pointerenter="isInteracting = true"
    @pointerleave="isInteracting = false"
    @focusin="isInteracting = true"
    @focusout="isInteracting = false"
  >
    <!-- Frameless editorial eyebrow bar -->
    <header class="csw-eyebrow">
      <div class="csw-eyebrow-left">
        <span class="csw-eyebrow-accent" aria-hidden="true" />
        <h2 class="csw-eyebrow-title">个人项目</h2>
        <span class="csw-eyebrow-sub">开源与实践仓库</span>
      </div>
      <div class="csw-eyebrow-right">
        <span class="csw-eyebrow-hint">拖甩或点按卡片</span>
        <span class="csw-eyebrow-counter" aria-live="polite">
          {{ String(activeIndex + 1).padStart(2, "0") }} /
          {{ String(projects.length).padStart(2, "0") }}
        </span>
      </div>
    </header>

    <!-- Open asymmetric composition: floating 3D card stack + borderless spotlight & 7-project rail -->
    <div class="csw-stage-grid">
      <div class="csw-floating-stage">
        <div class="csw-ambient-glow" aria-hidden="true" />
        <CardSwap :options="swapOptions" />
      </div>

      <div v-if="activeProject" class="csw-editorial-pane">
        <div class="csw-spotlight">
          <div class="csw-spot-meta">
            <span class="csw-spot-no">NO.{{ activeProject.indexNo }}</span>
            <span class="csw-spot-host">{{ activeProject.hostLabel }}</span>
          </div>

          <h3 class="csw-spot-title">{{ activeProject.name }}</h3>
          <p class="csw-spot-desc">{{ activeProject.desc }}</p>

          <div class="csw-spot-actions">
            <a
              class="csw-visit-link"
              :href="activeProject.href"
              :target="activeProject.isExternal ? '_blank' : undefined"
              :rel="activeProject.isExternal ? 'noopener noreferrer' : undefined"
            >
              <span>访问仓库</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M8 6H18V16M18 6L6 18"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </a>

            <button
              type="button"
              class="csw-next-btn"
              aria-label="切换到下一个项目"
              @click="selectNext"
            >
              <span>下一个</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 12H19M13 6L19 12L13 18"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <!-- Interactive 7-project index strip: click chip to bring card to front, or click ↗ to open repo directly -->
        <nav class="csw-project-rail" aria-label="全部项目快捷索引">
          <div
            v-for="(item, idx) in projects"
            :key="item.id"
            class="csw-rail-item"
            :class="{ 'is-active': idx === activeIndex }"
            :data-project-name="item.name"
          >
            <button
              type="button"
              class="csw-rail-select"
              :aria-pressed="idx === activeIndex"
              @click="selectProject(idx)"
            >
              <span class="csw-rail-no">{{ item.indexNo }}</span>
              <span class="csw-rail-name">{{ item.name }}</span>
            </button>
            <a
              class="csw-rail-link"
              :href="item.href"
              :target="item.isExternal ? '_blank' : undefined"
              :rel="item.isExternal ? 'noopener noreferrer' : undefined"
              :aria-label="`打开 ${item.name} 仓库`"
              :title="`打开 ${item.name}（${item.hostLabel}）`"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M8 6H18V16M18 6L6 18"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </a>
          </div>
        </nav>
      </div>
    </div>
  </section>
</template>
