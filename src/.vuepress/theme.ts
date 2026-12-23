import { readFileSync } from "node:fs";
import { hopeTheme } from "vuepress-theme-hope";
import { Navbar } from "./navbar";
import { Sidebar } from "./sidebar/index.js";

const encryptConfig = {
  "/hobbies/": "songbaicheng",
};
const encryptedPaths = Object.keys(encryptConfig);

export default hopeTheme({

  /**
   * 博客展示配置
   */
  author: {
    name: "songbaicheng", // 作者姓名
    url: "https://github.com/songbaicheng", // 作者网站
    email: "songbaicheng16@163.com" // 作者 Email
  },
  hostname: "https://songbaicheng.github.io", // 当前网站部署到的域名
  logo: "/icon/logo.png", // 网站左上角logo
  logoDark: "/icon/logo-dark.png", // 黑夜模式下网站左上角logo
  repo: "songbaicheng/songbaicheng.github.io", // github地址
  docsDir: "src", // 项目主路径
  navbar: Navbar, // 导航栏
  sidebar: Sidebar, // 侧边栏
  headerDepth: 3, // 侧边栏嵌套的标题深度，默认是2
  editLink: false, // 是否展示编辑此页链接
  encrypt: { config: encryptConfig }, // 文章加密

  /**
   * 博客模式配置
   */
  blog: {
    name: 'songbaicheng', // 博主姓名
    avatar: 'favicon.ico', // 博主头像
    roundAvatar: true, // 是否剪裁头像为圆形形状
    description: '我与我周旋久，宁做我', // 口号、座右铭或介绍语
    articlePerPage: 10, // 每页的文章数量
    medias: { // 博主的媒体链接配置
      BiliBili: "https://space.bilibili.com/400378627",
      GitHub: "https://github.com/songbaicheng",
      LeetCode: { link: "https://leetcode.cn/u/songbaicheng/", icon: readFileSync("src/.vuepress/public/assets/common-icon/leetcode-dark-cn.svg", "utf8").trim() },
    },
  },

  /**
   * 框架配置
   */
  markdown: {
    align: true,
    attrs: true,
    codeTabs: true,
    demo: true,
    figure: true,
    flowchart: true,
    mermaid: true,
    gfm: true,
    imgLazyload: true,
    imgSize: true,
    include: true,
    math: { type: "katex" },
    mark: true,
    sub: true,
    sup: true,
    tabs: true,
    vPre: true,
    stylize: [{
      matcher: "Recommended",
      replacer: ({ tag }) => tag === "em"
        ? { tag: "Badge", attrs: { type: "tip" }, content: "Recommended" }
        : undefined,
    }],
  },
  plugins: {
    icon: { prefix: "mdi:", offline: true },
    slimsearch: {
      indexContent: true,
      // 自定义 filter 会覆盖 Hope 的加密路径过滤，保留它并跳过占位页和旧承接页。
      filter: ({ path, frontmatter }) =>
        !encryptedPaths.some((prefix) => decodeURI(path).startsWith(prefix)) &&
        !(frontmatter.article === false && frontmatter.index === false),
    },
    redirect: {
      switchLocale: "modal",
      config: {
        "/category/代码技巧/": "/category/",
        "/tag/disjoint-set-union/": "/tag/algorithm/",
        "/tag/data-strucutre/": "/tag/data-structure/",
      },
    },
    blog: true,
    components: {
      components: ["Badge", "CodePen", "Share", "SiteInfo", "StackBlitz", "VPCard"],
    },
  },
}, { custom: true });
