import {
  ArrowUp,
  Bot,
  Loader2,
  MessageSquareMore,
  RotateCcw,
  Square,
  User,
} from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { cn } from "@/lib/utils";
import { MessageParts } from "@/registry/thornberry/components/ai-chat-parts";
import {
  ATTACH_ACCEPT,
  ATTACH_IMAGES_ACCEPT,
  AttachButton,
  AttachmentDropOverlay,
  AttachmentError,
  AttachmentList,
} from "@/registry/thornberry/components/attachment-composer";
import { Button } from "@/registry/thornberry/components/button";
import {
  ClipboardRoot,
  ClipboardTrigger,
} from "@/registry/thornberry/components/clipboard";
import { PromptSuggestions } from "@/registry/thornberry/components/prompt-suggestions";
import { useScrollAnchor } from "@/registry/thornberry/components/use-scroll-anchor";

import type { ComponentProps, ReactNode } from "react";
import type {
  ChatApprovalPart,
  ChatPart,
} from "@/registry/thornberry/components/ai-chat-parts";
import type { AttachmentsController } from "@/registry/thornberry/components/attachment-composer";
import type { PromptSuggestion } from "@/registry/thornberry/components/prompt-suggestions";

export type {
  ChatApprovalPart,
  ChatApprovalState,
  ChatPart,
  ChatResultItem,
  ChatToolArg,
} from "@/registry/thornberry/components/ai-chat-parts";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  parts: ChatPart[];
}

export type ChatStatus = "idle" | "submitting" | "streaming";

export interface AiChatThreadProps {
  messages: ChatMessage[];
  /**
   * Busy state: `submitting` (sent, nothing back yet) and `streaming` show a
   * typing indicator and disable send
   */
  status?: ChatStatus;
  /** Composer text (controlled). */
  input: string;
  onInputChange: (value: string) => void;
  /**
   * Send the current input. With a hardware keyboard Enter sends and
   * Shift+Enter inserts a newline; on touch-first devices Enter inserts a
   * newline and the send button sends. Cmd/Ctrl+Enter always sends
   */
  onSend: () => void;
  placeholder?: string;
  /** Shown when there are no messages yet. */
  emptyState?: ReactNode;
  /** A notice slot (e.g. an error or "no AI provider configured" message). */
  notice?: ReactNode;
  /** Hard-disable the composer regardless of status. */
  disabled?: boolean;
  /**
   * Stop the answer in progress. When set, the send button turns into a Stop
   * button while the thread is busy
   */
  onStop?: () => void;
  /**
   * Why the last answer failed, shown at the end of the conversation as an
   * alert. Pair it with `onRetry` to offer "Try again"
   */
  error?: ReactNode;
  /** Ask again after a failed answer: shows "Try again" with the `error` */
  onRetry?: () => void;
  /**
   * Offer a copy button under each finished answer. Copies its text as
   * written, markdown included. Defaults to true
   */
  copyable?: boolean;
  /**
   * Answer the last message again, replacing its answer: shows a "Try again"
   * button under the last answer once it is finished
   */
  onRegenerate?: () => void;
  /**
   * Show an avatar beside each message. Defaults to true; a narrow screen can
   * turn them off to give the text the full width. A panel never shows them
   */
  avatars?: boolean;
  /**
   * `compact` (the default) suits a desktop page or panel. `comfortable` is
   * for phones: 16px message text, 48px touch targets, and a rounded composer
   * holding a round send button
   */
  density?: "compact" | "comfortable";
  /**
   * Render a text part, e.g. as markdown, given the message it belongs to (so
   * a host can render the user's own words as plain text). Defaults to plain
   * text with preserved whitespace; a renderer owns its own whitespace. Keep it
   * presentational: the host owns any markdown library
   */
  renderText?: (text: string, message: ChatMessage) => ReactNode;
  /**
   * Render the avatar beside a message, replacing the default role icon. Lets a
   * persona-driven host (Beacon) show the assistant's face and the signed-in
   * user's picture. Called with a synthetic assistant message for the streaming
   * row. Return null to fall back to the default icon
   */
  renderAvatar?: (message: ChatMessage) => ReactNode;
  /**
   * A block rendered directly above the composer, e.g. a model picker. Full
   * width, inside the composer's border
   */
  composerAccessory?: ReactNode;
  /**
   * Extra controls placed between the composer and the send button, e.g. a
   * voice-input button. Aligned to the composer's baseline
   */
  composerActions?: ReactNode;
  /**
   * A small keyboard hint under the composer, e.g. "Shift+Enter for a new
   * line". Hidden on touch-first devices, where an on-screen keyboard has no
   * such shortcut
   */
  footerHint?: ReactNode;
  /**
   * Example prompts shown as chips above the composer while the thread is
   * empty and the composer is blank (see `PromptSuggestions`). Picking one
   * drafts its prompt into the composer and focuses it; it is never sent
   * until the user sends it
   */
  suggestions?: readonly (string | PromptSuggestion)[];
  /** How many example prompts show at once. Defaults to 4 */
  suggestionCount?: number;
  /**
   * Attachments for the composer, from `useAttachments`: shows an attach
   * button, previews above the composer, and refusals under it; a pasted
   * screenshot or dropped file attaches. A message with attachments can be
   * sent without text. The host sends `attachments.attachments` with the
   * message and clears them once it is sent
   */
  attachments?: AttachmentsController;
  /** Tooltip for the attach button: what can be attached and where it goes */
  attachTitle?: string;
  /**
   * Say "Nothing was charged." when the server's content check refuses an
   * attachment (`attachments.setError(message, code)`), for an assistant
   * that stops before charging
   */
  nothingChargedOnRefusal?: boolean;
  /**
   * `plain` (the default) fills its container, with an avatar beside each
   * message, for a full-page chat. `panel` is a framed card for a drawer or a
   * dashboard: rounded, bordered, and raised, without avatars
   */
  variant?: "plain" | "panel";
  /** Heading in the title bar. The bar shows when a title or accessory is set */
  title?: ReactNode;
  /**
   * Glyph before the title, e.g. the product's mark. Defaults to a chat bubble;
   * pass `null` for none
   */
  titleIcon?: ReactNode;
  /** Content at the end of the title bar, e.g. a "Beta" badge or a close button */
  headerAccessory?: ReactNode;
  /** Run an approved action: called with the approval part's `id` */
  onApprove?: (id: string) => void;
  /** Turn down an action: called with the approval part's `id` */
  onDecline?: (id: string) => void;
  /**
   * The form that edits an approval marked `editable`, shown in place of its
   * rows and buttons once the user presses Edit. It brings its own Save and
   * Cancel: on save, update the part, then call `close`
   */
  renderApprovalEditor?: (
    part: ChatApprovalPart,
    close: () => void,
  ) => ReactNode;
}

/** The subset of a keydown event the composer needs */
export interface ComposerKeyEvent {
  key: string;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  /** True while an IME (e.g. Japanese or Chinese input) is composing text */
  isComposing: boolean;
  keyCode?: number;
}

/**
 * Whether a composer keydown should send the message. Follows the common chat
 * convention: Enter sends and Shift+Enter inserts a newline, except on touch
 * keyboards, where Enter inserts a newline and the send button sends since
 * there is no Shift key to reach for. Cmd/Ctrl+Enter always sends
 * @param event - the keydown event
 * @param touchKeyboard - whether the primary pointer is coarse (phones, tablets)
 */
export const shouldSendOnKey = (
  event: ComposerKeyEvent,
  touchKeyboard: boolean,
): boolean => {
  if (event.key !== "Enter") return false;

  // Enter confirms an IME candidate rather than sending (keyCode 229 covers Safari)
  if (event.isComposing || event.keyCode === 229) return false;

  if (event.metaKey || event.ctrlKey) return true;

  if (event.shiftKey || event.altKey) return false;

  return !touchKeyboard;
};

/** Whether the primary input is touch, where Enter should insert a newline */
const isTouchKeyboard = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(pointer: coarse)").matches;

/** A styled auto-growing textarea matching the input primitive's tokens. */
const Composer = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea
    className={cn(
      "flex max-h-40 min-h-11 w-full resize-none rounded-md border border-input bg-transparent px-3 py-2.5 text-sm shadow-xs outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

/** The comfortable composer's field: borderless, since its rounded frame carries the border */
const PILL_FIELD =
  "min-h-12 rounded-none border-0 bg-transparent px-0 py-3 text-base leading-normal shadow-none focus-visible:ring-0 focus-visible:ring-offset-0";

/** A message's text as written, without its thinking or tool calls */
const textOf = (message: ChatMessage): string =>
  message.parts
    .flatMap((part) => (part.type === "text" ? [part.text.trim()] : []))
    .filter(Boolean)
    .join("\n\n");

/** What can be done with a finished answer: copy it, or ask for another */
const AnswerActions = ({
  copyText,
  onRegenerate,
  comfortable,
}: {
  /** The text to copy, or nothing for no copy button */
  copyText?: string;
  onRegenerate?: () => void;
  comfortable: boolean;
}) => {
  const buttonClass = cn(
    "text-muted-foreground hover:text-foreground",
    comfortable ? "size-12" : "size-8",
  );

  return (
    <div className="-mt-1 -ml-2 flex items-center">
      {copyText && (
        <ClipboardRoot value={copyText} className="w-auto">
          <ClipboardTrigger variant="ghost" className={buttonClass} />
        </ClipboardRoot>
      )}
      {onRegenerate && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={buttonClass}
          onClick={onRegenerate}
          aria-label="Try again"
          title="Try again"
        >
          <RotateCcw className="size-4" aria-hidden />
        </Button>
      )}
    </div>
  );
};

/** Three-dot typing indicator shown while the assistant is streaming. */
const TypingIndicator = () => (
  <div
    className="flex items-center gap-1 py-1"
    role="status"
    aria-label="Assistant is typing"
  >
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="bg-muted-foreground/60 size-1.5 animate-bounce rounded-full motion-reduce:animate-none"
        style={{ animationDelay: `${i * 0.15}s` }}
      />
    ))}
  </div>
);

/**
 * Chat thread: the shared conversation surface for the fleet's AI assistants
 * (Beacon's Omni chat, a product's in-app assistant) and the agentic
 * describe-validate-repair loop. A scrollable message list with the user's
 * messages in tinted bubbles and the assistant's as plain prose, typed message
 * parts (text, thinking, tool-call cards, checked results, approvals), a
 * streaming indicator, and an auto-growing composer. Brand comes from the
 * host's tokens: `--primary`, `--card`, `--background`, `--success`, and
 * `--primary-text`.
 *
 * Presentational only: the host drives it from any streaming chat hook, mapping
 * that hook's messages onto `ChatMessage`/`ChatPart` and passing `status` and
 * the send handler. This owns no network, streaming, or tool-execution logic
 */
const AiChatThread = ({
  messages,
  status = "idle",
  input,
  onInputChange,
  onSend,
  placeholder = "Send a message",
  emptyState,
  notice,
  disabled = false,
  onStop,
  error,
  onRetry,
  copyable = true,
  onRegenerate,
  avatars = true,
  density = "compact",
  renderText,
  renderAvatar,
  composerAccessory,
  composerActions,
  footerHint,
  suggestions,
  suggestionCount,
  attachments,
  attachTitle,
  nothingChargedOnRefusal = false,
  variant = "plain",
  title,
  titleIcon,
  headerAccessory,
  onApprove,
  onDecline,
  renderApprovalEditor,
}: AiChatThreadProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();
  const isPanel = variant === "panel";
  const comfortable = density === "comfortable";
  const hasHeader = Boolean(title || headerAccessory);
  const showSuggestions =
    messages.length === 0 &&
    input.trim().length === 0 &&
    Boolean(suggestions?.length);
  const busy = status === "submitting" || status === "streaming";
  const attached = attachments?.attachments.length ?? 0;
  const canSend =
    !disabled && !busy && (input.trim().length > 0 || attached > 0);

  // The default role icon, used when the host supplies no renderAvatar (or it
  // returns null for this message)
  const defaultAvatar = (role: "user" | "assistant") => (
    <div
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full",
        role === "user"
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground",
      )}
      aria-hidden
    >
      {role === "user" ? (
        <User className="size-4" />
      ) : (
        <Bot className="size-4" />
      )}
    </div>
  );

  // A panel is compact, so it drops avatars and lets the bubbles carry the roles
  const avatarFor = (message: ChatMessage) =>
    isPanel || !avatars
      ? null
      : (renderAvatar?.(message) ?? defaultAvatar(message.role));
  const stoppable = busy && Boolean(onStop);

  // Follow the latest message (and the streaming tail) while the reader is at
  // the bottom, and keep their place through resizes and reflows when they
  // scrolled up. Only the list scrolls, so a thread embedded in a longer page
  // never moves the page
  const { scrollToBottom } = useScrollAnchor(listRef);

  // A different conversation, or the user's own new turn, always starts at
  // the newest message
  const firstId = messages[0]?.id;
  const last = messages.at(-1);
  const ownTurn = last?.role === "user" ? last.id : undefined;
  // biome-ignore lint/correctness/useExhaustiveDependencies: jump on a new conversation or a sent message only
  useEffect(() => {
    scrollToBottom();
  }, [firstId, ownTurn, scrollToBottom]);

  const Root = title ? "section" : "div";

  return (
    <Root
      aria-labelledby={title ? titleId : undefined}
      className={cn(
        "flex h-full min-h-0 flex-col",
        isPanel &&
          "fade-in-0 slide-in-from-bottom-5 animate-in overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl duration-500 motion-reduce:animate-none",
      )}
    >
      {hasHeader && (
        <div className="border-border flex min-h-12 shrink-0 items-center gap-2.5 border-b px-4 py-2.5">
          {titleIcon === undefined ? (
            <MessageSquareMore
              className="text-muted-foreground size-5 shrink-0"
              aria-hidden
            />
          ) : (
            titleIcon
          )}
          {title && (
            <h2
              id={titleId}
              className="text-foreground min-w-0 truncate text-sm font-semibold"
            >
              {title}
            </h2>
          )}
          {headerAccessory && (
            <div className="text-muted-foreground ml-auto flex shrink-0 items-center gap-2 text-xs font-medium">
              {headerAccessory}
            </div>
          )}
        </div>
      )}

      <div
        ref={listRef}
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto",
          comfortable ? "gap-6 px-5 py-5" : "gap-4 p-4",
        )}
      >
        {messages.length === 0 && emptyState ? (
          <div className="text-muted-foreground flex flex-1 items-center justify-center text-center text-sm">
            {emptyState}
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.role === "user";
            // An answer still being written is not ready for either
            const finished = !isUser && !(busy && message === last);
            const copyText = finished && copyable ? textOf(message) : undefined;
            const regenerate =
              finished && !busy && !disabled && message === last
                ? onRegenerate
                : undefined;

            return (
              <div
                key={message.id}
                className={cn(
                  "fade-in-0 slide-in-from-bottom-2 flex animate-in gap-3 duration-300 motion-reduce:animate-none",
                  isUser
                    ? cn(
                        "flex-row-reverse",
                        avatarFor(message) ? "pl-12" : "pl-10",
                      )
                    : "flex-row",
                )}
              >
                {avatarFor(message)}
                <div
                  className={cn(
                    "flex min-w-0 max-w-prose flex-col gap-3",
                    isUser
                      ? "rounded-2xl rounded-br-sm border border-primary/40 bg-primary/20 px-4 py-2.5 text-foreground"
                      : "flex-1 text-foreground",
                  )}
                >
                  <MessageParts
                    parts={message.parts}
                    renderText={
                      renderText && ((text) => renderText(text, message))
                    }
                    live={status === "streaming" && message === last}
                    comfortable={comfortable}
                    onApprove={onApprove}
                    onDecline={onDecline}
                    renderApprovalEditor={renderApprovalEditor}
                  />
                  {(copyText || regenerate) && (
                    <AnswerActions
                      copyText={copyText}
                      onRegenerate={regenerate}
                      comfortable={comfortable}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}

        {busy && (
          <div className="flex gap-3">
            {avatarFor({ id: "__streaming__", role: "assistant", parts: [] })}
            <div className="py-1">
              <TypingIndicator />
            </div>
          </div>
        )}

        {error && !busy && (
          <div
            role="alert"
            className={cn(
              "fade-in-0 slide-in-from-bottom-2 border-destructive/40 bg-destructive/10 text-foreground flex animate-in flex-col gap-3 rounded-xl border px-4 py-3 duration-300 motion-reduce:animate-none",
              comfortable ? "text-base leading-relaxed" : "text-sm",
            )}
          >
            <div>{error}</div>
            {onRetry && (
              <Button
                variant="outline"
                size={comfortable ? "lg" : "sm"}
                className={cn("self-start", comfortable && "h-12 rounded-xl")}
                onClick={onRetry}
              >
                Try again
              </Button>
            )}
          </div>
        )}
      </div>

      {notice && (
        <div className="border-border text-muted-foreground border-t px-4 py-2 text-sm">
          {notice}
        </div>
      )}

      <div
        className={cn(
          "relative",
          comfortable ? "px-3 pt-1 pb-3" : "border-border border-t p-3",
        )}
        {...(attachments && !disabled ? attachments.dropZoneProps : {})}
      >
        {attachments && <AttachmentDropOverlay active={attachments.dragging} />}
        {showSuggestions && suggestions && (
          <PromptSuggestions
            suggestions={suggestions}
            count={suggestionCount}
            disabled={disabled || busy}
            onPick={(prompt) => {
              onInputChange(prompt);
              composerRef.current?.focus();
            }}
            className="mb-2"
          />
        )}
        {composerAccessory && <div className="mb-2">{composerAccessory}</div>}
        {attachments && (
          <AttachmentList
            attachments={attachments.attachments}
            onRemove={attachments.remove}
            className="mb-2 pt-1"
          />
        )}
        <div
          className={cn(
            "flex items-end",
            comfortable
              ? "border-border bg-muted/40 focus-within:border-muted-foreground gap-1 rounded-3xl border p-1 pl-4 transition-colors"
              : "gap-2",
          )}
        >
          {attachments && (
            <AttachButton
              count={attached}
              max={attachments.limits.maxAttachments}
              disabled={disabled || busy || attachments.disabled}
              onFiles={(files) => void attachments.addFiles(files)}
              accept={
                attachments.documents ? ATTACH_ACCEPT : ATTACH_IMAGES_ACCEPT
              }
              title={attachTitle}
            />
          )}
          <Composer
            ref={composerRef}
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            onPaste={attachments?.onPaste}
            onKeyDown={(event) => {
              const send = shouldSendOnKey(
                {
                  key: event.key,
                  shiftKey: event.shiftKey,
                  altKey: event.altKey,
                  metaKey: event.metaKey,
                  ctrlKey: event.ctrlKey,
                  isComposing: event.nativeEvent.isComposing,
                  keyCode: event.keyCode,
                },
                isTouchKeyboard(),
              );
              if (!send) return;
              event.preventDefault();
              if (canSend) onSend();
            }}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            aria-label="Message"
            className={cn(
              comfortable && PILL_FIELD,
              comfortable && "field-sizing-content",
            )}
          />
          {composerActions}
          {stoppable ? (
            <Button
              type="button"
              size="icon"
              variant="muted"
              onClick={onStop}
              aria-label="Stop"
              className={cn(comfortable && "size-12 rounded-full")}
            >
              <Square className="size-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              type="button"
              size="icon"
              onClick={onSend}
              disabled={!canSend}
              aria-label="Send message"
              className={cn(comfortable && "size-12 rounded-full")}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
              ) : (
                <ArrowUp
                  className={comfortable ? "size-5" : "size-4"}
                  strokeWidth={comfortable ? 2.5 : 2}
                />
              )}
            </Button>
          )}
        </div>
        {attachments && (
          <AttachmentError
            message={attachments.error}
            code={attachments.errorCode}
            nothingCharged={nothingChargedOnRefusal}
            onDismiss={() => attachments.setError(null)}
          />
        )}
        {footerHint && (
          <div className="text-muted-foreground mt-1.5 text-xs pointer-coarse:hidden">
            {footerHint}
          </div>
        )}
      </div>
    </Root>
  );
};

export { AiChatThread };
