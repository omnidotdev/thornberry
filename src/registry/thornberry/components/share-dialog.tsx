import { createListCollection } from "@ark-ui/react/combobox";
import { Portal } from "@ark-ui/react/portal";
import { Loader2, Mail, Users } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";
import { Avatar } from "@/registry/thornberry/components/avatar";
import { Badge } from "@/registry/thornberry/components/badge";
import { Button } from "@/registry/thornberry/components/button";
import {
  ComboboxContent,
  ComboboxControl,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxPositioner,
  ComboboxRoot,
} from "@/registry/thornberry/components/combobox";
import { ConfirmDialog } from "@/registry/thornberry/components/confirm-dialog";
import {
  DialogBackdrop,
  DialogCloseTrigger,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogPositioner,
  DialogRoot,
  DialogTitle,
} from "@/registry/thornberry/components/dialog";
import { Input } from "@/registry/thornberry/components/input";
import { Label } from "@/registry/thornberry/components/label";
import { RoleSelect } from "@/registry/thornberry/components/role-select";
import { OptionsSelect } from "@/registry/thornberry/components/select";
import { Skeleton } from "@/registry/thornberry/components/skeleton";

import type { FormEvent, ReactNode, Ref, RefObject } from "react";
import type { RoleOption } from "@/registry/thornberry/components/role-select";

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
class ShareError extends Error {
  override name = "ShareError";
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

interface ShareDialogProps<TRole extends string = string>
  extends Omit<
    SharePanelProps<TRole>,
    "inputRef" | "shareRef" | "onPendingChange" | "className"
  > {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Defaults to "Share <resourceName>", or "Share" without one */
  title?: string;
  description?: ReactNode;
  /** Extra footer content beside Done, e.g. a "Copy link" button */
  footer?: ReactNode;
  className?: string;
}

type ExpiryChoice = "never" | "7d" | "30d" | "custom";

const EXPIRY_OPTIONS: { value: ExpiryChoice; label: string }[] = [
  { value: "never", label: "Never" },
  { value: "7d", label: "In 7 days" },
  { value: "30d", label: "In 30 days" },
  { value: "custom", label: "On a date" },
];

const DAY_MS = 86_400_000;

const NO_INVITES: never[] = [];

/** Wait this long after the last keystroke before searching */
const SEARCH_DEBOUNCE_MS = 200;

/**
 * After a resend, briefly disable that invitation's Resend button so repeated
 * clicks cannot spam the invitee. Keyed by email, which survives a resend
 * that mints a new invitation id
 */
const RESEND_COOLDOWN_MS = 30_000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HANDLE_PATTERN = /^@?([a-z0-9][a-z0-9._-]*)$/i;

const ERRORS = {
  share: "Couldn't share. Check the @handle or email and try again.",
  invalid: "Enter an email address or an @handle.",
  date: "Pick a date in the future for access to end.",
  role: "Couldn't change the role. Try again.",
  revoke: "Couldn't remove access. Try again.",
  resend: "Couldn't resend the invitation. Try again.",
  cancel: "Couldn't cancel the invitation. Try again.",
} as const;

const RELATIVE_TIME = new Intl.RelativeTimeFormat(undefined, {
  numeric: "auto",
});

const stripAt = (handle: string) => handle.replace(/^@/, "");

/** How a person is addressed in a share: their @handle, else their email */
const identifierOf = (person: SharePerson): string =>
  person.handle
    ? `@${stripAt(person.handle).toLowerCase()}`
    : (person.email?.toLowerCase() ?? "");

const displayName = (person: SharePerson): string =>
  person.name?.trim() ||
  (person.handle ? `@${stripAt(person.handle)}` : person.email) ||
  "Unknown person";

/** The handle and email under a person's name, skipping whichever is the name */
const secondaryLine = (person: SharePerson): string => {
  const name = displayName(person);
  return [person.handle ? `@${stripAt(person.handle)}` : null, person.email]
    .filter((part): part is string => Boolean(part) && part !== name)
    .join(" · ");
};

const parseIdentifier = (
  raw: string,
): Pick<ShareRequest, "identifier" | "kind"> | null => {
  const value = raw.trim();
  if (EMAIL_PATTERN.test(value)) {
    return { identifier: value.toLowerCase(), kind: "email" };
  }
  const handle = HANDLE_PATTERN.exec(value)?.[1];
  return handle
    ? { identifier: `@${handle.toLowerCase()}`, kind: "handle" }
    : null;
};

const toDate = (value: string | Date): Date =>
  value instanceof Date ? value : new Date(value);

const formatDate = (date: Date): string =>
  date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/** "just now", "5 minutes ago", "yesterday", "3 days ago" */
const timeAgo = (date: Date): string => {
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  if (abs < 60_000) return "just now";
  if (abs < 3_600_000) {
    return RELATIVE_TIME.format(Math.round(diff / 60_000), "minute");
  }
  if (abs < DAY_MS) {
    return RELATIVE_TIME.format(Math.round(diff / 3_600_000), "hour");
  }
  return RELATIVE_TIME.format(Math.round(diff / DAY_MS), "day");
};

const pad = (value: number) => String(value).padStart(2, "0");

/** A date as a `<input type="date">` value, in local time */
const dateInputValue = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * Resolve the "Access ends" choice to a date: presets count from now, and a
 * picked date ends at the close of that day in local time. `null` means the
 * picked date is missing or already over
 */
const resolveExpiry = (
  choice: ExpiryChoice,
  customDate: string,
): Date | undefined | null => {
  if (choice === "never") return undefined;
  if (choice === "7d") return new Date(Date.now() + 7 * DAY_MS);
  if (choice === "30d") return new Date(Date.now() + 30 * DAY_MS);

  const [year, month, day] = customDate.split("-").map(Number);
  if (!year || !month || !day) return null;
  const end = new Date(year, month - 1, day, 23, 59, 59, 999);
  return end.getTime() > Date.now() ? end : null;
};

/** The message a failed action shows: a `ShareError`'s own, else the generic one */
const userMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.name === "ShareError" && error.message
    ? error.message
    : fallback;

const without = <T,>(record: Record<string, T>, key: string) => {
  const { [key]: _removed, ...rest } = record;
  return rest;
};

const initialOf = (person: SharePerson) =>
  stripAt(displayName(person)).charAt(0).toUpperCase();

/** Avatar, name, and handle or email of one person */
const PersonIdentity = ({
  person,
  isYou,
  children,
}: {
  person: SharePerson;
  isYou?: boolean;
  children?: ReactNode;
}) => {
  const secondary = secondaryLine(person);

  return (
    <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
      <Avatar
        size="sm"
        src={person.avatarUrl}
        alt=""
        fallback={initialOf(person)}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {displayName(person)}
          {isYou && (
            <span className="text-muted-foreground ml-1.5 font-normal">
              (you)
            </span>
          )}
        </p>
        {secondary && (
          <p className="text-muted-foreground truncate text-xs">{secondary}</p>
        )}
        {children}
      </div>
    </div>
  );
};

/** "Access ends Jan 2, 2027", or "Access ended ..." once it has passed */
const AccessExpiry = ({ expiresAt }: { expiresAt: string | Date }) => {
  const date = toDate(expiresAt);
  if (Number.isNaN(date.getTime())) return null;
  const ended = date.getTime() <= Date.now();

  return (
    <p
      className={cn(
        "text-xs",
        ended ? "text-destructive" : "text-muted-foreground",
      )}
    >
      {ended ? "Access ended " : "Access ends "}
      <time dateTime={date.toISOString()} title={date.toLocaleString()}>
        {formatDate(date)}
      </time>
    </p>
  );
};

const ListSkeleton = () => (
  <div className="space-y-3 py-2" aria-hidden="true">
    {["a", "b"].map((key) => (
      <div key={key} className="flex items-center gap-3">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * Share one resource (a site, store, repo, project) with people: add someone
 * by @handle or email with a role and an optional end date, see who has
 * access, change roles, remove access, and manage pending invitations. Data
 * and actions are passed in, so the panel works for any product; use
 * `ShareDialog` for the standard dialog around it.
 */
const SharePanel = <TRole extends string = string>({
  roles,
  defaultRole,
  grants,
  invites = NO_INVITES,
  resourceName,
  inheritedAccess,
  currentUserId,
  canManage = true,
  allowExpiry = true,
  shareDisabledReason,
  isLoading = false,
  isError = false,
  onRetry,
  searchPeople,
  onShare,
  onChangeRole,
  onRevoke,
  onResendInvite,
  onCancelInvite,
  inputRef,
  shareRef,
  onPendingChange,
  className,
}: SharePanelProps<TRole>) => {
  const id = useId();
  const peopleHeadingId = `${id}-people`;
  const invitesHeadingId = `${id}-invites`;
  const errorId = `${id}-error`;
  const reasonId = `${id}-reason`;
  const dateId = `${id}-date`;

  const localInputRef = useRef<HTMLInputElement | null>(null);
  const peopleHeadingRef = useRef<HTMLHeadingElement>(null);

  // Share form
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SharePerson | null>(null);
  const [results, setResults] = useState<SharePerson[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState<TRole>(
    defaultRole ?? (roles[0]?.value as TRole),
  );
  const [expiry, setExpiry] = useState<ExpiryChoice>("never");
  const [customDate, setCustomDate] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  // Rows
  const [roleOverrides, setRoleOverrides] = useState<Record<string, TRole>>({});
  const [rolePending, setRolePending] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [removedIds, setRemovedIds] = useState<ReadonlySet<string>>(new Set());

  // Removing access
  const [revokeTarget, setRevokeTarget] = useState<ShareGrant<TRole> | null>(
    null,
  );
  const [isRevoking, setIsRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  // Invitations
  const [cancelTarget, setCancelTarget] = useState<ShareInvite<TRole> | null>(
    null,
  );
  const [isCanceling, setIsCanceling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [canceledIds, setCanceledIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [inviteErrors, setInviteErrors] = useState<Record<string, string>>({});

  const [announcement, setAnnouncement] = useState("");

  const rolePendingRef = useRef(new Set<string>());
  const cooldownTimers = useRef(
    new Map<string, ReturnType<typeof setTimeout>>(),
  );
  const searchSeq = useRef(0);
  const searchPeopleRef = useRef(searchPeople);
  // Set for the task in which a suggestion is picked with Enter, so the form
  // submit that the same key press triggers only picks it
  const justPicked = useRef(false);
  // Send focus to the list heading once a confirmed removal closes its dialog,
  // since the Remove button that opened it goes away with the row
  const focusListOnClose = useRef(false);

  const setInputRef = useCallback(
    (element: HTMLInputElement | null) => {
      localInputRef.current = element;
      if (typeof inputRef === "function") inputRef(element);
      else if (inputRef) inputRef.current = element;
    },
    [inputRef],
  );

  // Drop optimistic state once the product's data catches up: a role override
  // once the grant shows that role (or is gone), a hidden row once it is gone.
  // Compared by content, so a fresh but equal array each render changes nothing
  useEffect(() => {
    setRoleOverrides((prev) => {
      const kept = Object.entries(prev).filter(([grantId, override]) => {
        if (rolePendingRef.current.has(grantId)) return true;
        const grant = grants.find((candidate) => candidate.id === grantId);
        return grant !== undefined && grant.role !== override;
      });
      return kept.length === Object.keys(prev).length
        ? prev
        : (Object.fromEntries(kept) as Record<string, TRole>);
    });
    setRemovedIds((prev) => {
      const present = [...prev].filter((removedId) =>
        grants.some((grant) => grant.id === removedId),
      );
      return present.length === prev.size ? prev : new Set(present);
    });
  }, [grants]);

  useEffect(() => {
    setCanceledIds((prev) => {
      const present = [...prev].filter((canceledId) =>
        invites.some((invite) => invite.id === canceledId),
      );
      return present.length === prev.size ? prev : new Set(present);
    });
  }, [invites]);

  useEffect(() => {
    const timers = cooldownTimers.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    searchPeopleRef.current = searchPeople;
  }, [searchPeople]);

  // Debounced suggestions; a stale response never overwrites a newer one
  useEffect(() => {
    const term = query.trim();
    // Any newer query outdates a search still in flight
    const seq = ++searchSeq.current;

    // A picked suggestion keeps the results it came from: the combobox reads
    // the picked person's text from them, and clears the input without it
    if (selected && query === identifierOf(selected)) return;

    if (!searchPeopleRef.current || !stripAt(term)) {
      setResults((prev) => (prev.length ? [] : prev));
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const found = (await searchPeopleRef.current?.(term)) ?? [];
        if (seq === searchSeq.current) {
          setResults(found.filter((person) => identifierOf(person)));
        }
      } catch {
        // Suggestions are a convenience: on failure, sharing by typing still works
        if (seq === searchSeq.current) setResults([]);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query, selected]);

  const grantedIds = useMemo(
    () => new Set(grants.map((grant) => grant.id)),
    [grants],
  );

  const collection = useMemo(
    () =>
      createListCollection({
        items: results,
        itemToValue: (person) => person.id,
        itemToString: (person) => identifierOf(person),
        isItemDisabled: (person) => grantedIds.has(person.id),
      }),
    [results, grantedIds],
  );

  const roleLabel = (value: TRole) =>
    roles.find((option) => option.value === value)?.label ?? value;

  const announce = (message: string) => setAnnouncement(message);

  const formDisabled = Boolean(shareDisabledReason);
  const visibleGrants = grants.filter((grant) => !removedIds.has(grant.id));
  const visibleInvites = invites.filter(
    (invite) => !canceledIds.has(invite.id),
  );

  /** Share what is typed or picked; true once it is shared */
  const shareNow = async (): Promise<boolean> => {
    if (justPicked.current || isSharing || formDisabled) return false;

    const target = selected
      ? {
          identifier: identifierOf(selected),
          kind: selected.handle ? ("handle" as const) : ("email" as const),
        }
      : parseIdentifier(query);

    if (!target) {
      setShareError(ERRORS.invalid);
      localInputRef.current?.focus();
      return false;
    }

    const existing = visibleGrants.find((grant) =>
      selected
        ? grant.id === selected.id
        : target.kind === "email"
          ? grant.email?.toLowerCase() === target.identifier
          : Boolean(grant.handle) && identifierOf(grant) === target.identifier,
    );
    if (existing) {
      setShareError(
        `${displayName(existing)} already has access. Change their role below.`,
      );
      return false;
    }

    const invited =
      target.kind === "email" &&
      visibleInvites.find(
        (invite) => invite.email.toLowerCase() === target.identifier,
      );
    if (invited) {
      setShareError(
        `${invited.email} already has a pending invitation. Resend it below.`,
      );
      return false;
    }

    const expiresAt = allowExpiry
      ? resolveExpiry(expiry, customDate)
      : undefined;
    if (expiresAt === null) {
      setShareError(ERRORS.date);
      return false;
    }

    setIsSharing(true);
    setShareError(null);
    try {
      await onShare({
        ...target,
        role,
        ...(expiresAt ? { expiresAt } : {}),
        ...(selected ? { person: selected } : {}),
      });
      setQuery("");
      setSelected(null);
      setResults([]);
      announce(
        `Shared with ${selected ? displayName(selected) : target.identifier}`,
      );
      localInputRef.current?.focus();
      return true;
    } catch (error) {
      setShareError(userMessage(error, ERRORS.share));
      return false;
    } finally {
      setIsSharing(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await shareNow();
  };

  const pending = Boolean(selected) || Boolean(query.trim());

  useEffect(() => {
    onPendingChange?.(pending);
  }, [onPendingChange, pending]);

  useEffect(() => {
    if (!shareRef) return;
    shareRef.current = shareNow;
  });

  const handleRoleChange = async (grant: ShareGrant<TRole>, next: TRole) => {
    rolePendingRef.current.add(grant.id);
    setRolePending(new Set(rolePendingRef.current));
    setRoleOverrides((prev) => ({ ...prev, [grant.id]: next }));
    setRowErrors((prev) => without(prev, grant.id));
    try {
      await onChangeRole(grant, next);
      announce(`${displayName(grant)} is now ${roleLabel(next)}`);
    } catch (error) {
      setRoleOverrides((prev) => without(prev, grant.id));
      setRowErrors((prev) => ({
        ...prev,
        [grant.id]: userMessage(error, ERRORS.role),
      }));
    } finally {
      rolePendingRef.current.delete(grant.id);
      setRolePending(new Set(rolePendingRef.current));
    }
  };

  const confirmRevoke = async () => {
    if (!revokeTarget) return;
    setIsRevoking(true);
    setRevokeError(null);
    try {
      await onRevoke(revokeTarget);
      focusListOnClose.current = true;
      setRemovedIds((prev) => new Set(prev).add(revokeTarget.id));
      announce(`Removed access for ${displayName(revokeTarget)}`);
      setRevokeTarget(null);
    } catch (error) {
      setRevokeError(userMessage(error, ERRORS.revoke));
    } finally {
      setIsRevoking(false);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget || !onCancelInvite) return;
    setIsCanceling(true);
    setCancelError(null);
    try {
      await onCancelInvite(cancelTarget);
      focusListOnClose.current = true;
      setCanceledIds((prev) => new Set(prev).add(cancelTarget.id));
      announce(`Canceled the invitation for ${cancelTarget.email}`);
      setCancelTarget(null);
    } catch (error) {
      setCancelError(userMessage(error, ERRORS.cancel));
    } finally {
      setIsCanceling(false);
    }
  };

  const handleResend = async (invite: ShareInvite<TRole>) => {
    if (!onResendInvite) return;
    setResendingId(invite.id);
    setInviteErrors((prev) => without(prev, invite.id));
    try {
      await onResendInvite(invite);
      const key = invite.email.toLowerCase();
      const existing = cooldownTimers.current.get(key);
      if (existing) clearTimeout(existing);
      setResendCooldown((prev) => new Set(prev).add(key));
      cooldownTimers.current.set(
        key,
        setTimeout(() => {
          setResendCooldown((prev) => {
            const next = new Set(prev);
            next.delete(key);
            return next;
          });
          cooldownTimers.current.delete(key);
        }, RESEND_COOLDOWN_MS),
      );
      announce(`Invitation resent to ${invite.email}`);
    } catch (error) {
      setInviteErrors((prev) => ({
        ...prev,
        [invite.id]: userMessage(error, ERRORS.resend),
      }));
    } finally {
      setResendingId(null);
    }
  };

  const listFocusTarget = () => {
    if (!focusListOnClose.current) return null;
    focusListOnClose.current = false;
    return peopleHeadingRef.current;
  };

  const isEmpty =
    visibleGrants.length === 0 &&
    visibleInvites.length === 0 &&
    !inheritedAccess;

  const describedBy =
    [shareError ? errorId : null, shareDisabledReason ? reasonId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("space-y-5", className)}>
      {canManage && (
        <form
          // never let a native submit (before hydration) put an email in the URL
          method="post"
          noValidate
          aria-label="Share with people"
          className="space-y-3"
          onSubmit={handleSubmit}
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <ComboboxRoot
              collection={collection}
              inputValue={query}
              onInputValueChange={({ inputValue }) => {
                setQuery(inputValue);
                setShareError(null);
                setSelected((prev) =>
                  prev && inputValue !== identifierOf(prev) ? null : prev,
                );
              }}
              value={selected ? [selected.id] : []}
              onValueChange={({ items }) => {
                const person = items[0];
                if (!person) return;
                setSelected(person);
                justPicked.current = true;
                setTimeout(() => {
                  justPicked.current = false;
                }, 0);
              }}
              open={menuOpen && results.length > 0}
              onOpenChange={({ open }) => setMenuOpen(open)}
              allowCustomValue
              disabled={formDisabled}
              invalid={Boolean(shareError)}
              positioning={{ sameWidth: true }}
              lazyMount
              unmountOnExit
              className="min-w-0 flex-1"
            >
              <ComboboxLabel>Add people</ComboboxLabel>
              <ComboboxControl>
                <ComboboxInput
                  ref={setInputRef}
                  placeholder="@handle or email"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-describedby={describedBy}
                  className="h-9"
                />
              </ComboboxControl>
              <Portal>
                <ComboboxPositioner>
                  <ComboboxContent className="w-full">
                    {results.map((person) => (
                      <ComboboxItem key={person.id} item={person}>
                        <PersonIdentity person={person} />
                        {grantedIds.has(person.id) && (
                          <span className="text-muted-foreground shrink-0 text-xs">
                            Has access
                          </span>
                        )}
                      </ComboboxItem>
                    ))}
                  </ComboboxContent>
                </ComboboxPositioner>
              </Portal>
            </ComboboxRoot>

            <RoleSelect
              value={role}
              roles={roles}
              onValueChange={setRole}
              size="md"
              aria-label="Role"
              disabled={formDisabled}
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            {allowExpiry && (
              <>
                <OptionsSelect
                  label="Access ends"
                  value={expiry}
                  options={EXPIRY_OPTIONS}
                  onValueChange={(value) => {
                    setExpiry(value as ExpiryChoice);
                    setShareError(null);
                  }}
                  disabled={formDisabled}
                  className="sm:w-40"
                />
                {expiry === "custom" && (
                  <div className="flex flex-col gap-1.5 sm:w-44">
                    <Label
                      htmlFor={dateId}
                      className="text-muted-foreground text-xs"
                    >
                      End date
                    </Label>
                    <Input
                      id={dateId}
                      type="date"
                      min={dateInputValue(new Date())}
                      value={customDate}
                      onChange={(event) => {
                        setCustomDate(event.target.value);
                        setShareError(null);
                      }}
                      disabled={formDisabled}
                    />
                  </div>
                )}
              </>
            )}
            <Button
              type="submit"
              className="sm:ml-auto"
              disabled={formDisabled || isSharing || !query.trim()}
            >
              {isSharing ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Sharing...
                </>
              ) : (
                "Share"
              )}
            </Button>
          </div>

          {shareError && (
            <p id={errorId} role="alert" className="text-destructive text-sm">
              {shareError}
            </p>
          )}
          {shareDisabledReason && (
            <p id={reasonId} className="text-muted-foreground text-sm">
              {shareDisabledReason}
            </p>
          )}
        </form>
      )}

      <section aria-labelledby={peopleHeadingId} className="space-y-1">
        <h3
          id={peopleHeadingId}
          ref={peopleHeadingRef}
          tabIndex={-1}
          className="text-sm font-medium outline-none"
        >
          People with access
        </h3>

        {isError ? (
          <div
            role="alert"
            className="border-destructive/50 flex flex-wrap items-center justify-between gap-2 rounded-md border p-3"
          >
            <p className="text-destructive text-sm">
              Couldn't load who has access.
            </p>
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                Try again
              </Button>
            )}
          </div>
        ) : isLoading ? (
          <ListSkeleton />
        ) : (
          <>
            {isEmpty && (
              <p className="text-muted-foreground py-2 text-sm">
                Not shared with anyone yet.
              </p>
            )}

            {visibleGrants.length > 0 && (
              <ul className="divide-y">
                {visibleGrants.map((grant) => {
                  const isYou = grant.id === currentUserId;
                  const editable = canManage && !grant.readOnly && !isYou;
                  const name = displayName(grant);
                  const isPending = rolePending.has(grant.id);
                  const error = rowErrors[grant.id];

                  return (
                    <li
                      key={grant.id}
                      className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2"
                    >
                      <PersonIdentity person={grant} isYou={isYou}>
                        {grant.expiresAt && (
                          <AccessExpiry expiresAt={grant.expiresAt} />
                        )}
                      </PersonIdentity>

                      <div className="ml-auto flex shrink-0 items-center gap-1">
                        {isPending && (
                          <Loader2
                            className="text-muted-foreground size-4 animate-spin"
                            aria-hidden="true"
                          />
                        )}
                        {editable ? (
                          <>
                            <RoleSelect
                              value={roleOverrides[grant.id] ?? grant.role}
                              roles={roles}
                              onValueChange={(next) =>
                                handleRoleChange(grant, next)
                              }
                              disabled={isPending}
                              aria-label={`Role for ${name}`}
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              aria-label={`Remove ${name}`}
                              onClick={() => {
                                focusListOnClose.current = false;
                                setRevokeError(null);
                                setRevokeTarget(grant);
                              }}
                            >
                              Remove
                            </Button>
                          </>
                        ) : (
                          <Badge variant="soft">
                            {(grant.readOnly && grant.roleLabel) ||
                              roleLabel(grant.role)}
                          </Badge>
                        )}
                      </div>

                      {error && (
                        <p
                          role="alert"
                          className="text-destructive w-full text-xs"
                        >
                          {error}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {inheritedAccess && (
              <div
                className={cn(
                  "flex items-center gap-3 py-2",
                  visibleGrants.length > 0 && "border-t",
                )}
              >
                <span className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full">
                  <Users className="size-4" aria-hidden="true" />
                </span>
                <p className="min-w-0 text-sm">{inheritedAccess}</p>
              </div>
            )}
          </>
        )}
      </section>

      {!isLoading && !isError && visibleInvites.length > 0 && (
        <section aria-labelledby={invitesHeadingId} className="space-y-1">
          <h3 id={invitesHeadingId} className="text-sm font-medium">
            Pending invitations
          </h3>
          <ul className="divide-y">
            {visibleInvites.map((invite) => {
              const expiresAt = invite.expiresAt
                ? toDate(invite.expiresAt)
                : null;
              const isExpired = Boolean(
                expiresAt && expiresAt.getTime() <= Date.now(),
              );
              const coolingDown = resendCooldown.has(
                invite.email.toLowerCase(),
              );
              const isResending = resendingId === invite.id;
              const error = inviteErrors[invite.id];

              return (
                <li
                  key={invite.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2"
                >
                  <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
                    <span className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full">
                      <Mail className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-2">
                        <p className="truncate text-sm font-medium">
                          {invite.email}
                        </p>
                        {isExpired && <Badge variant="warning">Expired</Badge>}
                      </div>
                      <p className="text-muted-foreground text-xs">
                        {roleLabel(invite.role)} · Sent{" "}
                        <time
                          dateTime={toDate(invite.sentAt).toISOString()}
                          title={toDate(invite.sentAt).toLocaleString()}
                        >
                          {timeAgo(toDate(invite.sentAt))}
                        </time>
                      </p>
                    </div>
                  </div>

                  {canManage && (onResendInvite || onCancelInvite) && (
                    <div className="ml-auto flex shrink-0 items-center gap-1">
                      {onResendInvite && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isResending || coolingDown}
                          aria-label={`Resend invitation to ${invite.email}`}
                          onClick={() => handleResend(invite)}
                        >
                          {isResending
                            ? "Resending..."
                            : coolingDown
                              ? "Sent"
                              : "Resend"}
                        </Button>
                      )}
                      {onCancelInvite && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          aria-label={`${isExpired ? "Remove" : "Cancel"} invitation for ${invite.email}`}
                          onClick={() => {
                            focusListOnClose.current = false;
                            setCancelError(null);
                            setCancelTarget(invite);
                          }}
                        >
                          {isExpired ? "Remove" : "Cancel"}
                        </Button>
                      )}
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="text-destructive w-full text-xs">
                      {error}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>

      <ConfirmDialog
        open={revokeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRevokeTarget(null);
        }}
        title={revokeTarget ? `Remove ${displayName(revokeTarget)}?` : ""}
        description={
          revokeTarget
            ? `${displayName(revokeTarget)} loses access${resourceName ? ` to ${resourceName}` : ""} immediately. You can share it with them again later.`
            : undefined
        }
        confirmLabel="Remove access"
        cancelLabel="Keep access"
        pendingLabel="Removing..."
        isPending={isRevoking}
        error={revokeError}
        onConfirm={confirmRevoke}
        finalFocusEl={listFocusTarget}
      />

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title={
          cancelTarget ? `Cancel the invitation for ${cancelTarget.email}?` : ""
        }
        description="The invitation link stops working immediately. You can invite them again later."
        confirmLabel="Cancel invitation"
        cancelLabel="Keep invitation"
        pendingLabel="Canceling..."
        isPending={isCanceling}
        error={cancelError}
        onConfirm={confirmCancel}
        finalFocusEl={listFocusTarget}
      />
    </div>
  );
};

/**
 * The standard Omni share dialog: `SharePanel` in a dialog with a title, the
 * share input focused on open, and a Done button. Controlled by `open` and
 * `onOpenChange`. With a person typed or picked but not shared yet, Done reads
 * "Share and close" and shares them first, closing only once that succeeds;
 * the close button and Escape still discard it.
 */
const ShareDialog = <TRole extends string = string>({
  open,
  onOpenChange,
  title,
  description,
  footer,
  className,
  ...panelProps
}: ShareDialogProps<TRole>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const shareRef = useRef<(() => Promise<boolean>) | null>(null);
  // Something typed or picked but not shared yet: Done shares it first, so
  // closing never quietly drops a person the viewer meant to add
  const [pending, setPending] = useState(false);

  const finish = async () => {
    if (pending && shareRef.current) {
      if (await shareRef.current()) onOpenChange(false);
      return;
    }

    onOpenChange(false);
  };

  return (
    <DialogRoot
      open={open}
      onOpenChange={(details) => onOpenChange(details.open)}
      // land on the share input; a read-only panel has none, so the dialog
      // falls back to its first focusable element
      {...(panelProps.canManage === false
        ? {}
        : { initialFocusEl: () => inputRef.current })}
      lazyMount
      unmountOnExit
    >
      <DialogPortal>
        <DialogBackdrop />

        <DialogPositioner>
          <DialogContent className={cn("gap-5 p-4 sm:p-6", className)}>
            <div className="flex flex-col gap-1.5 pr-8">
              <DialogTitle>
                {title ??
                  (panelProps.resourceName
                    ? `Share ${panelProps.resourceName}`
                    : "Share")}
              </DialogTitle>
              {description && (
                <DialogDescription>{description}</DialogDescription>
              )}
            </div>

            <SharePanel
              {...panelProps}
              inputRef={inputRef}
              shareRef={shareRef}
              onPendingChange={setPending}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">{footer}</div>
              <Button
                variant={pending ? "solid" : "outline"}
                onClick={() => void finish()}
              >
                {pending ? "Share and close" : "Done"}
              </Button>
            </div>

            <DialogCloseTrigger />
          </DialogContent>
        </DialogPositioner>
      </DialogPortal>
    </DialogRoot>
  );
};

export {
  ShareDialog,
  type ShareDialogProps,
  ShareError,
  type ShareGrant,
  type ShareInvite,
  SharePanel,
  type SharePanelProps,
  type SharePerson,
  type ShareRequest,
  type ShareRole,
};
