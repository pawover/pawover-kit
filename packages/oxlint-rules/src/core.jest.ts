import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `jest` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `jest` 插件全部 66 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const jestRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 要求每个测试至少调用一次 expect
   * @descEN This rule triggers when there is no call made to expect in a test, ensure that there is at least one expect call made in a test.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/expect-expect
   */
  "jest/expect-expect": 2,
  /**
   * @desc 禁止在条件块或 catch 回调中使用 expect
   * @descEN This rule prevents the use of expect in conditional blocks, such as if and catch. This includes using expect in callbacks to functions named catch, which are assumed to be promises.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-conditional-expect
   */
  "jest/no-conditional-expect": 2,
  /**
   * @desc 警告被禁用的测试
   * @descEN This rule raises a warning about disabled tests.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-disabled-tests
   */
  "jest/no-disabled-tests": 2,
  /**
   * @desc 禁止在含测试的文件中使用 export
   * @descEN Prevents using exports if a file has one or more tests in it.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-export
   */
  "jest/no-export": 2,
  /**
   * @desc 禁止使用 .only 聚焦测试
   * @descEN This rule reminds you to remove .only from your tests by raising a warning whenever you are using the exclusivity feature.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-focused-tests
   */
  "jest/no-focused-tests": 2,
  /**
   * @desc 禁止在测试或 it 块之外使用 expect
   * @descEN Prevents expect statements outside of a test or it block. An expect within a helper function (but outside of a test or it block) will not trigger this rule.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-standalone-expect
   */
  "jest/no-standalone-expect": 2,
  /**
   * @desc 要求快照断言附带提示字符串
   * @descEN Enforces including a hint string with snapshot matchers (toMatchSnapshot and toThrowErrorMatchingSnapshot).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-snapshot-hint
   */
  "jest/prefer-snapshot-hint": 2,
  /**
   * @desc 要求 toThrow() 或 toThrowError() 传入错误信息
   * @descEN This rule triggers a warning if toThrow() or toThrowError() is used without an error message.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/require-to-throw-message
   */
  "jest/require-to-throw-message": 2,
  /**
   * @desc 校验 describe() 的第二个参数为合法回调
   * @descEN This rule validates that the second parameter of a describe() function is a callback function.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/valid-describe-callback
   */
  "jest/valid-describe-callback": 2,
  /**
   * @desc 校验 expect() 的调用方式正确
   * @descEN Checks that expect() is called correctly. vitest/valid-expect also checks that expectTypeOf() calls use valid modifiers and invoke a matcher.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/valid-expect
   */
  "jest/valid-expect": 2,
  /**
   * @desc 要求 Promise 链中的 expect 被正确 await 或返回
   * @descEN Ensures that expect calls inside promise chains (.then(), .catch(), .finally()) are properly awaited or returned from the test.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/valid-expect-in-promise
   */
  "jest/valid-expect-in-promise": 2,
  /**
   * @desc 校验 Jest 与 Vitest 块的标题合法
   * @descEN Checks that the titles of Jest and Vitest blocks are valid.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/valid-title
   */
  "jest/valid-title": 2,
  // Suspicious
  /**
   * @desc 警告被注释掉的测试
   * @descEN This rule raises a warning about commented-out tests. It's similar to the no-disabled-tests rule.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-commented-out-tests
   */
  "jest/no-commented-out-tests": 0,
  // Pedantic
  /**
   * @desc 禁止测试中使用条件语句
   * @descEN Disallow conditional statements in tests.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-conditional-in-test
   */
  "jest/no-conditional-in-test": 0,
  // Style
  /**
   * @desc 要求统一使用 it 或 test 定义测试
   * @descEN Jest allows you to choose how you want to define your tests, using the it or the test keywords, with multiple permutations for each. This rule enforces a consistent style.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/consistent-test-it
   */
  "jest/consistent-test-it": 0,
  /**
   * @desc 限制单个测试中的 expect 调用次数
   * @descEN This rule enforces a maximum number of expect() calls in a single test.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/max-expects
   */
  "jest/max-expects": 0,
  /**
   * @desc 限制 describe 的嵌套深度
   * @descEN This rule enforces a maximum depth to nested describe() calls.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/max-nested-describe
   */
  "jest/max-nested-describe": 0,
  /**
   * @desc 要求使用 Jest 规范的 matcher 名称而非别名
   * @descEN Enforces Jest's canonical matcher names instead of aliases.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-alias-methods
   */
  "jest/no-alias-methods": 0,
  /**
   * @desc 禁止易混淆的 jest.setTimeout 用法
   * @descEN Disallow confusing usages of jest.setTimeout.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-confusing-set-timeout
   */
  "jest/no-confusing-set-timeout": 0,
  /**
   * @desc 禁止使用 Jest 已废弃或改名的函数
   * @descEN Over the years Jest has accrued some debt in the form of functions that have either been renamed for clarity, or replaced with more powerful APIs.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-deprecated-functions
   */
  "jest/no-deprecated-functions": 0,
  /**
   * @desc 禁止 hooks 与测试使用 done 回调，改用返回 Promise
   * @descEN This rule checks the function parameter of hooks & tests for use of the done argument, suggesting you return a promise instead.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-done-callback
   */
  "jest/no-done-callback": 0,
  /**
   * @desc 禁止 describe 块中重复的 hooks
   * @descEN Disallows duplicate hooks in describe blocks.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-duplicate-hooks
   */
  "jest/no-duplicate-hooks": 0,
  /**
   * @desc 禁止使用 beforeAll 等 setup 与 teardown hooks
   * @descEN Disallows Jest setup and teardown hooks, such as beforeAll.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-hooks
   */
  "jest/no-hooks": 0,
  /**
   * @desc 禁止同级测试或测试套件使用相同标题
   * @descEN This rule looks at the title of every test and test suite. It will report when two test suites or two test cases at the same level of a test suite have the same title.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-identical-title
   */
  "jest/no-identical-title": 0,
  /**
   * @desc 禁止快照中使用字符串插值
   * @descEN Prevents the use of string interpolations in snapshots.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-interpolation-in-snapshots
   */
  "jest/no-interpolation-in-snapshots": 0,
  /**
   * @desc 禁止使用未移植到 Jest 的 Jasmine 全局变量
   * @descEN This rule reports on any usage of Jasmine globals, which are not ported to Jest, and suggests alternatives from Jest's own API.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-jasmine-globals
   */
  "jest/no-jasmine-globals": 0,
  /**
   * @desc 禁止过大的快照
   * @descEN Disallow large snapshots.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-large-snapshots
   */
  "jest/no-large-snapshots": 0,
  /**
   * @desc 禁止从含 __mocks__ 的路径导入
   * @descEN This rule reports imports from a path containing a __mocks__ component.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-mocks-import
   */
  "jest/no-mocks-import": 0,
  /**
   * @desc 限制使用指定的 jest 与 vi 方法
   * @descEN Restrict the use of specific jest and vi methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-restricted-jest-methods
   */
  "jest/no-restricted-jest-methods": 0,
  /**
   * @desc 禁用指定的 matcher 与修饰符
   * @descEN Ban specific matchers & modifiers from being used, and can suggest alternatives.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-restricted-matchers
   */
  "jest/no-restricted-matchers": 0,
  /**
   * @desc 要求使用 .only 与 .skip 而非 f 与 x 前缀
   * @descEN Require using .only and .skip over f and x.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-test-prefixes
   */
  "jest/no-test-prefixes": 0,
  /**
   * @desc 禁止测试中显式 return
   * @descEN Disallow explicitly returning from tests.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-test-return-statement
   */
  "jest/no-test-return-statement": 0,
  /**
   * @desc 禁止为预期 Promise 包裹多余的 async 函数
   * @descEN Disallows unnecessary async function wrapper for expected promises.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-unneeded-async-expect-function
   */
  "jest/no-unneeded-async-expect-function": 0,
  /**
   * @desc 要求 mock() 与 doMock() 标注泛型或返回类型
   * @descEN This rule triggers a warning if mock() or doMock() is used without a generic type parameter or return type.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/no-untyped-mock-factory
   */
  "jest/no-untyped-mock-factory": 0,
  /**
   * @desc 要求 afterAll 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more afterAll statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-after-all-blocks
   */
  "jest/padding-around-after-all-blocks": 0,
  /**
   * @desc 要求 afterEach 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more afterEach statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-after-each-blocks
   */
  "jest/padding-around-after-each-blocks": 0,
  /**
   * @desc 要求测试框架函数前后保留空行，聚合各组 padding 规则
   * @descEN This rule enforces padding around test framework functions. It combines the behavior of the individual padding rules.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-all
   */
  "jest/padding-around-all": 0,
  /**
   * @desc 要求 beforeAll 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after beforeAll statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-before-all-blocks
   */
  "jest/padding-around-before-all-blocks": 0,
  /**
   * @desc 要求 beforeEach 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more beforeEach statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-before-each-blocks
   */
  "jest/padding-around-before-each-blocks": 0,
  /**
   * @desc 要求 describe 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more describe statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-describe-blocks
   */
  "jest/padding-around-describe-blocks": 0,
  /**
   * @desc 要求 expect 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more expect statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-expect-groups
   */
  "jest/padding-around-expect-groups": 0,
  /**
   * @desc 要求 test 与 it 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more test/it statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/padding-around-test-blocks
   */
  "jest/padding-around-test-blocks": 0,
  /**
   * @desc 建议使用 toBeCalledWith() 或 toHaveBeenCalledWith()
   * @descEN Suggest using toBeCalledWith() or toHaveBeenCalledWith().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-called-with
   */
  "jest/prefer-called-with": 0,
  /**
   * @desc 要求用内置比较 matcher 替代手工比较
   * @descEN This rule checks for comparisons in tests that could be replaced with one of the built-in comparison matchers.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-comparison-matcher
   */
  "jest/prefer-comparison-matcher": 0,
  /**
   * @desc 要求使用 each 而非手工循环
   * @descEN This rule enforces using each rather than manual loops.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-each
   */
  "jest/prefer-each": 0,
  /**
   * @desc 要求测试块以断言结尾
   * @descEN Enforces that test blocks end with an assertion (expect or a configured assertion function).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-ending-with-an-expect
   */
  "jest/prefer-ending-with-an-expect": 0,
  /**
   * @desc 要求使用内置相等 matcher 而非手工比较
   * @descEN Jest has built-in matchers for expecting equality, which allow for more readable tests and error messages if an expectation fails.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-equality-matcher
   */
  "jest/prefer-equality-matcher": 0,
  /**
   * @desc 要求每个测试首句声明 expect.assertions() 或 expect.hasAssertions()
   * @descEN Enforces that every test has either expect.assertions(<number>) or expect.hasAssertions() as its first expression.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-expect-assertions
   */
  "jest/prefer-expect-assertions": 0,
  /**
   * @desc 测试 Promise 时优先使用 await expect(...).resolves
   * @descEN Prefer await expect(...).resolves over expect(await ...) when testing promises.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-expect-resolves
   */
  "jest/prefer-expect-resolves": 0,
  /**
   * @desc 要求 hooks 按执行顺序排列
   * @descEN Ensures that hooks are in the order that they are called in.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-hooks-in-order
   */
  "jest/prefer-hooks-in-order": 0,
  /**
   * @desc 要求 hooks 集中在测试用例之前
   * @descEN While hooks can be setup anywhere in a test file, they are always called in a specific order, which means it can be confusing if they're intermixed with test cases.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-hooks-on-top
   */
  "jest/prefer-hooks-on-top": 0,
  /**
   * @desc 优先从 @jest/globals 导入 Jest 全局变量
   * @descEN Prefer importing Jest globals (describe, test, expect, etc.) from @jest/globals rather than relying on ambient globals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-importing-jest-globals
   */
  "jest/prefer-importing-jest-globals": 0,
  /**
   * @desc 要求使用 jest.mocked() 包裹 mock 函数以获得类型安全
   * @descEN When working with mocks of functions using Jest, it's recommended to use the jest.mocked() helper function to properly type the mocked functions. This rule enforces the use of jest.mocked() for better type safety and readability.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-jest-mocked
   */
  "jest/prefer-jest-mocked": 0,
  /**
   * @desc 要求 it、test、describe 与 bench 的描述以小写字母开头
   * @descEN Enforce it, test, describe, and bench to have descriptions that begin with a lowercase letter. This provides more readable test failures.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-lowercase-title
   */
  "jest/prefer-lowercase-title": 0,
  /**
   * @desc 优先使用 Jest 提供的 Promise mock 简写 API
   * @descEN When working with mocks of functions that return promises, Jest provides some API sugar functions to reduce the amount of boilerplate you have to write. These methods should be preferred when possible.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-mock-promise-shorthand
   */
  "jest/prefer-mock-promise-shorthand": 0,
  /**
   * @desc 优先使用 Jest 提供的返回值 mock 简写 API
   * @descEN When working with mocks of functions that return simple values, Jest provides some API sugar functions to reduce the amount of boilerplate you have to write.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-mock-return-shorthand
   */
  "jest/prefer-mock-return-shorthand": 0,
  /**
   * @desc 优先使用 jest.spyOn() 以便恢复原始实现
   * @descEN When mocking a function by overwriting a property you have to manually restore the original implementation when cleaning up. When using jest.spyOn() Jest keeps track of changes, and they can be restored with jest.restoreAllMocks(), mockFn.mockRestore() or by setting restoreMocks to true in the Jest config.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-spy-on
   */
  "jest/prefer-spy-on": 0,
  /**
   * @desc 禁止用 toEqual() 断言相等，改用 toStrictEqual()
   * @descEN This rule triggers a warning if toEqual() is used to assert equality.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-strict-equal
   */
  "jest/prefer-strict-equal": 0,
  /**
   * @desc 字面量断言优先使用 toBe，null、undefined 与 NaN 使用专用 matcher
   * @descEN Recommends using toBe matcher for primitive literals and specific matchers for null, undefined, and NaN.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-to-be
   */
  "jest/prefer-to-be": 0,
  /**
   * @desc 对数组包含断言使用 toContain() 以获得更好的失败信息
   * @descEN In order to have a better failure message, toContain() should be used upon asserting expectations on an array containing an object.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-to-contain
   */
  "jest/prefer-to-contain": 0,
  /**
   * @desc 用 toHaveBeenCalled() 代替记录调用次数为 0 的断言
   * @descEN Suggests using toHaveBeenCalled() or not.toHaveBeenCalled() over toHaveBeenCalledTimes(0) or toBeCalledTimes(0).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-to-have-been-called
   */
  "jest/prefer-to-have-been-called": 0,
  /**
   * @desc 用 toHaveBeenCalledTimes 代替直接读取 mock.calls.length
   * @descEN In order to have a better failure message, toHaveBeenCalledTimes should be used instead of directly checking the length of mock.calls.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-to-have-been-called-times
   */
  "jest/prefer-to-have-been-called-times": 0,
  /**
   * @desc 对长度断言使用 toHaveLength()
   * @descEN In order to have a better failure message, toHaveLength() should be used upon asserting expectations on objects length property.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-to-have-length
   */
  "jest/prefer-to-have-length": 0,
  /**
   * @desc 空测试用例应标记为 test.todo
   * @descEN When test cases are empty then it is better to mark them as test.todo as it will be highlighted in the summary output.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/prefer-todo
   */
  "jest/prefer-todo": 0,
  /**
   * @desc 禁止在测试文件顶层或 describe 体内直接写表达式
   * @descEN This rule flags any expression that is either at the toplevel of a test file or directly within the body of a describe, except for a few allowed expression statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/require-hook
   */
  "jest/require-hook": 0,
  /**
   * @desc 要求测试用例与 hooks 位于顶层 describe 内
   * @descEN Requires test cases and hooks to be inside a top-level describe block.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jest/require-top-level-describe
   */
  "jest/require-top-level-describe": 0,
};
