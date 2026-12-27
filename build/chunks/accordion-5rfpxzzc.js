import {
  cn
} from "./accordion-81fr4sax.js";

// src/registry/thornberry/components/content-check-notice.tsx
import {
  CONTENT_REFUSED as CONTENT_REFUSED2,
  CONTENT_SUPPORT_EMAIL as CONTENT_SUPPORT_EMAIL2,
  CONTENT_SUPPORT_MAILTO as CONTENT_SUPPORT_MAILTO2,
  CONTENT_UNDER_REVIEW as CONTENT_UNDER_REVIEW2,
  SCREENING_UNAVAILABLE as SCREENING_UNAVAILABLE2,
  contentCheckCodeOf as contentCheckCodeOf2,
  contentCheckCopy as contentCheckCopy2,
  contentCheckMessage as contentCheckMessage2,
  toContentCheckCode as toContentCheckCode2
} from "@omnidotdev/providers/content-check";
import { Clock, Eye, ShieldAlert, X } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
var ContentCheckNotice2 = ({
  code,
  kind,
  nothingCharged,
  onDismiss,
  children,
  className
}) => {
  const copy = contentCheckCopy2(code, { kind, nothingCharged });
  const refused = copy.code === CONTENT_REFUSED2;
  const underReview = copy.code === CONTENT_UNDER_REVIEW2;
  const Icon = refused ? ShieldAlert : underReview ? Eye : Clock;
  return /* @__PURE__ */ jsxs("div", {
    role: underReview ? "status" : "alert",
    "data-content-check": copy.code,
    className: cn("bg-background flex items-start gap-2 rounded-md border px-3 py-2 text-xs", refused ? "border-destructive/50 text-destructive" : "border-border text-foreground", className),
    children: [
      /* @__PURE__ */ jsx(Icon, {
        className: "mt-px size-3.5 shrink-0",
        "aria-hidden": true
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "flex min-w-0 flex-1 flex-col items-start gap-1.5",
        children: [
          /* @__PURE__ */ jsxs("p", {
            children: [
              copy.summary,
              " ",
              copy.nextStep,
              copy.charge && ` ${copy.charge}`
            ]
          }),
          copy.supportEmail && /* @__PURE__ */ jsxs("p", {
            className: "text-muted-foreground",
            children: [
              copy.supportLead,
              " ",
              /* @__PURE__ */ jsx("a", {
                href: CONTENT_SUPPORT_MAILTO2,
                className: "text-foreground underline underline-offset-2",
                children: copy.supportEmail
              }),
              "."
            ]
          }),
          children
        ]
      }),
      onDismiss && /* @__PURE__ */ jsx("button", {
        type: "button",
        "aria-label": "Dismiss",
        className: "text-muted-foreground hover:text-foreground focus-visible:ring-primary rounded-sm focus-visible:ring-2 focus-visible:outline-none",
        onClick: onDismiss,
        children: /* @__PURE__ */ jsx(X, {
          className: "size-3.5",
          "aria-hidden": true
        })
      })
    ]
  });
};
export { CONTENT_REFUSED2, CONTENT_SUPPORT_EMAIL2, CONTENT_SUPPORT_MAILTO2, CONTENT_UNDER_REVIEW2, SCREENING_UNAVAILABLE2, contentCheckCodeOf2, contentCheckCopy2, contentCheckMessage2, toContentCheckCode2, ContentCheckNotice2 };
