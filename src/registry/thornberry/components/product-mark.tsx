import { useState } from "react";

import { cn } from "@/lib/utils";
import { PRODUCT_MARKS } from "@/registry/thornberry/lib/product-marks";

import type { ComponentProps } from "react";

/** The id of a public Omni product, as the catalog names it (`herald`, `fractal`) */
type ProductId = keyof typeof PRODUCT_MARKS;

/**
 * Whether a value is a public catalog product id. Use it on any id that comes
 * from outside the code (a model's answer, an API response) before rendering
 * a mark or naming the product, and drop the id when it is not
 */
const isProductId = (value: unknown): value is ProductId =>
  typeof value === "string" && Object.hasOwn(PRODUCT_MARKS, value);

/** A product's display name, or undefined for an id the catalog does not list */
const productName = (id: string): string | undefined =>
  isProductId(id) ? PRODUCT_MARKS[id].name : undefined;

const SIZES = {
  xs: "size-3",
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
} as const;

/** Pixel sizes matching `SIZES`, for the image's intrinsic size */
const PIXELS = { xs: 12, sm: 14, md: 16, lg: 20 } as const;

interface ProductMarkProps
  extends Omit<ComponentProps<"span">, "children" | "color"> {
  /**
   * Catalog id of the product. An id the catalog does not list renders
   * nothing, so a guessed or mistyped id never shows a broken image
   */
  product: string;
  /** Defaults to `sm` (14px), sized for chips and inline text */
  size?: keyof typeof SIZES;
  /**
   * `color` shows the mark in its brand colors. `mono` shows its single-color
   * mark in the surrounding text color (`currentColor`), for marks on a
   * filled or tinted surface where brand colors would clash; a product with
   * no single-color mark falls back to its brand colors. Defaults to `color`
   */
  variant?: "color" | "mono";
  /**
   * Accessible name for a mark that stands alone. Leave it out when the
   * product is named in text beside the mark, which keeps the mark decorative
   */
  label?: string;
}

/**
 * A product's logo mark from the Omni catalog, by product id. The logos come
 * from omni-api (the catalog SSOT) through a generated, versioned map of
 * content-hashed URLs, so no app keeps its own copy of another product's logo.
 * Renders nothing for an id the catalog does not list, for a product with no
 * logo yet, or when the image fails to load
 */
const ProductMark = ({
  product,
  size = "sm",
  variant = "color",
  label,
  className,
  style,
  ...rest
}: ProductMarkProps) => {
  // The image that failed to load, so a later product's mark still shows
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!isProductId(product)) return null;

  const entry: { name: string; mark?: string; mono?: string } =
    PRODUCT_MARKS[product];
  const a11y = label
    ? { role: "img" as const, "aria-label": label }
    : { "aria-hidden": true as const };

  if (variant === "mono" && entry.mono) {
    // A mask paints the single-color mark in the text color, which an <img>
    // cannot do (its own fill is fixed)
    const mask = `url("${entry.mono}")`;

    return (
      <span
        data-slot="product-mark"
        data-product={product}
        {...a11y}
        className={cn(
          "inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat",
          SIZES[size],
          className,
        )}
        style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
        {...rest}
      />
    );
  }

  const src = entry.mark;

  if (!src || src === failedSrc) return null;

  return (
    <span
      data-slot="product-mark"
      data-product={product}
      {...a11y}
      className={cn("inline-flex shrink-0", SIZES[size], className)}
      style={style}
      {...rest}
    >
      <img
        src={src}
        alt=""
        width={PIXELS[size]}
        height={PIXELS[size]}
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setFailedSrc(src)}
        className="size-full object-contain"
      />
    </span>
  );
};

export {
  type ProductId,
  ProductMark,
  type ProductMarkProps,
  isProductId,
  productName,
};
