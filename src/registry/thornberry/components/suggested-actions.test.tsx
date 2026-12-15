import { afterEach, describe, expect, mock, test } from "bun:test";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import {
  ActionChip,
  SuggestedActions,
  actionDetails,
} from "@/registry/thornberry/components/suggested-actions";

import type { SuggestedAction } from "@/registry/thornberry/components/suggested-actions";

afterEach(cleanup);

const suggestions: SuggestedAction[] = [
  {
    id: "publish",
    label: "Publish your site",
    action: "publish",
    product: "fractal",
    emphasis: "primary",
  },
  {
    label: "Add a newsletter sign-up",
    prompt: "Add a newsletter sign-up form to the footer",
    product: "herald",
  },
  { label: "Add an FAQ", prompt: "Add an FAQ section" },
];

describe("actionDetails", () => {
  test("names the other product and the paid plan", () => {
    expect(actionDetails({ product: "herald" })).toEqual(["Uses Herald"]);
    expect(actionDetails({ product: "herald", plan: "Pro" })).toEqual([
      "Uses Herald, with Pro",
    ]);
    expect(actionDetails({ plan: "Pro" })).toEqual(["With Pro"]);
    expect(
      actionDetails({ product: "fractal", note: "Billed by your plan" }),
    ).toEqual(["Uses Fractal", "Billed by your plan"]);
  });

  test("says nothing about an id the catalog does not list", () => {
    expect(actionDetails({ product: "made-up" })).toEqual([]);
    expect(actionDetails({})).toEqual([]);
  });
});

describe("ActionChip", () => {
  test("shows the product's mark and names the product in its accessible name", () => {
    const { container } = render(
      <ActionChip label="Add a newsletter sign-up" product="herald" />,
    );

    const chip = screen.getByRole("button", {
      // happy-dom spaces inline children apart, so allow a space before the comma
      name: /^Add a newsletter sign-up ?, Uses Herald$/,
    });

    expect(chip.getAttribute("data-product")).toBe("herald");
    expect(
      container.querySelector(
        "[data-slot='product-mark'][data-product='herald']",
      ),
    ).not.toBeNull();
  });

  test("drops an unknown product rather than render a broken mark", () => {
    const { container } = render(
      <ActionChip label="Add a widget" product="made-up" />,
    );

    expect(screen.getByRole("button", { name: "Add a widget" })).toBeDefined();
    expect(container.querySelector("[data-slot='product-mark']")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  test("names a paid plan on the chip and in its accessible name", () => {
    render(
      <ActionChip label="Add a custom domain" product="fractal" plan="Pro" />,
    );

    const chip = screen.getByRole("button", {
      name: /^Add a custom domain ?, Uses Fractal, with Pro$/,
    });

    expect(chip.textContent).toContain("Pro");
  });

  test("explains the chip in a tooltip", () => {
    render(
      <ActionChip
        label="Publish your site"
        product="fractal"
        note="Billed by the workspace's Fractal plan"
      />,
    );

    const chip = screen.getByRole("button", { name: /Publish your site/ });

    expect(chip.getAttribute("data-scope")).toBe("tooltip");
  });

  test("has no tooltip when there is nothing to explain", () => {
    render(<ActionChip label="Add an FAQ" />);

    expect(
      screen
        .getByRole("button", { name: "Add an FAQ" })
        .getAttribute("data-scope"),
    ).toBeNull();
  });

  test("gives the chip a 44px target on touch screens", () => {
    render(<ActionChip label="Add an FAQ" />);

    expect(screen.getByRole("button").className).toContain(
      "pointer-coarse:min-h-11",
    );
  });
});

describe("SuggestedActions", () => {
  test("shows every suggestion in a labelled group", () => {
    render(<SuggestedActions suggestions={suggestions} onSelect={() => {}} />);

    const group = screen.getByRole("group", { name: "Suggested next steps" });

    expect(group.querySelectorAll("button")).toHaveLength(3);
  });

  test("hands the chosen suggestion to the host, prompt or action", () => {
    const onSelect = mock();

    render(<SuggestedActions suggestions={suggestions} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: /^Publish your site/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Add a newsletter/ }));

    expect(onSelect).toHaveBeenNthCalledWith(1, suggestions[0]);
    expect(onSelect).toHaveBeenNthCalledWith(2, suggestions[1]);
  });

  test("marks only the steps that use another product", () => {
    const { container } = render(
      <SuggestedActions suggestions={suggestions} onSelect={() => {}} />,
    );

    expect(
      [...container.querySelectorAll("[data-slot='product-mark']")].map(
        (mark) => mark.getAttribute("data-product"),
      ),
    ).toEqual(["fractal", "herald"]);
  });

  test("emphasizes the primary step", () => {
    render(<SuggestedActions suggestions={suggestions} onSelect={() => {}} />);

    expect(
      screen.getByRole("button", { name: /^Publish your site/ }).className,
    ).toContain("bg-primary/10");
    expect(
      screen.getByRole("button", { name: "Add an FAQ" }).className,
    ).not.toContain("bg-primary/10");
  });

  test("draws marks in the text color when asked", () => {
    const { container } = render(
      <SuggestedActions
        suggestions={suggestions}
        onSelect={() => {}}
        markVariant="mono"
      />,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(
      container.querySelector("[data-slot='product-mark']")?.className,
    ).toContain("bg-current");
  });

  test("disables every chip", () => {
    render(
      <SuggestedActions
        suggestions={suggestions}
        onSelect={() => {}}
        disabled
      />,
    );

    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }
  });

  test("renders nothing without suggestions", () => {
    const { container } = render(
      <SuggestedActions suggestions={[]} onSelect={() => {}} />,
    );

    expect(container.innerHTML).toBe("");
  });
});
