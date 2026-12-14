import { afterEach, beforeEach, describe, expect, test } from "bun:test";

import { act, cleanup, renderHook } from "@testing-library/react";

import { useScrollAnchor } from "@/registry/thornberry/components/use-scroll-anchor";

// happy-dom does not lay out, so each test drives a small layout model: rows
// stacked top to bottom with set heights inside a pane of a set size, and a
// ResizeObserver the test fires by hand, the way a browser fires it after a
// window resize or a reflow
const observers = new Set<{ fire: () => void }>();
const OriginalResizeObserver = globalThis.ResizeObserver;
const originalRect = Element.prototype.getBoundingClientRect;

class FakeResizeObserver {
  callback: () => void;
  self: { fire: () => void };

  constructor(callback: () => void) {
    this.callback = callback;
    this.self = { fire: () => this.callback() };
  }

  observe() {
    observers.add(this.self);
  }

  unobserve() {}

  disconnect() {
    observers.delete(this.self);
  }
}

const fireResize = () =>
  act(() => {
    for (const observer of observers) observer.fire();
  });

// MutationObserver callbacks run as a microtask after the DOM change
const flush = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

interface Pane {
  el: HTMLDivElement;
  rows: () => HTMLElement[];
  setHeights: (height: number) => void;
  setRowHeight: (row: Element, height: number) => void;
  addRow: (height: number, parent?: Element) => HTMLElement;
  setSize: (size: { width?: number; height?: number }) => void;
  setShown: (shown: boolean) => void;
  /** The reader scrolls: input first, then the scroll event */
  readerScroll: (top: number) => void;
  /** A scroll event the reader did not cause (the browser moved the offset) */
  layoutScroll: (top?: number) => void;
  topOf: (row: Element) => number;
  bottomGap: () => number;
}

const panes: Pane[] = [];

/** Each pane's layout model, for the getBoundingClientRect stand-in */
const models = new Map<
  Element,
  { offsetOf: (node: Element) => number; heightOf: (node: Element) => number }
>();

const createPane = ({
  height = 300,
  width = 400,
  rows = [] as number[],
  nested = false,
} = {}): Pane => {
  const el = document.createElement("div");
  document.body.append(el);
  const heights = new Map<Element, number>();
  let shown = true;
  let scrollTop = 0;
  let paneHeight = height;
  let paneWidth = width;

  const heightOf = (node: Element): number =>
    heights.get(node) ??
    [...node.children].reduce((sum, child) => sum + heightOf(child), 0);

  const offsetOf = (node: Element): number => {
    const parent = node.parentElement;
    if (!parent) return 0;
    let top = parent === el ? 0 : offsetOf(parent);
    for (const sibling of parent.children) {
      if (sibling === node) break;
      top += heightOf(sibling);
    }
    return top;
  };

  const scrollHeight = () => heightOf(el);
  const maxScroll = () => Math.max(0, scrollHeight() - paneHeight);

  Object.defineProperties(el, {
    scrollHeight: { get: () => (shown ? scrollHeight() : 0) },
    clientHeight: { get: () => (shown ? paneHeight : 0) },
    clientWidth: { get: () => (shown ? paneWidth : 0) },
    scrollTop: {
      get: () => (shown ? scrollTop : 0),
      set: (value: number) => {
        if (!shown) return;
        scrollTop = Math.min(Math.max(0, value), maxScroll());
      },
    },
  });
  el.getClientRects = () => (shown ? [{}] : []) as unknown as DOMRectList;

  const container = nested ? document.createElement("ul") : el;
  if (nested) el.append(container);

  const pane: Pane = {
    el,
    rows: () => [...container.children] as HTMLElement[],
    setHeights: (next) => {
      for (const row of container.children) heights.set(row, next);
    },
    setRowHeight: (row, next) => heights.set(row, next),
    addRow: (rowHeight, parent = container) => {
      const row = document.createElement(nested ? "li" : "div");
      heights.set(row, rowHeight);
      parent.append(row);
      return row;
    },
    setSize: ({ width: w = paneWidth, height: h = paneHeight }) => {
      paneWidth = w;
      paneHeight = h;
      scrollTop = Math.min(scrollTop, maxScroll());
    },
    setShown: (next) => {
      shown = next;
      // Some browsers drop the offset of a pane under display: none
      if (!next) scrollTop = 0;
    },
    readerScroll: (top) => {
      el.dispatchEvent(new Event("wheel"));
      el.scrollTop = top;
      el.dispatchEvent(new Event("scroll"));
    },
    layoutScroll: (top) => {
      if (top !== undefined) el.scrollTop = top;
      el.dispatchEvent(new Event("scroll"));
    },
    topOf: (row) => offsetOf(row) - scrollTop,
    bottomGap: () => scrollHeight() - scrollTop - paneHeight,
  };

  for (const rowHeight of rows) pane.addRow(rowHeight);

  models.set(el, { offsetOf, heightOf });
  panes.push(pane);

  return pane;
};

beforeEach(() => {
  globalThis.ResizeObserver =
    FakeResizeObserver as unknown as typeof ResizeObserver;

  Element.prototype.getBoundingClientRect = function (this: Element) {
    // Rows report their place in the pane, shifted by the scroll offset
    const pane = panes.find((p) => p.el === this || p.el.contains(this));
    const model = pane && models.get(pane.el);
    if (!pane || !model) return originalRect.call(this);
    const shown = pane.el.clientHeight > 0;
    if (this === pane.el) {
      return DOMRect.fromRect({
        x: 0,
        y: 0,
        width: pane.el.clientWidth,
        height: pane.el.clientHeight,
      });
    }
    const top = model.offsetOf(this) - pane.el.scrollTop;
    const height = shown ? model.heightOf(this) : 0;
    // A row under display: none (here, any row of height 0) reports zeros
    if (height === 0) return DOMRect.fromRect({ x: 0, y: 0, width: 0, height });
    return DOMRect.fromRect({
      x: 0,
      y: top,
      width: pane.el.clientWidth,
      height,
    });
  };
});

afterEach(() => {
  cleanup();
  observers.clear();
  for (const pane of panes) pane.el.remove();
  panes.length = 0;
  models.clear();
  globalThis.ResizeObserver = OriginalResizeObserver;
  Element.prototype.getBoundingClientRect = originalRect;
});

const mount = (pane: Pane, options?: Parameters<typeof useScrollAnchor>[1]) =>
  renderHook(() => useScrollAnchor({ current: pane.el }, options));

const tenRows = () => createPane({ rows: Array(10).fill(100) });

describe("useScrollAnchor", () => {
  test("opens on the newest content", () => {
    const pane = tenRows();
    const { result } = mount(pane);

    expect(pane.el.scrollTop).toBe(700);
    expect(result.current.isPinned()).toBe(true);
  });

  test("opens at the top when startAtBottom is false", () => {
    const pane = tenRows();
    const { result } = mount(pane, { startAtBottom: false });

    expect(pane.el.scrollTop).toBe(0);
    expect(result.current.isPinned()).toBe(false);
  });

  test("stays at the bottom when a narrower pane makes messages taller", () => {
    const pane = tenRows();
    mount(pane);

    pane.setSize({ width: 300 });
    pane.setHeights(150);
    fireResize();

    expect(pane.bottomGap()).toBe(0);
    expect(pane.el.scrollTop).toBe(1200);
  });

  test("stays at the bottom when the window gets shorter", () => {
    const pane = tenRows();
    mount(pane);

    pane.setSize({ height: 200 });
    fireResize();

    expect(pane.el.scrollTop).toBe(800);
  });

  test("a scroll the layout caused does not stop following the bottom", () => {
    const pane = tenRows();
    const { result } = mount(pane);

    // The browser moves the offset during the reflow and fires scroll before
    // the resize observer runs
    pane.setHeights(150);
    act(() => pane.layoutScroll(900));

    expect(result.current.isPinned()).toBe(true);
    expect(pane.bottomGap()).toBe(0);

    fireResize();
    expect(pane.bottomGap()).toBe(0);
  });

  test("keeps the message at the top in place while text reflows", () => {
    const pane = tenRows();
    const { result } = mount(pane);

    act(() => pane.readerScroll(350));
    expect(result.current.isPinned()).toBe(false);
    const row = pane.rows()[3] as HTMLElement;
    expect(pane.topOf(row)).toBe(-50);

    pane.setSize({ width: 300 });
    pane.setHeights(150);
    fireResize();

    expect(pane.topOf(row)).toBe(-50);
  });

  test("keeps a row of a tall list in place, not just the list", () => {
    const pane = createPane({ nested: true });
    for (let i = 0; i < 10; i++) pane.addRow(100);
    mount(pane);

    act(() => pane.readerScroll(350));
    const row = pane.rows()[3] as HTMLElement;
    expect(pane.topOf(row)).toBe(-50);

    pane.setHeights(150);
    fireResize();

    expect(pane.topOf(row)).toBe(-50);
  });

  test("finds the right row in a long log", () => {
    const pane = createPane({ rows: Array(2000).fill(20) });
    mount(pane);

    act(() => pane.readerScroll(15_010));
    const row = pane.rows()[750] as HTMLElement;
    expect(pane.topOf(row)).toBe(-10);

    pane.setHeights(30);
    fireResize();

    expect(pane.topOf(row)).toBe(-10);
  });

  test("skips rows that take no space, wherever the search lands", () => {
    const pane = tenRows();
    mount(pane);

    // Row 4 is where the search starts; rows 4 and 5 are hidden
    const hidden = [4, 5];
    for (const index of hidden) {
      pane.setRowHeight(pane.rows()[index] as HTMLElement, 0);
    }
    act(() => pane.readerScroll(250));
    const row = pane.rows()[2] as HTMLElement;
    expect(pane.topOf(row)).toBe(-50);

    pane.setHeights(150);
    for (const index of hidden) {
      pane.setRowHeight(pane.rows()[index] as HTMLElement, 0);
    }
    fireResize();

    expect(pane.topOf(row)).toBe(-50);
  });

  test("returns to the bottom when a hidden pane is shown again", () => {
    const pane = tenRows();
    const { result } = mount(pane);

    act(() => pane.setShown(false));
    // Nothing read while hidden counts: a scroll event and a resize both see
    // an offset of 0 and no size
    act(() => pane.layoutScroll());
    fireResize();
    expect(result.current.isPinned()).toBe(true);

    pane.setSize({ width: 300 });
    pane.setHeights(150);
    pane.setShown(true);
    fireResize();

    expect(pane.bottomGap()).toBe(0);
  });

  test("returns to the same message when a hidden pane is shown again", () => {
    const pane = tenRows();
    mount(pane);

    act(() => pane.readerScroll(350));
    const row = pane.rows()[3] as HTMLElement;

    act(() => pane.setShown(false));
    act(() => pane.layoutScroll());
    fireResize();

    pane.setHeights(150);
    pane.setShown(true);
    expect(pane.el.scrollTop).toBe(0);
    fireResize();

    expect(pane.topOf(row)).toBe(-50);
  });

  test("follows new messages at the bottom, but not while reading above", async () => {
    const pane = tenRows();
    const { result } = mount(pane);

    pane.addRow(100);
    await flush();
    expect(pane.el.scrollTop).toBe(800);

    act(() => pane.readerScroll(200));
    pane.addRow(100);
    await flush();
    fireResize();

    expect(pane.el.scrollTop).toBe(200);
    expect(result.current.isPinned()).toBe(false);
  });

  test("follows streamed text growing the last message", () => {
    const pane = tenRows();
    mount(pane);

    pane.setRowHeight(pane.rows()[9] as HTMLElement, 260);
    fireResize();

    expect(pane.bottomGap()).toBe(0);
  });

  test("scrolling back to the bottom resumes following", async () => {
    const pane = tenRows();
    const { result } = mount(pane);

    act(() => pane.readerScroll(200));
    expect(result.current.isPinned()).toBe(false);

    act(() => pane.readerScroll(680));
    expect(result.current.isPinned()).toBe(true);

    pane.addRow(100);
    await flush();
    expect(pane.bottomGap()).toBe(0);
  });

  test("scrollToBottom jumps to the newest message and follows it", async () => {
    const pane = tenRows();
    const { result } = mount(pane);

    act(() => pane.readerScroll(100));
    act(() => result.current.scrollToBottom());
    expect(pane.el.scrollTop).toBe(700);

    pane.addRow(100);
    await flush();
    expect(pane.el.scrollTop).toBe(800);
  });

  test("scrollToBottom before the sent message renders still lands on it", async () => {
    const pane = tenRows();
    const { result } = mount(pane);

    act(() => pane.readerScroll(100));
    act(() => result.current.scrollToBottom());
    pane.addRow(100);
    await flush();

    expect(pane.bottomGap()).toBe(0);
  });

  test("the reader scrolling up while content grows stops following", () => {
    const pane = tenRows();
    const { result } = mount(pane);

    pane.setRowHeight(pane.rows()[9] as HTMLElement, 200);
    act(() => pane.readerScroll(300));

    expect(result.current.isPinned()).toBe(false);
    fireResize();
    expect(pane.el.scrollTop).toBe(300);
  });

  test("starts from the newest content when what was read is replaced", async () => {
    const pane = tenRows();
    mount(pane);

    act(() => pane.readerScroll(350));
    for (const row of pane.rows()) row.remove();
    for (let i = 0; i < 12; i++) pane.addRow(100);
    await flush();

    expect(pane.bottomGap()).toBe(0);
  });

  test("with follow off, new content does not move a reader at the bottom", async () => {
    const pane = tenRows();
    const { result } = mount(pane, { follow: false });

    expect(pane.el.scrollTop).toBe(700);
    pane.addRow(100);
    await flush();

    expect(pane.el.scrollTop).toBe(700);
    expect(result.current.isPinned()).toBe(false);
  });

  test("stops observing once unmounted", () => {
    const pane = tenRows();
    const { unmount } = mount(pane);

    unmount();
    expect(observers.size).toBe(0);
  });
});
