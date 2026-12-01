import type { WorkspaceOption } from "../../../registry/thornberry/components/workspace-switcher";
export interface WorkspaceSelectProps {
    /** Workspaces to choose from; set `status` and `disabled` per row. */
    workspaces: WorkspaceOption[];
    /** Selected workspace id; empty or null shows the placeholder. */
    value: string | null | undefined;
    /** Called with the chosen workspace id. */
    onValueChange: (id: string) => void;
    /** Visible label above the trigger. */
    label?: string;
    /** Accessible name when there is no visible label. */
    "aria-label"?: string;
    /** Trigger text while nothing is selected. */
    placeholder?: string;
    /** Heading over the list; omit for none. */
    groupLabel?: string;
    /** Id for the trigger, so an external `<label htmlFor>` points at it. */
    id?: string;
    /** Name of the hidden native select, for form posts. */
    name?: string;
    disabled?: boolean;
    required?: boolean;
    /** Mark the field invalid (e.g. a failed submit). */
    invalid?: boolean;
    /**
     * `md` fills its container like a form input (the default); `sm` is a
     * compact trigger for an inline chip or a dense toolbar.
     */
    size?: "sm" | "md";
    /** Classes for the root (width, layout). */
    className?: string;
    triggerClassName?: string;
    /** Classes for the positioner, e.g. a `z-*` above a product overlay. */
    positionerClassName?: string;
}
/**
 * Workspace picker for forms: the select counterpart of the workspace
 * switcher. The trigger and every row show the workspace's logo (or first
 * letter), name, "Personal" badge, and `@handle`, the same rows the switcher
 * lists, so a workspace looks alike wherever it is chosen. Controlled, keyboard
 * navigable (arrows, Home/End, type-ahead), and posts its value through a
 * hidden native select.
 */
declare const WorkspaceSelect: ({ workspaces, value, onValueChange, label, "aria-label": ariaLabel, placeholder, groupLabel, id, name, disabled, required, invalid, size, className, triggerClassName, positionerClassName, }: WorkspaceSelectProps) => import("react/jsx-runtime").JSX.Element;
export { WorkspaceSelect };
