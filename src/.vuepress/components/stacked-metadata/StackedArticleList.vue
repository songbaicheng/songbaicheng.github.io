<!--
  StackedArticleList — Homepage "最新文章" list integrating the official LeiBox
  `stacked-metadata` Vue component (`./StackedMetadata.vue` + `./motion-runtime.ts`
  + minimally adapted `./StackedMetadataEngine.js`).
  Preserves VuePress Theme Hope real article data, ordering, SPA routing, and pagination.
  See `./SOURCE.md` for upstream attribution, license notice, and exact diff manifest.
-->
<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useRoute, useRouter, withBase } from "vuepress/client";
import Pagination from "@theme-hope/components/blog/Pagination";
import { useBlogLocale } from "@theme-hope/composables/blog/useBlogLocale";
import { useBlogOptions } from "@theme-hope/composables/blog/useBlogOptions";
import StackedMetadata from "./StackedMetadata.vue";
import type {
  StackedMetadataOptions,
  StackedMetadataPill,
  StackedMetadataRowItem,
} from "./StackedMetadataEngine";

defineOptions({
  name: "StackedArticleList",
});

interface RawArticleInfo {
  title?: string;
  date?: string | number | Date;
  category?: string | string[];
  tag?: string | string[];
  sticky?: boolean | number;
  isEncrypted?: boolean;
}

interface RawArticleEntry {
  path: string;
  info: RawArticleInfo;
}

const DEFAULT_ARTICLES_PER_PAGE = 10;

const props = defineProps<{
  items: readonly RawArticleEntry[];
}>();

const route = useRoute();
const router = useRouter();
const blogLocale = useBlogLocale();
const blogOptions = useBlogOptions();

const currentPage = ref(1);
const themeMode = ref<"light" | "dark">("light");
let themeObserver: MutationObserver | undefined;

const articlePerPage = computed(
  () => blogOptions.value.articlePerPage ?? DEFAULT_ARTICLES_PER_PAGE,
);

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.items.length / articlePerPage.value)),
);

const currentArticles = computed(() =>
  props.items.slice(
    (currentPage.value - 1) * articlePerPage.value,
    currentPage.value * articlePerPage.value,
  ),
);

function toStringList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : [value];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const clean = String(item ?? "").trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

function formatArticleDate(raw: string | number | Date | undefined): string {
  if (raw === undefined || raw === null || raw === "") return "";
  if (typeof raw === "string") {
    const isoMatch = raw.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
    }
  }
  const d = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fallbackTitleFromPath(articlePath: string): string {
  try {
    const decoded = decodeURIComponent(articlePath);
    const segment = decoded.replace(/\/$/, "").split("/").pop() ?? decoded;
    return segment.replace(/\.html$/i, "") || articlePath;
  } catch {
    return articlePath;
  }
}

function buildRowItem(entry: RawArticleEntry): StackedMetadataRowItem {
  const info = entry.info ?? {};
  const title = (info.title ?? "").trim() || fallbackTitleFromPath(entry.path);
  const dateText = formatArticleDate(info.date);
  const categories = toStringList(info.category);
  const tags = toStringList(info.tag);

  // Build pills left-to-right: [Tags...] -> [Category] -> [Date]
  // Rightmost pill stays anchored & fully visible at rest while stacked pills fan left via StackedMetadataEngine.
  const pills: StackedMetadataPill[] = [];

  const categoryLabel =
    categories.length > 0 ? categories[categories.length - 1] : "";
  const fullCategoryText = categories.join(" / ");

  // Cap tag pills so total pills per row <= 4 (keeps expanded stack readable on 390px mobile & 780px desktop)
  const reservedSlots = (dateText ? 1 : 0) + (categoryLabel ? 1 : 0);
  const maxTags = Math.max(1, 4 - reservedSlots);
  const visibleTags = tags.slice(0, maxTags);
  const extraTagCount = Math.max(0, tags.length - visibleTags.length);

  visibleTags.forEach((tag, idx) => {
    const isLast = idx === visibleTags.length - 1;
    const label = isLast && extraTagCount > 0 ? `${tag} +${extraTagCount}` : tag;
    const fullText =
      isLast && extraTagCount > 0
        ? `标签：${tags.slice(idx).join("、")}`
        : `标签：${tag}`;
    pills.push({ kind: "tag", label, fullText });
  });

  if (categoryLabel) {
    pills.push({
      kind: "category",
      label: categoryLabel,
      fullText: `分类：${fullCategoryText}`,
    });
  }

  if (dateText) {
    pills.push({
      kind: "date",
      label: dateText,
      fullText: `日期：${dateText}`,
    });
  }

  const ariaParts: string[] = [];
  if (dateText) ariaParts.push(`日期 ${dateText}`);
  if (fullCategoryText) ariaParts.push(`分类 ${fullCategoryText}`);
  if (tags.length > 0) ariaParts.push(`标签 ${tags.join("、")}`);

  return {
    title,
    path: entry.path,
    href: withBase(entry.path),
    pills,
    sticky: Boolean(info.sticky),
    isEncrypted: Boolean(info.isEncrypted),
    ariaLabel:
      ariaParts.length > 0
        ? `展开或收起《${title}》的元数据：${ariaParts.join("，")}`
        : undefined,
  };
}

const rowItems = computed<StackedMetadataRowItem[]>(() =>
  currentArticles.value.map(buildRowItem),
);

function handleNavigate(articlePath: string, event: MouseEvent): void {
  event.preventDefault();
  void router.push(articlePath);
}

const stackedOptions = computed<StackedMetadataOptions>(() => ({
  heading: "",
  items: rowItems.value,
  theme: themeMode.value,
  height: 0,
  onNavigate: handleNavigate,
}));

function syncThemeFromDocument(): void {
  if (typeof document === "undefined") return;
  themeMode.value =
    document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
}

function clampPage(page: number): number {
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(Math.trunc(page), totalPages.value);
}

const updatePage = async (page: number): Promise<void> => {
  const safePage = clampPage(page);
  currentPage.value = safePage;
  const query = { ...route.query };
  const needUpdate = !(
    query.page === safePage.toString() ||
    (safePage === 1 && !query.page)
  );
  if (needUpdate) {
    if (safePage === 1) delete query.page;
    else query.page = safePage.toString();
    await router.push({ path: route.path, query });
  }
};

watch(
  () => route.query.page,
  (rawPage) => {
    const parsed = rawPage ? Number(rawPage) : 1;
    const safe = clampPage(parsed);
    if (safe !== currentPage.value) {
      currentPage.value = safe;
    }
  },
);

onMounted(() => {
  syncThemeFromDocument();
  themeObserver = new MutationObserver(syncThemeFromDocument);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  const { page } = route.query;
  void updatePage(page ? Number(page) : 1);

  watch(currentPage, () => {
    const listEl = document.querySelector("#article-list");
    if (!listEl) return;
    const distance = listEl.getBoundingClientRect().top + window.scrollY;
    window.setTimeout(() => {
      window.scrollTo(0, distance);
    }, 100);
  });
});

onBeforeUnmount(() => {
  themeObserver?.disconnect();
});
</script>

<template>
  <div id="article-list" class="vp-article-list sma-host" role="feed">
    <template v-if="currentArticles.length > 0">
      <section class="sma-shell" aria-label="最新文章">
        <header class="sma-header">
          <div class="sma-heading-group">
            <span class="sma-heading-accent" aria-hidden="true" />
            <h2 class="sma-heading-title">最新文章</h2>
          </div>
          <div class="sma-heading-meta">
            <span class="sma-count">共 {{ items.length }} 篇</span>
            <span v-if="totalPages > 1" class="sma-page-indicator">
              {{ currentPage }} / {{ totalPages }}
            </span>
          </div>
        </header>

        <div class="sma-surface">
          <!-- Official LeiBox StackedMetadata Vue component (verbatim ./StackedMetadata.vue) -->
          <StackedMetadata :options="stackedOptions" />
        </div>
      </section>

      <Pagination
        :current="currentPage"
        :per-page="articlePerPage"
        :total="items.length"
        @update-current-page="updatePage"
      />
    </template>

    <h2 v-else class="vp-empty-hint">
      {{
        blogLocale.empty.replace(
          "$text",
          blogLocale.article.toLocaleLowerCase(),
        )
      }}
    </h2>
  </div>
</template>
