import { defaultFilter } from "cmdk";
import { Search } from "lucide-react";
import { Fragment, useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
} from "@/registry/thornberry/components/command";
import { Kbd } from "@/registry/thornberry/components/kbd";
import {
  GLOBAL_HOTKEYS,
  hotkeyLabel,
  toHotkey,
  useHotkey,
} from "@/registry/thornberry/components/use-hotkeys";

import type { ComponentProps, ComponentType } from "react";

/** Window event any UI can dispatch to open the shared command palette. */
export const OPEN_COMMAND_PALETTE_EVENT = "open-command-palette";

/**
 * Dispatch the open event so a trigger anywhere (a header button, an empty
 * state) can open the palette without threading its state through the layout.
 */
export const openCommandPalette = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
  }
};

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
  icon?: ComponentType<{ className?: string }>;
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
  /** Shortcut that toggles the palette. Defaults to `Mod+K`. */
  triggerKey?: string;
  /** Controlled open state. Omit for self-managed (uncontrolled) mode. */
  open?: boolean;
  /** Open-state change handler (pair with `open` for controlled mode). */
  onOpenChange?: (open: boolean) => void;
}

interface CommandGroupModel {
  name: string;
  items: CommandAction[];
}

/**
 * The terms an action is found by: its label, description, and keywords. The
 * item's cmdk value is its id, which keeps same-named actions apart, so the
 * id is left out of matching
 */
const searchTerms = (command: CommandAction) =>
  [command.label, command.description, ...(command.keywords ?? [])].filter(
    (term): term is string => Boolean(term),
  );

/** Score an item on its search terms alone, never its id value. */
const matchTerms = (_value: string, search: string, keywords?: string[]) =>
  defaultFilter(keywords?.join(" ") ?? "", search);

/**
 * Opinionated command palette shared across Omni apps. Owns the global toggle
 * shortcut (defaults to `mod+k`) and an `open-command-palette` window event (so
 * any trigger can open it via {@link openCommandPalette}), then renders grouped,
 * fuzzy-searchable actions on the shared cmdk primitives. Apps supply only their
 * own {@link CommandAction} list, keeping the palette identical product to
 * product. Mount it once near the app root.
 */
const CommandPalette = ({
  commands,
  placeholder = "Search commands...",
  emptyMessage = "No results found.",
  loading = false,
  loadingMessage = "Loading...",
  triggerKey = GLOBAL_HOTKEYS.commandPalette,
  open: openProp,
  onOpenChange,
}: CommandPaletteProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internalOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  // Fires in form fields too, so the palette toggles from inside its own input
  useHotkey(toHotkey(triggerKey), () => setOpen(!open), {
    ignoreInputs: false,
    stopPropagation: false,
  });

  // A visible trigger dispatches the open event so buttons anywhere can open the
  // palette without the layout owning its state.
  useEffect(() => {
    const onOpen = () => {
      if (!isControlled) setInternalOpen(true);
      onOpenChange?.(true);
    };
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
  }, [isControlled, onOpenChange]);

  // Preserve first-seen order while collecting actions into their groups.
  const groups: CommandGroupModel[] = [];
  for (const command of commands) {
    const name = command.group ?? "";
    let group = groups.find((g) => g.name === name);
    if (!group) {
      group = { name, items: [] };
      groups.push(group);
    }
    group.items.push(command);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={(details) => setOpen(details.open)}
      filter={matchTerms}
    >
      <CommandInput placeholder={placeholder} />
      <CommandList>
        {/* While loading, "no results" may only mean "not loaded yet" */}
        {!loading && <CommandEmpty>{emptyMessage}</CommandEmpty>}
        {groups.map((group, index) => (
          <Fragment key={group.name || "__ungrouped"}>
            {index > 0 && <CommandSeparator />}
            <CommandGroup heading={group.name || undefined}>
              {group.items.map((command) => {
                const Icon = command.icon;
                return (
                  <CommandItem
                    key={command.id}
                    value={command.id}
                    keywords={searchTerms(command)}
                    onSelect={() => {
                      setOpen(false);
                      command.onSelect();
                    }}
                  >
                    {Icon && <Icon className="size-4" />}
                    <span className="flex min-w-0 flex-1 items-baseline gap-2">
                      <span className="truncate">{command.label}</span>
                      {command.description && (
                        <span className="text-muted-foreground truncate text-xs">
                          {command.description}
                        </span>
                      )}
                    </span>
                    {command.shortcut && (
                      <CommandShortcut>
                        <Kbd>{command.shortcut}</Kbd>
                      </CommandShortcut>
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </Fragment>
        ))}
        {loading && <CommandLoading>{loadingMessage}</CommandLoading>}
      </CommandList>
    </CommandDialog>
  );
};

/** Breakpoint below which a trigger keeps only its icon. */
type TriggerCollapse = "sm" | "md" | "lg" | "xl";

/** Static class names per breakpoint, so Tailwind can see each in full. */
const COLLAPSE_LABEL: Record<TriggerCollapse, string> = {
  sm: "max-sm:sr-only",
  md: "max-md:sr-only",
  lg: "max-lg:sr-only",
  xl: "max-xl:sr-only",
};

/** A collapsed trigger drops its outline and padding to sit like an icon. */
const COLLAPSE_BUTTON: Record<TriggerCollapse, string> = {
  sm: "max-sm:border-transparent max-sm:px-0",
  md: "max-md:border-transparent max-md:px-0",
  lg: "max-lg:border-transparent max-lg:px-0",
  xl: "max-xl:border-transparent max-xl:px-0",
};

const COLLAPSE_SHORTCUT: Record<TriggerCollapse, string> = {
  sm: "max-sm:hidden",
  md: "max-md:hidden",
  lg: "max-lg:hidden",
  xl: "max-xl:hidden",
};

export interface CommandPaletteTriggerProps
  extends Omit<ComponentProps<"button">, "children"> {
  /** Visible label, and the button's accessible name. Defaults to "Search". */
  label?: string;
  /**
   * Shortcut the palette opens with, shown as a chip. Match the palette's
   * `triggerKey`. Defaults to `Mod+K`; pass `null` to hide the chip.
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
const CommandPaletteTrigger = ({
  label = "Search",
  shortcut = GLOBAL_HOTKEYS.commandPalette,
  collapse,
  className,
  onClick,
  ...rest
}: CommandPaletteTriggerProps) => {
  // The platform decides the chip's text, so it is read after hydration to
  // keep the server and first client render identical
  const [shortcutLabel, setShortcutLabel] = useState<string | null>(null);

  useEffect(() => {
    setShortcutLabel(shortcut ? hotkeyLabel(shortcut) : null);
  }, [shortcut]);

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      title={shortcutLabel ? `${label} (${shortcutLabel})` : label}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) openCommandPalette();
      }}
      className={cn(
        "inline-flex min-h-9 min-w-9 items-center justify-center gap-2 rounded-md border bg-background px-2.5 text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        collapse && COLLAPSE_BUTTON[collapse],
        className,
      )}
      {...rest}
    >
      <Search className="size-4 shrink-0" aria-hidden="true" />
      <span className={cn(collapse && COLLAPSE_LABEL[collapse])}>{label}</span>
      {shortcutLabel && (
        <Kbd
          aria-hidden="true"
          className={cn(collapse && COLLAPSE_SHORTCUT[collapse])}
        >
          {shortcutLabel}
        </Kbd>
      )}
    </button>
  );
};

export { CommandPalette, CommandPaletteTrigger };
