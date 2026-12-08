import {
  Button2
} from "../../../chunks/ai-describe-panel-h4yrvya3.js";
import {
  cn
} from "../../../chunks/ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/app-update.tsx
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var BUILD_ID_PATH = "/build-id.json";
var CHECK_EVERY_MS = 5 * 60000;
var MIN_GAP_MS = 30000;
var RELOADED_KEY = "omni:app-update:reloaded";
var UNKNOWN_BUILDS = new Set(["", "unknown", "dev", "development"]);
var isNewerBuild = (loaded, deployed) => Boolean(loaded && deployed && !UNKNOWN_BUILDS.has(loaded) && !UNKNOWN_BUILDS.has(deployed) && loaded !== deployed);
var updateAction = ({
  loaded,
  deployed,
  returning,
  canReload
}) => {
  if (!isNewerBuild(loaded, deployed))
    return "none";
  return returning && canReload ? "reload" : "notify";
};
var fetchDeployedBuild = async (path = BUILD_ID_PATH) => {
  try {
    const url = `${path}${path.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const res = await fetch(url, {
      cache: "no-store",
      headers: { accept: "application/json" }
    });
    if (!res.ok)
      return null;
    const body = await res.json();
    return typeof body.build === "string" ? body.build : null;
  } catch {
    return null;
  }
};
var guards = new Set;
var blockReloadWhile = (isBusy) => {
  guards.add(isBusy);
  return () => {
    guards.delete(isBusy);
  };
};
var useReloadGuard = (isBusy) => {
  const ref = useRef(isBusy);
  ref.current = isBusy;
  useEffect(() => blockReloadWhile(() => ref.current()), []);
};
var inFlight = 0;
var isEventStream = (input, init) => {
  const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
  return (headers.get("accept") ?? "").includes("text/event-stream");
};
var requestUrl = (input) => typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
var TRACKED = Symbol.for("omni.app-update.fetch");
var trackRequests = () => {
  const current = window.fetch;
  if (current[TRACKED])
    return;
  const tracked = Object.assign(async (input, init) => {
    const counted = !requestUrl(input).includes(BUILD_ID_PATH) && !isEventStream(input, init);
    if (counted)
      inFlight += 1;
    try {
      return await current(input, init);
    } finally {
      if (counted)
        inFlight -= 1;
    }
  }, { [TRACKED]: true });
  window.fetch = tracked;
};
var typedInto = new Set;
var TEXT_INPUT_TYPES = new Set([
  "",
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number"
]);
var isTextField = (el) => {
  if (el instanceof HTMLTextAreaElement)
    return true;
  if (el instanceof HTMLInputElement)
    return TEXT_INPUT_TYPES.has(el.type);
  return el instanceof HTMLElement && el.isContentEditable;
};
var fieldText = (el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : el.textContent ?? "";
var trackInput = () => {
  const onInput = (event) => {
    if (!isTextField(event.target))
      return;
    if (event.target.closest("[data-reload-safe]"))
      return;
    typedInto.add(event.target);
  };
  const onSubmit = (event) => {
    if (!(event.target instanceof HTMLFormElement))
      return;
    for (const el of typedInto) {
      if (event.target.contains(el))
        typedInto.delete(el);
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
var hasUnsavedInput = () => {
  for (const el of typedInto) {
    if (!el.isConnected) {
      typedInto.delete(el);
      continue;
    }
    if (fieldText(el).trim() !== "")
      return true;
  }
  return false;
};
var OPEN_DIALOG = [
  "dialog[open]",
  '[role="dialog"][data-state="open"]',
  '[role="alertdialog"][data-state="open"]',
  '[aria-modal="true"]:not([data-state])'
].map((selector) => `${selector}:not([hidden])`).join(", ");
var hasOpenDialog = () => document.querySelector(OPEN_DIALOG) !== null;
var isReloadSafe = ({ requests = true } = {}) => {
  if (requests && inFlight > 0)
    return false;
  if (hasUnsavedInput() || hasOpenDialog())
    return false;
  for (const guard of guards) {
    if (guard())
      return false;
  }
  return true;
};
var CHUNK_ERROR = /dynamically imported module|importing a module script failed|error loading dynamically imported module|loading (css )?chunk [\w-]+ failed|unable to preload css/i;
var isChunkLoadError = (error) => {
  if (!error)
    return false;
  const message = error instanceof Error ? `${error.name} ${error.message}` : typeof error === "string" ? error : "";
  return CHUNK_ERROR.test(message);
};
var reloadedFor = (build) => {
  try {
    return window.sessionStorage.getItem(RELOADED_KEY) === build;
  } catch {
    return true;
  }
};
var rememberReload = (build) => {
  try {
    window.sessionStorage.setItem(RELOADED_KEY, build);
  } catch {}
};
var WORKER_WAIT_MS = 1e4;
var checkServiceWorker = async () => {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator))
    return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration?.active)
      return;
    await registration.update();
    return registration;
  } catch {
    return;
  }
};
var updateServiceWorker = async (timeoutMs = WORKER_WAIT_MS) => {
  const registration = await checkServiceWorker();
  const next = registration?.installing ?? registration?.waiting;
  if (!next)
    return;
  await new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      next.removeEventListener("statechange", onState);
      resolve();
    };
    const onState = () => {
      if (next.state === "installed")
        next.postMessage({ type: "SKIP_WAITING" });
      if (next.state === "activated" || next.state === "redundant")
        finish();
    };
    const timer = setTimeout(finish, timeoutMs);
    next.addEventListener("statechange", onState);
    onState();
  });
};
var reloadPage = () => {
  updateServiceWorker().finally(() => window.location.reload());
};
var useAppUpdate = ({
  build,
  path = BUILD_ID_PATH,
  checkEveryMs = CHECK_EVERY_MS,
  fetchDeployed = fetchDeployedBuild,
  reload = reloadPage,
  canReload = isReloadSafe
}) => {
  const [ready, setReady] = useState(null);
  const [dismissed, setDismissed] = useState(null);
  const options = useRef({ fetchDeployed, reload, canReload });
  options.current = { fetchDeployed, reload, canReload };
  useEffect(() => {
    if (!build || UNKNOWN_BUILDS.has(build))
      return;
    trackRequests();
    const stopInput = trackInput();
    let lastRead = 0;
    let deployed = null;
    let reloading = false;
    let workerCheckedFor = null;
    const decide = (returning, safe) => {
      const action = updateAction({
        loaded: build,
        deployed,
        returning,
        canReload: safe
      });
      if (action === "none" || reloading)
        return;
      if (deployed && deployed !== workerCheckedFor) {
        workerCheckedFor = deployed;
        checkServiceWorker();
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
      force = false
    }) => {
      if (reloading)
        return;
      const safeBefore = returning ? options.current.canReload({ requests: true }) : false;
      const now = Date.now();
      const known = isNewerBuild(build, deployed);
      if (!known && (force || now - lastRead >= MIN_GAP_MS)) {
        lastRead = now;
        deployed = await options.current.fetchDeployed(path);
      }
      const safe = safeBefore && options.current.canReload({ requests: false });
      decide(returning, safe);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible")
        check({ returning: true });
    };
    const onFocus = () => void check({ returning: true });
    const onPageShow = (event) => {
      if (event.persisted)
        check({ returning: true, force: true });
    };
    const onChunkError = async () => {
      if (reloading)
        return;
      deployed = await options.current.fetchDeployed(path);
      lastRead = Date.now();
      decide(true, options.current.canReload({ requests: false }));
    };
    const onPreloadError = () => void onChunkError();
    const onRejection = (event) => {
      if (isChunkLoadError(event.reason))
        onChunkError();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("vite:preloadError", onPreloadError);
    window.addEventListener("unhandledrejection", onRejection);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible")
        check({ returning: false });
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
    if (ready)
      rememberReload(ready);
    options.current.reload();
  }, [ready]);
  const dismiss = useCallback(() => setDismissed(ready), [ready]);
  return {
    updateReady: ready !== null && ready !== dismissed,
    reload: reloadNow,
    dismiss
  };
};
var AppUpdateNotice = ({
  product,
  className,
  ...options
}) => {
  const { updateReady, reload, dismiss } = useAppUpdate(options);
  return /* @__PURE__ */ jsx("div", {
    role: "status",
    "aria-live": "polite",
    className: cn("pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:justify-end", className),
    children: updateReady && /* @__PURE__ */ jsxs("div", {
      "data-slot": "app-update-notice",
      className: "bg-popover text-popover-foreground pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border p-3 pl-4 shadow-lg",
      children: [
        /* @__PURE__ */ jsxs("div", {
          className: "min-w-0 flex-1",
          children: [
            /* @__PURE__ */ jsxs("p", {
              className: "text-sm font-medium",
              children: [
                product,
                " has been updated"
              ]
            }),
            /* @__PURE__ */ jsx("p", {
              className: "text-muted-foreground text-xs",
              children: "Reload to get the latest version."
            })
          ]
        }),
        /* @__PURE__ */ jsx(Button2, {
          size: "sm",
          onClick: reload,
          children: "Reload"
        }),
        /* @__PURE__ */ jsx(Button2, {
          size: "icon",
          variant: "ghost",
          className: "size-8",
          "aria-label": "Dismiss",
          onClick: dismiss,
          children: /* @__PURE__ */ jsx(X, {
            "aria-hidden": true
          })
        })
      ]
    })
  });
};
export {
  AppUpdateNotice,
  BUILD_ID_PATH,
  blockReloadWhile,
  fetchDeployedBuild,
  hasUnsavedInput,
  isChunkLoadError,
  isNewerBuild,
  isReloadSafe,
  updateAction,
  updateServiceWorker,
  useAppUpdate,
  useReloadGuard
};
