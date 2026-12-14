import { afterEach, describe, expect, mock, test } from "bun:test";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import {
  ShareDialog,
  ShareError,
  SharePanel,
} from "@/registry/thornberry/components/share-dialog";

import type {
  ShareDialogProps,
  ShareGrant,
  ShareInvite,
  SharePerson,
  ShareRequest,
  ShareRole,
} from "@/registry/thornberry/components/share-dialog";

afterEach(() => {
  cleanup();
});

type Role = "viewer" | "editor" | "admin";

const DAY = 24 * 60 * 60 * 1000;
const inDays = (days: number) => new Date(Date.now() + days * DAY);

const ROLES: ShareRole<Role>[] = [
  { value: "viewer", label: "Viewer", description: "Can view the site" },
  { value: "editor", label: "Editor", description: "Can edit pages" },
  { value: "admin", label: "Admin", description: "Can edit and share" },
];

const ME: ShareGrant<Role> = {
  id: "u-me",
  name: "Olivia Owner",
  handle: "olivia",
  email: "olivia@acme.test",
  role: "admin",
};
const ADA: ShareGrant<Role> = {
  id: "u-ada",
  name: "Ada Lovelace",
  handle: "ada",
  email: "ada@acme.test",
  role: "editor",
  expiresAt: inDays(10).toISOString(),
};
const BOB: ShareGrant<Role> = {
  id: "u-bob",
  name: "Bob Builder",
  handle: "bob",
  role: "viewer",
};
const GRANTS = [ME, ADA, BOB];

const INVITE: ShareInvite<Role> = {
  id: "inv-1",
  email: "new@acme.test",
  role: "viewer",
  sentAt: new Date(Date.now() - 2 * DAY),
  expiresAt: inDays(5),
};

/**
 * Let a frame pass, as a person would: the dialog focuses its input and hides
 * the page behind it from assistive tech on the next animation frame
 */
const nextFrame = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 32));
  });

const renderDialog = async (
  overrides: Partial<ShareDialogProps<Role>> = {},
) => {
  const callbacks = {
    onOpenChange: mock((_open: boolean) => {}),
    onShare: mock(async (_request: ShareRequest<Role>) => {}),
    onChangeRole: mock(async (_grant: ShareGrant<Role>, _role: Role) => {}),
    onRevoke: mock(async (_grant: ShareGrant<Role>) => {}),
  };

  render(
    <ShareDialog<Role>
      open
      resourceName="Portfolio"
      roles={ROLES}
      grants={GRANTS}
      currentUserId={ME.id}
      {...callbacks}
      {...overrides}
    />,
  );
  await nextFrame();

  return callbacks;
};

/** The people-list row holding a visible label */
const row = (label: string) =>
  within(screen.getByText(label).closest("li") as HTMLElement);

const shareInput = () =>
  screen.getByRole("combobox", { name: "Add people" }) as HTMLInputElement;

const type = async (value: string) => {
  await act(async () => {
    shareInput().focus();
  });
  await act(async () => {
    fireEvent.change(shareInput(), { target: { value } });
  });
};

const submit = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
  });
};

/** Open an Ark select trigger and click the option whose name matches */
const choose = async (trigger: HTMLElement, option: RegExp) => {
  await act(async () => {
    fireEvent.click(trigger);
  });
  const item = await screen.findByRole("option", { name: option });
  await act(async () => {
    fireEvent.click(item);
  });
};

describe("ShareDialog people with access", () => {
  test("titles the dialog with the resource and lists who has access", async () => {
    await renderDialog({ inheritedAccess: "Everyone in Acme can view" });

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Share Portfolio")).toBeTruthy();
    expect(screen.getByText("Everyone in Acme can view")).toBeTruthy();
    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    expect(row("Ada Lovelace").getByText("@ada · ada@acme.test")).toBeTruthy();
    // no email for Bob, so only his handle shows
    expect(row("Bob Builder").getByText("@bob")).toBeTruthy();
  });

  test("marks the viewer's own row '(you)' and keeps it read-only", async () => {
    await renderDialog();

    const me = row("Olivia Owner");
    expect(me.getByText("(you)")).toBeTruthy();
    expect(me.queryByRole("combobox")).toBeNull();
    expect(me.queryByRole("button", { name: /Remove/ })).toBeNull();
    expect(me.getByText("Admin")).toBeTruthy();
    expect(row("Ada Lovelace").queryByText("(you)")).toBeNull();
  });

  test("shows when access ends, and when it already has", async () => {
    await renderDialog({
      grants: [
        ADA,
        { ...BOB, expiresAt: new Date(Date.now() - DAY).toISOString() },
      ],
    });

    expect(row("Ada Lovelace").getByText(/^Access ends/)).toBeTruthy();
    const ended = row("Bob Builder").getByText(/^Access ended/);
    expect(ended.className).toContain("text-destructive");
  });

  test("a read-only grant shows its role as a badge with no remove", async () => {
    await renderDialog({ grants: [{ ...ADA, readOnly: true }] });

    const ada = row("Ada Lovelace");
    expect(ada.queryByRole("combobox")).toBeNull();
    expect(ada.getByText("Editor")).toBeTruthy();
    expect(ada.queryByRole("button", { name: /Remove/ })).toBeNull();
  });

  test("a read-only grant can name its role, e.g. the owner, and is listed where given", async () => {
    const OWNER: ShareGrant<Role> = {
      id: "u-owner",
      name: "Wanda Owner",
      handle: "wanda",
      role: "admin",
      readOnly: true,
      roleLabel: "Owner",
    };

    await renderDialog({ grants: [OWNER, ME, ADA] });

    const owner = row("Wanda Owner");
    expect(owner.getByText("Owner")).toBeTruthy();
    expect(owner.queryByText("Admin")).toBeNull();
    expect(owner.queryByRole("combobox")).toBeNull();
    expect(owner.queryByRole("button", { name: /Remove/ })).toBeNull();

    const names = screen
      .getAllByRole("listitem")
      .map((item) => item.textContent ?? "");
    expect(names[0]).toContain("Wanda Owner");
    expect(names[1]).toContain("Olivia Owner");
  });

  test("a role label is ignored on a row the viewer can edit", async () => {
    await renderDialog({ grants: [ME, { ...ADA, roleLabel: "Owner" }] });

    const ada = row("Ada Lovelace");
    expect(ada.queryByText("Owner")).toBeNull();
    expect(
      ada.getByRole("combobox", { name: "Role for Ada Lovelace" }),
    ).toBeTruthy();
  });

  test("sums up workspace access under the people listed", async () => {
    await renderDialog({ inheritedAccess: "Everyone in Acme can view" });

    const summary = screen.getByText("Everyone in Acme can view");
    const lastRow = screen.getAllByRole("listitem").at(-1) as HTMLElement;
    expect(
      lastRow.compareDocumentPosition(summary) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  test("every select uses the same field trigger: role, access ends, and each row's role", async () => {
    await renderDialog();

    const triggers = [
      screen.getByRole("combobox", { name: "Role" }),
      screen.getByRole("combobox", { name: "Access ends" }),
      screen.getByRole("combobox", { name: "Role for Ada Lovelace" }),
    ];

    for (const trigger of triggers) {
      expect(trigger.className).toContain("border-input");
      expect(trigger.className).toContain("bg-transparent");
      expect(trigger.querySelector(".lucide-chevron-down")).toBeTruthy();
      expect(trigger.querySelector(".lucide-chevrons-up-down")).toBeNull();
    }
  });

  test("without manage rights there is no form, role picker, or remove", async () => {
    await renderDialog({ canManage: false });

    expect(screen.queryByRole("combobox", { name: "Add people" })).toBeNull();
    expect(row("Ada Lovelace").queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
  });

  test("shows placeholder rows while loading", async () => {
    await renderDialog({ isLoading: true });

    expect(screen.queryByText("Ada Lovelace")).toBeNull();
  });

  test("shows a load error with a retry", async () => {
    const onRetry = mock(() => {});
    await renderDialog({ isError: true, onRetry });

    expect(screen.getByText("Couldn't load who has access.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test("says so when nobody has access yet", async () => {
    await renderDialog({ grants: [] });

    expect(screen.getByText("Not shared with anyone yet.")).toBeTruthy();
  });
});

describe("ShareDialog sharing", () => {
  test("shares by email with the default role and no end date", async () => {
    const props = await renderDialog();

    await type("  New.Person@Example.com ");
    await submit();

    await waitFor(() => expect(props.onShare).toHaveBeenCalledTimes(1));
    expect(props.onShare.mock.calls[0]?.[0]).toEqual({
      identifier: "new.person@example.com",
      kind: "email",
      role: "viewer",
    });
    // cleared for the next person
    await waitFor(() => expect(shareInput().value).toBe(""));
  });

  test("shares by @handle with the chosen role and a 7 day end", async () => {
    const props = await renderDialog();

    await type("@Grace");
    await choose(screen.getByRole("combobox", { name: "Role" }), /Editor/);
    await choose(
      screen.getByRole("combobox", { name: "Access ends" }),
      /In 7 days/,
    );
    await submit();

    await waitFor(() => expect(props.onShare).toHaveBeenCalledTimes(1));
    const request = props.onShare.mock.calls[0]?.[0];
    expect(request?.identifier).toBe("@grace");
    expect(request?.kind).toBe("handle");
    expect(request?.role).toBe("editor");
    const days =
      ((request?.expiresAt?.getTime() ?? 0) - Date.now()) / (24 * 3600_000);
    expect(days).toBeGreaterThan(6.9);
    expect(days).toBeLessThanOrEqual(7);
  });

  test("a picked end date ends access at the close of that day", async () => {
    const props = await renderDialog();

    await type("grace@example.com");
    await choose(
      screen.getByRole("combobox", { name: "Access ends" }),
      /On a date/,
    );

    // no date yet: an inline error, nothing shared
    await submit();
    expect(screen.getByRole("alert").textContent).toBe(
      "Pick a date in the future for access to end.",
    );
    expect(props.onShare).not.toHaveBeenCalled();

    const target = inDays(20);
    const value = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`;
    await act(async () => {
      fireEvent.change(screen.getByLabelText("End date"), {
        target: { value },
      });
    });
    await submit();

    await waitFor(() => expect(props.onShare).toHaveBeenCalledTimes(1));
    const expiresAt = props.onShare.mock.calls[0]?.[0]?.expiresAt;
    expect(expiresAt?.getDate()).toBe(target.getDate());
    expect(expiresAt?.getHours()).toBe(23);
    expect(expiresAt?.getMinutes()).toBe(59);
  });

  test("hides the end date choice when expiry is off", async () => {
    await renderDialog({ allowExpiry: false });

    expect(screen.queryByRole("combobox", { name: "Access ends" })).toBeNull();
  });

  test("rejects text that is neither an email nor a handle", async () => {
    const props = await renderDialog();

    await type("not an address");
    await submit();

    expect(screen.getByRole("alert").textContent).toBe(
      "Enter an email address or an @handle.",
    );
    expect(shareInput().getAttribute("aria-invalid")).toBe("true");
    expect(props.onShare).not.toHaveBeenCalled();
  });

  test("points at the existing row instead of sharing twice", async () => {
    const props = await renderDialog({ invites: [INVITE] });

    await type("ADA@acme.test");
    await submit();
    expect(screen.getByRole("alert").textContent).toContain(
      "Ada Lovelace already has access",
    );

    await type("@bob");
    await submit();
    expect(screen.getByRole("alert").textContent).toContain(
      "Bob Builder already has access",
    );

    await type("new@acme.test");
    await submit();
    expect(screen.getByRole("alert").textContent).toContain(
      "already has a pending invitation",
    );

    expect(props.onShare).not.toHaveBeenCalled();
  });

  test("shows a generic error when sharing fails, keeping the input", async () => {
    await renderDialog({
      onShare: mock(async () => {
        throw new Error("500 internal: warden unreachable");
      }),
    });

    await type("grace@example.com");
    await submit();

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe(
      "Couldn't share. Check the @handle or email and try again.",
    );
    // never the raw exception
    expect(alert.textContent).not.toContain("warden");
    expect(shareInput().value).toBe("grace@example.com");
  });

  test("shows a ShareError's own message", async () => {
    await renderDialog({
      onShare: mock(async () => {
        throw new ShareError("No one has that handle. Share by email instead.");
      }),
    });

    await type("@nobody");
    await submit();

    expect((await screen.findByRole("alert")).textContent).toBe(
      "No one has that handle. Share by email instead.",
    );
  });

  test("disables the form while sharing", async () => {
    let finish: () => void = () => {};
    await renderDialog({
      onShare: mock(
        () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
      ),
    });

    await type("grace@example.com");
    await submit();

    const pending = screen.getByRole("button", { name: /Sharing/ });
    expect((pending as HTMLButtonElement).disabled).toBe(true);

    await act(async () => {
      finish();
    });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Share" })).toBeTruthy(),
    );
  });

  test("disables the form and explains why when sharing is unavailable", async () => {
    await renderDialog({
      shareDisabledReason: "Free sites can have 2 guests.",
    });

    expect(screen.getByText("Free sites can have 2 guests.")).toBeTruthy();
    expect(shareInput().disabled).toBe(true);
  });
});

describe("ShareDialog closing with a person typed", () => {
  test("Done closes when nothing is typed, sharing nothing", async () => {
    const props = await renderDialog();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Done" }));
    });

    expect(props.onOpenChange).toHaveBeenCalledWith(false);
    expect(props.onShare).not.toHaveBeenCalled();
  });

  test("Done becomes Share and close, sharing the typed person first", async () => {
    const props = await renderDialog();

    await type("new.person@example.com");
    expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Share and close" }));
    });

    await waitFor(() => expect(props.onShare).toHaveBeenCalledTimes(1));
    expect(props.onShare.mock.calls[0]?.[0]).toMatchObject({
      identifier: "new.person@example.com",
      kind: "email",
    });
    await waitFor(() => expect(props.onOpenChange).toHaveBeenCalledWith(false));
  });

  test("stays open with the reason when that share fails", async () => {
    const props = await renderDialog({
      onShare: mock(async () => {
        throw new ShareError("No account uses that email.");
      }),
    });

    await type("someone@example.com");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Share and close" }));
    });

    expect(await screen.findByText("No account uses that email.")).toBeTruthy();
    expect(props.onOpenChange).not.toHaveBeenCalledWith(false);
  });
});

describe("ShareDialog suggestions", () => {
  const GRACE: SharePerson = {
    id: "u-grace",
    name: "Grace Hopper",
    handle: "grace",
    email: "grace@navy.test",
  };

  test("searches as the viewer types and shares the picked person", async () => {
    const searchPeople = mock(async (_query: string) => [GRACE, ADA]);
    const props = await renderDialog({ searchPeople });

    await type("gr");
    await waitFor(() => expect(searchPeople).toHaveBeenCalledWith("gr"));

    const option = await screen.findByRole("option", { name: /Grace Hopper/ });
    // someone who already has access is listed but cannot be picked
    expect(
      screen.getByRole("option", { name: /Ada Lovelace/ }).dataset.disabled,
    ).toBe("");

    await act(async () => {
      fireEvent.pointerMove(option, { pointerType: "mouse" });
    });
    await act(async () => {
      fireEvent.click(option);
    });
    await waitFor(() => expect(shareInput().value).toBe("@grace"));

    await submit();
    await waitFor(() => expect(props.onShare).toHaveBeenCalledTimes(1));
    expect(props.onShare.mock.calls[0]?.[0]).toEqual({
      identifier: "@grace",
      kind: "handle",
      role: "viewer",
      person: GRACE,
    });
  });

  test("picks a suggestion with the keyboard without sharing yet", async () => {
    const props = await renderDialog({
      searchPeople: mock(async () => [GRACE]),
    });

    await type("gr");
    await screen.findByRole("option", { name: /Grace Hopper/ });

    await act(async () => {
      fireEvent.keyDown(shareInput(), { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.keyDown(shareInput(), { key: "Enter" });
    });

    await waitFor(() => expect(shareInput().value).toBe("@grace"));
    expect(props.onShare).not.toHaveBeenCalled();
  });

  test("still shares by typing when suggestions fail", async () => {
    const props = await renderDialog({
      searchPeople: mock(async () => {
        throw new Error("search down");
      }),
    });

    await type("grace@example.com");
    await submit();

    await waitFor(() => expect(props.onShare).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("ShareDialog role changes", () => {
  test("changes a person's role", async () => {
    const props = await renderDialog();

    await choose(
      row("Ada Lovelace").getByRole("combobox", {
        name: "Role for Ada Lovelace",
      }),
      /Admin/,
    );

    await waitFor(() => expect(props.onChangeRole).toHaveBeenCalledTimes(1));
    expect(props.onChangeRole.mock.calls[0]?.[0]?.id).toBe("u-ada");
    expect(props.onChangeRole.mock.calls[0]?.[1]).toBe("admin");
  });

  test("reverts and explains when a role change fails", async () => {
    await renderDialog({
      onChangeRole: mock(async () => {
        throw new Error("forbidden");
      }),
    });

    const trigger = row("Ada Lovelace").getByRole("combobox", {
      name: "Role for Ada Lovelace",
    });
    await choose(trigger, /Admin/);

    expect((await row("Ada Lovelace").findByRole("alert")).textContent).toBe(
      "Couldn't change the role. Try again.",
    );
    expect(trigger.textContent).toContain("Editor");
  });

  test("lists each role's description", async () => {
    await renderDialog();

    await act(async () => {
      fireEvent.click(
        row("Ada Lovelace").getByRole("combobox", {
          name: "Role for Ada Lovelace",
        }),
      );
    });

    expect(await screen.findByText("Can edit and share")).toBeTruthy();
  });
});

describe("ShareDialog removing access", () => {
  test("confirms, naming the person and that it is immediate, then revokes", async () => {
    const props = await renderDialog();

    fireEvent.click(
      row("Ada Lovelace").getByRole("button", { name: "Remove Ada Lovelace" }),
    );

    const confirm = await screen.findByRole("alertdialog");
    expect(within(confirm).getByText("Remove Ada Lovelace?")).toBeTruthy();
    expect(within(confirm).getByText(/immediately/).textContent).toContain(
      "Ada Lovelace loses access to Portfolio immediately",
    );
    expect(props.onRevoke).not.toHaveBeenCalled();

    const button = within(confirm).getByRole("button", {
      name: "Remove access",
    });
    expect(button.className).toContain("bg-destructive");
    await act(async () => {
      fireEvent.click(button);
    });

    await waitFor(() => expect(props.onRevoke).toHaveBeenCalledTimes(1));
    expect(props.onRevoke.mock.calls[0]?.[0]?.id).toBe("u-ada");
    // hidden right away, before the product refetches
    await waitFor(() => expect(screen.queryByText("Ada Lovelace")).toBeNull());
  });

  test("returns focus to the list once the removal is done", async () => {
    await renderDialog();

    const remove = row("Ada Lovelace").getByRole("button", {
      name: "Remove Ada Lovelace",
    });
    await act(async () => {
      remove.focus();
      fireEvent.click(remove);
    });
    const confirm = await screen.findByRole("alertdialog");
    await nextFrame();
    await act(async () => {
      fireEvent.click(
        within(confirm).getByRole("button", { name: "Remove access" }),
      );
    });

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await nextFrame();
    expect(document.activeElement?.textContent).toBe("People with access");
  });

  test("keeps the confirmation open with an error when removal fails", async () => {
    await renderDialog({
      onRevoke: mock(async () => {
        throw new Error("timeout");
      }),
    });

    fireEvent.click(
      row("Ada Lovelace").getByRole("button", { name: "Remove Ada Lovelace" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    await act(async () => {
      fireEvent.click(
        within(confirm).getByRole("button", { name: "Remove access" }),
      );
    });

    expect((await within(confirm).findByRole("alert")).textContent).toBe(
      "Couldn't remove access. Try again.",
    );
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  });

  test("cannot be dismissed while the removal is in flight", async () => {
    let finish: () => void = () => {};
    await renderDialog({
      onRevoke: mock(
        () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
      ),
    });

    fireEvent.click(
      row("Ada Lovelace").getByRole("button", { name: "Remove Ada Lovelace" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    await act(async () => {
      fireEvent.click(
        within(confirm).getByRole("button", { name: "Remove access" }),
      );
    });

    const keep = within(confirm).getByRole("button", { name: "Keep access" });
    expect((keep as HTMLButtonElement).disabled).toBe(true);
    expect(within(confirm).getByText("Removing...")).toBeTruthy();

    await act(async () => {
      finish();
    });
  });
});

describe("ShareDialog pending invitations", () => {
  test("lists each invitation with its role and when it was sent", async () => {
    await renderDialog({ invites: [INVITE] });

    const invite = row("new@acme.test");
    expect(invite.getByText(/Viewer · Sent/)).toBeTruthy();
    expect(invite.getByText("2 days ago")).toBeTruthy();
  });

  test("resends, then holds the button briefly", async () => {
    const onResendInvite = mock(async (_invite: ShareInvite<Role>) => {});
    await renderDialog({ invites: [INVITE], onResendInvite });

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", {
          name: "Resend invitation to new@acme.test",
        }),
      );
    });

    await waitFor(() => expect(onResendInvite).toHaveBeenCalledTimes(1));
    const button = screen.getByRole("button", {
      name: "Resend invitation to new@acme.test",
    }) as HTMLButtonElement;
    await waitFor(() => expect(button.textContent).toBe("Sent"));
    expect(button.disabled).toBe(true);
  });

  test("shows an inline error when a resend fails", async () => {
    await renderDialog({
      invites: [INVITE],
      onResendInvite: mock(async () => {
        throw new Error("smtp");
      }),
    });

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", {
          name: "Resend invitation to new@acme.test",
        }),
      );
    });

    expect((await row("new@acme.test").findByRole("alert")).textContent).toBe(
      "Couldn't resend the invitation. Try again.",
    );
  });

  test("cancels an invitation only after confirming", async () => {
    const onCancelInvite = mock(async (_invite: ShareInvite<Role>) => {});
    await renderDialog({ invites: [INVITE], onCancelInvite });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Cancel invitation for new@acme.test",
      }),
    );
    const confirm = await screen.findByRole("alertdialog");
    expect(onCancelInvite).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(
        within(confirm).getByRole("button", { name: "Cancel invitation" }),
      );
    });

    await waitFor(() => expect(onCancelInvite).toHaveBeenCalledTimes(1));
    expect(onCancelInvite.mock.calls[0]?.[0]?.id).toBe("inv-1");
  });

  test("marks an expired invitation and offers Remove", async () => {
    await renderDialog({
      invites: [{ ...INVITE, expiresAt: inDays(-1) }],
      onCancelInvite: mock(async () => {}),
    });

    const invite = row("new@acme.test");
    expect(invite.getByText("Expired")).toBeTruthy();
    expect(
      invite.getByRole("button", {
        name: "Remove invitation for new@acme.test",
      }),
    ).toBeTruthy();
  });
});

describe("ShareDialog chrome", () => {
  test("Done closes the dialog", async () => {
    const props = await renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  test("uses a custom title and renders the footer", async () => {
    await renderDialog({
      title: "Invite collaborators",
      footer: <button type="button">Copy link</button>,
    });

    expect(screen.getByText("Invite collaborators")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeTruthy();
  });

  test("mounts nothing while closed", async () => {
    await renderDialog({ open: false });

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("the panel renders on its own, outside a dialog", async () => {
    render(
      <SharePanel<Role>
        roles={ROLES}
        grants={GRANTS}
        onShare={async () => {}}
        onChangeRole={async () => {}}
        onRevoke={async () => {}}
      />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("People with access")).toBeTruthy();
    expect(shareInput()).toBeTruthy();
  });
});
