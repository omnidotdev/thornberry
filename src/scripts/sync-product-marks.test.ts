import { describe, expect, test } from "bun:test";

import {
  renderProductMarks,
  toProductMarks,
} from "@/scripts/sync-product-marks";

const kit = (slug: string) =>
  `https://catalog-assets.fractalusercontent.com/logos/${slug}/0123456789ab`;

describe("toProductMarks", () => {
  test("maps each product to its name and marks, sorted by id", () => {
    expect(
      toProductMarks([
        {
          slug: "herald",
          name: "Herald",
          logo: {
            version: "0123456789ab",
            svg: `${kit("herald")}/mark.svg`,
            mono: `${kit("herald")}/mark-mono.svg`,
          },
        },
        { slug: "fractal", name: "Fractal", logo: null },
      ]),
    ).toEqual({
      fractal: { name: "Fractal" },
      herald: {
        name: "Herald",
        mark: `${kit("herald")}/mark.svg`,
        mono: `${kit("herald")}/mark-mono.svg`,
      },
    });
  });

  test("uses the 128px render for a raster-only logo", () => {
    expect(
      toProductMarks([
        {
          slug: "charm",
          name: "Charm",
          logo: {
            version: "0123456789ab",
            png: { "128": `${kit("charm")}/mark-128.png` },
          },
        },
      ]).charm,
    ).toEqual({ name: "Charm", mark: `${kit("charm")}/mark-128.png` });
  });

  test("keeps only https URLs and well-formed ids", () => {
    expect(
      toProductMarks([
        {
          slug: "odd",
          name: "Odd",
          logo: { version: "x", svg: "javascript:alert(1)", mono: "http://x" },
        },
        { slug: "Bad Id", name: "Bad" },
      ]),
    ).toEqual({ odd: { name: "Odd" } });
  });
});

describe("renderProductMarks", () => {
  test("emits a typed constant map", () => {
    const source = renderProductMarks({ halo: { name: "Halo" } });

    expect(source).toContain("export const PRODUCT_MARKS = {");
    expect(source).toContain('"halo"');
    expect(source).toContain("as const satisfies Record<");
  });
});
