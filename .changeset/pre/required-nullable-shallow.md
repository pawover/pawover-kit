---
"@pawover/kit-types": minor
---

新增 `RequiredNullable<T>`：键去可选并全部必填，值剔除 `undefined`、保留 `null`（与内置 `NonNullable` 相反），只处理第一层。

- 用于把 zod `.partial()` / `.optional()` 的契约行归一为必填行，同时保留 `.nullable()` 的 null 语义；`Required<T>` 只处理键可选性，`NonNullable<T>` 会连 null 一并剔除，均不满足该组合。
- 联合类型逐成员分发，各成员保留自身键；`readonly` 修饰与索引签名保留，签名值同样剔除 `undefined`；内层对象、数组元素不做映射。
- 值为纯 `undefined` 的键剔除后为 `never`，键仍然必填。
- 全局入口 `@pawover/kit-types/global`（及 `@pawover/kit/types/global`）同步投影该类型；已有同名全局类型的项目需改用模块导入或改名。
