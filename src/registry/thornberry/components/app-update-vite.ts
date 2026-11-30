import type { Plugin } from "vite";

/**
 * Vite plugin behind `AppUpdateNotice` (`@omnidotdev/thornberry/app-update`).
 * It gives every build an id, bakes it into the pages as
 * `import.meta.env.VITE_BUILD_ID`, and serves the same id at `/build-id.json`,
 * so an open tab can compare the build it loaded with the one now deployed.
 * The id is the built commit when the build knows it (`GIT_SHA`, which the
 * Fractal build passes as a Docker build arg), and otherwise unique per build
 */

interface AppBuildIdOptions {
  /** The build id; defaults to the built commit, or a fresh id per build */
  id?: string;
  /** Where the id is served, relative to the site root */
  fileName?: string;
}

/** Env vars that may carry the built commit, in order of preference */
const COMMIT_VARS = ["VITE_BUILD_ID", "VITE_BUILD_SHA", "GIT_SHA", "BUILD_SHA"];

/** Placeholder values that name no real commit */
const PLACEHOLDERS = new Set(["", "unknown", "dev", "development"]);

const commitFromEnv = (): string | undefined => {
  const env =
    (globalThis as { process?: { env?: Record<string, string | undefined> } })
      .process?.env ?? {};

  for (const name of COMMIT_VARS) {
    const value = env[name]?.trim();

    if (value && !PLACEHOLDERS.has(value)) return value;
  }

  return undefined;
};

/** A fresh id for a build that doesn't know its commit */
const uniqueId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/**
 * Give each build an id, readable by the app as `import.meta.env.VITE_BUILD_ID`
 * and served at `/build-id.json` (`{ "build": "<id>" }`). In `vite dev` the id
 * is "dev", which never counts as a new version
 */
export const appBuildId = ({
  id,
  fileName = "build-id.json",
}: AppBuildIdOptions = {}): Plugin => {
  let build = id ?? commitFromEnv() ?? uniqueId();

  return {
    name: "omni:app-build-id",
    config: (_config, { command }) => {
      if (command === "serve") build = "dev";

      return {
        define: { "import.meta.env.VITE_BUILD_ID": JSON.stringify(build) },
      };
    },
    generateBundle() {
      // Only the browser build is served as static files
      const environment = (this as { environment?: { name: string } })
        .environment;

      if (environment && environment.name !== "client") return;

      this.emitFile({
        type: "asset",
        fileName,
        source: JSON.stringify({ build }),
      });
    },
  };
};
