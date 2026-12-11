import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = new URL("../../../", import.meta.url);

const PUBLIC_API_FILES = [
  "packages/hooks/src/alova-react/index.ts",
  "packages/hooks/src/alova-react/useAlovaRequest.ts",
  "packages/hooks/src/alova-react/useAlovaWatcher.ts",
  "packages/hooks/src/alova-react/useAlovaPagination.ts",
  "packages/hooks/src/alova-vue/index.ts",
  "packages/hooks/src/alova-vue/useAlovaRequest.ts",
  "packages/hooks/src/alova-vue/useAlovaWatcher.ts",
  "packages/hooks/src/alova-vue/useAlovaPagination.ts",
  "packages/hooks/src/alova/types.ts",
  "packages/hooks/src/alova/hookOptions.ts",
  "packages/hooks/src/alova/pagination/types.ts",
  "packages/hooks/src/alova/generation/index.ts",
  "packages/hooks/src/alova/generation/types.ts",
  "packages/hooks/src/alova/generation/createRequestGeneration.ts",
  "packages/hooks/src/alova/generation/vue.ts",
] as const;

const EXPORTED_FUNCTION_FILES = [
  "packages/hooks/src/alova-react/useAlovaRequest.ts",
  "packages/hooks/src/alova-react/useAlovaWatcher.ts",
  "packages/hooks/src/alova-react/useAlovaPagination.ts",
  "packages/hooks/src/alova-vue/useAlovaRequest.ts",
  "packages/hooks/src/alova-vue/useAlovaWatcher.ts",
  "packages/hooks/src/alova-vue/useAlovaPagination.ts",
  "packages/hooks/src/alova/generation/createRequestGeneration.ts",
  "packages/hooks/src/alova/generation/vue.ts",
] as const;

const BANNED_TERMS = ["exposure", "runner", "settle", "upstream", "内部状态", "门控"] as const;

const JSDOC_PATTERN = /\/\*\*[\s\S]*?\*\//g;

function readSource (file: string): string {
  return readFileSync(fileURLToPath(new URL(file, root)), "utf8");
}

function jsDocBlocks (source: string): string[] {
  return source.match(JSDOC_PATTERN) ?? [];
}

function precedingJsDoc (source: string, declarationIndex: number): string | undefined {
  const before = source.slice(0, declarationIndex);
  const blocks = [...before.matchAll(JSDOC_PATTERN)];
  const lastBlock = blocks.at(-1);
  if (!lastBlock || lastBlock.index === undefined) {
    return undefined;
  }

  const between = before
    .slice(lastBlock.index + lastBlock[0].length)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "")
    .trim();

  return between === "" ? lastBlock[0] : undefined;
}

describe("public API comments", () => {
  it.each(PUBLIC_API_FILES)("%s: JSDoc does not use implementation vocabulary", (file) => {
    const violations = jsDocBlocks(readSource(file)).flatMap((block) => {
      const text = block.toLowerCase();

      return BANNED_TERMS.filter((term) => text.includes(term.toLowerCase()));
    });

    expect(violations).toEqual([]);
  });

  it.each(EXPORTED_FUNCTION_FILES)("%s: exported functions document returns and provide an example", (file) => {
    const source = readSource(file);
    const declarations = [...source.matchAll(/export function (\w+)/g)];

    expect(declarations.length).toBeGreaterThan(0);

    for (const declaration of declarations) {
      const name = declaration[1];
      const doc = precedingJsDoc(source, declaration.index ?? 0);

      expect(doc, `export function ${name} needs an adjacent JSDoc block`).toBeDefined();
      expect(doc, `export function ${name} needs @returns`).toContain("@returns");
      expect(doc, `export function ${name} needs @example`).toContain("@example");
    }
  });

  it.each(PUBLIC_API_FILES)("%s: exported types have a JSDoc description", (file) => {
    const source = readSource(file);
    const declarations = [...source.matchAll(/export (?:interface|type) (\w+)/g)];

    for (const declaration of declarations) {
      const name = declaration[1];
      const doc = precedingJsDoc(source, declaration.index ?? 0);

      expect(doc, `export type ${name} needs an adjacent JSDoc block`).toBeDefined();
    }
  });
});
