import { cn } from "@/lib/utils";
import { Button } from "@/registry/thornberry/components/button";
import {
  ProductMark,
  isProductId,
  productName,
} from "@/registry/thornberry/components/product-mark";
import { Tooltip } from "@/registry/thornberry/components/tooltip";

import type { ComponentProps } from "react";

interface SuggestedActionBase {
  /** Stable key among the set. Defaults to the label */
  id?: string;
  /** Short chip text, such as "Add a newsletter sign-up" */
  label: string;
  /**
   * Catalog id of another Omni product the action uses (`herald` for a
   * newsletter, `fractal` for hosting), shown as that product's mark and named
   * in the chip's tooltip and accessible name. Leave it out for the host
   * product's own actions. An id the catalog does not list is dropped, so a
   * model's guess never renders a broken image
   */
  product?: string;
  /**
   * The paid plan the action needs, named on the chip and in its tooltip
   * ("Pro" reads "with Pro"), so a paid perk never looks free
   */
  plan?: string;
  /** One more sentence for the tooltip, such as how the action is billed */
  note?: string;
  /** `primary` marks the chip as the main next step; use it once per set at most */
  emphasis?: "primary";
}

/**
 * One suggested next step in an AI chat: either a `prompt` for the host to
 * draft or send, or an `action` id for the host to run itself (opening a
 * publish dialog, for example)
 */
type SuggestedAction = SuggestedActionBase &
  ({ prompt: string; action?: never } | { action: string; prompt?: never });

/**
 * The words that explain a chip beyond its label: the other product it uses,
 * the paid plan it needs, and any note, or an empty list when there are none.
 * An id the catalog does not list adds nothing
 */
const actionDetails = ({
  product,
  plan,
  note,
}: Pick<SuggestedActionBase, "product" | "plan" | "note">): string[] => {
  const name = product ? productName(product) : undefined;
  const planText = plan?.trim();
  const uses = [
    name && `Uses ${name}`,
    planText && `${name ? "with" : "With"} ${planText}`,
  ]
    .filter(Boolean)
    .join(", ");

  return [uses, note?.trim()].filter((part): part is string => Boolean(part));
};

interface ActionChipProps
  extends Omit<ComponentProps<typeof Button>, "children" | "variant" | "size">,
    Pick<SuggestedActionBase, "product" | "plan" | "note" | "emphasis"> {
  label: string;
  /** How the product mark is drawn (see `ProductMark`). Defaults to `color` */
  markVariant?: "color" | "mono";
}

/**
 * One suggestion chip: its label, the mark of the other Omni product it uses
 * (when it uses one), and the paid plan it needs (when it needs one). The
 * product and plan are named in a tooltip and in the chip's accessible name,
 * since a screen reader never sees the mark
 */
const ActionChip = ({
  label,
  product,
  plan,
  note,
  emphasis,
  markVariant = "color",
  className,
  ...rest
}: ActionChipProps) => {
  const known = product && isProductId(product) ? product : undefined;
  const details = actionDetails({ product: known, plan, note });
  const planText = plan?.trim();

  const chip = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      data-slot="action-chip"
      data-product={known}
      className={cn(
        "h-auto min-h-8 max-w-full rounded-full py-1.5 text-left whitespace-normal pointer-coarse:min-h-11",
        emphasis === "primary" &&
          "border-primary/50 bg-primary/10 text-primary-text hover:bg-primary/15 hover:text-primary-text",
        className,
      )}
      {...rest}
    >
      {known && <ProductMark product={known} variant={markVariant} />}
      <span>
        {label}
        {details.length > 0 && (
          <span className="sr-only">, {details.join(". ")}</span>
        )}
      </span>
      {planText && (
        <span
          aria-hidden="true"
          className="bg-muted text-muted-foreground rounded-full px-1.5 text-xs"
        >
          {planText}
        </span>
      )}
    </Button>
  );

  if (!details.length) return chip;

  return (
    <Tooltip
      content={
        <span className="flex flex-col gap-0.5">
          {details.map((detail) => (
            <span key={detail}>{detail}</span>
          ))}
        </span>
      }
    >
      {chip}
    </Tooltip>
  );
};

interface SuggestedActionsProps {
  /** The next steps to offer, in order */
  suggestions: readonly SuggestedAction[];
  /**
   * Called with the chosen suggestion. Draft a `prompt` into the composer (or
   * send it, when the host's chat sends follow-ups outright); run an `action`
   */
  onSelect: (suggestion: SuggestedAction) => void;
  /** Accessible name of the chip group. Defaults to "Suggested next steps" */
  label?: string;
  /** How product marks are drawn (see `ProductMark`). Defaults to `color` */
  markVariant?: "color" | "mono";
  disabled?: boolean;
  className?: string;
}

/**
 * Suggested next steps after an AI turn, as chips. A step that uses another
 * Omni product shows that product's mark and names it ("Uses Herald"), so a
 * person can tell at a glance which steps reach beyond the product they are
 * in; a step that needs a paid plan names the plan. Suggestions may come from
 * a model: product ids are checked against the catalog, and an unknown one is
 * dropped. Renders nothing without suggestions
 */
const SuggestedActions = ({
  suggestions,
  onSelect,
  label = "Suggested next steps",
  markVariant,
  disabled = false,
  className,
}: SuggestedActionsProps) => {
  if (!suggestions.length) return null;

  return (
    <div
      role="group"
      aria-label={label}
      data-slot="suggested-actions"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {suggestions.map((suggestion) => (
        <ActionChip
          key={suggestion.id ?? suggestion.label}
          label={suggestion.label}
          product={suggestion.product}
          plan={suggestion.plan}
          note={suggestion.note}
          emphasis={suggestion.emphasis}
          markVariant={markVariant}
          disabled={disabled}
          onClick={() => onSelect(suggestion)}
        />
      ))}
    </div>
  );
};

export {
  ActionChip,
  type ActionChipProps,
  type SuggestedAction,
  SuggestedActions,
  type SuggestedActionsProps,
  actionDetails,
};
