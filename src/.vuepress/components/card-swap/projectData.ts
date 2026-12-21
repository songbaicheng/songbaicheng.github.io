import { withBase } from "vuepress/client";

export interface HopeProjectItem {
  icon?: string;
  name: string;
  desc?: string;
  link: string;
  background?: string;
}

export interface ProjectCardRecord {
  id: string;
  indexNo: string;
  name: string;
  desc: string;
  link: string;
  href: string;
  isExternal: boolean;
  coverSrc: string;
  hostLabel: string;
}

const COVER_MAP: Record<string, string> = {
  "cloud-mall": "/assets/card-swap-covers/cloud-mall.webp",
  "vue-mall": "/assets/card-swap-covers/vue-mall.webp",
  "12306-web": "/assets/card-swap-covers/12306-web.webp",
  "12306-boot": "/assets/card-swap-covers/12306-boot.webp",
  "vue3-study-demo": "/assets/card-swap-covers/vue3-study-demo.webp",
  "java-study-demo": "/assets/card-swap-covers/java-study-demo.webp",
  "typescript-study-demo": "/assets/card-swap-covers/typescript-study-demo.webp",
};

function isLinkAbsolute(link: string): boolean {
  return link.startsWith("/");
}

function isExternalUrl(link: string): boolean {
  return /^https?:\/\//i.test(link);
}

function inferHostLabel(link: string): string {
  try {
    const host = new URL(link).hostname.replace(/^www\./, "");
    if (host.includes("github.com")) return "GitHub";
    if (host.includes("gitee.com")) return "Gitee";
    return host;
  } catch {
    return "项目";
  }
}

function resolveCoverSrc(item: HopeProjectItem): string {
  const mapped = COVER_MAP[item.name];
  if (mapped) return withBase(mapped);
  if (item.background) {
    return isLinkAbsolute(item.background) ? withBase(item.background) : item.background;
  }
  if (item.icon) {
    return isLinkAbsolute(item.icon) ? withBase(item.icon) : item.icon;
  }
  return withBase("/assets/card-swap-covers/cloud-mall.webp");
}

export function buildProjectCards(items: readonly HopeProjectItem[]): ProjectCardRecord[] {
  return items.map((item, idx) => {
    const external = isExternalUrl(item.link);
    const href = isLinkAbsolute(item.link) ? withBase(item.link) : item.link;

    return {
      id: `${idx}-${item.name}`,
      indexNo: String(idx + 1).padStart(2, "0"),
      name: item.name,
      desc: item.desc ?? "",
      link: item.link,
      href,
      isExternal: external,
      coverSrc: resolveCoverSrc(item),
      hostLabel: inferHostLabel(item.link),
    };
  });
}
