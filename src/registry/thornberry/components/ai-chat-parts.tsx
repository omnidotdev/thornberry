import {
  Check,
  ChevronDown,
  FileText,
  Loader2,
  Pencil,
  ShieldCheck,
  TriangleAlert,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/thornberry/components/button";
import { ConfirmDialog } from "@/registry/thornberry/components/confirm-dialog";

import type { ReactNode } from "react";

/**
 * One name and value row, such as a tool argument or what an action changes.
 * Names are unique within a list
 */
export interface ChatToolArg {
  name: string;
  value: string;
}

/** One row of a tool result, such as a resource the tool created */
export interface ChatResultItem {
  label: string;
  value: string;
  /**
   * Link the value to this address, opened in a new tab. Only `http(s)` and
   * site-relative addresses become links; anything else shows as plain text
   */
  href?: string;
}

/**
 * Where an approval stands: `pending` waits for the user, `running` is the
 * approved action in flight, and `approved` or `declined` is the outcome
 */
export type ChatApprovalState = "pending" | "running" | "approved" | "declined";

/**
 * One ordered piece of a chat message. Mirrors the typed-parts model common to
 * streaming chat SDKs: plain text, model thinking, a tool call, its result,
 * and an action waiting for the user's approval. Map your SDK's message parts
 * onto this shape
 */
export type ChatPart =
  | { type: "text"; text: string }
  | { type: "thinking"; text: string }
  | {
      type: "tool-call";
      /** The tool's id, shown as a monospace chip (e.g. `deploy_repo`) */
      name: string;
      status?: "pending" | "done" | "error";
      /** A one-line summary, shown as the only argument row when `args` is unset */
      detail?: string;
      /** Who runs the tool, shown before its id (e.g. the product name) */
      label?: string;
      /** A mark shown before the label, e.g. the product's logo. Defaults to a wrench */
      icon?: ReactNode;
      /** The arguments the tool was called with, one row each */
      args?: ChatToolArg[];
    }
  | {
      type: "tool-result";
      name: string;
      ok?: boolean;
      detail?: string;
      /** What the tool produced, one checked row each */
      items?: ChatResultItem[];
    }
  /** An image sent with the message: a URL or `data:` URL to show */
  | { type: "image"; src: string; name?: string }
  /** A file sent with the message, shown by its name */
  | { type: "file"; name: string; detail?: string }
  /**
   * An action that waits for the user to approve or decline it. A
   * `destructive` one asks again in a confirmation dialog before it runs
   */
  | {
      type: "approval";
      /** Passed back to `onApprove` and `onDecline` */
      id: string;
      /** What the action does, e.g. "Replace all environment variables" */
      title: string;
      /** What it acts on, e.g. the service name */
      target?: string;
      /** The exact changes, one row each */
      args?: ChatToolArg[];
      tone?: "write" | "destructive";
      state: ChatApprovalState;
      /** Approve button label. Defaults to "Approve" */
      approveLabel?: string;
      /**
       * Confirmation dialog title for a destructive action. Defaults to the
       * title and target, e.g. 'Replace all environment variables on "storefront"?'
       */
      confirmTitle?: string;
      /** Why the last attempt failed, shown so the user can retry */
      error?: string;
      /**
       * Offer an Edit button that swaps the rows for the host's own form, from
       * the thread's `renderApprovalEditor`
       */
      editable?: boolean;
    };

export type ChatApprovalPart = Extract<ChatPart, { type: "approval" }>;

/** Handlers for approval parts, passed through from the thread */
export interface ChatApprovalHandlers {
  onApprove?: (id: string) => void;
  onDecline?: (id: string) => void;
  /**
   * The form that edits an `editable` approval before it runs. It replaces the
   * card's rows and buttons until it calls `close`, so it brings its own Save
   * and Cancel. Saving is the host's: update the part, then close
   */
  renderApprovalEditor?: (
    part: ChatApprovalPart,
    close: () => void,
  ) => ReactNode;
}

/** Whether an address is safe to link: web links and site-relative paths only */
const isSafeHref = (href: string) =>
  /^https?:\/\//i.test(href) || /^\/(?!\/)/.test(href);

/** Monospace chip for a tool id or an action's target */
const Chip = ({ children }: { children: ReactNode }) => (
  <code className="bg-primary/15 text-primary-text min-w-0 truncate rounded-md px-1.5 py-0.5 font-mono text-xs">
    {children}
  </code>
);

/** Name and value rows in monospace, with the names in a muted column */
const ArgRows = ({ args }: { args: ChatToolArg[] }) => (
  // Shrink to fit so the name column is only as wide as the longest name
  <dl className="table self-start font-mono text-xs leading-relaxed">
    {args.map((arg) => (
      <div key={arg.name} className="table-row">
        <dt className="text-muted-foreground table-cell pr-4 whitespace-nowrap">
          {arg.name}
        </dt>
        <dd className="text-foreground table-cell font-medium wrap-anywhere">
          {arg.value}
        </dd>
      </div>
    ))}
  </dl>
);

/** A tool call as a card: who runs it, the tool id, and its arguments */
const ToolCallCard = ({
  part,
}: {
  part: Extract<ChatPart, { type: "tool-call" }>;
}) => {
  const isError = part.status === "error";

  return (
    <div
      className={cn(
        "fade-in-0 zoom-in-95 slide-in-from-bottom-3 flex min-w-2/3 max-w-full animate-in flex-col gap-2 self-start rounded-xl border bg-background px-4 py-3 duration-500 motion-reduce:animate-none",
        isError ? "border-destructive/50" : "border-primary/50",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className="text-muted-foreground flex size-4.5 shrink-0 items-center justify-center"
          aria-hidden
        >
          {part.icon ?? <Wrench className="size-4" />}
        </span>
        {part.label && (
          <span className="text-foreground shrink-0 text-sm font-semibold">
            {part.label}
          </span>
        )}
        <Chip>{part.name}</Chip>
        {part.status === "pending" && (
          <span className="text-muted-foreground ml-auto flex shrink-0 items-center">
            <Loader2
              className="size-3.5 animate-spin motion-reduce:animate-none"
              aria-hidden
            />
            <span className="sr-only">Running</span>
          </span>
        )}
        {isError && (
          <span className="text-destructive ml-auto shrink-0 text-xs font-medium">
            Failed
          </span>
        )}
      </div>
      {part.args?.length ? (
        <ArgRows args={part.args} />
      ) : part.detail ? (
        <p className="text-foreground font-mono text-xs leading-relaxed wrap-anywhere">
          {part.detail}
        </p>
      ) : null}
    </div>
  );
};

/** Check mark for a finished row, or a cross for a failed one */
const ResultMark = ({ ok, className }: { ok: boolean; className?: string }) => (
  <span
    className={cn(
      "flex size-4.5 shrink-0 items-center justify-center rounded-full",
      ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive",
      className,
    )}
    aria-hidden
  >
    {ok ? (
      <Check className="size-3" strokeWidth={3} />
    ) : (
      <X className="size-3" strokeWidth={3} />
    )}
  </span>
);

/** A tool's result: checked rows for what it produced, or a one-line summary */
const ToolResult = ({
  part,
}: {
  part: Extract<ChatPart, { type: "tool-result" }>;
}) => {
  const ok = part.ok !== false;

  if (!part.items?.length) {
    return (
      <div className="flex min-w-0 items-center gap-2.5 text-sm">
        <ResultMark ok={ok} />
        {!ok && <span className="sr-only">Failed:</span>}
        <span className="text-foreground shrink-0 font-mono text-xs">
          {part.name}
        </span>
        {part.detail && (
          <span className="text-muted-foreground truncate">{part.detail}</span>
        )}
      </div>
    );
  }

  return (
    <dl className="table self-start text-sm" aria-label={part.name}>
      {part.items.map((item, index) => {
        const isLink = item.href !== undefined && isSafeHref(item.href);

        return (
          <div
            key={`${item.label}:${item.value}`}
            className="fade-in-0 slide-in-from-left-1 animate-in fill-mode-both table-row duration-300 motion-reduce:animate-none"
            // Stagger the rows so they land one after another
            style={{ animationDelay: `${index * 120}ms` }}
          >
            <dt className="text-muted-foreground table-cell py-0.5 pr-4 align-top">
              <span className="flex items-start gap-2.5">
                {/* A link row is a pointer, not a finished step, so it gets a spacer to keep the column */}
                {isLink ? (
                  <span className="size-4.5 shrink-0" aria-hidden />
                ) : (
                  // Center on the first line when a long label wraps
                  <ResultMark ok={ok} className="mt-px" />
                )}
                {!ok && <span className="sr-only">Failed:</span>}
                {item.label}
              </span>
            </dt>
            <dd className="text-foreground table-cell py-0.5 align-top font-mono wrap-anywhere">
              {isLink ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-text decoration-primary-text/50 hover:decoration-primary-text focus-visible:outline-ring rounded-sm underline underline-offset-4 focus-visible:outline-2"
                >
                  {item.value}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                item.value
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

/**
 * An action waiting for the user. Write actions run on Approve; destructive
 * ones ask again in a confirmation dialog that names the target, which cannot
 * be dismissed while the action is in flight
 */
const ApprovalCard = ({
  part,
  onApprove,
  onDecline,
  renderApprovalEditor,
}: { part: ChatApprovalPart } & ChatApprovalHandlers) => {
  const titleId = useId();
  const editRef = useRef<HTMLButtonElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  // Set from the click until the host moves the state on, so a second click
  // in between can never fire the action twice
  const [awaiting, setAwaiting] = useState(false);
  const isDestructive = part.tone === "destructive";
  const isOpen = part.state === "pending" || part.state === "running";
  const isBusy = part.state === "running" || awaiting;

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new state or error from the host ends the wait
  useEffect(() => {
    setAwaiting(false);
  }, [part.state, part.error]);

  useEffect(() => {
    if (isOpen) return;
    setConfirming(false);
    setEditing(false);
  }, [isOpen]);

  const canEdit = Boolean(part.editable && renderApprovalEditor);
  const isEditing = editing && canEdit && isOpen;

  // Hand focus back to the Edit button, which was gone while the form was open
  const wasEditing = useRef(false);
  useEffect(() => {
    if (wasEditing.current && !isEditing) editRef.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);

  const approve = () => {
    if (isBusy || !onApprove) return;
    setAwaiting(true);
    onApprove(part.id);
  };

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className={cn(
        "fade-in-0 zoom-in-95 slide-in-from-bottom-3 flex min-w-2/3 max-w-full animate-in flex-col gap-2 self-start rounded-xl border bg-background px-4 py-3 duration-500 motion-reduce:animate-none",
        isDestructive ? "border-destructive/50" : "border-primary/50",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {isDestructive ? (
          <TriangleAlert
            className="text-destructive size-4 shrink-0"
            aria-hidden
          />
        ) : (
          <ShieldCheck
            className="text-primary-text size-4 shrink-0"
            aria-hidden
          />
        )}
        <p id={titleId} className="text-foreground text-sm font-semibold">
          {part.title}
        </p>
        {part.target && <Chip>{part.target}</Chip>}
      </div>

      {isEditing ? (
        renderApprovalEditor?.(part, () => setEditing(false))
      ) : (
        <>
          {part.args?.length ? <ArgRows args={part.args} /> : null}

          {part.error && (
            <p role="alert" className="text-destructive text-xs">
              {part.error}
            </p>
          )}

          {isOpen ? (
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                size="sm"
                variant={isDestructive ? "destructive" : "solid"}
                disabled={isBusy || !onApprove}
                onClick={() =>
                  isDestructive ? setConfirming(true) : approve()
                }
              >
                {isBusy && (
                  <Loader2
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden
                  />
                )}
                {part.approveLabel ?? "Approve"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={isBusy || !onDecline}
                onClick={() => onDecline?.(part.id)}
              >
                Decline
              </Button>
              {canEdit && (
                <Button
                  ref={editRef}
                  size="sm"
                  variant="ghost"
                  disabled={isBusy}
                  onClick={() => setEditing(true)}
                >
                  <Pencil aria-hidden />
                  Edit
                </Button>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              {part.state === "approved" ? (
                <Check className="text-success size-3.5" aria-hidden />
              ) : (
                <X className="size-3.5" aria-hidden />
              )}
              {part.state === "approved" ? "Approved" : "Declined"}
            </p>
          )}
        </>
      )}

      {isDestructive && (
        <ConfirmDialog
          open={confirming && isOpen}
          onOpenChange={setConfirming}
          title={
            part.confirmTitle ??
            (part.target
              ? `${part.title} on "${part.target}"?`
              : `${part.title}?`)
          }
          description={
            <div className="flex flex-col gap-3">
              {part.args?.length ? <ArgRows args={part.args} /> : null}
              <p>This cannot be undone.</p>
            </div>
          }
          confirmLabel={part.approveLabel ?? "Approve"}
          onConfirm={approve}
          isPending={isBusy}
          error={part.error}
        />
      )}
    </div>
  );
};

/**
 * What the model thought before answering, folded away until the reader asks
 * for it. While it is still thinking, the summary says so with a soft pulse
 */
const Thinking = ({
  text,
  live,
  comfortable,
}: {
  text: string;
  live: boolean;
  comfortable: boolean;
}) => (
  <details className="group/thinking text-muted-foreground">
    <summary
      className={cn(
        "inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md font-medium select-none [&::-webkit-details-marker]:hidden",
        comfortable ? "min-h-12 text-sm" : "min-h-7 text-xs",
      )}
    >
      {live && (
        <span
          className="bg-primary size-1.5 shrink-0 animate-pulse rounded-full motion-reduce:animate-none"
          aria-hidden
        />
      )}
      <span aria-live="polite">{live ? "Thinking..." : "Reasoning"}</span>
      <ChevronDown
        className="size-3.5 shrink-0 transition-transform group-open/thinking:rotate-180 motion-reduce:transition-none"
        aria-hidden
      />
    </summary>
    <div
      className={cn(
        "border-border mt-1 max-h-72 overflow-y-auto border-l-2 pl-3 leading-relaxed break-words whitespace-pre-wrap",
        comfortable ? "text-sm" : "text-xs",
      )}
    >
      {text}
    </div>
  </details>
);

/** Render one message's ordered parts */
const MessageParts = ({
  parts,
  renderText,
  live = false,
  comfortable = false,
  onApprove,
  onDecline,
  renderApprovalEditor,
}: {
  parts: ChatPart[];
  /** Render a text part; the host owns its whitespace and formatting */
  renderText?: (text: string) => ReactNode;
  /** The message is still streaming, so a trailing thinking part is live */
  live?: boolean;
  /** Larger text and touch targets, for phones */
  comfortable?: boolean;
} & ChatApprovalHandlers) => (
  <>
    {parts.map((part, index) => {
      const key = `${part.type}-${index}`;

      switch (part.type) {
        case "text":
          return (
            <div
              key={key}
              className={cn(
                "break-words",
                comfortable ? "text-base leading-relaxed" : "text-sm",
                // a host renderer (markdown) lays out its own blocks, where
                // preserved newlines between them would show as stray gaps
                !renderText && "whitespace-pre-wrap",
              )}
            >
              {renderText ? renderText(part.text) : part.text}
            </div>
          );
        case "thinking":
          return (
            <Thinking
              key={key}
              text={part.text}
              live={live && index === parts.length - 1}
              comfortable={comfortable}
            />
          );
        case "image":
          return (
            <img
              key={key}
              src={part.src}
              alt={
                part.name ? `Attached image: ${part.name}` : "Attached image"
              }
              className="border-border max-h-48 max-w-full rounded-md border object-contain"
            />
          );
        case "file":
          return (
            <div
              key={key}
              className="border-border bg-background/60 text-foreground flex max-w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs"
            >
              <FileText className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate" title={part.name}>
                {part.name}
              </span>
              {part.detail && (
                <span className="text-muted-foreground shrink-0">
                  {part.detail}
                </span>
              )}
            </div>
          );
        case "tool-call":
          return <ToolCallCard key={key} part={part} />;
        case "tool-result":
          return <ToolResult key={key} part={part} />;
        case "approval":
          return (
            <ApprovalCard
              key={`approval-${part.id}`}
              part={part}
              onApprove={onApprove}
              onDecline={onDecline}
              renderApprovalEditor={renderApprovalEditor}
            />
          );
        default:
          return null;
      }
    })}
  </>
);

export { MessageParts };
