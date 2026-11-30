import { cn } from "@/lib/utils";

import type { ComponentProps, ReactNode } from "react";

/**
 * Where `brand:sync` writes the product's mark (see `@omnidotdev/providers/brand-sync`).
 * Logos are owned by the Omni catalog; apps pull their kit into `public/brand`
 * instead of keeping their own copy.
 */
const SYNCED_LOGO_SRC = "/brand/mark.svg";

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
const LogoLockup = ({
  logo,
  logoSrc = SYNCED_LOGO_SRC,
  logoClassName,
  name,
  className,
  nameClassName,
  ...rest
}: Props) => (
  <div
    data-slot="logo-lockup"
    className={cn("flex items-center gap-2", className)}
    {...rest}
  >
    {logo ?? (
      // decorative: the product name sits right beside it
      <img
        src={logoSrc}
        alt=""
        aria-hidden
        width={28}
        height={28}
        className={cn("size-7 shrink-0", logoClassName)}
      />
    )}

    <span
      className={cn(
        "font-semibold text-foreground text-lg tracking-tight",
        nameClassName,
      )}
    >
      {name}
    </span>
  </div>
);

export { LogoLockup };
