import { afterEach, beforeAll, describe, expect, mock, test } from "bun:test";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import {
  CommandPalette,
  CommandPaletteTrigger,
  openCommandPalette,
} from "@/registry/thornberry/components/command-palette";

import type { CommandAction } from "@/registry/thornberry/components/command-palette";

beforeAll(() => {
  // cmdk scrolls the selected item into view, which happy-dom does not lay out
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

afterEach(() => {
  cleanup();
});

const action = (overrides: Partial<CommandAction>): CommandAction => ({
  id: "action",
  label: "Action",
  onSelect: () => {},
  ...overrides,
});

const typeSearch = async (text: string) => {
  const input = screen.getByRole("combobox");
  await act(async () => {
    fireEvent.change(input, { target: { value: text } });
  });
};

const press = async (key: string) => {
  const input = screen.getByRole("combobox");
  await act(async () => {
    fireEvent.keyDown(input, { key });
  });
};

const optionLabels = () =>
  screen.queryAllByRole("option").map((option) => option.textContent);

describe("CommandPalette", () => {
  test("lists actions under their group headings, in first-seen order", () => {
    render(
      <CommandPalette
        open
        commands={[
          action({ id: "home", label: "Home", group: "Navigation" }),
          action({ id: "theme", label: "Dark theme", group: "Preferences" }),
          action({ id: "pricing", label: "Pricing", group: "Navigation" }),
        ]}
      />,
    );

    expect(screen.getByText("Navigation")).toBeTruthy();
    expect(screen.getByText("Preferences")).toBeTruthy();
    expect(optionLabels()).toEqual(["Home", "Pricing", "Dark theme"]);
  });

  test("shows a description after the label and finds actions by it", async () => {
    render(
      <CommandPalette
        open
        commands={[
          action({ id: "a", label: "Studio site", description: "Acme" }),
          action({ id: "b", label: "Blog", description: "Personal" }),
        ]}
      />,
    );

    expect(screen.getByText("Acme")).toBeTruthy();

    await typeSearch("acme");

    expect(optionLabels()).toEqual(["Studio siteAcme"]);
  });

  test("matches on label and keywords, never the id", async () => {
    render(
      <CommandPalette
        open
        commands={[
          action({ id: "deadbeef-cafe", label: "Zebra" }),
          action({ id: "two", label: "Pricing", keywords: ["plans"] }),
        ]}
      />,
    );

    await typeSearch("cafe");
    expect(optionLabels()).toEqual([]);
    expect(screen.getByText("No results found.")).toBeTruthy();

    await typeSearch("plans");
    expect(optionLabels()).toEqual(["Pricing"]);
  });

  test("keeps actions that share a label separately selectable", async () => {
    const first = mock();
    const second = mock();

    render(
      <CommandPalette
        open
        commands={[
          action({ id: "one", label: "Portfolio", onSelect: first }),
          action({ id: "two", label: "Portfolio", onSelect: second }),
        ]}
      />,
    );

    const options = screen.getAllByRole("option");
    expect(options[0]?.getAttribute("aria-selected")).toBe("true");
    expect(options[1]?.getAttribute("aria-selected")).toBe("false");

    await press("ArrowDown");

    expect(options[0]?.getAttribute("aria-selected")).toBe("false");
    expect(options[1]?.getAttribute("aria-selected")).toBe("true");

    await press("Enter");

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  test("closes before running the selected action", async () => {
    const onOpenChange = mock();
    const onSelect = mock();

    render(
      <CommandPalette
        open
        onOpenChange={onOpenChange}
        commands={[action({ id: "go", label: "Go", onSelect })]}
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("option"));
    });

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  test("shows the loading line instead of no results while loading", () => {
    render(
      <CommandPalette
        open
        loading
        loadingMessage="Loading sites..."
        commands={[]}
      />,
    );

    expect(screen.getByText("Loading sites...")).toBeTruthy();
    expect(screen.queryByText("No results found.")).toBeNull();
  });

  test("opens from the window event", async () => {
    render(<CommandPalette commands={[action({ label: "Home" })]} />);
    expect(screen.queryByRole("combobox")).toBeNull();

    await act(async () => {
      openCommandPalette();
    });

    expect(screen.getByRole("combobox")).toBeTruthy();
  });
});

describe("CommandPaletteTrigger", () => {
  test("opens the palette when pressed", async () => {
    render(
      <>
        <CommandPaletteTrigger />
        <CommandPalette commands={[action({ label: "Home" })]} />
      </>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /search/i }));
    });

    expect(screen.getByRole("combobox")).toBeTruthy();
  });

  test("labels itself and shows the shortcut once mounted", () => {
    render(<CommandPaletteTrigger label="Jump to" />);

    const button = screen.getByRole("button", { name: /jump to/i });
    expect(button.querySelector("kbd")?.textContent).toMatch(/K$/);
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
  });

  test("hides the shortcut chip when given none", () => {
    render(<CommandPaletteTrigger shortcut={null} />);

    expect(screen.getByRole("button").querySelector("kbd")).toBeNull();
  });

  test("does not open when the click handler prevents it", async () => {
    render(
      <>
        <CommandPaletteTrigger onClick={(event) => event.preventDefault()} />
        <CommandPalette commands={[action({ label: "Home" })]} />
      </>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /search/i }));
    });

    expect(screen.queryByRole("combobox")).toBeNull();
  });
});
