/**
 * `importSort` 规则组配置
 *
 * 规则名 → 严重级别/配置的映射：`importSort` 组经预设工厂（`src/config.ts`）装配进 flat config，注册名 `import-sort`。
 */
const rules = {
  "import-sort/imports": 2,
  "import-sort/exports": 2,
};

export { rules };
export default rules;
