import { describe, expect, it } from "vitest";
import { number, numberAllowEmpty, int, intAllowEmpty, intPositive, intPositiveAllowEmpty, intNegative, intNegativeAllowEmpty } from "@pawover/kit/zod";

describe("number schema", () => {
  it("should parse a number", () => {
    expect(number.parse(42)).toBe(42);
  });

  it("should reject a string", () => {
    expect(() => number.parse("42")).toThrow();
  });

  it("should reject Infinity", () => {
    expect(() => number.parse(Infinity)).toThrow();
  });

  it("should reject NaN", () => {
    expect(() => number.parse(Number.NaN)).toThrow();
  });
});

describe("int schema", () => {
  it("should parse an integer", () => {
    expect(int.parse(42)).toBe(42);
  });

  it("should reject a float", () => {
    expect(() => int.parse(3.14)).toThrow();
  });

  it("should parse MAX_SAFE_INTEGER", () => {
    expect(int.parse(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
  });

  it("should parse -MAX_SAFE_INTEGER", () => {
    expect(int.parse(-Number.MAX_SAFE_INTEGER)).toBe(-Number.MAX_SAFE_INTEGER);
  });

  it("should reject 2 ** 53", () => {
    expect(() => int.parse(2 ** 53)).toThrow();
  });

  it("should reject -(2 ** 53)", () => {
    expect(() => int.parse(-(2 ** 53))).toThrow();
  });

  it("should reject 1e20", () => {
    expect(() => int.parse(1e20)).toThrow();
  });
});

describe("intPositive schema", () => {
  it("should parse a positive integer", () => {
    expect(intPositive.parse(1)).toBe(1);
  });

  it("should parse zero", () => {
    expect(intPositive.parse(0)).toBe(0);
  });

  it("should reject a negative integer", () => {
    expect(() => intPositive.parse(-1)).toThrow();
  });

  it("should parse MAX_SAFE_INTEGER", () => {
    expect(intPositive.parse(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
  });

  it("should reject 2 ** 53", () => {
    expect(() => intPositive.parse(2 ** 53)).toThrow();
  });
});

describe("intNegative schema", () => {
  it("should parse a negative integer", () => {
    expect(intNegative.parse(-1)).toBe(-1);
  });

  it("should parse zero", () => {
    expect(intNegative.parse(0)).toBe(0);
  });

  it("should reject a positive integer", () => {
    expect(() => intNegative.parse(1)).toThrow();
  });

  it("should parse -MAX_SAFE_INTEGER", () => {
    expect(intNegative.parse(-Number.MAX_SAFE_INTEGER)).toBe(-Number.MAX_SAFE_INTEGER);
  });

  it("should reject -(2 ** 53)", () => {
    expect(() => intNegative.parse(-(2 ** 53))).toThrow();
  });
});

describe("numberAllowEmpty schema", () => {
  it("should parse a number", () => {
    expect(numberAllowEmpty.parse(42)).toBe(42);
  });

  it("should parse null", () => {
    expect(numberAllowEmpty.parse(null)).toBeNull();
  });

  it("should parse undefined", () => {
    expect(numberAllowEmpty.parse(undefined)).toBeUndefined();
  });
});

describe("intAllowEmpty schema", () => {
  it("should parse an integer", () => {
    expect(intAllowEmpty.parse(42)).toBe(42);
  });

  it("should parse null", () => {
    expect(intAllowEmpty.parse(null)).toBeNull();
  });
});

describe("intPositiveAllowEmpty schema", () => {
  it("should parse a positive integer", () => {
    expect(intPositiveAllowEmpty.parse(1)).toBe(1);
  });

  it("should parse null", () => {
    expect(intPositiveAllowEmpty.parse(null)).toBeNull();
  });
});

describe("intNegativeAllowEmpty schema", () => {
  it("should parse a negative integer", () => {
    expect(intNegativeAllowEmpty.parse(-1)).toBe(-1);
  });

  it("should parse null", () => {
    expect(intNegativeAllowEmpty.parse(null)).toBeNull();
  });
});
