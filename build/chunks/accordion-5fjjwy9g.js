import {
  buttonVariants2
} from "./accordion-h4yrvya3.js";
import {
  cn
} from "./accordion-81fr4sax.js";

// src/registry/thornberry/components/clipboard.tsx
import {
  Clipboard as ArkClipboard,
  useClipboardContext
} from "@ark-ui/react/clipboard";
import { Check, Copy } from "lucide-react";
import { jsx, jsxs, Fragment } from "react/jsx-runtime";
var ClipboardProvider2 = ArkClipboard.RootProvider;
var ClipboardContext2 = ArkClipboard.Context;
var ClipboardRoot2 = ({
  className,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.Root, {
  className: cn("flex w-full flex-col gap-1.5", className),
  ...rest
});
var ClipboardLabel2 = ({
  className,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.Label, {
  className: cn("font-medium text-foreground text-sm", className),
  ...rest
});
var ClipboardControl2 = ({
  className,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.Control, {
  className: cn("flex items-center gap-2", className),
  ...rest
});
var ClipboardInput2 = ({
  className,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.Input, {
  className: cn("flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 font-mono text-sm shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50", className),
  ...rest
});
var ClipboardIcon = ({ className }) => {
  const clipboard = useClipboardContext();
  return clipboard.copied ? /* @__PURE__ */ jsx(Check, {
    className: cn("size-4", className),
    "aria-hidden": "true"
  }) : /* @__PURE__ */ jsx(Copy, {
    className: cn("size-4", className),
    "aria-hidden": "true"
  });
};
var ClipboardTrigger2 = ({
  className,
  variant = "outline",
  size = "icon",
  children,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.Trigger, {
  className: cn(buttonVariants2({ variant, size }), className),
  ...rest,
  children: children ?? /* @__PURE__ */ jsx(ClipboardIcon, {})
});
var ClipboardIndicator2 = ({
  className,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.Indicator, {
  className: cn("inline-flex items-center", className),
  ...rest
});
var ClipboardValueText2 = ({
  className,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.ValueText, {
  className: cn("font-mono text-sm", className),
  ...rest
});
var Clipboard2 = ({ label, ...rest }) => /* @__PURE__ */ jsxs(ClipboardRoot2, {
  ...rest,
  children: [
    label && /* @__PURE__ */ jsx(ClipboardLabel2, {
      children: label
    }),
    /* @__PURE__ */ jsxs(ClipboardControl2, {
      children: [
        /* @__PURE__ */ jsx(ClipboardInput2, {}),
        /* @__PURE__ */ jsx(ClipboardTrigger2, {})
      ]
    })
  ]
});
var CopyButton2 = ({
  value,
  timeout,
  onCopy,
  label = "Copy to clipboard",
  copiedLabel = "Copied",
  variant = "ghost",
  size = "icon",
  className,
  children,
  ...rest
}) => /* @__PURE__ */ jsx(ArkClipboard.Root, {
  value,
  timeout,
  onStatusChange: ({ copied }) => {
    if (copied)
      onCopy?.();
  },
  className: "inline-flex",
  children: /* @__PURE__ */ jsx(ArkClipboard.Context, {
    children: (clipboard) => /* @__PURE__ */ jsxs(Fragment, {
      children: [
        /* @__PURE__ */ jsxs(ArkClipboard.Trigger, {
          "aria-label": clipboard.copied ? copiedLabel : label,
          className: cn(buttonVariants2({ variant, size }), className),
          ...rest,
          children: [
            /* @__PURE__ */ jsx(ClipboardIcon, {}),
            children
          ]
        }),
        /* @__PURE__ */ jsx("span", {
          "aria-live": "polite",
          className: "sr-only",
          children: clipboard.copied ? copiedLabel : ""
        })
      ]
    })
  })
});
export { ClipboardProvider2, ClipboardContext2, ClipboardRoot2, ClipboardLabel2, ClipboardControl2, ClipboardInput2, ClipboardTrigger2, ClipboardIndicator2, ClipboardValueText2, Clipboard2, CopyButton2 };
