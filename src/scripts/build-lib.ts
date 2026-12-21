import { $, Glob } from "bun";

/**
 * Build the Thornberry component library for consumption as a git dependency
 * (the @omnidotdev/providers model): each component compiles to its own ESM
 * module under build/ with a co-located declaration file, so consumers import
 * `@omnidotdev/thornberry/<component>`. Bundled JS resolves the `@/` tsconfig
 * paths and inlines pure utilities; the emitted declarations keep `@/` aliases,
 * which tsc-alias rewrites to relative paths so they resolve in consumers.
 */

const ROOT = "src";
const COMPONENTS_DIR = "src/registry/thornberry/components";

// Peer-provided packages: never bundle, so the consuming app supplies a single
// instance (critical for React and Lexical). Pure class utilities (clsx,
// tailwind-merge, class-variance-authority) are intentionally bundled so
// consumers do not have to install them.
const EXTERNAL = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  "@ark-ui/react",
  "cmdk",
  // CodeMirror core: never bundle, so the consumer supplies ONE instance.
  // @codemirror/state in particular breaks if a second copy is loaded (its
  // facets and state are identity-keyed across the other packages)
  "codemirror",
  "@codemirror/state",
  "@codemirror/view",
  "@codemirror/language",
  "@codemirror/commands",
  "@codemirror/autocomplete",
  // Highlight tags are identity-keyed like @codemirror/state, so a bundled
  // second copy would color nothing
  "@lezer/highlight",
  "lexical",
  "@lexical/html",
  "@lexical/link",
  "@lexical/list",
  "@lexical/markdown",
  "@lexical/react",
  "@lexical/rich-text",
  "@lexical/utils",
  "lucide-react",
  "isomorphic-dompurify",
  // One HotkeyManager per page: scopes, conflict checks and the registration
  // list are module-level state, so a bundled second copy would split them
  "@tanstack/react-hotkeys",
  "@tanstack/hotkeys",
  "@unpic/react",
  "@xyflow/react",
  "@omnidotdev/providers",
  // Externalized so the consumer supplies one instance: @internationalized/date
  // relies on instanceof, which breaks if a second copy is bundled, and cadence
  // is installed directly by consumers (it is a registry dependency)
  "@omnidotdev/cadence",
  "@internationalized/date",
];

const build = async () => {
  // NB: this build must run with NODE_ENV=production (set in the `build:lib`
  // script). Bun.build selects the JSX runtime from NODE_ENV at process start,
  // and the development runtime (jsxDEV) is stubbed out by consumers'
  // production bundlers (@vitejs/plugin-react sets jsxDEV to undefined),
  // crashing every component with "jsxDEV is not a function".
  await $`rm -rf build`;

  const entrypoints: string[] = [];
  for await (const file of new Glob("*.{ts,tsx}").scan({
    cwd: COMPONENTS_DIR,
  })) {
    if (/\.test\.tsx?$/.test(file)) continue;
    entrypoints.push(`${COMPONENTS_DIR}/${file}`);
  }
  // Shared chunks are named after an entrypoint, and the scan order depends on
  // the filesystem, so sort to keep build/ byte-identical on every machine
  entrypoints.sort();

  console.warn(`Bundling ${entrypoints.length} components...`);
  const result = await Bun.build({
    entrypoints,
    outdir: "build",
    root: ROOT,
    target: "browser",
    format: "esm",
    splitting: true,
    external: EXTERNAL,
    naming: {
      entry: "[dir]/[name].[ext]",
      chunk: "chunks/[name]-[hash].[ext]",
    },
  });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    throw new Error("Bun.build failed");
  }

  // Guard against publishing a development JSX build. Bun.build selects the JSX
  // runtime from NODE_ENV; without NODE_ENV=production the bundle imports jsxDEV
  // from react/jsx-dev-runtime, which consumers' production bundlers stub out,
  // crashing every component with "jsxDEV is not a function". Fail loudly so a
  // regression can never reach the committed build/ that consumers install.
  // (grep exits non-zero when nothing matches: the catch is the success path.)
  const devJsxHits = await $`grep -rl jsxDEV build`.text().catch(() => "");
  if (devJsxHits.trim()) {
    throw new Error(
      `Development JSX runtime (jsxDEV) found in build output; rerun build:lib ` +
        `with NODE_ENV=production. Offending files:\n${devJsxHits}`,
    );
  }

  console.warn("Emitting declarations...");
  await $`bunx tsc -p tsconfig.build.json`;
  await $`bunx tsc-alias -p tsconfig.build.json`;

  // Ship the shared consumer base stylesheet (apps import it as
  // "@omnidotdev/thornberry/base.css"). `files: ["build"]` publishes only
  // build/, and the initial `rm -rf build` wipes it, so copy it in here.
  await $`cp src/lib/styles/base.css build/base.css`;

  console.warn("Library build complete.");
};

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
