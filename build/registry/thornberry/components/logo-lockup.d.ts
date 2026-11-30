import type { ComponentProps, ReactNode } from "react";
interface Props extends ComponentProps<"div"> {
    /**
     * Brand mark to render alongside the name (img, inline SVG, or icon).
     * Defaults to the product's synced catalog logo at `/brand/mark.svg`.
     */
    logo?: ReactNode;
    /** Path of the synced mark used when `logo` is omitted. */
    logoSrc?: string;
    /** Class applied to the default synced mark. */
    logoClassName?: string;
    /** Product name shown next to the mark. */
    name: ReactNode;
    /** Class applied to the name text. */
    nameClassName?: string;
}
/**
 * Header brand lockup: a product mark paired with its name for consistent
 * top-left branding across Omni apps. By default the mark is the product's
 * catalog logo, synced into the app with `bun brand:sync`, so every app shows
 * the same, current logo. Presentational only; wrap it in the consuming app's
 * router link to make it navigable.
 */
declare const LogoLockup: ({ logo, logoSrc, logoClassName, name, className, nameClassName, ...rest }: Props) => import("react/jsx-runtime").JSX.Element;
export { LogoLockup };
