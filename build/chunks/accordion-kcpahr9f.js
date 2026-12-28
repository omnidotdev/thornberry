import {
  Button2
} from "./accordion-h4yrvya3.js";
import {
  ConfirmDialog2
} from "./accordion-adnf51tj.js";
import {
  cn
} from "./accordion-81fr4sax.js";

// src/registry/thornberry/components/ai-chat-parts.tsx
import {
  Check,
  ChevronDown,
  FileText,
  Loader2,
  Pencil,
  ShieldCheck,
  TriangleAlert,
  Wrench,
  X
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { jsx, jsxs, Fragment } from "react/jsx-runtime";
var isSafeHref = (href) => /^https?:\/\//i.test(href) || /^\/(?!\/)/.test(href);
var Chip = ({ children }) => /* @__PURE__ */ jsx("code", {
  className: "bg-primary/15 text-primary-text min-w-0 truncate rounded-md px-1.5 py-0.5 font-mono text-xs",
  children
});
var ArgRows = ({ args }) => /* @__PURE__ */ jsx("dl", {
  className: "table self-start font-mono text-xs leading-relaxed",
  children: args.map((arg) => /* @__PURE__ */ jsxs("div", {
    className: "table-row",
    children: [
      /* @__PURE__ */ jsx("dt", {
        className: "text-muted-foreground table-cell pr-4 whitespace-nowrap",
        children: arg.name
      }),
      /* @__PURE__ */ jsx("dd", {
        className: "text-foreground table-cell font-medium wrap-anywhere",
        children: arg.value
      })
    ]
  }, arg.name))
});
var ToolCallCard = ({
  part
}) => {
  const isError = part.status === "error";
  return /* @__PURE__ */ jsxs("div", {
    className: cn("fade-in-0 zoom-in-95 slide-in-from-bottom-3 flex min-w-2/3 max-w-full animate-in flex-col gap-2 self-start rounded-xl border bg-background px-4 py-3 duration-500 motion-reduce:animate-none", isError ? "border-destructive/50" : "border-primary/50"),
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "flex min-w-0 items-center gap-2",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "text-muted-foreground flex size-4.5 shrink-0 items-center justify-center",
            "aria-hidden": true,
            children: part.icon ?? /* @__PURE__ */ jsx(Wrench, {
              className: "size-4"
            })
          }),
          part.label && /* @__PURE__ */ jsx("span", {
            className: "text-foreground shrink-0 text-sm font-semibold",
            children: part.label
          }),
          /* @__PURE__ */ jsx(Chip, {
            children: part.name
          }),
          part.status === "pending" && /* @__PURE__ */ jsxs("span", {
            className: "text-muted-foreground ml-auto flex shrink-0 items-center",
            children: [
              /* @__PURE__ */ jsx(Loader2, {
                className: "size-3.5 animate-spin motion-reduce:animate-none",
                "aria-hidden": true
              }),
              /* @__PURE__ */ jsx("span", {
                className: "sr-only",
                children: "Running"
              })
            ]
          }),
          isError && /* @__PURE__ */ jsx("span", {
            className: "text-destructive ml-auto shrink-0 text-xs font-medium",
            children: "Failed"
          })
        ]
      }),
      part.args?.length ? /* @__PURE__ */ jsx(ArgRows, {
        args: part.args
      }) : part.detail ? /* @__PURE__ */ jsx("p", {
        className: "text-foreground font-mono text-xs leading-relaxed wrap-anywhere",
        children: part.detail
      }) : null
    ]
  });
};
var ResultMark = ({ ok, className }) => /* @__PURE__ */ jsx("span", {
  className: cn("flex size-4.5 shrink-0 items-center justify-center rounded-full", ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive", className),
  "aria-hidden": true,
  children: ok ? /* @__PURE__ */ jsx(Check, {
    className: "size-3",
    strokeWidth: 3
  }) : /* @__PURE__ */ jsx(X, {
    className: "size-3",
    strokeWidth: 3
  })
});
var ToolResult = ({
  part
}) => {
  const ok = part.ok !== false;
  if (!part.items?.length) {
    return /* @__PURE__ */ jsxs("div", {
      className: "flex min-w-0 items-center gap-2.5 text-sm",
      children: [
        /* @__PURE__ */ jsx(ResultMark, {
          ok
        }),
        !ok && /* @__PURE__ */ jsx("span", {
          className: "sr-only",
          children: "Failed:"
        }),
        /* @__PURE__ */ jsx("span", {
          className: "text-foreground shrink-0 font-mono text-xs",
          children: part.name
        }),
        part.detail && /* @__PURE__ */ jsx("span", {
          className: "text-muted-foreground truncate",
          children: part.detail
        })
      ]
    });
  }
  return /* @__PURE__ */ jsx("dl", {
    className: "table self-start text-sm",
    "aria-label": part.name,
    children: part.items.map((item, index) => {
      const isLink = item.href !== undefined && isSafeHref(item.href);
      return /* @__PURE__ */ jsxs("div", {
        className: "fade-in-0 slide-in-from-left-1 animate-in fill-mode-both table-row duration-300 motion-reduce:animate-none",
        style: { animationDelay: `${index * 120}ms` },
        children: [
          /* @__PURE__ */ jsx("dt", {
            className: "text-muted-foreground table-cell py-0.5 pr-4 align-top",
            children: /* @__PURE__ */ jsxs("span", {
              className: "flex items-start gap-2.5",
              children: [
                isLink ? /* @__PURE__ */ jsx("span", {
                  className: "size-4.5 shrink-0",
                  "aria-hidden": true
                }) : /* @__PURE__ */ jsx(ResultMark, {
                  ok,
                  className: "mt-px"
                }),
                !ok && /* @__PURE__ */ jsx("span", {
                  className: "sr-only",
                  children: "Failed:"
                }),
                item.label
              ]
            })
          }),
          /* @__PURE__ */ jsx("dd", {
            className: "text-foreground table-cell py-0.5 align-top font-mono wrap-anywhere",
            children: isLink ? /* @__PURE__ */ jsxs("a", {
              href: item.href,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "text-primary-text decoration-primary-text/50 hover:decoration-primary-text focus-visible:outline-ring rounded-sm underline underline-offset-4 focus-visible:outline-2",
              children: [
                item.value,
                /* @__PURE__ */ jsx("span", {
                  className: "sr-only",
                  children: " (opens in a new tab)"
                })
              ]
            }) : item.value
          })
        ]
      }, `${item.label}:${item.value}`);
    })
  });
};
var ApprovalCard = ({
  part,
  onApprove,
  onDecline,
  renderApprovalEditor
}) => {
  const titleId = useId();
  const editRef = useRef(null);
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const [awaiting, setAwaiting] = useState(false);
  const isDestructive = part.tone === "destructive";
  const isOpen = part.state === "pending" || part.state === "running";
  const isBusy = part.state === "running" || awaiting;
  useEffect(() => {
    setAwaiting(false);
  }, [part.state, part.error]);
  useEffect(() => {
    if (isOpen)
      return;
    setConfirming(false);
    setEditing(false);
  }, [isOpen]);
  const canEdit = Boolean(part.editable && renderApprovalEditor);
  const isEditing = editing && canEdit && isOpen;
  const wasEditing = useRef(false);
  useEffect(() => {
    if (wasEditing.current && !isEditing)
      editRef.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);
  const approve = () => {
    if (isBusy || !onApprove)
      return;
    setAwaiting(true);
    onApprove(part.id);
  };
  return /* @__PURE__ */ jsxs("div", {
    role: "group",
    "aria-labelledby": titleId,
    className: cn("fade-in-0 zoom-in-95 slide-in-from-bottom-3 flex min-w-2/3 max-w-full animate-in flex-col gap-2 self-start rounded-xl border bg-background px-4 py-3 duration-500 motion-reduce:animate-none", isDestructive ? "border-destructive/50" : "border-primary/50"),
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "flex min-w-0 items-center gap-2",
        children: [
          isDestructive ? /* @__PURE__ */ jsx(TriangleAlert, {
            className: "text-destructive size-4 shrink-0",
            "aria-hidden": true
          }) : /* @__PURE__ */ jsx(ShieldCheck, {
            className: "text-primary-text size-4 shrink-0",
            "aria-hidden": true
          }),
          /* @__PURE__ */ jsx("p", {
            id: titleId,
            className: "text-foreground text-sm font-semibold",
            children: part.title
          }),
          part.target && /* @__PURE__ */ jsx(Chip, {
            children: part.target
          })
        ]
      }),
      isEditing ? renderApprovalEditor?.(part, () => setEditing(false)) : /* @__PURE__ */ jsxs(Fragment, {
        children: [
          part.args?.length ? /* @__PURE__ */ jsx(ArgRows, {
            args: part.args
          }) : null,
          part.error && /* @__PURE__ */ jsx("p", {
            role: "alert",
            className: "text-destructive text-xs",
            children: part.error
          }),
          isOpen ? /* @__PURE__ */ jsxs("div", {
            className: "flex flex-wrap gap-2 pt-1",
            children: [
              /* @__PURE__ */ jsxs(Button2, {
                size: "sm",
                variant: isDestructive ? "destructive" : "solid",
                disabled: isBusy || !onApprove,
                onClick: () => isDestructive ? setConfirming(true) : approve(),
                children: [
                  isBusy && /* @__PURE__ */ jsx(Loader2, {
                    className: "animate-spin motion-reduce:animate-none",
                    "aria-hidden": true
                  }),
                  part.approveLabel ?? "Approve"
                ]
              }),
              /* @__PURE__ */ jsx(Button2, {
                size: "sm",
                variant: "outline",
                disabled: isBusy || !onDecline,
                onClick: () => onDecline?.(part.id),
                children: "Decline"
              }),
              canEdit && /* @__PURE__ */ jsxs(Button2, {
                ref: editRef,
                size: "sm",
                variant: "ghost",
                disabled: isBusy,
                onClick: () => setEditing(true),
                children: [
                  /* @__PURE__ */ jsx(Pencil, {
                    "aria-hidden": true
                  }),
                  "Edit"
                ]
              })
            ]
          }) : /* @__PURE__ */ jsxs("p", {
            className: "text-muted-foreground flex items-center gap-1.5 text-xs",
            children: [
              part.state === "approved" ? /* @__PURE__ */ jsx(Check, {
                className: "text-success size-3.5",
                "aria-hidden": true
              }) : /* @__PURE__ */ jsx(X, {
                className: "size-3.5",
                "aria-hidden": true
              }),
              part.state === "approved" ? "Approved" : "Declined"
            ]
          })
        ]
      }),
      isDestructive && /* @__PURE__ */ jsx(ConfirmDialog2, {
        open: confirming && isOpen,
        onOpenChange: setConfirming,
        title: part.confirmTitle ?? (part.target ? `${part.title} on "${part.target}"?` : `${part.title}?`),
        description: /* @__PURE__ */ jsxs("div", {
          className: "flex flex-col gap-3",
          children: [
            part.args?.length ? /* @__PURE__ */ jsx(ArgRows, {
              args: part.args
            }) : null,
            /* @__PURE__ */ jsx("p", {
              children: "This cannot be undone."
            })
          ]
        }),
        confirmLabel: part.approveLabel ?? "Approve",
        onConfirm: approve,
        isPending: isBusy,
        error: part.error
      })
    ]
  });
};
var Thinking = ({
  text,
  live,
  comfortable
}) => /* @__PURE__ */ jsxs("details", {
  className: "group/thinking text-muted-foreground",
  children: [
    /* @__PURE__ */ jsxs("summary", {
      className: cn("inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md font-medium select-none [&::-webkit-details-marker]:hidden", comfortable ? "min-h-12 text-sm" : "min-h-7 text-xs"),
      children: [
        live && /* @__PURE__ */ jsx("span", {
          className: "bg-primary size-1.5 shrink-0 animate-pulse rounded-full motion-reduce:animate-none",
          "aria-hidden": true
        }),
        /* @__PURE__ */ jsx("span", {
          "aria-live": "polite",
          children: live ? "Thinking..." : "Reasoning"
        }),
        /* @__PURE__ */ jsx(ChevronDown, {
          className: "size-3.5 shrink-0 transition-transform group-open/thinking:rotate-180 motion-reduce:transition-none",
          "aria-hidden": true
        })
      ]
    }),
    /* @__PURE__ */ jsx("div", {
      className: cn("border-border mt-1 max-h-72 overflow-y-auto border-l-2 pl-3 leading-relaxed break-words whitespace-pre-wrap", comfortable ? "text-sm" : "text-xs"),
      children: text
    })
  ]
});
var MessageParts2 = ({
  parts,
  renderText,
  live = false,
  comfortable = false,
  onApprove,
  onDecline,
  renderApprovalEditor
}) => /* @__PURE__ */ jsx(Fragment, {
  children: parts.map((part, index) => {
    const key = `${part.type}-${index}`;
    switch (part.type) {
      case "text":
        return /* @__PURE__ */ jsx("div", {
          className: cn("break-words", comfortable ? "text-base leading-relaxed" : "text-sm", !renderText && "whitespace-pre-wrap"),
          children: renderText ? renderText(part.text) : part.text
        }, key);
      case "thinking":
        return /* @__PURE__ */ jsx(Thinking, {
          text: part.text,
          live: live && index === parts.length - 1,
          comfortable
        }, key);
      case "image":
        return /* @__PURE__ */ jsx("img", {
          src: part.src,
          alt: part.name ? `Attached image: ${part.name}` : "Attached image",
          className: "border-border max-h-48 max-w-full rounded-md border object-contain"
        }, key);
      case "file":
        return /* @__PURE__ */ jsxs("div", {
          className: "border-border bg-background/60 text-foreground flex max-w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs",
          children: [
            /* @__PURE__ */ jsx(FileText, {
              className: "size-4 shrink-0",
              "aria-hidden": "true"
            }),
            /* @__PURE__ */ jsx("span", {
              className: "truncate",
              title: part.name,
              children: part.name
            }),
            part.detail && /* @__PURE__ */ jsx("span", {
              className: "text-muted-foreground shrink-0",
              children: part.detail
            })
          ]
        }, key);
      case "tool-call":
        return /* @__PURE__ */ jsx(ToolCallCard, {
          part
        }, key);
      case "tool-result":
        return /* @__PURE__ */ jsx(ToolResult, {
          part
        }, key);
      case "approval":
        return /* @__PURE__ */ jsx(ApprovalCard, {
          part,
          onApprove,
          onDecline,
          renderApprovalEditor
        }, `approval-${part.id}`);
      default:
        return null;
    }
  })
});
export { MessageParts2 };
