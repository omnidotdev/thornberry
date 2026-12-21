import { afterEach, beforeAll, describe, expect, mock, test } from "bun:test";

import { act, cleanup, render } from "@testing-library/react";

import { CommandPalette } from "@/registry/thornberry/components/command-palette";
import {
  Sidebar,
  SidebarProvider,
} from "@/registry/thornberry/components/sidebar";
import {
  GLOBAL_HOTKEYS,
  hotkeyLabel,
  toHotkey,
  useHotkey,
} from "@/registry/thornberry/components/use-hotkeys";

import type { ReactNode } from "react";

const setPlatform = (platform: string) => {
  Object.defineProperty(navigator, "platform", {
    value: platform,
    configurable: true,
  });
};

beforeAll(() => {
  setPlatform("Linux x86_64");
});

afterEach(() => {
  cleanup();
  setPlatform("Linux x86_64");
});

/** Press a key on `target` (default `document.body`); returns the event */
const press = (
  init: KeyboardEventInit & { key: string },
  target: Element = document.body,
) => {
  const event = new KeyboardEvent("keydown", {
    bubbles: true,
    cancelable: true,
    ...init,
  });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
};

const letter = (key: string, init: KeyboardEventInit = {}) => ({
  key,
  code: `Key${key.toUpperCase()}`,
  ...init,
});

/** Every legacy binding string found across the fleet's apps and constants */
const FLEET_BINDINGS: Record<string, string> = {
  "mod+k": "Mod+K",
  "mod+p": "Mod+P",
  "mod+n": "Mod+N",
  "mod+d": "Mod+D",
  "mod+enter": "Mod+Enter",
  "shift+slash": "?",
  "shift+p": "Shift+P",
  "shift+o": "Shift+O",
  slash: "/",
  "/": "/",
  escape: "Escape",
  enter: "Enter",
  t: "T",
  b: "B",
  j: "J",
  k: "K",
  a: "A",
  c: "C",
  d: "D",
  f: "F",
  l: "L",
  m: "M",
  p: "P",
  s: "S",
  v: "V",
  "1": "1",
  "4": "4",
};

describe("toHotkey", () => {
  test("converts every legacy fleet binding to its TanStack chord", () => {
    for (const [legacy, chord] of Object.entries(FLEET_BINDINGS)) {
      expect(toHotkey(legacy)).toBe(chord as never);
    }
  });

  test("leaves TanStack-format bindings unchanged", () => {
    for (const chord of Object.values(GLOBAL_HOTKEYS)) {
      expect(toHotkey(chord)).toBe(chord);
    }
    expect(toHotkey("Mod+Shift+Z")).toBe("Mod+Shift+Z");
    expect(toHotkey("Escape")).toBe("Escape");
  });
});

describe("hotkeyLabel parity", () => {
  test("renders a legacy binding and its TanStack chord identically", () => {
    for (const platform of ["MacIntel", "Linux x86_64"]) {
      setPlatform(platform);
      for (const legacy of Object.keys(FLEET_BINDINGS)) {
        expect(hotkeyLabel(toHotkey(legacy))).toBe(hotkeyLabel(legacy));
      }
    }
  });

  test("keeps the earlier labels for the global hotkeys", () => {
    setPlatform("MacIntel");
    expect(hotkeyLabel(GLOBAL_HOTKEYS.commandPalette)).toBe("⌘K");
    expect(hotkeyLabel(GLOBAL_HOTKEYS.showShortcuts)).toBe("?");
    expect(hotkeyLabel(GLOBAL_HOTKEYS.toggleTheme)).toBe("T");
    expect(hotkeyLabel(GLOBAL_HOTKEYS.toggleSidebar)).toBe("B");
    setPlatform("Linux x86_64");
    expect(hotkeyLabel(GLOBAL_HOTKEYS.commandPalette)).toBe("Ctrl+K");
    expect(hotkeyLabel("Mod+Shift+Z")).toBe("Ctrl+Shift+Z");
  });
});

const withInput = (children: ReactNode) => (
  <>
    {children}
    <input aria-label="field" />
  </>
);

const Native = ({ onFire }: { onFire: () => void }) => {
  useHotkey(GLOBAL_HOTKEYS.commandPalette, onFire);
  return null;
};

describe("useHotkey", () => {
  test("fires a Mod chord inside a form field and prevents the default", () => {
    const onFire = mock();
    const { getByLabelText } = render(withInput(<Native onFire={onFire} />));
    const event = press(
      { key: "k", code: "KeyK", ctrlKey: true },
      getByLabelText("field"),
    );
    expect(onFire).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });
});

describe("shared components on TanStack Hotkeys", () => {
  test("the command palette toggles with Mod+K, also from its own input", () => {
    Element.prototype.scrollIntoView ??= () => {};
    const onOpenChange = mock();
    const { baseElement } = render(
      <CommandPalette commands={[]} onOpenChange={onOpenChange} />,
    );

    const opening = press({ key: "k", code: "KeyK", ctrlKey: true });
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(opening.defaultPrevented).toBe(true);

    const input = baseElement.querySelector("[role=combobox]");
    expect(input).not.toBeNull();
    press({ key: "k", code: "KeyK", ctrlKey: true }, input as Element);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  test("the sidebar toggles with B, but not while typing", () => {
    const { container, getByLabelText } = render(
      <SidebarProvider>
        <Sidebar>Nav</Sidebar>
        <input aria-label="field" />
      </SidebarProvider>,
    );
    const state = () =>
      container.querySelector("[data-state]")?.getAttribute("data-state");
    expect(state()).toBe("expanded");

    press(letter("b"), getByLabelText("field"));
    expect(state()).toBe("expanded");

    press(letter("b"));
    expect(state()).toBe("collapsed");
  });
});
