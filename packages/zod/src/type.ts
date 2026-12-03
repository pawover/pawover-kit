import { z } from "zod";

/** 空 */
export const empty = z.union([
  z.null(),
  z.undefined(),
]);

/** 字符串 */
export const string = z.string();
/** 字符串-空 */
export const stringEmpty = z.literal("").nullish();
/** 字符串-非空 */
export const stringNoEmpty = string.min(1);
/** 字符串-可空 */
export const stringAllowEmpty = string.nullish();

/** 数字 */
export const number = z.number();
/** 数字-可空 */
export const numberAllowEmpty = number.nullish();
/** 安全整数（|n| ≤ 2^53−1） */
export const int = z.int();
/** 安全整数（|n| ≤ 2^53−1）-可空 */
export const intAllowEmpty = int.nullish();
/** 安全整数（|n| ≤ 2^53−1）-正整数和零 */
export const intPositive = int.nonnegative();
/** 安全整数（|n| ≤ 2^53−1）-正整数和零-可空 */
export const intPositiveAllowEmpty = intPositive.nullish();
/** 安全整数（|n| ≤ 2^53−1）-负整数和零 */
export const intNegative = int.nonpositive();
/** 安全整数（|n| ≤ 2^53−1）-负整数和零-可空 */
export const intNegativeAllowEmpty = intNegative.nullish();

/** 布尔值 */
export const boolean = z.boolean();
/** 布尔值-可空 */
export const booleanAllowEmpty = boolean.nullish();
/** BigInt 整数 */
export const bigint = z.bigint();
/** BigInt 整数-可空 */
export const bigintAllowEmpty = bigint.nullish();
/** BigInt 整数-正整数和零 */
export const bigintPositive = bigint.nonnegative();
/** BigInt 整数-正整数和零-可空 */
export const bigintPositiveAllowEmpty = bigintPositive.nullish();
/** BigInt 整数-负整数和零 */
export const bigintNegative = bigint.nonpositive();
/** BigInt 整数-负整数和零-可空 */
export const bigintNegativeAllowEmpty = bigintNegative.nullish();

/** 符号 */
export const symbol = z.symbol();

/** 任意值 */
export const any = z.any();

/** 未知值 */
export const unknown = z.unknown();

/** 永不匹配的值 */
export const never = z.never();

/** 属性键 */
export const propertyKey = z.union([string, number, symbol]);

/** 任意值对象 */
export const anyObject = z.record(propertyKey, any);

/** 未知值对象 */
export const plainObject = z.record(propertyKey, unknown);
