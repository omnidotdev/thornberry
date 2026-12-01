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
  WorkspaceMenu,
  toWorkspaceOption,
} from "@/registry/thornberry/components/workspace-switcher";

afterEach(() => {
  cleanup();
});

const workspaces = [
  toWorkspaceOption({
    id: "w1",
    name: "ada lovelace",
    slug: "ada",
    logo: "https://example.com/ada.png",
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
      logo: "https://example.com/ada.png",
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
    expect(trigger.querySelector("img")?.getAttribute("src")).toBe(
      "https://example.com/ada.png",
    );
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

    expect(screen.getByRole("combobox").id).toBe("site-workspace");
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
