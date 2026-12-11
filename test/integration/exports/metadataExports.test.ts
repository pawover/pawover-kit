import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import hooksMetadata from "../../../entry/hooks-metadata.json";
import utilsMetadata from "../../../entry/metadata.json";

interface RootPackage {
  exports: Record<string, unknown>;
}

const root = new URL("../../../", import.meta.url);
const rootPackage = JSON.parse(
  readFileSync(fileURLToPath(new URL("package.json", root)), "utf8"),
) as RootPackage;

describe("metadata json exports", () => {
  it("hooks metadata has exactly the five entry keys", () => {
    expect(Object.keys(hooksMetadata).sort()).toEqual([
      "alovaGeneration",
      "alovaGenerationVue",
      "alovaReact",
      "alovaVue",
      "react",
    ]);
  });

  it("alova-generation metadata lists only the framework-free primitive", () => {
    expect(hooksMetadata.alovaGeneration).toEqual(["createRequestGeneration"]);
    expect(hooksMetadata.alovaGenerationVue).toEqual(["useRequestGeneration"]);
  });

  it("alova-react and alova-vue metadata list the three hooks", () => {
    const threeHooks = ["useAlovaPagination", "useAlovaRequest", "useAlovaWatcher"];
    expect(hooksMetadata.alovaReact).toEqual(threeHooks);
    expect(hooksMetadata.alovaVue).toEqual(threeHooks);
  });

  it("utils metadata stays an array containing TypeUtil", () => {
    expect(Array.isArray(utilsMetadata)).toBe(true);
    expect(utilsMetadata).toContain("TypeUtil");
  });

  it("root package still exports both metadata files at existing targets", () => {
    const targets: Record<string, string> = {
      "./metadata.json": "./entry/metadata.json",
      "./hooks/metadata.json": "./entry/hooks-metadata.json",
    };

    for (const [specifier, target] of Object.entries(targets)) {
      expect(rootPackage.exports[specifier]).toBe(target);
      expect(existsSync(fileURLToPath(new URL(target, root)))).toBe(true);
    }
  });
});
