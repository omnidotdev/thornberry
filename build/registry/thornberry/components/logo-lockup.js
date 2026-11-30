import {
  cn
} from "../../../chunks/ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/logo-lockup.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var SYNCED_LOGO_SRC = "/brand/mark.svg";
var LogoLockup = ({
  logo,
  logoSrc = SYNCED_LOGO_SRC,
  logoClassName,
  name,
  className,
  nameClassName,
  ...rest
}) => /* @__PURE__ */ jsxs("div", {
  "data-slot": "logo-lockup",
  className: cn("flex items-center gap-2", className),
  ...rest,
  children: [
    logo ?? /* @__PURE__ */ jsx("img", {
      src: logoSrc,
      alt: "",
      "aria-hidden": true,
      width: 28,
      height: 28,
      className: cn("size-7 shrink-0", logoClassName)
    }),
    /* @__PURE__ */ jsx("span", {
      className: cn("font-semibold text-foreground text-lg tracking-tight", nameClassName),
      children: name
    })
  ]
});
export {
  LogoLockup
};
