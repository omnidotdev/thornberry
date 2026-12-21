import {
  HotkeysProvider,
  normalizeHotkey,
  useHotkey,
} from "@tanstack/react-hotkeys";
import { useMemo } from "react";

import type { HotkeyChord, UseHotkeyOptions } from "@tanstack/react-hotkeys";

/**
 * Shared hotkey surface for Omni apps, built on TanStack Hotkeys: a single
 * import source for {@link useHotkey}, the normalized global bindings every
 * product shares, and a label helper so shortcuts render identically product to
 * product. Apps extend {@link GLOBAL_HOTKEYS} with their own keys and bind them
 * with {@link useHotkey}.
 */

/** Shortcuts every Omni app binds the same way. Extend per app as needed. */
export const GLOBAL_HOTKEYS = {
  /** Toggle the command palette. */
  commandPalette: "Mod+K",
  /** Toggle light/dark theme. */
  toggleTheme: "T",
  /** Collapse or expand the sidebar. */
  toggleSidebar: "B",
  /** Show the keyboard shortcuts list. */
  showShortcuts: "?",
} as const satisfies Record<string, HotkeyChord>;

/** Modifier tokens in either binding format, keyed by their lowercase form */
const MODIFIERS: Record<string, string> = {
  mod: "Mod",
  ctrl: "Control",
  control: "Control",
  shift: "Shift",
  alt: "Alt",
  option: "Alt",
  meta: "Meta",
  cmd: "Meta",
  command: "Meta",
};

/** Named key tokens in either binding format, keyed by their lowercase form */
const NAMED_KEYS: Record<string, string> = {
  slash: "/",
  backslash: "\\",
  comma: ",",
  period: ".",
  dot: ".",
  minus: "-",
  equal: "=",
  semicolon: ";",
  quote: "'",
  backquote: "`",
  bracketleft: "[",
  bracketright: "]",
  esc: "Escape",
  escape: "Escape",
  enter: "Enter",
  return: "Enter",
  space: "Space",
  tab: "Tab",
  backspace: "Backspace",
  del: "Delete",
  delete: "Delete",
  insert: "Insert",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown",
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  arrowup: "ArrowUp",
  arrowdown: "ArrowDown",
  arrowleft: "ArrowLeft",
  arrowright: "ArrowRight",
};

/**
 * Convert one binding to a TanStack Hotkeys chord. Accepts the TanStack format
 * (`Mod+K`, `?`, `Escape`) unchanged, and the older lowercase format
 * (`mod+k`, `shift+slash`, `escape`) still used by app constants.
 */
const toChord = (binding: string): HotkeyChord => {
  const tokens = binding
    .trim()
    .split("+")
    .map((token) => token.trim())
    .filter(Boolean);

  const modifiers: string[] = [];
  let key = "";

  for (const token of tokens) {
    const lower = token.toLowerCase();
    const modifier = MODIFIERS[lower];

    if (modifier) {
      if (!modifiers.includes(modifier)) modifiers.push(modifier);
      continue;
    }

    key =
      NAMED_KEYS[lower] ??
      (/^f\d{1,2}$/.test(lower) ? lower.toUpperCase() : null) ??
      (token.length === 1 ? token.toUpperCase() : token);
  }

  // `shift+slash` is the `?` key; TanStack binds the character itself so it
  // follows the keyboard layout
  if (key === "/" && modifiers.includes("Shift")) {
    modifiers.splice(modifiers.indexOf("Shift"), 1);
    key = "?";
  }

  return normalizeHotkey([...modifiers, key].join("+"));
};

/**
 * Convert a binding in either format to a TanStack Hotkeys chord, e.g. for
 * passing an app constant such as `"mod+enter"` to {@link useHotkey}.
 */
export const toHotkey = (binding: string): HotkeyChord => toChord(binding);

const isApplePlatform = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.platform);

/**
 * Named key tokens that should render as their glyph rather than the raw word
 * (e.g. `slash` as `/`). The lookup is case-insensitive via the token's
 * lowercase form, so both binding formats render the same.
 */
const NAMED_KEY_GLYPHS: Record<string, string> = {
  slash: "/",
  space: "Space",
  escape: "Esc",
  esc: "Esc",
  enter: "Enter",
  return: "Enter",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  comma: ",",
  period: ".",
  dot: ".",
};

/**
 * Render a binding as a human label, e.g. `Mod+K` (or the older `mod+k`)
 * becomes `⌘K` on Apple platforms and `Ctrl+K` elsewhere. Use for shortcut hints
 * (pair with the `Kbd` chip) so the displayed key matches the bound key.
 *
 * Named keys render as their glyph (`slash` becomes `/`, `Escape` becomes
 * `Esc`, the arrows become `↑↓←→`), and the `?` key (also written
 * `shift+slash`) renders as `?` on every platform rather than a literal `⇧/` /
 * `Shift+Slash`.
 */
export const hotkeyLabel = (hotkey: string): string => {
  const apple = isApplePlatform();

  const parts = hotkey.split("+");

  // `shift+slash` is the older spelling of the `?` key; render it as the single
  // `?` glyph regardless of part order or platform
  const normalized = parts.map((part) => part.trim().toLowerCase());
  if (
    normalized.length === 2 &&
    normalized.includes("shift") &&
    normalized.includes("slash")
  ) {
    return "?";
  }

  return parts
    .map((part) => {
      const lower = part.toLowerCase();
      if (lower === "mod") return apple ? "⌘" : "Ctrl";
      if (lower === "shift") return apple ? "⇧" : "Shift";
      if (lower === "alt" || lower === "option") return apple ? "⌥" : "Alt";
      if (lower === "ctrl" || lower === "control") return apple ? "⌃" : "Ctrl";
      if (lower === "meta" || lower === "cmd" || lower === "command")
        return apple ? "⌘" : "Meta";
      const glyph = NAMED_KEY_GLYPHS[lower];
      if (glyph) return glyph;
      return part.length === 1 ? part.toUpperCase() : part;
    })
    .join(apple ? "" : "+");
};

/** Options accepted by the deprecated {@link useHotkeys} shim */
interface LegacyHotkeysOptions {
  /** Whether the shortcut fires. Defaults to `true` */
  enabled?: boolean;
  /** Also fire while a form field is focused. Defaults to `false` */
  enableOnFormTags?: boolean | readonly string[];
  /** Also fire while a contenteditable element is focused. Defaults to `false` */
  enableOnContentEditable?: boolean;
  /** Prevent the browser's default action. Defaults to `false` */
  preventDefault?: boolean;
  /** Fire on key release instead of key press */
  keyup?: boolean;
  /** Fire on key press. Defaults to `true` */
  keydown?: boolean;
  /** Description shown in devtools and registration lists */
  description?: string;
}

/**
 * Bind a shortcut with the older `useHotkeys(keys, callback, options?, deps?)`
 * call shape, on TanStack Hotkeys. Keeps the earlier defaults so existing call
 * sites behave as before: the shortcut is ignored while a form field is
 * focused (unless `enableOnFormTags`), and it neither prevents the browser's
 * default action (unless `preventDefault`) nor stops propagation. `keys`
 * accepts both binding formats, and a comma-separated list binds alternates.
 * The dependency list is accepted and ignored, since the callback always sees
 * the latest render.
 *
 * @deprecated Use {@link useHotkey}, which also lets `Mod` chords and `Escape`
 * work in form fields and prevents the browser's default action on a match
 */
export const useHotkeys = (
  keys: string | readonly string[],
  callback: (event: KeyboardEvent) => void,
  optionsOrDeps?: LegacyHotkeysOptions | readonly unknown[],
  _deps?: readonly unknown[],
): void => {
  const options: LegacyHotkeysOptions =
    optionsOrDeps && !Array.isArray(optionsOrDeps)
      ? (optionsOrDeps as LegacyHotkeysOptions)
      : {};

  const bindingKey = (typeof keys === "string" ? keys.split(",") : keys)
    .map((binding) => binding.trim())
    .filter(Boolean)
    .join(",");

  const hotkey = useMemo(() => {
    const [first, ...alternates] = bindingKey
      .split(",")
      .filter(Boolean)
      .map(toChord);
    if (!first) return null;
    return alternates.length ? { default: first, alternates } : first;
  }, [bindingKey]);

  const ignoreInputs = !(
    options.enableOnFormTags || options.enableOnContentEditable
  );

  const hookOptions: UseHotkeyOptions = {
    enabled: options.enabled ?? true,
    ignoreInputs,
    preventDefault: options.preventDefault ?? false,
    stopPropagation: false,
    eventType: options.keyup && !options.keydown ? "keyup" : "keydown",
    // Earlier behavior: every component binding the same key fires, silently
    conflictBehavior: "allow",
    meta: options.description
      ? { description: options.description }
      : undefined,
  };

  // The binding is only known at runtime, so it is checked by `toChord` rather
  // than by TanStack's literal-string types
  useHotkey(
    hotkey as Parameters<typeof useHotkey>[0],
    (event) => callback(event),
    hookOptions,
  );
};

export type {
  Hotkey,
  HotkeyChord,
  UseHotkeyOptions,
} from "@tanstack/react-hotkeys";
export { HotkeysProvider, useHotkey };
