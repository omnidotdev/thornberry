/**
 * Noticing that an app was deployed again while a tab stayed open. A tab keeps
 * running the code it loaded, so one left open across a deploy misses every
 * fix since, and its lazily loaded chunks start to 404 once the old files are
 * gone. The page compares the build it loaded (baked in by `appBuildId` from
 * `@omnidotdev/thornberry/app-update-vite`) with the build now deployed, then
 * reloads itself when that loses nothing, or offers the reload.
 */
/** Where the deployed build id is served (emitted by `appBuildId`) */
export declare const BUILD_ID_PATH = "/build-id.json";
/** What to do about the deployed build */
export type UpdateAction = "none" | "reload" | "notify";
/** Whether the deployed build differs from the one this page loaded */
export declare const isNewerBuild: (loaded: string | null | undefined, deployed: string | null | undefined) => boolean;
/**
 * What a page does once it knows the deployed build. It reloads itself only
 * when the person has just come back to it and nothing on it would be lost;
 * otherwise it says a new version is ready and leaves the reload to them
 */
export declare const updateAction: ({ loaded, deployed, returning, canReload, }: {
    loaded: string | null | undefined;
    deployed: string | null | undefined;
    /** The person has just come back to the tab (or the page hit a missing chunk) */
    returning: boolean;
    /** Nothing on the page would be lost to a reload */
    canReload: boolean;
}) => UpdateAction;
/** The deployed build id, or null when it can't be read */
export declare const fetchDeployedBuild: (path?: string) => Promise<string | null>;
type ReloadGuard = () => boolean;
/**
 * Hold off automatic reloads while `isBusy` returns true (a draft kept in
 * state, an upload, a long-running action the built-in checks can't see). The
 * notice still offers the reload, which the person can choose
 * @returns Removes the guard
 */
export declare const blockReloadWhile: (isBusy: ReloadGuard) => (() => void);
/** Hook form of {@link blockReloadWhile}, removed on unmount */
export declare const useReloadGuard: (isBusy: ReloadGuard) => void;
/** Whether a field on the page holds text the person typed and hasn't sent */
export declare const hasUnsavedInput: () => boolean;
/**
 * Whether reloading now loses nothing: no request running (when
 * `requests`), no typed text left unsent, no dialog open, and no page guard
 * holding off
 */
export declare const isReloadSafe: ({ requests }?: {
    requests?: boolean | undefined;
}) => boolean;
/** Whether an error says a lazily loaded file couldn't be fetched */
export declare const isChunkLoadError: (error: unknown) => boolean;
/**
 * Bring the service worker up to date, then wait (up to `timeoutMs`) for the
 * newer worker to take over, so the reload that follows loads the new build.
 * A worker that waits for permission is told to skip waiting
 */
export declare const updateServiceWorker: (timeoutMs?: number) => Promise<void>;
export interface UseAppUpdateOptions {
    /** The build this page loaded, `import.meta.env.VITE_BUILD_ID` */
    build: string | null | undefined;
    /** Where the deployed build id is served */
    path?: string;
    /** How often a visible tab looks for a newer deploy */
    checkEveryMs?: number;
    fetchDeployed?: (path: string) => Promise<string | null>;
    reload?: () => void;
    /** Whether reloading now loses nothing (see `isReloadSafe`) */
    canReload?: (options: {
        requests: boolean;
    }) => boolean;
}
interface AppUpdateState {
    /** A newer build is deployed and the person was not sent to it yet */
    updateReady: boolean;
    /** Load the page again, on the newly deployed build */
    reload: () => void;
    /** Hide the notice until the next deploy */
    dismiss: () => void;
}
/**
 * Look for a newer deploy when the person comes back to the tab (it becomes
 * visible, regains focus, or is restored from the back-forward cache), every
 * few minutes while it is visible, and when a lazily loaded chunk fails.
 * Coming back to a tab that would lose nothing reloads it at once, once per
 * deploy; otherwise `updateReady` turns on so the page can offer the reload
 */
export declare const useAppUpdate: ({ build, path, checkEveryMs, fetchDeployed, reload, canReload, }: UseAppUpdateOptions) => AppUpdateState;
interface AppUpdateNoticeProps extends UseAppUpdateOptions {
    /** The product name, as in "Keystone has been updated" */
    product: string;
    className?: string;
}
/**
 * Keeps a tab on the latest deploy: reloads an idle tab when the person comes
 * back to it, and otherwise shows a small notice with a Reload button. Render
 * it once, near the root of the app
 *
 * @example
 * <AppUpdateNotice product="Keystone" build={import.meta.env.VITE_BUILD_ID} />
 */
export declare const AppUpdateNotice: ({ product, className, ...options }: AppUpdateNoticeProps) => import("react/jsx-runtime").JSX.Element;
export {};
