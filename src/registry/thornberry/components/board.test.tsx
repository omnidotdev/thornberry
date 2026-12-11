import { afterEach, describe, expect, mock, test } from "bun:test";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useRef } from "react";

import {
  Board,
  BoardColumn,
  BoardColumnBody,
  BoardColumnEmpty,
  BoardColumnFooter,
  BoardColumnHeader,
  BoardSkeleton,
  useBoardAutoScroll,
} from "@/registry/thornberry/components/board";

import type { ReactNode } from "react";

const board = () => {
  const element = document.querySelector('[data-slot="board"]');
  if (!element) throw new Error("expected a board");
  return element as HTMLDivElement;
};

const slot = (name: string) => {
  const element = document.querySelector(`[data-slot="${name}"]`);
  if (!element) throw new Error(`expected ${name}`);
  return element as HTMLElement;
};

const isDragScrolling = () => board().hasAttribute("data-drag-scrolling");

// wait for a few animation frames to run
const frames = () => new Promise((resolve) => setTimeout(resolve, 50));

afterEach(() => {
  cleanup();
});

describe("Board", () => {
  test("renders columns with header, body, footer and empty state", () => {
    render(
      <Board>
        <BoardColumn>
          <BoardColumnHeader title="Planned" count={0} />
          <BoardColumnBody>
            <BoardColumnEmpty>Nothing here yet</BoardColumnEmpty>
          </BoardColumnBody>
          <BoardColumnFooter>
            <button type="button">Add task</button>
          </BoardColumnFooter>
        </BoardColumn>
      </Board>,
    );

    expect(screen.getByText("Planned")).toBeDefined();
    expect(screen.getByText("Nothing here yet")).toBeDefined();
    expect(screen.getByText("0")).toBeDefined();

    const footer = slot("board-column-footer");
    expect(footer.className).toContain("shrink-0");
    expect(footer.textContent).toBe("Add task");
    // footer sits after the body so it never scrolls with the cards
    expect(slot("board-column-body").nextElementSibling).toBe(footer);
  });

  describe("ref", () => {
    test("forwards an object ref and keeps drag-to-scroll working", () => {
      const ref = createRef<HTMLDivElement>();
      render(<Board ref={ref}>cards</Board>);

      expect(ref.current).toBe(board());

      fireEvent.mouseDown(board(), { button: 0, pageX: 100 });
      expect(isDragScrolling()).toBe(true);
      expect(board().style.cursor).toBe("grabbing");

      fireEvent.mouseUp(board());
      expect(isDragScrolling()).toBe(false);
    });

    test("forwards a callback ref and clears it on unmount", () => {
      const ref = mock<(node: HTMLDivElement | null) => void>();
      const { unmount } = render(<Board ref={ref}>cards</Board>);

      expect(ref).toHaveBeenCalledWith(board());

      unmount();
      expect(ref).toHaveBeenLastCalledWith(null);
    });

    test("calls a consumer mouse handler alongside drag-to-scroll", () => {
      const onMouseDown = mock();
      render(<Board onMouseDown={onMouseDown}>cards</Board>);

      fireEvent.mouseDown(board(), { button: 0 });

      expect(onMouseDown).toHaveBeenCalledTimes(1);
      expect(isDragScrolling()).toBe(true);
    });

    test("skips drag-to-scroll when the consumer prevents the mousedown", () => {
      render(<Board onMouseDown={(e) => e.preventDefault()}>cards</Board>);

      fireEvent.mouseDown(board(), { button: 0 });

      expect(isDragScrolling()).toBe(false);
    });
  });

  describe("drag-to-scroll ignore", () => {
    const renderWith = (child: ReactNode, ignore?: string) =>
      render(
        <Board dragScrollIgnore={ignore}>
          <BoardColumn>
            <BoardColumnBody>
              {child}
              <div data-testid="blank">blank area</div>
            </BoardColumnBody>
          </BoardColumn>
        </Board>,
      );

    test("starts on blank board space", () => {
      renderWith(null);

      fireEvent.mouseDown(screen.getByTestId("blank"), { button: 0 });

      expect(isDragScrolling()).toBe(true);
    });

    // each case renders the pressed element; labels name what it stands for
    const ignoredCases: [string, () => ReactNode][] = [
      ["a hello-pangea card", () => <div data-rfd-draggable-id="1">card</div>],
      [
        "a hello-pangea handle",
        () => <div data-rfd-drag-handle-draggable-id="1">card</div>,
      ],
      ["a neutral board card", () => <div data-board-card="">card</div>],
      [
        "a dnd-kit handle",
        () => (
          <div role="group" aria-roledescription="draggable">
            card
          </div>
        ),
      ],
      ["a native draggable", () => <div draggable="true">card</div>],
      ["a button", () => <button type="button">card</button>],
      ["a link", () => <a href="/task/1">card</a>],
      ["an input", () => <input aria-label="card" defaultValue="card" />],
      ["a textarea", () => <textarea aria-label="card" defaultValue="card" />],
      [
        "a select",
        () => (
          <select aria-label="card">
            <option>card</option>
          </select>
        ),
      ],
      ["a label", () => <label htmlFor="card-field">card</label>],
      [
        "an editable region",
        () => (
          <div contentEditable suppressContentEditableWarning>
            card
          </div>
        ),
      ],
      [
        "a role=button element",
        () => (
          <div role="button" tabIndex={0}>
            card
          </div>
        ),
      ],
    ];

    test.each(ignoredCases)("skips presses inside %s", (_, renderChild) => {
      renderWith(<div data-testid="target-wrapper">{renderChild()}</div>);

      const wrapper = screen.getByTestId("target-wrapper");
      const target = wrapper.firstElementChild as HTMLElement;
      // press a descendant where possible to exercise the ancestor lookup
      const pressed =
        target.firstElementChild instanceof HTMLElement
          ? target.firstElementChild
          : target;

      fireEvent.mouseDown(pressed, { button: 0 });

      expect(isDragScrolling()).toBe(false);
    });

    test("skips presses on nested content of a card", () => {
      renderWith(
        <div data-board-card="">
          <span data-testid="inner">title</span>
        </div>,
      );

      fireEvent.mouseDown(screen.getByTestId("inner"), { button: 0 });

      expect(isDragScrolling()).toBe(false);
    });

    test("honors a custom ignore selector on top of the defaults", () => {
      renderWith(
        <div data-testid="custom" className="no-scroll" />,
        ".no-scroll",
      );

      fireEvent.mouseDown(screen.getByTestId("custom"), { button: 0 });
      expect(isDragScrolling()).toBe(false);

      fireEvent.mouseDown(screen.getByTestId("blank"), { button: 0 });
      expect(isDragScrolling()).toBe(true);
    });

    test("ignores non-primary buttons", () => {
      renderWith(null);

      fireEvent.mouseDown(screen.getByTestId("blank"), { button: 2 });

      expect(isDragScrolling()).toBe(false);
    });

    test("still scrolls when the board itself sits inside an ignored element", () => {
      render(
        <div data-board-card="">
          <Board>
            <div data-testid="blank">blank area</div>
          </Board>
        </div>,
      );

      fireEvent.mouseDown(screen.getByTestId("blank"), { button: 0 });

      expect(isDragScrolling()).toBe(true);
    });

    test("does nothing when drag-to-scroll is disabled", () => {
      render(<Board enableDragScroll={false}>cards</Board>);

      fireEvent.mouseDown(board(), { button: 0 });

      expect(isDragScrolling()).toBe(false);
      expect(board().className).not.toContain("cursor-grab");
    });
  });

  describe("bounded mode", () => {
    test("stretches columns and scrolls bodies internally", () => {
      render(
        <Board bounded>
          <BoardColumn>
            <BoardColumnBody>cards</BoardColumnBody>
          </BoardColumn>
        </Board>,
      );

      expect(board().hasAttribute("data-bounded")).toBe(true);
      expect(board().className).toContain("sm:items-stretch");
      expect(board().className).toContain("sm:h-full");
      expect(slot("board-column").className).toContain("sm:min-h-0");

      const body = slot("board-column-body").className;
      expect(body).toContain("sm:flex-1");
      expect(body).toContain("sm:overflow-y-auto");
    });

    test("lets the consumer override the bounded height", () => {
      render(<Board bounded className="sm:h-96" />);

      expect(board().className).toContain("sm:h-96");
      expect(board().className).not.toContain("sm:h-full");
    });

    test("applies at every breakpoint when columns do not stack", () => {
      render(
        <Board bounded stackOnMobile={false}>
          <BoardColumn>
            <BoardColumnBody>cards</BoardColumnBody>
          </BoardColumn>
        </Board>,
      );

      const classes = board().className.split(" ");
      expect(classes).toContain("flex-row");
      expect(classes).toContain("items-stretch");
      expect(classes).toContain("h-full");
      expect(slot("board-column").className.split(" ")).toContain("w-80");

      const body = slot("board-column-body").className.split(" ");
      expect(body).toContain("flex-1");
      expect(body).toContain("overflow-y-auto");
    });

    test("keeps content-height columns by default", () => {
      render(
        <Board>
          <BoardColumn>
            <BoardColumnBody>cards</BoardColumnBody>
          </BoardColumn>
        </Board>,
      );

      expect(board().hasAttribute("data-bounded")).toBe(false);
      expect(board().className).toContain("sm:items-start");
      expect(slot("board-column-body").className).not.toContain(
        "overflow-y-auto",
      );
    });
  });
});

describe("BoardColumnHeader", () => {
  test("groups the count pill and actions at the trailing end", () => {
    render(
      <BoardColumnHeader
        title="In progress"
        count={4}
        actions={<button type="button">Add task</button>}
      />,
    );

    const trailing = slot("board-column-header-trailing");
    expect(trailing.textContent).toBe("4Add task");
    expect(trailing.lastElementChild?.textContent).toBe("Add task");
    // title stays on the leading side, apart from the trailing group
    expect(trailing.contains(screen.getByText("In progress"))).toBe(false);
    expect(slot("board-column-header").lastElementChild).toBe(trailing);
  });

  test("omits the trailing group when there is nothing to show", () => {
    render(<BoardColumnHeader title="Done" />);

    expect(
      document.querySelector('[data-slot="board-column-header-trailing"]'),
    ).toBeNull();
  });

  test("colors the dot from an inline color value", () => {
    render(<BoardColumnHeader title="Done" color="red" />);

    expect(slot("board-column-dot").style.backgroundColor).toBe("red");
  });

  test("colors the dot from a class", () => {
    render(<BoardColumnHeader title="Done" dotClassName="bg-primary" />);

    const dot = slot("board-column-dot");
    expect(dot.className).toContain("bg-primary");
    expect(dot.style.backgroundColor).toBe("");
  });

  test("falls back to the muted color without color or class", () => {
    render(<BoardColumnHeader title="Done" />);

    expect(slot("board-column-dot").getAttribute("style")).toContain(
      "--color-muted-foreground",
    );
  });

  test("replaces the dot with an icon", () => {
    render(
      <BoardColumnHeader title="Done" icon={<svg data-testid="icon" />} />,
    );

    expect(screen.getByTestId("icon")).toBeDefined();
    expect(document.querySelector('[data-slot="board-column-dot"]')).toBeNull();
  });
});

describe("BoardColumnBody", () => {
  test("highlights the body while it is the drop target", () => {
    const { rerender } = render(<BoardColumnBody>cards</BoardColumnBody>);

    const body = slot("board-column-body");
    expect(body.hasAttribute("data-drop-target")).toBe(false);
    expect(body.className).not.toContain("bg-primary/10");

    rerender(<BoardColumnBody isDropTarget>cards</BoardColumnBody>);

    expect(body.hasAttribute("data-drop-target")).toBe(true);
    expect(body.className).toContain("bg-primary/10");
    expect(body.className).toContain("ring-primary/40");
  });

  test("passes a droppable ref through", () => {
    const ref = createRef<HTMLDivElement>();
    render(<BoardColumnBody ref={ref}>cards</BoardColumnBody>);

    expect(ref.current?.dataset.slot).toBe("board-column-body");
  });
});

describe("BoardSkeleton", () => {
  test("renders the requested columns and cards as a loading status", () => {
    render(<BoardSkeleton columns={4} cardsPerColumn={2} />);

    const status = screen.getByRole("status", { name: "Loading board" });
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(
      document.querySelectorAll('[data-slot="board-column"]'),
    ).toHaveLength(4);
    expect(
      document.querySelectorAll('[data-slot="board-skeleton-card"]'),
    ).toHaveLength(8);
  });

  test("defaults to three columns and supports a custom label", () => {
    render(<BoardSkeleton label="Loading tasks" bounded />);

    expect(screen.getByRole("status", { name: "Loading tasks" })).toBeDefined();
    expect(
      document.querySelectorAll('[data-slot="board-column"]'),
    ).toHaveLength(3);
    expect(slot("board-skeleton").hasAttribute("data-bounded")).toBe(true);
  });
});

const AutoScrollBoard = ({ isDragging }: { isDragging: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  useBoardAutoScroll({
    isDragging,
    scrollContainerRef: ref,
    edgeThreshold: 100,
    maxScrollSpeed: 20,
  });
  return <Board ref={ref}>cards</Board>;
};

describe("useBoardAutoScroll", () => {
  const stubRect = (element: HTMLElement) => {
    element.getBoundingClientRect = () =>
      ({ left: 0, right: 1000, top: 0, bottom: 500 }) as DOMRect;
  };

  test("scrolls right near the right edge while dragging", async () => {
    render(<AutoScrollBoard isDragging />);
    stubRect(board());

    fireEvent.mouseMove(document, { clientX: 990 });
    await frames();

    expect(board().scrollLeft).toBeGreaterThan(0);
  });

  test("scrolls left near the left edge while dragging", async () => {
    render(<AutoScrollBoard isDragging />);
    stubRect(board());
    board().scrollLeft = 500;

    fireEvent.mouseMove(document, { clientX: 10 });
    await frames();

    expect(board().scrollLeft).toBeLessThan(500);
  });

  test("stays put in the middle or when not dragging", async () => {
    const { rerender } = render(<AutoScrollBoard isDragging />);
    stubRect(board());
    board().scrollLeft = 200;

    fireEvent.mouseMove(document, { clientX: 500 });
    await frames();
    expect(board().scrollLeft).toBe(200);

    rerender(<AutoScrollBoard isDragging={false} />);
    fireEvent.mouseMove(document, { clientX: 990 });
    await frames();
    expect(board().scrollLeft).toBe(200);
  });
});
