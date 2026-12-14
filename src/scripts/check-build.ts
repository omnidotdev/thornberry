import { $ } from "bun";

/**
 * Fail when the committed build/ differs from a fresh `build:lib`. Apps import
 * components from the committed build/ (see package.json "exports"), so a
 * library source change merged without a rebuild ships the old components.
 * Runs in CI and before every release; the pre-commit hook keeps build/ fresh
 * locally.
 */

await $`bun run build:lib`;

// Porcelain status catches edited, deleted, and new (untracked) build files
const drift = (await $`git status --porcelain -- build`.text()).trim();

if (drift) {
  console.error(
    "build/ is stale: it does not match the library sources.\n" +
      "Run `bun run build:lib` and commit build/.\n\n" +
      drift,
  );
  process.exit(1);
}

console.warn("build/ matches the library sources");
