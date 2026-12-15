import { afterEach, describe, expect, test } from "bun:test";

import { cleanup, fireEvent, render } from "@testing-library/react";

import {
  ProductMark,
  isProductId,
  productName,
} from "@/registry/thornberry/components/product-mark";
import { PRODUCT_MARKS } from "@/registry/thornberry/lib/product-marks";

afterEach(cleanup);

const CATALOG_ASSET =
  /^https:\/\/catalog-assets\.fractalusercontent\.com\/logos\/([a-z0-9-]+)\/[0-9a-f]{12}\//;

describe("PRODUCT_MARKS", () => {
  test("lists the products other products suggest", () => {
    for (const id of ["fractal", "herald", "halo", "arbor"]) {
      expect(isProductId(id)).toBe(true);
      expect(PRODUCT_MARKS[id as keyof typeof PRODUCT_MARKS]).toHaveProperty(
        "mark",
      );
    }
  });

  test("points every mark at its own product's content-hashed kit", () => {
    for (const [id, entry] of Object.entries(PRODUCT_MARKS) as [
      string,
      { name: string; mark?: string; mono?: string },
    ][]) {
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(entry.name.trim()).not.toBe("");

      for (const url of [entry.mark, entry.mono]) {
        if (url) expect(CATALOG_ASSET.exec(url)?.[1]).toBe(id);
      }
    }
  });
});

describe("isProductId", () => {
  test("accepts catalog ids only", () => {
    expect(isProductId("herald")).toBe(true);
    expect(isProductId("Herald")).toBe(false);
    expect(isProductId("not-a-product")).toBe(false);
    expect(isProductId("toString")).toBe(false);
    expect(isProductId(undefined)).toBe(false);
    expect(isProductId(42)).toBe(false);
  });
});

describe("productName", () => {
  test("names catalog products and nothing else", () => {
    expect(productName("herald")).toBe("Herald");
    expect(productName("nope")).toBeUndefined();
  });
});

describe("ProductMark", () => {
  test("shows the brand-color mark as a decorative image", () => {
    const { container } = render(<ProductMark product="herald" />);
    const mark = container.querySelector("[data-slot='product-mark']");
    const img = container.querySelector("img");

    expect(mark?.getAttribute("aria-hidden")).toBe("true");
    expect(img?.getAttribute("src")).toBe(PRODUCT_MARKS.herald.mark);
    expect(img?.getAttribute("alt")).toBe("");
    expect(mark?.className).toContain("size-3.5");
  });

  test("names a mark that stands alone", () => {
    const { getByRole } = render(
      <ProductMark product="fractal" label="Fractal" size="lg" />,
    );

    const mark = getByRole("img", { name: "Fractal" });

    expect(mark.className).toContain("size-5");
  });

  test("paints the single-color mark in the text color", () => {
    const { container } = render(<ProductMark product="halo" variant="mono" />);
    const mark = container.querySelector<HTMLElement>(
      "[data-slot='product-mark']",
    );

    expect(container.querySelector("img")).toBeNull();
    expect(mark?.className).toContain("bg-current");
    expect(mark?.style.maskImage).toContain(PRODUCT_MARKS.halo.mono);
  });

  test("renders nothing for an id the catalog does not list", () => {
    const { container } = render(<ProductMark product="made-up" />);

    expect(container.innerHTML).toBe("");
  });

  test("renders nothing for a product with no logo yet", () => {
    const bare = Object.entries(PRODUCT_MARKS).find(
      ([, entry]) => !("mark" in entry),
    );

    if (!bare) return;

    const { container } = render(<ProductMark product={bare[0]} />);

    expect(container.innerHTML).toBe("");
  });

  test("drops the mark when its image fails to load", () => {
    const { container, rerender } = render(<ProductMark product="herald" />);
    const img = container.querySelector("img");

    if (!img) throw new Error("expected an image");

    fireEvent.error(img);

    expect(container.innerHTML).toBe("");

    // another product's mark still shows
    rerender(<ProductMark product="halo" />);

    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      PRODUCT_MARKS.halo.mark,
    );
  });
});
