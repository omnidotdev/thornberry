import {
  Avatar2
} from "../../../chunks/ai-describe-panel-516n6cnr.js";
import {
  Badge2
} from "../../../chunks/ai-describe-panel-mn2q46hh.js";
import {
  Button2
} from "../../../chunks/ai-describe-panel-h4yrvya3.js";
import {
  ComboboxRoot2,
  ComboboxLabel2,
  ComboboxControl2,
  ComboboxInput2,
  ComboboxPositioner2,
  ComboboxContent2,
  ComboboxItem2
} from "../../../chunks/ai-describe-panel-b5f55850.js";
import {
  DialogRoot2,
  DialogPortal2,
  DialogBackdrop2,
  DialogPositioner2,
  DialogContent2,
  DialogTitle2,
  DialogDescription2,
  DialogCloseTrigger2
} from "../../../chunks/ai-describe-panel-6bn090ct.js";
import {
  Input2
} from "../../../chunks/ai-describe-panel-hj664zsh.js";
import {
  Label2
} from "../../../chunks/ai-describe-panel-fa46q8yp.js";
import {
  ConfirmDialog2
} from "../../../chunks/ai-describe-panel-adnf51tj.js";
import {
  OptionsSelect2
} from "../../../chunks/ai-describe-panel-6t9yeg4q.js";
import {
  RoleSelect2
} from "../../../chunks/ai-describe-panel-7f0pp061.js";
import {
  Skeleton2
} from "../../../chunks/ai-describe-panel-htat80e9.js";
import {
  cn
} from "../../../chunks/ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/share-dialog.tsx
import { createListCollection } from "@ark-ui/react/combobox";
import { Portal } from "@ark-ui/react/portal";
import { Loader2, Mail, Users } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from "react";
import { jsx, jsxs, Fragment } from "react/jsx-runtime";

class ShareError extends Error {
  name = "ShareError";
}
var EXPIRY_OPTIONS = [
  { value: "never", label: "Never" },
  { value: "7d", label: "In 7 days" },
  { value: "30d", label: "In 30 days" },
  { value: "custom", label: "On a date" }
];
var DAY_MS = 86400000;
var NO_INVITES = [];
var SEARCH_DEBOUNCE_MS = 200;
var RESEND_COOLDOWN_MS = 30000;
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var HANDLE_PATTERN = /^@?([a-z0-9][a-z0-9._-]*)$/i;
var ERRORS = {
  share: "Couldn't share. Check the @handle or email and try again.",
  invalid: "Enter an email address or an @handle.",
  date: "Pick a date in the future for access to end.",
  role: "Couldn't change the role. Try again.",
  revoke: "Couldn't remove access. Try again.",
  resend: "Couldn't resend the invitation. Try again.",
  cancel: "Couldn't cancel the invitation. Try again."
};
var RELATIVE_TIME = new Intl.RelativeTimeFormat(undefined, {
  numeric: "auto"
});
var stripAt = (handle) => handle.replace(/^@/, "");
var identifierOf = (person) => person.handle ? `@${stripAt(person.handle).toLowerCase()}` : person.email?.toLowerCase() ?? "";
var displayName = (person) => person.name?.trim() || (person.handle ? `@${stripAt(person.handle)}` : person.email) || "Unknown person";
var secondaryLine = (person) => {
  const name = displayName(person);
  return [person.handle ? `@${stripAt(person.handle)}` : null, person.email].filter((part) => Boolean(part) && part !== name).join(" · ");
};
var parseIdentifier = (raw) => {
  const value = raw.trim();
  if (EMAIL_PATTERN.test(value)) {
    return { identifier: value.toLowerCase(), kind: "email" };
  }
  const handle = HANDLE_PATTERN.exec(value)?.[1];
  return handle ? { identifier: `@${handle.toLowerCase()}`, kind: "handle" } : null;
};
var toDate = (value) => value instanceof Date ? value : new Date(value);
var formatDate = (date) => date.toLocaleDateString(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric"
});
var timeAgo = (date) => {
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  if (abs < 60000)
    return "just now";
  if (abs < 3600000) {
    return RELATIVE_TIME.format(Math.round(diff / 60000), "minute");
  }
  if (abs < DAY_MS) {
    return RELATIVE_TIME.format(Math.round(diff / 3600000), "hour");
  }
  return RELATIVE_TIME.format(Math.round(diff / DAY_MS), "day");
};
var pad = (value) => String(value).padStart(2, "0");
var dateInputValue = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
var resolveExpiry = (choice, customDate) => {
  if (choice === "never")
    return;
  if (choice === "7d")
    return new Date(Date.now() + 7 * DAY_MS);
  if (choice === "30d")
    return new Date(Date.now() + 30 * DAY_MS);
  const [year, month, day] = customDate.split("-").map(Number);
  if (!year || !month || !day)
    return null;
  const end = new Date(year, month - 1, day, 23, 59, 59, 999);
  return end.getTime() > Date.now() ? end : null;
};
var userMessage = (error, fallback) => error instanceof Error && error.name === "ShareError" && error.message ? error.message : fallback;
var without = (record, key) => {
  const { [key]: _removed, ...rest } = record;
  return rest;
};
var initialOf = (person) => stripAt(displayName(person)).charAt(0).toUpperCase();
var PersonIdentity = ({
  person,
  isYou,
  children
}) => {
  const secondary = secondaryLine(person);
  return /* @__PURE__ */ jsxs("div", {
    className: "flex min-w-0 flex-1 basis-48 items-center gap-3",
    children: [
      /* @__PURE__ */ jsx(Avatar2, {
        size: "sm",
        src: person.avatarUrl,
        alt: "",
        fallback: initialOf(person)
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "min-w-0",
        children: [
          /* @__PURE__ */ jsxs("p", {
            className: "truncate text-sm font-medium",
            children: [
              displayName(person),
              isYou && /* @__PURE__ */ jsx("span", {
                className: "text-muted-foreground ml-1.5 font-normal",
                children: "(you)"
              })
            ]
          }),
          secondary && /* @__PURE__ */ jsx("p", {
            className: "text-muted-foreground truncate text-xs",
            children: secondary
          }),
          children
        ]
      })
    ]
  });
};
var AccessExpiry = ({ expiresAt }) => {
  const date = toDate(expiresAt);
  if (Number.isNaN(date.getTime()))
    return null;
  const ended = date.getTime() <= Date.now();
  return /* @__PURE__ */ jsxs("p", {
    className: cn("text-xs", ended ? "text-destructive" : "text-muted-foreground"),
    children: [
      ended ? "Access ended " : "Access ends ",
      /* @__PURE__ */ jsx("time", {
        dateTime: date.toISOString(),
        title: date.toLocaleString(),
        children: formatDate(date)
      })
    ]
  });
};
var ListSkeleton = () => /* @__PURE__ */ jsx("div", {
  className: "space-y-3 py-2",
  "aria-hidden": "true",
  children: ["a", "b"].map((key) => /* @__PURE__ */ jsxs("div", {
    className: "flex items-center gap-3",
    children: [
      /* @__PURE__ */ jsx(Skeleton2, {
        className: "size-9 shrink-0 rounded-full"
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "flex-1 space-y-1.5",
        children: [
          /* @__PURE__ */ jsx(Skeleton2, {
            className: "h-4 w-40"
          }),
          /* @__PURE__ */ jsx(Skeleton2, {
            className: "h-3 w-28"
          })
        ]
      })
    ]
  }, key))
});
var SharePanel = ({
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
  className
}) => {
  const id = useId();
  const peopleHeadingId = `${id}-people`;
  const invitesHeadingId = `${id}-invites`;
  const errorId = `${id}-error`;
  const reasonId = `${id}-reason`;
  const dateId = `${id}-date`;
  const localInputRef = useRef(null);
  const peopleHeadingRef = useRef(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState(defaultRole ?? roles[0]?.value);
  const [expiry, setExpiry] = useState("never");
  const [customDate, setCustomDate] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState(null);
  const [roleOverrides, setRoleOverrides] = useState({});
  const [rolePending, setRolePending] = useState(new Set);
  const [rowErrors, setRowErrors] = useState({});
  const [removedIds, setRemovedIds] = useState(new Set);
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCanceling, setIsCanceling] = useState(false);
  const [cancelError, setCancelError] = useState(null);
  const [canceledIds, setCanceledIds] = useState(new Set);
  const [resendingId, setResendingId] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(new Set);
  const [inviteErrors, setInviteErrors] = useState({});
  const [announcement, setAnnouncement] = useState("");
  const rolePendingRef = useRef(new Set);
  const cooldownTimers = useRef(new Map);
  const searchSeq = useRef(0);
  const searchPeopleRef = useRef(searchPeople);
  const justPicked = useRef(false);
  const focusListOnClose = useRef(false);
  const setInputRef = useCallback((element) => {
    localInputRef.current = element;
    if (typeof inputRef === "function")
      inputRef(element);
    else if (inputRef)
      inputRef.current = element;
  }, [inputRef]);
  useEffect(() => {
    setRoleOverrides((prev) => {
      const kept = Object.entries(prev).filter(([grantId, override]) => {
        if (rolePendingRef.current.has(grantId))
          return true;
        const grant = grants.find((candidate) => candidate.id === grantId);
        return grant !== undefined && grant.role !== override;
      });
      return kept.length === Object.keys(prev).length ? prev : Object.fromEntries(kept);
    });
    setRemovedIds((prev) => {
      const present = [...prev].filter((removedId) => grants.some((grant) => grant.id === removedId));
      return present.length === prev.size ? prev : new Set(present);
    });
  }, [grants]);
  useEffect(() => {
    setCanceledIds((prev) => {
      const present = [...prev].filter((canceledId) => invites.some((invite) => invite.id === canceledId));
      return present.length === prev.size ? prev : new Set(present);
    });
  }, [invites]);
  useEffect(() => {
    const timers = cooldownTimers.current;
    return () => {
      for (const timer of timers.values())
        clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    searchPeopleRef.current = searchPeople;
  }, [searchPeople]);
  useEffect(() => {
    const term = query.trim();
    const seq = ++searchSeq.current;
    if (selected && query === identifierOf(selected))
      return;
    if (!searchPeopleRef.current || !stripAt(term)) {
      setResults((prev) => prev.length ? [] : prev);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const found = await searchPeopleRef.current?.(term) ?? [];
        if (seq === searchSeq.current) {
          setResults(found.filter((person) => identifierOf(person)));
        }
      } catch {
        if (seq === searchSeq.current)
          setResults([]);
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, selected]);
  const grantedIds = useMemo(() => new Set(grants.map((grant) => grant.id)), [grants]);
  const collection = useMemo(() => createListCollection({
    items: results,
    itemToValue: (person) => person.id,
    itemToString: (person) => identifierOf(person),
    isItemDisabled: (person) => grantedIds.has(person.id)
  }), [results, grantedIds]);
  const roleLabel = (value) => roles.find((option) => option.value === value)?.label ?? value;
  const announce = (message) => setAnnouncement(message);
  const formDisabled = Boolean(shareDisabledReason);
  const visibleGrants = grants.filter((grant) => !removedIds.has(grant.id));
  const visibleInvites = invites.filter((invite) => !canceledIds.has(invite.id));
  const shareNow = async () => {
    if (justPicked.current || isSharing || formDisabled)
      return false;
    const target = selected ? {
      identifier: identifierOf(selected),
      kind: selected.handle ? "handle" : "email"
    } : parseIdentifier(query);
    if (!target) {
      setShareError(ERRORS.invalid);
      localInputRef.current?.focus();
      return false;
    }
    const existing = visibleGrants.find((grant) => selected ? grant.id === selected.id : target.kind === "email" ? grant.email?.toLowerCase() === target.identifier : Boolean(grant.handle) && identifierOf(grant) === target.identifier);
    if (existing) {
      setShareError(`${displayName(existing)} already has access. Change their role below.`);
      return false;
    }
    const invited = target.kind === "email" && visibleInvites.find((invite) => invite.email.toLowerCase() === target.identifier);
    if (invited) {
      setShareError(`${invited.email} already has a pending invitation. Resend it below.`);
      return false;
    }
    const expiresAt = allowExpiry ? resolveExpiry(expiry, customDate) : undefined;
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
        ...expiresAt ? { expiresAt } : {},
        ...selected ? { person: selected } : {}
      });
      setQuery("");
      setSelected(null);
      setResults([]);
      announce(`Shared with ${selected ? displayName(selected) : target.identifier}`);
      localInputRef.current?.focus();
      return true;
    } catch (error) {
      setShareError(userMessage(error, ERRORS.share));
      return false;
    } finally {
      setIsSharing(false);
    }
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    await shareNow();
  };
  const pending = Boolean(selected) || Boolean(query.trim());
  useEffect(() => {
    onPendingChange?.(pending);
  }, [onPendingChange, pending]);
  useEffect(() => {
    if (!shareRef)
      return;
    shareRef.current = shareNow;
  });
  const handleRoleChange = async (grant, next) => {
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
        [grant.id]: userMessage(error, ERRORS.role)
      }));
    } finally {
      rolePendingRef.current.delete(grant.id);
      setRolePending(new Set(rolePendingRef.current));
    }
  };
  const confirmRevoke = async () => {
    if (!revokeTarget)
      return;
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
    if (!cancelTarget || !onCancelInvite)
      return;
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
  const handleResend = async (invite) => {
    if (!onResendInvite)
      return;
    setResendingId(invite.id);
    setInviteErrors((prev) => without(prev, invite.id));
    try {
      await onResendInvite(invite);
      const key = invite.email.toLowerCase();
      const existing = cooldownTimers.current.get(key);
      if (existing)
        clearTimeout(existing);
      setResendCooldown((prev) => new Set(prev).add(key));
      cooldownTimers.current.set(key, setTimeout(() => {
        setResendCooldown((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
        cooldownTimers.current.delete(key);
      }, RESEND_COOLDOWN_MS));
      announce(`Invitation resent to ${invite.email}`);
    } catch (error) {
      setInviteErrors((prev) => ({
        ...prev,
        [invite.id]: userMessage(error, ERRORS.resend)
      }));
    } finally {
      setResendingId(null);
    }
  };
  const listFocusTarget = () => {
    if (!focusListOnClose.current)
      return null;
    focusListOnClose.current = false;
    return peopleHeadingRef.current;
  };
  const isEmpty = visibleGrants.length === 0 && visibleInvites.length === 0 && !inheritedAccess;
  const describedBy = [shareError ? errorId : null, shareDisabledReason ? reasonId : null].filter(Boolean).join(" ") || undefined;
  return /* @__PURE__ */ jsxs("div", {
    className: cn("space-y-5", className),
    children: [
      canManage && /* @__PURE__ */ jsxs("form", {
        method: "post",
        noValidate: true,
        "aria-label": "Share with people",
        className: "space-y-3",
        onSubmit: handleSubmit,
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "flex flex-col gap-2 sm:flex-row sm:items-end",
            children: [
              /* @__PURE__ */ jsxs(ComboboxRoot2, {
                collection,
                inputValue: query,
                onInputValueChange: ({ inputValue }) => {
                  setQuery(inputValue);
                  setShareError(null);
                  setSelected((prev) => prev && inputValue !== identifierOf(prev) ? null : prev);
                },
                value: selected ? [selected.id] : [],
                onValueChange: ({ items }) => {
                  const person = items[0];
                  if (!person)
                    return;
                  setSelected(person);
                  justPicked.current = true;
                  setTimeout(() => {
                    justPicked.current = false;
                  }, 0);
                },
                open: menuOpen && results.length > 0,
                onOpenChange: ({ open }) => setMenuOpen(open),
                allowCustomValue: true,
                disabled: formDisabled,
                invalid: Boolean(shareError),
                positioning: { sameWidth: true },
                lazyMount: true,
                unmountOnExit: true,
                className: "min-w-0 flex-1",
                children: [
                  /* @__PURE__ */ jsx(ComboboxLabel2, {
                    children: "Add people"
                  }),
                  /* @__PURE__ */ jsx(ComboboxControl2, {
                    children: /* @__PURE__ */ jsx(ComboboxInput2, {
                      ref: setInputRef,
                      placeholder: "@handle or email",
                      autoComplete: "off",
                      autoCapitalize: "off",
                      spellCheck: false,
                      "aria-describedby": describedBy,
                      className: "h-9"
                    })
                  }),
                  /* @__PURE__ */ jsx(Portal, {
                    children: /* @__PURE__ */ jsx(ComboboxPositioner2, {
                      children: /* @__PURE__ */ jsx(ComboboxContent2, {
                        className: "w-full",
                        children: results.map((person) => /* @__PURE__ */ jsxs(ComboboxItem2, {
                          item: person,
                          children: [
                            /* @__PURE__ */ jsx(PersonIdentity, {
                              person
                            }),
                            grantedIds.has(person.id) && /* @__PURE__ */ jsx("span", {
                              className: "text-muted-foreground shrink-0 text-xs",
                              children: "Has access"
                            })
                          ]
                        }, person.id))
                      })
                    })
                  })
                ]
              }),
              /* @__PURE__ */ jsx(RoleSelect2, {
                value: role,
                roles,
                onValueChange: setRole,
                size: "md",
                "aria-label": "Role",
                disabled: formDisabled
              })
            ]
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "flex flex-col gap-2 sm:flex-row sm:items-end",
            children: [
              allowExpiry && /* @__PURE__ */ jsxs(Fragment, {
                children: [
                  /* @__PURE__ */ jsx(OptionsSelect2, {
                    label: "Access ends",
                    value: expiry,
                    options: EXPIRY_OPTIONS,
                    onValueChange: (value) => {
                      setExpiry(value);
                      setShareError(null);
                    },
                    disabled: formDisabled,
                    className: "sm:w-40"
                  }),
                  expiry === "custom" && /* @__PURE__ */ jsxs("div", {
                    className: "flex flex-col gap-1.5 sm:w-44",
                    children: [
                      /* @__PURE__ */ jsx(Label2, {
                        htmlFor: dateId,
                        className: "text-muted-foreground text-xs",
                        children: "End date"
                      }),
                      /* @__PURE__ */ jsx(Input2, {
                        id: dateId,
                        type: "date",
                        min: dateInputValue(new Date),
                        value: customDate,
                        onChange: (event) => {
                          setCustomDate(event.target.value);
                          setShareError(null);
                        },
                        disabled: formDisabled
                      })
                    ]
                  })
                ]
              }),
              /* @__PURE__ */ jsx(Button2, {
                type: "submit",
                className: "sm:ml-auto",
                disabled: formDisabled || isSharing || !query.trim(),
                children: isSharing ? /* @__PURE__ */ jsxs(Fragment, {
                  children: [
                    /* @__PURE__ */ jsx(Loader2, {
                      className: "size-4 animate-spin",
                      "aria-hidden": "true"
                    }),
                    "Sharing..."
                  ]
                }) : "Share"
              })
            ]
          }),
          shareError && /* @__PURE__ */ jsx("p", {
            id: errorId,
            role: "alert",
            className: "text-destructive text-sm",
            children: shareError
          }),
          shareDisabledReason && /* @__PURE__ */ jsx("p", {
            id: reasonId,
            className: "text-muted-foreground text-sm",
            children: shareDisabledReason
          })
        ]
      }),
      /* @__PURE__ */ jsxs("section", {
        "aria-labelledby": peopleHeadingId,
        className: "space-y-1",
        children: [
          /* @__PURE__ */ jsx("h3", {
            id: peopleHeadingId,
            ref: peopleHeadingRef,
            tabIndex: -1,
            className: "text-sm font-medium outline-none",
            children: "People with access"
          }),
          isError ? /* @__PURE__ */ jsxs("div", {
            role: "alert",
            className: "border-destructive/50 flex flex-wrap items-center justify-between gap-2 rounded-md border p-3",
            children: [
              /* @__PURE__ */ jsx("p", {
                className: "text-destructive text-sm",
                children: "Couldn't load who has access."
              }),
              onRetry && /* @__PURE__ */ jsx(Button2, {
                variant: "outline",
                size: "sm",
                onClick: onRetry,
                children: "Try again"
              })
            ]
          }) : isLoading ? /* @__PURE__ */ jsx(ListSkeleton, {}) : /* @__PURE__ */ jsxs(Fragment, {
            children: [
              inheritedAccess && /* @__PURE__ */ jsxs("div", {
                className: "flex items-center gap-3 py-2",
                children: [
                  /* @__PURE__ */ jsx("span", {
                    className: "bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full",
                    children: /* @__PURE__ */ jsx(Users, {
                      className: "size-4",
                      "aria-hidden": "true"
                    })
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className: "min-w-0 text-sm",
                    children: inheritedAccess
                  })
                ]
              }),
              isEmpty && /* @__PURE__ */ jsx("p", {
                className: "text-muted-foreground py-2 text-sm",
                children: "Not shared with anyone yet."
              }),
              visibleGrants.length > 0 && /* @__PURE__ */ jsx("ul", {
                className: "divide-y",
                children: visibleGrants.map((grant) => {
                  const isYou = grant.id === currentUserId;
                  const editable = canManage && !grant.readOnly && !isYou;
                  const name = displayName(grant);
                  const isPending = rolePending.has(grant.id);
                  const error = rowErrors[grant.id];
                  return /* @__PURE__ */ jsxs("li", {
                    className: "flex flex-wrap items-center gap-x-3 gap-y-2 py-2",
                    children: [
                      /* @__PURE__ */ jsx(PersonIdentity, {
                        person: grant,
                        isYou,
                        children: grant.expiresAt && /* @__PURE__ */ jsx(AccessExpiry, {
                          expiresAt: grant.expiresAt
                        })
                      }),
                      /* @__PURE__ */ jsxs("div", {
                        className: "ml-auto flex shrink-0 items-center gap-1",
                        children: [
                          isPending && /* @__PURE__ */ jsx(Loader2, {
                            className: "text-muted-foreground size-4 animate-spin",
                            "aria-hidden": "true"
                          }),
                          editable ? /* @__PURE__ */ jsxs(Fragment, {
                            children: [
                              /* @__PURE__ */ jsx(RoleSelect2, {
                                value: roleOverrides[grant.id] ?? grant.role,
                                roles,
                                onValueChange: (next) => handleRoleChange(grant, next),
                                disabled: isPending,
                                "aria-label": `Role for ${name}`
                              }),
                              /* @__PURE__ */ jsx(Button2, {
                                variant: "ghost",
                                size: "sm",
                                className: "text-destructive hover:text-destructive",
                                "aria-label": `Remove ${name}`,
                                onClick: () => {
                                  focusListOnClose.current = false;
                                  setRevokeError(null);
                                  setRevokeTarget(grant);
                                },
                                children: "Remove"
                              })
                            ]
                          }) : /* @__PURE__ */ jsx(Badge2, {
                            variant: "soft",
                            children: roleLabel(grant.role)
                          })
                        ]
                      }),
                      error && /* @__PURE__ */ jsx("p", {
                        role: "alert",
                        className: "text-destructive w-full text-xs",
                        children: error
                      })
                    ]
                  }, grant.id);
                })
              })
            ]
          })
        ]
      }),
      !isLoading && !isError && visibleInvites.length > 0 && /* @__PURE__ */ jsxs("section", {
        "aria-labelledby": invitesHeadingId,
        className: "space-y-1",
        children: [
          /* @__PURE__ */ jsx("h3", {
            id: invitesHeadingId,
            className: "text-sm font-medium",
            children: "Pending invitations"
          }),
          /* @__PURE__ */ jsx("ul", {
            className: "divide-y",
            children: visibleInvites.map((invite) => {
              const expiresAt = invite.expiresAt ? toDate(invite.expiresAt) : null;
              const isExpired = Boolean(expiresAt && expiresAt.getTime() <= Date.now());
              const coolingDown = resendCooldown.has(invite.email.toLowerCase());
              const isResending = resendingId === invite.id;
              const error = inviteErrors[invite.id];
              return /* @__PURE__ */ jsxs("li", {
                className: "flex flex-wrap items-center gap-x-3 gap-y-2 py-2",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "flex min-w-0 flex-1 basis-48 items-center gap-3",
                    children: [
                      /* @__PURE__ */ jsx("span", {
                        className: "bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full",
                        children: /* @__PURE__ */ jsx(Mail, {
                          className: "size-4",
                          "aria-hidden": "true"
                        })
                      }),
                      /* @__PURE__ */ jsxs("div", {
                        className: "min-w-0",
                        children: [
                          /* @__PURE__ */ jsxs("div", {
                            className: "flex min-w-0 items-center gap-2",
                            children: [
                              /* @__PURE__ */ jsx("p", {
                                className: "truncate text-sm font-medium",
                                children: invite.email
                              }),
                              isExpired && /* @__PURE__ */ jsx(Badge2, {
                                variant: "warning",
                                children: "Expired"
                              })
                            ]
                          }),
                          /* @__PURE__ */ jsxs("p", {
                            className: "text-muted-foreground text-xs",
                            children: [
                              roleLabel(invite.role),
                              " · Sent",
                              " ",
                              /* @__PURE__ */ jsx("time", {
                                dateTime: toDate(invite.sentAt).toISOString(),
                                title: toDate(invite.sentAt).toLocaleString(),
                                children: timeAgo(toDate(invite.sentAt))
                              })
                            ]
                          })
                        ]
                      })
                    ]
                  }),
                  canManage && (onResendInvite || onCancelInvite) && /* @__PURE__ */ jsxs("div", {
                    className: "ml-auto flex shrink-0 items-center gap-1",
                    children: [
                      onResendInvite && /* @__PURE__ */ jsx(Button2, {
                        variant: "outline",
                        size: "sm",
                        disabled: isResending || coolingDown,
                        "aria-label": `Resend invitation to ${invite.email}`,
                        onClick: () => handleResend(invite),
                        children: isResending ? "Resending..." : coolingDown ? "Sent" : "Resend"
                      }),
                      onCancelInvite && /* @__PURE__ */ jsx(Button2, {
                        variant: "ghost",
                        size: "sm",
                        className: "text-destructive hover:text-destructive",
                        "aria-label": `${isExpired ? "Remove" : "Cancel"} invitation for ${invite.email}`,
                        onClick: () => {
                          focusListOnClose.current = false;
                          setCancelError(null);
                          setCancelTarget(invite);
                        },
                        children: isExpired ? "Remove" : "Cancel"
                      })
                    ]
                  }),
                  error && /* @__PURE__ */ jsx("p", {
                    role: "alert",
                    className: "text-destructive w-full text-xs",
                    children: error
                  })
                ]
              }, invite.id);
            })
          })
        ]
      }),
      /* @__PURE__ */ jsx("p", {
        role: "status",
        className: "sr-only",
        children: announcement
      }),
      /* @__PURE__ */ jsx(ConfirmDialog2, {
        open: revokeTarget !== null,
        onOpenChange: (open) => {
          if (!open)
            setRevokeTarget(null);
        },
        title: revokeTarget ? `Remove ${displayName(revokeTarget)}?` : "",
        description: revokeTarget ? `${displayName(revokeTarget)} loses access${resourceName ? ` to ${resourceName}` : ""} immediately. You can share it with them again later.` : undefined,
        confirmLabel: "Remove access",
        cancelLabel: "Keep access",
        pendingLabel: "Removing...",
        isPending: isRevoking,
        error: revokeError,
        onConfirm: confirmRevoke,
        finalFocusEl: listFocusTarget
      }),
      /* @__PURE__ */ jsx(ConfirmDialog2, {
        open: cancelTarget !== null,
        onOpenChange: (open) => {
          if (!open)
            setCancelTarget(null);
        },
        title: cancelTarget ? `Cancel the invitation for ${cancelTarget.email}?` : "",
        description: "The invitation link stops working immediately. You can invite them again later.",
        confirmLabel: "Cancel invitation",
        cancelLabel: "Keep invitation",
        pendingLabel: "Canceling...",
        isPending: isCanceling,
        error: cancelError,
        onConfirm: confirmCancel,
        finalFocusEl: listFocusTarget
      })
    ]
  });
};
var ShareDialog = ({
  open,
  onOpenChange,
  title,
  description,
  footer,
  className,
  ...panelProps
}) => {
  const inputRef = useRef(null);
  const shareRef = useRef(null);
  const [pending, setPending] = useState(false);
  const finish = async () => {
    if (pending && shareRef.current) {
      if (await shareRef.current())
        onOpenChange(false);
      return;
    }
    onOpenChange(false);
  };
  return /* @__PURE__ */ jsx(DialogRoot2, {
    open,
    onOpenChange: (details) => onOpenChange(details.open),
    ...panelProps.canManage === false ? {} : { initialFocusEl: () => inputRef.current },
    lazyMount: true,
    unmountOnExit: true,
    children: /* @__PURE__ */ jsxs(DialogPortal2, {
      children: [
        /* @__PURE__ */ jsx(DialogBackdrop2, {}),
        /* @__PURE__ */ jsx(DialogPositioner2, {
          children: /* @__PURE__ */ jsxs(DialogContent2, {
            className: cn("gap-5 p-4 sm:p-6", className),
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "flex flex-col gap-1.5 pr-8",
                children: [
                  /* @__PURE__ */ jsx(DialogTitle2, {
                    children: title ?? (panelProps.resourceName ? `Share ${panelProps.resourceName}` : "Share")
                  }),
                  description && /* @__PURE__ */ jsx(DialogDescription2, {
                    children: description
                  })
                ]
              }),
              /* @__PURE__ */ jsx(SharePanel, {
                ...panelProps,
                inputRef,
                shareRef,
                onPendingChange: setPending
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "flex flex-wrap items-center justify-between gap-2",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className: "min-w-0",
                    children: footer
                  }),
                  /* @__PURE__ */ jsx(Button2, {
                    variant: pending ? "solid" : "outline",
                    onClick: () => void finish(),
                    children: pending ? "Share and close" : "Done"
                  })
                ]
              }),
              /* @__PURE__ */ jsx(DialogCloseTrigger2, {})
            ]
          })
        })
      ]
    })
  });
};
export {
  ShareDialog,
  ShareError,
  SharePanel
};
