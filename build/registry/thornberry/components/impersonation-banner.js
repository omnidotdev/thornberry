import {
  cn
} from "../../../chunks/ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/impersonation-banner.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var impersonatorId = (claims) => {
  if (!claims || typeof claims !== "object")
    return null;
  const act = claims.act;
  if (!act || typeof act !== "object")
    return null;
  const sub = act.sub;
  return typeof sub === "string" && sub ? sub : null;
};
var ImpersonationBanner = ({
  impersonator,
  subject,
  stopHref,
  stopLabel = "Stop impersonating",
  className
}) => {
  if (!impersonator)
    return null;
  return /* @__PURE__ */ jsxs("div", {
    role: "status",
    "data-slot": "impersonation-banner",
    className: cn("flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-500 px-4 py-2 text-center font-medium text-amber-950 text-sm", className),
    children: [
      /* @__PURE__ */ jsxs("span", {
        children: [
          "You are impersonating ",
          subject || "this account",
          ". What you do here is done as them."
        ]
      }),
      stopHref ? /* @__PURE__ */ jsx("a", {
        href: stopHref,
        className: "rounded-sm underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-950",
        children: stopLabel
      }) : null
    ]
  });
};
export {
  ImpersonationBanner,
  impersonatorId
};
