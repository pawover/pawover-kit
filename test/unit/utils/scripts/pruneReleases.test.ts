import { describe, expect, it } from "vitest";
import {
  compareSemver,
  computeRetention,
  createPruneTransport,
  encodeTagRefPath,
  extractTagName,
  fetchReleases,
  fetchTagRefs,
  formatSummary,
  MANAGED_PACKAGES,
  MANAGED_PACKAGE_SET,
  parseCliArgs,
  parseSemver,
  parseTag,
  planPrune,
  releaseDeletePath,
  resolveRepository,
  runPrune,
  runPruneCli,
  tagRefDeletePath,
  type PruneResponse,
  type PruneTransport,
  type ReleaseLike,
} from "../../../../scripts/pruneReleases.ts";

interface RecordedRequest {
  method: string;
  urlPath: string;
}

interface FakeRoute {
  status: number;
  data: unknown;
  link?: string | null;
}

type FakeHandler = (method: string, urlPath: string) => FakeRoute | undefined;

function createFakeTransport (handler: FakeHandler): PruneTransport & { requests: RecordedRequest[] } {
  const requests: RecordedRequest[] = [];

  return {
    requests,
    async request<T> (method: string, urlPath: string): Promise<PruneResponse<T>> {
      requests.push({ method, urlPath });
      const route = handler(method, urlPath);
      if (!route) {
        return { status: 404, data: null as T, link: null };
      }

      return {
        status: route.status,
        data: route.data as T,
        link: route.link ?? null,
      };
    },
  };
}

const REPO = "pawover/pawover-kit";

describe("semver parsing and comparison", () => {
  it("parses stable, prerelease and build metadata versions", () => {
    expect(parseSemver("1.2.3")).toMatchObject({ major: "1", minor: "2", patch: "3", prerelease: [], build: null });
    expect(parseSemver("0.3.0-alpha.10")).toMatchObject({ prerelease: ["alpha", "10"], build: null });
    expect(parseSemver("1.0.0-rc.1+build.5")).toMatchObject({ prerelease: ["rc", "1"], build: "build.5" });
  });

  it("rejects invalid versions", () => {
    expect(parseSemver("1.2")).toBeNull();
    expect(parseSemver("v1.2.3")).toBeNull();
    expect(parseSemver("1.2.3.4")).toBeNull();
    expect(parseSemver("01.2.3")).toBeNull();
    expect(parseSemver("1.2.3-")).toBeNull();
    expect(parseSemver("1.2.3-alpha..1")).toBeNull();
    expect(() => compareSemver("1.2", "1.2.3")).toThrow(/非法 semver/);
  });

  it("compares numeric core segments numerically", () => {
    expect(compareSemver("1.10.0", "1.9.0")).toBeGreaterThan(0);
    expect(compareSemver("1.2.10", "1.2.9")).toBeGreaterThan(0);
    expect(compareSemver("1.2.3", "1.2.3")).toBe(0);
    expect(compareSemver("1.2.3", "2.0.0")).toBeLessThan(0);
  });

  it("orders prerelease identifiers per semver 2.0", () => {
    expect(compareSemver("0.3.0-alpha.10", "0.3.0-alpha.9")).toBeGreaterThan(0);
    expect(compareSemver("0.3.0-alpha.9", "0.3.0-alpha.2")).toBeGreaterThan(0);
    expect(compareSemver("0.3.0-alpha.2", "0.3.0-alpha.10")).toBeLessThan(0);
    // 数字标识 < 字母标识
    expect(compareSemver("1.0.0-1", "1.0.0-alpha")).toBeLessThan(0);
    expect(compareSemver("1.0.0-alpha", "1.0.0-1")).toBeGreaterThan(0);
    // 字母标识按 ASCII 比较
    expect(compareSemver("1.0.0-alpha", "1.0.0-beta")).toBeLessThan(0);
    // 前缀相同短者在前
    expect(compareSemver("1.0.0-alpha", "1.0.0-alpha.1")).toBeLessThan(0);
    expect(compareSemver("1.0.0-alpha.1", "1.0.0-alpha.beta")).toBeLessThan(0);
  });

  it("treats stable as greater than prerelease and ignores build metadata", () => {
    expect(compareSemver("1.0.0", "1.0.0-rc.1")).toBeGreaterThan(0);
    expect(compareSemver("1.0.0-rc.1", "1.0.0")).toBeLessThan(0);
    expect(compareSemver("1.0.0+abc", "1.0.0+xyz")).toBe(0);
    expect(compareSemver("1.0.0-alpha.1+001", "1.0.0-alpha.1+999")).toBe(0);
  });
});

describe("tag parsing", () => {
  it("parses known package tags including scoped names and prereleases", () => {
    expect(parseTag("@pawover/kit-utils@1.3.0")).toEqual({
      packageName: "@pawover/kit-utils",
      version: "1.3.0",
      prerelease: false,
      raw: "@pawover/kit-utils@1.3.0",
    });
    expect(parseTag("@pawover/kit-eslint-rules@0.3.0-alpha.10")).toMatchObject({
      packageName: "@pawover/kit-eslint-rules",
      version: "0.3.0-alpha.10",
      prerelease: true,
    });
  });

  it("accepts root package tags as managed", () => {
    expect(parseTag("@pawover/kit@1.8.0")).toMatchObject({ packageName: "@pawover/kit", prerelease: false });
    expect(MANAGED_PACKAGES).toContain("@pawover/kit");
  });

  it("returns null for unknown packages, malformed tags and invalid versions", () => {
    expect(parseTag("v1.8.0")).toBeNull();
    expect(parseTag("@pawover/kit@")).toBeNull();
    expect(parseTag("@pawover/kit")).toBeNull();
    expect(parseTag("@other/pkg@1.0.0")).toBeNull();
    expect(parseTag("other@1.0.0")).toBeNull();
    expect(parseTag("@pawover/kit-utils@1.3")).toBeNull();
    expect(parseTag("@pawover/kit-utils@not-semver")).toBeNull();
    expect(parseTag("@pawover/kit-utils@1.3.0", new Set(["@pawover/kit-zod"]))).toBeNull();
  });
});

describe("retention set", () => {
  it("keeps latest stable and latest prerelease per package", () => {
    const result = computeRetention([
      "@pawover/kit-utils@1.0.0",
      "@pawover/kit-utils@1.2.0",
      "@pawover/kit-utils@1.3.0-alpha.2",
      "@pawover/kit-utils@1.3.0-alpha.10",
      "@pawover/kit-utils@1.3.0-alpha.9",
      "@pawover/kit-zod@0.1.0",
      "@pawover/kit-zod@0.2.0-alpha.0",
    ]);

    expect(result.perPackage).toEqual([
      { packageName: "@pawover/kit-utils", stable: "@pawover/kit-utils@1.2.0", prerelease: "@pawover/kit-utils@1.3.0-alpha.10" },
      { packageName: "@pawover/kit-zod", stable: "@pawover/kit-zod@0.1.0", prerelease: "@pawover/kit-zod@0.2.0-alpha.0" },
    ]);
    expect([...result.keptTags].sort()).toEqual([
      "@pawover/kit-utils@1.2.0",
      "@pawover/kit-utils@1.3.0-alpha.10",
      "@pawover/kit-zod@0.1.0",
      "@pawover/kit-zod@0.2.0-alpha.0",
    ]);
  });

  it("handles packages with only stable or only prerelease", () => {
    const result = computeRetention([
      "@pawover/kit-vite-plugins@0.1.0",
      "@pawover/kit-vite-plugins@0.0.9",
      "@pawover/kit-oxlint-rules@0.1.0-alpha.1",
      "@pawover/kit-oxlint-rules@0.1.0-alpha.5",
    ]);

    expect(result.perPackage).toEqual([
      { packageName: "@pawover/kit-oxlint-rules", stable: null, prerelease: "@pawover/kit-oxlint-rules@0.1.0-alpha.5" },
      { packageName: "@pawover/kit-vite-plugins", stable: "@pawover/kit-vite-plugins@0.1.0", prerelease: null },
    ]);
  });

  it("keeps only the semver maximum, never the lexicographically maximum", () => {
    const result = computeRetention([
      "@pawover/kit-eslint-rules@0.3.0-alpha.9",
      "@pawover/kit-eslint-rules@0.3.0-alpha.10",
      "@pawover/kit-eslint-rules@0.4.0",
      "@pawover/kit-eslint-rules@0.3.9",
    ]);

    expect(result.perPackage).toEqual([
      {
        packageName: "@pawover/kit-eslint-rules",
        stable: "@pawover/kit-eslint-rules@0.4.0",
        prerelease: "@pawover/kit-eslint-rules@0.3.0-alpha.10",
      },
    ]);
  });

  it("is deterministic regardless of input order and ignores unknown tags", () => {
    const tags = [
      "@pawover/kit-utils@1.0.0+build.1",
      "@pawover/kit-utils@1.0.0+build.2",
      "@other/pkg@9.9.9",
      "nightly",
    ];
    const forward = computeRetention(tags);
    const reverse = computeRetention([...tags].reverse());

    expect(forward.perPackage).toEqual(reverse.perPackage);
    expect([...forward.keptTags]).toEqual([...reverse.keptTags]);
    expect([...forward.keptTags]).toEqual(["@pawover/kit-utils@1.0.0+build.1"]);
  });
});

describe("prune plan", () => {
  const releases: ReleaseLike[] = [
    { id: 1, tag_name: "@pawover/kit-utils@1.3.0" },
    { id: 2, tag_name: "@pawover/kit-utils@1.3.0-alpha.4" },
    { id: 3, tag_name: "@pawover/kit-utils@1.2.0" },
    { id: 4, tag_name: "@pawover/kit-utils@1.3.0-alpha.2" },
    { id: 5, tag_name: "@pawover/kit-hooks@0.3.0" },
    { id: 6, tag_name: "@pawover/kit-hooks@0.2.0-alpha.7" },
    { id: 7, tag_name: "@pawover/kit-hooks@0.2.0" },
  ];
  const tags = [
    "@pawover/kit-utils@1.3.0",
    "@pawover/kit-utils@1.3.0-alpha.4",
    "@pawover/kit-utils@1.2.0",
    "@pawover/kit-utils@1.3.0-alpha.2",
    "@pawover/kit-utils@0.9.0", // 孤儿旧 tag（无对应 Release）
    "@pawover/kit-hooks@0.3.0",
    "@pawover/kit-hooks@0.2.0-alpha.7",
    "@pawover/kit-hooks@0.2.0",
  ];

  it("computes deletions, keeps retained items and removes orphan old tags", () => {
    const plan = planPrune({ releases, tags });

    expect(plan.keptTags).toEqual([
      "@pawover/kit-hooks@0.2.0-alpha.7",
      "@pawover/kit-hooks@0.3.0",
      "@pawover/kit-utils@1.3.0",
      "@pawover/kit-utils@1.3.0-alpha.4",
    ]);
    expect(plan.deleteReleases.map((release) => release.id)).toEqual([7, 3, 4]);
    expect(plan.deleteTags).toEqual([
      "@pawover/kit-hooks@0.2.0",
      "@pawover/kit-utils@0.9.0",
      "@pawover/kit-utils@1.2.0",
      "@pawover/kit-utils@1.3.0-alpha.2",
    ]);
    expect(plan.ignoredReleases).toEqual([]);
    expect(plan.ignoredTags).toEqual([]);
  });

  it("ignores unknown and unparseable releases and tags without deleting them", () => {
    const plan = planPrune({
      releases: [
        ...releases,
        { id: 100, tag_name: "v1.0.0" },
        { id: 101, tag_name: "@other/pkg@2.0.0" },
      ],
      tags: [...tags, "v1.0.0", "release-2024", "refs/tags/nope"],
    });

    expect(plan.ignoredReleases).toEqual([
      { id: 101, tagName: "@other/pkg@2.0.0" },
      { id: 100, tagName: "v1.0.0" },
    ]);
    expect(plan.ignoredTags).toEqual(["refs/tags/nope", "release-2024", "v1.0.0"]);
    expect(plan.deleteReleases.map((release) => release.id)).toEqual([7, 3, 4]);
    expect(plan.deleteTags).not.toContain("v1.0.0");
  });

  it("keeps a retained release even when its tag ref is absent", () => {
    const plan = planPrune({
      releases: [
        { id: 1, tag_name: "@pawover/kit-utils@1.3.0" },
        { id: 2, tag_name: "@pawover/kit-utils@1.2.0" },
      ],
      tags: ["@pawover/kit-utils@1.3.0"],
    });

    expect(plan.keptTags).toEqual(["@pawover/kit-utils@1.3.0"]);
    expect(plan.deleteReleases.map((release) => release.id)).toEqual([2]);
    expect(plan.deleteTags).toEqual([]);
  });

  it("supports custom known package sets", () => {
    const plan = planPrune({
      releases: [{ id: 1, tag_name: "@pawover/kit@1.8.0" }],
      tags: ["@pawover/kit@1.8.0"],
      knownPackages: new Set(["@pawover/kit"]),
    });

    expect(plan.keptTags).toEqual(["@pawover/kit@1.8.0"]);
    expect(plan.deleteTags).toEqual([]);
    expect(plan.deleteReleases).toEqual([]);
  });
});

describe("API paths and tag encoding", () => {
  it("encodes tag names containing @ and / per path segment", () => {
    expect(encodeTagRefPath("@pawover/kit-utils@1.3.0")).toBe("%40pawover/kit-utils%401.3.0");
    expect(encodeTagRefPath("@pawover/kit-utils@1.3.0+build.1")).toBe("%40pawover/kit-utils%401.3.0%2Bbuild.1");
    expect(tagRefDeletePath(REPO, "@pawover/kit-utils@1.3.0")).toBe(
      "/repos/pawover/pawover-kit/git/refs/tags/%40pawover/kit-utils%401.3.0",
    );
    expect(releaseDeletePath(REPO, 123)).toBe("/repos/pawover/pawover-kit/releases/123");
  });

  it("extracts tag names from refs", () => {
    expect(extractTagName("refs/tags/@pawover/kit-utils@1.3.0")).toBe("@pawover/kit-utils@1.3.0");
    expect(extractTagName("refs/heads/main")).toBeNull();
    expect(extractTagName("refs/tags/")).toBeNull();
  });
});

describe("pagination", () => {
  it("follows Link headers until exhausted", async () => {
    const firstPage: ReleaseLike[] = [
      { id: 1, tag_name: "@pawover/kit-utils@1.3.0" },
    ];
    const secondPage: ReleaseLike[] = [
      { id: 2, tag_name: "@pawover/kit-utils@1.2.0" },
    ];
    const transport = createFakeTransport((method, urlPath) => {
      if (method !== "GET") {
        return undefined;
      }
      if (urlPath === "/repos/pawover/pawover-kit/releases?per_page=100&page=1") {
        return {
          status: 200,
          data: firstPage,
          link: `<https://api.github.com/repositories/1/releases?per_page=100&page=2>; rel="next", <https://api.github.com/repositories/1/releases?per_page=100&page=2>; rel="last"`,
        };
      }
      if (urlPath === "/repositories/1/releases?per_page=100&page=2") {
        return { status: 200, data: secondPage, link: null };
      }
      return undefined;
    });

    const releases = await fetchReleases(transport, REPO);

    expect(releases.map((release) => release.id)).toEqual([1, 2]);
    expect(transport.requests).toEqual([
      { method: "GET", urlPath: "/repos/pawover/pawover-kit/releases?per_page=100&page=1" },
      { method: "GET", urlPath: "/repositories/1/releases?per_page=100&page=2" },
    ]);
  });

  it("pages releases by count when no Link header is returned", async () => {
    const pageOne = Array.from({ length: 100 }, (_, index) => ({ id: index + 1, tag_name: `t${index}` }));
    const pageTwo: ReleaseLike[] = [{ id: 101, tag_name: "@pawover/kit-utils@1.3.0" }];
    const transport = createFakeTransport((method, urlPath) => {
      if (method === "GET" && urlPath.endsWith("page=1")) {
        return { status: 200, data: pageOne, link: null };
      }
      if (method === "GET" && urlPath.endsWith("page=2")) {
        return { status: 200, data: pageTwo, link: null };
      }
      return undefined;
    });

    const releases = await fetchReleases(transport, REPO);

    expect(releases).toHaveLength(101);
    expect(releases.at(-1)?.id).toBe(101);
    expect(transport.requests.map((request) => request.urlPath)).toEqual([
      "/repos/pawover/pawover-kit/releases?per_page=100&page=1",
      "/repos/pawover/pawover-kit/releases?per_page=100&page=2",
    ]);
  });

  it("stops tag pagination when a page returns no new refs (endpoint ignores page)", async () => {
    const allTags = Array.from({ length: 120 }, (_, index) => ({ ref: `refs/tags/@pawover/kit-utils@1.0.${index}` }));
    const transport = createFakeTransport((method, urlPath) => {
      if (method === "GET" && urlPath.startsWith("/repos/pawover/pawover-kit/git/matching-refs/tags")) {
        return { status: 200, data: allTags, link: null };
      }
      return undefined;
    });

    const tags = await fetchTagRefs(transport, REPO);

    expect(tags).toHaveLength(120);
    expect(transport.requests).toHaveLength(2);
  });

  it("fails clearly when listing fails", async () => {
    const transport = createFakeTransport(() => ({ status: 500, data: { message: "boom" } }));

    await expect(fetchReleases(transport, REPO)).rejects.toThrow(/获取 Releases 失败：GET .* -> 500 .*boom/);
  });
});

describe("runPrune", () => {
  const releases: ReleaseLike[] = [
    { id: 1, tag_name: "@pawover/kit-utils@1.3.0" },
    { id: 2, tag_name: "@pawover/kit-utils@1.3.0-alpha.4" },
    { id: 3, tag_name: "@pawover/kit-utils@1.2.0" },
    { id: 4, tag_name: "@pawover/kit-utils@1.3.0-alpha.2" },
    { id: 5, tag_name: "unrelated-tag" },
  ];
  const tagRefs = [
    "@pawover/kit-utils@1.3.0",
    "@pawover/kit-utils@1.3.0-alpha.4",
    "@pawover/kit-utils@1.2.0",
    "@pawover/kit-utils@1.3.0-alpha.2",
    "@pawover/kit-utils@0.9.0",
    "unrelated-tag",
  ].map((name) => ({ ref: `refs/tags/${name}` }));

  function createListTransport (onDelete?: (method: string, urlPath: string) => FakeRoute | undefined) {
    return createFakeTransport((method, urlPath) => {
      if (method === "GET" && urlPath.startsWith("/repos/pawover/pawover-kit/releases?")) {
        return { status: 200, data: releases, link: null };
      }
      if (method === "GET" && urlPath.startsWith("/repos/pawover/pawover-kit/git/matching-refs/tags?")) {
        return { status: 200, data: tagRefs, link: null };
      }
      if (method === "DELETE") {
        return onDelete?.(method, urlPath) ?? { status: 204, data: null };
      }
      return undefined;
    });
  }

  it("dry-run never issues write requests", async () => {
    const transport = createListTransport();
    const summary = await runPrune({ repo: REPO, apply: false, transport });

    expect(summary.dryRun).toBe(true);
    expect(transport.requests.every((request) => request.method === "GET")).toBe(true);
    expect(summary.deleteReleases.map((release) => release.id)).toEqual([3, 4]);
    expect(summary.deleteTags).toEqual([
      "@pawover/kit-utils@0.9.0",
      "@pawover/kit-utils@1.2.0",
      "@pawover/kit-utils@1.3.0-alpha.2",
    ]);
    expect(summary.deletedReleases).toEqual([]);
    expect(summary.deletedTags).toEqual([]);
    expect(summary.ignoredReleases).toEqual([{ id: 5, tagName: "unrelated-tag" }]);
    expect(summary.ignoredTags).toEqual(["unrelated-tag"]);

    const text = formatSummary(summary);
    expect(text).toContain("dry-run");
    expect(text).toContain("将删除 Release 2 条");
    expect(text).toContain("将删除 git tag 3 个");
    expect(text).toContain("@pawover/kit-utils@1.3.0");
    expect(text).toContain("忽略并保留");
  });

  it("apply deletes non-retained releases and tags (including orphan tags) and keeps retained ones", async () => {
    const transport = createListTransport();
    const summary = await runPrune({ repo: REPO, apply: true, transport });

    expect(summary.dryRun).toBe(false);
    expect(summary.deletedReleases).toEqual(["@pawover/kit-utils@1.2.0", "@pawover/kit-utils@1.3.0-alpha.2"]);
    expect(summary.alreadyAbsentReleases).toEqual([]);
    expect(summary.deletedTags).toEqual([
      "@pawover/kit-utils@0.9.0",
      "@pawover/kit-utils@1.2.0",
      "@pawover/kit-utils@1.3.0-alpha.2",
    ]);
    expect(summary.alreadyAbsentTags).toEqual([]);

    const deletes = transport.requests.filter((request) => request.method === "DELETE").map((request) => request.urlPath);
    expect(deletes).toEqual([
      "/repos/pawover/pawover-kit/releases/3",
      "/repos/pawover/pawover-kit/releases/4",
      "/repos/pawover/pawover-kit/git/refs/tags/%40pawover/kit-utils%400.9.0",
      "/repos/pawover/pawover-kit/git/refs/tags/%40pawover/kit-utils%401.2.0",
      "/repos/pawover/pawover-kit/git/refs/tags/%40pawover/kit-utils%401.3.0-alpha.2",
    ]);
    // 保留项与未知项从未被删除
    expect(deletes).not.toContain("/repos/pawover/pawover-kit/releases/1");
    expect(deletes).not.toContain("/repos/pawover/pawover-kit/releases/2");
    expect(deletes).not.toContain("/repos/pawover/pawover-kit/releases/5");
    expect(deletes.some((urlPath) => urlPath.includes("unrelated-tag"))).toBe(false);
    expect(deletes.some((urlPath) => urlPath.includes("1.3.0-alpha.4"))).toBe(false);
    expect(deletes.some((urlPath) => urlPath.includes("1.3.0%40") || urlPath.endsWith("@pawover/kit-utils@1.3.0"))).toBe(false);

    const text = formatSummary(summary);
    expect(text).toContain("--apply");
    expect(text).toContain("已删除 2 条");
    expect(text).toContain("已删除 3 个");
  });

  it("treats 404 on delete as already absent and stays idempotent on rerun", async () => {
    const remainingReleases: ReleaseLike[] = [releases[0]!, releases[1]!, releases[4]!];
    const remainingTagRefs = [tagRefs[0]!, tagRefs[1]!, tagRefs[5]!];
    const transport = createFakeTransport((method, urlPath) => {
      if (method === "GET" && urlPath.startsWith("/repos/pawover/pawover-kit/releases?")) {
        return { status: 200, data: remainingReleases, link: null };
      }
      if (method === "GET" && urlPath.startsWith("/repos/pawover/pawover-kit/git/matching-refs/tags?")) {
        return { status: 200, data: remainingTagRefs, link: null };
      }
      return undefined;
    });

    const summary = await runPrune({ repo: REPO, apply: true, transport });

    expect(summary.deleteReleases).toEqual([]);
    expect(summary.deleteTags).toEqual([]);
    expect(summary.deletedReleases).toEqual([]);
    expect(summary.deletedTags).toEqual([]);
    expect(transport.requests.every((request) => request.method === "GET")).toBe(true);

    // 404 during apply: item is reported as already absent instead of failing
    const partiallyDeleted = createListTransport(() => ({ status: 404, data: { message: "Not Found" } }));
    const second = await runPrune({ repo: REPO, apply: true, transport: partiallyDeleted });
    expect(second.deletedReleases).toEqual([]);
    expect(second.alreadyAbsentReleases).toEqual(["@pawover/kit-utils@1.2.0", "@pawover/kit-utils@1.3.0-alpha.2"]);
    expect(second.deletedTags).toEqual([]);
    expect(second.alreadyAbsentTags).toEqual([
      "@pawover/kit-utils@0.9.0",
      "@pawover/kit-utils@1.2.0",
      "@pawover/kit-utils@1.3.0-alpha.2",
    ]);
  });

  it("fails closed on non-404 delete errors with a clear message and stops further writes", async () => {
    const transport = createListTransport((_method, urlPath) => {
      if (urlPath === "/repos/pawover/pawover-kit/releases/3") {
        return { status: 404, data: { message: "Not Found" } };
      }
      if (urlPath === "/repos/pawover/pawover-kit/releases/4") {
        return { status: 403, data: { message: "Resource not accessible by integration" } };
      }
      return { status: 204, data: null };
    });

    await expect(runPrune({ repo: REPO, apply: true, transport })).rejects.toThrow(
      /删除 Release 失败.*DELETE \/repos\/pawover\/pawover-kit\/releases\/4 -> 403 .*Resource not accessible by integration.*tag=@pawover\/kit-utils@1\.3\.0-alpha\.2/,
    );
    const deletes = transport.requests.filter((request) => request.method === "DELETE");
    expect(deletes).toHaveLength(2);

    const tagErrorTransport = createListTransport((_method, urlPath) => {
      if (urlPath.includes("/git/refs/tags/")) {
        return { status: 422, data: { message: "Reference does not exist" } };
      }
      return { status: 204, data: null };
    });
    await expect(runPrune({ repo: REPO, apply: true, transport: tagErrorTransport })).rejects.toThrow(
      /删除 git tag 失败.*DELETE \/repos\/pawover\/pawover-kit\/git\/refs\/tags\/%40pawover\/kit-utils%400\.9\.0 -> 422/,
    );
  });
});

describe("CLI", () => {
  it("defaults to dry-run and parses --apply / --repo / --help", () => {
    expect(parseCliArgs([])).toEqual({ apply: false, help: false });
    expect(parseCliArgs(["--apply", "--repo", "owner/name"])).toEqual({ apply: true, repo: "owner/name", help: false });
    expect(parseCliArgs(["--dry-run"])).toEqual({ apply: false, help: false });
    expect(parseCliArgs(["--help"]).help).toBe(true);
  });

  it("rejects conflicting flags, missing values and unknown args", () => {
    expect(() => parseCliArgs(["--dry-run", "--apply"])).toThrow(/不能同时指定/);
    expect(() => parseCliArgs(["--repo"])).toThrow(/--repo 缺少参数值/);
    expect(() => parseCliArgs(["--repo", "--apply"])).toThrow(/--repo 缺少参数值/);
    expect(() => parseCliArgs(["--bogus"])).toThrow(/未知参数/);
  });

  it("resolves repository from explicit value, env or git remote", () => {
    expect(resolveRepository("owner/name")).toBe("owner/name");
    const previous = process.env["GITHUB_REPOSITORY"];
    try {
      process.env["GITHUB_REPOSITORY"] = "env/owner-repo";
      expect(resolveRepository()).toBe("env/owner-repo");
    } finally {
      if (previous === undefined) {
        delete process.env["GITHUB_REPOSITORY"];
      } else {
        process.env["GITHUB_REPOSITORY"] = previous;
      }
    }
    expect(() => resolveRepository("not-a-repo")).toThrow(/无法确定仓库/);
  });

  it("runPruneCli help prints usage without touching network", async () => {
    const transport = createFakeTransport(() => undefined);
    const logs: string[] = [];
    const originalLog = console.log;
    console.log = (message?: unknown) => {
      logs.push(String(message));
    };
    try {
      const result = await runPruneCli(["--help"], { transport });
      expect(result).toBeNull();
      expect(logs.join("\n")).toContain("--dry-run");
    } finally {
      console.log = originalLog;
    }
    expect(transport.requests).toEqual([]);
  });

  it("runPruneCli runs dry-run by default and only writes with --apply", async () => {
    const makeTransport = () => createFakeTransport((method, urlPath) => {
      if (method === "GET" && urlPath.startsWith("/repos/owner/name/releases?")) {
        return {
          status: 200,
          data: [
            { id: 1, tag_name: "@pawover/kit-utils@1.3.0" },
            { id: 2, tag_name: "@pawover/kit-utils@1.2.0" },
          ],
          link: null,
        };
      }
      if (method === "GET" && urlPath.startsWith("/repos/owner/name/git/matching-refs/tags?")) {
        return {
          status: 200,
          data: [
            { ref: "refs/tags/@pawover/kit-utils@1.3.0" },
            { ref: "refs/tags/@pawover/kit-utils@1.2.0" },
          ],
          link: null,
        };
      }
      return method === "DELETE"
        ? { status: 204, data: null }
        : undefined;
    });
    const originalLog = console.log;
    console.log = () => undefined;
    try {
      const dryTransport = makeTransport();
      const drySummary = await runPruneCli(["--repo", "owner/name"], { transport: dryTransport });
      expect(drySummary?.dryRun).toBe(true);
      expect(drySummary?.deleteReleases).toEqual([{ id: 2, tagName: "@pawover/kit-utils@1.2.0" }]);
      expect(dryTransport.requests.some((request) => request.method === "DELETE")).toBe(false);

      const applyTransport = makeTransport();
      const applySummary = await runPruneCli(["--repo", "owner/name", "--apply"], { transport: applyTransport });
      expect(applySummary?.dryRun).toBe(false);
      expect(applySummary?.deletedReleases).toEqual(["@pawover/kit-utils@1.2.0"]);
      expect(applySummary?.deletedTags).toEqual(["@pawover/kit-utils@1.2.0"]);
      expect(applyTransport.requests.filter((request) => request.method === "DELETE").map((request) => request.urlPath)).toEqual([
        "/repos/owner/name/releases/2",
        "/repos/owner/name/git/refs/tags/%40pawover/kit-utils%401.2.0",
      ]);
    } finally {
      console.log = originalLog;
    }
  });

  it("createPruneTransport maps fetch responses and errors", async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () => new Response(JSON.stringify([{ id: 1, tag_name: "x" }]), {
        status: 200,
        headers: { "link": "<https://api.github.com/x>; rel=\"next\"" },
      })) as typeof fetch;
      const transport = createPruneTransport("token", "https://api.example.test");
      const response = await transport.request("GET", "/repos/owner/name/releases");
      expect(response).toEqual({ status: 200, data: [{ id: 1, tag_name: "x" }], link: "<https://api.github.com/x>; rel=\"next\"" });

      globalThis.fetch = (async () => {
        throw new Error("network down");
      }) as typeof fetch;
      await expect(transport.request("GET", "/x")).rejects.toThrow(/网络请求失败：network down/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("exposes the managed package set from scripts/packages.ts plus root package", () => {
    expect([...MANAGED_PACKAGE_SET].sort()).toEqual([
      "@pawover/kit",
      "@pawover/kit-eslint-rules",
      "@pawover/kit-hooks",
      "@pawover/kit-oxlint-rules",
      "@pawover/kit-types",
      "@pawover/kit-utils",
      "@pawover/kit-vite-plugins",
      "@pawover/kit-zod",
    ]);
  });
});
