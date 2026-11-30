// src/registry/thornberry/components/app-update-vite.ts
var COMMIT_VARS = ["VITE_BUILD_ID", "VITE_BUILD_SHA", "GIT_SHA", "BUILD_SHA"];
var PLACEHOLDERS = new Set(["", "unknown", "dev", "development"]);
var commitFromEnv = () => {
  const env = globalThis.process?.env ?? {};
  for (const name of COMMIT_VARS) {
    const value = env[name]?.trim();
    if (value && !PLACEHOLDERS.has(value))
      return value;
  }
  return;
};
var uniqueId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
var appBuildId = ({
  id,
  fileName = "build-id.json"
} = {}) => {
  let build = id ?? commitFromEnv() ?? uniqueId();
  return {
    name: "omni:app-build-id",
    config: (_config, { command }) => {
      if (command === "serve")
        build = "dev";
      return {
        define: { "import.meta.env.VITE_BUILD_ID": JSON.stringify(build) }
      };
    },
    generateBundle() {
      const environment = this.environment;
      if (environment && environment.name !== "client")
        return;
      this.emitFile({
        type: "asset",
        fileName,
        source: JSON.stringify({ build })
      });
    }
  };
};
export {
  appBuildId
};
