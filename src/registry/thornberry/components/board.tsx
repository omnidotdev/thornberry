import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/registry/thornberry/components/skeleton";

import type {
  ComponentProps,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  Ref,
  RefCallback,
  RefObject,
} from "react";

/**
 * Presentational kanban/board primitives. A drag-agnostic shell shared across
 * apps: consumers render their own data (e.g. feedback posts grouped by status,
 * or tasks grouped by column) and layer interactivity (drag-and-drop) on top via
 * the slots. Keeps board layout/styling, the momentum drag-to-scroll UX, and
 * edge auto-scroll while dragging a card in one place instead of each app
 * rebuilding them.
 */

/**
 * Elements that never start a drag-to-scroll: draggable cards from any
 * drag-and-drop library (hello-pangea/react-beautiful-dnd, dnd-kit, native
 * HTML5 drag, or the neutral `data-board-card` marker) and interactive
 * controls, so pressing them keeps their own behavior.
 */
const BOARD_DRAG_SCROLL_IGNORE = [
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
  "[role='button']",
].join(", ");

/**
 * Whether a pointer press on `target` should be left alone instead of starting
 * a drag-to-scroll. Only matches inside `container`, so a board nested in, say,
 * a draggable panel still scrolls.
 */
const isDragScrollIgnored = (
  target: EventTarget | null,
  container: HTMLElement,
  extraSelector?: string,
) => {
  if (!(target instanceof Element)) return false;

  const selector = extraSelector
    ? `${BOARD_DRAG_SCROLL_IGNORE}, ${extraSelector}`
    : BOARD_DRAG_SCROLL_IGNORE;
  const match = target.closest(selector);

  return match !== null && match !== container && container.contains(match);
};

interface UseInertialScrollOptions {
  /** Friction coefficient for deceleration (0-1, lower = more friction). */
  friction?: number;
  /** Velocity multiplier during drag. */
  velocityMultiplier?: number;
  /** Minimum velocity threshold to stop animation. */
  minVelocity?: number;
  /**
   * Extra CSS selector whose matches never start a drag-to-scroll, on top of
   * the built-in card and interactive-element defaults.
   */
  ignore?: string;
}

/**
 * Inertial (momentum-based) drag-to-scroll for the horizontal board surface,
 * with smooth deceleration after release. Skips dragging when the pointer starts
 * on a draggable card or an interactive element, so it composes with card
 * drag-and-drop, buttons, links, and inputs.
 */
const useInertialScroll = ({
  friction = 0.87,
  velocityMultiplier = 1.3,
  minVelocity = 0.5,
  ignore,
}: UseInertialScrollOptions = {}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isMouseDragging, setIsMouseDragging] = useState(false);

  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);

  const stopInertia = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const startInertia = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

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

  const handleMouseDown = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      // primary button only, so context menus and middle-click keep working
      if (e.button !== 0) return;

      const container = scrollContainerRef.current;
      if (!container) return;

      // do not hijack card drag-and-drop or clicks on controls
      if (isDragScrollIgnored(e.target, container, ignore)) return;

      stopInertia();
      setIsMouseDragging(true);
      startXRef.current = e.pageX - container.offsetLeft;
      scrollLeftStartRef.current = container.scrollLeft;
      lastXRef.current = e.pageX;
      lastTimeRef.current = performance.now();
      velocityRef.current = 0;
      container.style.cursor = "grabbing";
    },
    [ignore, stopInertia],
  );

  const endDrag = useCallback(() => {
    if (!isMouseDragging) return;
    setIsMouseDragging(false);
    const container = scrollContainerRef.current;
    if (container) container.style.cursor = "";
    if (Math.abs(velocityRef.current) > minVelocity) startInertia();
  }, [isMouseDragging, minVelocity, startInertia]);

  const handleMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      if (!isMouseDragging) return;
      e.preventDefault();

      const container = scrollContainerRef.current;
      if (!container) return;

      const currentTime = performance.now();
      const deltaTime = currentTime - lastTimeRef.current;
      const x = e.pageX - container.offsetLeft;
      const walk = (x - startXRef.current) * velocityMultiplier;
      container.scrollLeft = scrollLeftStartRef.current - walk;

      if (deltaTime > 0) {
        velocityRef.current = ((e.pageX - lastXRef.current) / deltaTime) * 16;
      }
      lastXRef.current = e.pageX;
      lastTimeRef.current = currentTime;
    },
    [isMouseDragging, velocityMultiplier],
  );

  useEffect(() => stopInertia, [stopInertia]);

  return {
    scrollContainerRef,
    isMouseDragging,
    handleMouseDown,
    handleMouseUp: endDrag,
    handleMouseMove,
    handleMouseLeave: endDrag,
  };
};

interface UseBoardAutoScrollOptions {
  /** Whether a card drag is in progress (from any drag-and-drop library). */
  isDragging: boolean;
  /** The horizontally scrolling element, e.g. the ref passed to `Board`. */
  scrollContainerRef: RefObject<HTMLElement | null>;
  /** Distance in pixels from an edge where scrolling starts (default 150). */
  edgeThreshold?: number;
  /** Maximum scroll speed in pixels per frame (default 25). */
  maxScrollSpeed?: number;
}

/**
 * Scroll speed for a pointer at `clientX` within `[left, right]`: zero in the
 * middle, ramping quadratically up to `max` at (and past) either edge.
 */
const edgeScrollSpeed = (
  clientX: number,
  left: number,
  right: number,
  threshold: number,
  max: number,
) => {
  if (threshold <= 0) return 0;

  const ramp = (distanceFromEdge: number) => {
    const intensity = Math.min(1, 1 - distanceFromEdge / threshold);
    return max * intensity ** 2;
  };

  if (clientX < left + threshold) return -ramp(clientX - left);
  if (clientX > right - threshold) return ramp(right - clientX);
  return 0;
};

/**
 * Auto-scroll the board sideways while a card is dragged near its left or
 * right edge. Library-agnostic: pass the drag state from hello-pangea, dnd-kit,
 * or native drag events, and the same ref given to `Board`.
 */
const useBoardAutoScroll = ({
  isDragging,
  scrollContainerRef,
  edgeThreshold = 150,
  maxScrollSpeed = 25,
}: UseBoardAutoScrollOptions): void => {
  useEffect(() => {
    if (!isDragging) return;

    let animationFrameId = 0;
    let scrollSpeed = 0;

    const updateScrollSpeed = (clientX: number) => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      scrollSpeed = edgeScrollSpeed(
        clientX,
        rect.left,
        rect.right,
        edgeThreshold,
        maxScrollSpeed,
      );
    };

    // mouse and pointer both, since libraries differ in which they drive
    const handlePointerMove = (e: MouseEvent) => updateScrollSpeed(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updateScrollSpeed(touch.clientX);
    };
    const handleDragOver = (e: DragEvent) => updateScrollSpeed(e.clientX);

    const scrollStep = () => {
      const container = scrollContainerRef.current;
      if (container && scrollSpeed !== 0) container.scrollLeft += scrollSpeed;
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

/**
 * Point both the board's internal scroll ref and a consumer ref (object or
 * callback, React 19 cleanup-aware) at the same element.
 */
const useComposedRef = <T,>(
  internal: RefObject<T | null>,
  external: Ref<T> | undefined,
): RefCallback<T> =>
  useCallback(
    (node: T | null) => {
      internal.current = node;

      if (typeof external === "function") {
        const cleanup = external(node);
        return () => {
          internal.current = null;
          if (typeof cleanup === "function") cleanup();
          else external(null);
        };
      }

      if (external) external.current = node;
      return () => {
        internal.current = null;
        if (external) external.current = null;
      };
    },
    [internal, external],
  );

interface BoardLayout {
  bounded: boolean;
  stackOnMobile: boolean;
}

const BoardLayoutContext = createContext<BoardLayout>({
  bounded: false,
  stackOnMobile: true,
});

// full class strings per layout so Tailwind can see every utility
const surfaceLayout = {
  stacked: "flex-col sm:flex-row sm:items-start sm:overflow-x-auto",
  stackedBounded:
    "flex-col sm:h-full sm:flex-row sm:items-stretch sm:overflow-x-auto",
  row: "flex-row items-start overflow-x-auto",
  rowBounded: "h-full flex-row items-stretch overflow-x-auto",
} as const;

const layoutKey = ({ bounded, stackOnMobile }: BoardLayout) =>
  stackOnMobile
    ? bounded
      ? "stackedBounded"
      : "stacked"
    : bounded
      ? "rowBounded"
      : "row";

interface BoardProps extends ComponentProps<"div"> {
  /** Enable momentum drag-to-scroll on the horizontal surface (default true). */
  enableDragScroll?: boolean;
  /**
   * Extra CSS selector whose matches never start a drag-to-scroll. Cards
   * (`[data-board-card]`, hello-pangea and dnd-kit draggables, native
   * `draggable`) and interactive elements are always ignored.
   */
  dragScrollIgnore?: string;
  /** Momentum tuning for drag-to-scroll. */
  dragScrollOptions?: Omit<UseInertialScrollOptions, "ignore">;
  /**
   * Fixed-height mode: the board fills its height (`h-full`, override via
   * `className`), columns stretch to equal height, and each `BoardColumnBody`
   * scrolls internally. Applies wherever the board lays out horizontally.
   */
  bounded?: boolean;
  /** Stack columns vertically below the `sm` breakpoint (default true). */
  stackOnMobile?: boolean;
}

/**
 * Horizontal board surface: columns scroll sideways on desktop, stack on mobile
 * (unless `stackOnMobile` is false). Accepts a `ref` to the scroll container,
 * e.g. for `useBoardAutoScroll`, alongside its own drag-to-scroll.
 */
const Board = ({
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
}: BoardProps) => {
  const {
    scrollContainerRef,
    isMouseDragging,
    handleMouseDown,
    handleMouseUp,
    handleMouseMove,
  } = useInertialScroll({ ...dragScrollOptions, ignore: dragScrollIgnore });

  const composedRef = useComposedRef(scrollContainerRef, ref);

  const layout = useMemo(
    () => ({ bounded, stackOnMobile }),
    [bounded, stackOnMobile],
  );

  // run the consumer's handler first; a prevented mousedown skips the drag,
  // but ending a drag always runs so it can never get stuck
  const withDragScroll =
    (
      own: (e: ReactMouseEvent<HTMLDivElement>) => void,
      consumer?: (e: ReactMouseEvent<HTMLDivElement>) => void,
      { respectPrevented = false } = {},
    ) =>
    (e: ReactMouseEvent<HTMLDivElement>) => {
      consumer?.(e);
      if (!enableDragScroll) return;
      if (respectPrevented && e.defaultPrevented) return;
      own(e);
    };

  return (
    <BoardLayoutContext.Provider value={layout}>
      <div
        ref={composedRef}
        data-slot="board"
        data-bounded={bounded || undefined}
        data-drag-scrolling={isMouseDragging || undefined}
        className={cn(
          "-mx-1 flex gap-4 px-1 pb-4",
          surfaceLayout[layoutKey(layout)],
          enableDragScroll &&
            (stackOnMobile
              ? "sm:cursor-grab sm:select-none"
              : "cursor-grab select-none"),
          className,
        )}
        onMouseDown={withDragScroll(handleMouseDown, onMouseDown, {
          respectPrevented: true,
        })}
        onMouseUp={withDragScroll(handleMouseUp, onMouseUp)}
        onMouseMove={withDragScroll(handleMouseMove, onMouseMove)}
        onMouseLeave={withDragScroll(handleMouseUp, onMouseLeave)}
        {...rest}
      />
    </BoardLayoutContext.Provider>
  );
};

/** A single column panel. */
const BoardColumn = ({ className, ...rest }: ComponentProps<"div">) => {
  const { bounded, stackOnMobile } = useContext(BoardLayoutContext);

  return (
    <div
      data-slot="board-column"
      className={cn(
        "flex flex-col rounded-xl border bg-muted/40",
        stackOnMobile ? "w-full sm:w-80 sm:shrink-0" : "w-80 shrink-0",
        bounded && (stackOnMobile ? "sm:min-h-0" : "min-h-0"),
        className,
      )}
      {...rest}
    />
  );
};

interface BoardColumnHeaderProps
  extends Omit<ComponentProps<"div">, "title" | "color"> {
  /** Column title. */
  title: ReactNode;
  /**
   * Dot color as a CSS value (hex/token); takes precedence over
   * `dotClassName`. Ignored when `icon` is provided.
   */
  color?: string | null;
  /** Classes for the dot, e.g. a token utility like `bg-primary`. */
  dotClassName?: string;
  /** Leading icon, replacing the color dot. */
  icon?: ReactNode;
  /** Item count shown as a trailing pill. */
  count?: number;
  /** Trailing controls (e.g. add or menu buttons) after the count pill. */
  actions?: ReactNode;
}

/**
 * Column header: a color dot (or icon) and truncated title on the left; the
 * count pill and any `actions` (then `children`) grouped on the right.
 */
const BoardColumnHeader = ({
  title,
  color,
  dotClassName,
  icon,
  count,
  actions,
  className,
  children,
  ...rest
}: BoardColumnHeaderProps) => {
  const hasTrailing = count != null || actions != null || children != null;

  return (
    <div
      data-slot="board-column-header"
      className={cn(
        "flex items-center justify-between gap-2 px-3 py-2.5",
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {icon ?? (
          <span
            data-slot="board-column-dot"
            aria-hidden="true"
            className={cn("size-2.5 shrink-0 rounded-full", dotClassName)}
            style={
              color
                ? { backgroundColor: color }
                : dotClassName
                  ? undefined
                  : { backgroundColor: "var(--color-muted-foreground)" }
            }
          />
        )}
        <span className="text-foreground truncate text-sm font-semibold">
          {title}
        </span>
      </div>

      {hasTrailing && (
        <div
          data-slot="board-column-header-trailing"
          className="flex shrink-0 items-center gap-1"
        >
          {count != null && (
            <span className="bg-card text-muted-foreground shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums">
              {count}
            </span>
          )}
          {actions}
          {children}
        </div>
      )}
    </div>
  );
};

interface BoardColumnBodyProps extends ComponentProps<"div"> {
  /** Highlight the body as the current drop target of a dragged card. */
  isDropTarget?: boolean;
}

/**
 * Column body: holds the cards (or an empty state). Pass a drag-and-drop
 * library's droppable ref and props straight through.
 */
const BoardColumnBody = ({
  isDropTarget = false,
  className,
  ...rest
}: BoardColumnBodyProps) => {
  const { bounded, stackOnMobile } = useContext(BoardLayoutContext);

  return (
    <div
      data-slot="board-column-body"
      data-drop-target={isDropTarget || undefined}
      className={cn(
        "flex flex-col gap-2 rounded-lg px-2 pb-2 transition-colors",
        bounded &&
          (stackOnMobile
            ? "sm:min-h-0 sm:flex-1 sm:overflow-y-auto"
            : "min-h-0 flex-1 overflow-y-auto"),
        isDropTarget && "bg-primary/10 ring-1 ring-primary/40 ring-inset",
        className,
      )}
      {...rest}
    />
  );
};

/** Column footer below the body, e.g. a quick-add control. Never scrolls away. */
const BoardColumnFooter = ({ className, ...rest }: ComponentProps<"div">) => (
  <div
    data-slot="board-column-footer"
    className={cn("shrink-0 px-2 pb-2", className)}
    {...rest}
  />
);

/** Empty-state placeholder for a column with no items. */
const BoardColumnEmpty = ({ className, ...rest }: ComponentProps<"p">) => (
  <p
    className={cn(
      "rounded-lg border border-dashed px-3 py-8 text-center text-muted-foreground text-xs",
      className,
    )}
    {...rest}
  />
);

interface BoardSkeletonProps
  extends Omit<BoardProps, "children" | "enableDragScroll"> {
  /** Number of placeholder columns (default 3). */
  columns?: number;
  /** Placeholder cards per column (default 3). */
  cardsPerColumn?: number;
  /** Accessible label announced while loading (default "Loading board"). */
  label?: string;
}

// varied card heights read more like real content than a uniform grid
const skeletonCardHeights = ["h-24", "h-16", "h-20"] as const;

/** Loading placeholder shaped like a board, for use while columns load. */
const BoardSkeleton = ({
  columns = 3,
  cardsPerColumn = 3,
  label = "Loading board",
  ...rest
}: BoardSkeletonProps) => (
  <Board
    role="status"
    aria-label={label}
    aria-busy="true"
    enableDragScroll={false}
    data-slot="board-skeleton"
    {...rest}
  >
    {Array.from({ length: columns }, (_, column) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders never reorder
      <BoardColumn key={column} aria-hidden="true">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-2.5 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-5 w-6 rounded-full" />
        </div>
        <BoardColumnBody>
          {Array.from({ length: cardsPerColumn }, (_, card) => (
            <Skeleton
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders never reorder
              key={card}
              data-slot="board-skeleton-card"
              className={cn(
                "w-full shrink-0 rounded-lg",
                skeletonCardHeights[(column + card) % 3],
              )}
            />
          ))}
        </BoardColumnBody>
      </BoardColumn>
    ))}
  </Board>
);

export type {
  BoardColumnBodyProps,
  BoardColumnHeaderProps,
  BoardProps,
  BoardSkeletonProps,
  UseBoardAutoScrollOptions,
  UseInertialScrollOptions,
};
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
  useInertialScroll,
};
