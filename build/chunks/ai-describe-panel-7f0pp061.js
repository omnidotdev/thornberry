import {
  Button2
} from "./ai-describe-panel-h4yrvya3.js";
import {
  Select2,
  SelectControl2,
  SelectTrigger2,
  SelectValueText2,
  SelectIndicator2,
  SelectPositioner2,
  SelectContent2,
  SelectItemGroup2,
  SelectItem2,
  SelectItemText2,
  SelectItemIndicator2,
  createListCollection2
} from "./ai-describe-panel-6t9yeg4q.js";
import {
  cn
} from "./ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/role-select.tsx
import { Portal } from "@ark-ui/react/portal";
import { ChevronsUpDown } from "lucide-react";
import { useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var RoleSelect2 = ({
  value,
  roles,
  onValueChange,
  disabled,
  size = "sm",
  "aria-label": ariaLabel,
  id,
  className
}) => {
  const collection = useMemo(() => createListCollection2({
    items: roles,
    isItemDisabled: (role) => Boolean(role.disabled)
  }), [roles]);
  const hasDescriptions = roles.some((role) => role.description);
  return /* @__PURE__ */ jsxs(Select2, {
    collection,
    value: [value],
    onValueChange: (details) => {
      const next = details.value[0];
      if (next && next !== value)
        onValueChange(next);
    },
    disabled,
    ids: id ? { trigger: id } : undefined,
    positioning: { strategy: "fixed", placement: "bottom-end" },
    lazyMount: true,
    unmountOnExit: true,
    loopFocus: true,
    children: [
      /* @__PURE__ */ jsx(SelectControl2, {
        children: /* @__PURE__ */ jsx(SelectTrigger2, {
          asChild: true,
          children: /* @__PURE__ */ jsxs(Button2, {
            variant: "outline",
            size,
            "aria-label": ariaLabel,
            className: cn("min-w-28 justify-between gap-2", className),
            children: [
              /* @__PURE__ */ jsx(SelectValueText2, {
                placeholder: "Role"
              }),
              /* @__PURE__ */ jsx(SelectIndicator2, {
                children: /* @__PURE__ */ jsx(ChevronsUpDown, {
                  className: "size-3.5 shrink-0 opacity-60"
                })
              })
            ]
          })
        })
      }),
      /* @__PURE__ */ jsx(Portal, {
        children: /* @__PURE__ */ jsx(SelectPositioner2, {
          children: /* @__PURE__ */ jsx(SelectContent2, {
            className: cn("max-w-(--available-width) p-1", hasDescriptions ? "w-72" : "min-w-32"),
            children: /* @__PURE__ */ jsx(SelectItemGroup2, {
              className: "space-y-0.5",
              children: roles.map((role) => /* @__PURE__ */ jsxs(SelectItem2, {
                item: role,
                className: role.description ? "items-start" : undefined,
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "min-w-0 flex-1",
                    children: [
                      /* @__PURE__ */ jsx(SelectItemText2, {
                        children: role.label
                      }),
                      role.description && /* @__PURE__ */ jsx("span", {
                        className: "text-muted-foreground block text-xs",
                        children: role.description
                      })
                    ]
                  }),
                  /* @__PURE__ */ jsx(SelectItemIndicator2, {
                    className: role.description ? "mt-0.5" : undefined
                  })
                ]
              }, role.value))
            })
          })
        })
      })
    ]
  });
};
export { RoleSelect2 };
