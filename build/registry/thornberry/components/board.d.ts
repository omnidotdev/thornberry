import type { ComponentProps, MouseEvent as ReactMouseEvent, ReactNode, RefObject } from "react";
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
declare const BOARD_DRAG_SCROLL_IGNORE: string;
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
declare const useInertialScroll: ({ friction, velocityMultiplier, minVelocity, ignore, }?: UseInertialScrollOptions) => {
    scrollContainerRef: RefObject<HTMLDivElement | null>;
    isMouseDragging: boolean;
    handleMouseDown: (e: ReactMouseEvent<HTMLDivElement>) => void;
    handleMouseUp: () => void;
    handleMouseMove: (e: ReactMouseEvent<HTMLDivElement>) => void;
    handleMouseLeave: () => void;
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
 * Auto-scroll the board sideways while a card is dragged near its left or
 * right edge. Library-agnostic: pass the drag state from hello-pangea, dnd-kit,
 * or native drag events, and the same ref given to `Board`.
 */
declare const useBoardAutoScroll: ({ isDragging, scrollContainerRef, edgeThreshold, maxScrollSpeed, }: UseBoardAutoScrollOptions) => void;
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
declare const Board: ({ ref, className, enableDragScroll, dragScrollIgnore, dragScrollOptions, bounded, stackOnMobile, onMouseDown, onMouseUp, onMouseMove, onMouseLeave, ...rest }: BoardProps) => import("react/jsx-runtime").JSX.Element;
/** A single column panel. */
declare const BoardColumn: ({ className, ...rest }: ComponentProps<"div">) => import("react/jsx-runtime").JSX.Element;
interface BoardColumnHeaderProps extends Omit<ComponentProps<"div">, "title" | "color"> {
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
declare const BoardColumnHeader: ({ title, color, dotClassName, icon, count, actions, className, children, ...rest }: BoardColumnHeaderProps) => import("react/jsx-runtime").JSX.Element;
interface BoardColumnBodyProps extends ComponentProps<"div"> {
    /** Highlight the body as the current drop target of a dragged card. */
    isDropTarget?: boolean;
}
/**
 * Column body: holds the cards (or an empty state). Pass a drag-and-drop
 * library's droppable ref and props straight through.
 */
declare const BoardColumnBody: ({ isDropTarget, className, ...rest }: BoardColumnBodyProps) => import("react/jsx-runtime").JSX.Element;
/** Column footer below the body, e.g. a quick-add control. Never scrolls away. */
declare const BoardColumnFooter: ({ className, ...rest }: ComponentProps<"div">) => import("react/jsx-runtime").JSX.Element;
/** Empty-state placeholder for a column with no items. */
declare const BoardColumnEmpty: ({ className, ...rest }: ComponentProps<"p">) => import("react/jsx-runtime").JSX.Element;
interface BoardSkeletonProps extends Omit<BoardProps, "children" | "enableDragScroll"> {
    /** Number of placeholder columns (default 3). */
    columns?: number;
    /** Placeholder cards per column (default 3). */
    cardsPerColumn?: number;
    /** Accessible label announced while loading (default "Loading board"). */
    label?: string;
}
/** Loading placeholder shaped like a board, for use while columns load. */
declare const BoardSkeleton: ({ columns, cardsPerColumn, label, ...rest }: BoardSkeletonProps) => import("react/jsx-runtime").JSX.Element;
export type { BoardColumnBodyProps, BoardColumnHeaderProps, BoardProps, BoardSkeletonProps, UseBoardAutoScrollOptions, UseInertialScrollOptions, };
export { BOARD_DRAG_SCROLL_IGNORE, Board, BoardColumn, BoardColumnBody, BoardColumnEmpty, BoardColumnFooter, BoardColumnHeader, BoardSkeleton, useBoardAutoScroll, useInertialScroll, };
