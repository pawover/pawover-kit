import { pawoverESLint, GLOB_EXCLUDE, GLOB_TYPESCRIPT } from "@pawover/kit/eslint-rules";
import type {
  PawoverESLintConfigLayer,
  PawoverESLintConfigNames,
  PawoverESLintJavaScriptOptions,
  PawoverESLintOptions,
  PawoverESLintReactCompilerPreset,
  PawoverESLintRuleConfig,
  PawoverESLintRuleMap,
  PawoverESLintRulesOverrideOptions,
  PawoverESLintSeverity,
  PawoverESLintSeverityLevel,
  PawoverESLintSeverityName,
  PawoverESLintUserConfig,
} from "@pawover/kit/eslint-rules";
import type { Linter } from "eslint";

// @ts-expect-error — 只提供命名导出 pawoverESLint，不存在默认导出
export type DefaultExport = typeof import("@pawover/kit-eslint-rules").default;

// @ts-expect-error — 旧类型名 PawoverOptions 已删除，只保留 PawoverESLint 前缀
export type LegacyOptions = import("@pawover/kit-eslint-rules").PawoverOptions;

// @ts-expect-error — 旧类型名 Severity 已删除，只保留 PawoverESLint 前缀
export type LegacySeverity = import("@pawover/kit-eslint-rules").Severity;

// 工厂：合法调用不产生类型错误
pawoverESLint();
pawoverESLint({ javascript: true });
pawoverESLint({ javascript: false });
pawoverESLint({ javascript: { rules: false } });
pawoverESLint({ javascript: { parser: false } });
pawoverESLint({ javascript: { parserOptions: { ecmaFeatures: { jsx: true } } } });
pawoverESLint({ javascript: { overrides: { "no-console": "error" } } });
pawoverESLint({ typescript: true, vue: true });
pawoverESLint({
  typescript: {
    overrides: {
      "typescript/strict-void-return": [1, { allowReturnAny: true }],
    },
    overridesTypeAware: { "typescript/no-unsafe-assignment": "warn" },
    filesTypeAware: GLOB_TYPESCRIPT,
    parserOptions: { tsconfigRootDir: "/repo" },
  },
  react: {
    compiler: "latest",
    overrides: { "react/no-implicit-key": "warn" },
    overridesTypeAware: { "react/no-unused-props": "off" },
  },
});
pawoverESLint({ react: { compiler: true } });
pawoverESLint({ react: { compiler: "recommended" } });
pawoverESLint({ react: { compiler: "latest" } });
pawoverESLint({ react: { compiler: false } });
pawoverESLint({ import: true, importSort: true });

pawoverESLint({ typescript: { rules: false } });
pawoverESLint({ stylistic: { rules: false } });
pawoverESLint({ antfu: { rules: false } });
pawoverESLint({ import: { rules: false } });
pawoverESLint({ importSort: { rules: false } });
pawoverESLint({ react: { rules: false } });
pawoverESLint({ vue: { rules: false } });
pawoverESLint({ vueTemplate: { rules: false } });

pawoverESLint({ vue: true, vueTemplate: false });
pawoverESLint({ vue: false, vueTemplate: true });
pawoverESLint({ vue: { parser: false } });
pawoverESLint({ vue: { rules: false } });
pawoverESLint({ vue: { parser: false }, vueTemplate: true });
pawoverESLint({ vueTemplate: { overrides: { "vue/no-v-html": "off" } } });

pawoverESLint({
  react: {
    // @ts-expect-error — compiler 只接受 boolean / "recommended" / "latest"
    compiler: "experimental",
  },
});

pawoverESLint({ typescript: true });
pawoverESLint({ typescript: true }, { rules: { "no-console": "error" } });
pawoverESLint({ typescript: true }).append({ rules: { "no-console": "error" } });
pawoverESLint({ typescript: true }).override("pawover/typescript/rules", {
  rules: { "typescript/no-explicit-any": "error" },
});
pawoverESLint({ typescript: true }).renamePlugins({ typescript: "ts" });

// @ts-expect-error — PawoverESLintOptions 不接受未知分组
const badOptions: PawoverESLintOptions = { unknown: true };

// @ts-expect-error — PawoverESLintUserConfig 的 rules 必须是规则表
const badUserConfig: PawoverESLintUserConfig = { rules: "error" };

// @ts-expect-error — javascript 开关必须是 boolean 或选项对象，不是字符串
pawoverESLint({ javascript: "yes" });

// @ts-expect-error — javascript.parser 只接受 boolean
pawoverESLint({ javascript: { parser: "yes" } });

// @ts-expect-error — javascript.rules 只接受 boolean
pawoverESLint({ javascript: { rules: "yes" } });

// @ts-expect-error — PawoverESLintJavaScriptOptions.parser 只接受 boolean
const badJavaScriptParser: PawoverESLintJavaScriptOptions = { parser: "yes" };

// @ts-expect-error — PawoverESLintRulesOverrideOptions.rules 只接受 boolean
const badRulesSwitch: PawoverESLintRulesOverrideOptions = { rules: "yes" };

// @ts-expect-error — 未知选项不受支持
pawoverESLint({ unknown: true });

// @ts-expect-error — 开关必须是 boolean 或选项对象，不是字符串
pawoverESLint({ typescript: "yes" });

// @ts-expect-error — 开关必须是 boolean 或选项对象，不是数字
pawoverESLint({ vue: 1 });

// @ts-expect-error — vueTemplate 开关必须是 boolean 或 { overrides }，不是字符串
pawoverESLint({ vueTemplate: "yes" });

// @ts-expect-error — vue.parser 只接受 boolean
pawoverESLint({ vue: { parser: "yes" } });

// @ts-expect-error — vueTemplate 是顶层开关，不属于 PawoverESLintVueOptions
pawoverESLint({ vue: { vueTemplate: true } });

// @ts-expect-error — 旧键 imports 已改名为 import
pawoverESLint({ imports: true });

// @ts-expect-error — 旧键 importsSort 已改名为 importSort
pawoverESLint({ importsSort: true });

// @ts-expect-error — 顶层 parserOptions 已移除，应使用 typescript.parserOptions
pawoverESLint({ parserOptions: "projectService" });

pawoverESLint({
  // @ts-expect-error — overrides 必须是规则对象
  typescript: { overrides: "error" },
});

pawoverESLint({
  // @ts-expect-error — filesTypeAware 必须是 string[]
  typescript: { filesTypeAware: "**/*.ts" },
});

pawoverESLint({
  // @ts-expect-error — 工厂不接受 ignores（改用 append / override）
  ignores: ["dist/**"],
});

pawoverESLint({
  // @ts-expect-error — 工厂不接受 renamePlugins（改用 composer.renamePlugins）
  renamePlugins: { typescript: "ts" },
});

// @ts-expect-error — 工厂返回 composer（Promise），不是 flat config 数组
const badReturn: Linter.Config[] = pawoverESLint();

// @ts-expect-error — 工厂返回 composer，不是字符串
const badStringReturn: string = pawoverESLint();

// @ts-expect-error — GLOB_EXCLUDE 必须是 string[]，不是 number[]
const badExcludes: number[] = GLOB_EXCLUDE;

// @ts-expect-error — GLOB_TYPESCRIPT 必须是 string[]，不是 number[]
const badGlob: number[] = GLOB_TYPESCRIPT;

// @ts-expect-error — PawoverESLintConfigNames 必须是已知层名
const badConfigName: PawoverESLintConfigNames = "pawover/unknown";

// @ts-expect-error — 宽版行宽层由消费端配置，不属于预设层名
const removedWideLayer: PawoverESLintConfigNames = "pawover/antfu/reasonable-newline";

// @ts-expect-error — PawoverESLintRuleMap 必须是规则表对象，不是字符串
const badRuleMap: PawoverESLintRuleMap = "error";

// @ts-expect-error — PawoverESLintConfigLayer 必须是 flat config 对象，不是层名字符串
const badConfigLayer: PawoverESLintConfigLayer = "pawover/javascript/rules";

// PawoverESLintSeverity：数字与名称两种形式都必须保留
// @ts-expect-error — PawoverESLintSeverity 必须包含数字形式（窄化断言会失败）
const badSeverityNameOnly: "off" | "warn" | "error" = 2 as PawoverESLintSeverity;

// @ts-expect-error — PawoverESLintSeverity 必须包含名称形式（窄化断言会失败）
const badSeverityNumberOnly: 0 | 1 | 2 = "error" as PawoverESLintSeverity;

// @ts-expect-error — PawoverESLintSeverityLevel 必须保持 0 | 1 | 2，不得窄化为 2
const badLevelNarrow: 2 = 2 as PawoverESLintSeverityLevel;

// @ts-expect-error — PawoverESLintSeverityName 必须保持 "off" | "warn" | "error"，不得窄化为 "error"
const badNameNarrow: "error" = "error" as PawoverESLintSeverityName;

// PawoverESLintRuleConfig：元组形式必须保持合法且不得塌缩
// @ts-expect-error — PawoverESLintRuleConfig 不得塌缩为 [boolean]
const badRuleConfigTuple: [boolean] = [2, true] as PawoverESLintRuleConfig;

// @ts-expect-error — 3 不是合法严重级别
const badSeverity: PawoverESLintSeverity = 3;

// @ts-expect-error — "strict" 不是合法严重级别名
const badSeverityName: PawoverESLintSeverity = "strict";

// @ts-expect-error — 元组第二元素必须是 boolean
const badRuleTuple: PawoverESLintRuleConfig<[boolean]> = [2, "x"];

// @ts-expect-error — 未知的 Compiler 预设名
const badCompilerPreset: PawoverESLintReactCompilerPreset = "stable";
