import { describe, expect, test } from "bun:test";

import { appBuildId } from "@/registry/thornberry/components/app-update-vite";

type Hook = (...args: unknown[]) => unknown;

const run = (
  plugin: ReturnType<typeof appBuildId>,
  command: "build" | "serve",
  environment?: string,
) => {
  const config = (plugin.config as Hook)(
    {},
    { command, mode: "production" },
  ) as {
    define: Record<string, string>;
  };
  const emitted: { fileName: string; source: string }[] = [];

  (plugin.generateBundle as Hook).call({
    environment: environment ? { name: environment } : undefined,
    emitFile: (file: { fileName: string; source: string }) =>
      emitted.push(file),
  });

  return { define: config.define, emitted };
};

describe("appBuildId", () => {
  test("bakes the id into the pages and serves the same id", () => {
    const { define, emitted } = run(
      appBuildId({ id: "abc123" }),
      "build",
      "client",
    );

    expect(define["import.meta.env.VITE_BUILD_ID"]).toBe('"abc123"');
    expect(emitted).toEqual([
      {
        type: "asset",
        fileName: "build-id.json",
        source: '{"build":"abc123"}',
      },
    ] as never);
  });

  test("serves the id only from the browser build", () => {
    const { emitted } = run(appBuildId({ id: "abc123" }), "build", "ssr");

    expect(emitted).toEqual([]);
  });

  test("uses the built commit, skipping placeholders", () => {
    const before = process.env.GIT_SHA;
    process.env.GIT_SHA = "deadbeef";
    const { define } = run(appBuildId(), "build", "client");
    process.env.GIT_SHA = "unknown";
    const fallback = run(appBuildId(), "build", "client");
    process.env.GIT_SHA = before;

    expect(define["import.meta.env.VITE_BUILD_ID"]).toBe('"deadbeef"');
    expect(fallback.define["import.meta.env.VITE_BUILD_ID"]).not.toBe(
      '"unknown"',
    );
  });

  test("is dev under the dev server, which never counts as new", () => {
    const { define } = run(appBuildId({ id: "abc123" }), "serve");

    expect(define["import.meta.env.VITE_BUILD_ID"]).toBe('"dev"');
  });
});
