import { describe, expect, test } from "bun:test";

import {
  BUILD_ID_PLACEHOLDER,
  appBuildId,
  hashBuildFiles,
} from "@/registry/thornberry/components/app-update-vite";

type Hook = (...args: unknown[]) => unknown;

interface File {
  type: "chunk" | "asset";
  fileName: string;
  code?: string;
}

const chunk = (fileName: string, code = "") => ({
  type: "chunk" as const,
  fileName,
  code,
});

const run = (
  plugin: ReturnType<typeof appBuildId>,
  command: "build" | "serve",
  {
    environment,
    files = [
      chunk(
        "assets/index-a1.js",
        `const b=${JSON.stringify(BUILD_ID_PLACEHOLDER)}`,
      ),
    ],
  }: { environment?: string; files?: File[] } = {},
) => {
  const config = (plugin.config as Hook)(
    {},
    { command, mode: "production" },
  ) as {
    define: Record<string, string>;
  };
  const emitted: { fileName: string; source: string }[] = [];
  const bundle = Object.fromEntries(files.map((file) => [file.fileName, file]));

  (plugin.generateBundle as Hook).call(
    {
      environment: environment ? { name: environment } : undefined,
      emitFile: (file: { fileName: string; source: string }) =>
        emitted.push(file),
    },
    {},
    bundle,
  );

  return { define: config.define, emitted, files };
};

const servedId = (emitted: { source: string }[]) =>
  (JSON.parse(emitted[0]?.source ?? "{}") as { build?: string }).build;

describe("appBuildId", () => {
  test("names the build after its files and fills the id into the code", () => {
    const { define, emitted, files } = run(appBuildId(), "build", {
      environment: "client",
    });
    const id = hashBuildFiles(["assets/index-a1.js"]);

    expect(define["import.meta.env.VITE_BUILD_ID"]).toBe(
      JSON.stringify(BUILD_ID_PLACEHOLDER),
    );
    expect(servedId(emitted)).toBe(id);
    expect(files[0]?.code).toBe(`const b="${id}"`);
    expect(id).toHaveLength(BUILD_ID_PLACEHOLDER.length);
  });

  test("keeps the id when the same files are built again", () => {
    const first = run(appBuildId(), "build", { environment: "client" });
    const again = run(appBuildId(), "build", { environment: "client" });

    expect(servedId(again.emitted)).toBe(servedId(first.emitted));
  });

  test("changes the id when the files change", () => {
    const before = run(appBuildId(), "build", { environment: "client" });
    const after = run(appBuildId(), "build", {
      environment: "client",
      files: [chunk("assets/index-b2.js")],
    });

    expect(servedId(after.emitted)).not.toBe(servedId(before.emitted));
  });

  test("uses a fixed id as given", () => {
    const { define, emitted } = run(appBuildId({ id: "abc123" }), "build", {
      environment: "client",
    });

    expect(define["import.meta.env.VITE_BUILD_ID"]).toBe('"abc123"');
    expect(emitted).toEqual([
      {
        type: "asset",
        fileName: "build-id.json",
        source: '{"build":"abc123"}',
      },
    ] as never);
  });

  test("uses VITE_BUILD_ID from the environment, skipping placeholders", () => {
    const before = process.env.VITE_BUILD_ID;
    process.env.VITE_BUILD_ID = "release-7";
    const named = run(appBuildId(), "build", { environment: "client" });
    process.env.VITE_BUILD_ID = "unknown";
    const fallback = run(appBuildId(), "build", { environment: "client" });
    process.env.VITE_BUILD_ID = before;

    expect(servedId(named.emitted)).toBe("release-7");
    expect(servedId(fallback.emitted)).toBe(
      hashBuildFiles(["assets/index-a1.js"]),
    );
  });

  test("ignores the commit, so a redeploy of the same code keeps the id", () => {
    const before = process.env.GIT_SHA;
    process.env.GIT_SHA = "deadbeef";
    const one = run(appBuildId(), "build", { environment: "client" });
    process.env.GIT_SHA = "cafef00d";
    const two = run(appBuildId(), "build", { environment: "client" });
    process.env.GIT_SHA = before;

    expect(servedId(two.emitted)).toBe(servedId(one.emitted));
  });

  test("serves the id only from the browser build", () => {
    const { emitted } = run(appBuildId(), "build", { environment: "ssr" });

    expect(emitted).toEqual([]);
  });

  test("leaves the served id file out of the hash", () => {
    const plain = run(appBuildId(), "build", { environment: "client" });
    const withOld = run(appBuildId(), "build", {
      environment: "client",
      files: [
        chunk("assets/index-a1.js"),
        { type: "asset", fileName: "build-id.json" },
      ],
    });

    expect(servedId(withOld.emitted)).toBe(servedId(plain.emitted));
  });

  test("is dev under the dev server, which never counts as new", () => {
    const { define } = run(appBuildId({ id: "abc123" }), "serve");

    expect(define["import.meta.env.VITE_BUILD_ID"]).toBe('"dev"');
  });
});

describe("hashBuildFiles", () => {
  test("gives a 16 character hex id that ignores file order", () => {
    const id = hashBuildFiles(["b.js", "a.js"]);

    expect(id).toMatch(/^[0-9a-f]{16}$/);
    expect(hashBuildFiles(["a.js", "b.js"])).toBe(id);
    expect(hashBuildFiles(["a.js", "c.js"])).not.toBe(id);
  });
});
