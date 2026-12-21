import { viteBundler } from "@vuepress/bundler-vite";
import { defineUserConfig } from "vuepress";
import { getDirname, path } from "vuepress/utils";
import theme from "./theme.js";

const __dirname = getDirname(import.meta.url);

export default defineUserConfig({
  base: "/",
  bundler: viteBundler(),
  title: "Baicheng's Blog",
  lang: "zh-CN",

  alias: {
    "@theme-hope/components/appearance/ColorModeSwitch": path.resolve(
      __dirname,
      "./components/ByunieThemeToggle.vue",
    ),
    "@theme-hope/components/navbar/Navbar": path.resolve(
      __dirname,
      "./components/GlassNavbar.vue",
    ),
    "@theme-hope/components/blog/BlogHome": path.resolve(
      __dirname,
      "./components/stacked-metadata/BlogHomeWithStackedArticles.vue",
    ),
    "@theme-hope/components/blog/ProjectPanel": path.resolve(
      __dirname,
      "./components/card-swap/ProjectCardSwap.vue",
    ),
  },

  head: [
    [ // 百度统计
      'script',
      {},
      `
      var _hmt = _hmt || [];
      (function() {
        var hm = document.createElement("script");
        hm.src = "https://hm.baidu.com/hm.js?d329c480cfe7d4d2af07d72164336050";
        var s = document.getElementsByTagName("script")[0]; 
        s.parentNode.insertBefore(hm, s);
      })();
      `
    ]
  ],

  theme,

});