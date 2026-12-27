import {
  CONTENT_REFUSED,
  CONTENT_SUPPORT_EMAIL,
  CONTENT_SUPPORT_MAILTO,
  CONTENT_UNDER_REVIEW,
  SCREENING_UNAVAILABLE,
  contentCheckCodeOf,
  contentCheckCopy,
  contentCheckMessage,
  toContentCheckCode,
} from "@omnidotdev/providers/content-check";
import { Clock, Eye, ShieldAlert, X } from "lucide-react";

import { cn } from "@/lib/utils";

import type {
  ContentCheckCode,
  ContentKind,
} from "@omnidotdev/providers/content-check";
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
const ContentCheckNotice = ({
  code,
  kind,
  nothingCharged,
  onDismiss,
  children,
  className,
}: ContentCheckNoticeProps) => {
  const copy = contentCheckCopy(code, { kind, nothingCharged });
  const refused = copy.code === CONTENT_REFUSED;
  const underReview = copy.code === CONTENT_UNDER_REVIEW;
  const Icon = refused ? ShieldAlert : underReview ? Eye : Clock;

  return (
    <div
      // Under review needs nothing from the person, so it does not interrupt
      role={underReview ? "status" : "alert"}
      data-content-check={copy.code}
      className={cn(
        "bg-background flex items-start gap-2 rounded-md border px-3 py-2 text-xs",
        refused
          ? "border-destructive/50 text-destructive"
          : "border-border text-foreground",
        className,
      )}
    >
      <Icon className="mt-px size-3.5 shrink-0" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <p>
          {copy.summary} {copy.nextStep}
          {copy.charge && ` ${copy.charge}`}
        </p>
        {copy.supportEmail && (
          <p className="text-muted-foreground">
            {copy.supportLead}{" "}
            <a
              href={CONTENT_SUPPORT_MAILTO}
              className="text-foreground underline underline-offset-2"
            >
              {copy.supportEmail}
            </a>
            .
          </p>
        )}
        {children}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-primary rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          onClick={onDismiss}
        >
          <X className="size-3.5" aria-hidden />
        </button>
      )}
    </div>
  );
};

export type { ContentCheckCode, ContentCheckNoticeProps, ContentKind };
// the shared copy and code readers, so a host needs only this component
export {
  CONTENT_REFUSED,
  CONTENT_SUPPORT_EMAIL,
  CONTENT_SUPPORT_MAILTO,
  CONTENT_UNDER_REVIEW,
  ContentCheckNotice,
  SCREENING_UNAVAILABLE,
  contentCheckCodeOf,
  contentCheckCopy,
  contentCheckMessage,
  toContentCheckCode,
};
