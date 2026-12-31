import {
  AvatarRoot2,
  AvatarFallback2,
  AvatarImage2
} from "../../../chunks/accordion-516n6cnr.js";
import {
  MenuRoot2,
  MenuTrigger2,
  MenuPositioner2,
  MenuContent2,
  MenuItem2,
  MenuItemGroup2,
  MenuItemGroupLabel2,
  MenuItemText2,
  MenuSeparator2
} from "../../../chunks/accordion-1gzajcsh.js";
import {
  cn
} from "../../../chunks/accordion-81fr4sax.js";

// src/registry/thornberry/components/account-menu.tsx
import {
  ArrowLeftRight,
  ChevronsUpDown,
  ExternalLink,
  LogOut
} from "lucide-react";
import { useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var getInitials = (name, email) => {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  if (first) {
    const last = words.length > 1 ? words[words.length - 1] : undefined;
    const initials = (Array.from(first)[0] ?? "") + (last ? Array.from(last)[0] ?? "" : "");
    return initials.toUpperCase();
  }
  const fromEmail = Array.from((email ?? "").trim())[0];
  return fromEmail ? fromEmail.toUpperCase() : "?";
};
var AccountMenuItem = ({
  className,
  ...rest
}) => /* @__PURE__ */ jsx(MenuItem2, {
  className: cn("justify-start pointer-coarse:min-h-11", className),
  ...rest
});
var AccountAvatar = ({
  account,
  size
}) => /* @__PURE__ */ jsxs(AvatarRoot2, {
  size,
  children: [
    /* @__PURE__ */ jsx(AvatarImage2, {
      src: account.image ?? undefined,
      alt: ""
    }),
    /* @__PURE__ */ jsx(AvatarFallback2, {
      className: "font-medium",
      children: getInitials(account.name?.trim() || null, account.email?.trim() || null)
    })
  ]
});
var sameEmail = (a, b) => Boolean(a && b && a.trim().toLowerCase() === b.trim().toLowerCase());
var subscribeNever = () => () => {};
var useHydrated = () => useSyncExternalStore(subscribeNever, () => true, () => false);
var AccountMenu = ({
  user,
  onSignOut,
  onSwitchAccount,
  switchAccountLabel = "Switch account",
  accounts,
  onSelectAccount,
  onSignOutAll,
  signOutAllLabel = "Sign out of all accounts",
  children,
  manageAccountUrl,
  manageAccountLabel = "Manage account",
  signOutLabel = "Sign out",
  variant = "avatar",
  triggerLabel = "Open account menu",
  avatarSize,
  className,
  contentClassName,
  positioning
}) => {
  const name = user.name?.trim() || null;
  const email = user.email?.trim() || null;
  const emailText = useHydrated() ? email : " ";
  const isSidebar = variant === "sidebar";
  const rememberedOthers = (accounts ?? []).filter((account) => !sameEmail(account.email, email));
  const otherAccounts = onSelectAccount ? rememberedOthers : [];
  const avatar = /* @__PURE__ */ jsx(AccountAvatar, {
    account: user,
    size: avatarSize ?? (isSidebar ? "xs" : "sm")
  });
  return /* @__PURE__ */ jsxs(MenuRoot2, {
    positioning: positioning ?? { placement: isSidebar ? "right-end" : "bottom-end" },
    children: [
      isSidebar ? /* @__PURE__ */ jsxs(MenuTrigger2, {
        className: cn("flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm transition-colors hover:bg-muted data-[state=open]:bg-muted pointer-coarse:min-h-11", "group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0", className),
        children: [
          avatar,
          /* @__PURE__ */ jsxs("span", {
            className: "flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:sr-only",
            children: [
              /* @__PURE__ */ jsx("span", {
                className: "truncate font-medium",
                children: name ?? emailText
              }),
              name && email && /* @__PURE__ */ jsx("span", {
                className: "text-muted-foreground truncate text-xs",
                children: emailText
              })
            ]
          }),
          /* @__PURE__ */ jsx(ChevronsUpDown, {
            className: "text-muted-foreground size-4 shrink-0 group-data-[collapsible=icon]:hidden",
            "aria-hidden": true
          })
        ]
      }) : /* @__PURE__ */ jsx(MenuTrigger2, {
        "aria-label": triggerLabel,
        className: cn("inline-flex shrink-0 items-center justify-center rounded-full transition-shadow hover:ring-2 hover:ring-border data-[state=open]:ring-2 data-[state=open]:ring-border pointer-coarse:size-11", className),
        children: avatar
      }),
      /* @__PURE__ */ jsx(MenuPositioner2, {
        children: /* @__PURE__ */ jsxs(MenuContent2, {
          className: cn("min-w-56 max-w-xs", contentClassName),
          children: [
            /* @__PURE__ */ jsxs(MenuItemGroup2, {
              children: [
                (name || email) && /* @__PURE__ */ jsxs(MenuItemGroupLabel2, {
                  className: "flex-col items-start gap-0.5",
                  children: [
                    /* @__PURE__ */ jsx("span", {
                      className: "w-full truncate",
                      children: name ?? emailText
                    }),
                    name && email && /* @__PURE__ */ jsx("span", {
                      className: "text-muted-foreground w-full truncate text-xs font-normal",
                      children: emailText
                    })
                  ]
                }),
                children,
                manageAccountUrl && /* @__PURE__ */ jsx(AccountMenuItem, {
                  value: "manage-account",
                  asChild: true,
                  children: /* @__PURE__ */ jsxs("a", {
                    href: manageAccountUrl,
                    target: "_blank",
                    rel: "noreferrer",
                    children: [
                      /* @__PURE__ */ jsx(MenuItemText2, {
                        children: manageAccountLabel
                      }),
                      /* @__PURE__ */ jsx(ExternalLink, {
                        className: "ml-auto",
                        "aria-hidden": true
                      })
                    ]
                  })
                })
              ]
            }),
            /* @__PURE__ */ jsx(MenuSeparator2, {}),
            otherAccounts.length > 0 && /* @__PURE__ */ jsxs(MenuItemGroup2, {
              children: [
                /* @__PURE__ */ jsx(MenuItemGroupLabel2, {
                  className: "sr-only",
                  children: "Other accounts"
                }),
                otherAccounts.map((account) => {
                  const accountName = account.name?.trim() || null;
                  const accountEmail = account.email?.trim() || null;
                  return /* @__PURE__ */ jsxs(AccountMenuItem, {
                    value: `account:${account.id}`,
                    onSelect: () => onSelectAccount?.(account),
                    className: "gap-2",
                    children: [
                      /* @__PURE__ */ jsx(AccountAvatar, {
                        account,
                        size: "xs"
                      }),
                      /* @__PURE__ */ jsxs("span", {
                        className: "flex min-w-0 flex-1 flex-col",
                        children: [
                          /* @__PURE__ */ jsx("span", {
                            className: "truncate",
                            children: accountName ?? accountEmail
                          }),
                          accountName && accountEmail && /* @__PURE__ */ jsx("span", {
                            className: "text-muted-foreground truncate text-xs",
                            children: accountEmail
                          })
                        ]
                      })
                    ]
                  }, account.id);
                })
              ]
            }),
            onSwitchAccount && /* @__PURE__ */ jsxs(AccountMenuItem, {
              value: "switch-account",
              onSelect: onSwitchAccount,
              children: [
                /* @__PURE__ */ jsx(ArrowLeftRight, {
                  "aria-hidden": true
                }),
                /* @__PURE__ */ jsx(MenuItemText2, {
                  children: switchAccountLabel
                })
              ]
            }),
            /* @__PURE__ */ jsxs(AccountMenuItem, {
              value: "sign-out",
              variant: "destructive",
              onSelect: onSignOut,
              children: [
                /* @__PURE__ */ jsx(LogOut, {
                  "aria-hidden": true
                }),
                /* @__PURE__ */ jsx(MenuItemText2, {
                  children: signOutLabel
                })
              ]
            }),
            onSignOutAll && rememberedOthers.length > 0 && /* @__PURE__ */ jsxs(AccountMenuItem, {
              value: "sign-out-all",
              variant: "destructive",
              onSelect: onSignOutAll,
              children: [
                /* @__PURE__ */ jsx(LogOut, {
                  "aria-hidden": true
                }),
                /* @__PURE__ */ jsx(MenuItemText2, {
                  children: signOutAllLabel
                })
              ]
            })
          ]
        })
      })
    ]
  });
};
export {
  AccountMenu,
  AccountMenuItem,
  getInitials
};
