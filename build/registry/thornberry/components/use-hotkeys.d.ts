import { HotkeysProvider, useHotkey } from "@tanstack/react-hotkeys";
import type { HotkeyChord } from "@tanstack/react-hotkeys";
/**
 * Shared hotkey surface for Omni apps, built on TanStack Hotkeys: a single
 * import source for {@link useHotkey}, the normalized global bindings every
 * product shares, and a label helper so shortcuts render identically product to
 * product. Apps extend {@link GLOBAL_HOTKEYS} with their own keys and bind them
 * with {@link useHotkey}.
 */
/** Shortcuts every Omni app binds the same way. Extend per app as needed. */
export declare const GLOBAL_HOTKEYS: {
    /** Toggle the command palette. */
    readonly commandPalette: "Mod+K";
    /** Toggle light/dark theme. */
    readonly toggleTheme: "T";
    /** Collapse or expand the sidebar. */
    readonly toggleSidebar: "B";
    /** Show the keyboard shortcuts list. */
    readonly showShortcuts: "?";
};
/**
 * Convert a binding in either format to a TanStack Hotkeys chord, e.g. for
 * passing an app constant such as `"mod+enter"` to {@link useHotkey}.
 */
export declare const toHotkey: (binding: string) => HotkeyChord;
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
export declare const hotkeyLabel: (hotkey: string) => string;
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
export declare const useHotkeys: (keys: string | readonly string[], callback: (event: KeyboardEvent) => void, optionsOrDeps?: LegacyHotkeysOptions | readonly unknown[], _deps?: readonly unknown[]) => void;
export type { Hotkey, HotkeyChord, UseHotkeyOptions, } from "@tanstack/react-hotkeys";
export { HotkeysProvider, useHotkey };
