import type { Plugin } from "vite";

/**
 * Vite plugin behind `AppUpdateNotice` (`@omnidotdev/thornberry/app-update`).
 * It gives every build an id, bakes it into the pages as
 * `import.meta.env.VITE_BUILD_ID`, and serves the same id at `/build-id.json`,
 * so an open tab can compare the build it loaded with the one now deployed.
 *
 * The id is a hash of the browser files the build produced, so it changes
 * only when what a tab runs changes. A redeploy that ships the same browser
 * code (a CI-only commit, a server-only fix, an image rebuild) keeps the id,
 * and open tabs are not told to reload for nothing
 */

interface AppBuildIdOptions {
  /** A fixed build id, used instead of the hash of the build's files */
  id?: string;
  /** Where the id is served, relative to the site root */
  fileName?: string;
}

/** Length of a hashed build id */
const ID_LENGTH = 16;

/**
 * Stands in for the id until the files are hashed. It has the id's length, so
 * swapping it in leaves source map columns where they were
 */
export const BUILD_ID_PLACEHOLDER = "__omniBuildId00_";

/** A build id named by `VITE_BUILD_ID` in the environment, if any */
const idFromEnv = (): string | undefined => {
  const env =
    (globalThis as { process?: { env?: Record<string, string | undefined> } })
      .process?.env ?? {};
  const value = env.VITE_BUILD_ID?.trim();

  return value && !["unknown", "dev", "development"].includes(value)
    ? value
    : undefined;
};

/**
 * 32-bit FNV-1a of `text`, starting from `seed`. Plain code rather than
 * `node:crypto`, which the library build would swap for a browser stand-in
 */
const fnv1a = (text: string, seed: number): number => {
  let hash = seed >>> 0;

  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  return hash;
};

/**
 * The id of a set of built files. Vite names the files after their contents,
 * so the sorted names are enough to tell two builds apart; an unchanged build
 * gives the same id. Two differently seeded hashes make up its 16 characters
 */
export const hashBuildFiles = (fileNames: Iterable<string>): string => {
  const text = [...fileNames].sort().join("\n");

  return [0x811c9dc5, 0x050c5d1f]
    .map((seed) => fnv1a(text, seed).toString(16).padStart(8, "0"))
    .join("")
    .slice(0, ID_LENGTH);
};

interface BundleFile {
  type: "chunk" | "asset";
  fileName: string;
  code?: string;
}

/**
 * Give each build an id, readable by the app as `import.meta.env.VITE_BUILD_ID`
 * and served at `/build-id.json` (`{ "build": "<id>" }`). In `vite dev` the id
 * is "dev", which never counts as a new version
 */
export const appBuildId = ({
  id,
  fileName = "build-id.json",
}: AppBuildIdOptions = {}): Plugin => {
  const fixed = id ?? idFromEnv();
  let dev = false;

  return {
    name: "omni:app-build-id",
    config: (_config, { command }) => {
      dev = command === "serve";
      const value = dev ? "dev" : (fixed ?? BUILD_ID_PLACEHOLDER);

      return {
        define: { "import.meta.env.VITE_BUILD_ID": JSON.stringify(value) },
      };
    },
    generateBundle(_options, bundle) {
      if (dev) return;

      // Only the browser build is served as static files; a server build
      // never shows the notice, so its placeholder is never read
      const environment = (this as { environment?: { name: string } })
        .environment;

      if (environment && environment.name !== "client") return;

      const files = Object.values(
        (bundle ?? {}) as Record<string, BundleFile>,
      ).filter((file) => file.fileName !== fileName);
      const build = fixed ?? hashBuildFiles(files.map((file) => file.fileName));

      // File names were already given out from the code holding the
      // placeholder, so filling in the id here leaves every name as it is
      if (!fixed) {
        for (const file of files) {
          if (
            file.type === "chunk" &&
            file.code?.includes(BUILD_ID_PLACEHOLDER)
          )
            file.code = file.code.replaceAll(BUILD_ID_PLACEHOLDER, build);
        }
      }

      this.emitFile({
        type: "asset",
        fileName,
        source: JSON.stringify({ build }),
      });
    },
  };
};
