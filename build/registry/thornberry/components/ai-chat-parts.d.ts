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
export type ChatPart = {
    type: "text";
    text: string;
} | {
    type: "thinking";
    text: string;
} | {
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
} | {
    type: "tool-result";
    name: string;
    ok?: boolean;
    detail?: string;
    /** What the tool produced, one checked row each */
    items?: ChatResultItem[];
}
/** An image sent with the message: a URL or `data:` URL to show */
 | {
    type: "image";
    src: string;
    name?: string;
}
/** A file sent with the message, shown by its name */
 | {
    type: "file";
    name: string;
    detail?: string;
}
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
export type ChatApprovalPart = Extract<ChatPart, {
    type: "approval";
}>;
/** Handlers for approval parts, passed through from the thread */
export interface ChatApprovalHandlers {
    onApprove?: (id: string) => void;
    onDecline?: (id: string) => void;
    /**
     * The form that edits an `editable` approval before it runs. It replaces the
     * card's rows and buttons until it calls `close`, so it brings its own Save
     * and Cancel. Saving is the host's: update the part, then close
     */
    renderApprovalEditor?: (part: ChatApprovalPart, close: () => void) => ReactNode;
}
/** Render one message's ordered parts */
declare const MessageParts: ({ parts, renderText, live, comfortable, onApprove, onDecline, renderApprovalEditor, }: {
    parts: ChatPart[];
    /** Render a text part; the host owns its whitespace and formatting */
    renderText?: (text: string) => ReactNode;
    /** The message is still streaming, so a trailing thinking part is live */
    live?: boolean;
    /** Larger text and touch targets, for phones */
    comfortable?: boolean;
} & ChatApprovalHandlers) => import("react/jsx-runtime").JSX.Element;
export { MessageParts };
