import"../../../chunks/accordion-6bn090ct.js";
import {
  CommandDialog2,
  CommandInput2,
  CommandList2,
  CommandEmpty2,
  CommandGroup2,
  CommandSeparator2,
  CommandItem2,
  CommandLoading2,
  CommandShortcut2
} from "../../../chunks/accordion-875nbnmz.js";
import {
  Kbd2
} from "../../../chunks/accordion-ym1fwyxy.js";
import {
  GLOBAL_HOTKEYS2,
  hotkeyLabel2
} from "../../../chunks/accordion-vea3rdsy.js";
import {
  cn
} from "../../../chunks/accordion-81fr4sax.js";

// src/registry/thornberry/components/command-palette.tsx
import { defaultFilter } from "cmdk";
import { Search } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { jsx, jsxs } from "react/jsx-runtime";
var OPEN_COMMAND_PALETTE_EVENT = "open-command-palette";
var openCommandPalette = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
  }
};
var searchTerms = (command) => [command.label, command.description, ...command.keywords ?? []].filter((term) => Boolean(term));
var matchTerms = (_value, search, keywords) => defaultFilter(keywords?.join(" ") ?? "", search);
var CommandPalette = ({
  commands,
  placeholder = "Search commands...",
  emptyMessage = "No results found.",
  loading = false,
  loadingMessage = "Loading...",
  triggerKey = GLOBAL_HOTKEYS2.commandPalette,
  open: openProp,
  onOpenChange
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internalOpen;
  const setOpen = (next) => {
    if (!isControlled)
      setInternalOpen(next);
    onOpenChange?.(next);
  };
  useHotkeys(triggerKey, () => setOpen(!open), {
    enableOnFormTags: true,
    preventDefault: true
  });
  useEffect(() => {
    const onOpen = () => {
      if (!isControlled)
        setInternalOpen(true);
      onOpenChange?.(true);
    };
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
  }, [isControlled, onOpenChange]);
  const groups = [];
  for (const command of commands) {
    const name = command.group ?? "";
    let group = groups.find((g) => g.name === name);
    if (!group) {
      group = { name, items: [] };
      groups.push(group);
    }
    group.items.push(command);
  }
  return /* @__PURE__ */ jsxs(CommandDialog2, {
    open,
    onOpenChange: (details) => setOpen(details.open),
    filter: matchTerms,
    children: [
      /* @__PURE__ */ jsx(CommandInput2, {
        placeholder
      }),
      /* @__PURE__ */ jsxs(CommandList2, {
        children: [
          !loading && /* @__PURE__ */ jsx(CommandEmpty2, {
            children: emptyMessage
          }),
          groups.map((group, index) => /* @__PURE__ */ jsxs(Fragment, {
            children: [
              index > 0 && /* @__PURE__ */ jsx(CommandSeparator2, {}),
              /* @__PURE__ */ jsx(CommandGroup2, {
                heading: group.name || undefined,
                children: group.items.map((command) => {
                  const Icon = command.icon;
                  return /* @__PURE__ */ jsxs(CommandItem2, {
                    value: command.id,
                    keywords: searchTerms(command),
                    onSelect: () => {
                      setOpen(false);
                      command.onSelect();
                    },
                    children: [
                      Icon && /* @__PURE__ */ jsx(Icon, {
                        className: "size-4"
                      }),
                      /* @__PURE__ */ jsxs("span", {
                        className: "flex min-w-0 flex-1 items-baseline gap-2",
                        children: [
                          /* @__PURE__ */ jsx("span", {
                            className: "truncate",
                            children: command.label
                          }),
                          command.description && /* @__PURE__ */ jsx("span", {
                            className: "text-muted-foreground truncate text-xs",
                            children: command.description
                          })
                        ]
                      }),
                      command.shortcut && /* @__PURE__ */ jsx(CommandShortcut2, {
                        children: /* @__PURE__ */ jsx(Kbd2, {
                          children: command.shortcut
                        })
                      })
                    ]
                  }, command.id);
                })
              })
            ]
          }, group.name || "__ungrouped")),
          loading && /* @__PURE__ */ jsx(CommandLoading2, {
            children: loadingMessage
          })
        ]
      })
    ]
  });
};
var COLLAPSE_LABEL = {
  sm: "max-sm:sr-only",
  md: "max-md:sr-only",
  lg: "max-lg:sr-only",
  xl: "max-xl:sr-only"
};
var COLLAPSE_BUTTON = {
  sm: "max-sm:border-transparent max-sm:px-0",
  md: "max-md:border-transparent max-md:px-0",
  lg: "max-lg:border-transparent max-lg:px-0",
  xl: "max-xl:border-transparent max-xl:px-0"
};
var COLLAPSE_SHORTCUT = {
  sm: "max-sm:hidden",
  md: "max-md:hidden",
  lg: "max-lg:hidden",
  xl: "max-xl:hidden"
};
var CommandPaletteTrigger = ({
  label = "Search",
  shortcut = GLOBAL_HOTKEYS2.commandPalette,
  collapse,
  className,
  onClick,
  ...rest
}) => {
  const [shortcutLabel, setShortcutLabel] = useState(null);
  useEffect(() => {
    setShortcutLabel(shortcut ? hotkeyLabel2(shortcut) : null);
  }, [shortcut]);
  return /* @__PURE__ */ jsxs("button", {
    type: "button",
    "aria-haspopup": "dialog",
    title: shortcutLabel ? `${label} (${shortcutLabel})` : label,
    onClick: (event) => {
      onClick?.(event);
      if (!event.defaultPrevented)
        openCommandPalette();
    },
    className: cn("inline-flex min-h-9 min-w-9 items-center justify-center gap-2 rounded-md border bg-background px-2.5 text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", collapse && COLLAPSE_BUTTON[collapse], className),
    ...rest,
    children: [
      /* @__PURE__ */ jsx(Search, {
        className: "size-4 shrink-0",
        "aria-hidden": "true"
      }),
      /* @__PURE__ */ jsx("span", {
        className: cn(collapse && COLLAPSE_LABEL[collapse]),
        children: label
      }),
      shortcutLabel && /* @__PURE__ */ jsx(Kbd2, {
        "aria-hidden": "true",
        className: cn(collapse && COLLAPSE_SHORTCUT[collapse]),
        children: shortcutLabel
      })
    ]
  });
};
export {
  CommandPalette,
  CommandPaletteTrigger,
  OPEN_COMMAND_PALETTE_EVENT,
  openCommandPalette
};
