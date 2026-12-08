import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import {
  AppUpdateNotice,
  blockReloadWhile,
  isChunkLoadError,
  isNewerBuild,
  updateAction,
  updateServiceWorker,
} from "@/registry/thornberry/components/app-update";

/** Let the awaited build read and the state update settle */
const settle = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 0)));

const comeBack = async () => {
  await act(async () => {
    window.dispatchEvent(new Event("focus"));
  });
  await settle();
};

const setup = ({ build = "old", deployed = "new" as string | null } = {}) => {
  const reload = mock(() => {});
  const fetchDeployed = mock(async () => deployed);

  render(
    <AppUpdateNotice
      product="Keystone"
      build={build}
      fetchDeployed={fetchDeployed}
      reload={reload}
    />,
  );

  return { reload, fetchDeployed };
};

beforeEach(() => {
  window.sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("isNewerBuild", () => {
  test("is true only for two real, different builds", () => {
    expect(isNewerBuild("a", "b")).toBe(true);
    expect(isNewerBuild("a", "a")).toBe(false);
    expect(isNewerBuild("a", null)).toBe(false);
    expect(isNewerBuild(undefined, "b")).toBe(false);
    expect(isNewerBuild("dev", "b")).toBe(false);
    expect(isNewerBuild("a", "unknown")).toBe(false);
  });
});

describe("updateAction", () => {
  test("reloads only on return with nothing to lose", () => {
    const base = { loaded: "a", deployed: "b" };

    expect(updateAction({ ...base, returning: true, canReload: true })).toBe(
      "reload",
    );
    expect(updateAction({ ...base, returning: true, canReload: false })).toBe(
      "notify",
    );
    expect(updateAction({ ...base, returning: false, canReload: true })).toBe(
      "notify",
    );
    expect(
      updateAction({
        loaded: "a",
        deployed: "a",
        returning: true,
        canReload: true,
      }),
    ).toBe("none");
  });
});

describe("isChunkLoadError", () => {
  test("recognizes a missing lazily loaded file in each browser's words", () => {
    expect(
      isChunkLoadError(
        new TypeError("Failed to fetch dynamically imported module: /a.js"),
      ),
    ).toBe(true);
    expect(
      isChunkLoadError(new TypeError("Importing a module script failed.")),
    ).toBe(true);
    expect(
      isChunkLoadError(new Error("error loading dynamically imported module")),
    ).toBe(true);
    expect(
      isChunkLoadError(new Error("Unable to preload CSS for /a.css")),
    ).toBe(true);
    expect(isChunkLoadError(new Error("Network request failed"))).toBe(false);
    expect(isChunkLoadError(undefined)).toBe(false);
  });
});

describe("AppUpdateNotice", () => {
  test("reloads an idle tab when the person comes back after a deploy", async () => {
    const { reload } = setup();

    await comeBack();

    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Keystone has been updated")).toBeNull();
  });

  test("offers the reload instead while typed text is unsent", async () => {
    const { reload } = setup();

    const field = document.createElement("textarea");
    document.body.append(field);
    field.value = "half a message";
    fireEvent.input(field);

    await comeBack();

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toContain(
      "Keystone has been updated",
    );

    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  test("forgets typed text once its form is submitted or the field is emptied", async () => {
    const { reload } = setup();

    const form = document.createElement("form");
    const field = document.createElement("input");
    const emptied = document.createElement("textarea");
    form.append(field);
    document.body.append(form, emptied);
    field.value = "sent";
    fireEvent.input(field);
    fireEvent.submit(form);
    emptied.value = "x";
    fireEvent.input(emptied);
    emptied.value = "";

    await comeBack();

    expect(reload).toHaveBeenCalledTimes(1);
  });

  test("offers the reload while a dialog is open", async () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.dataset.state = "open";
    document.body.append(dialog);

    const { reload } = setup();

    await comeBack();

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByText("Keystone has been updated")).toBeTruthy();
  });

  test("ignores dialogs that are mounted but closed", async () => {
    const closed = document.createElement("div");
    closed.setAttribute("role", "dialog");
    closed.setAttribute("aria-modal", "true");
    closed.dataset.state = "closed";
    closed.hidden = true;
    document.body.append(closed);

    const { reload } = setup();

    await comeBack();

    expect(reload).toHaveBeenCalledTimes(1);
  });

  test("offers the reload while a page guard holds it", async () => {
    const release = blockReloadWhile(() => true);
    const { reload } = setup();

    await comeBack();
    release();

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByText("Keystone has been updated")).toBeTruthy();
  });

  test("offers the reload while a request is running", async () => {
    let finish = () => {};
    const original = window.fetch;
    window.fetch = mock(
      () =>
        new Promise<Response>((resolve) => {
          finish = () => resolve(new Response("{}"));
        }),
    ) as unknown as typeof fetch;

    const { reload } = setup();
    const pending = window.fetch("/api/save", { method: "POST" });

    await comeBack();

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByText("Keystone has been updated")).toBeTruthy();

    finish();
    await pending;
    window.fetch = original;
  });

  test("leaves the page alone on the same or an unreadable build", async () => {
    const { reload } = setup({ deployed: "old" });
    await comeBack();
    cleanup();

    const unreadable = setup({ deployed: null });
    await comeBack();

    expect(reload).not.toHaveBeenCalled();
    expect(unreadable.reload).not.toHaveBeenCalled();
    expect(screen.queryByText("Keystone has been updated")).toBeNull();
  });

  test("never checks without a known loaded build", async () => {
    const { fetchDeployed } = setup({ build: "dev" });

    await comeBack();

    expect(fetchDeployed).not.toHaveBeenCalled();
  });

  test("reloads only once per deploy, then offers the reload", async () => {
    window.sessionStorage.setItem("omni:app-update:reloaded", "new");
    const { reload } = setup();

    await comeBack();

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByText("Keystone has been updated")).toBeTruthy();
  });

  test("reloads when a lazily loaded chunk is gone after a deploy", async () => {
    const { reload } = setup();

    await act(async () => {
      window.dispatchEvent(new Event("vite:preloadError"));
    });
    await settle();

    expect(reload).toHaveBeenCalledTimes(1);
  });

  test("hides the notice when dismissed", async () => {
    const release = blockReloadWhile(() => true);
    setup();

    await comeBack();
    release();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByText("Keystone has been updated")).toBeNull();
  });
});

describe("updateServiceWorker", () => {
  const original = Object.getOwnPropertyDescriptor(navigator, "serviceWorker");

  /** A newer worker that moves through the given states */
  const worker = (state: string) => {
    const listeners = new Set<() => void>();
    const self = {
      state,
      postMessage: mock((_message: unknown) => {}),
      addEventListener: (_type: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_type: string, fn: () => void) =>
        listeners.delete(fn),
      moveTo(next: string) {
        self.state = next;
        for (const fn of [...listeners]) fn();
      },
    };

    return self;
  };

  const install = (registration: unknown) =>
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { getRegistration: async () => registration },
    });

  afterEach(() => {
    if (original) Object.defineProperty(navigator, "serviceWorker", original);
    else delete (navigator as { serviceWorker?: unknown }).serviceWorker;
  });

  test("does nothing for an app without a service worker", async () => {
    install(undefined);

    await expect(updateServiceWorker(50)).resolves.toBeUndefined();
  });

  test("checks for a newer worker and waits for it to take over", async () => {
    const next = worker("installed");
    const update = mock(async () => {});
    install({ active: {}, update, installing: null, waiting: next });

    const done = updateServiceWorker(1_000);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(update).toHaveBeenCalledTimes(1);
    expect(next.postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" });

    next.moveTo("activated");
    await done;
  });

  test("gives up waiting after the timeout", async () => {
    const next = worker("installing");
    install({
      active: {},
      update: async () => {},
      installing: next,
      waiting: null,
    });

    await expect(updateServiceWorker(20)).resolves.toBeUndefined();
  });

  test("returns at once when no newer worker is found", async () => {
    const update = mock(async () => {});
    install({ active: {}, update, installing: null, waiting: null });

    await updateServiceWorker(1_000);

    expect(update).toHaveBeenCalledTimes(1);
  });
});
