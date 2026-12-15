import {
  Button2
} from "../../../chunks/accordion-h4yrvya3.js";
import {
  isProductId2,
  productName2,
  ProductMark2
} from "../../../chunks/accordion-483wprg6.js";
import {
  Tooltip2
} from "../../../chunks/accordion-my2xd6yt.js";
import {
  cn
} from "../../../chunks/accordion-81fr4sax.js";

// src/registry/thornberry/components/suggested-actions.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var actionDetails = ({
  product,
  plan,
  note
}) => {
  const name = product ? productName2(product) : undefined;
  const planText = plan?.trim();
  const uses = [
    name && `Uses ${name}`,
    planText && `${name ? "with" : "With"} ${planText}`
  ].filter(Boolean).join(", ");
  return [uses, note?.trim()].filter((part) => Boolean(part));
};
var ActionChip = ({
  label,
  product,
  plan,
  note,
  emphasis,
  markVariant = "color",
  className,
  ...rest
}) => {
  const known = product && isProductId2(product) ? product : undefined;
  const details = actionDetails({ product: known, plan, note });
  const planText = plan?.trim();
  const chip = /* @__PURE__ */ jsxs(Button2, {
    type: "button",
    variant: "outline",
    size: "sm",
    "data-slot": "action-chip",
    "data-product": known,
    className: cn("h-auto min-h-8 max-w-full rounded-full py-1.5 text-left whitespace-normal pointer-coarse:min-h-11", emphasis === "primary" && "border-primary/50 bg-primary/10 text-primary-text hover:bg-primary/15 hover:text-primary-text", className),
    ...rest,
    children: [
      known && /* @__PURE__ */ jsx(ProductMark2, {
        product: known,
        variant: markVariant
      }),
      /* @__PURE__ */ jsxs("span", {
        children: [
          label,
          details.length > 0 && /* @__PURE__ */ jsxs("span", {
            className: "sr-only",
            children: [
              ", ",
              details.join(". ")
            ]
          })
        ]
      }),
      planText && /* @__PURE__ */ jsx("span", {
        "aria-hidden": "true",
        className: "bg-muted text-muted-foreground rounded-full px-1.5 text-xs",
        children: planText
      })
    ]
  });
  if (!details.length)
    return chip;
  return /* @__PURE__ */ jsx(Tooltip2, {
    content: /* @__PURE__ */ jsx("span", {
      className: "flex flex-col gap-0.5",
      children: details.map((detail) => /* @__PURE__ */ jsx("span", {
        children: detail
      }, detail))
    }),
    children: chip
  });
};
var SuggestedActions = ({
  suggestions,
  onSelect,
  label = "Suggested next steps",
  markVariant,
  disabled = false,
  className
}) => {
  if (!suggestions.length)
    return null;
  return /* @__PURE__ */ jsx("div", {
    role: "group",
    "aria-label": label,
    "data-slot": "suggested-actions",
    className: cn("flex flex-wrap items-center gap-2", className),
    children: suggestions.map((suggestion) => /* @__PURE__ */ jsx(ActionChip, {
      label: suggestion.label,
      product: suggestion.product,
      plan: suggestion.plan,
      note: suggestion.note,
      emphasis: suggestion.emphasis,
      markVariant,
      disabled,
      onClick: () => onSelect(suggestion)
    }, suggestion.id ?? suggestion.label))
  });
};
export {
  ActionChip,
  SuggestedActions,
  actionDetails
};
