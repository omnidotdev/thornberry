import { Button } from "../../../registry/thornberry/components/button";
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
type SuggestedAction = SuggestedActionBase & ({
    prompt: string;
    action?: never;
} | {
    action: string;
    prompt?: never;
});
/**
 * The words that explain a chip beyond its label: the other product it uses,
 * the paid plan it needs, and any note, or an empty list when there are none.
 * An id the catalog does not list adds nothing
 */
declare const actionDetails: ({ product, plan, note, }: Pick<SuggestedActionBase, "product" | "plan" | "note">) => string[];
interface ActionChipProps extends Omit<ComponentProps<typeof Button>, "children" | "variant" | "size">, Pick<SuggestedActionBase, "product" | "plan" | "note" | "emphasis"> {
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
declare const ActionChip: ({ label, product, plan, note, emphasis, markVariant, className, ...rest }: ActionChipProps) => import("react/jsx-runtime").JSX.Element;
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
declare const SuggestedActions: ({ suggestions, onSelect, label, markVariant, disabled, className, }: SuggestedActionsProps) => import("react/jsx-runtime").JSX.Element | null;
export { ActionChip, type ActionChipProps, type SuggestedAction, SuggestedActions, type SuggestedActionsProps, actionDetails, };
