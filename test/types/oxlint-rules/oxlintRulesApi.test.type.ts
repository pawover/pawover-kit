import { generateOxlintConfig, pawoverOxlint } from "@pawover/kit/oxlint-rules";
import type {
  PawoverOxlintConfig,
  PawoverOxlintJavaScriptOptions,
  PawoverOxlintRuleMap,
  PawoverOxlintRulesOverrideOptions,
} from "@pawover/kit/oxlint-rules";

pawoverOxlint();
pawoverOxlint({ javascript: true });
pawoverOxlint({ javascript: false });
pawoverOxlint({ javascript: { rules: false } });
pawoverOxlint({ javascript: { rules: true, overrides: { "eslint/no-console": "warn" } } });
pawoverOxlint({ typescript: true, react: true });
pawoverOxlint({
  typescript: { rules: false },
  import: { rules: false },
  react: { rules: false },
  vue: { rules: false },
});
pawoverOxlint({
  javascript: { overrides: { "eslint/no-console": "warn" } },
  typescript: { typeAware: false, overrides: { "typescript/no-explicit-any": "warn" } },
  import: { overrides: { "import/no-cycle": "error" } },
  react: true,
  vue: true,
});
pawoverOxlint({
  jest: true,
  vitest: { rules: false },
  unicorn: { overrides: { "unicorn/filename-case": "warn" } },
  jsxA11y: true,
  jsdoc: true,
  nextjs: { rules: false },
  node: true,
  promise: true,
  reactPerf: true,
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

// @ts-expect-error — javascript 开关必须是 boolean 或选项对象，不是字符串
pawoverOxlint({ javascript: "yes" });

// @ts-expect-error — javascript.rules 只接受 boolean
pawoverOxlint({ javascript: { rules: "yes" } });

// @ts-expect-error — PawoverOxlintJavaScriptOptions.rules 只接受 boolean
const badJavaScriptRules: PawoverOxlintJavaScriptOptions = { rules: "yes" };

// @ts-expect-error — PawoverOxlintRulesOverrideOptions.rules 只接受 boolean
const badGroupRules: PawoverOxlintRulesOverrideOptions = { rules: "yes" };

// @ts-expect-error — javascript 组不接受 parser 字段
pawoverOxlint({ javascript: { parser: false } });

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

// @ts-expect-error — stylistic 组已删除
pawoverOxlint({ stylistic: true });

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

// @ts-expect-error — 未覆盖清单已删除，别名 unsupportedRules 与正式名均不再从子包入口导出
export type RemovedUnsupportedRules = typeof import("@pawover/kit-oxlint-rules").pawoverOxlintUnsupportedRules;

// @ts-expect-error — 未覆盖清单已删除，别名 unsupportedRules 与正式名均不再从根包入口导出
export type RemovedRootUnsupportedRules = typeof import("@pawover/kit/oxlint-rules").pawoverOxlintUnsupportedRules;

// @ts-expect-error — 未覆盖清单记录类型已删除
export type RemovedUnsupportedRule = import("@pawover/kit-oxlint-rules").PawoverOxlintUnsupportedRule;
