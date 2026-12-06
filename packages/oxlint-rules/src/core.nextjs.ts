import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `nextjs` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `nextjs` 插件全部 21 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const nextjsRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 要求 Google Fonts 设置 font-display 行为
   * @descEN Enforce font-display behavior with Google Fonts.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/google-font-display
   */
  "nextjs/google-font-display": 2,
  /**
   * @desc 要求通过 link 使用 Google Fonts 时添加 rel="preconnect"
   * @descEN Enforces the presence of rel="preconnect" when using Google Fonts via <link> tags.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/google-font-preconnect
   */
  "nextjs/google-font-preconnect": 2,
  /**
   * @desc 要求含内联内容或 dangerouslySetInnerHTML 的 next/script 组件带 id
   * @descEN Enforces that all next/script components with inline content or dangerouslySetInnerHTML must have an id prop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/inline-script-id
   */
  "nextjs/inline-script-id": 2,
  /**
   * @desc 要求 Next.js 中接入 Google Analytics 时使用 next/script 而非普通 script 标签
   * @descEN Enforces the use of the next/script component when implementing Google Analytics in Next.js applications, instead of using regular <script> tags.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/next-script-for-ga
   */
  "nextjs/next-script-for-ga": 2,
  /**
   * @desc 禁止在 Next.js 应用中赋值或声明名为 module 的变量
   * @descEN Prevents the assignment or declaration of variables named module in Next.js applications.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-assign-module-variable
   */
  "nextjs/no-assign-module-variable": 2,
  /**
   * @desc 禁止在 Next.js 客户端组件中使用 async 函数
   * @descEN Prevents the use of async functions for client components in Next.js applications. This rule checks for any async function that:
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-async-client-component
   */
  "nextjs/no-async-client-component": 2,
  /**
   * @desc 禁止在 pages/_document.js 之外使用 beforeInteractive 脚本策略
   * @descEN Prevents the usage of next/script's beforeInteractive strategy outside of pages/_document.js. This rule ensures that scripts with the beforeInteractive loading strategy are only used in the document component where they are most effective.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-before-interactive-script-outside-document
   */
  "nextjs/no-before-interactive-script-outside-document": 2,
  /**
   * @desc 禁止在 Next.js 中通过 link 手动引入样式表
   * @descEN Prevents manual inclusion of stylesheets using <link> tags in Next.js applications. This rule checks for <link> tags with rel="stylesheet" that reference local CSS files.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-css-tags
   */
  "nextjs/no-css-tags": 2,
  /**
   * @desc 禁止在 pages/_document.js 之外导入 next/document
   * @descEN Prevent importing next/document outside of pages/_document.js.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-document-import-in-page
   */
  "nextjs/no-document-import-in-page": 2,
  /**
   * @desc 禁止在 pages/_document.js 中重复使用 Head 组件
   * @descEN Prevent duplicate usage of <Head> in pages/_document.js.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-duplicate-head
   */
  "nextjs/no-duplicate-head": 2,
  /**
   * @desc 禁止在 Next.js 应用中使用原生 head 元素
   * @descEN Prevents the usage of the native <head> element inside a Next.js application.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-head-element
   */
  "nextjs/no-head-element": 2,
  /**
   * @desc 禁止在 Next.js 文档中导入 next/head
   * @descEN Prevents the usage of next/head inside a Next.js document.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-head-import-in-document
   */
  "nextjs/no-head-import-in-document": 2,
  /**
   * @desc 禁止用 a 元素在 Next.js 页面间跳转
   * @descEN Prevents the usage of <a> elements to navigate between Next.js pages.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-html-link-for-pages
   */
  "nextjs/no-html-link-for-pages": 2,
  /**
   * @desc 禁止使用 img 元素，以避免较慢的 LCP 与更高带宽
   * @descEN Prevent the usage of the <img> element due to slower LCP and higher bandwidth.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-img-element
   */
  "nextjs/no-img-element": 2,
  /**
   * @desc 禁止只在单个页面引入自定义字体
   * @descEN Prevent page-only custom fonts.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-page-custom-font
   */
  "nextjs/no-page-custom-font": 2,
  /**
   * @desc 禁止在 next/head 中使用 next/script
   * @descEN Prevent usage of next/script in next/head component.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-script-component-in-head
   */
  "nextjs/no-script-component-in-head": 2,
  /**
   * @desc 禁止在 pages/_document.js 中使用 styled-jsx
   * @descEN Prevent usage of styled-jsx in pages/_document.js.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-styled-jsx-in-document
   */
  "nextjs/no-styled-jsx-in-document": 2,
  /**
   * @desc 禁止 Next.js 中使用同步 script，带 src 的脚本必须加 async 或 defer
   * @descEN Prevent the use of synchronous <script> tags in Next.js applications. Require any <script> tag with a src attribute to also have either the async or defer attribute.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-sync-scripts
   */
  "nextjs/no-sync-scripts": 2,
  /**
   * @desc 禁止通过 next/document 的 Head 组件使用 title
   * @descEN Prevent usage of <title> with Head component from next/document.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-title-in-document-head
   */
  "nextjs/no-title-in-document-head": 2,
  /**
   * @desc 检查 Next.js 数据获取函数名中的常见拼写错误
   * @descEN Detects common typos in Next.js data fetching function names.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-typos
   */
  "nextjs/no-typos": 2,
  /**
   * @desc 禁止使用不安全的 polyfill.io 域名与重复的 polyfill
   * @descEN Prevent use of unsafe polyfill.io domains and duplicate polyfills.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-unwanted-polyfillio
   */
  "nextjs/no-unwanted-polyfillio": 2,
};
