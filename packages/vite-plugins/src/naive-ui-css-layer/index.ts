import { DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE } from "../css-layer-order/constants";

const DEFAULT_LAYER_NAME = "vendor";
const DEFAULT_SELECTOR = "style[cssr-id]";

/** 前导空白与注释不参与判定，否则重复写入会层层嵌套 */
const LEADING_TRIVIA_PATTERN = /^(?:\s+|\/\*[\s\S]*?\*\/)+/;

let currentLayerName = DEFAULT_LAYER_NAME;
let currentSelector = DEFAULT_SELECTOR;
let currentAttribute = DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE;
let layerBlockPattern = createLayerBlockPattern(DEFAULT_LAYER_NAME);
let nativeTextContent: PropertyDescriptor | null = null;

/** 标记落在 document 上：同一页面即使重复安装或模块被多次加载，自检流程也只注册一次 */
const OBSERVER_STARTED_FLAG: unique symbol = Symbol.for("pawover:naive-ui-css-layer:observer-started");

interface DocumentWithObserverFlag extends Document {
  [OBSERVER_STARTED_FLAG]?: true;
}

/**
 * 样式分层运行时插件配置
 *
 * @example
 * ```ts
 * const options: NaiveUiCssLayerOptions = {
 *   layerName: "vendor",
 *   dev: true,
 * };
 * ```
 */
export interface NaiveUiCssLayerOptions {
  /** 包裹样式的 `@layer` 名称，默认 `"vendor"` */
  layerName?: string;
  /** 标记层序声明 `<style>` 的属性名，默认 `"data-css-layer-order"` */
  attribute?: string;
  /** 目标样式选择器，默认 `"style[cssr-id]"` */
  selector?: string;
  /** 是否开启开发期自检告警，默认 `false` */
  dev?: boolean;
  /** 插件安装顺序，默认 `0`，仅 `createNaiveUiCssLayerPlugin` 使用 */
  sort?: number;
}

/**
 * 宿主插件表可接受的最小插件形状，不依赖任何框架类型
 *
 * 本包插件对象可赋给该形状；反向不成立，宿主插件类型可能要求更多字段。
 *
 * @example
 * ```ts
 * const plugin: UserPluginLike = { sort: 0, install: () => {} };
 * ```
 */
export interface UserPluginLike {
  /** 加载顺序 */
  sort?: number | undefined;
  /** 安装入口：接收宿主实例，可异步 */
  install?: ((app: unknown) => void | Promise<void>) | undefined;
}

/**
 * 样式分层运行时插件
 *
 * @example
 * ```ts
 * const plugin: NaiveUiCssLayerPlugin = { sort: 0, install: () => {} };
 * ```
 */
export interface NaiveUiCssLayerPlugin extends UserPluginLike {
  /** 加载顺序 */
  sort: number;
  /** 安装入口：同步完成 DOM 补丁 */
  install: () => void;
}

function escapeRegExp (value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createLayerBlockPattern (layerName: string): RegExp {
  return new RegExp(`^@layer\\s+${escapeRegExp(layerName)}\\s*\\{`);
}

function stripLeadingTrivia (value: string): string {
  return value.replace(LEADING_TRIVIA_PATTERN, "");
}

function isLayered (value: string): boolean {
  return layerBlockPattern.test(stripLeadingTrivia(value));
}

function isBlank (value: string): boolean {
  return stripLeadingTrivia(value) === "";
}

function wrap (value: string): string {
  return `@layer ${currentLayerName} {\n${value}\n}`;
}

/**
 * 从 `HTMLStyleElement.prototype` 的父级开始找：重装时本原型上已有自己的 patch，取到它会形成层层包裹。
 * 生效的 `textContent` 未必属于 `Node.prototype`，需沿原型链查找。
 */
function findTextContentDescriptor (): PropertyDescriptor | undefined {
  let proto: object | null = Object.getPrototypeOf(HTMLStyleElement.prototype);

  while (proto !== null) {
    const descriptor = Object.getOwnPropertyDescriptor(proto, "textContent");

    if (descriptor !== undefined) {
      return descriptor;
    }

    proto = Object.getPrototypeOf(proto);
  }

  return undefined;
}

function isStyleSheet (node: Node): boolean {
  if (node instanceof HTMLStyleElement) {
    return true;
  }

  return node instanceof HTMLLinkElement && node.rel === "stylesheet";
}

/** `Function.prototype.call` 会丢掉原型方法的泛型返回，实际返回的始终是插入的 node */
function insertNode<T extends Node> (parent: Node, node: T, child: Node | null): T {
  return Node.prototype.insertBefore.call(parent, node, child) as T;
}

/**
 * 用模块级稳定函数标识补丁：`document.head.insertBefore` 可能被其它代码改写，按属性存在性判断会漏掉补丁已被移除的情况。
 * 有些样式库以 head 内首个 style/link 为锚点插入，会把样式排到层序声明之前。
 */
function insertBeforeCssLayerOrder<T extends Node> (this: HTMLElement, node: T, child: Node | null): T {
  const orderStyle = this.querySelector<HTMLStyleElement>(`style[${currentAttribute}]`);

  if (orderStyle === null || child !== orderStyle || !isStyleSheet(node)) {
    return insertNode(this, node, child);
  }

  return insertNode(this, node, orderStyle.nextSibling);
}

function keepCssLayerOrderFirst (): void {
  const orderStyle = document.head.querySelector<HTMLStyleElement>(`style[${currentAttribute}]`);

  if (orderStyle === null) {
    return;
  }

  if (document.head.firstElementChild !== orderStyle) {
    document.head.prepend(orderStyle);
  }

  if (document.head.insertBefore !== insertBeforeCssLayerOrder) {
    document.head.insertBefore = insertBeforeCssLayerOrder;
  }
}

function collectUnlayered (): HTMLStyleElement[] {
  const unlayered: HTMLStyleElement[] = [];

  for (const style of Array.from(document.querySelectorAll<HTMLStyleElement>(currentSelector))) {
    const value = style.textContent ?? "";

    if (!isBlank(value) && !isLayered(value)) {
      unlayered.push(style);
    }
  }

  return unlayered;
}

function backfill (): void {
  for (const style of collectUnlayered()) {
    style.textContent = style.textContent ?? "";
  }
}

/** 跨源样式表读取 `cssRules` 会抛错，自检本身不能因此中断 */
function countSheetRules (style: HTMLStyleElement): number {
  try {
    return style.sheet?.cssRules.length ?? 0;
  } catch {
    return 0;
  }
}

function listBrokenStyles (): string[] {
  const broken: string[] = [];

  for (const style of Array.from(document.querySelectorAll<HTMLStyleElement>(currentSelector))) {
    const id = style.getAttribute("cssr-id") ?? "";
    const value = style.textContent ?? "";

    if (!isBlank(value)) {
      if (!isLayered(value)) {
        broken.push(`${id}: 内容未包进 @layer ${currentLayerName}`);
      }

      continue;
    }

    // 规则已进样式表却读不到内容，说明写入绕开了 textContent setter
    if (countSheetRules(style) > 0) {
      broken.push(`${id}: 规则未经 textContent 写入`);
    }
  }

  return broken;
}

function verifyWrappedStyles (): void {
  const broken = listBrokenStyles();

  if (broken.length > 0) {
    console.warn(`[naive-ui-css-layer] 样式包裹失效，utility 将无法覆盖：\n${broken.join("\n")}`);
  }
}

/** 一旦有样式表排在层序声明之前并声明了目标层，层序就会反转 */
function verifyCssLayerOrder (): void {
  const children = Array.from(document.head.children);
  const orderIndex = children.findIndex((element) => element.hasAttribute(currentAttribute));

  if (orderIndex === -1) {
    console.warn("[naive-ui-css-layer] 未找到层序声明 style，utility 覆盖会失效");

    return;
  }

  const hasStyleSheetBefore = children.slice(0, orderIndex).some((element) => isStyleSheet(element));

  if (hasStyleSheetBefore) {
    console.warn(`[naive-ui-css-layer] 层序声明之前已有样式表，${currentLayerName} 层可能排到更早的层之前`);
  }
}

/** 安装时组件尚未挂载，没有可检查的样本；首个目标样式落盘后才判定一次 */
function verifyOnFirstCssrStyle (): void {
  const target = document as DocumentWithObserverFlag;

  if (target[OBSERVER_STARTED_FLAG] === true) {
    return;
  }

  target[OBSERVER_STARTED_FLAG] = true;

  const observer = new MutationObserver((records) => {
    const reached = records.some((record) => Array.from(record.addedNodes)
      .some((node) => node instanceof HTMLStyleElement && node.matches(currentSelector)));

    if (!reached) {
      return;
    }

    observer.disconnect();
    verifyCssLayerOrder();
    verifyWrappedStyles();
  });

  observer.observe(document.head, { childList: true });
}

/** 包裹必须在赋值时完成：css-render 只在 textContent 赋值处写入，且赋值早于元素插入，避免出现未分层的一帧 */
function wrapTextContent (this: HTMLStyleElement, value: string | null): void {
  if (typeof value !== "string" || !this.matches(currentSelector) || isBlank(value) || isLayered(value)) {
    nativeTextContent?.set?.call(this, value);

    return;
  }

  nativeTextContent?.set?.call(this, wrap(value));
}

function ensureTextContentPatch (): boolean {
  const own = Object.getOwnPropertyDescriptor(HTMLStyleElement.prototype, "textContent");

  if (own?.set === wrapTextContent) {
    return true;
  }

  const native = findTextContentDescriptor();

  if (native === undefined || native.get === undefined || native.set === undefined) {
    return false;
  }

  nativeTextContent = native;

  Object.defineProperty(HTMLStyleElement.prototype, "textContent", {
    configurable: true,
    enumerable: native.enumerable ?? false,
    get: native.get,
    set: wrapTextContent,
  });

  return true;
}

/**
 * 安装样式分层运行时：把匹配选择器的样式内容包进指定 `@layer`，并保持层序声明在 `head` 首位
 *
 * 重复调用不叠加包裹；非 DOM 环境直接返回。
 *
 * @param options 运行时配置
 * @returns 无返回值
 *
 * @example
 * ```ts
 * installNaiveUiCssLayer({ layerName: "vendor", dev: true });
 * ```
 */
export function installNaiveUiCssLayer (options: NaiveUiCssLayerOptions = {}): void {
  if (typeof document === "undefined") {
    return;
  }

  currentLayerName = options.layerName ?? DEFAULT_LAYER_NAME;
  currentSelector = options.selector ?? DEFAULT_SELECTOR;
  currentAttribute = options.attribute ?? DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE;
  layerBlockPattern = createLayerBlockPattern(currentLayerName);

  keepCssLayerOrderFirst();

  if (!ensureTextContentPatch()) {
    if (options.dev === true) {
      console.warn(`[naive-ui-css-layer] 未找到 textContent 访问器，样式不会被包进 @layer ${currentLayerName}`);
    }

    return;
  }

  backfill();

  if (options.dev === true) {
    verifyOnFirstCssrStyle();
  }
}

/**
 * 创建样式分层运行时插件对象，可直接交给宿主插件表按 `sort` 顺序安装
 *
 * @param options 运行时配置
 * @returns 带 `sort` 与 `install` 的插件对象
 *
 * @example
 * ```ts
 * const plugin = createNaiveUiCssLayerPlugin({ dev: true });
 * plugin.install();
 * ```
 */
export function createNaiveUiCssLayerPlugin (options: NaiveUiCssLayerOptions = {}): NaiveUiCssLayerPlugin {
  return {
    sort: options.sort ?? 0,
    install (): void {
      installNaiveUiCssLayer(options);
    },
  };
}
