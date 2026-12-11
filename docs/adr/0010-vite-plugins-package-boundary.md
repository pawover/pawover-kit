# ADR-0010: vite-plugins 同包分入口、显式 dev，并自持宿主插件形状

`@pawover/kit-vite-plugins` 把层序注入、资源类型生成与样式分层运行时三项能力放进同一个发布包，但拆成两个入口：主入口（`@pawover/kit-vite-plugins` / 根子路径 `@pawover/kit/vite-plugins`）只含构建期 Vite 插件与纯函数，浏览器运行时只在子路径 `./naive-ui-css-layer`。三项能力围绕同一主题、常在同一次变更里一起调整（如层序属性默认名），同包发布可保证版本同步；但运行环境不同——构建期插件在 Node 中消费 `vite` 的 `Plugin` 类型，运行时插件 patch `HTMLStyleElement.prototype.textContent` 与 `document.head.insertBefore`。合入单一入口会让纯 Node / SSR 消费方被动加载浏览器代码，模块顶层一旦访问 DOM 还会在导入时抛错。拆成两个发布包则要维护两份 `package.json`、entry、changeset 与 peer 声明，且两侧版本被人为绑死。因此选择同包两入口，并约定主入口不 re-export 运行时入口。

运行时的开发期自检用显式 `dev?: boolean` 选项，默认 `false`，不读取 `import.meta.env.DEV`。本包是库：`import.meta.env` 由宿主 Vite 在转换期注入，库源码在 Node、其它打包器或不经 Vite 的 SSR 场景下不可依赖；写进库会让默认行为随宿主隐式变化，单元测试还必须伪造全局。改由调用方显式传 `dev: import.meta.env.DEV` 或自己的环境判断，默认行为可预测、可测试、无宿主耦合。代价是调用方忘记传时没有自检告警，这一取舍已知并接受。

运行时插件自持 `UserPluginLike`（`{ sort?, install?(app) }`），不引入 `vue` 类型、不把 `vue` 放进 peer。宿主插件表只需要这一最小形状即可安装本包对象；引入 `vue` 会强制所有消费方（包括不用 Vue 的项目）安装类型依赖，并把包与 Vue 版本绑定。代价是单向兼容：本包对象可赋给宿主插件类型，反向不成立，宿主类型要求更多字段时由调用方自行包装。

曾评估的备选：

- 拆成构建期与运行时两个发布包：版本来回同步、entry 与 changeset 翻倍，否决。
- 运行时从主入口 re-export、靠 tree-shaking 兜底：导入路径看不出副作用边界，Node 消费方仍会把 patch 代码带进包图，否决。
- 回退读取 `import.meta.env?.DEV`：默认行为随宿主变化、测试需伪造全局，否决。
- 直接使用 `vue` 的 `App` / `Plugin` 类型：把可选生态变成硬依赖，否决。

连带影响：两个入口共用 `DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE`（`"data-css-layer-order"`），宿主可一起改成既有值；`vite` 仅为可选 peer（`^7 || ^8`），运行时子入口不依赖 `vite` 类型。导出策略沿用 ADR-0006 的混合 exports，根包经 `entry/vite-plugins.*` 与 `entry/vite-plugins-naive-ui-css-layer.*` 两条自路径薄 re-export。

Status: accepted
