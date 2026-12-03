import {
  any,
  anyObject,
  bigint,
  bigintAllowEmpty,
  bigintNegative,
  bigintNegativeAllowEmpty,
  bigintPositive,
  bigintPositiveAllowEmpty,
  boolean,
  booleanAllowEmpty,
  empty,
  id,
  idAllowEmpty,
  int,
  intAllowEmpty,
  intNegative,
  intNegativeAllowEmpty,
  intPositive,
  intPositiveAllowEmpty,
  never,
  number,
  numberAllowEmpty,
  plainObject,
  propertyKey,
  string,
  stringAllowEmpty,
  stringEmpty,
  stringNoEmpty,
  symbol,
  unknown,
} from "@pawover/kit/zod";
import type { z } from "zod";

type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
// 相等时求值为 false，使断言以 @ts-expect-error 形式表达
type Different<X, Y> = Equal<X, Y> extends true ? false : true;

// @ts-expect-error — empty 的输出必须恰为 null | undefined
const emptyType: Different<z.infer<typeof empty>, null | undefined> = true;

// @ts-expect-error — string 的输出必须恰为 string
const stringType: Different<z.infer<typeof string>, string> = true;

// @ts-expect-error — stringEmpty 的输出必须恰为 "" | null | undefined
const stringEmptyType: Different<z.infer<typeof stringEmpty>, "" | null | undefined> = true;

// @ts-expect-error — stringNoEmpty 的输出必须恰为 string
const stringNoEmptyType: Different<z.infer<typeof stringNoEmpty>, string> = true;

// @ts-expect-error — stringAllowEmpty 的输出必须恰为 string | null | undefined
const stringAllowEmptyType: Different<z.infer<typeof stringAllowEmpty>, string | null | undefined> = true;

// @ts-expect-error — number 的输出必须恰为 number
const numberType: Different<z.infer<typeof number>, number> = true;

// @ts-expect-error — numberAllowEmpty 的输出必须恰为 number | null | undefined
const numberAllowEmptyType: Different<z.infer<typeof numberAllowEmpty>, number | null | undefined> = true;

// @ts-expect-error — int 的输出必须恰为 number
const intType: Different<z.infer<typeof int>, number> = true;

// @ts-expect-error — intAllowEmpty 的输出必须恰为 number | null | undefined
const intAllowEmptyType: Different<z.infer<typeof intAllowEmpty>, number | null | undefined> = true;

// @ts-expect-error — intPositive 的输出必须恰为 number
const intPositiveType: Different<z.infer<typeof intPositive>, number> = true;

// @ts-expect-error — intPositiveAllowEmpty 的输出必须恰为 number | null | undefined
const intPositiveAllowEmptyType: Different<z.infer<typeof intPositiveAllowEmpty>, number | null | undefined> = true;

// @ts-expect-error — intNegative 的输出必须恰为 number
const intNegativeType: Different<z.infer<typeof intNegative>, number> = true;

// @ts-expect-error — intNegativeAllowEmpty 的输出必须恰为 number | null | undefined
const intNegativeAllowEmptyType: Different<z.infer<typeof intNegativeAllowEmpty>, number | null | undefined> = true;

// @ts-expect-error — boolean 的输出必须恰为 boolean
const booleanType: Different<z.infer<typeof boolean>, boolean> = true;

// @ts-expect-error — booleanAllowEmpty 的输出必须恰为 boolean | null | undefined
const booleanAllowEmptyType: Different<z.infer<typeof booleanAllowEmpty>, boolean | null | undefined> = true;

// @ts-expect-error — bigint 的输出必须恰为 bigint
const bigintType: Different<z.infer<typeof bigint>, bigint> = true;

// @ts-expect-error — bigintAllowEmpty 的输出必须恰为 bigint | null | undefined
const bigintAllowEmptyType: Different<z.infer<typeof bigintAllowEmpty>, bigint | null | undefined> = true;

// @ts-expect-error — bigintPositive 的输出必须恰为 bigint
const bigintPositiveType: Different<z.infer<typeof bigintPositive>, bigint> = true;

// @ts-expect-error — bigintPositiveAllowEmpty 的输出必须恰为 bigint | null | undefined
const bigintPositiveAllowEmptyType: Different<z.infer<typeof bigintPositiveAllowEmpty>, bigint | null | undefined> = true;

// @ts-expect-error — bigintNegative 的输出必须恰为 bigint
const bigintNegativeType: Different<z.infer<typeof bigintNegative>, bigint> = true;

// @ts-expect-error — bigintNegativeAllowEmpty 的输出必须恰为 bigint | null | undefined
const bigintNegativeAllowEmptyType: Different<z.infer<typeof bigintNegativeAllowEmpty>, bigint | null | undefined> = true;

// @ts-expect-error — symbol 的输出必须恰为 symbol
const symbolType: Different<z.infer<typeof symbol>, symbol> = true;

// @ts-expect-error — any 的输出必须恰为 any（不得收窄为 unknown）
const anyType: Different<z.infer<typeof any>, any> = true;

// @ts-expect-error — unknown 的输出必须恰为 unknown（不得退化为 any）
const unknownType: Different<z.infer<typeof unknown>, unknown> = true;

// @ts-expect-error — never 的输出必须恰为 never
const neverType: Different<z.infer<typeof never>, never> = true;

// @ts-expect-error — propertyKey 的输出必须恰为 string | number | symbol
const propertyKeyType: Different<z.infer<typeof propertyKey>, string | number | symbol> = true;

// @ts-expect-error — anyObject 的输出必须恰为 Record<string | number | symbol, any>
const anyObjectType: Different<z.infer<typeof anyObject>, Record<string | number | symbol, any>> = true;

// @ts-expect-error — plainObject 的输出必须恰为 Record<string | number | symbol, unknown>
const plainObjectType: Different<z.infer<typeof plainObject>, Record<string | number | symbol, unknown>> = true;

// @ts-expect-error — id 的输出必须恰为 string | number
const idType: Different<z.infer<typeof id>, string | number> = true;

// @ts-expect-error — idAllowEmpty 的输出必须恰为 string | number | null | undefined
const idAllowEmptyType: Different<z.infer<typeof idAllowEmpty>, string | number | null | undefined> = true;
