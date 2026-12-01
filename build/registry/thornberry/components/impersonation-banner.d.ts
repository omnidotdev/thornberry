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
export declare const impersonatorId: (claims: unknown) => string | null;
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
export declare const ImpersonationBanner: ({ impersonator, subject, stopHref, stopLabel, className, }: ImpersonationBannerProps) => import("react/jsx-runtime").JSX.Element | null;
