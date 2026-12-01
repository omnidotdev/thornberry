import { afterEach, describe, expect, mock, test } from "bun:test";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { WorkspaceSelect } from "@/registry/thornberry/components/workspace-select";
import {
  WorkspaceAvatar,
  WorkspaceMenu,
  WorkspaceStatus,
  toWorkspaceOption,
} from "@/registry/thornberry/components/workspace-switcher";

// An inline logo, so no test reaches the network
const LOGO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/>";

afterEach(() => {
  cleanup();
});

const workspaces = [
  toWorkspaceOption({
    id: "w1",
    name: "ada lovelace",
    slug: "ada",
    logo: LOGO,
    type: "personal",
  }),
  toWorkspaceOption({ id: "w2", name: "Acme Studio", slug: "acme" }),
  toWorkspaceOption(
    { id: "w3", name: "Closed Co", slug: "closed" },
    { disabled: true, status: { label: "Current plan" } },
  ),
];

describe("toWorkspaceOption", () => {
  test("marks only the personal workspace and keeps the logo", () => {
    expect(workspaces[0]).toMatchObject({
      id: "w1",
      slug: "ada",
      logo: LOGO,
      badge: "Personal",
    });
    expect(workspaces[1]?.badge).toBeNull();
    expect(workspaces[1]?.logo).toBeNull();
  });

  test("applies overrides over the mapped fields", () => {
    expect(workspaces[2]).toMatchObject({
      disabled: true,
      status: { label: "Current plan" },
    });
  });
});

describe("WorkspaceAvatar", () => {
  test("is decorative by default, so the name beside it is read once", () => {
    const { container } = render(
      <WorkspaceAvatar workspace={{ name: "Acme", logo: LOGO }} />,
    );

    const root = container.firstElementChild;
    expect(root?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  test("is announced by name when it stands alone", () => {
    const { container } = render(
      <WorkspaceAvatar
        workspace={{ name: "Acme", logo: LOGO }}
        decorative={false}
      />,
    );

    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBeNull();
    expect(container.querySelector("img")?.getAttribute("alt")).toBe("Acme");
  });

  test("falls back to the whole first character of the name", () => {
    render(<WorkspaceAvatar workspace={{ name: "\u{1F680} Rocket" }} />);

    expect(screen.getByText("\u{1F680}")).toBeTruthy();
  });
});

describe("WorkspaceStatus", () => {
  test("colors each tone, muted by default", () => {
    render(
      <>
        <WorkspaceStatus status={{ label: "Upgrade", tone: "brand" }} />
        <WorkspaceStatus
          status={{ label: "Fix payment", tone: "destructive" }}
        />
        <WorkspaceStatus status={{ label: "Current plan" }} />
      </>,
    );

    expect(screen.getByText("Upgrade").className).toContain("text-primary");
    expect(screen.getByText("Fix payment").className).toContain(
      "text-destructive",
    );
    expect(screen.getByText("Current plan").className).toContain(
      "text-muted-foreground",
    );
  });
});

describe("WorkspaceSelect", () => {
  test("shows the placeholder until a workspace is chosen", () => {
    render(
      <WorkspaceSelect
        workspaces={workspaces}
        value={null}
        onValueChange={() => {}}
        aria-label="Workspace"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Workspace" });
    expect(trigger.textContent).toContain("Select a workspace");
  });

  test("shows the selected workspace's avatar, name, and badge in the trigger", () => {
    render(
      <WorkspaceSelect
        workspaces={workspaces}
        value="w1"
        onValueChange={() => {}}
        label="Workspace"
      />,
    );

    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("ada lovelace");
    expect(trigger.textContent).toContain("Personal");
    // The first-letter fallback renders while the logo loads
    expect(trigger.textContent).toContain("A");
    expect(trigger.querySelector("img")?.getAttribute("src")).toBe(LOGO);
  });

  test("lists every workspace with its handle and status, and reports a choice", async () => {
    const onValueChange = mock((_id: string) => {});

    render(
      <WorkspaceSelect
        workspaces={workspaces}
        value="w1"
        onValueChange={onValueChange}
        label="Workspace"
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("combobox"));
    });

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options[1]?.textContent).toContain("@acme");
    expect(options[2]?.textContent).toContain("Current plan");
    expect(options[2]?.getAttribute("data-disabled")).not.toBeNull();

    await act(async () => {
      fireEvent.click(screen.getByRole("option", { name: /Acme Studio/ }));
    });

    expect(onValueChange).toHaveBeenCalledWith("w2");
  });

  test("labels the trigger and points it at an external label via id", () => {
    render(
      <>
        <label htmlFor="site-workspace">Publish to</label>
        <WorkspaceSelect
          id="site-workspace"
          workspaces={workspaces}
          value="w2"
          onValueChange={() => {}}
        />
      </>,
    );

    const trigger = screen.getByRole("combobox", { name: "Publish to" });
    expect(trigger.id).toBe("site-workspace");
  });

  test("moves through the list with the keyboard and skips disabled rows", async () => {
    const onValueChange = mock((_id: string) => {});

    render(
      <WorkspaceSelect
        workspaces={workspaces}
        value="w2"
        onValueChange={onValueChange}
        aria-label="Workspace"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Workspace" });
    await act(async () => {
      trigger.focus();
      fireEvent.keyDown(trigger, { key: "ArrowDown" });
    });

    // Opens on the selected w2; w3 is disabled, so ArrowDown loops to w1
    const content = screen.getByRole("listbox");
    await act(async () => {
      fireEvent.keyDown(content, { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.keyDown(content, { key: "Enter" });
    });

    expect(onValueChange).toHaveBeenLastCalledWith("w1");
  });

  test("posts the chosen id through a hidden native select", () => {
    const { container } = render(
      <WorkspaceSelect
        name="workspaceId"
        workspaces={workspaces}
        value="w2"
        onValueChange={() => {}}
        aria-label="Workspace"
      />,
    );

    const native = container.querySelector<HTMLSelectElement>(
      "select[name='workspaceId']",
    );
    expect(native?.value).toBe("w2");
  });
});

describe("WorkspaceMenu", () => {
  const renderMenu = (onSelect = mock((_id: string) => {})) => {
    const onCreate = mock(() => {});

    render(
      <WorkspaceMenu
        workspaces={workspaces}
        onSelect={onSelect}
        groupLabel="Your workspaces"
        actions={[{ id: "create", label: "New workspace", onSelect: onCreate }]}
      >
        <button type="button">Continue with Growth</button>
      </WorkspaceMenu>,
    );

    return { onSelect, onCreate };
  };

  const open = async () => {
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    });
  };

  const choose = async (item: HTMLElement) => {
    await act(async () => {
      fireEvent.pointerMove(item, { pointerType: "mouse" });
    });
    await act(async () => {
      fireEvent.click(item);
    });
  };

  test("opens from its own trigger and lists workspaces like the switcher", async () => {
    renderMenu();
    await open();

    const items = screen.getAllByRole("menuitem");
    expect(items[0]?.textContent).toContain("ada lovelace");
    expect(items[0]?.textContent).toContain("Personal");
    expect(items[0]?.querySelector("img")).not.toBeNull();
    expect(items[2]?.textContent).toContain("Current plan");
    expect(items[2]?.getAttribute("data-disabled")).not.toBeNull();
    expect(screen.getByText("Your workspaces")).toBeTruthy();
  });

  test("type-ahead finds a workspace by its name, not its avatar letter", async () => {
    const { onSelect } = renderMenu();
    await open();

    const menu = screen.getByRole("menu");
    // "A" would also match both avatar letters; "ac" only matches Acme's name
    await act(async () => {
      fireEvent.keyDown(menu, { key: "a" });
      fireEvent.keyDown(menu, { key: "c" });
    });
    await act(async () => {
      fireEvent.keyDown(menu, { key: "Enter" });
    });

    expect(onSelect).toHaveBeenCalledWith("w2");
  });

  test("opens and chooses from the keyboard", async () => {
    const { onSelect } = renderMenu();

    const trigger = screen.getByRole("button", { name: /Continue/ });
    await act(async () => {
      trigger.focus();
      fireEvent.keyDown(trigger, { key: "ArrowDown" });
    });

    const menu = screen.getByRole("menu");
    await act(async () => {
      fireEvent.keyDown(menu, { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.keyDown(menu, { key: "Enter" });
    });

    expect(onSelect).toHaveBeenCalledWith("w2");
  });

  test("renders just the trigger with nothing to offer", () => {
    render(
      <WorkspaceMenu workspaces={[]} onSelect={() => {}}>
        <button type="button">Continue with Growth</button>
      </WorkspaceMenu>,
    );

    expect(screen.getByRole("button", { name: /Continue/ })).toBeTruthy();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("selects a workspace by id and runs actions without selecting", async () => {
    const { onSelect, onCreate } = renderMenu();
    await open();

    const acme = screen
      .getAllByRole("menuitem")
      .find((item) => item.textContent?.includes("Acme"));
    if (!acme) throw new Error("expected the Acme entry");
    await choose(acme);

    expect(onSelect).toHaveBeenCalledWith("w2");

    await open();
    const create = screen
      .getAllByRole("menuitem")
      .find((item) => item.textContent?.includes("New workspace"));
    if (!create) throw new Error("expected the create entry");
    await choose(create);

    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
