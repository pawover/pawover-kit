import preset from "./preset.ts";

/**
 * `vue` 规则组配置（仅 `<script>`）
 *
 * 规则名 → 严重级别/配置的映射：`vue` 组经预设工厂（`src/config.ts`）装配进 flat config，注册名 `vue`。
 * 模板规则见 `core.vueTemplate.ts`。
 */

const rules = {
  // Base Rules
  /**
   * @desc 防止 JSX 模板中使用的变量被 no-unused-vars 误报
   * @descEN prevent variables used in JSX to be marked as unused
   * @see https://eslint.vuejs.org/rules/jsx-uses-vars.html
   */
  "vue/jsx-uses-vars": 2,

  // Priority A: Essential
  /**
   * @desc 要求组件名必须由多个单词组成，避免与 HTML 元素冲突
   * @descEN require component names to be always multi-word
   * @see https://eslint.vuejs.org/rules/multi-word-component-names.html
   */
  "vue/multi-word-component-names": 0,
  /**
   * @desc 禁止在 watch 中使用箭头函数（会丢失组件上下文）
   * @descEN disallow using arrow functions to define watcher
   * @see https://eslint.vuejs.org/rules/no-arrow-functions-in-watch.html
   */
  "vue/no-arrow-functions-in-watch": 2,
  /**
   * @desc 禁止在 computed 中执行异步操作或返回 Promise
   * @descEN disallow asynchronous actions in computed properties
   * @see https://eslint.vuejs.org/rules/no-async-in-computed-properties.html
   */
  "vue/no-async-in-computed-properties": 2,
  /**
   * @desc 禁止在 data 中访问 computed（执行顺序无法保证）
   * @descEN disallow accessing computed properties in `data`
   * @see https://eslint.vuejs.org/rules/no-computed-properties-in-data.html
   */
  "vue/no-computed-properties-in-data": 2,
  /**
   * @desc 禁止对象字面量中出现重复的键
   * @descEN disallow duplication of field names
   * @see https://eslint.vuejs.org/rules/no-dupe-keys.html
   */
  "vue/no-dupe-keys": 2,
  /**
   * @desc 禁止在 script setup 中使用 export
   * @descEN disallow `export` in `<script setup>`
   * @see https://eslint.vuejs.org/rules/no-export-in-script-setup.html
   */
  "vue/no-export-in-script-setup": 2,
  /**
   * @desc 禁止直接对 ref() 返回值做运算，必须使用 .value
   * @descEN disallow use of value wrapped by `ref()` (Composition API) as an operand
   * @see https://eslint.vuejs.org/rules/no-ref-as-operand.html
   */
  "vue/no-ref-as-operand": 2,
  /**
   * @desc 禁止把组件命名为 HTML 元素名或 Vue 保留字
   * @descEN disallow the use of reserved names in component definitions
   * @see https://eslint.vuejs.org/rules/no-reserved-component-names.html
   */
  "vue/no-reserved-component-names": 2,
  /**
   * @desc 禁止在组件实例上覆盖 Vue 内部保留的 key
   * @descEN disallow overwriting reserved keys
   * @see https://eslint.vuejs.org/rules/no-reserved-keys.html
   */
  "vue/no-reserved-keys": 2,
  /**
   * @desc 禁止使用 Vue 内部保留的 prop 名
   * @descEN disallow reserved names in props
   * @see https://eslint.vuejs.org/rules/no-reserved-props.html
   */
  "vue/no-reserved-props": 2,
  /**
   * @desc 要求组件的 data 选项必须是一个返回对象的函数
   * @descEN enforce component's data property to be a function
   * @see https://eslint.vuejs.org/rules/no-shared-component-data.html
   */
  "vue/no-shared-component-data": 2,
  /**
   * @desc 禁止在 computed 中产生副作用或修改非响应式状态
   * @descEN disallow side effects in computed properties
   * @see https://eslint.vuejs.org/rules/no-side-effects-in-computed-properties.html
   */
  "vue/no-side-effects-in-computed-properties": 2,
  /**
   * @desc 要求 prop 的类型必须是构造函数
   * @descEN require prop type to be a constructor
   * @see https://eslint.vuejs.org/rules/require-prop-type-constructor.html
   */
  "vue/require-prop-type-constructor": 2,
  /**
   * @desc 要求 render 函数必须有返回值
   * @descEN enforce render function to always return value
   * @see https://eslint.vuejs.org/rules/require-render-return.html
   */
  "vue/require-render-return": 2,
  /**
   * @desc 要求 prop 的默认值必须与声明类型匹配
   * @descEN enforce props default values to be valid
   * @see https://eslint.vuejs.org/rules/require-valid-default-prop.html
   */
  "vue/require-valid-default-prop": 2,
  /**
   * @desc 要求 computed 中必须有 return 语句
   * @descEN enforce that a return statement is present in computed property
   * @see https://eslint.vuejs.org/rules/return-in-computed-property.html
   */
  "vue/return-in-computed-property": 2,
  /**
   * @desc 要求 emits 校验函数必须有 return 语句
   * @descEN enforce that a return statement is present in emits validator
   * @see https://eslint.vuejs.org/rules/return-in-emits-validator.html
   */
  "vue/return-in-emits-validator": 2,
  /**
   * @desc 要求 defineEmits 编译器宏使用合法声明
   * @descEN enforce valid `defineEmits` compiler macro
   * @see https://eslint.vuejs.org/rules/valid-define-emits.html
   */
  "vue/valid-define-emits": 2,
  /**
   * @desc 要求 defineProps 编译器宏使用合法声明
   * @descEN enforce valid `defineProps` compiler macro
   * @see https://eslint.vuejs.org/rules/valid-define-props.html
   */
  "vue/valid-define-props": 2,
  /**
   * @desc 要求 nextTick 回调的使用方式正确
   * @descEN enforce valid `nextTick` function calls
   * @see https://eslint.vuejs.org/rules/valid-next-tick.html
   */
  "vue/valid-next-tick": 2,

  // Priority A: Essential for Vue.js 3.x
  /**
   * @desc 禁止在 Vue 3 中使用对象形式声明 data（已废弃）
   * @descEN disallow using deprecated object declaration on data (in Vue.js 3.0.0+)
   * @see https://eslint.vuejs.org/rules/no-deprecated-data-object-declaration.html
   */
  "vue/no-deprecated-data-object-declaration": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 $delete / $set
   * @descEN disallow using deprecated `$delete` and `$set` (in Vue.js 3.0.0+)
   * @see https://eslint.vuejs.org/rules/no-deprecated-delete-set.html
   */
  "vue/no-deprecated-delete-set": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 destroyed / beforeDestroy 钩子
   * @descEN disallow using deprecated `destroyed` and `beforeDestroy` lifecycle hooks (in Vue.js 3.0.0+)
   * @see https://eslint.vuejs.org/rules/no-deprecated-destroyed-lifecycle.html
   */
  "vue/no-deprecated-destroyed-lifecycle": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的事件 API（$on / $off / $once）
   * @descEN disallow using deprecated events api (in Vue.js 3.0.0+)
   * @see https://eslint.vuejs.org/rules/no-deprecated-events-api.html
   */
  "vue/no-deprecated-events-api": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 model 选项定义
   * @descEN disallow deprecated `model` definition (in Vue.js 3.0.0+)
   * @see https://eslint.vuejs.org/rules/no-deprecated-model-definition.html
   */
  "vue/no-deprecated-model-definition": 2,
  /**
   * @desc 禁止在 Vue 3 的 prop 默认值函数中访问 this
   * @descEN disallow deprecated `this` access in props default function (in Vue.js 3.0.0+)
   * @see https://eslint.vuejs.org/rules/no-deprecated-props-default-this.html
   */
  "vue/no-deprecated-props-default-this": 2,
  /**
   * @desc 禁止在 Vue 3 中使用已废弃的 Vue.config.keyCodes
   * @descEN disallow using deprecated `Vue.config.keyCodes` (in Vue.js 3.0.0+)
   * @see https://eslint.vuejs.org/rules/no-deprecated-vue-config-keycodes.html
   */
  "vue/no-deprecated-vue-config-keycodes": 2,
  /**
   * @desc 禁止异步注册 expose（必须同步调用）
   * @descEN disallow asynchronously registered `expose`
   * @see https://eslint.vuejs.org/rules/no-expose-after-await.html
   */
  "vue/no-expose-after-await": 2,
  /**
   * @desc 禁止异步注册生命周期钩子（必须同步调用）
   * @descEN disallow asynchronously registered lifecycle hooks
   * @see https://eslint.vuejs.org/rules/no-lifecycle-after-await.html
   */
  "vue/no-lifecycle-after-await": 2,
  /**
   * @desc 禁止异步注册 watch（必须同步调用）
   * @descEN disallow asynchronously registered `watch`
   * @see https://eslint.vuejs.org/rules/no-watch-after-await.html
   */
  "vue/no-watch-after-await": 2,
  /**
   * @desc 要求从 'vue' 导入而不是 '@vue/*'
   * @descEN enforce import from 'vue' instead of import from '@vue/*'
   * @see https://eslint.vuejs.org/rules/prefer-import-from-vue.html
   */
  "vue/prefer-import-from-vue": 2,
  /**
   * @desc 要求把 $slots 的属性当函数调用
   * @descEN enforce properties of `$slots` to be used as a function
   * @see https://eslint.vuejs.org/rules/require-slots-as-functions.html
   */
  "vue/require-slots-as-functions": 2,
  /**
   * @desc 要求 defineOptions 编译器宏使用合法声明
   * @descEN enforce valid `defineOptions` compiler macro
   * @see https://eslint.vuejs.org/rules/valid-define-options.html
   */
  "vue/valid-define-options": 2,

  // Priority B: Strongly Recommended
  /**
   * @desc 要求组件定义时使用特定大小写风格
   * @descEN enforce specific casing for component definition name
   * @see https://eslint.vuejs.org/rules/component-definition-name-casing.html
   */
  "vue/component-definition-name-casing": 2,
  /**
   * @desc 要求每个文件只定义一个组件
   * @descEN enforce that each component should be in its own file
   * @see https://eslint.vuejs.org/rules/one-component-per-file.html
   */
  "vue/one-component-per-file": 2,
  /**
   * @desc 要求 prop 名遵循特定大小写风格
   * @descEN enforce specific casing for the Prop name in Vue components
   * @see https://eslint.vuejs.org/rules/prop-name-casing.html
   */
  "vue/prop-name-casing": 2,
  /**
   * @desc 要求 prop 提供默认值
   * @descEN require default value for props
   * @see https://eslint.vuejs.org/rules/require-default-prop.html
   */
  "vue/require-default-prop": 0,
  /**
   * @desc 要求 prop 声明类型
   * @descEN require type definitions in props
   * @see https://eslint.vuejs.org/rules/require-prop-types.html
   */
  "vue/require-prop-types": 2,

  // Priority C: Recommended
  /**
   * @desc 禁止向作用域插槽传入多个参数
   * @descEN disallow passing multiple arguments to scoped slots
   * @see https://eslint.vuejs.org/rules/no-multiple-slot-args.html
   */
  "vue/no-multiple-slot-args": 2,
  /**
   * @desc 要求带默认值的 prop 必须声明为可选
   * @descEN enforce props with default values to be optional
   * @see https://eslint.vuejs.org/rules/no-required-prop-with-default.html
   */
  "vue/no-required-prop-with-default": 2,
  /**
   * @desc 要求组件选项按指定顺序书写
   * @descEN enforce order of properties in components
   * @see https://eslint.vuejs.org/rules/order-in-components.html
   */
  "vue/order-in-components": 2,

  // Uncategorised
  /**
   * @desc 要求使用指定的组件 API 风格（Options / Composition / script-setup）
   * @descEN enforce component API style
   * @see https://eslint.vuejs.org/rules/component-api-style.html
   */
  "vue/component-api-style": 2,
  /**
   * @desc 要求 components 选项中组件名遵循特定大小写
   * @descEN enforce the casing of component name in `components` options
   * @see https://eslint.vuejs.org/rules/component-options-name-casing.html
   */
  "vue/component-options-name-casing": [2, "PascalCase"],
  /**
   * @desc 要求 defineEmits 使用特定声明风格
   * @descEN enforce declaration style of `defineEmits`
   * @see https://eslint.vuejs.org/rules/define-emits-declaration.html
   */
  "vue/define-emits-declaration": 0,
  /**
   * @desc 要求编译器宏（defineProps / defineEmits 等）按指定顺序书写
   * @descEN enforce order of compiler macros (`defineProps`, `defineEmits`, etc.)
   * @see https://eslint.vuejs.org/rules/define-macros-order.html
   */
  "vue/define-macros-order": [
    2,
    {
      order: ["defineOptions", "defineProps", "defineModel", "defineEmits", "defineSlots"],
      defineExposeLast: true,
    },
  ],
  /**
   * @desc 要求 defineProps 使用特定声明风格
   * @descEN enforce declaration style of `defineProps`
   * @see https://eslint.vuejs.org/rules/define-props-declaration.html
   */
  "vue/define-props-declaration": 0,
  /**
   * @desc 要求 defineProps 解构遵循一致风格
   * @descEN enforce consistent style for props destructuring
   * @see https://eslint.vuejs.org/rules/define-props-destructuring.html
   */
  "vue/define-props-destructuring": 0,
  /**
   * @desc 要求 HTML 注释内容前后换行一致
   * @descEN enforce unified line break in HTML comments
   * @see https://eslint.vuejs.org/rules/html-comment-content-newline.html
   */
  "vue/html-comment-content-newline": 2,
  /**
   * @desc 要求 HTML 注释内容空格一致
   * @descEN enforce unified spacing in HTML comments
   * @see https://eslint.vuejs.org/rules/html-comment-content-spacing.html
   */
  "vue/html-comment-content-spacing": 2,
  /**
   * @desc 要求 HTML 注释内缩进一致
   * @descEN enforce consistent indentation in HTML comments
   * @see https://eslint.vuejs.org/rules/html-comment-indent.html
   */
  "vue/html-comment-indent": 2,
  /**
   * @desc 要求组件 name 属性与文件名一致
   * @descEN require component name property to match its file name
   * @see https://eslint.vuejs.org/rules/match-component-file-name.html
   */
  "vue/match-component-file-name": 0,
  /**
   * @desc 要求注册的组件名与导入的变量名一致
   * @descEN require the registered component name to match the imported component name
   * @see https://eslint.vuejs.org/rules/match-component-import-name.html
   */
  "vue/match-component-import-name": 2,
  /**
   * @desc 限制组件的最大 prop 数量
   * @descEN enforce maximum number of props in Vue component
   * @see https://eslint.vuejs.org/rules/max-props.html
   */
  "vue/max-props": 0,
  /**
   * @desc 要求多行属性之间插入空行
   * @descEN enforce new lines between multi-line properties in Vue components
   * @see https://eslint.vuejs.org/rules/new-line-between-multi-line-property.html
   */
  "vue/new-line-between-multi-line-property": 0,
  /**
   * @desc 要求 nextTick 使用特定风格（Promise 或回调）
   * @descEN enforce Promise or callback style in `nextTick`
   * @see https://eslint.vuejs.org/rules/next-tick-style.html
   */
  "vue/next-tick-style": 0,
  /**
   * @desc 禁止给 prop 设置布尔默认值
   * @descEN disallow boolean defaults
   * @see https://eslint.vuejs.org/rules/no-boolean-default.html
   */
  "vue/no-boolean-default": 0,
  /**
   * @desc 禁止在 defineModel 中设置默认值
   * @descEN disallow default values in `defineModel`
   * @see https://eslint.vuejs.org/rules/no-define-model-default.html
   */
  "vue/no-define-model-default": 2,
  /**
   * @desc 禁止显式导入 Vue 编译器宏
   * @descEN disallow importing Vue compiler macros
   * @see https://eslint.vuejs.org/rules/no-import-compiler-macros.html
   */
  "vue/no-import-compiler-macros": 0,
  /**
   * @desc 禁止组件选项中出现疑似拼写错误
   * @descEN disallow a potential typo in your component property
   * @see https://eslint.vuejs.org/rules/no-potential-component-option-typo.html
   */
  "vue/no-potential-component-option-typo": 0,
  /**
   * @desc 禁止在 script setup 中声明与 prop 同名的变量
   * @descEN disallow declarations that shadow props in `<script setup>`
   * @see https://eslint.vuejs.org/rules/no-props-shadow.html
   */
  "vue/no-props-shadow": 2,
  /**
   * @desc 禁止可能导致响应式丢失的 ref 用法
   * @descEN disallow usages of ref objects that can lead to loss of reactivity
   * @see https://eslint.vuejs.org/rules/no-ref-object-reactivity-loss.html
   */
  "vue/no-ref-object-reactivity-loss": 0,
  /**
   * @desc 禁止在 await 之后调用指定的方法
   * @descEN disallow asynchronously called restricted methods
   * @see https://eslint.vuejs.org/rules/no-restricted-call-after-await.html
   */
  "vue/no-restricted-call-after-await": 0,
  /**
   * @desc 禁止使用指定的组件名
   * @descEN disallow specific component names
   * @see https://eslint.vuejs.org/rules/no-restricted-component-names.html
   */
  "vue/no-restricted-component-names": 0,
  /**
   * @desc 禁止使用指定的组件选项
   * @descEN disallow specific component option
   * @see https://eslint.vuejs.org/rules/no-restricted-component-options.html
   */
  "vue/no-restricted-component-options": 0,
  /**
   * @desc 禁止使用指定的 prop
   * @descEN disallow specific props
   * @see https://eslint.vuejs.org/rules/no-restricted-props.html
   */
  "vue/no-restricted-props": 0,
  /**
   * @desc 禁止导致传入 setup 的 props 丢失响应式的用法
   * @descEN disallow usages that lose the reactivity of `props` passed to `setup`
   * @see https://eslint.vuejs.org/rules/no-setup-props-reactivity-loss.html
   */
  "vue/no-setup-props-reactivity-loss": 0,
  /**
   * @desc 禁止在 beforeRouteEnter 中使用 this
   * @descEN disallow `this` usage in a `beforeRouteEnter` method
   * @see https://eslint.vuejs.org/rules/no-this-in-before-route-enter.html
   */
  "vue/no-this-in-before-route-enter": 2,
  /**
   * @desc 要求组件定义选项之间插入空行
   * @descEN require or disallow padding lines in component definition
   * @see https://eslint.vuejs.org/rules/padding-lines-in-component-definition.html
   */
  "vue/padding-lines-in-component-definition": 0,
  /**
   * @desc 要求使用 defineOptions 而非默认导出
   * @descEN enforce use of `defineOptions` instead of default export
   * @see https://eslint.vuejs.org/rules/prefer-define-options.html
   */
  "vue/prefer-define-options": 2,
  /**
   * @desc 要求 prop 类型数组中 Boolean 放在最前
   * @descEN enforce `Boolean` comes first in component prop types
   * @see https://eslint.vuejs.org/rules/prefer-prop-type-boolean-first.html
   */
  "vue/prefer-prop-type-boolean-first": 2,
  /**
   * @desc 要求组件必须直接导出
   * @descEN require the component to be directly exported
   * @see https://eslint.vuejs.org/rules/require-direct-export.html
   */
  "vue/require-direct-export": 2,
  /**
   * @desc 要求 emits 使用类型定义
   * @descEN require type definitions in emits
   * @see https://eslint.vuejs.org/rules/require-emit-validator.html
   */
  "vue/require-emit-validator": 0,
  /**
   * @desc 要求使用 expose 显式声明公开属性
   * @descEN require declare public properties using `expose`
   * @see https://eslint.vuejs.org/rules/require-expose.html
   */
  "vue/require-expose": 2,
  /**
   * @desc 要求编译器宏赋值变量使用指定命名
   * @descEN require a certain macro variable name
   * @see https://eslint.vuejs.org/rules/require-macro-variable-name.html
   */
  "vue/require-macro-variable-name": 2,
  /**
   * @desc 要求组件必须有 name 属性
   * @descEN require a name property in Vue components
   * @see https://eslint.vuejs.org/rules/require-name-property.html
   */
  "vue/require-name-property": 0,
  /**
   * @desc 要求 prop 必须写注释
   * @descEN require props to have a comment
   * @see https://eslint.vuejs.org/rules/require-prop-comment.html
   */
  "vue/require-prop-comment": 0,
  /**
   * @desc 要求 <script> 中统一缩进
   * @descEN enforce consistent indentation in `<script>`
   * @see https://eslint.vuejs.org/rules/script-indent.html
   */
  "vue/script-indent": [
    0,
    preset.indent,
    { baseIndent: 0, switchCase: 1, ignores: [] },
  ],
  /**
   * @desc 要求组件选项按 sort-keys 风格排序
   * @descEN enforce sort-keys in a manner that is compatible with order-in-components
   * @see https://eslint.vuejs.org/rules/sort-keys.html
   */
  "vue/sort-keys": 0,

  // Extension Rules
  /**
   * @desc 要求模板中数组字面量开闭括号遵循换行规则
   * @descEN Enforce linebreaks after opening and before closing array brackets in `<template>`
   * @see https://eslint.vuejs.org/rules/array-bracket-newline.html
   * @see https://eslint.style/rules/list-style
   */
  "vue/array-bracket-newline": 0,
  /**
   * @desc 要求模板中数组括号内空格一致
   * @descEN Enforce consistent spacing inside array brackets in `<template>`
   * @see https://eslint.vuejs.org/rules/array-bracket-spacing.html
   * @see https://eslint.style/rules/list-style
   */
  "vue/array-bracket-spacing": 0,
  /**
   * @desc 要求模板中数组元素逐个换行
   * @descEN Enforce line breaks after each array element in `<template>`
   * @see https://eslint.vuejs.org/rules/array-element-newline.html
   * @see https://eslint.style/rules/list-style
   */
  "vue/array-element-newline": 0,
  /**
   * @desc 要求模板中箭头函数箭头前后空格一致
   * @descEN Enforce consistent spacing before and after the arrow in arrow functions in `<template>`
   * @see https://eslint.vuejs.org/rules/arrow-spacing.html
   */
  "vue/arrow-spacing": 2,
  /**
   * @desc 要求模板中代码块括号内空格一致
   * @descEN Disallow or enforce spaces inside of blocks after opening block and before closing block in `<template>`
   * @see https://eslint.vuejs.org/rules/block-spacing.html
   */
  "vue/block-spacing": 2,
  /**
   * @desc 要求模板中代码块大括号风格一致
   * @descEN Enforce consistent brace style for blocks in `<template>`
   * @see https://eslint.vuejs.org/rules/brace-style.html
   */
  "vue/brace-style": 2,
  /**
   * @desc 要求模板中使用驼峰命名
   * @descEN Enforce camelcase naming convention in `<template>`
   * @see https://eslint.vuejs.org/rules/camelcase.html
   */
  "vue/camelcase": 0,
  /**
   * @desc 要求模板中尾逗号风格一致
   * @descEN Require or disallow trailing commas in `<template>`
   * @see https://eslint.vuejs.org/rules/comma-dangle.html
   */
  "vue/comma-dangle": [2, "always-multiline"],
  /**
   * @desc 要求模板中逗号前后空格一致
   * @descEN Enforce consistent spacing before and after commas in `<template>`
   * @see https://eslint.vuejs.org/rules/comma-spacing.html
   */
  "vue/comma-spacing": 2,
  /**
   * @desc 要求模板中点号位置一致
   * @descEN Enforce consistent newlines before and after dots in `<template>`
   * @see https://eslint.vuejs.org/rules/dot-location.html
   */
  "vue/dot-location": 0,
  /**
   * @desc 要求模板中尽可能使用点号访问属性
   * @descEN Enforce dot notation whenever possible in `<template>`
   * @see https://eslint.vuejs.org/rules/dot-notation.html
   */
  "vue/dot-notation": 0,
  /**
   * @desc 要求模板中使用 === / !==
   * @descEN Require the use of `===` and `!==` in `<template>`
   * @see https://eslint.vuejs.org/rules/eqeqeq.html
   */
  "vue/eqeqeq": 2,
  /**
   * @desc 要求模板中函数名与调用括号之间无空格
   * @descEN Require or disallow spacing between function identifiers and their invocations in `<template>`
   * @see https://eslint.vuejs.org/rules/func-call-spacing.html
   */
  "vue/func-call-spacing": 2,
  /**
   * @desc 要求模板中对象键值对空格一致
   * @descEN Enforce consistent spacing between keys and values in object literal properties in `<template>`
   * @see https://eslint.vuejs.org/rules/key-spacing.html
   */
  "vue/key-spacing": 2,
  /**
   * @desc 要求模板中关键字前后空格一致
   * @descEN Enforce consistent spacing before and after keywords in `<template>`
   * @see https://eslint.vuejs.org/rules/keyword-spacing.html
   */
  "vue/keyword-spacing": 2,
  /**
   * @desc 要求模板中三元表达式换行风格一致
   * @descEN Enforce newlines between operands of ternary expressions in `<template>`
   * @see https://eslint.vuejs.org/rules/multiline-ternary.html
   */
  "vue/multiline-ternary": [2, "always-multiline"],
  /**
   * @desc 禁止在模板中使用 console
   * @descEN Disallow the use of `console` in `<template>`
   * @see https://eslint.vuejs.org/rules/no-console.html
   */
  "vue/no-console": 0,
  /**
   * @desc 禁止模板中的空解构模式
   * @descEN Disallow empty destructuring patterns in `<template>`
   * @see https://eslint.vuejs.org/rules/no-empty-pattern.html
   */
  "vue/no-empty-pattern": 2,
  /**
   * @desc 禁止模板中使用隐式类型转换简写
   * @descEN Disallow shorthand type conversions in `<template>`
   * @see https://eslint.vuejs.org/rules/no-implicit-coercion.html
   */
  "vue/no-implicit-coercion": [
    2,
    {
      allow: ["!!"],
    },
  ],
  /**
   * @desc 禁止模板中出现丢失精度的数字字面量
   * @descEN Disallow literal numbers that lose precision in `<template>`
   * @see https://eslint.vuejs.org/rules/no-loss-of-precision.html
   */
  "vue/no-loss-of-precision": 2,
  /**
   * @desc 禁止模板中的取反条件
   * @descEN Disallow negated conditions in `<template>`
   * @see https://eslint.vuejs.org/rules/no-negated-condition.html
   */
  "vue/no-negated-condition": 0,
  /**
   * @desc 禁止模板中出现指定语法
   * @descEN Disallow specified syntax in `<template>`
   * @see https://eslint.vuejs.org/rules/no-restricted-syntax.html
   */
  "vue/no-restricted-syntax": 0,
  /**
   * @desc 禁止模板中的稀疏数组
   * @descEN Disallow sparse arrays in `<template>`
   * @see https://eslint.vuejs.org/rules/no-sparse-arrays.html
   */
  "vue/no-sparse-arrays": 2,
  /**
   * @desc 禁止模板中不必要的字符串拼接
   * @descEN Disallow unnecessary concatenation of literals or template literals in `<template>`
   * @see https://eslint.vuejs.org/rules/no-useless-concat.html
   */
  "vue/no-useless-concat": 0,
  /**
   * @desc 要求模板中对象花括号内换行风格一致
   * @descEN Enforce consistent line breaks after opening and before closing braces in `<template>`
   * @see https://eslint.vuejs.org/rules/object-curly-newline.html
   * @see https://eslint.style/rules/list-style
   */
  "vue/object-curly-newline": 0,
  /**
   * @desc 要求模板中对象花括号内空格一致
   * @descEN Enforce consistent spacing inside braces in `<template>`
   * @see https://eslint.vuejs.org/rules/object-curly-spacing.html
   * @see https://eslint.style/rules/list-style
   */
  "vue/object-curly-spacing": 0,
  /**
   * @desc 要求模板中对象属性逐个换行
   * @descEN Enforce placing object properties on separate lines in `<template>`
   * @see https://eslint.vuejs.org/rules/object-property-newline.html
   * @see https://eslint.style/rules/list-style
   */
  "vue/object-property-newline": 0,
  /**
   * @desc 要求模板中使用对象简写语法
   * @descEN Require or disallow method and property shorthand syntax for object literals in `<template>`
   * @see https://eslint.vuejs.org/rules/object-shorthand.html
   */
  "vue/object-shorthand": 0,
  /**
   * @desc 要求模板中运算符换行风格一致
   * @descEN Enforce consistent linebreak style for operators in `<template>`
   * @see https://eslint.vuejs.org/rules/operator-linebreak.html
   */
  "vue/operator-linebreak": [
    2,
    "before",
    {
      overrides: { "?": "ignore", ":": "ignore" },
    },
  ],
  /**
   * @desc 要求模板中使用模板字面量替代字符串拼接
   * @descEN Require template literals instead of string concatenation in `<template>`
   * @see https://eslint.vuejs.org/rules/prefer-template.html
   */
  "vue/prefer-template": 0,
  /**
   * @desc 要求模板中小括号内空格一致
   * @descEN Enforce consistent spacing inside parentheses in `<template>`
   * @see https://eslint.vuejs.org/rules/space-in-parens.html
   */
  "vue/space-in-parens": 2,
  /**
   * @desc 要求模板中中缀运算符两侧空格一致
   * @descEN Require spacing around infix operators in `<template>`
   * @see https://eslint.vuejs.org/rules/space-infix-ops.html
   */
  "vue/space-infix-ops": 2,
  /**
   * @desc 要求模板中一元运算符前后空格一致
   * @descEN Enforce consistent spacing before or after unary operators in `<template>`
   * @see https://eslint.vuejs.org/rules/space-unary-ops.html
   */
  "vue/space-unary-ops": 2,
  /**
   * @desc 要求模板字符串花括号内空格一致
   * @descEN Require or disallow spacing around embedded expressions of template strings in `<template>`
   * @see https://eslint.vuejs.org/rules/template-curly-spacing.html
   */
  "vue/template-curly-spacing": 2,
};

export { rules };
export default rules;
