import { createListCollection } from "@ark-ui/react/collection";
import { Portal } from "@ark-ui/react/portal";
import { Select as ArkSelect } from "@ark-ui/react/select";
import { ChevronDown } from "lucide-react";
import { useMemo } from "react";

import { cn } from "@/lib/utils";
import {
  SelectContent,
  SelectControl,
  SelectHiddenSelect,
  SelectIndicator,
  SelectItem,
  SelectItemGroup,
  SelectItemGroupLabel,
  SelectItemIndicator,
  SelectLabel,
  SelectPositioner,
  SelectTrigger,
} from "@/registry/thornberry/components/select";
import {
  WorkspaceAvatar,
  WorkspaceLabel,
  WorkspaceStatus,
} from "@/registry/thornberry/components/workspace-switcher";

import type { WorkspaceOption } from "@/registry/thornberry/components/workspace-switcher";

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
const WorkspaceSelect = ({
  workspaces,
  value,
  onValueChange,
  label,
  "aria-label": ariaLabel,
  placeholder = "Select a workspace",
  groupLabel,
  id,
  name,
  disabled,
  required,
  invalid,
  size = "md",
  className,
  triggerClassName,
  positionerClassName,
}: WorkspaceSelectProps) => {
  const collection = useMemo(
    () =>
      createListCollection({
        items: workspaces,
        itemToValue: (workspace) => workspace.id,
        itemToString: (workspace) => workspace.name,
        isItemDisabled: (workspace) => Boolean(workspace.disabled),
      }),
    [workspaces],
  );

  const selected = workspaces.find((workspace) => workspace.id === value);

  const items = workspaces.map((workspace) => (
    <SelectItem key={workspace.id} item={workspace} className="gap-2">
      <WorkspaceAvatar workspace={workspace} />
      <ArkSelect.ItemText className="flex min-w-0 flex-1">
        <WorkspaceLabel workspace={workspace} />
      </ArkSelect.ItemText>
      {workspace.status && <WorkspaceStatus status={workspace.status} />}
      <SelectItemIndicator className="text-foreground ml-0 size-4" />
    </SelectItem>
  ));

  return (
    <ArkSelect.Root
      collection={collection}
      value={value ? [value] : []}
      onValueChange={(details) => {
        const next = details.value[0];

        if (next !== undefined) onValueChange(next);
      }}
      name={name}
      disabled={disabled}
      required={required}
      invalid={invalid}
      ids={id ? { trigger: id } : undefined}
      // the list matches the trigger's width but never drops under 13rem (a
      // compact chip), measured at its real width so it stays on screen
      positioning={{ sameWidth: false }}
      // mount the list on open so its portal lands after any dialog it sits
      // in, keeping it above that dialog
      lazyMount
      unmountOnExit
      loopFocus
      className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}
    >
      {label && <SelectLabel>{label}</SelectLabel>}
      <SelectControl className="min-w-0">
        <SelectTrigger
          aria-label={label ? undefined : ariaLabel}
          className={cn(
            "border-input focus-visible:ring-primary h-auto w-full border bg-transparent shadow-sm focus-visible:ring-2",
            size === "sm" ? "min-h-7 px-2 py-1 text-xs" : "min-h-9 py-1.5",
            triggerClassName,
          )}
        >
          {selected ? (
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <WorkspaceAvatar workspace={selected} />
              <WorkspaceLabel workspace={selected} showSubtitle={false} />
            </span>
          ) : (
            <span className="text-muted-foreground flex-1 truncate text-left">
              {placeholder}
            </span>
          )}
          <SelectIndicator className="text-muted-foreground">
            <ChevronDown aria-hidden="true" />
          </SelectIndicator>
        </SelectTrigger>
      </SelectControl>
      <Portal>
        <SelectPositioner className={positionerClassName}>
          <SelectContent className="max-h-80 w-(--reference-width) max-w-(--available-width) min-w-52 p-1">
            {groupLabel ? (
              <SelectItemGroup>
                <SelectItemGroupLabel>{groupLabel}</SelectItemGroupLabel>
                {items}
              </SelectItemGroup>
            ) : (
              items
            )}
          </SelectContent>
        </SelectPositioner>
      </Portal>
      <SelectHiddenSelect />
    </ArkSelect.Root>
  );
};

export { WorkspaceSelect };
