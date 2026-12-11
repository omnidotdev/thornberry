import {
  Skeleton2
} from "../../../chunks/ai-describe-panel-htat80e9.js";
import {
  cn
} from "../../../chunks/ai-describe-panel-81fr4sax.js";

// src/registry/thornberry/components/board.tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var BOARD_DRAG_SCROLL_IGNORE = [
  "[data-board-card]",
  "[data-rfd-draggable-id]",
  "[data-rfd-drag-handle-draggable-id]",
  "[aria-roledescription='draggable']",
  "[draggable='true']",
  "button",
  "a",
  "input",
  "textarea",
  "select",
  "label",
  "[contenteditable]:not([contenteditable='false'])",
  "[role='button']"
].join(", ");
var isDragScrollIgnored = (target, container, extraSelector) => {
  if (!(target instanceof Element))
    return false;
  const selector = extraSelector ? `${BOARD_DRAG_SCROLL_IGNORE}, ${extraSelector}` : BOARD_DRAG_SCROLL_IGNORE;
  const match = target.closest(selector);
  return match !== null && match !== container && container.contains(match);
};
var useInertialScroll = ({
  friction = 0.87,
  velocityMultiplier = 1.3,
  minVelocity = 0.5,
  ignore
} = {}) => {
  const scrollContainerRef = useRef(null);
  const [isMouseDragging, setIsMouseDragging] = useState(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const animationFrameRef = useRef(null);
  const stopInertia = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);
  const startInertia = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container)
      return;
    const animate = () => {
      if (Math.abs(velocityRef.current) < minVelocity) {
        velocityRef.current = 0;
        animationFrameRef.current = null;
        return;
      }
      container.scrollLeft -= velocityRef.current;
      velocityRef.current *= friction;
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [friction, minVelocity]);
  const handleMouseDown = useCallback((e) => {
    if (e.button !== 0)
      return;
    const container = scrollContainerRef.current;
    if (!container)
      return;
    if (isDragScrollIgnored(e.target, container, ignore))
      return;
    stopInertia();
    setIsMouseDragging(true);
    startXRef.current = e.pageX - container.offsetLeft;
    scrollLeftStartRef.current = container.scrollLeft;
    lastXRef.current = e.pageX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    container.style.cursor = "grabbing";
  }, [ignore, stopInertia]);
  const endDrag = useCallback(() => {
    if (!isMouseDragging)
      return;
    setIsMouseDragging(false);
    const container = scrollContainerRef.current;
    if (container)
      container.style.cursor = "";
    if (Math.abs(velocityRef.current) > minVelocity)
      startInertia();
  }, [isMouseDragging, minVelocity, startInertia]);
  const handleMouseMove = useCallback((e) => {
    if (!isMouseDragging)
      return;
    e.preventDefault();
    const container = scrollContainerRef.current;
    if (!container)
      return;
    const currentTime = performance.now();
    const deltaTime = currentTime - lastTimeRef.current;
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startXRef.current) * velocityMultiplier;
    container.scrollLeft = scrollLeftStartRef.current - walk;
    if (deltaTime > 0) {
      velocityRef.current = (e.pageX - lastXRef.current) / deltaTime * 16;
    }
    lastXRef.current = e.pageX;
    lastTimeRef.current = currentTime;
  }, [isMouseDragging, velocityMultiplier]);
  useEffect(() => stopInertia, [stopInertia]);
  return {
    scrollContainerRef,
    isMouseDragging,
    handleMouseDown,
    handleMouseUp: endDrag,
    handleMouseMove,
    handleMouseLeave: endDrag
  };
};
var edgeScrollSpeed = (clientX, left, right, threshold, max) => {
  if (threshold <= 0)
    return 0;
  const ramp = (distanceFromEdge) => {
    const intensity = Math.min(1, 1 - distanceFromEdge / threshold);
    return max * intensity ** 2;
  };
  if (clientX < left + threshold)
    return -ramp(clientX - left);
  if (clientX > right - threshold)
    return ramp(right - clientX);
  return 0;
};
var useBoardAutoScroll = ({
  isDragging,
  scrollContainerRef,
  edgeThreshold = 150,
  maxScrollSpeed = 25
}) => {
  useEffect(() => {
    if (!isDragging)
      return;
    let animationFrameId = 0;
    let scrollSpeed = 0;
    const updateScrollSpeed = (clientX) => {
      const container = scrollContainerRef.current;
      if (!container)
        return;
      const rect = container.getBoundingClientRect();
      scrollSpeed = edgeScrollSpeed(clientX, rect.left, rect.right, edgeThreshold, maxScrollSpeed);
    };
    const handlePointerMove = (e) => updateScrollSpeed(e.clientX);
    const handleTouchMove = (e) => {
      const touch = e.touches[0];
      if (touch)
        updateScrollSpeed(touch.clientX);
    };
    const handleDragOver = (e) => updateScrollSpeed(e.clientX);
    const scrollStep = () => {
      const container = scrollContainerRef.current;
      if (container && scrollSpeed !== 0)
        container.scrollLeft += scrollSpeed;
      animationFrameId = requestAnimationFrame(scrollStep);
    };
    document.addEventListener("mousemove", handlePointerMove);
    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("dragover", handleDragOver);
    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    animationFrameId = requestAnimationFrame(scrollStep);
    return () => {
      document.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("touchmove", handleTouchMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDragging, scrollContainerRef, edgeThreshold, maxScrollSpeed]);
};
var useComposedRef = (internal, external) => useCallback((node) => {
  internal.current = node;
  if (typeof external === "function") {
    const cleanup = external(node);
    return () => {
      internal.current = null;
      if (typeof cleanup === "function")
        cleanup();
      else
        external(null);
    };
  }
  if (external)
    external.current = node;
  return () => {
    internal.current = null;
    if (external)
      external.current = null;
  };
}, [internal, external]);
var BoardLayoutContext = createContext({
  bounded: false,
  stackOnMobile: true
});
var surfaceLayout = {
  stacked: "flex-col sm:flex-row sm:items-start sm:overflow-x-auto",
  stackedBounded: "flex-col sm:h-full sm:flex-row sm:items-stretch sm:overflow-x-auto",
  row: "flex-row items-start overflow-x-auto",
  rowBounded: "h-full flex-row items-stretch overflow-x-auto"
};
var layoutKey = ({ bounded, stackOnMobile }) => stackOnMobile ? bounded ? "stackedBounded" : "stacked" : bounded ? "rowBounded" : "row";
var Board = ({
  ref,
  className,
  enableDragScroll = true,
  dragScrollIgnore,
  dragScrollOptions,
  bounded = false,
  stackOnMobile = true,
  onMouseDown,
  onMouseUp,
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const {
    scrollContainerRef,
    isMouseDragging,
    handleMouseDown,
    handleMouseUp,
    handleMouseMove
  } = useInertialScroll({ ...dragScrollOptions, ignore: dragScrollIgnore });
  const composedRef = useComposedRef(scrollContainerRef, ref);
  const layout = useMemo(() => ({ bounded, stackOnMobile }), [bounded, stackOnMobile]);
  const withDragScroll = (own, consumer, { respectPrevented = false } = {}) => (e) => {
    consumer?.(e);
    if (!enableDragScroll)
      return;
    if (respectPrevented && e.defaultPrevented)
      return;
    own(e);
  };
  return /* @__PURE__ */ jsx(BoardLayoutContext.Provider, {
    value: layout,
    children: /* @__PURE__ */ jsx("div", {
      ref: composedRef,
      "data-slot": "board",
      "data-bounded": bounded || undefined,
      "data-drag-scrolling": isMouseDragging || undefined,
      className: cn("-mx-1 flex gap-4 px-1 pb-4", surfaceLayout[layoutKey(layout)], enableDragScroll && (stackOnMobile ? "sm:cursor-grab sm:select-none" : "cursor-grab select-none"), className),
      onMouseDown: withDragScroll(handleMouseDown, onMouseDown, {
        respectPrevented: true
      }),
      onMouseUp: withDragScroll(handleMouseUp, onMouseUp),
      onMouseMove: withDragScroll(handleMouseMove, onMouseMove),
      onMouseLeave: withDragScroll(handleMouseUp, onMouseLeave),
      ...rest
    })
  });
};
var BoardColumn = ({ className, ...rest }) => {
  const { bounded, stackOnMobile } = useContext(BoardLayoutContext);
  return /* @__PURE__ */ jsx("div", {
    "data-slot": "board-column",
    className: cn("flex flex-col rounded-xl border bg-muted/40", stackOnMobile ? "w-full sm:w-80 sm:shrink-0" : "w-80 shrink-0", bounded && (stackOnMobile ? "sm:min-h-0" : "min-h-0"), className),
    ...rest
  });
};
var BoardColumnHeader = ({
  title,
  color,
  dotClassName,
  icon,
  count,
  actions,
  className,
  children,
  ...rest
}) => {
  const hasTrailing = count != null || actions != null || children != null;
  return /* @__PURE__ */ jsxs("div", {
    "data-slot": "board-column-header",
    className: cn("flex items-center justify-between gap-2 px-3 py-2.5", className),
    ...rest,
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "flex min-w-0 flex-1 items-center gap-2",
        children: [
          icon ?? /* @__PURE__ */ jsx("span", {
            "data-slot": "board-column-dot",
            "aria-hidden": "true",
            className: cn("size-2.5 shrink-0 rounded-full", dotClassName),
            style: color ? { backgroundColor: color } : dotClassName ? undefined : { backgroundColor: "var(--color-muted-foreground)" }
          }),
          /* @__PURE__ */ jsx("span", {
            className: "text-foreground truncate text-sm font-semibold",
            children: title
          })
        ]
      }),
      hasTrailing && /* @__PURE__ */ jsxs("div", {
        "data-slot": "board-column-header-trailing",
        className: "flex shrink-0 items-center gap-1",
        children: [
          count != null && /* @__PURE__ */ jsx("span", {
            className: "bg-card text-muted-foreground shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
            children: count
          }),
          actions,
          children
        ]
      })
    ]
  });
};
var BoardColumnBody = ({
  isDropTarget = false,
  className,
  ...rest
}) => {
  const { bounded, stackOnMobile } = useContext(BoardLayoutContext);
  return /* @__PURE__ */ jsx("div", {
    "data-slot": "board-column-body",
    "data-drop-target": isDropTarget || undefined,
    className: cn("flex flex-col gap-2 rounded-lg px-2 pb-2 transition-colors", bounded && (stackOnMobile ? "sm:min-h-0 sm:flex-1 sm:overflow-y-auto" : "min-h-0 flex-1 overflow-y-auto"), isDropTarget && "bg-primary/10 ring-1 ring-primary/40 ring-inset", className),
    ...rest
  });
};
var BoardColumnFooter = ({ className, ...rest }) => /* @__PURE__ */ jsx("div", {
  "data-slot": "board-column-footer",
  className: cn("shrink-0 px-2 pb-2", className),
  ...rest
});
var BoardColumnEmpty = ({ className, ...rest }) => /* @__PURE__ */ jsx("p", {
  className: cn("rounded-lg border border-dashed px-3 py-8 text-center text-muted-foreground text-xs", className),
  ...rest
});
var skeletonCardHeights = ["h-24", "h-16", "h-20"];
var BoardSkeleton = ({
  columns = 3,
  cardsPerColumn = 3,
  label = "Loading board",
  ...rest
}) => /* @__PURE__ */ jsx(Board, {
  role: "status",
  "aria-label": label,
  "aria-busy": "true",
  enableDragScroll: false,
  "data-slot": "board-skeleton",
  ...rest,
  children: Array.from({ length: columns }, (_, column) => /* @__PURE__ */ jsxs(BoardColumn, {
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "flex items-center justify-between gap-2 px-3 py-2.5",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "flex items-center gap-2",
            children: [
              /* @__PURE__ */ jsx(Skeleton2, {
                className: "size-2.5 rounded-full"
              }),
              /* @__PURE__ */ jsx(Skeleton2, {
                className: "h-4 w-24"
              })
            ]
          }),
          /* @__PURE__ */ jsx(Skeleton2, {
            className: "h-5 w-6 rounded-full"
          })
        ]
      }),
      /* @__PURE__ */ jsx(BoardColumnBody, {
        children: Array.from({ length: cardsPerColumn }, (_, card) => /* @__PURE__ */ jsx(Skeleton2, {
          "data-slot": "board-skeleton-card",
          className: cn("w-full shrink-0 rounded-lg", skeletonCardHeights[(column + card) % 3])
        }, card))
      })
    ]
  }, column))
});
export {
  BOARD_DRAG_SCROLL_IGNORE,
  Board,
  BoardColumn,
  BoardColumnBody,
  BoardColumnEmpty,
  BoardColumnFooter,
  BoardColumnHeader,
  BoardSkeleton,
  useBoardAutoScroll,
  useInertialScroll
};
