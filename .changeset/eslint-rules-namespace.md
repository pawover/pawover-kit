---
"@pawover/kit-eslint-rules": minor
---

统一 ESLint 预设的规则命名空间、插件注册名、选项键与层名，与 Oxlint 预设对齐。破坏性变更，不保留旧名别名：

| 旧 | 新 |
| :--- | :--- |
| 规则 id `ts/*` | `typescript/*` |
| 规则 id `imports/*` | `import/*` |
| 规则 id `importsSort/*` | `import-sort/*` |
| 插件注册名 `ts` | `typescript` |
| 插件注册名 `imports` | `import` |
| 插件注册名 `importsSort` | `import-sort` |
| 选项键 `imports` | `import` |
| 选项键 `importsSort` | `importSort` |
| 层名 `pawover/imports/*` | `pawover/import/*` |
| 层名 `pawover/imports-sort/*` | `pawover/import-sort/*` |

`react/`、`react-hooks/`、`vue/`、`stylistic/`、`antfu/` 与 ESLint 核心规则裸名保持不变；`typescript` 选项键原本已一致。
