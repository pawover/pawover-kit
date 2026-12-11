import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `vitest` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `vitest` 插件全部 79 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const vitestRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 要求每个测试至少调用一次 expect
   * @descEN This rule triggers when there is no call made to expect in a test, ensure that there is at least one expect call made in a test.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/expect-expect
   */
  "vitest/expect-expect": 2,
  /**
   * @desc 要求 vi.mock、vi.unmock 与 vi.hoisted 位于文件顶层
   * @descEN Requires hoisted Vitest APIs (vi.mock, vi.unmock, and vi.hoisted) to appear at the top level of the file.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/hoisted-apis-on-top
   */
  "vitest/hoisted-apis-on-top": 2,
  /**
   * @desc 禁止在条件块或 catch 回调中使用 expect
   * @descEN This rule prevents the use of expect in conditional blocks, such as if and catch. This includes using expect in callbacks to functions named catch, which are assumed to be promises.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-conditional-expect
   */
  "vitest/no-conditional-expect": 2,
  /**
   * @desc 禁止测试用例中使用条件语句
   * @descEN The rule disallows the use of conditional statements within test cases to ensure that tests are deterministic and clearly readable.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-conditional-tests
   */
  "vitest/no-conditional-tests": 2,
  /**
   * @desc 警告被禁用的测试
   * @descEN This rule raises a warning about disabled tests.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-disabled-tests
   */
  "vitest/no-disabled-tests": 2,
  /**
   * @desc 禁止使用 .only 聚焦测试
   * @descEN This rule reminds you to remove .only from your tests by raising a warning whenever you are using the exclusivity feature.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-focused-tests
   */
  "vitest/no-focused-tests": 2,
  /**
   * @desc 禁止在测试或 it 块之外使用 expect
   * @descEN Prevents expect statements outside of a test or it block. An expect within a helper function (but outside of a test or it block) will not trigger this rule.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-standalone-expect
   */
  "vitest/no-standalone-expect": 2,
  /**
   * @desc 要求快照断言附带提示字符串
   * @descEN Enforces including a hint string with snapshot matchers (toMatchSnapshot and toThrowErrorMatchingSnapshot).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-snapshot-hint
   */
  "vitest/prefer-snapshot-hint": 2,
  /**
   * @desc 要求正确处理 expect.poll 与 expect.element 返回的 Promise
   * @descEN This rule ensures that promises returned by expect.poll and expect.element calls are handled properly.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/require-awaited-expect-poll
   */
  "vitest/require-awaited-expect-poll": 2,
  /**
   * @desc 要求并发快照测试在本地测试上下文中执行
   * @descEN The rule is intended to ensure that concurrent snapshot tests are executed within a properly configured local test context.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/require-local-test-context-for-concurrent-snapshots
   */
  "vitest/require-local-test-context-for-concurrent-snapshots": 2,
  /**
   * @desc 要求 vi.fn() 使用类型参数，vi.importActual 与 vi.importMock 同理
   * @descEN Enforces the use of type parameters on vi.fn(), and optionally on vi.importActual() and vi.importMock().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/require-mock-type-parameters
   */
  "vitest/require-mock-type-parameters": 2,
  /**
   * @desc 要求 toThrow() 或 toThrowError() 传入错误信息
   * @descEN This rule triggers a warning if toThrow() or toThrowError() is used without an error message.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/require-to-throw-message
   */
  "vitest/require-to-throw-message": 2,
  /**
   * @desc 校验 describe() 的第二个参数为合法回调
   * @descEN This rule validates that the second parameter of a describe() function is a callback function.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/valid-describe-callback
   */
  "vitest/valid-describe-callback": 2,
  /**
   * @desc 校验 expect() 的调用方式正确
   * @descEN Checks that expect() is called correctly. vitest/valid-expect also checks that expectTypeOf() calls use valid modifiers and invoke a matcher.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/valid-expect
   */
  "vitest/valid-expect": 2,
  /**
   * @desc 要求 Promise 链中的 expect 被正确 await 或返回
   * @descEN Ensures that expect calls inside promise chains (.then(), .catch(), .finally()) are properly awaited or returned from the test.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/valid-expect-in-promise
   */
  "vitest/valid-expect-in-promise": 2,
  /**
   * @desc 校验 Jest 与 Vitest 块的标题合法
   * @descEN Checks that the titles of Jest and Vitest blocks are valid.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/valid-title
   */
  "vitest/valid-title": 2,
  /**
   * @desc 警告 describe、it 或 test 中使用 .todo
   * @descEN This rule warns about usage of .todo in describe, it, or test functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/warn-todo
   */
  "vitest/warn-todo": 2,
  // Suspicious
  /**
   * @desc 警告被注释掉的测试
   * @descEN This rule raises a warning about commented-out tests. It's similar to the no-disabled-tests rule.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-commented-out-tests
   */
  "vitest/no-commented-out-tests": 0,
  // Pedantic
  /**
   * @desc 禁止测试中使用条件语句
   * @descEN Disallow conditional statements in tests.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-conditional-in-test
   */
  "vitest/no-conditional-in-test": 0,
  // Restriction
  /**
   * @desc 要求每个测试指定超时时间
   * @descEN Requires every test to have a timeout specified, either as a numeric third argument, a { timeout } option, or via vi.setConfig({ testTimeout: ... }).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/require-test-timeout
   */
  "vitest/require-test-timeout": 0,
  // Style
  /**
   * @desc 要求参数化测试统一使用同一种 each 方法
   * @descEN This rule enforces consistency in which method is used to create parameterized tests. This configuration affects different test function types (test, it, describe, suite).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/consistent-each-for
   */
  "vitest/consistent-each-for": 0,
  /**
   * @desc 校验测试文件的命名符合约定格式
   * @descEN This rule triggers an error when a file is considered a test file, but its name does not match an expected filename format.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/consistent-test-filename
   */
  "vitest/consistent-test-filename": 0,
  /**
   * @desc 要求统一使用 it 或 test 定义测试
   * @descEN Vitest allows you to choose how you want to define your tests, using the it or the test keywords, with multiple permutations for each. This rule enforces a consistent style.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/consistent-test-it
   */
  "vitest/consistent-test-it": 0,
  /**
   * @desc 要求统一使用 vi 访问器
   * @descEN This rule triggers an error when an unexpected Vitest accessor is used.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/consistent-vitest-vi
   */
  "vitest/consistent-vitest-vi": 0,
  /**
   * @desc 限制单个测试中的 expect 调用次数
   * @descEN This rule enforces a maximum number of expect() calls in a single test.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/max-expects
   */
  "vitest/max-expects": 0,
  /**
   * @desc 限制 describe 的嵌套深度
   * @descEN This rule enforces a maximum depth to nested describe() calls.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/max-nested-describe
   */
  "vitest/max-nested-describe": 0,
  /**
   * @desc 要求使用 Vitest 规范的 matcher 名称而非别名
   * @descEN Enforces Vitest's canonical matcher names instead of aliases.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-alias-methods
   */
  "vitest/no-alias-methods": 0,
  /**
   * @desc 禁止 describe 块中重复的 hooks
   * @descEN Disallows duplicate hooks in describe blocks.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-duplicate-hooks
   */
  "vitest/no-duplicate-hooks": 0,
  /**
   * @desc 禁止使用 beforeAll 等 setup 与 teardown hooks
   * @descEN Disallows Jest setup and teardown hooks, such as beforeAll.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-hooks
   */
  "vitest/no-hooks": 0,
  /**
   * @desc 禁止同级测试或测试套件使用相同标题
   * @descEN This rule looks at the title of every test and test suite. It will report when two test suites or two test cases at the same level of a test suite have the same title.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-identical-title
   */
  "vitest/no-identical-title": 0,
  /**
   * @desc 禁止导入 node:test，通常应改用 vitest
   * @descEN This rule warns when node:test is imported (usually accidentally). With --fix, it will replace the import with vitest.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-import-node-test
   */
  "vitest/no-import-node-test": 0,
  /**
   * @desc 禁止直接导入 Vitest 全局函数
   * @descEN The rule disallows importing any Vitest global functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-importing-vitest-globals
   */
  "vitest/no-importing-vitest-globals": 0,
  /**
   * @desc 禁止快照中使用字符串插值
   * @descEN Prevents the use of string interpolations in snapshots.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-interpolation-in-snapshots
   */
  "vitest/no-interpolation-in-snapshots": 0,
  /**
   * @desc 禁止过大的快照
   * @descEN Disallow large snapshots.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-large-snapshots
   */
  "vitest/no-large-snapshots": 0,
  /**
   * @desc 禁止从含 __mocks__ 的路径导入
   * @descEN This rule reports imports from a path containing a __mocks__ component.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-mocks-import
   */
  "vitest/no-mocks-import": 0,
  /**
   * @desc 禁用指定的 matcher 与修饰符
   * @descEN Ban specific matchers & modifiers from being used, and can suggest alternatives.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-restricted-matchers
   */
  "vitest/no-restricted-matchers": 0,
  /**
   * @desc 限制使用指定的 jest 与 vi 方法
   * @descEN Restrict the use of specific jest and vi methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-restricted-vi-methods
   */
  "vitest/no-restricted-vi-methods": 0,
  /**
   * @desc 要求使用 .only 与 .skip 而非 f 与 x 前缀
   * @descEN Require using .only and .skip over f and x.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-test-prefixes
   */
  "vitest/no-test-prefixes": 0,
  /**
   * @desc 禁止测试中显式 return
   * @descEN Disallow explicitly returning from tests.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-test-return-statement
   */
  "vitest/no-test-return-statement": 0,
  /**
   * @desc 禁止为预期 Promise 包裹多余的 async 函数
   * @descEN Disallows unnecessary async function wrapper for expected promises.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-unneeded-async-expect-function
   */
  "vitest/no-unneeded-async-expect-function": 0,
  /**
   * @desc 要求 afterAll 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more afterAll statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-after-all-blocks
   */
  "vitest/padding-around-after-all-blocks": 0,
  /**
   * @desc 要求 afterEach 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more afterEach statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-after-each-blocks
   */
  "vitest/padding-around-after-each-blocks": 0,
  /**
   * @desc 要求测试框架函数前后保留空行，聚合各组 padding 规则
   * @descEN This rule enforces padding around test framework functions. It combines the behavior of the individual padding rules.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-all
   */
  "vitest/padding-around-all": 0,
  /**
   * @desc 要求 beforeAll 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after beforeAll statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-before-all-blocks
   */
  "vitest/padding-around-before-all-blocks": 0,
  /**
   * @desc 要求 beforeEach 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more beforeEach statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-before-each-blocks
   */
  "vitest/padding-around-before-each-blocks": 0,
  /**
   * @desc 要求 describe 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more describe statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-describe-blocks
   */
  "vitest/padding-around-describe-blocks": 0,
  /**
   * @desc 要求 expect 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more expect statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-expect-groups
   */
  "vitest/padding-around-expect-groups": 0,
  /**
   * @desc 要求 test 与 it 语句前后保留空行
   * @descEN This rule enforces a line of padding before and after 1 or more test/it statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/padding-around-test-blocks
   */
  "vitest/padding-around-test-blocks": 0,
  /**
   * @desc 要求用 toHaveBeenCalledExactlyOnceWith 代替同时断言调用一次与参数
   * @descEN It checks when a target is asserted with both toHaveBeenCalledOnce and toHaveBeenCalledWith instead of toHaveBeenCalledExactlyOnceWith.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-called-exactly-once-with
   */
  "vitest/prefer-called-exactly-once-with": 0,
  /**
   * @desc 要求用 toBeCalledOnce() 与 toHaveBeenCalledOnce() 代替调用次数为 1 的断言
   * @descEN Substitute toBeCalledTimes(1) and toHaveBeenCalledTimes(1) with toBeCalledOnce() and toHaveBeenCalledOnce() respectively.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-called-once
   */
  "vitest/prefer-called-once": 0,
  /**
   * @desc 要求用 toBeCalledTimes(1) 或 toHaveBeenCalledTimes(1) 代替 once 断言
   * @descEN This rule aims to enforce the use of toBeCalledTimes(1) or toHaveBeenCalledTimes(1) over toBeCalledOnce() or toHaveBeenCalledOnce().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-called-times
   */
  "vitest/prefer-called-times": 0,
  /**
   * @desc 建议使用 toBeCalledWith() 或 toHaveBeenCalledWith()
   * @descEN Suggest using toBeCalledWith() or toHaveBeenCalledWith().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-called-with
   */
  "vitest/prefer-called-with": 0,
  /**
   * @desc 要求用内置比较 matcher 替代手工比较
   * @descEN This rule checks for comparisons in tests that could be replaced with one of the built-in comparison matchers.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-comparison-matcher
   */
  "vitest/prefer-comparison-matcher": 0,
  /**
   * @desc 要求 describe() 传入具名函数而非硬编码同名标题
   * @descEN When testing a specific function, this rule aims to enforce passing a named function to describe() instead of an equivalent hardcoded string.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-describe-function-title
   */
  "vitest/prefer-describe-function-title": 0,
  /**
   * @desc 要求使用 each 而非手工循环
   * @descEN This rule enforces using each rather than manual loops.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-each
   */
  "vitest/prefer-each": 0,
  /**
   * @desc 要求使用内置相等 matcher 而非手工比较
   * @descEN Jest has built-in matchers for expecting equality, which allow for more readable tests and error messages if an expectation fails.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-equality-matcher
   */
  "vitest/prefer-equality-matcher": 0,
  /**
   * @desc 要求每个测试首句声明 expect.assertions() 或 expect.hasAssertions()
   * @descEN Enforces that every test has either expect.assertions(<number>) or expect.hasAssertions() as its first expression.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-expect-assertions
   */
  "vitest/prefer-expect-assertions": 0,
  /**
   * @desc 测试 Promise 时优先使用 await expect(...).resolves
   * @descEN Prefer await expect(...).resolves over expect(await ...) when testing promises.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-expect-resolves
   */
  "vitest/prefer-expect-resolves": 0,
  /**
   * @desc 要求使用 toBeTypeOf 代替 expect(typeof ...).toBe(...)
   * @descEN Enforce using toBeTypeOf instead of expect(typeof ...).toBe(...).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-expect-type-of
   */
  "vitest/prefer-expect-type-of": 0,
  /**
   * @desc 要求 hooks 按执行顺序排列
   * @descEN Ensures that hooks are in the order that they are called in.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-hooks-in-order
   */
  "vitest/prefer-hooks-in-order": 0,
  /**
   * @desc 要求 hooks 集中在测试用例之前
   * @descEN While hooks can be setup anywhere in a test file, they are always called in a specific order, which means it can be confusing if they're intermixed with test cases.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-hooks-on-top
   */
  "vitest/prefer-hooks-on-top": 0,
  /**
   * @desc 要求 vi.mock() 与 vi.doMock() 中使用动态 import 以获得类型信息
   * @descEN This rule enforces using a dynamic import() in vi.mock() or vi.doMock(), which improves type information and IntelliSense for the mocked module.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-import-in-mock
   */
  "vitest/prefer-import-in-mock": 0,
  /**
   * @desc 要求从 vitest 显式导入而非依赖全局变量
   * @descEN Enforces explicit imports from 'vitest' instead of using Vitest globals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-importing-vitest-globals
   */
  "vitest/prefer-importing-vitest-globals": 0,
  /**
   * @desc 要求 it、test、describe 与 bench 的描述以小写字母开头
   * @descEN Enforce it, test, describe, and bench to have descriptions that begin with a lowercase letter. This provides more readable test failures.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-lowercase-title
   */
  "vitest/prefer-lowercase-title": 0,
  /**
   * @desc 优先使用 Jest 提供的 Promise mock 简写 API
   * @descEN When working with mocks of functions that return promises, Jest provides some API sugar functions to reduce the amount of boilerplate you have to write. These methods should be preferred when possible.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-mock-promise-shorthand
   */
  "vitest/prefer-mock-promise-shorthand": 0,
  /**
   * @desc 优先使用 Jest 提供的返回值 mock 简写 API
   * @descEN When working with mocks of functions that return simple values, Jest provides some API sugar functions to reduce the amount of boilerplate you have to write.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-mock-return-shorthand
   */
  "vitest/prefer-mock-return-shorthand": 0,
  /**
   * @desc 优先使用 jest.spyOn() 以便恢复原始实现
   * @descEN When mocking a function by overwriting a property you have to manually restore the original implementation when cleaning up. When using jest.spyOn() Jest keeps track of changes, and they can be restored with jest.restoreAllMocks(), mockFn.mockRestore() or by setting restoreMocks to true in the Jest config.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-spy-on
   */
  "vitest/prefer-spy-on": 0,
  /**
   * @desc 禁止用 toBeTruthy 或 toBeFalsy，改用 toBe(true) 或 toBe(false)
   * @descEN This rule warns when toBeTruthy() or toBeFalsy() is used with expect or expectTypeOf. With --fix-suggestions, it will be replaced with toBe(true) or toBe(false).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-strict-boolean-matchers
   */
  "vitest/prefer-strict-boolean-matchers": 0,
  /**
   * @desc 禁止用 toEqual() 断言相等，改用 toStrictEqual()
   * @descEN This rule triggers a warning if toEqual() is used to assert equality.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-strict-equal
   */
  "vitest/prefer-strict-equal": 0,
  /**
   * @desc 字面量断言优先使用 toBe，null、undefined 与 NaN 使用专用 matcher
   * @descEN Recommends using toBe matcher for primitive literals and specific matchers for null, undefined, and NaN.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-to-be
   */
  "vitest/prefer-to-be": 0,
  /**
   * @desc 禁止用 toBe(false)，改用 toBeFalsy()
   * @descEN This rule warns when toBe(false) is used with expect or expectTypeOf. With --fix-suggestions, it will be replaced with toBeFalsy().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-to-be-falsy
   */
  "vitest/prefer-to-be-falsy": 0,
  /**
   * @desc 要求使用 toBeObject() 判断值是否为对象
   * @descEN This rule enforces using toBeObject() to check if a value is of type Object.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-to-be-object
   */
  "vitest/prefer-to-be-object": 0,
  /**
   * @desc 禁止用 toBe(true)，改用 toBeTruthy()
   * @descEN This rule warns when toBe(true) is used with expect or expectTypeOf. With --fix-suggestions, it will be replaced with toBeTruthy().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-to-be-truthy
   */
  "vitest/prefer-to-be-truthy": 0,
  /**
   * @desc 对数组包含断言使用 toContain() 以获得更好的失败信息
   * @descEN In order to have a better failure message, toContain() should be used upon asserting expectations on an array containing an object.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-to-contain
   */
  "vitest/prefer-to-contain": 0,
  /**
   * @desc 用 toHaveBeenCalledTimes 代替直接读取 mock.calls.length
   * @descEN In order to have a better failure message, toHaveBeenCalledTimes should be used instead of directly checking the length of mock.calls.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-to-have-been-called-times
   */
  "vitest/prefer-to-have-been-called-times": 0,
  /**
   * @desc 对长度断言使用 toHaveLength()
   * @descEN In order to have a better failure message, toHaveLength() should be used upon asserting expectations on objects length property.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-to-have-length
   */
  "vitest/prefer-to-have-length": 0,
  /**
   * @desc 空测试用例应标记为 test.todo
   * @descEN When test cases are empty then it is better to mark them as test.todo as it will be highlighted in the summary output.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/prefer-todo
   */
  "vitest/prefer-todo": 0,
  /**
   * @desc 禁止在测试文件顶层或 describe 体内直接写表达式
   * @descEN This rule flags any expression that is either at the toplevel of a test file or directly within the body of a describe, except for a few allowed expression statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/require-hook
   */
  "vitest/require-hook": 0,
  /**
   * @desc 要求测试用例与 hooks 位于顶层 describe 内
   * @descEN Requires test cases and hooks to be inside a top-level describe block.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vitest/require-top-level-describe
   */
  "vitest/require-top-level-describe": 0,
};
