import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `react` 组原生规则预设
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 装配后的 react / react-hooks 规则值；
 * 原生无对应与 type-aware 排除项见 `unsupported.ts`。
 * `jsx-pascal-case` 与 `jsx-curly-brace-presence` 由 react 插件提供，随本组开关生效。
 */
export const reactRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 验证子组件错误使用 Error Boundaries 而非 try/catch
   * @descEN Validates usage of Error Boundaries instead of try/catch for child errors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/error-boundaries
   */
  "react/error-boundaries": 2,
  /**
   * @desc 验证 Hooks 依赖数组包含所有必要的依赖
   * @descEN Validates that dependency arrays for React hooks contain all necessary dependencies
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/exhaustive-deps
   */
  "react/exhaustive-deps": 1,
  /**
   * @desc 禁止在 render 期间对全局变量赋值/修改
   * @descEN Validates against assignment/mutation of globals during render
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/globals
   */
  "react/globals": 2,
  /**
   * @desc 禁止修改 props、state 等不可变值
   * @descEN Validates against mutating props, state, and other immutable values
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/immutability
   */
  "react/immutability": 2,
  /**
   * @desc 禁止使用与记忆化不兼容的库
   * @descEN Validates against usage of libraries which are incompatible with memoization
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/incompatible-library
   */
  "react/incompatible-library": 1,
  /**
   * @desc 验证现有手动的记忆化被编译器保留
   * @descEN Validates that existing manual memoization is preserved by the compiler
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/preserve-manual-memoization
   */
  "react/preserve-manual-memoization": 2,
  /**
   * @desc 验证组件和 hooks 在 render 期间不调用已知的不纯函数
   * @descEN Validates that components and hooks are pure by checking they do not call known-impure functions during render
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/purity
   */
  "react/purity": 2,
  /**
   * @desc 验证 ref 的正确使用，禁止在 render 期间读写 ref.current
   * @descEN Validates correct usage of refs, not reading/writing during render
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/refs
   */
  "react/refs": 2,
  /**
   * @desc 禁止在 effect 中同步调用 setState
   * @descEN Validates against calling setState synchronously in an effect
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/set-state-in-effect
   */
  "react/set-state-in-effect": 2,
  /**
   * @desc 禁止在 render 期间无条件设置 state
   * @descEN Disallows unconditionally setting state during render
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/set-state-in-render
   */
  "react/set-state-in-render": 2,
  /**
   * @desc 验证组件是静态的，不会在每次 render 时重建
   * @descEN Validates that components are static, not recreated every render
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/static-components
   */
  "react/static-components": 2,
  /**
   * @desc 验证 useMemo 的用法是否正确（如 async/generator 回调或参数误用）
   * @descEN Validates usage of the useMemo() hook against common mistakes, such as passing an async or generator callback or misusing its arguments
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/use-memo
   */
  "react/use-memo": 2,
  /**
   * @desc 强制数组中的元素带有 key 属性
   * @descEN Enforce key prop for elements in an array.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-key
   */
  "react/jsx-key": 2,
  /**
   * @desc 禁止 DOM 元素同时使用 children 与 dangerouslySetInnerHTML
   * @descEN Disallows DOM elements from using both children and dangerouslySetInnerHTML properties.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-danger-with-children
   */
  "react/no-danger-with-children": 2,
  /**
   * @desc 禁止在 componentDidMount 生命周期中调用 setState
   * @descEN Disallows using setState in the componentDidMount lifecycle method.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-did-mount-set-state
   */
  "react/no-did-mount-set-state": 2,
  /**
   * @desc 禁止在 componentDidUpdate 中调用 setState
   * @descEN Disallow usage of setState in componentDidUpdate.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-did-update-set-state
   */
  "react/no-did-update-set-state": 2,
  /**
   * @desc 禁止直接修改 this.state
   * @descEN Disallows direct mutation of this.state
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-direct-mutation-state
   */
  "react/no-direct-mutation-state": 2,
  /**
   * @desc 禁止使用已在 React 19 移除的 findDOMNode
   * @descEN This rule disallows the use of findDOMNode, which was deprecated in 2018 and removed in React 19.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-find-dom-node
   */
  "react/no-find-dom-node": 2,
  /**
   * @desc 禁止使用 ReactDOM.render() 的返回值
   * @descEN This rule will warn you if you try to use the ReactDOM.render() return value.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-render-return-value
   */
  "react/no-render-return-value": 2,
  /**
   * @desc 禁止在 componentWillUpdate 生命周期中调用 setState
   * @descEN Disallows using setState in the componentWillUpdate lifecycle method.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-will-update-set-state
   */
  "react/no-will-update-set-state": 2,
  /**
   * @desc 禁止为空元素（如 img、br）传入子节点
   * @descEN Disallow void DOM elements (e.g. <img />, <br />) from receiving children.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/void-dom-elements-no-children
   */
  "react/void-dom-elements-no-children": 2,
  // Pedantic
  /**
   * @desc 验证组件和 hooks 遵循 Hooks 规则
   * @descEN Validates that components and hooks follow the Rules of Hooks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/rules-of-hooks
   */
  "react/rules-of-hooks": 2,
  /**
   * @desc 要求外部链接与表单 action 使用 rel="noreferrer"，防止用户生成的 href 造成安全漏洞
   * @descEN This rule aims to prevent user-generated link hrefs and form actions from creating security vulnerabilities by requiring rel='noreferrer' for external link hrefs and form actions, and optionally any dynamically generated link hrefs and form actions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-target-blank
   */
  "react/jsx-no-target-blank": 1,
  /**
   * @desc 禁止无用的 Fragment 元素
   * @descEN Disallows useless fragment elements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-useless-fragment
   */
  "react/jsx-no-useless-fragment": 2,
  // Perf
  /**
   * @desc 禁止使用数组索引作为 key
   * @descEN Disallows using an item's index in the array as its key
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-array-index-key
   */
  "react/no-array-index-key": 1,
  /**
   * @desc 禁止把对象、数组、函数、类、正则、JSX 或 new 构造的值用作 React 组件解构 props 的默认值
   * @descEN Disallows using object, array, function, class, regex, JSX, or new-constructed values as default values for destructured React component props.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-object-type-as-default-prop
   */
  "react/no-object-type-as-default-prop": 2,
  // Restriction
  /**
   * @desc 验证 React Compiler 不支持的语法
   * @descEN Validates against syntax that React Compiler does not support
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/unsupported-syntax
   */
  "react/unsupported-syntax": 1,
  /**
   * @desc 要求所有 HTML button 元素显式声明 type 属性
   * @descEN Enforces an explicit `type` attribute for all HTML `button` elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/button-has-type
   */
  "react/button-has-type": 1,
  /**
   * @desc 禁止使用 cloneElement
   * @descEN Disallows cloneElement
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-clone-element
   */
  "react/no-clone-element": 1,
  /**
   * @desc 禁止使用 dangerouslySetInnerHTML 属性
   * @descEN This rule prevents the use of dangerouslySetInnerHTML prop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-danger
   */
  "react/no-danger": 1,
  /**
   * @desc 禁止使用未知的 DOM 属性
   * @descEN Disallow usage of unknown DOM properties.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-unknown-property
   */
  "react/no-unknown-property": 2,
  // Style
  /**
   * @desc 强制用户定义的 JSX 组件使用 PascalCase
   * @descEN Enforce PascalCase for user-defined JSX components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-pascal-case
   */
  "react/jsx-pascal-case": [
    2,
    { allowNamespace: true, allowAllCaps: true },
  ],
  /**
   * @desc 禁止在字面量足够时使用多余的 JSX 表达式，或强制 JSX 子节点与属性中的字面量使用表达式
   * @descEN Disallow unnecessary JSX expressions when literals alone are sufficient or enforce JSX expressions on literals in JSX children or attributes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-curly-brace-presence
   */
  "react/jsx-curly-brace-presence": 0,
  // Suspicious
  /**
   * @desc 强制 iframe 元素设置 sandbox 属性
   * @descEN Enforce the sandbox attribute on iframe elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/iframe-missing-sandbox
   */
  "react/iframe-missing-sandbox": 1,
  /**
   * @desc 防止注释字符串被意外插入 JSX 文本节点
   * @descEN Prevents comment strings from being accidentally inserted into a JSX element's text nodes
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-comment-textnodes
   */
  "react/jsx-no-comment-textnodes": 1,
  /**
   * @desc 禁止使用 javascript: URL
   * @descEN Disallow usage of javascript: URLs.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-script-url
   */
  "react/jsx-no-script-url": 1,
  /**
   * @desc 禁止在 React 元素中使用命名空间
   * @descEN Enforce that namespaces are not used in React elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-namespace
   */
  "react/no-namespace": 2,
  /**
   * @desc 要求 style 属性为对象或对象变量
   * @descEN Require that the value of the prop style be an object or a variable that is an object.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/style-prop-object
   */
  "react/style-prop-object": 2,
};
