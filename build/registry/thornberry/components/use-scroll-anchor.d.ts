import type { RefObject } from "react";
interface UseScrollAnchorOptions {
    /**
     * How close to the bottom, in pixels, still counts as reading the newest
     * content, so the pane keeps following it. Default 48
     */
    threshold?: number;
    /**
     * Open on the newest content, as a chat does. When false the pane opens
     * where the browser puts it (the top) and follows the bottom only once the
     * reader scrolls there. Default true
     */
    startAtBottom?: boolean;
    /**
     * Follow new content while at the bottom. Turn it off to pause a live log:
     * the pane then only holds the reader's place. Default true
     */
    follow?: boolean;
}
interface UseScrollAnchorResult {
    /**
     * Jump to the newest content and keep following it, e.g. right after the
     * user sends a message. Safe to call before the new message renders
     */
    scrollToBottom: () => void;
    /** Whether the pane is following the newest content right now */
    isPinned: () => boolean;
}
/**
 * Keep a scrolling pane's place when its size or content changes: a chat,
 * transcript, comment thread, or log.
 *
 * - **At the bottom**: it stays at the bottom when the window is resized, the
 *   pane is shown again after being hidden, or new content arrives (a reply,
 *   streamed text, an image that loads)
 * - **Reading further up**: the message at the top of the pane stays exactly
 *   where it was while text above or around it reflows, and new content
 *   arriving below does not move the reader
 * - **Hidden** (`display: none`): nothing is saved while the pane is hidden,
 *   and the last real position comes back when it is shown again
 *
 * Pass the ref already on the scrolling element. The pane counts as following
 * the bottom while the reader is within `threshold` pixels of it; scrolling
 * away stops following, and scrolling back resumes it. Call `scrollToBottom`
 * when the user sends a message so their own turn is always in view. Works in
 * browsers without native scroll anchoring, and agrees with it where present
 */
declare const useScrollAnchor: (ref: RefObject<HTMLElement | null>, { threshold, startAtBottom, follow, }?: UseScrollAnchorOptions) => UseScrollAnchorResult;
export type { UseScrollAnchorOptions, UseScrollAnchorResult };
export { useScrollAnchor };
