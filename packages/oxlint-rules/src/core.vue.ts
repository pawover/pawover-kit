import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `vue` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `vue` 插件 46 条规则与 5 条由 `eslint/*` 承载的扩展规则，按 category 分段；既有预设值原样保留，其余按 Oxlint 默认。
 * 只覆盖 `<script>`，模板规则不在预设范围内。
 */
export const vueRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 禁止解构赋值中出现空模式
   * @descEN Disallow empty destructuring patterns
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-empty-pattern
   */
  "eslint/no-empty-pattern": 2,
  /**
   * @desc 禁止数字精度丢失
   * @descEN Disallow literal numbers that lose precision
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-loss-of-precision
   */
  "eslint/no-loss-of-precision": 2,
  /**
   * @desc 禁止稀疏数组
   * @descEN Disallow sparse arrays
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-sparse-arrays
   */
  "eslint/no-sparse-arrays": 2,
  /**
   * @desc 禁止在 watch 中使用箭头函数（会丢失组件上下文）
   * @descEN disallow using arrow functions to define watcher
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-arrow-functions-in-watch
   */
  "vue/no-arrow-functions-in-watch": 2,
  /**
   * @desc 禁止在 computed 中执行异步操作或返回 Promise
   * @descEN disallow asynchronous actions in computed properties
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-async-in-computed-properties
   */
  "vue/no-async-in-computed-properties": 2,
  /**
   * @desc 禁止在 data 中访问 computed（执行顺序无法保证）
   * @descEN disallow accessing computed properties in `data`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-computed-properties-in-data
   */
  "vue/no-computed-properties-in-data": 2,
  /**
   * @desc 禁止在 Vue 3 中使用对象形式声明 data（已废弃）
   * @descEN disallow using deprecated object declaration on data (in Vue.js 3.0.0+)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-deprecated-data-object-declaration
   */
  "vue/no-deprecated-data-object-declaration": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 $delete / $set
   * @descEN disallow using deprecated `$delete` and `$set` (in Vue.js 3.0.0+)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-deprecated-delete-set
   */
  "vue/no-deprecated-delete-set": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 destroyed / beforeDestroy 钩子
   * @descEN disallow using deprecated `destroyed` and `beforeDestroy` lifecycle hooks (in Vue.js 3.0.0+)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-deprecated-destroyed-lifecycle
   */
  "vue/no-deprecated-destroyed-lifecycle": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的事件 API（$on / $off / $once）
   * @descEN disallow using deprecated events api (in Vue.js 3.0.0+)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-deprecated-events-api
   */
  "vue/no-deprecated-events-api": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 model 选项定义
   * @descEN disallow deprecated `model` definition (in Vue.js 3.0.0+)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-deprecated-model-definition
   */
  "vue/no-deprecated-model-definition": 2,
  /**
   * @desc 禁止在 Vue 3 的 prop 默认值函数中访问 this
   * @descEN disallow deprecated `this` access in props default function (in Vue.js 3.0.0+)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-deprecated-props-default-this
   */
  "vue/no-deprecated-props-default-this": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 Vue.config.keyCodes
   * @descEN disallow using deprecated `Vue.config.keyCodes` (in Vue.js 3.0.0+)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-deprecated-vue-config-keycodes
   */
  "vue/no-deprecated-vue-config-keycodes": 2,
  /**
   * @desc 禁止对象字面量中出现重复的键
   * @descEN disallow duplication of field names
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-dupe-keys
   */
  "vue/no-dupe-keys": 2,
  /**
   * @desc 禁止在 script setup 中使用 export
   * @descEN disallow `export` in `<script setup>`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-export-in-script-setup
   */
  "vue/no-export-in-script-setup": 2,
  /**
   * @desc 禁止异步注册 expose（必须同步调用）
   * @descEN disallow asynchronously registered `expose`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-expose-after-await
   */
  "vue/no-expose-after-await": 2,
  /**
   * @desc 禁止异步注册生命周期钩子（必须同步调用）
   * @descEN disallow asynchronously registered lifecycle hooks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-lifecycle-after-await
   */
  "vue/no-lifecycle-after-await": 2,
  /**
   * @desc 禁止把组件命名为 HTML 元素名或 Vue 保留字
   * @descEN disallow the use of reserved names in component definitions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-reserved-component-names
   */
  "vue/no-reserved-component-names": 2,
  /**
   * @desc 禁止在组件实例上覆盖 Vue 内部保留的 key
   * @descEN disallow overwriting reserved keys
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-reserved-keys
   */
  "vue/no-reserved-keys": 2,
  /**
   * @desc 禁止使用 Vue 内部保留的 prop 名
   * @descEN disallow reserved names in props
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-reserved-props
   */
  "vue/no-reserved-props": 2,
  /**
   * @desc 要求组件的 data 选项必须是一个返回对象的函数
   * @descEN enforce component's data property to be a function
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-shared-component-data
   */
  "vue/no-shared-component-data": 2,
  /**
   * @desc 禁止在 computed 中产生副作用或修改非响应式状态
   * @descEN disallow side effects in computed properties
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-side-effects-in-computed-properties
   */
  "vue/no-side-effects-in-computed-properties": 2,
  /**
   * @desc 禁止在 beforeRouteEnter 中使用 this
   * @descEN disallow `this` usage in a `beforeRouteEnter` method
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-this-in-before-route-enter
   */
  "vue/no-this-in-before-route-enter": 2,
  /**
   * @desc 禁止异步注册 watch（必须同步调用）
   * @descEN disallow asynchronously registered `watch`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-watch-after-await
   */
  "vue/no-watch-after-await": 2,
  /**
   * @desc 要求从 'vue' 导入而不是 '@vue/*'
   * @descEN enforce import from 'vue' instead of import from '@vue/*'
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/prefer-import-from-vue
   */
  "vue/prefer-import-from-vue": 2,
  /**
   * @desc 要求 prop 的类型必须是构造函数
   * @descEN require prop type to be a constructor
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-prop-type-constructor
   */
  "vue/require-prop-type-constructor": 2,
  /**
   * @desc 要求 render 函数必须有返回值
   * @descEN enforce render function to always return value
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-render-return
   */
  "vue/require-render-return": 2,
  /**
   * @desc 要求把 $slots 的属性当函数调用
   * @descEN enforce properties of `$slots` to be used as a function
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-slots-as-functions
   */
  "vue/require-slots-as-functions": 2,
  /**
   * @desc 要求 computed 中必须有 return 语句
   * @descEN enforce that a return statement is present in computed property
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/return-in-computed-property
   */
  "vue/return-in-computed-property": 2,
  /**
   * @desc 要求 emits 校验函数必须有 return 语句
   * @descEN enforce that a return statement is present in emits validator
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/return-in-emits-validator
   */
  "vue/return-in-emits-validator": 2,
  /**
   * @desc 要求 defineEmits 编译器宏使用合法声明
   * @descEN enforce valid `defineEmits` compiler macro
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/valid-define-emits
   */
  "vue/valid-define-emits": 2,
  /**
   * @desc 要求 defineOptions 编译器宏使用合法声明
   * @descEN enforce valid `defineOptions` compiler macro
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/valid-define-options
   */
  "vue/valid-define-options": 2,
  /**
   * @desc 要求 defineProps 编译器宏使用合法声明
   * @descEN enforce valid `defineProps` compiler macro
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/valid-define-props
   */
  "vue/valid-define-props": 2,
  /**
   * @desc 要求 nextTick 回调的使用方式正确
   * @descEN enforce valid `nextTick` function calls
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/valid-next-tick
   */
  "vue/valid-next-tick": 2,
  // Suspicious
  /**
   * @desc 要求带默认值的 prop 必须声明为可选
   * @descEN enforce props with default values to be optional
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-required-prop-with-default
   */
  "vue/no-required-prop-with-default": 2,
  /**
   * @desc 要求组件作为默认导出
   * @descEN Require components to be the default export.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-default-export
   */
  "vue/require-default-export": 0,
  // Pedantic
  /**
   * @desc 强制使用 === 和 !==
   * @descEN Require the use of `===` and `!==`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/eqeqeq
   */
  "eslint/eqeqeq": 2,
  // Restriction
  /**
   * @desc 限制 Vue 组件的 props 数量上限
   * @descEN Enforce a maximum number of props defined for a given Vue component.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/max-props
   */
  "vue/max-props": 0,
  /**
   * @desc 禁止导入 Vue 编译器宏
   * @descEN Disallow importing Vue compiler macros.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-import-compiler-macros
   */
  "vue/no-import-compiler-macros": 0,
  /**
   * @desc 禁止向作用域插槽传入多个参数
   * @descEN disallow passing multiple arguments to scoped slots
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/no-multiple-slot-args
   */
  "vue/no-multiple-slot-args": 2,
  // Style
  /**
   * @desc 禁止隐式类型转换
   * @descEN Disallow shorthand type conversions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-implicit-coercion
   */
  "eslint/no-implicit-coercion": [
    2,
    {
      allow: ["!!"],
    },
  ],
  /**
   * @desc 要求组件定义时使用特定大小写风格
   * @descEN enforce specific casing for component definition name
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/component-definition-name-casing
   */
  "vue/component-definition-name-casing": 2,
  /**
   * @desc 要求 defineEmits 使用统一的声明风格
   * @descEN Enforce consistent declaration style for defineEmits in Vue. This rule only works in <script setup> with lang="ts".
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/define-emits-declaration
   */
  "vue/define-emits-declaration": 0,
  /**
   * @desc 要求 defineProps 使用统一的声明风格
   * @descEN Enforce consistent declaration style for defineProps in Vue. This rule only works in <script setup> with lang="ts".
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/define-props-declaration
   */
  "vue/define-props-declaration": 0,
  /**
   * @desc 要求 Vue 3 props 使用统一的结构约定
   * @descEN This rule enforces a consistent style for handling Vue 3 Composition API props, allowing you to choose between requiring destructuring or prohibiting it.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/define-props-destructuring
   */
  "vue/define-props-destructuring": 0,
  /**
   * @desc 要求 nextTick 统一使用 Promise 或回调风格
   * @descEN Enforce Promise or callback style in nextTick.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/next-tick-style
   */
  "vue/next-tick-style": 0,
  /**
   * @desc 要求 prop 名遵循特定大小写风格
   * @descEN enforce specific casing for the Prop name in Vue components
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/prop-name-casing
   */
  "vue/prop-name-casing": 2,
  /**
   * @desc 要求非必填 props 设置默认值
   * @descEN Requires default value to be set for props that are not marked as required.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-default-prop
   */
  "vue/require-default-prop": 0,
  /**
   * @desc 要求组件必须直接导出
   * @descEN require the component to be directly exported
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-direct-export
   */
  "vue/require-direct-export": 2,
  /**
   * @desc 要求 prop 声明类型
   * @descEN require type definitions in props
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-prop-types
   */
  "vue/require-prop-types": 2,
  /**
   * @desc 要求 ref 与 shallowRef 具备强类型
   * @descEN Require ref and shallowRef functions to be strongly typed.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/vue/require-typed-ref
   */
  "vue/require-typed-ref": 0,
};
