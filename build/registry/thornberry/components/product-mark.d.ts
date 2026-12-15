import { PRODUCT_MARKS } from "../../../registry/thornberry/lib/product-marks";
import type { ComponentProps } from "react";
/** The id of a public Omni product, as the catalog names it (`herald`, `fractal`) */
type ProductId = keyof typeof PRODUCT_MARKS;
/**
 * Whether a value is a public catalog product id. Use it on any id that comes
 * from outside the code (a model's answer, an API response) before rendering
 * a mark or naming the product, and drop the id when it is not
 */
declare const isProductId: (value: unknown) => value is ProductId;
/** A product's display name, or undefined for an id the catalog does not list */
declare const productName: (id: string) => string | undefined;
declare const SIZES: {
    readonly xs: "size-3";
    readonly sm: "size-3.5";
    readonly md: "size-4";
    readonly lg: "size-5";
};
interface ProductMarkProps extends Omit<ComponentProps<"span">, "children" | "color"> {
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
declare const ProductMark: ({ product, size, variant, label, className, style, ...rest }: ProductMarkProps) => import("react/jsx-runtime").JSX.Element | null;
export { type ProductId, ProductMark, type ProductMarkProps, isProductId, productName, };
