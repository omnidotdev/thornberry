import {
  Button2
} from "../../../chunks/accordion-h4yrvya3.js";
import"../../../chunks/accordion-6bn090ct.js";
import"../../../chunks/accordion-hj664zsh.js";
import"../../../chunks/accordion-fa46q8yp.js";
import"../../../chunks/accordion-adnf51tj.js";
import {
  MessageParts2
} from "../../../chunks/accordion-kcpahr9f.js";
import"../../../chunks/accordion-5rfpxzzc.js";
import {
  ATTACH_ACCEPT2,
  ATTACH_IMAGES_ACCEPT2,
  AttachButton2,
  AttachmentList2,
  AttachmentError2,
  AttachmentDropOverlay2
} from "../../../chunks/accordion-fbgjsr97.js";
import {
  ClipboardRoot2,
  ClipboardTrigger2
} from "../../../chunks/accordion-5fjjwy9g.js";
import {
  PromptSuggestions2
} from "../../../chunks/accordion-jw4jqx45.js";
import {
  useScrollAnchor2
} from "../../../chunks/accordion-hkyn8wh2.js";
import {
  cn
} from "../../../chunks/accordion-81fr4sax.js";

// src/registry/thornberry/components/ai-chat-thread.tsx
import {
  ArrowUp,
  Bot,
  Loader2,
  MessageSquareMore,
  RotateCcw,
  Square,
  User
} from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var shouldSendOnKey = (event, touchKeyboard) => {
  if (event.key !== "Enter")
    return false;
  if (event.isComposing || event.keyCode === 229)
    return false;
  if (event.metaKey || event.ctrlKey)
    return true;
  if (event.shiftKey || event.altKey)
    return false;
  return !touchKeyboard;
};
var isTouchKeyboard = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
var Composer = ({ className, ...props }) => /* @__PURE__ */ jsx("textarea", {
  className: cn("flex max-h-40 min-h-11 w-full resize-none rounded-md border border-input bg-transparent px-3 py-2.5 text-sm shadow-xs outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50", className),
  ...props
});
var PILL_FIELD = "min-h-12 rounded-none border-0 bg-transparent px-0 py-3 text-base leading-normal shadow-none focus-visible:ring-0 focus-visible:ring-offset-0";
var textOf = (message) => message.parts.flatMap((part) => part.type === "text" ? [part.text.trim()] : []).filter(Boolean).join(`

`);
var AnswerActions = ({
  copyText,
  onRegenerate,
  comfortable
}) => {
  const buttonClass = cn("text-muted-foreground hover:text-foreground", comfortable ? "size-12" : "size-8");
  return /* @__PURE__ */ jsxs("div", {
    className: "-mt-1 -ml-2 flex items-center",
    children: [
      copyText && /* @__PURE__ */ jsx(ClipboardRoot2, {
        value: copyText,
        className: "w-auto",
        children: /* @__PURE__ */ jsx(ClipboardTrigger2, {
          variant: "ghost",
          className: buttonClass
        })
      }),
      onRegenerate && /* @__PURE__ */ jsx(Button2, {
        type: "button",
        variant: "ghost",
        size: "icon",
        className: buttonClass,
        onClick: onRegenerate,
        "aria-label": "Try again",
        title: "Try again",
        children: /* @__PURE__ */ jsx(RotateCcw, {
          className: "size-4",
          "aria-hidden": true
        })
      })
    ]
  });
};
var TypingIndicator = () => /* @__PURE__ */ jsx("div", {
  className: "flex items-center gap-1 py-1",
  role: "status",
  "aria-label": "Assistant is typing",
  children: [0, 1, 2].map((i) => /* @__PURE__ */ jsx("span", {
    className: "bg-muted-foreground/60 size-1.5 animate-bounce rounded-full motion-reduce:animate-none",
    style: { animationDelay: `${i * 0.15}s` }
  }, i))
});
var AiChatThread = ({
  messages,
  status = "idle",
  input,
  onInputChange,
  onSend,
  placeholder = "Send a message",
  emptyState,
  notice,
  disabled = false,
  onStop,
  error,
  onRetry,
  copyable = true,
  onRegenerate,
  avatars = true,
  density = "compact",
  renderText,
  renderAvatar,
  composerAccessory,
  composerActions,
  footerHint,
  suggestions,
  suggestionCount,
  attachments,
  attachTitle,
  nothingChargedOnRefusal = false,
  variant = "plain",
  title,
  titleIcon,
  headerAccessory,
  onApprove,
  onDecline,
  renderApprovalEditor
}) => {
  const listRef = useRef(null);
  const composerRef = useRef(null);
  const titleId = useId();
  const isPanel = variant === "panel";
  const comfortable = density === "comfortable";
  const hasHeader = Boolean(title || headerAccessory);
  const showSuggestions = messages.length === 0 && input.trim().length === 0 && Boolean(suggestions?.length);
  const busy = status === "submitting" || status === "streaming";
  const attached = attachments?.attachments.length ?? 0;
  const canSend = !disabled && !busy && (input.trim().length > 0 || attached > 0);
  const defaultAvatar = (role) => /* @__PURE__ */ jsx("div", {
    className: cn("flex size-7 shrink-0 items-center justify-center rounded-full", role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"),
    "aria-hidden": true,
    children: role === "user" ? /* @__PURE__ */ jsx(User, {
      className: "size-4"
    }) : /* @__PURE__ */ jsx(Bot, {
      className: "size-4"
    })
  });
  const avatarFor = (message) => isPanel || !avatars ? null : renderAvatar?.(message) ?? defaultAvatar(message.role);
  const stoppable = busy && Boolean(onStop);
  const { scrollToBottom } = useScrollAnchor2(listRef);
  const firstId = messages[0]?.id;
  const last = messages.at(-1);
  const ownTurn = last?.role === "user" ? last.id : undefined;
  useEffect(() => {
    scrollToBottom();
  }, [firstId, ownTurn, scrollToBottom]);
  const Root = title ? "section" : "div";
  return /* @__PURE__ */ jsxs(Root, {
    "aria-labelledby": title ? titleId : undefined,
    className: cn("flex h-full min-h-0 flex-col", isPanel && "fade-in-0 slide-in-from-bottom-5 animate-in overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl duration-500 motion-reduce:animate-none"),
    children: [
      hasHeader && /* @__PURE__ */ jsxs("div", {
        className: "border-border flex min-h-12 shrink-0 items-center gap-2.5 border-b px-4 py-2.5",
        children: [
          titleIcon === undefined ? /* @__PURE__ */ jsx(MessageSquareMore, {
            className: "text-muted-foreground size-5 shrink-0",
            "aria-hidden": true
          }) : titleIcon,
          title && /* @__PURE__ */ jsx("h2", {
            id: titleId,
            className: "text-foreground min-w-0 truncate text-sm font-semibold",
            children: title
          }),
          headerAccessory && /* @__PURE__ */ jsx("div", {
            className: "text-muted-foreground ml-auto flex shrink-0 items-center gap-2 text-xs font-medium",
            children: headerAccessory
          })
        ]
      }),
      /* @__PURE__ */ jsxs("div", {
        ref: listRef,
        className: cn("flex min-h-0 flex-1 flex-col overflow-y-auto", comfortable ? "gap-6 px-5 py-5" : "gap-4 p-4"),
        children: [
          messages.length === 0 && emptyState ? /* @__PURE__ */ jsx("div", {
            className: "text-muted-foreground flex flex-1 items-center justify-center text-center text-sm",
            children: emptyState
          }) : messages.map((message) => {
            const isUser = message.role === "user";
            const finished = !isUser && !(busy && message === last);
            const copyText = finished && copyable ? textOf(message) : undefined;
            const regenerate = finished && !busy && !disabled && message === last ? onRegenerate : undefined;
            return /* @__PURE__ */ jsxs("div", {
              className: cn("fade-in-0 slide-in-from-bottom-2 flex animate-in gap-3 duration-300 motion-reduce:animate-none", isUser ? cn("flex-row-reverse", avatarFor(message) ? "pl-12" : "pl-10") : "flex-row"),
              children: [
                avatarFor(message),
                /* @__PURE__ */ jsxs("div", {
                  className: cn("flex min-w-0 max-w-prose flex-col gap-3", isUser ? "rounded-2xl rounded-br-sm border border-primary/40 bg-primary/20 px-4 py-2.5 text-foreground" : "flex-1 text-foreground"),
                  children: [
                    /* @__PURE__ */ jsx(MessageParts2, {
                      parts: message.parts,
                      renderText: renderText && ((text) => renderText(text, message)),
                      live: status === "streaming" && message === last,
                      comfortable,
                      onApprove,
                      onDecline,
                      renderApprovalEditor
                    }),
                    (copyText || regenerate) && /* @__PURE__ */ jsx(AnswerActions, {
                      copyText,
                      onRegenerate: regenerate,
                      comfortable
                    })
                  ]
                })
              ]
            }, message.id);
          }),
          busy && /* @__PURE__ */ jsxs("div", {
            className: "flex gap-3",
            children: [
              avatarFor({ id: "__streaming__", role: "assistant", parts: [] }),
              /* @__PURE__ */ jsx("div", {
                className: "py-1",
                children: /* @__PURE__ */ jsx(TypingIndicator, {})
              })
            ]
          }),
          error && !busy && /* @__PURE__ */ jsxs("div", {
            role: "alert",
            className: cn("fade-in-0 slide-in-from-bottom-2 border-destructive/40 bg-destructive/10 text-foreground flex animate-in flex-col gap-3 rounded-xl border px-4 py-3 duration-300 motion-reduce:animate-none", comfortable ? "text-base leading-relaxed" : "text-sm"),
            children: [
              /* @__PURE__ */ jsx("div", {
                children: error
              }),
              onRetry && /* @__PURE__ */ jsx(Button2, {
                variant: "outline",
                size: comfortable ? "lg" : "sm",
                className: cn("self-start", comfortable && "h-12 rounded-xl"),
                onClick: onRetry,
                children: "Try again"
              })
            ]
          })
        ]
      }),
      notice && /* @__PURE__ */ jsx("div", {
        className: "border-border text-muted-foreground border-t px-4 py-2 text-sm",
        children: notice
      }),
      /* @__PURE__ */ jsxs("div", {
        className: cn("relative", comfortable ? "px-3 pt-1 pb-3" : "border-border border-t p-3"),
        ...attachments && !disabled ? attachments.dropZoneProps : {},
        children: [
          attachments && /* @__PURE__ */ jsx(AttachmentDropOverlay2, {
            active: attachments.dragging
          }),
          showSuggestions && suggestions && /* @__PURE__ */ jsx(PromptSuggestions2, {
            suggestions,
            count: suggestionCount,
            disabled: disabled || busy,
            onPick: (prompt) => {
              onInputChange(prompt);
              composerRef.current?.focus();
            },
            className: "mb-2"
          }),
          composerAccessory && /* @__PURE__ */ jsx("div", {
            className: "mb-2",
            children: composerAccessory
          }),
          attachments && /* @__PURE__ */ jsx(AttachmentList2, {
            attachments: attachments.attachments,
            onRemove: attachments.remove,
            className: "mb-2 pt-1"
          }),
          /* @__PURE__ */ jsxs("div", {
            className: cn("flex items-end", comfortable ? "border-border bg-muted/40 focus-within:border-muted-foreground gap-1 rounded-3xl border p-1 pl-4 transition-colors" : "gap-2"),
            children: [
              attachments && /* @__PURE__ */ jsx(AttachButton2, {
                count: attached,
                max: attachments.limits.maxAttachments,
                disabled: disabled || busy || attachments.disabled,
                onFiles: (files) => void attachments.addFiles(files),
                accept: attachments.documents ? ATTACH_ACCEPT2 : ATTACH_IMAGES_ACCEPT2,
                title: attachTitle
              }),
              /* @__PURE__ */ jsx(Composer, {
                ref: composerRef,
                value: input,
                onChange: (event) => onInputChange(event.target.value),
                onPaste: attachments?.onPaste,
                onKeyDown: (event) => {
                  const send = shouldSendOnKey({
                    key: event.key,
                    shiftKey: event.shiftKey,
                    altKey: event.altKey,
                    metaKey: event.metaKey,
                    ctrlKey: event.ctrlKey,
                    isComposing: event.nativeEvent.isComposing,
                    keyCode: event.keyCode
                  }, isTouchKeyboard());
                  if (!send)
                    return;
                  event.preventDefault();
                  if (canSend)
                    onSend();
                },
                placeholder,
                disabled,
                rows: 1,
                "aria-label": "Message",
                className: cn(comfortable && PILL_FIELD, comfortable && "field-sizing-content")
              }),
              composerActions,
              stoppable ? /* @__PURE__ */ jsx(Button2, {
                type: "button",
                size: "icon",
                variant: "muted",
                onClick: onStop,
                "aria-label": "Stop",
                className: cn(comfortable && "size-12 rounded-full"),
                children: /* @__PURE__ */ jsx(Square, {
                  className: "size-3.5 fill-current"
                })
              }) : /* @__PURE__ */ jsx(Button2, {
                type: "button",
                size: "icon",
                onClick: onSend,
                disabled: !canSend,
                "aria-label": "Send message",
                className: cn(comfortable && "size-12 rounded-full"),
                children: busy ? /* @__PURE__ */ jsx(Loader2, {
                  className: "size-4 animate-spin motion-reduce:animate-none"
                }) : /* @__PURE__ */ jsx(ArrowUp, {
                  className: comfortable ? "size-5" : "size-4",
                  strokeWidth: comfortable ? 2.5 : 2
                })
              })
            ]
          }),
          attachments && /* @__PURE__ */ jsx(AttachmentError2, {
            message: attachments.error,
            code: attachments.errorCode,
            nothingCharged: nothingChargedOnRefusal,
            onDismiss: () => attachments.setError(null)
          }),
          footerHint && /* @__PURE__ */ jsx("div", {
            className: "text-muted-foreground mt-1.5 text-xs pointer-coarse:hidden",
            children: footerHint
          })
        ]
      })
    ]
  });
};
export {
  AiChatThread,
  shouldSendOnKey
};
