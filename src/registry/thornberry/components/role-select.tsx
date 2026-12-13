import { Portal } from "@ark-ui/react/portal";
import { ChevronsUpDown } from "lucide-react";
import { useMemo } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/thornberry/components/button";
import {
  Select,
  SelectContent,
  SelectControl,
  SelectIndicator,
  SelectItem,
  SelectItemGroup,
  SelectItemIndicator,
  SelectItemText,
  SelectPositioner,
  SelectTrigger,
  SelectValueText,
  createListCollection,
} from "@/registry/thornberry/components/select";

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
 * Compact role picker: an outline button showing the current role, opening a
 * list of roles with optional descriptions. Roles are passed in, so each
 * product decides what they are called and what they allow. The list is
 * portaled and mounted on open, so it layers above a dialog it sits in.
 */
const RoleSelect = <TRole extends string = string>({
  value,
  roles,
  onValueChange,
  disabled,
  size = "sm",
  "aria-label": ariaLabel,
  id,
  className,
}: RoleSelectProps<TRole>) => {
  const collection = useMemo(
    () =>
      createListCollection({
        items: roles,
        isItemDisabled: (role) => Boolean(role.disabled),
      }),
    [roles],
  );

  const hasDescriptions = roles.some((role) => role.description);

  return (
    <Select
      collection={collection}
      value={[value]}
      onValueChange={(details) => {
        const next = details.value[0] as TRole | undefined;
        if (next && next !== value) onValueChange(next);
      }}
      disabled={disabled}
      ids={id ? { trigger: id } : undefined}
      positioning={{ strategy: "fixed", placement: "bottom-end" }}
      lazyMount
      unmountOnExit
      loopFocus
    >
      <SelectControl>
        <SelectTrigger asChild>
          <Button
            variant="outline"
            size={size}
            aria-label={ariaLabel}
            className={cn("min-w-28 justify-between gap-2", className)}
          >
            <SelectValueText placeholder="Role" />
            <SelectIndicator>
              <ChevronsUpDown className="size-3.5 shrink-0 opacity-60" />
            </SelectIndicator>
          </Button>
        </SelectTrigger>
      </SelectControl>

      <Portal>
        <SelectPositioner>
          <SelectContent
            className={cn(
              "max-w-(--available-width) p-1",
              hasDescriptions ? "w-72" : "min-w-32",
            )}
          >
            <SelectItemGroup className="space-y-0.5">
              {roles.map((role) => (
                <SelectItem
                  key={role.value}
                  item={role}
                  className={role.description ? "items-start" : undefined}
                >
                  <div className="min-w-0 flex-1">
                    <SelectItemText>{role.label}</SelectItemText>
                    {role.description && (
                      <span className="text-muted-foreground block text-xs">
                        {role.description}
                      </span>
                    )}
                  </div>
                  <SelectItemIndicator
                    className={role.description ? "mt-0.5" : undefined}
                  />
                </SelectItem>
              ))}
            </SelectItemGroup>
          </SelectContent>
        </SelectPositioner>
      </Portal>
    </Select>
  );
};

export { type RoleOption, RoleSelect, type RoleSelectProps };
