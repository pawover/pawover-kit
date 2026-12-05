import { generateOxlintConfig, pawoverOxlint } from "@pawover/kit/oxlint-rules";
import type { PawoverOxlintConfig, PawoverOxlintRuleMap } from "@pawover/kit/oxlint-rules";

pawoverOxlint();
pawoverOxlint({ typescript: true, react: true });
pawoverOxlint({
  javascript: { overrides: { "eslint/no-console": "warn" } },
  typescript: { typeAware: false, overrides: { "typescript/no-explicit-any": "warn" } },
  stylistic: true,
  import: { overrides: { "import/no-cycle": "error" } },
  react: true,
  vue: true,
});
pawoverOxlint({
  import: {
    overrides: {
      "eslint/no-console": 2,
      "eslint/no-unused-vars": ["warn", { args: "none" }],
    },
  },
});

// @ts-expect-error — 返回配置不是字符串
const badReturn: string = pawoverOxlint();

// @ts-expect-error — plugins 是原生插件名数组，不是数字数组
const badPlugins: number[] = pawoverOxlint().plugins;

// @ts-expect-error — 规则映射的值必须是严重级别或元组
const badRules: PawoverOxlintRuleMap = { "eslint/no-console": "verbose" };

// @ts-expect-error — javascript 组常开，不是开关
pawoverOxlint({ javascript: true });

// @ts-expect-error — 无 mode 选项
pawoverOxlint({ mode: "native" });

// @ts-expect-error — 无 native 选项
pawoverOxlint({ native: true });

// @ts-expect-error — 无顶层 rules 选项
pawoverOxlint({ rules: {} });

// @ts-expect-error — 无 antfu 组
pawoverOxlint({ antfu: true });

// @ts-expect-error — 无 importSort 组
pawoverOxlint({ importSort: true });

// @ts-expect-error — 旧选项键 imports 已改名为 import
pawoverOxlint({ imports: true });

// @ts-expect-error — typescript.typeAware 只接受 boolean
pawoverOxlint({ typescript: { typeAware: "yes" } });

// @ts-expect-error — react 组无 tier 选项
pawoverOxlint({ react: { tier: "native" } });

// @ts-expect-error — 配置类型无 jsPlugins 字段
type JsPlugins = PawoverOxlintConfig["jsPlugins"];

// @ts-expect-error — 生成器返回 JSON 字符串，不是配置对象
const generatedConfig: PawoverOxlintConfig = generateOxlintConfig();

// @ts-expect-error — 生成器无 mode 选项
generateOxlintConfig({ mode: "native" });

// @ts-expect-error — 只提供命名导出，不存在默认导出
export type DefaultExport = typeof import("@pawover/kit-oxlint-rules").default;

// @ts-expect-error — vue 组只覆盖 script，不存在 vueTemplate 子选项
pawoverOxlint({ vue: { vueTemplate: true } });

// @ts-expect-error — 旧名 unsupportedRules 不再从子包入口导出
export type OldUnsupportedRules = typeof import("@pawover/kit-oxlint-rules").unsupportedRules;

// @ts-expect-error — 旧名 unsupportedRules 不再从根包入口导出
export type OldRootUnsupportedRules = typeof import("@pawover/kit/oxlint-rules").unsupportedRules;
