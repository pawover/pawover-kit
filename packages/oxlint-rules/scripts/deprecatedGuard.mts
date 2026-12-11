interface UpstreamRule {
  scope: string;
  value: string;
}

/**
 * 校验 `oxlint --rules` 输出没有新增 deprecated 字段
 *
 * `catalog.ts` 的 `deprecated` 固定为 `false`，上游出现该字段说明快照口径已失效。
 *
 * @param rules 上游 `--rules` 输出的规则数组
 * @param version 当前安装的 oxlint 版本
 * @throws 任一规则带 `deprecated` 字段时，错误信息列出规则 id
 *
 * @example
 * ```ts
 * assertNoDeprecatedRules([{ scope: "eslint", value: "no-debugger" }], "1.96.0");
 * ```
 */
export function assertNoDeprecatedRules (
  rules: readonly (UpstreamRule & { deprecated?: unknown })[],
  version: string,
): void {
  const deprecated = rules.filter(rule => "deprecated" in rule);

  if (deprecated.length === 0) {
    return;
  }

  const ids = deprecated.map(rule => `${rule.scope}/${rule.value}`).join(", ");

  throw new Error(`oxlint ${version} 的 --rules 输出新增 deprecated 字段（${ids}）；先更新 Spec #113 / T4 的 deprecated 口径再重新生成。`);
}
