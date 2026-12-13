import { afterEach, describe, expect, mock, test } from "bun:test";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { RoleSelect } from "@/registry/thornberry/components/role-select";

afterEach(() => {
  cleanup();
});

type Role = "viewer" | "editor" | "admin";

const ROLES = [
  { value: "viewer" as const, label: "Viewer", description: "Can view" },
  { value: "editor" as const, label: "Editor", description: "Can edit" },
  { value: "admin" as const, label: "Admin", disabled: true },
];

const open = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("combobox", { name: "Role" }));
  });
};

describe("RoleSelect", () => {
  test("shows the current role's label on the trigger", () => {
    render(
      <RoleSelect<Role>
        value="editor"
        roles={ROLES}
        onValueChange={() => {}}
        aria-label="Role"
      />,
    );

    expect(screen.getByRole("combobox", { name: "Role" }).textContent).toBe(
      "Editor",
    );
  });

  test("lists every role with its description", async () => {
    render(
      <RoleSelect<Role>
        value="viewer"
        roles={ROLES}
        onValueChange={() => {}}
        aria-label="Role"
      />,
    );

    await open();

    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(screen.getByText("Can view")).toBeTruthy();
    expect(screen.getByText("Can edit")).toBeTruthy();
  });

  test("reports a newly chosen role", async () => {
    const onValueChange = mock((_role: Role) => {});
    render(
      <RoleSelect<Role>
        value="viewer"
        roles={ROLES}
        onValueChange={onValueChange}
        aria-label="Role"
      />,
    );

    await open();
    await act(async () => {
      fireEvent.click(screen.getByRole("option", { name: /Editor/ }));
    });

    expect(onValueChange).toHaveBeenCalledWith("editor");
  });

  test("does not offer a disabled role", async () => {
    render(
      <RoleSelect<Role>
        value="viewer"
        roles={ROLES}
        onValueChange={() => {}}
        aria-label="Role"
      />,
    );

    await open();

    expect(
      screen
        .getByRole("option", { name: /Admin/ })
        .getAttribute("aria-disabled"),
    ).toBe("true");
  });

  test("points the trigger at an external label via id", () => {
    render(
      <RoleSelect<Role>
        id="invite-role"
        value="viewer"
        roles={ROLES}
        onValueChange={() => {}}
      />,
    );

    expect(screen.getByRole("combobox").id).toBe("invite-role");
  });
});
