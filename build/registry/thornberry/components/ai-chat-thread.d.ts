import type { ReactNode } from "react";
import type { ChatApprovalPart, ChatPart } from "../../../registry/thornberry/components/ai-chat-parts";
import type { AttachmentsController } from "../../../registry/thornberry/components/attachment-composer";
import type { PromptSuggestion } from "../../../registry/thornberry/components/prompt-suggestions";
export type { ChatApprovalPart, ChatApprovalState, ChatPart, ChatResultItem, ChatToolArg, } from "../../../registry/thornberry/components/ai-chat-parts";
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
    renderApprovalEditor?: (part: ChatApprovalPart, close: () => void) => ReactNode;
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
export declare const shouldSendOnKey: (event: ComposerKeyEvent, touchKeyboard: boolean) => boolean;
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
declare const AiChatThread: ({ messages, status, input, onInputChange, onSend, placeholder, emptyState, notice, disabled, onStop, error, onRetry, copyable, onRegenerate, avatars, density, renderText, renderAvatar, composerAccessory, composerActions, footerHint, suggestions, suggestionCount, attachments, attachTitle, nothingChargedOnRefusal, variant, title, titleIcon, headerAccessory, onApprove, onDecline, renderApprovalEditor, }: AiChatThreadProps) => import("react/jsx-runtime").JSX.Element;
export { AiChatThread };
