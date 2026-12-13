import type { BigNumber, MathExpression, MathJsInstance, Matrix } from "mathjs";
import { StringUtil } from "../string";
import { TypeUtil } from "../type";

/** 与 `Intl.NumberFormat` 的小数位上限保持一致；与 `currencyUtil.ts` 的 `MAX_FRACTION_DIGITS` 同值，改动需同步 */
const MAX_PRECISION = 20;

function normalizePrecision (value: number | undefined, fallback: number): number {
  if (value === undefined || Number.isNaN(value)) {
    return fallback;
  }

  return Math.min(Math.max(Math.trunc(value), 0), MAX_PRECISION);
}

const NUMERIC_STRING_REGEX = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

/**
 * 数学工具类
 * - 基于 [`mathjs`](https://mathjs.org)
 */
export class MathUtil {
  /**
   * 将任意类型的值转换为 `math.bignumber`
   * - 数字与纯数值字符串直接交给 `bignumber`，避免科学计数法被 `StringUtil.toNumber` 剥掉量级
   * - 字符串先去掉首尾空白再匹配，带空白的科学计数法同样保真
   * - 含货币符号、千分位等脏文本仍先经 `StringUtil.toNumber` 抽数
   *
   * @param mathJsInstance mathJs 实例
   * @param value 任意类型的值
   * @param fallback 回退值
   * @returns 转换后的 BigNumber
   * @example
   * ```ts
   * import { create, all } from "mathjs";
   * const math = create(all);
   * MathUtil.toBignumber(math, "0.1");
   * MathUtil.toBignumber(math, "1e-7");
   * MathUtil.toBignumber(math, " 1e-7 ");
   * MathUtil.toBignumber(math, "$1,234.56");
   * ```
   */
  static toBignumber (mathJsInstance: MathJsInstance, value: unknown, fallback?: BigNumber | undefined): BigNumber {
    const errorValue = fallback ?? mathJsInstance.bignumber(0);

    if (TypeUtil.isFalsyLike(value) || TypeUtil.isInfinityLike(value)) {
      return errorValue;
    }

    try {
      if (typeof value === "number") {
        return mathJsInstance.bignumber(value);
      }

      if (TypeUtil.isString(value)) {
        const trimmed = value.trim();

        if (NUMERIC_STRING_REGEX.test(trimmed)) {
          return mathJsInstance.bignumber(trimmed);
        }
      }

      return mathJsInstance.bignumber(StringUtil.toNumber(`${value}`));
    } catch (error) {
      return errorValue;
    }
  }

  /**
   * 将有限数值或纯数值字符串转换为 `math.bignumber`，无法解析时返回 `null`
   * - 只接受有限 `number` 与 `trim` 后匹配数值格式的字符串，两者直接交给 `bignumber`
   * - 不从不合规文本抽数，`"$1,234.56"`、`"abc-123"` 返回 `null`
   *
   * @param mathJsInstance mathJs 实例
   * @param value 待转换的值
   * @returns 转换后的 BigNumber；无法解析时返回 `null`
   * @example
   * ```ts
   * import { create, all } from "mathjs";
   * const math = create(all);
   * MathUtil.toBignumberOrNull(math, "0.1"); // BigNumber(0.1)
   * MathUtil.toBignumberOrNull(math, "0"); // BigNumber(0)
   * MathUtil.toBignumberOrNull(math, "abc"); // null
   * ```
   */
  static toBignumberOrNull (mathJsInstance: MathJsInstance, value: unknown): BigNumber | null {
    try {
      if (typeof value === "number") {
        if (!Number.isFinite(value)) {
          return null;
        }

        return mathJsInstance.bignumber(value);
      }

      if (typeof value === "string") {
        const trimmed = value.trim();

        if (!NUMERIC_STRING_REGEX.test(trimmed)) {
          return null;
        }

        return mathJsInstance.bignumber(trimmed);
      }
    } catch {
      return null;
    }

    return null;
  }

  /**
   * 将任意类型的值转换为十进制数字字符串
   *
   * @param mathJsInstance mathJs 实例
   * @param value 任意类型的值
   * @param precision 精度
   * @param isFormat 是否格式化为字符串
   * @returns 格式化后的字符串或 BigNumber
   * @example
   * ```ts
   * // 重载 1: isFormat = true (默认)
   * MathUtil.toDecimal(math, 0.12345, 2); // "0.12"
   *
   * // 重载 2: isFormat = false
   * MathUtil.toDecimal(math, 0.12345, 2, false); // BigNumber(0.12345)
   * ```
   */
  static toDecimal (mathJsInstance: MathJsInstance, value: unknown, precision?: number | undefined, isFormat?: true | undefined,): string;
  static toDecimal (mathJsInstance: MathJsInstance, value: unknown, precision?: number | undefined, isFormat?: false | undefined,): BigNumber;
  static toDecimal (mathJsInstance: MathJsInstance, value: unknown, precision?: number | undefined, isFormat = true): string | BigNumber {
    const bigNumber = MathUtil.toBignumber(mathJsInstance, value);

    return isFormat
      ? mathJsInstance.format(bigNumber, { notation: "fixed", precision: precision! })
      : bigNumber;
  }

  /**
   * 数学表达式求值
   *
   * ⚠️ 安全警告：mathjs `evaluate` 存在已知的沙箱逃逸向量，**仅限可信输入**（硬编码表达式或受控参数），
   * 切勿直接用于用户提供的表达式。
   *
   * @param mathJsInstance mathJs 实例
   * @param expr 表达式
   * @param scope 键值映射
   * @returns 计算结果的字符串表示
   * @example
   * ```ts
   * MathUtil.toEvaluate(math, "a + b", { a: 1, b: 2 }); // "3"
   * ```
   */
  static toEvaluate (mathJsInstance: MathJsInstance, expr: MathExpression | Matrix, scope?: Record<string, BigNumber> | undefined): string {
    const evaluateValue = `${mathJsInstance.evaluate(expr, scope || {})}`;

    return mathJsInstance.format(MathUtil.toBignumber(mathJsInstance, evaluateValue), { notation: "fixed" });
  }

  /**
   * 将小数转换为百分数
   * - 计算 `Number((value * 100).toFixed(precision))`，消除浮点尾巴
   * - `null` / `undefined` / `NaN` / `±Infinity` 返回 `null`
   *
   * @param value 待换算的小数
   * @param precision 结果小数位数，默认 `4`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值
   * @returns 百分数；空值返回 `null`
   * @example
   * ```ts
   * MathUtil.toPercent(0.25); // 25
   * MathUtil.toPercent(0.123456); // 12.3456
   * MathUtil.toPercent(0.12345678, 6); // 12.345678
   * MathUtil.toPercent(null); // null
   * ```
   */
  static toPercent (value: number | null | undefined, precision = 4): number | null {
    if (!TypeUtil.isFiniteNumber(value)) {
      return null;
    }

    return Number((value * 100).toFixed(normalizePrecision(precision, 4)));
  }

  /**
   * 将百分数转换为小数
   * - 计算 `Number((value / 100).toFixed(precision))`，消除浮点尾巴
   * - `null` / `undefined` / `NaN` / `±Infinity` 返回 `null`
   *
   * @param value 待换算的百分数
   * @param precision 结果小数位数，默认 `6`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值
   * @returns 小数；空值返回 `null`
   * @example
   * ```ts
   * MathUtil.fromPercent(25); // 0.25
   * MathUtil.fromPercent(33.3333); // 0.333333
   * MathUtil.fromPercent(33.3333333, 4); // 0.3333
   * MathUtil.fromPercent(null); // null
   * ```
   */
  static fromPercent (value: number | null | undefined, precision = 6): number | null {
    if (!TypeUtil.isFiniteNumber(value)) {
      return null;
    }

    return Number((value / 100).toFixed(normalizePrecision(precision, 6)));
  }
}
