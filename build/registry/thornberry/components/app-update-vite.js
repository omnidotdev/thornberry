// src/registry/thornberry/components/app-update-vite.ts
var ID_LENGTH = 16;
var BUILD_ID_PLACEHOLDER = "__omniBuildId00_";
var idFromEnv = () => {
  const env = globalThis.process?.env ?? {};
  const value = env.VITE_BUILD_ID?.trim();
  return value && !["unknown", "dev", "development"].includes(value) ? value : undefined;
};
var fnv1a = (text, seed) => {
  let hash = seed >>> 0;
  for (let i = 0;i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash;
};
var hashBuildFiles = (fileNames) => {
  const text = [...fileNames].sort().join(`
`);
  return [2166136261, 84696351].map((seed) => fnv1a(text, seed).toString(16).padStart(8, "0")).join("").slice(0, ID_LENGTH);
};
var appBuildId = ({
  id,
  fileName = "build-id.json"
} = {}) => {
  const fixed = id ?? idFromEnv();
  let dev = false;
  return {
    name: "omni:app-build-id",
    config: (_config, { command }) => {
      dev = command === "serve";
      const value = dev ? "dev" : fixed ?? BUILD_ID_PLACEHOLDER;
      return {
        define: { "import.meta.env.VITE_BUILD_ID": JSON.stringify(value) }
      };
    },
    generateBundle(_options, bundle) {
      if (dev)
        return;
      const environment = this.environment;
      if (environment && environment.name !== "client")
        return;
      const files = Object.values(bundle ?? {}).filter((file) => file.fileName !== fileName);
      const build = fixed ?? hashBuildFiles(files.map((file) => file.fileName));
      if (!fixed) {
        for (const file of files) {
          if (file.type === "chunk" && file.code?.includes(BUILD_ID_PLACEHOLDER))
            file.code = file.code.replaceAll(BUILD_ID_PLACEHOLDER, build);
        }
      }
      this.emitFile({
        type: "asset",
        fileName,
        source: JSON.stringify({ build })
      });
    }
  };
};
export {
  BUILD_ID_PLACEHOLDER,
  appBuildId,
  hashBuildFiles
};
