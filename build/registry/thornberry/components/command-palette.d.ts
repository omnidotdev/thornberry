import type { ComponentProps, ComponentType } from "react";
/** Window event any UI can dispatch to open the shared command palette. */
export declare const OPEN_COMMAND_PALETTE_EVENT = "open-command-palette";
/**
 * Dispatch the open event so a trigger anywhere (a header button, an empty
 * state) can open the palette without threading its state through the layout.
 */
export declare const openCommandPalette: () => void;
/** A single selectable action in the palette. */
export interface CommandAction {
    /** Stable identifier, unique across the list. */
    id: string;
    /** Visible label. Two actions may share one; each stays selectable. */
    label: string;
    /**
     * Secondary text shown muted after the label (a project's workspace, say),
     * so actions with the same label can be told apart. Matched by search.
     */
    description?: string;
    /** Group heading this action is listed under. Ungrouped actions list first. */
    group?: string;
    /** Optional leading icon. */
    icon?: ComponentType<{
        className?: string;
    }>;
    /** Extra terms to match against beyond the label. */
    keywords?: string[];
    /** Shortcut hint rendered as a trailing chip (display only, not bound here). */
    shortcut?: string;
    /** Invoked when the action is selected. The palette closes first. */
    onSelect: () => void;
}
export interface CommandPaletteProps {
    /** Actions to list, grouped by `group` in first-seen order. */
    commands: CommandAction[];
    /** Input placeholder. */
    placeholder?: string;
    /** Empty-state text. */
    emptyMessage?: string;
    /**
     * Whether more actions are still loading (fetched when the palette opens,
     * say). Shows {@link loadingMessage} below the actions listed so far.
     */
    loading?: boolean;
    /** Text shown while {@link loading}. */
    loadingMessage?: string;
    /** Shortcut that toggles the palette. Defaults to `mod+k`. */
    triggerKey?: string;
    /** Controlled open state. Omit for self-managed (uncontrolled) mode. */
    open?: boolean;
    /** Open-state change handler (pair with `open` for controlled mode). */
    onOpenChange?: (open: boolean) => void;
}
/**
 * Opinionated command palette shared across Omni apps. Owns the global toggle
 * shortcut (defaults to `mod+k`) and an `open-command-palette` window event (so
 * any trigger can open it via {@link openCommandPalette}), then renders grouped,
 * fuzzy-searchable actions on the shared cmdk primitives. Apps supply only their
 * own {@link CommandAction} list, keeping the palette identical product to
 * product. Mount it once near the app root.
 */
declare const CommandPalette: ({ commands, placeholder, emptyMessage, loading, loadingMessage, triggerKey, open: openProp, onOpenChange, }: CommandPaletteProps) => import("react/jsx-runtime").JSX.Element;
/** Breakpoint below which a trigger keeps only its icon. */
type TriggerCollapse = "sm" | "md" | "lg" | "xl";
export interface CommandPaletteTriggerProps extends Omit<ComponentProps<"button">, "children"> {
    /** Visible label, and the button's accessible name. Defaults to "Search". */
    label?: string;
    /**
     * Shortcut the palette opens with, shown as a chip. Match the palette's
     * `triggerKey`. Defaults to `mod+k`; pass `null` to hide the chip.
     */
    shortcut?: string | null;
    /**
     * Keep only the icon below this breakpoint, for tight headers. The label
     * stays as the accessible name. Omit to always show the label.
     */
    collapse?: TriggerCollapse;
}
/**
 * A visible button that opens the shared {@link CommandPalette}, labeled with
 * its shortcut (`⌘K` on Apple platforms, `Ctrl+K` elsewhere). Put it in a
 * header so the palette is found by more than those who know the shortcut.
 */
declare const CommandPaletteTrigger: ({ label, shortcut, collapse, className, onClick, ...rest }: CommandPaletteTriggerProps) => import("react/jsx-runtime").JSX.Element;
export { CommandPalette, CommandPaletteTrigger };
