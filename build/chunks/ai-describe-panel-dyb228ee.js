import {
  AvatarRoot2,
  AvatarFallback2,
  AvatarImage2
} from "./ai-describe-panel-516n6cnr.js";
import {
  Button2
} from "./ai-describe-panel-h4yrvya3.js";
import {
  MenuRoot2,
  MenuTrigger2,
  MenuPositioner2,
  MenuContent2,
  MenuItem2,
  MenuItemGroup2,
  MenuItemGroupLabel2,
  MenuSeparator2
} from "./ai-describe-panel-1gzajcsh.js";
import {
  cn
} from "./ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/workspace-switcher.tsx
import { Check, ChevronsUpDown, ExternalLink } from "lucide-react";
import { useState } from "react";
import { jsx, jsxs, Fragment } from "react/jsx-runtime";
var ACTION_PREFIX = "action:";
var MANAGE_ID = "manage-workspaces";
var PERSONAL_BADGE = "Personal";
var toWorkspaceOption2 = (workspace, overrides = {}) => ({
  id: workspace.id,
  name: workspace.name,
  slug: workspace.slug ?? null,
  logo: workspace.logo ?? null,
  badge: workspace.type === "personal" ? PERSONAL_BADGE : null,
  ...overrides
});
var workspaceInitial = (name) => Array.from(name ?? "")[0]?.toUpperCase() ?? "";
var AVATAR_SIZES = {
  sm: "size-5 text-xs",
  md: "size-8 text-sm",
  lg: "size-11 text-lg"
};
var WorkspaceAvatar2 = ({
  workspace,
  size = "sm",
  decorative = true,
  className
}) => /* @__PURE__ */ jsxs(AvatarRoot2, {
  "aria-hidden": decorative || undefined,
  className: cn("shrink-0", AVATAR_SIZES[size], className),
  children: [
    /* @__PURE__ */ jsx(AvatarImage2, {
      src: workspace.logo ?? undefined,
      alt: decorative ? "" : workspace.name
    }),
    /* @__PURE__ */ jsx(AvatarFallback2, {
      children: workspaceInitial(workspace.name)
    })
  ]
});
var WorkspaceBadge = ({ children }) => /* @__PURE__ */ jsx("span", {
  className: "bg-muted text-muted-foreground shrink-0 rounded-sm px-1.5 py-0.5 text-xs leading-none font-medium",
  children
});
var STATUS_TONES = {
  brand: "bg-primary/10 text-primary",
  destructive: "bg-destructive/10 text-destructive",
  muted: "bg-muted text-muted-foreground"
};
var WorkspaceStatus2 = ({
  status
}) => /* @__PURE__ */ jsx("span", {
  className: cn("shrink-0 rounded-sm px-1.5 py-0.5 text-xs leading-none font-medium", STATUS_TONES[status.tone ?? "muted"]),
  children: status.label
});
var WorkspaceLabel2 = ({
  workspace,
  showSubtitle = true,
  className
}) => {
  const subtitle = workspace.description ?? (workspace.slug ? `@${workspace.slug}` : null);
  return /* @__PURE__ */ jsxs("span", {
    className: cn("flex min-w-0 flex-1 flex-col text-left", className),
    children: [
      /* @__PURE__ */ jsxs("span", {
        className: "flex min-w-0 items-center gap-1.5",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "truncate",
            children: workspace.name
          }),
          workspace.badge && /* @__PURE__ */ jsx(WorkspaceBadge, {
            children: workspace.badge
          })
        ]
      }),
      showSubtitle && subtitle && /* @__PURE__ */ jsx("span", {
        className: "text-muted-foreground truncate text-xs",
        children: subtitle
      })
    ]
  });
};
var WorkspaceRow2 = ({
  workspace,
  selected = false
}) => /* @__PURE__ */ jsxs(Fragment, {
  children: [
    /* @__PURE__ */ jsx(WorkspaceAvatar2, {
      workspace
    }),
    /* @__PURE__ */ jsx(WorkspaceLabel2, {
      workspace
    }),
    workspace.status && /* @__PURE__ */ jsx(WorkspaceStatus2, {
      status: workspace.status
    }),
    selected && /* @__PURE__ */ jsx(Check, {
      className: "size-4 shrink-0"
    })
  ]
});
var WorkspaceMenuList = ({
  workspaces,
  currentWorkspaceId,
  entries,
  groupLabel
}) => /* @__PURE__ */ jsxs(Fragment, {
  children: [
    workspaces.length > 0 && /* @__PURE__ */ jsxs(MenuItemGroup2, {
      className: "max-h-80 min-h-0 overflow-y-auto overscroll-contain",
      children: [
        /* @__PURE__ */ jsx(MenuItemGroupLabel2, {
          className: "bg-popover sticky top-0 z-10",
          children: groupLabel
        }),
        workspaces.map((workspace) => /* @__PURE__ */ jsx(MenuItem2, {
          value: workspace.id,
          valueText: workspace.name,
          disabled: workspace.disabled,
          className: "gap-2",
          children: /* @__PURE__ */ jsx(WorkspaceRow2, {
            workspace,
            selected: workspace.id === currentWorkspaceId
          })
        }, workspace.id))
      ]
    }),
    entries.length > 0 && /* @__PURE__ */ jsxs(Fragment, {
      children: [
        workspaces.length > 0 && /* @__PURE__ */ jsx(MenuSeparator2, {}),
        entries.map((entry) => {
          const value = `${ACTION_PREFIX}${entry.id}`;
          const content = /* @__PURE__ */ jsxs(Fragment, {
            children: [
              entry.icon,
              /* @__PURE__ */ jsx("span", {
                className: "flex-1 truncate",
                children: entry.label
              }),
              entry.external && entry.icon && /* @__PURE__ */ jsx(ExternalLink, {
                className: "size-3.5 opacity-60"
              })
            ]
          });
          return entry.href ? /* @__PURE__ */ jsx(MenuItem2, {
            value,
            valueText: entry.label,
            asChild: true,
            children: /* @__PURE__ */ jsxs("a", {
              href: entry.href,
              ...entry.external && {
                target: "_blank",
                rel: "noreferrer"
              },
              className: "text-muted-foreground",
              children: [
                entry.external && !entry.icon && /* @__PURE__ */ jsx(ExternalLink, {
                  className: "size-4"
                }),
                content
              ]
            })
          }, entry.id) : /* @__PURE__ */ jsx(MenuItem2, {
            value,
            valueText: entry.label,
            className: "text-muted-foreground",
            children: content
          }, entry.id);
        })
      ]
    })
  ]
});
var selectMenuValue = (value, entries, onSelect) => {
  if (!value.startsWith(ACTION_PREFIX)) {
    onSelect(value);
    return;
  }
  const action = entries.find((entry) => `${ACTION_PREFIX}${entry.id}` === value);
  action?.onSelect?.();
};
var WorkspaceSwitcher2 = ({
  workspaces,
  currentWorkspaceId,
  onSelect,
  onItemIntent,
  actions = [],
  manageUrl,
  manageLabel = "Manage workspaces",
  groupLabel = "Workspaces",
  placeholder = "Select workspace",
  hideWhenSingle = false,
  variant = "header",
  className
}) => {
  const [inCollapsedRail, setInCollapsedRail] = useState(false);
  const current = workspaces.find((workspace) => workspace.id === currentWorkspaceId);
  const entries = manageUrl ? [
    ...actions,
    { id: MANAGE_ID, label: manageLabel, href: manageUrl, external: true }
  ] : actions;
  const isSidebar = variant === "sidebar";
  const hasMenu = workspaces.length > 1 || entries.length > 0 || !current;
  if (!workspaces.length && !entries.length)
    return null;
  if (hideWhenSingle && workspaces.length <= 1 && !entries.length)
    return null;
  const label = current?.name ?? placeholder;
  const triggerContent = /* @__PURE__ */ jsxs(Fragment, {
    children: [
      current && /* @__PURE__ */ jsx(WorkspaceAvatar2, {
        workspace: current
      }),
      /* @__PURE__ */ jsx("span", {
        className: cn("truncate", isSidebar && "flex-1 font-medium group-data-[collapsible=icon]:sr-only", !current && "text-muted-foreground"),
        children: label
      }),
      hasMenu && /* @__PURE__ */ jsx(ChevronsUpDown, {
        className: cn("size-4 shrink-0 opacity-60", isSidebar && current && "group-data-[collapsible=icon]:hidden")
      })
    ]
  });
  const sidebarTriggerClass = cn("flex w-full items-center gap-2 rounded-lg border bg-background px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent/60", "group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0", className);
  const headerTriggerClass = cn("max-w-44 gap-2", className);
  if (!hasMenu) {
    return isSidebar ? /* @__PURE__ */ jsx("div", {
      className: cn(sidebarTriggerClass, "cursor-default"),
      children: triggerContent
    }) : /* @__PURE__ */ jsx(Button2, {
      variant: "outline",
      size: "sm",
      className: cn(headerTriggerClass, "cursor-default"),
      "aria-disabled": true,
      children: triggerContent
    });
  }
  const detectRail = (event) => {
    setInCollapsedRail(!!event.currentTarget.closest("[data-collapsible='icon']"));
  };
  return /* @__PURE__ */ jsxs(MenuRoot2, {
    ...isSidebar && {
      positioning: inCollapsedRail ? { placement: "right-start" } : { placement: "bottom-start", sameWidth: true }
    },
    onSelect: (details) => selectMenuValue(details.value, entries, onSelect),
    ...onItemIntent && {
      onHighlightChange: ({ highlightedValue }) => {
        if (highlightedValue && !highlightedValue.startsWith(ACTION_PREFIX))
          onItemIntent(highlightedValue);
      }
    },
    children: [
      /* @__PURE__ */ jsx(MenuTrigger2, {
        asChild: true,
        "aria-label": `${label}, switch workspace`,
        ...isSidebar && {
          onPointerDown: detectRail,
          onKeyDown: detectRail
        },
        children: isSidebar ? /* @__PURE__ */ jsx("button", {
          type: "button",
          className: sidebarTriggerClass,
          children: triggerContent
        }) : /* @__PURE__ */ jsx(Button2, {
          variant: "outline",
          size: "sm",
          className: headerTriggerClass,
          children: triggerContent
        })
      }),
      /* @__PURE__ */ jsx(MenuPositioner2, {
        children: /* @__PURE__ */ jsx(MenuContent2, {
          className: isSidebar ? cn("w-full min-w-0", inCollapsedRail && "min-w-52") : "min-w-52",
          children: /* @__PURE__ */ jsx(WorkspaceMenuList, {
            workspaces,
            currentWorkspaceId,
            entries,
            groupLabel
          })
        })
      })
    ]
  });
};
var WorkspaceMenu2 = ({
  workspaces,
  onSelect,
  children,
  currentWorkspaceId,
  actions = [],
  groupLabel = "Workspaces",
  defaultOpen,
  sameWidth = true,
  contentClassName
}) => {
  if (!workspaces.length && !actions.length)
    return children;
  return /* @__PURE__ */ jsxs(MenuRoot2, {
    defaultOpen,
    positioning: { placement: "bottom-start", sameWidth: false },
    onSelect: (details) => selectMenuValue(details.value, actions, onSelect),
    children: [
      /* @__PURE__ */ jsx(MenuTrigger2, {
        asChild: true,
        children
      }),
      /* @__PURE__ */ jsx(MenuPositioner2, {
        children: /* @__PURE__ */ jsx(MenuContent2, {
          className: cn("max-w-(--available-width) min-w-52", sameWidth && "w-(--reference-width)", contentClassName),
          children: /* @__PURE__ */ jsx(WorkspaceMenuList, {
            workspaces,
            currentWorkspaceId,
            entries: actions,
            groupLabel
          })
        })
      })
    ]
  });
};
export { toWorkspaceOption2, WorkspaceAvatar2, WorkspaceStatus2, WorkspaceLabel2, WorkspaceRow2, WorkspaceSwitcher2, WorkspaceMenu2 };
