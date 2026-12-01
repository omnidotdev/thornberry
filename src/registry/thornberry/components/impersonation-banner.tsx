import { cn } from "@/lib/utils";

/**
 * Telling an admin, in an app, that they are acting as someone else. When an
 * admin impersonates an account at the identity provider and then opens an
 * app, the tokens the app gets name the admin as the actor with the standard
 * RFC 8693 `act` claim (`act: { sub: <admin id> }`). The banner shows while
 * that claim is present, so the admin never forgets whose account they are in
 */

/**
 * The admin acting as the token's subject, from a decoded ID token, access
 * token, or userinfo response: the `sub` of its RFC 8693 `act` claim. Null
 * when the token names no actor or the claim is malformed
 * @param claims - A decoded token payload or userinfo response
 */
export const impersonatorId = (claims: unknown): string | null => {
  if (!claims || typeof claims !== "object") return null;
  const act = (claims as { act?: unknown }).act;
  if (!act || typeof act !== "object") return null;
  const sub = (act as { sub?: unknown }).sub;
  return typeof sub === "string" && sub ? sub : null;
};

export interface ImpersonationBannerProps {
  /**
   * The admin acting as the account (see `impersonatorId`). Nothing renders
   * without one
   */
  impersonator: string | null | undefined;
  /** Name or email of the account being acted as */
  subject?: string | null;
  /**
   * Where the admin goes to stop impersonating: the identity provider's admin
   * page, whose own banner ends the impersonation. Omit to show no link
   */
  stopHref?: string;
  /** Label of the stop link */
  stopLabel?: string;
  className?: string;
}

/**
 * A full-width notice that the signed-in session is an admin impersonating an
 * account, with a link to stop. Render it once, above the app's layout, from
 * the session's `act` claim. It is a status region, so screen readers announce
 * it without moving focus
 */
export const ImpersonationBanner = ({
  impersonator,
  subject,
  stopHref,
  stopLabel = "Stop impersonating",
  className,
}: ImpersonationBannerProps) => {
  if (!impersonator) return null;

  return (
    <div
      role="status"
      data-slot="impersonation-banner"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-500 px-4 py-2 text-center font-medium text-amber-950 text-sm",
        className,
      )}
    >
      <span>
        You are impersonating {subject || "this account"}. What you do here is
        done as them.
      </span>
      {stopHref ? (
        <a
          href={stopHref}
          className="rounded-sm underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-950"
        >
          {stopLabel}
        </a>
      ) : null}
    </div>
  );
};
