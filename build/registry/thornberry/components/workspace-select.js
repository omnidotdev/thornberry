import {
  SelectHiddenSelect2,
  SelectLabel2,
  SelectControl2,
  SelectTrigger2,
  SelectIndicator2,
  SelectPositioner2,
  SelectContent2,
  SelectItemGroup2,
  SelectItemGroupLabel2,
  SelectItem2,
  SelectItemIndicator2
} from "../../../chunks/ai-describe-panel-6t9yeg4q.js";
import"../../../chunks/ai-describe-panel-516n6cnr.js";
import"../../../chunks/ai-describe-panel-h4yrvya3.js";
import"../../../chunks/ai-describe-panel-1gzajcsh.js";
import {
  WorkspaceAvatar2,
  WorkspaceStatus2,
  WorkspaceLabel2
} from "../../../chunks/ai-describe-panel-t8s7n637.js";
import {
  cn
} from "../../../chunks/ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/workspace-select.tsx
import { createListCollection } from "@ark-ui/react/collection";
import { Portal } from "@ark-ui/react/portal";
import { Select as ArkSelect } from "@ark-ui/react/select";
import { ChevronDown } from "lucide-react";
import { useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var WorkspaceSelect = ({
  workspaces,
  value,
  onValueChange,
  label,
  "aria-label": ariaLabel,
  placeholder = "Select a workspace",
  groupLabel,
  id,
  name,
  disabled,
  required,
  invalid,
  size = "md",
  className,
  triggerClassName,
  positionerClassName
}) => {
  const collection = useMemo(() => createListCollection({
    items: workspaces,
    itemToValue: (workspace) => workspace.id,
    itemToString: (workspace) => workspace.name,
    isItemDisabled: (workspace) => Boolean(workspace.disabled)
  }), [workspaces]);
  const selected = workspaces.find((workspace) => workspace.id === value);
  const items = workspaces.map((workspace) => /* @__PURE__ */ jsxs(SelectItem2, {
    item: workspace,
    className: "gap-2",
    children: [
      /* @__PURE__ */ jsx(WorkspaceAvatar2, {
        workspace
      }),
      /* @__PURE__ */ jsx(ArkSelect.ItemText, {
        className: "flex min-w-0 flex-1",
        children: /* @__PURE__ */ jsx(WorkspaceLabel2, {
          workspace
        })
      }),
      workspace.status && /* @__PURE__ */ jsx(WorkspaceStatus2, {
        status: workspace.status
      }),
      /* @__PURE__ */ jsx(SelectItemIndicator2, {
        className: "text-foreground ml-0 size-4"
      })
    ]
  }, workspace.id));
  return /* @__PURE__ */ jsxs(ArkSelect.Root, {
    collection,
    value: value ? [value] : [],
    onValueChange: (details) => {
      const next = details.value[0];
      if (next !== undefined)
        onValueChange(next);
    },
    name,
    disabled,
    required,
    invalid,
    ids: id ? { trigger: id } : undefined,
    positioning: { sameWidth: false },
    lazyMount: true,
    unmountOnExit: true,
    loopFocus: true,
    className: cn("flex w-full min-w-0 flex-col gap-1.5", className),
    children: [
      label && /* @__PURE__ */ jsx(SelectLabel2, {
        children: label
      }),
      /* @__PURE__ */ jsx(SelectControl2, {
        className: "min-w-0",
        children: /* @__PURE__ */ jsxs(SelectTrigger2, {
          "aria-label": label ? undefined : ariaLabel,
          className: cn("border-input focus-visible:ring-primary h-auto w-full border bg-transparent shadow-sm focus-visible:ring-2", size === "sm" ? "min-h-7 px-2 py-1 text-xs" : "min-h-9 py-1.5", triggerClassName),
          children: [
            selected ? /* @__PURE__ */ jsxs("span", {
              className: "flex min-w-0 flex-1 items-center gap-2",
              children: [
                /* @__PURE__ */ jsx(WorkspaceAvatar2, {
                  workspace: selected
                }),
                /* @__PURE__ */ jsx(WorkspaceLabel2, {
                  workspace: selected,
                  showSubtitle: false
                })
              ]
            }) : /* @__PURE__ */ jsx("span", {
              className: "text-muted-foreground flex-1 truncate text-left",
              children: placeholder
            }),
            /* @__PURE__ */ jsx(SelectIndicator2, {
              className: "text-muted-foreground",
              children: /* @__PURE__ */ jsx(ChevronDown, {
                "aria-hidden": "true"
              })
            })
          ]
        })
      }),
      /* @__PURE__ */ jsx(Portal, {
        children: /* @__PURE__ */ jsx(SelectPositioner2, {
          className: positionerClassName,
          children: /* @__PURE__ */ jsx(SelectContent2, {
            className: "max-h-80 w-(--reference-width) max-w-(--available-width) min-w-52 p-1",
            children: groupLabel ? /* @__PURE__ */ jsxs(SelectItemGroup2, {
              children: [
                /* @__PURE__ */ jsx(SelectItemGroupLabel2, {
                  children: groupLabel
                }),
                items
              ]
            }) : items
          })
        })
      }),
      /* @__PURE__ */ jsx(SelectHiddenSelect2, {})
    ]
  });
};
export {
  WorkspaceSelect
};
