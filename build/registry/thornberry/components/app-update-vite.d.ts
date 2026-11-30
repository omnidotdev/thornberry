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
/**
 * Give each build an id, readable by the app as `import.meta.env.VITE_BUILD_ID`
 * and served at `/build-id.json` (`{ "build": "<id>" }`). In `vite dev` the id
 * is "dev", which never counts as a new version
 */
export declare const appBuildId: ({ id, fileName, }?: AppBuildIdOptions) => Plugin;
export {};
