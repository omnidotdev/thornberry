import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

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

/** One element of the anchor path and its distance from the pane's top edge */
interface AnchorPoint {
  node: Element;
  offset: number;
}

interface Size {
  scrollHeight: number;
  clientHeight: number;
  clientWidth: number;
}

/** Input that means the reader, not a layout change, is moving the pane */
const INPUT_WINDOW_MS = 300;

/** How deep to look inside a tall element for a finer anchor */
const MAX_ANCHOR_DEPTH = 4;

// Effects that touch layout must run before paint in the browser, and must not
// run during server rendering
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const measure = (el: HTMLElement): Size => ({
  scrollHeight: el.scrollHeight,
  clientHeight: el.clientHeight,
  clientWidth: el.clientWidth,
});

const sameSize = (a: Size, b: Size) =>
  a.scrollHeight === b.scrollHeight &&
  a.clientHeight === b.clientHeight &&
  a.clientWidth === b.clientWidth;

// A pane under `display: none` (a collapsed panel, a tab on a narrow screen)
// reports no size and a scroll offset of 0, so nothing read from it is real
const isShown = (el: HTMLElement) =>
  el.isConnected && el.clientHeight > 0 && el.getClientRects().length > 0;

const distanceFromBottom = (el: HTMLElement) =>
  el.scrollHeight - el.scrollTop - el.clientHeight;

// Move at once even when the pane sets `scroll-behavior: smooth`: an animated
// correction would be read back as the reader scrolling, mid-animation
const jumpTo = (el: HTMLElement, top: number) => {
  if (typeof el.scrollTo === "function")
    el.scrollTo({ top, behavior: "instant" });
  else el.scrollTop = top;
};

// Elements that take no space (hidden rows, empty wrappers) hold no place
const takesSpace = (rect: DOMRect) => rect.height > 0 || rect.width > 0;

/**
 * Index of the first element whose bottom is below `edge`. Rows stack top to
 * bottom, so a binary search keeps this cheap on a log of thousands of lines
 */
const firstBelow = (rows: HTMLCollection, edge: number) => {
  let low = 0;
  let high = rows.length - 1;
  let found = -1;

  while (low <= high) {
    const mid = (low + high) >> 1;

    // A row that takes no space reports no position, so judge by the nearest
    // row before it that does
    let probe = mid;
    let rect = (rows[probe] as Element).getBoundingClientRect();
    while (!takesSpace(rect) && probe > low) {
      probe -= 1;
      rect = (rows[probe] as Element).getBoundingClientRect();
    }

    if (takesSpace(rect) && rect.bottom > edge) {
      found = probe;
      high = probe - 1;
    } else {
      low = mid + 1;
    }
  }

  return found;
};

/**
 * The first element visible at the pane's top edge, as a path from the pane's
 * direct child down to the finest element inside it that crosses the edge (a
 * row of a list, a paragraph of a long message). Restoring uses the deepest
 * element still on the page, so a re-rendered paragraph falls back to its
 * message, and a replaced message list to the bottom
 */
const findAnchor = (el: HTMLElement): AnchorPoint[] => {
  const top = el.getBoundingClientRect().top;
  const path: AnchorPoint[] = [];
  let candidates: HTMLCollection = el.children;

  for (let depth = 0; depth < MAX_ANCHOR_DEPTH; depth++) {
    const index = firstBelow(candidates, top + 1);
    if (index < 0) break;

    const found = candidates[index] as Element;
    const foundTop = found.getBoundingClientRect().top;

    path.push({ node: found, offset: foundTop - top });

    // Only an element cut by the top edge can hold a finer anchor
    if (foundTop >= top || found.children.length === 0) break;
    candidates = found.children;
  }

  return path;
};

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
const useScrollAnchor = (
  ref: RefObject<HTMLElement | null>,
  {
    threshold = 48,
    startAtBottom = true,
    follow = true,
  }: UseScrollAnchorOptions = {},
): UseScrollAnchorResult => {
  const pinnedRef = useRef(startAtBottom);
  const anchorRef = useRef<AnchorPoint[]>([]);
  const thresholdRef = useRef(threshold);
  thresholdRef.current = threshold;
  const followRef = useRef(follow);
  followRef.current = follow;

  const bound = useRef<{ el: HTMLElement; unbind: () => void } | null>(null);

  const bind = useCallback((el: HTMLElement) => {
    let size = measure(el);
    let lastInput = Number.NEGATIVE_INFINITY;
    let dragging = false;

    // Record where the reader is. Only ever called while the pane is shown
    const save = () => {
      pinnedRef.current = distanceFromBottom(el) <= thresholdRef.current;
      anchorRef.current = findAnchor(el);
      size = measure(el);
    };

    // Put the reader back after the pane or its content changed size
    const restore = () => {
      if (!isShown(el)) return;

      if (pinnedRef.current && followRef.current) {
        jumpTo(el, el.scrollHeight);
      } else {
        const point = [...anchorRef.current]
          .reverse()
          .find(({ node }) => el.contains(node));

        if (point) {
          const now =
            point.node.getBoundingClientRect().top -
            el.getBoundingClientRect().top;
          const drift = now - point.offset;
          if (Math.abs(drift) >= 1) jumpTo(el, el.scrollTop + drift);
        } else if (anchorRef.current.length && followRef.current) {
          // Everything the reader was looking at is gone (a new conversation,
          // a loading placeholder replaced), so start from the newest content
          pinnedRef.current = true;
          jumpTo(el, el.scrollHeight);
        }
      }

      save();
    };

    const onScroll = () => {
      if (!isShown(el)) return;

      const reader =
        dragging || performance.now() - lastInput < INPUT_WINDOW_MS;

      // The offset moved because the layout did (the browser clamping or
      // anchoring after a resize), not because the reader scrolled: put them
      // back instead of taking the moved offset as their new place
      if (!reader && !sameSize(size, measure(el))) {
        restore();
        return;
      }

      save();
    };

    const markInput = () => {
      lastInput = performance.now();
    };
    const onPointerDown = (event: PointerEvent) => {
      // A press on the pane itself (not its content) is its scrollbar
      if (event.target === el) dragging = true;
      markInput();
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => restore());

    resizeObserver?.observe(el);
    for (const child of el.children) resizeObserver?.observe(child);

    // Watch rows as they come and go; a removed row also changes the height
    const mutationObserver =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver((records) => {
            for (const record of records) {
              for (const node of record.addedNodes) {
                if (node instanceof Element) resizeObserver?.observe(node);
              }
              for (const node of record.removedNodes) {
                if (node instanceof Element) resizeObserver?.unobserve(node);
              }
            }
            restore();
          });

    mutationObserver?.observe(el, { childList: true });

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", markInput, { passive: true });
    el.addEventListener("touchmove", markInput, { passive: true });
    el.addEventListener("keydown", markInput);
    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    // Open on the newest content, or record the starting place
    if (isShown(el)) {
      if (pinnedRef.current) jumpTo(el, el.scrollHeight);
      save();
    }

    return () => {
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", markInput);
      el.removeEventListener("touchmove", markInput);
      el.removeEventListener("keydown", markInput);
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  // Follow the ref to whichever element it holds after each render, so a pane
  // that mounts later or is swapped for another is picked up
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (bound.current?.el === el) return;

    bound.current?.unbind();
    bound.current = el ? { el, unbind: bind(el) } : null;
  });

  useEffect(
    () => () => {
      bound.current?.unbind();
      bound.current = null;
    },
    [],
  );

  const scrollToBottom = useCallback(() => {
    pinnedRef.current = true;
    const el = ref.current;
    if (el && isShown(el)) jumpTo(el, el.scrollHeight);
  }, [ref]);

  const isPinned = useCallback(() => pinnedRef.current, []);

  return { scrollToBottom, isPinned };
};

export type { UseScrollAnchorOptions, UseScrollAnchorResult };
export { useScrollAnchor };
