import type { ReactElement, ReactNode } from "react";
/** A selectable workspace (Omni organization) in the switcher. */
export interface WorkspaceOption {
    id: string;
    name: string;
    /** The workspace's `@handle`, shown under its name in the list when set. */
    slug?: string | null;
    /** Logo URL, if set; falls back to the name's first letter. */
    logo?: string | null;
    /**
     * Secondary line under the name (e.g. the viewer's role in the workspace).
     * Shown in place of the `@handle` when set.
     */
    description?: string | null;
    /** Short tag beside the name (e.g. "Personal"). */
    badge?: string | null;
    /**
     * Status at the end of the row in a picker (e.g. "Upgrade", "Current plan").
     * `brand` draws attention to it, `destructive` flags a problem to fix (e.g.
     * "Fix payment"), and `muted` (the default) is informational.
     */
    status?: {
        label: string;
        tone?: "brand" | "destructive" | "muted";
    } | null;
    /** Shown but not selectable (e.g. a workspace already on this plan). */
    disabled?: boolean;
}
/**
 * The fields every Omni workspace source shares: the JWT organization claim,
 * Gatekeeper's organization record, and app-local workspace models.
 */
export interface WorkspaceSource {
    id: string;
    name: string;
    slug?: string | null;
    logo?: string | null;
    /** `personal` marks the user's own workspace; anything else is a team. */
    type?: string | null;
}
/** An extra entry below the workspace list (create, browse all, manage). */
export interface WorkspaceSwitcherAction {
    /** Stable key, unique among the actions. */
    id: string;
    label: string;
    /** Leading icon; a lucide icon sized by the menu item. */
    icon?: ReactNode;
    /** Link the entry opens. Without it the entry only calls `onSelect`. */
    href?: string;
    /** Open `href` in a new tab, marked with an external-link icon. */
    external?: boolean;
    /** Called when the entry is chosen (e.g. an in-app navigate). */
    onSelect?: () => void;
}
export interface WorkspaceSwitcherProps {
    /** Workspaces the signed-in user belongs to. */
    workspaces: WorkspaceOption[];
    /**
     * Id of the currently active workspace. When it is missing or not in the
     * list, the trigger shows `placeholder` and still opens the list.
     */
    currentWorkspaceId?: string | null;
    /** Called with the selected workspace id. */
    onSelect: (id: string) => void;
    /**
     * Called when a workspace entry is highlighted by pointer or keyboard,
     * before it is chosen. Use it to preload the workspace's route or data.
     */
    onItemIntent?: (id: string) => void;
    /** Extra entries below the list, in order (create, browse all, ...). */
    actions?: WorkspaceSwitcherAction[];
    /** Optional link to manage workspaces (e.g. the identity dashboard). */
    manageUrl?: string;
    manageLabel?: string;
    groupLabel?: string;
    /** Trigger text when no workspace is active. */
    placeholder?: string;
    /**
     * Render nothing for a user with one workspace (and no actions), instead of
     * a static label.
     */
    hideWhenSingle?: boolean;
    /**
     * Layout: "header" is a compact button (top bars); "sidebar" is a full-width
     * row (nav rails) that shrinks to the avatar in a collapsed icon sidebar.
     * Defaults to "header".
     */
    variant?: "header" | "sidebar";
    className?: string;
}
/**
 * Map a workspace from any source to a picker option the standard way: name,
 * `@handle`, logo, and the "Personal" badge on the user's own workspace. Use
 * it for every switcher and picker so they all mark workspaces alike.
 * @param workspace - The workspace (JWT claim, Gatekeeper org, app model)
 * @param overrides - Fields to set or replace (e.g. `status`, `disabled`)
 */
declare const toWorkspaceOption: (workspace: WorkspaceSource, overrides?: Partial<WorkspaceOption>) => WorkspaceOption;
export interface WorkspaceAvatarProps {
    workspace: Pick<WorkspaceOption, "name" | "logo">;
    /**
     * Avatar size: `sm` for list rows and triggers (the default), `md` for
     * cards, `lg` for a workspace's page header or a selection grid.
     */
    size?: "sm" | "md" | "lg";
    /**
     * Hide the avatar from assistive tech. Defaults to true, since the
     * workspace's name is always beside it; pass false when the avatar stands
     * alone so it is announced by name
     */
    decorative?: boolean;
    className?: string;
}
/**
 * Workspace avatar: its logo, else the first letter of its name. The one
 * avatar every workspace switcher, picker, and selection list renders.
 */
declare const WorkspaceAvatar: ({ workspace, size, decorative, className, }: WorkspaceAvatarProps) => import("react/jsx-runtime").JSX.Element;
/**
 * A workspace row's status chip (e.g. "Upgrade", "Current plan"), at the end
 * of the row. `brand` tone draws attention, `destructive` flags a problem, and
 * `muted` is informational
 */
declare const WorkspaceStatus: ({ status, }: {
    status: NonNullable<WorkspaceOption["status"]>;
}) => import("react/jsx-runtime").JSX.Element;
export interface WorkspaceLabelProps {
    workspace: WorkspaceOption;
    /** Show the description or `@handle` under the name. Defaults to true. */
    showSubtitle?: boolean;
    className?: string;
}
/**
 * A workspace's name with its badge and, under it, its description or
 * `@handle`. The text half of every workspace row; pair it with
 * `WorkspaceAvatar`.
 */
declare const WorkspaceLabel: ({ workspace, showSubtitle, className, }: WorkspaceLabelProps) => import("react/jsx-runtime").JSX.Element;
/**
 * A full workspace row: avatar, label, status, and a check on the selected
 * one. Shared by the switcher, the workspace menu, and the workspace select so
 * a workspace looks the same wherever it is picked. Render it inside a flex
 * container (a menu item, a list row) for a custom list.
 */
declare const WorkspaceRow: ({ workspace, selected, }: {
    workspace: WorkspaceOption;
    selected?: boolean;
}) => import("react/jsx-runtime").JSX.Element;
/**
 * Workspace (organization) switcher, shared across Omni apps.
 *
 * Presentational and data-agnostic: the host app supplies the workspaces, the
 * active id, and the select handler (which may navigate, set a cookie, close a
 * mobile sidebar, etc.). A single-workspace user with no actions sees a static
 * label (no dropdown), or nothing with `hideWhenSingle`. Creating and managing
 * workspaces is delegated to the identity dashboard via `actions`/`manageUrl`.
 */
declare const WorkspaceSwitcher: ({ workspaces, currentWorkspaceId, onSelect, onItemIntent, actions, manageUrl, manageLabel, groupLabel, placeholder, hideWhenSingle, variant, className, }: WorkspaceSwitcherProps) => import("react/jsx-runtime").JSX.Element | null;
export interface WorkspaceMenuProps {
    /** Workspaces to offer; set `status` and `disabled` per row as needed. */
    workspaces: WorkspaceOption[];
    /** Called with the chosen workspace id. */
    onSelect: (id: string) => void;
    /**
     * The element that opens the menu (e.g. a "Continue with Growth" button).
     * It receives the trigger's props and ref, so it must be one element that
     * forwards them.
     */
    children: ReactElement;
    /** Workspace to mark with a check, if any. */
    currentWorkspaceId?: string | null;
    /** Extra entries below the list, in order (e.g. "New workspace"). */
    actions?: WorkspaceSwitcherAction[];
    groupLabel?: string;
    /** Open on mount (e.g. returning from sign-in to finish a choice). */
    defaultOpen?: boolean;
    /**
     * Match the menu's width to the trigger's. Defaults to true; the menu is
     * never narrower than 13rem.
     */
    sameWidth?: boolean;
    /** Classes for the menu content (width, max height). */
    contentClassName?: string;
}
/**
 * The switcher's workspace menu, opened from any trigger: for flows that pick
 * a workspace to act on rather than switch to (buy a plan for one, publish to
 * one). Rows look exactly like the switcher's, plus an optional status and
 * disabled state per workspace.
 */
declare const WorkspaceMenu: ({ workspaces, onSelect, children, currentWorkspaceId, actions, groupLabel, defaultOpen, sameWidth, contentClassName, }: WorkspaceMenuProps) => import("react/jsx-runtime").JSX.Element;
export { WorkspaceAvatar, WorkspaceLabel, WorkspaceMenu, WorkspaceRow, WorkspaceStatus, WorkspaceSwitcher, toWorkspaceOption, };
