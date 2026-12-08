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
/**
 * Stands in for the id until the files are hashed. It has the id's length, so
 * swapping it in leaves source map columns where they were
 */
export declare const BUILD_ID_PLACEHOLDER = "__omniBuildId00_";
/**
 * The id of a set of built files. Vite names the files after their contents,
 * so the sorted names are enough to tell two builds apart; an unchanged build
 * gives the same id. Two differently seeded hashes make up its 16 characters
 */
export declare const hashBuildFiles: (fileNames: Iterable<string>) => string;
/**
 * Give each build an id, readable by the app as `import.meta.env.VITE_BUILD_ID`
 * and served at `/build-id.json` (`{ "build": "<id>" }`). In `vite dev` the id
 * is "dev", which never counts as a new version
 */
export declare const appBuildId: ({ id, fileName, }?: AppBuildIdOptions) => Plugin;
export {};
