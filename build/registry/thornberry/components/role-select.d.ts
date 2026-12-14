/** One role a person can hold, as the product defines it */
interface RoleOption<TRole extends string = string> {
    value: TRole;
    /** Display name, e.g. "Editor" */
    label: string;
    /** Short line on what the role may do, shown under its label in the list */
    description?: string;
    disabled?: boolean;
}
interface RoleSelectProps<TRole extends string = string> {
    value: TRole;
    /** The roles to offer, in display order */
    roles: RoleOption<TRole>[];
    onValueChange: (role: TRole) => void;
    disabled?: boolean;
    /** `sm` for dense rows, `md` beside a full-height input */
    size?: "sm" | "md";
    /** Accessible name for the trigger, e.g. "Role for Ada Lovelace" */
    "aria-label"?: string;
    /** Id for the trigger, so an external `<Label htmlFor>` points at it */
    id?: string;
    /** Classes for the trigger */
    className?: string;
}
/**
 * Compact role picker: the standard select field showing the current role
 * (the same trigger as `OptionsSelect`, so the two match side by side),
 * opening a list of roles with optional descriptions. Roles are passed in, so each
 * product decides what they are called and what they allow. The list is
 * portaled and mounted on open, so it layers above a dialog it sits in.
 */
declare const RoleSelect: <TRole extends string = string>({ value, roles, onValueChange, disabled, size, "aria-label": ariaLabel, id, className, }: RoleSelectProps<TRole>) => import("react/jsx-runtime").JSX.Element;
export { type RoleOption, RoleSelect, type RoleSelectProps };
