import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `reactPerf` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `react-perf` 插件全部 4 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const reactPerfRules: PawoverOxlintRuleMap = {
  // Perf
  /**
   * @desc 禁止将当前方法内的 JSX 元素作为 JSX 属性值
   * @descEN Prevent JSX elements that are local to the current method from being used as values of JSX props.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react_perf/jsx-no-jsx-as-prop
   */
  "react_perf/jsx-no-jsx-as-prop": 0,
  /**
   * @desc 禁止将当前方法内的数组作为 JSX 属性值
   * @descEN Prevent arrays that are local to the current method from being used as values of JSX props.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react_perf/jsx-no-new-array-as-prop
   */
  "react_perf/jsx-no-new-array-as-prop": 0,
  /**
   * @desc 禁止将当前方法内的函数作为 JSX 属性值
   * @descEN Prevent functions that are local to the current method from being used as values of JSX props.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react_perf/jsx-no-new-function-as-prop
   */
  "react_perf/jsx-no-new-function-as-prop": 0,
  /**
   * @desc 禁止将当前方法内的对象作为 JSX 属性值
   * @descEN Prevent objects that are local to the current method from being used as values of JSX props.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react_perf/jsx-no-new-object-as-prop
   */
  "react_perf/jsx-no-new-object-as-prop": 0,
};
