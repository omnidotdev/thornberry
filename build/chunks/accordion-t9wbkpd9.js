// src/registry/thornberry/components/use-scroll-anchor.tsx
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
var INPUT_WINDOW_MS = 300;
var MAX_ANCHOR_DEPTH = 4;
var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var measure = (el) => ({
  scrollHeight: el.scrollHeight,
  clientHeight: el.clientHeight,
  clientWidth: el.clientWidth
});
var sameSize = (a, b) => a.scrollHeight === b.scrollHeight && a.clientHeight === b.clientHeight && a.clientWidth === b.clientWidth;
var isShown = (el) => el.isConnected && el.clientHeight > 0 && el.getClientRects().length > 0;
var distanceFromBottom = (el) => el.scrollHeight - el.scrollTop - el.clientHeight;
var findAnchor = (el) => {
  const top = el.getBoundingClientRect().top;
  const path = [];
  let candidates = el.children;
  for (let depth = 0;depth < MAX_ANCHOR_DEPTH; depth++) {
    let found = null;
    let foundTop = 0;
    for (const child of candidates) {
      const rect = child.getBoundingClientRect();
      if (rect.height === 0 && rect.width === 0)
        continue;
      if (rect.bottom > top + 1) {
        found = child;
        foundTop = rect.top;
        break;
      }
    }
    if (!found)
      break;
    path.push({ node: found, offset: foundTop - top });
    if (foundTop >= top || found.children.length === 0)
      break;
    candidates = found.children;
  }
  return path;
};
var useScrollAnchor2 = (ref, {
  threshold = 48,
  startAtBottom = true,
  follow = true
} = {}) => {
  const pinnedRef = useRef(startAtBottom);
  const anchorRef = useRef([]);
  const thresholdRef = useRef(threshold);
  thresholdRef.current = threshold;
  const followRef = useRef(follow);
  followRef.current = follow;
  const bound = useRef(null);
  const bind = useCallback((el) => {
    let size = measure(el);
    let lastInput = Number.NEGATIVE_INFINITY;
    let dragging = false;
    const save = () => {
      pinnedRef.current = distanceFromBottom(el) <= thresholdRef.current;
      anchorRef.current = findAnchor(el);
      size = measure(el);
    };
    const restore = () => {
      if (!isShown(el))
        return;
      if (pinnedRef.current && followRef.current) {
        el.scrollTop = el.scrollHeight;
      } else {
        const point = [...anchorRef.current].reverse().find(({ node }) => el.contains(node));
        if (point) {
          const now = point.node.getBoundingClientRect().top - el.getBoundingClientRect().top;
          const drift = now - point.offset;
          if (Math.abs(drift) >= 1)
            el.scrollTop += drift;
        } else if (anchorRef.current.length && followRef.current) {
          pinnedRef.current = true;
          el.scrollTop = el.scrollHeight;
        }
      }
      save();
    };
    const onScroll = () => {
      if (!isShown(el))
        return;
      const reader = dragging || performance.now() - lastInput < INPUT_WINDOW_MS;
      if (!reader && !sameSize(size, measure(el))) {
        restore();
        return;
      }
      save();
    };
    const markInput = () => {
      lastInput = performance.now();
    };
    const onPointerDown = (event) => {
      if (event.target === el)
        dragging = true;
      markInput();
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => restore());
    resizeObserver?.observe(el);
    for (const child of el.children)
      resizeObserver?.observe(child);
    const mutationObserver = typeof MutationObserver === "undefined" ? null : new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element)
            resizeObserver?.observe(node);
        }
        for (const node of record.removedNodes) {
          if (node instanceof Element)
            resizeObserver?.unobserve(node);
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
    if (isShown(el)) {
      if (pinnedRef.current)
        el.scrollTop = el.scrollHeight;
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
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (bound.current?.el === el)
      return;
    bound.current?.unbind();
    bound.current = el ? { el, unbind: bind(el) } : null;
  });
  useEffect(() => () => {
    bound.current?.unbind();
    bound.current = null;
  }, []);
  const scrollToBottom = useCallback(() => {
    pinnedRef.current = true;
    const el = ref.current;
    if (el && isShown(el))
      el.scrollTop = el.scrollHeight;
  }, [ref]);
  const isPinned = useCallback(() => pinnedRef.current, []);
  return { scrollToBottom, isPinned };
};
export { useScrollAnchor2 };
