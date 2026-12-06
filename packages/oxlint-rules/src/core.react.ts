import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `react` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `react` 插件全部 85 条规则，按 category 分段；既有预设值原样保留，其余按 Oxlint 默认。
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
   * @desc 要求 forwardRef 包裹的组件声明 ref 参数
   * @descEN Requires that components wrapped with forwardRef must have a ref parameter. Omitting the ref argument is usually a bug, and components not using ref don't need to be wrapped by forwardRef.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/forward-ref-uses-ref
   */
  "react/forward-ref-uses-ref": 2,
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
   * @desc 强制数组中的元素带有 key 属性
   * @descEN Enforce key prop for elements in an array.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-key
   */
  "react/jsx-key": 2,
  /**
   * @desc 禁止 JSX 元素上重复的属性
   * @descEN This rule prevents duplicate props in JSX elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-duplicate-props
   */
  "react/jsx-no-duplicate-props": 2,
  /**
   * @desc 禁止 JSX 中使用未声明的变量
   * @descEN Disallow undeclared variables in JSX.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-undef
   */
  "react/jsx-no-undef": 2,
  /**
   * @desc 要求同一表达式只展开一次
   * @descEN Enforces that any unique expression is only spread once.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-props-no-spread-multi
   */
  "react/jsx-props-no-spread-multi": 2,
  /**
   * @desc 禁止通过 props 传递 children
   * @descEN Checks that children are not passed using a prop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-children-prop
   */
  "react/no-children-prop": 0,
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
   * @desc 禁止在类组件中使用 isMounted
   * @descEN This rule prevents using isMounted in class components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-is-mounted
   */
  "react/no-is-mounted": 2,
  /**
   * @desc 禁止使用 ReactDOM.render() 的返回值
   * @descEN This rule will warn you if you try to use the ReactDOM.render() return value.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-render-return-value
   */
  "react/no-render-return-value": 2,
  /**
   * @desc 禁止在 ref 中使用字符串字面量
   * @descEN This rule prevents using the deprecated behavior of string literals in ref attributes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-string-refs
   */
  "react/no-string-refs": 2,
  /**
   * @desc 禁止在无状态函数组件中使用 this
   * @descEN Prevents using this in stateless functional components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-this-in-sfc
   */
  "react/no-this-in-sfc": 2,
  /**
   * @desc 禁止使用不安全的 React 生命周期方法
   * @descEN This rule identifies and restricts the use of unsafe React lifecycle methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-unsafe
   */
  "react/no-unsafe": 2,
  /**
   * @desc 禁止在 componentWillUpdate 生命周期中调用 setState
   * @descEN Disallows using setState in the componentWillUpdate lifecycle method.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-will-update-set-state
   */
  "react/no-will-update-set-state": 2,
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
   * @desc 禁止为空元素（如 img、br）传入子节点
   * @descEN Disallow void DOM elements (e.g. <img />, <br />) from receiving children.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/void-dom-elements-no-children
   */
  "react/void-dom-elements-no-children": 2,
  /**
   * @desc 校验 useMemo() 回调有返回值且结果被实际使用
   * @descEN Validates that useMemo() callbacks return a value and that the memoized result is actually used by the component or hook.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/void-use-memo
   */
  "react/void-use-memo": 0,
  // Suspicious
  /**
   * @desc 禁止在渲染中直接调用首字母大写的函数或方法，应以 JSX 渲染
   * @descEN Disallows calling capitalized functions or methods directly during render instead of rendering them with JSX, since capitalized names are reserved for components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/capitalized-calls
   */
  "react/capitalized-calls": 0,
  /**
   * @desc 校验 effect 依赖数组完整且不包含多余值
   * @descEN Validates that effect dependency arrays are exhaustive and contain no extraneous values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/exhaustive-effect-dependencies
   */
  "react/exhaustive-effect-dependencies": 0,
  /**
   * @desc 按 React Compiler 的 Hooks 规则校验 hooks 的调用位置与顺序
   * @descEN Runs the React Compiler's Rules of Hooks validation: hooks must be called unconditionally, in a consistent order, at the top level of a component or hook, and not be used as first-class values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/hooks
   */
  "react/hooks": 0,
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
   * @desc 校验 useMemo() 与 useCallback() 的依赖列表完整且无多余项
   * @descEN Validates that useMemo() and useCallback() declare comprehensive dependency lists without extraneous values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/memo-dependencies
   */
  "react/memo-dependencies": 0,
  /**
   * @desc 禁止在 React 元素中使用命名空间
   * @descEN Enforce that namespaces are not used in React elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-namespace
   */
  "react/no-namespace": 2,
  /**
   * @desc 禁止在其他组件内部定义 React 组件
   * @descEN Disallows defining React components inside other components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-unstable-nested-components
   */
  "react/no-unstable-nested-components": 0,
  /**
   * @desc 要求使用 JSX 时 React 已导入并在作用域内
   * @descEN Enforces that React is imported and in-scope when using JSX syntax.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/react-in-jsx-scope
   */
  "react/react-in-jsx-scope": 0,
  /**
   * @desc 要求 style 属性为对象或对象变量
   * @descEN Require that the value of the prop style be an object or a variable that is an object.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/style-prop-object
   */
  "react/style-prop-object": 2,
  // Perf
  /**
   * @desc 禁止会导致无谓重渲染的 JSX Context value
   * @descEN Disallows JSX context provider values that cause needless re-renders.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-constructed-context-values
   */
  "react/jsx-no-constructed-context-values": 0,
  /**
   * @desc 禁止使用数组索引作为 key
   * @descEN Disallows using an item's index in the array as its key
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-array-index-key
   */
  "react/no-array-index-key": 1,
  /**
   * @desc 禁止在 effect 中从 state 派生值再写回 state
   * @descEN Disallows deriving values from state inside an effect and storing them back into state; derived values should be computed during render instead.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-deriving-state-in-effects
   */
  "react/no-deriving-state-in-effects": 0,
  /**
   * @desc 禁止把对象、数组、函数、类、正则、JSX 或 new 构造的值用作 React 组件解构 props 的默认值
   * @descEN Disallows using object, array, function, class, regex, JSX, or new-constructed values as default values for destructured React component props.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-object-type-as-default-prop
   */
  "react/no-object-type-as-default-prop": 2,
  // Pedantic
  /**
   * @desc 要求 checked 属性搭配 onChange 或 readOnly，且禁止同时使用 checked 与 defaultChecked
   * @descEN This rule enforces onChange or readOnly attribute for checked property of input elements. It also warns when checked and defaultChecked properties are used together.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/checked-requires-onchange-or-readonly
   */
  "react/checked-requires-onchange-or-readonly": 0,
  /**
   * @desc 要求 React 组件具备 displayName
   * @descEN Enforces that React components have a displayName property.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/display-name
   */
  "react/display-name": 0,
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
  /**
   * @desc 禁止在 JSX 文本中直接出现未转义的保留字符
   * @descEN This rule prevents characters that you may have meant as JSX escape characters from being accidentally injected as a text node in JSX statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-unescaped-entities
   */
  "react/no-unescaped-entities": 0,
  /**
   * @desc 验证组件和 hooks 遵循 Hooks 规则
   * @descEN Validates that components and hooks follow the Rules of Hooks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/rules-of-hooks
   */
  "react/rules-of-hooks": 2,
  // Restriction
  /**
   * @desc 要求所有 HTML button 元素显式声明 type 属性
   * @descEN Enforces an explicit `type` attribute for all HTML `button` elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/button-has-type
   */
  "react/button-has-type": 1,
  /**
   * @desc 禁止向组件传递指定 props，不含 DOM 节点
   * @descEN This rule prevents passing of props to components. This rule only applies to Components (e.g. <Foo />) and not DOM nodes (e.g. <div />). By default this rule prevents passing of props that add lots of complexity (className, style) to Components. The list of forbidden props can be customized with the forbid option.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/forbid-component-props
   */
  "react/forbid-component-props": 0,
  /**
   * @desc 禁止向 DOM 元素传递指定 props，不含组件
   * @descEN This rule prevents passing of props to elements. This rule only applies to DOM Nodes (e.g. <div />) and not Components (e.g. <Component />). The list of forbidden props can be customized with the forbid option.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/forbid-dom-props
   */
  "react/forbid-dom-props": 0,
  /**
   * @desc 禁止使用指定元素并可指定替代元素
   * @descEN Allows you to configure a list of forbidden elements and to specify their desired replacements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/forbid-elements
   */
  "react/forbid-elements": 0,
  /**
   * @desc 报告 React Compiler 内部不变量违规，通常表示编译器自身缺陷
   * @descEN Reports internal React Compiler invariant violations. These indicate a bug in the compiler itself, not in your code — consider reporting them to the oxc or React teams.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/invariant
   */
  "react/invariant": 0,
  /**
   * @desc 要求统一使用 .jsx 文件扩展名
   * @descEN Enforces consistent use of the .jsx file extension.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-filename-extension
   */
  "react/jsx-filename-extension": 0,
  /**
   * @desc 禁止 JSX 中出现未包裹的字符串字面量
   * @descEN Disallows usage of unwrapped string literals inside JSX, such as text children of a JSX element or string-valued props.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-literals
   */
  "react/jsx-no-literals": 0,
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
   * @desc 禁止同一文件定义多个 React 组件
   * @descEN Prevents multiple React components from being defined in the same file.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-multi-comp
   */
  "react/no-multi-comp": 0,
  /**
   * @desc 禁止使用 React.Children
   * @descEN Disallows the usage of React.Children, as it is considered a bad practice.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-react-children
   */
  "react/no-react-children": 0,
  /**
   * @desc 禁止使用未知的 DOM 属性
   * @descEN Disallow usage of unknown DOM properties.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-unknown-property
   */
  "react/no-unknown-property": 2,
  /**
   * @desc 要求模块只导出 React 组件与 HMR 安全项，以便 Fast Refresh
   * @descEN Ensures that modules only export React components (and related HMR-safe items) so that Fast Refresh (a.k.a. hot reloading) can safely preserve component state. Concretely, it validates the shape of your module’s exports and common entrypoints (e.g. createRoot(...).render(<App />)) to match what integrations like react-refresh expect.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/only-export-components
   */
  "react/only-export-components": 0,
  /**
   * @desc 要求使用函数组件而非类组件
   * @descEN Enforces that React components are written as function components instead of class components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/prefer-function-component
   */
  "react/prefer-function-component": 0,
  /**
   * @desc 报告组件或 hook 内对 React 规则的 eslint 或 oxlint 抑制注释
   * @descEN Reports ESLint/Oxlint suppressions of React rules (for example eslint-disable-next-line react-hooks/exhaustive-deps) inside a component or hook. The React Compiler skips functions containing such suppressions, since the suppressed violation may make compilation unsafe.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/rule-suppression
   */
  "react/rule-suppression": 0,
  /**
   * @desc 报告 React Compiler 分析时遇到的无效 JavaScript 语法
   * @descEN Reports invalid JavaScript encountered by React Compiler while analyzing a component or hook, such as reassigning a const binding.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/syntax
   */
  "react/syntax": 0,
  /**
   * @desc 报告 React Compiler 暂无法分析、被跳过的优化点
   * @descEN Reports code that React Compiler cannot yet analyze because it uses features the compiler has not implemented. These are skipped optimizations (bail-outs), not rule violations.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/todo
   */
  "react/todo": 0,
  /**
   * @desc 验证 React Compiler 不支持的语法
   * @descEN Validates against syntax that React Compiler does not support
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/unsupported-syntax
   */
  "react/unsupported-syntax": 1,
  // Style
  /**
   * @desc 要求 React 函数组件统一使用一种函数形式
   * @descEN Enforces a consistent function form for React function components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/function-component-definition
   */
  "react/function-component-definition": 0,
  /**
   * @desc 要求 useState 的值与 setter 变量解构并对称命名
   * @descEN Ensure destructuring and symmetric naming of useState hook value and setter variables.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/hook-use-state
   */
  "react/hook-use-state": 0,
  /**
   * @desc 要求 JSX 布尔属性使用统一写法
   * @descEN Enforce a consistent boolean attribute style in your code.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-boolean-value
   */
  "react/jsx-boolean-value": 0,
  /**
   * @desc 禁止在字面量足够时使用多余的 JSX 表达式，或强制 JSX 子节点与属性中的字面量使用表达式
   * @descEN Disallow unnecessary JSX expressions when literals alone are sufficient or enforce JSX expressions on literals in JSX children or attributes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-curly-brace-presence
   */
  "react/jsx-curly-brace-presence": 0,
  /**
   * @desc 要求 React Fragment 使用统一写法
   * @descEN Enforces the shorthand or standard form for React Fragments.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-fragments
   */
  "react/jsx-fragments": 0,
  /**
   * @desc 要求事件处理方法使用统一前缀
   * @descEN Ensures that any component or prop methods used to handle events are correctly prefixed.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-handler-names
   */
  "react/jsx-handler-names": 0,
  /**
   * @desc 限制 JSX 元素与 Fragment 的嵌套深度
   * @descEN Enforces a maximum depth for nested JSX elements and fragments.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-max-depth
   */
  "react/jsx-max-depth": 0,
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
   * @desc 禁止 JSX 属性展开
   * @descEN Disallow JSX prop spreading.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-props-no-spreading
   */
  "react/jsx-props-no-spreading": 0,
  /**
   * @desc 禁止继承 PureComponent 时使用 shouldComponentUpdate
   * @descEN Disallow usage of shouldComponentUpdate when extending React.PureComponent.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-redundant-should-component-update
   */
  "react/no-redundant-should-component-update": 0,
  /**
   * @desc 禁止在 React 组件中使用 this.setState
   * @descEN Disallow the usage of this.setState in React components.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/no-set-state
   */
  "react/no-set-state": 0,
  /**
   * @desc 要求使用 ES2015 class 而非 create-react-class 创建组件
   * @descEN React offers you two ways to create traditional components: using the create-react-class package or the newer ES2015 class system.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/prefer-es6-class
   */
  "react/prefer-es6-class": 0,
  /**
   * @desc 要求无子元素的组件使用自闭合写法
   * @descEN Detects components without children which can be self-closed to avoid unnecessary extra closing tags.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/self-closing-comp
   */
  "react/self-closing-comp": 0,
  /**
   * @desc 要求 state 初始化统一写在构造函数或类字段中
   * @descEN Enforces the state initialization style to be either in a constructor or with a class property.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/state-in-constructor
   */
  "react/state-in-constructor": 0,
  // Nursery
  /**
   * @desc 要求 render 方法返回值
   * @descEN Require render methods in ES5 and ES2015 React components to return a value.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/react/require-render-return
   */
  "react/require-render-return": 0,
};
