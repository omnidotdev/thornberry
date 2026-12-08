import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/thornberry/components/button";

/**
 * Noticing that an app was deployed again while a tab stayed open. A tab keeps
 * running the code it loaded, so one left open across a deploy misses every
 * fix since, and its lazily loaded chunks start to 404 once the old files are
 * gone. The page compares the build it loaded (baked in by `appBuildId` from
 * `@omnidotdev/thornberry/app-update-vite`) with the build now deployed, then
 * reloads itself when that loses nothing, or offers the reload.
 */

/** Where the deployed build id is served (emitted by `appBuildId`) */
export const BUILD_ID_PATH = "/build-id.json";

/** How often a visible tab looks for a newer deploy */
const CHECK_EVERY_MS = 5 * 60_000;

/** Fewest milliseconds between two reads of the deployed build */
const MIN_GAP_MS = 30_000;

/** Remembers which deploy this tab already reloaded for, so it never loops */
const RELOADED_KEY = "omni:app-update:reloaded";

/** Build ids that name no real build, which never count as different */
const UNKNOWN_BUILDS = new Set(["", "unknown", "dev", "development"]);

/** What to do about the deployed build */
export type UpdateAction = "none" | "reload" | "notify";

/** Whether the deployed build differs from the one this page loaded */
export const isNewerBuild = (
  loaded: string | null | undefined,
  deployed: string | null | undefined,
): boolean =>
  Boolean(
    loaded &&
      deployed &&
      !UNKNOWN_BUILDS.has(loaded) &&
      !UNKNOWN_BUILDS.has(deployed) &&
      loaded !== deployed,
  );

/**
 * What a page does once it knows the deployed build. It reloads itself only
 * when the person has just come back to it and nothing on it would be lost;
 * otherwise it says a new version is ready and leaves the reload to them
 */
export const updateAction = ({
  loaded,
  deployed,
  returning,
  canReload,
}: {
  loaded: string | null | undefined;
  deployed: string | null | undefined;
  /** The person has just come back to the tab (or the page hit a missing chunk) */
  returning: boolean;
  /** Nothing on the page would be lost to a reload */
  canReload: boolean;
}): UpdateAction => {
  if (!isNewerBuild(loaded, deployed)) return "none";

  return returning && canReload ? "reload" : "notify";
};

/** The deployed build id, or null when it can't be read */
export const fetchDeployedBuild = async (
  path: string = BUILD_ID_PATH,
): Promise<string | null> => {
  try {
    // The timestamp keeps every cache (browser, CDN) out of the answer
    const url = `${path}${path.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const res = await fetch(url, {
      cache: "no-store",
      headers: { accept: "application/json" },
    });

    if (!res.ok) return null;

    const body = (await res.json()) as { build?: unknown };

    return typeof body.build === "string" ? body.build : null;
  } catch {
    return null;
  }
};

/* ------------------------------------------------------------------------ */
/* Whether a reload would lose anything                                     */
/* ------------------------------------------------------------------------ */

type ReloadGuard = () => boolean;

/** Page-specific checks; each returns true while a reload would lose work */
const guards = new Set<ReloadGuard>();

/**
 * Hold off automatic reloads while `isBusy` returns true (a draft kept in
 * state, an upload, a long-running action the built-in checks can't see). The
 * notice still offers the reload, which the person can choose
 * @returns Removes the guard
 */
export const blockReloadWhile = (isBusy: ReloadGuard): (() => void) => {
  guards.add(isBusy);

  return () => {
    guards.delete(isBusy);
  };
};

/** Hook form of {@link blockReloadWhile}, removed on unmount */
export const useReloadGuard = (isBusy: ReloadGuard) => {
  const ref = useRef(isBusy);
  ref.current = isBusy;

  useEffect(() => blockReloadWhile(() => ref.current()), []);
};

/** Requests still running, other than the build check itself */
let inFlight = 0;

/** Whether the request is a long-lived stream that never counts as an action */
const isEventStream = (input: RequestInfo | URL, init?: RequestInit) => {
  const headers = new Headers(
    init?.headers ?? (input instanceof Request ? input.headers : undefined),
  );

  return (headers.get("accept") ?? "").includes("text/event-stream");
};

const requestUrl = (input: RequestInfo | URL) =>
  typeof input === "string"
    ? input
    : input instanceof URL
      ? input.href
      : input.url;

const TRACKED = Symbol.for("omni.app-update.fetch");

/** Count running requests, so a reload never cuts one off */
const trackRequests = () => {
  const current = window.fetch as typeof fetch & { [TRACKED]?: true };

  if (current[TRACKED]) return;

  const tracked = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const counted =
        !requestUrl(input).includes(BUILD_ID_PATH) &&
        !isEventStream(input, init);

      if (counted) inFlight += 1;

      try {
        return await current(input, init);
      } finally {
        if (counted) inFlight -= 1;
      }
    },
    { [TRACKED]: true as const },
  );

  window.fetch = tracked as unknown as typeof fetch;
};

/** Text fields the person typed into, while they stay on the page */
const typedInto = new Set<HTMLElement>();

const TEXT_INPUT_TYPES = new Set([
  "",
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number",
]);

const isTextField = (el: EventTarget | null): el is HTMLElement => {
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(el.type);

  return el instanceof HTMLElement && el.isContentEditable;
};

const fieldText = (el: HTMLElement) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
    ? el.value
    : (el.textContent ?? "");

/** Watch what the person types, and forget a form once it is submitted */
const trackInput = () => {
  const onInput = (event: Event) => {
    if (!isTextField(event.target)) return;
    if (event.target.closest("[data-reload-safe]")) return;

    typedInto.add(event.target);
  };

  const onSubmit = (event: Event) => {
    if (!(event.target instanceof HTMLFormElement)) return;

    for (const el of typedInto) {
      if (event.target.contains(el)) typedInto.delete(el);
    }
  };

  document.addEventListener("input", onInput, true);
  document.addEventListener("submit", onSubmit, true);
  document.addEventListener("reset", onSubmit, true);

  return () => {
    document.removeEventListener("input", onInput, true);
    document.removeEventListener("submit", onSubmit, true);
    document.removeEventListener("reset", onSubmit, true);
  };
};

/** Whether a field on the page holds text the person typed and hasn't sent */
export const hasUnsavedInput = (): boolean => {
  for (const el of typedInto) {
    if (!el.isConnected) {
      typedInto.delete(el);
      continue;
    }

    if (fieldText(el).trim() !== "") return true;
  }

  return false;
};

/**
 * Open dialogs, sheets and popovers. Component libraries keep closed ones
 * mounted (hidden, `data-state="closed"`, often still `aria-modal`), so those
 * must not count
 */
const OPEN_DIALOG = [
  "dialog[open]",
  '[role="dialog"][data-state="open"]',
  '[role="alertdialog"][data-state="open"]',
  '[aria-modal="true"]:not([data-state])',
]
  .map((selector) => `${selector}:not([hidden])`)
  .join(", ");

/** Whether a dialog, sheet or popover is open, which a reload would close */
const hasOpenDialog = () => document.querySelector(OPEN_DIALOG) !== null;

/**
 * Whether reloading now loses nothing: no request running (when
 * `requests`), no typed text left unsent, no dialog open, and no page guard
 * holding off
 */
export const isReloadSafe = ({ requests = true } = {}): boolean => {
  if (requests && inFlight > 0) return false;
  if (hasUnsavedInput() || hasOpenDialog()) return false;

  for (const guard of guards) {
    if (guard()) return false;
  }

  return true;
};

/* ------------------------------------------------------------------------ */
/* Chunks that no longer exist                                              */
/* ------------------------------------------------------------------------ */

const CHUNK_ERROR =
  /dynamically imported module|importing a module script failed|error loading dynamically imported module|loading (css )?chunk [\w-]+ failed|unable to preload css/i;

/** Whether an error says a lazily loaded file couldn't be fetched */
export const isChunkLoadError = (error: unknown): boolean => {
  if (!error) return false;

  const message =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === "string"
        ? error
        : "";

  return CHUNK_ERROR.test(message);
};

/** Whether this tab already reloaded once for `build` */
const reloadedFor = (build: string): boolean => {
  try {
    return window.sessionStorage.getItem(RELOADED_KEY) === build;
  } catch {
    // Without storage there is no loop guard, so never reload by itself
    return true;
  }
};

const rememberReload = (build: string) => {
  try {
    window.sessionStorage.setItem(RELOADED_KEY, build);
  } catch {
    // Ignored: reloadedFor already refuses without storage
  }
};

/* ------------------------------------------------------------------------ */
/* Service workers                                                          */
/* ------------------------------------------------------------------------ */

/** Longest a reload waits for a newer service worker to take over */
const WORKER_WAIT_MS = 10_000;

/**
 * Ask the browser to fetch the app's service worker again. An app that caches
 * its pages offline (a PWA) keeps serving the build its worker saved, so a
 * plain reload would land on the old build and the notice would come back
 */
const checkServiceWorker = async (): Promise<
  ServiceWorkerRegistration | undefined
> => {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator))
    return undefined;

  try {
    const registration = await navigator.serviceWorker.getRegistration();

    if (!registration?.active) return undefined;

    await registration.update();

    return registration;
  } catch {
    return undefined;
  }
};

/**
 * Bring the service worker up to date, then wait (up to `timeoutMs`) for the
 * newer worker to take over, so the reload that follows loads the new build.
 * A worker that waits for permission is told to skip waiting
 */
export const updateServiceWorker = async (
  timeoutMs: number = WORKER_WAIT_MS,
): Promise<void> => {
  const registration = await checkServiceWorker();
  const next = registration?.installing ?? registration?.waiting;

  if (!next) return;

  await new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      next.removeEventListener("statechange", onState);
      resolve();
    };
    const onState = () => {
      if (next.state === "installed")
        next.postMessage({ type: "SKIP_WAITING" });
      if (next.state === "activated" || next.state === "redundant") finish();
    };
    const timer = setTimeout(finish, timeoutMs);

    next.addEventListener("statechange", onState);
    onState();
  });
};

/* ------------------------------------------------------------------------ */
/* Hook                                                                     */
/* ------------------------------------------------------------------------ */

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
  canReload?: (options: { requests: boolean }) => boolean;
}

interface AppUpdateState {
  /** A newer build is deployed and the person was not sent to it yet */
  updateReady: boolean;
  /** Load the page again, on the newly deployed build */
  reload: () => void;
  /** Hide the notice until the next deploy */
  dismiss: () => void;
}

/** Reload onto the deployed build, past any service worker's saved copy */
const reloadPage = () => {
  void updateServiceWorker().finally(() => window.location.reload());
};

/**
 * Look for a newer deploy when the person comes back to the tab (it becomes
 * visible, regains focus, or is restored from the back-forward cache), every
 * few minutes while it is visible, and when a lazily loaded chunk fails.
 * Coming back to a tab that would lose nothing reloads it at once, once per
 * deploy; otherwise `updateReady` turns on so the page can offer the reload
 */
export const useAppUpdate = ({
  build,
  path = BUILD_ID_PATH,
  checkEveryMs = CHECK_EVERY_MS,
  fetchDeployed = fetchDeployedBuild,
  reload = reloadPage,
  canReload = isReloadSafe,
}: UseAppUpdateOptions): AppUpdateState => {
  const [ready, setReady] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);

  const options = useRef({ fetchDeployed, reload, canReload });
  options.current = { fetchDeployed, reload, canReload };

  useEffect(() => {
    if (!build || UNKNOWN_BUILDS.has(build)) return;

    trackRequests();
    const stopInput = trackInput();

    let lastRead = 0;
    let deployed: string | null = null;
    let reloading = false;
    let workerCheckedFor: string | null = null;

    const decide = (returning: boolean, safe: boolean) => {
      const action = updateAction({
        loaded: build,
        deployed,
        returning,
        canReload: safe,
      });

      if (action === "none" || reloading) return;

      // Fetch the newer worker now, so a reload later is quick and lands on
      // the new build
      if (deployed && deployed !== workerCheckedFor) {
        workerCheckedFor = deployed;
        void checkServiceWorker();
      }

      if (action === "reload" && deployed && !reloadedFor(deployed)) {
        reloading = true;
        rememberReload(deployed);
        options.current.reload();
        return;
      }

      setReady(deployed);
    };

    const check = async ({
      returning,
      force = false,
    }: {
      returning: boolean;
      force?: boolean;
    }) => {
      if (reloading) return;

      // Taken before anything the return itself starts (refetch on focus), so
      // only work that was already running holds the reload
      const safeBefore = returning
        ? options.current.canReload({ requests: true })
        : false;

      const now = Date.now();
      const known = isNewerBuild(build, deployed);

      if (!known && (force || now - lastRead >= MIN_GAP_MS)) {
        lastRead = now;
        deployed = await options.current.fetchDeployed(path);
      }

      // Something typed or opened while the build was read still counts
      const safe = safeBefore && options.current.canReload({ requests: false });

      decide(returning, safe);
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible")
        void check({ returning: true });
    };
    const onFocus = () => void check({ returning: true });
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void check({ returning: true, force: true });
    };

    const onChunkError = async () => {
      if (reloading) return;

      deployed = await options.current.fetchDeployed(path);
      lastRead = Date.now();

      decide(true, options.current.canReload({ requests: false }));
    };
    const onPreloadError = () => void onChunkError();
    const onRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadError(event.reason)) void onChunkError();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("vite:preloadError", onPreloadError);
    window.addEventListener("unhandledrejection", onRejection);

    const timer = setInterval(() => {
      if (document.visibilityState === "visible")
        void check({ returning: false });
    }, checkEveryMs);

    return () => {
      stopInput();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("vite:preloadError", onPreloadError);
      window.removeEventListener("unhandledrejection", onRejection);
      clearInterval(timer);
    };
  }, [build, path, checkEveryMs]);

  const reloadNow = useCallback(() => {
    if (ready) rememberReload(ready);
    options.current.reload();
  }, [ready]);

  const dismiss = useCallback(() => setDismissed(ready), [ready]);

  return {
    updateReady: ready !== null && ready !== dismissed,
    reload: reloadNow,
    dismiss,
  };
};

/* ------------------------------------------------------------------------ */
/* Notice                                                                   */
/* ------------------------------------------------------------------------ */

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
export const AppUpdateNotice = ({
  product,
  className,
  ...options
}: AppUpdateNoticeProps) => {
  const { updateReady, reload, dismiss } = useAppUpdate(options);

  return (
    // The live region stays mounted so screen readers announce the notice
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:justify-end",
        className,
      )}
    >
      {updateReady && (
        <div
          data-slot="app-update-notice"
          className="bg-popover text-popover-foreground pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border p-3 pl-4 shadow-lg"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{product} has been updated</p>
            <p className="text-muted-foreground text-xs">
              Reload to get the latest version.
            </p>
          </div>

          <Button size="sm" onClick={reload}>
            Reload
          </Button>

          <Button
            size="icon"
            variant="ghost"
            className="size-8"
            aria-label="Dismiss"
            onClick={dismiss}
          >
            <X aria-hidden />
          </Button>
        </div>
      )}
    </div>
  );
};
