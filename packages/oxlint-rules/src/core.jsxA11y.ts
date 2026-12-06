import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `jsxA11y` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `jsx-a11y` 插件全部 36 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const jsxA11yRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 要求所有需要替代文本的元素提供可供屏幕阅读器理解的信息
   * @descEN Enforce that all elements that require alternative text have meaningful information to relay back to the end user.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/alt-text
   */
  "jsx_a11y/alt-text": 2,
  /**
   * @desc 要求锚元素有内容且对屏幕阅读器可访问
   * @descEN Enforce that anchors have content and that the content is accessible to screen readers. Accessible means that it is not hidden using the aria-hidden prop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/anchor-has-content
   */
  "jsx_a11y/anchor-has-content": 2,
  /**
   * @desc 要求 a 元素使用有效的 href，正确表示超链接
   * @descEN The HTML <a> element, with a valid href attribute, is formally defined as representing a hyperlink. That is, a link between one HTML document and another, or between one location inside an HTML document and another location inside the same document.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/anchor-is-valid
   */
  "jsx_a11y/anchor-is-valid": 2,
  /**
   * @desc 要求使用 aria-activedescendant 的元素可被 Tab 聚焦
   * @descEN Enforce elements with aria-activedescendant are tabbable.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/aria-activedescendant-has-tabindex
   */
  "jsx_a11y/aria-activedescendant-has-tabindex": 2,
  /**
   * @desc 禁止元素使用无效的 ARIA 属性
   * @descEN Enforces that elements do not use invalid ARIA attributes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/aria-props
   */
  "jsx_a11y/aria-props": 2,
  /**
   * @desc 禁止元素使用无效的 ARIA 状态与属性值
   * @descEN Enforces that elements do not use invalid ARIA state and property values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/aria-proptypes
   */
  "jsx_a11y/aria-proptypes": 2,
  /**
   * @desc 要求 ARIA role 为有效且非抽象的角色
   * @descEN Elements with ARIA roles must use a valid, non-abstract ARIA role. A reference to role definitions can be found at WAI-ARIA site.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/aria-role
   */
  "jsx_a11y/aria-role": 2,
  /**
   * @desc 禁止保留 DOM 元素携带 ARIA 角色、状态或属性
   * @descEN Enforces that reserved DOM elements do not contain ARIA roles, states, or properties.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/aria-unsupported-elements
   */
  "jsx_a11y/aria-unsupported-elements": 2,
  /**
   * @desc 要求 autocomplete 属性值合法
   * @descEN Enforces that an element's autocomplete attribute must be a valid value.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/autocomplete-valid
   */
  "jsx_a11y/autocomplete-valid": 2,
  /**
   * @desc 要求 onClick 同时配备 onKeyUp、onKeyDown 或 onKeyPress
   * @descEN Enforce onClick is accompanied by at least one of the following: onKeyUp, onKeyDown, onKeyPress.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/click-events-have-key-events
   */
  "jsx_a11y/click-events-have-key-events": 2,
  /**
   * @desc 要求交互控件具有文本标签
   * @descEN Enforce that a control (an interactive element) has a text label.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/control-has-associated-label
   */
  "jsx_a11y/control-has-associated-label": 2,
  /**
   * @desc 要求标题元素有内容且对屏幕阅读器可访问
   * @descEN Enforce that heading elements (h1, h2, etc.) have content and that the content is accessible to screen readers. Accessible means that it is not hidden using the aria-hidden prop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/heading-has-content
   */
  "jsx_a11y/heading-has-content": 2,
  /**
   * @desc 要求每个 HTML 文档声明 lang 属性
   * @descEN Ensures that every HTML document has a lang attribute.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/html-has-lang
   */
  "jsx_a11y/html-has-lang": 2,
  /**
   * @desc 要求 iframe 元素带有 title 属性
   * @descEN Enforce iframe elements have a title attribute.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/iframe-has-title
   */
  "jsx_a11y/iframe-has-title": 2,
  /**
   * @desc 禁止 img 的 alt 中出现 image、picture、photo 等冗余词
   * @descEN Enforce that img alt attributes do not contain redundant words like "image", "picture", or "photo".
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/img-redundant-alt
   */
  "jsx_a11y/img-redundant-alt": 2,
  /**
   * @desc 要求带交互角色与交互处理器的元素可被聚焦
   * @descEN Enforce that elements with interactive roles and interaction handlers (mouse or key press) must be focusable.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/interactive-supports-focus
   */
  "jsx_a11y/interactive-supports-focus": 2,
  /**
   * @desc 要求 label 同时具有文本标签与关联控件
   * @descEN Enforce that a label tag has a text label and an associated control.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/label-has-associated-control
   */
  "jsx_a11y/label-has-associated-control": 2,
  /**
   * @desc 要求 html 元素的 lang 属性为合法的 IETF BCP 47 语言标签
   * @descEN The lang prop on the <html> element must be a valid IETF BCP 47 language tag.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/lang
   */
  "jsx_a11y/lang": 2,
  /**
   * @desc 要求 audio 与 video 元素提供字幕 track
   * @descEN Checks if <audio> and <video> elements have a <track> element for captions. This ensures media content is accessible to all users, including those with hearing impairments.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/media-has-caption
   */
  "jsx_a11y/media-has-caption": 2,
  /**
   * @desc 要求 onMouseOver 与 onMouseOut 同时配备 onFocus 与 onBlur
   * @descEN Enforce onMouseOver/onMouseOut are accompanied by onFocus/onBlur.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/mouse-events-have-key-events
   */
  "jsx_a11y/mouse-events-have-key-events": 2,
  /**
   * @desc 禁止使用 accessKey 属性，避免与屏幕阅读器快捷键冲突
   * @descEN Enforces that the accessKey prop is not used on any element to avoid complications with keyboard commands used by a screen reader.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-access-key
   */
  "jsx_a11y/no-access-key": 2,
  /**
   * @desc 禁止在可聚焦元素上设置 aria-hidden="true"
   * @descEN Enforces that aria-hidden="true" is not set on focusable elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-aria-hidden-on-focusable
   */
  "jsx_a11y/no-aria-hidden-on-focusable": 2,
  /**
   * @desc 禁止在元素上使用 autoFocus 属性
   * @descEN Enforce that autoFocus prop is not used on elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-autofocus
   */
  "jsx_a11y/no-autofocus": 2,
  /**
   * @desc 禁止使用分散注意力的元素
   * @descEN Enforces that no distracting elements are used.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-distracting-elements
   */
  "jsx_a11y/no-distracting-elements": 2,
  /**
   * @desc 禁止给交互式 HTML 元素赋予非交互角色
   * @descEN Interactive HTML elements indicate controls in the user interface. Interactive elements include <a href>, <button>, <input>, <select>, <textarea>.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-interactive-element-to-noninteractive-role
   */
  "jsx_a11y/no-interactive-element-to-noninteractive-role": 2,
  /**
   * @desc 禁止给非交互元素或非交互 ARIA 角色绑定鼠标与键盘事件
   * @descEN Prevents non-interactive HTML elements and elements with non-interactive ARIA roles from being assigned mouse or keyboard event handlers.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-noninteractive-element-interactions
   */
  "jsx_a11y/no-noninteractive-element-interactions": 2,
  /**
   * @desc 禁止给非交互式 HTML 元素赋予交互角色
   * @descEN Non-interactive HTML elements indicate content and containers in the user interface. Non-interactive elements include <main>, <area>, <h1> (through <h6>), <p>, <img>, <li>, <ul>, and <ol>.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-noninteractive-element-to-interactive-role
   */
  "jsx_a11y/no-noninteractive-element-to-interactive-role": 2,
  /**
   * @desc 检查非交互元素是否设置了使其可键盘聚焦的 tabIndex
   * @descEN This rule checks that non-interactive elements don't have a tabIndex which would make them interactive via keyboard navigation.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-noninteractive-tabindex
   */
  "jsx_a11y/no-noninteractive-tabindex": 2,
  /**
   * @desc 禁止声明与元素隐式角色相同的多余 role
   * @descEN Enforces that code does not include a redundant role property, in the case that it's identical to the implicit role property of the element type.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-redundant-roles
   */
  "jsx_a11y/no-redundant-roles": 2,
  /**
   * @desc 要求带事件处理器的静态 HTML 元素具备合适的 ARIA 角色
   * @descEN Enforces that static HTML elements with event handlers must have appropriate ARIA roles.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-static-element-interactions
   */
  "jsx_a11y/no-static-element-interactions": 2,
  /**
   * @desc 要求使用语义化 HTML 标签而非 role 属性
   * @descEN Enforces using semantic HTML tags over role attribute.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/prefer-tag-over-role
   */
  "jsx_a11y/prefer-tag-over-role": 2,
  /**
   * @desc 要求带 ARIA 角色的元素具备该角色的全部必需属性
   * @descEN Enforces that elements with ARIA roles must have all required attributes for that role.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/role-has-required-aria-props
   */
  "jsx_a11y/role-has-required-aria-props": 2,
  /**
   * @desc 要求元素只使用其角色支持的 aria-* 属性
   * @descEN Enforce that elements with explicit or implicit roles defined contain only aria-* properties supported by that role. Many ARIA attributes (states and properties) can only be used on elements with particular roles. Some elements have implicit roles, such as <a href="#" />, which will resolve to role="link".
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/role-supports-aria-props
   */
  "jsx_a11y/role-supports-aria-props": 2,
  /**
   * @desc 要求 scope 属性只用于 th 元素
   * @descEN The scope prop should be used only on <th> elements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/scope
   */
  "jsx_a11y/scope": 2,
  /**
   * @desc 禁止 JSX 中为 tabIndex 使用正值
   * @descEN Enforces that positive values for the tabIndex attribute are not used in JSX.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/tabindex-no-positive
   */
  "jsx_a11y/tabindex-no-positive": 2,
  // Restriction
  /**
   * @desc 检查锚链接文本中含义模糊的词语
   * @descEN Inspects anchor link text for the use of ambiguous words.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/anchor-ambiguous-text
   */
  "jsx_a11y/anchor-ambiguous-text": 0,
};
