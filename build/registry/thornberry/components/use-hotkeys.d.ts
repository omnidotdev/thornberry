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
export type { Hotkey, HotkeyChord, UseHotkeyOptions, } from "@tanstack/react-hotkeys";
export { HotkeysProvider, useHotkey };
