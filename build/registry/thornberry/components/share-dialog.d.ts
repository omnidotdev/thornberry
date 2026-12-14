import type { ReactNode, Ref, RefObject } from "react";
import type { RoleOption } from "../../../registry/thornberry/components/role-select";
/** A role a person can hold on the shared resource, as the product defines it */
type ShareRole<TRole extends string = string> = RoleOption<TRole>;
/** A person (or an agent's service user) as the share dialog shows them */
interface SharePerson {
    /** Grantee id: a user id, or a service-user id for an agent */
    id: string;
    name?: string | null;
    /** Handle, with or without the leading `@` */
    handle?: string | null;
    avatarUrl?: string | null;
    /** Only pass it when the viewer may see it */
    email?: string | null;
}
/** Someone with direct access to the resource */
interface ShareGrant<TRole extends string = string> extends SharePerson {
    role: TRole;
    /** When access ends; unset or `null` never expires */
    expiresAt?: string | Date | null;
    /** Show the role as a static badge with no remove, e.g. the resource's owner */
    readOnly?: boolean;
    /**
     * Shown in place of the role's label while the row is read-only, e.g.
     * "Owner" for the person whose resource it is
     */
    roleLabel?: string;
}
/** An invitation sent to an email address with no account yet */
interface ShareInvite<TRole extends string = string> {
    id: string;
    email: string;
    role: TRole;
    sentAt: string | Date;
    /** When the invitation link stops working; a past date marks it "Expired" */
    expiresAt?: string | Date | null;
}
/** What `onShare` receives when the viewer shares the resource */
interface ShareRequest<TRole extends string = string> {
    /** A lowercased email address, or a lowercased handle with its leading `@` */
    identifier: string;
    kind: "email" | "handle";
    role: TRole;
    /** When access ends; omitted for access that never ends */
    expiresAt?: Date;
    /** The suggestion the viewer picked, when they picked one */
    person?: SharePerson;
}
/**
 * Throw from a share callback to show `message` to the viewer instead of the
 * generic error. Keep it user-safe and actionable (e.g. "No one has that
 * handle. Check it, or share by email."); any other error shows a generic
 * message, so raw exceptions never reach the screen.
 */
declare class ShareError extends Error {
    name: string;
}
interface SharePanelProps<TRole extends string = string> {
    /** Roles a person can be given, in display order (least access first reads best) */
    roles: ShareRole<TRole>[];
    /** Role preselected for a new share. Defaults to the first of `roles` */
    defaultRole?: TRole;
    /** People with direct access, rendered in the order given */
    grants: ShareGrant<TRole>[];
    /** Invitations sent to emails with no account yet */
    invites?: ShareInvite<TRole>[];
    /** Name of the shared resource, used in copy such as "loses access to Portfolio" */
    resourceName?: string;
    /**
     * Read-only summary of access inherited from the workspace, e.g. "Everyone
     * in Acme can edit". Shown under the people listed, never as editable rows.
     */
    inheritedAccess?: ReactNode;
    /** The signed-in user's id: marks their row "(you)" and keeps it read-only */
    currentUserId?: string;
    /** Whether the viewer may share, change roles, and remove access. Defaults to `true` */
    canManage?: boolean;
    /** Offer an "Access ends" choice for new shares. Defaults to `true` */
    allowExpiry?: boolean;
    /** When set, the share form is disabled and this explains why (e.g. a plan limit) */
    shareDisabledReason?: ReactNode;
    /** Show placeholder rows while grants load */
    isLoading?: boolean;
    /** Show a load error in place of the list, with "Try again" when `onRetry` is set */
    isError?: boolean;
    onRetry?: () => void;
    /**
     * Suggest people as the viewer types (debounced). Receives the trimmed text
     * as typed, which may start with `@`. Each result needs a handle or an email.
     */
    searchPeople?: (query: string) => Promise<SharePerson[]>;
    onShare: (request: ShareRequest<TRole>) => void | Promise<void>;
    onChangeRole: (grant: ShareGrant<TRole>, role: TRole) => void | Promise<void>;
    /** Called once the viewer confirms removing someone's access */
    onRevoke: (grant: ShareGrant<TRole>) => void | Promise<void>;
    /** Shows a Resend button on each pending invitation */
    onResendInvite?: (invite: ShareInvite<TRole>) => void | Promise<void>;
    /** Shows a Cancel button on each pending invitation, confirmed first */
    onCancelInvite?: (invite: ShareInvite<TRole>) => void | Promise<void>;
    /** Ref to the share input, e.g. to focus it first */
    inputRef?: Ref<HTMLInputElement>;
    /**
     * Receives a function that shares what is typed or picked, resolving true
     * once it is shared, e.g. for a dialog's own close button
     */
    shareRef?: RefObject<(() => Promise<boolean>) | null>;
    /** Called when something is typed or picked but not shared yet, and again when it clears */
    onPendingChange?: (pending: boolean) => void;
    className?: string;
}
interface ShareDialogProps<TRole extends string = string> extends Omit<SharePanelProps<TRole>, "inputRef" | "shareRef" | "onPendingChange" | "className"> {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Defaults to "Share <resourceName>", or "Share" without one */
    title?: string;
    description?: ReactNode;
    /** Extra footer content beside Done, e.g. a "Copy link" button */
    footer?: ReactNode;
    className?: string;
}
/**
 * Share one resource (a site, store, repo, project) with people: add someone
 * by @handle or email with a role and an optional end date, see who has
 * access, change roles, remove access, and manage pending invitations. Data
 * and actions are passed in, so the panel works for any product; use
 * `ShareDialog` for the standard dialog around it.
 */
declare const SharePanel: <TRole extends string = string>({ roles, defaultRole, grants, invites, resourceName, inheritedAccess, currentUserId, canManage, allowExpiry, shareDisabledReason, isLoading, isError, onRetry, searchPeople, onShare, onChangeRole, onRevoke, onResendInvite, onCancelInvite, inputRef, shareRef, onPendingChange, className, }: SharePanelProps<TRole>) => import("react/jsx-runtime").JSX.Element;
/**
 * The standard Omni share dialog: `SharePanel` in a dialog with a title, the
 * share input focused on open, and a Done button. Controlled by `open` and
 * `onOpenChange`. With a person typed or picked but not shared yet, Done reads
 * "Share and close" and shares them first, closing only once that succeeds;
 * the close button and Escape still discard it.
 */
declare const ShareDialog: <TRole extends string = string>({ open, onOpenChange, title, description, footer, className, ...panelProps }: ShareDialogProps<TRole>) => import("react/jsx-runtime").JSX.Element;
export { ShareDialog, type ShareDialogProps, ShareError, type ShareGrant, type ShareInvite, SharePanel, type SharePanelProps, type SharePerson, type ShareRequest, type ShareRole, };
