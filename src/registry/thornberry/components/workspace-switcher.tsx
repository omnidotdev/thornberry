import { Check, ChevronsUpDown, ExternalLink } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
} from "@/registry/thornberry/components/avatar";
import { Button } from "@/registry/thornberry/components/button";
import {
  MenuContent,
  MenuItem,
  MenuItemGroup,
  MenuItemGroupLabel,
  MenuPositioner,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/thornberry/components/menu";

import type {
  KeyboardEvent,
  PointerEvent,
  ReactElement,
  ReactNode,
} from "react";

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

/** Menu value prefix of action entries, never passed to `onSelect` */
const ACTION_PREFIX = "action:";

/** Menu value of the manage link */
const MANAGE_ID = "manage-workspaces";

/** Badge every picker shows on the user's own workspace */
const PERSONAL_BADGE = "Personal";

/**
 * Map a workspace from any source to a picker option the standard way: name,
 * `@handle`, logo, and the "Personal" badge on the user's own workspace. Use
 * it for every switcher and picker so they all mark workspaces alike.
 * @param workspace - The workspace (JWT claim, Gatekeeper org, app model)
 * @param overrides - Fields to set or replace (e.g. `status`, `disabled`)
 */
const toWorkspaceOption = (
  workspace: WorkspaceSource,
  overrides: Partial<WorkspaceOption> = {},
): WorkspaceOption => ({
  id: workspace.id,
  name: workspace.name,
  slug: workspace.slug ?? null,
  logo: workspace.logo ?? null,
  badge: workspace.type === "personal" ? PERSONAL_BADGE : null,
  ...overrides,
});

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
 * First character of a workspace name for the avatar fallback, counted by
 * code point so an emoji or other astral character is not split in half
 */
const workspaceInitial = (name: string | null | undefined) =>
  Array.from(name ?? "")[0]?.toUpperCase() ?? "";

const AVATAR_SIZES = {
  sm: "size-5 text-xs",
  md: "size-8 text-sm",
  lg: "size-11 text-lg",
} as const;

/**
 * Workspace avatar: its logo, else the first letter of its name. The one
 * avatar every workspace switcher, picker, and selection list renders.
 */
const WorkspaceAvatar = ({
  workspace,
  size = "sm",
  decorative = true,
  className,
}: WorkspaceAvatarProps) => (
  <AvatarRoot
    aria-hidden={decorative || undefined}
    className={cn("shrink-0", AVATAR_SIZES[size], className)}
  >
    <AvatarImage
      src={workspace.logo ?? undefined}
      alt={decorative ? "" : workspace.name}
    />
    <AvatarFallback>{workspaceInitial(workspace.name)}</AvatarFallback>
  </AvatarRoot>
);

const WorkspaceBadge = ({ children }: { children: ReactNode }) => (
  <span className="bg-muted text-muted-foreground shrink-0 rounded-sm px-1.5 py-0.5 text-xs leading-none font-medium">
    {children}
  </span>
);

/** Chip colors per status tone */
const STATUS_TONES = {
  brand: "bg-primary/10 text-primary",
  destructive: "bg-destructive/10 text-destructive",
  muted: "bg-muted text-muted-foreground",
} as const;

/**
 * A workspace row's status chip (e.g. "Upgrade", "Current plan"), at the end
 * of the row. `brand` tone draws attention, `destructive` flags a problem, and
 * `muted` is informational
 */
const WorkspaceStatus = ({
  status,
}: {
  status: NonNullable<WorkspaceOption["status"]>;
}) => (
  <span
    className={cn(
      "shrink-0 rounded-sm px-1.5 py-0.5 text-xs leading-none font-medium",
      STATUS_TONES[status.tone ?? "muted"],
    )}
  >
    {status.label}
  </span>
);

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
const WorkspaceLabel = ({
  workspace,
  showSubtitle = true,
  className,
}: WorkspaceLabelProps) => {
  const subtitle =
    workspace.description ?? (workspace.slug ? `@${workspace.slug}` : null);

  return (
    <span className={cn("flex min-w-0 flex-1 flex-col text-left", className)}>
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="truncate">{workspace.name}</span>
        {workspace.badge && <WorkspaceBadge>{workspace.badge}</WorkspaceBadge>}
      </span>
      {showSubtitle && subtitle && (
        <span className="text-muted-foreground truncate text-xs">
          {subtitle}
        </span>
      )}
    </span>
  );
};

/**
 * A full workspace row: avatar, label, status, and a check on the selected
 * one. Shared by the switcher, the workspace menu, and the workspace select so
 * a workspace looks the same wherever it is picked. Render it inside a flex
 * container (a menu item, a list row) for a custom list.
 */
const WorkspaceRow = ({
  workspace,
  selected = false,
}: {
  workspace: WorkspaceOption;
  selected?: boolean;
}) => (
  <>
    <WorkspaceAvatar workspace={workspace} />
    <WorkspaceLabel workspace={workspace} />
    {workspace.status && <WorkspaceStatus status={workspace.status} />}
    {selected && <Check className="size-4 shrink-0" />}
  </>
);

interface WorkspaceMenuListProps {
  workspaces: WorkspaceOption[];
  currentWorkspaceId?: string | null;
  entries: WorkspaceSwitcherAction[];
  groupLabel: string;
}

/** The workspace list and action entries inside a workspace menu */
const WorkspaceMenuList = ({
  workspaces,
  currentWorkspaceId,
  entries,
  groupLabel,
}: WorkspaceMenuListProps) => (
  <>
    {workspaces.length > 0 && (
      // The list scrolls on its own so the actions stay in view
      <MenuItemGroup className="max-h-80 min-h-0 overflow-y-auto overscroll-contain">
        <MenuItemGroupLabel className="bg-popover sticky top-0 z-10">
          {groupLabel}
        </MenuItemGroupLabel>
        {workspaces.map((workspace) => (
          <MenuItem
            key={workspace.id}
            value={workspace.id}
            // typeahead matches the name, not the avatar's fallback letter
            valueText={workspace.name}
            disabled={workspace.disabled}
            className="gap-2"
          >
            <WorkspaceRow
              workspace={workspace}
              selected={workspace.id === currentWorkspaceId}
            />
          </MenuItem>
        ))}
      </MenuItemGroup>
    )}

    {entries.length > 0 && (
      <>
        {workspaces.length > 0 && <MenuSeparator />}
        {entries.map((entry) => {
          const value = `${ACTION_PREFIX}${entry.id}`;
          const content = (
            <>
              {entry.icon}
              <span className="flex-1 truncate">{entry.label}</span>
              {entry.external && entry.icon && (
                <ExternalLink className="size-3.5 opacity-60" />
              )}
            </>
          );

          return entry.href ? (
            <MenuItem
              key={entry.id}
              value={value}
              valueText={entry.label}
              asChild
            >
              <a
                href={entry.href}
                {...(entry.external && {
                  target: "_blank",
                  rel: "noreferrer",
                })}
                className="text-muted-foreground"
              >
                {entry.external && !entry.icon && (
                  <ExternalLink className="size-4" />
                )}
                {content}
              </a>
            </MenuItem>
          ) : (
            <MenuItem
              key={entry.id}
              value={value}
              valueText={entry.label}
              className="text-muted-foreground"
            >
              {content}
            </MenuItem>
          );
        })}
      </>
    )}
  </>
);

/**
 * Route a chosen menu value: a workspace id goes to `onSelect`, an action runs
 * its own callback (links navigate on their own)
 */
const selectMenuValue = (
  value: string,
  entries: WorkspaceSwitcherAction[],
  onSelect: (id: string) => void,
) => {
  if (!value.startsWith(ACTION_PREFIX)) {
    onSelect(value);
    return;
  }
  const action = entries.find(
    (entry) => `${ACTION_PREFIX}${entry.id}` === value,
  );
  action?.onSelect?.();
};

/**
 * Workspace (organization) switcher, shared across Omni apps.
 *
 * Presentational and data-agnostic: the host app supplies the workspaces, the
 * active id, and the select handler (which may navigate, set a cookie, close a
 * mobile sidebar, etc.). A single-workspace user with no actions sees a static
 * label (no dropdown), or nothing with `hideWhenSingle`. Creating and managing
 * workspaces is delegated to the identity dashboard via `actions`/`manageUrl`.
 */
const WorkspaceSwitcher = ({
  workspaces,
  currentWorkspaceId,
  onSelect,
  onItemIntent,
  actions = [],
  manageUrl,
  manageLabel = "Manage workspaces",
  groupLabel = "Workspaces",
  placeholder = "Select workspace",
  hideWhenSingle = false,
  variant = "header",
  className,
}: WorkspaceSwitcherProps) => {
  // Whether the trigger sits in a collapsed icon sidebar, read as it is pressed
  // so the menu opens beside the rail instead of hanging off its narrow width
  const [inCollapsedRail, setInCollapsedRail] = useState(false);

  const current = workspaces.find(
    (workspace) => workspace.id === currentWorkspaceId,
  );

  const entries: WorkspaceSwitcherAction[] = manageUrl
    ? [
        ...actions,
        { id: MANAGE_ID, label: manageLabel, href: manageUrl, external: true },
      ]
    : actions;

  const isSidebar = variant === "sidebar";
  const hasMenu = workspaces.length > 1 || entries.length > 0 || !current;

  if (!workspaces.length && !entries.length) return null;
  if (hideWhenSingle && workspaces.length <= 1 && !entries.length) return null;

  const label = current?.name ?? placeholder;

  const triggerContent = (
    <>
      {current && <WorkspaceAvatar workspace={current} />}
      {/* Visually hidden, not removed, in a collapsed icon sidebar, so the
          trigger keeps its accessible name */}
      <span
        className={cn(
          "truncate",
          isSidebar &&
            "flex-1 font-medium group-data-[collapsible=icon]:sr-only",
          !current && "text-muted-foreground",
        )}
      >
        {label}
      </span>
      {hasMenu && (
        <ChevronsUpDown
          className={cn(
            "size-4 shrink-0 opacity-60",
            // With no avatar to show, the chevron stands in for the trigger
            isSidebar && current && "group-data-[collapsible=icon]:hidden",
          )}
        />
      )}
    </>
  );

  const sidebarTriggerClass = cn(
    "flex w-full items-center gap-2 rounded-lg border bg-background px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent/60",
    // A collapsed icon sidebar keeps just the avatar
    "group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
    className,
  );
  const headerTriggerClass = cn("max-w-44 gap-2", className);

  // Single workspace and nothing else to offer: a static label, no dropdown
  if (!hasMenu) {
    return isSidebar ? (
      <div className={cn(sidebarTriggerClass, "cursor-default")}>
        {triggerContent}
      </div>
    ) : (
      <Button
        variant="outline"
        size="sm"
        className={cn(headerTriggerClass, "cursor-default")}
        aria-disabled
      >
        {triggerContent}
      </Button>
    );
  }

  const detectRail = (
    event: PointerEvent<HTMLElement> | KeyboardEvent<HTMLElement>,
  ) => {
    setInCollapsedRail(
      !!event.currentTarget.closest("[data-collapsible='icon']"),
    );
  };

  return (
    <MenuRoot
      // In a nav rail the list drops straight down at the row's own width; a
      // collapsed rail opens it to the side
      {...(isSidebar && {
        positioning: inCollapsedRail
          ? { placement: "right-start" }
          : { placement: "bottom-start", sameWidth: true },
      })}
      onSelect={(details) => selectMenuValue(details.value, entries, onSelect)}
      {...(onItemIntent && {
        onHighlightChange: ({ highlightedValue }) => {
          if (highlightedValue && !highlightedValue.startsWith(ACTION_PREFIX))
            onItemIntent(highlightedValue);
        },
      })}
    >
      <MenuTrigger
        asChild
        aria-label={`${label}, switch workspace`}
        {...(isSidebar && {
          onPointerDown: detectRail,
          onKeyDown: detectRail,
        })}
      >
        {isSidebar ? (
          <button type="button" className={sidebarTriggerClass}>
            {triggerContent}
          </button>
        ) : (
          <Button variant="outline" size="sm" className={headerTriggerClass}>
            {triggerContent}
          </Button>
        )}
      </MenuTrigger>

      <MenuPositioner>
        <MenuContent
          className={
            isSidebar
              ? // A collapsed rail is too narrow to match, so keep a floor
                cn("w-full min-w-0", inCollapsedRail && "min-w-52")
              : "min-w-52"
          }
        >
          <WorkspaceMenuList
            workspaces={workspaces}
            currentWorkspaceId={currentWorkspaceId}
            entries={entries}
            groupLabel={groupLabel}
          />
        </MenuContent>
      </MenuPositioner>
    </MenuRoot>
  );
};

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
const WorkspaceMenu = ({
  workspaces,
  onSelect,
  children,
  currentWorkspaceId,
  actions = [],
  groupLabel = "Workspaces",
  defaultOpen,
  sameWidth = true,
  contentClassName,
}: WorkspaceMenuProps) => {
  // Nothing to pick and nothing to do: keep the trigger, drop the menu
  if (!workspaces.length && !actions.length) return children;

  return (
    <MenuRoot
      defaultOpen={defaultOpen}
      // Sized in CSS from the trigger's width rather than by the positioner,
      // so the 13rem floor is measured and the menu stays on screen
      positioning={{ placement: "bottom-start", sameWidth: false }}
      onSelect={(details) => selectMenuValue(details.value, actions, onSelect)}
    >
      <MenuTrigger asChild>{children}</MenuTrigger>
      <MenuPositioner>
        <MenuContent
          className={cn(
            "max-w-(--available-width) min-w-52",
            sameWidth && "w-(--reference-width)",
            contentClassName,
          )}
        >
          <WorkspaceMenuList
            workspaces={workspaces}
            currentWorkspaceId={currentWorkspaceId}
            entries={actions}
            groupLabel={groupLabel}
          />
        </MenuContent>
      </MenuPositioner>
    </MenuRoot>
  );
};

export {
  WorkspaceAvatar,
  WorkspaceLabel,
  WorkspaceMenu,
  WorkspaceRow,
  WorkspaceStatus,
  WorkspaceSwitcher,
  toWorkspaceOption,
};
