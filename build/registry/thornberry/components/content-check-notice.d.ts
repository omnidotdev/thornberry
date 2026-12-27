import { CONTENT_REFUSED, CONTENT_SUPPORT_EMAIL, CONTENT_SUPPORT_MAILTO, CONTENT_UNDER_REVIEW, SCREENING_UNAVAILABLE, contentCheckCodeOf, contentCheckCopy, contentCheckMessage, toContentCheckCode } from "@omnidotdev/providers/content-check";
import type { ContentCheckCode, ContentKind } from "@omnidotdev/providers/content-check";
import type { ReactNode } from "react";
interface ContentCheckNoticeProps {
    /**
     * A refusal (`content_refused`), an upload held for a person to look at
     * (`under_review`), or a check that couldn't run (`screening_unavailable`)
     */
    code: ContentCheckCode;
    /** What was checked, for the wording. Defaults to `content` */
    kind?: ContentKind;
    /** Add "Nothing was charged." (a paid action that was stopped) */
    nothingCharged?: boolean;
    /**
     * Dismiss the notice. The notice stays until this is called, so a refusal
     * never flashes past; without it there is no dismiss button
     */
    onDismiss?: () => void;
    /** Actions under the message, e.g. a button to pick a different image */
    children?: ReactNode;
    className?: string;
}
/**
 * Tells the person that what they added didn't pass Omni's content check, is
 * being reviewed, or couldn't be checked right now, in the shared fleet wording
 * (`@omnidotdev/providers/content-check`): what happened, what to do next,
 * and, for a refusal, a support address to write to when it seems wrong. It
 * never names the checking service, a category, a score, or a case id.
 * Render it where the content was, or right next to it
 */
declare const ContentCheckNotice: ({ code, kind, nothingCharged, onDismiss, children, className, }: ContentCheckNoticeProps) => import("react/jsx-runtime").JSX.Element;
export type { ContentCheckCode, ContentCheckNoticeProps, ContentKind };
export { CONTENT_REFUSED, CONTENT_SUPPORT_EMAIL, CONTENT_SUPPORT_MAILTO, CONTENT_UNDER_REVIEW, ContentCheckNotice, SCREENING_UNAVAILABLE, contentCheckCodeOf, contentCheckCopy, contentCheckMessage, toContentCheckCode, };
