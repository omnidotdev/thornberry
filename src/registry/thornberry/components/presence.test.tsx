import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  mock,
  test,
} from "bun:test";

import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
} from "@testing-library/react";

import {
  PresenceAvatars,
  TypingIndicator,
  usePresence,
} from "@/registry/thornberry/components/presence";

import type { ReactElement } from "react";
import type {
  PresenceEvent,
  PresencePerson,
  PresenceUpdate,
  UsePresenceOptions,
} from "@/registry/thornberry/components/presence";

const SELF = "u-me";

/** An in-memory transport: `emit` delivers an event to the subscribed hook */
const createTransport = () => {
  let listener: ((event: PresenceEvent) => void) | null = null;

  const unsubscribe = mock(() => {
    listener = null;
  });
  const subscribe = mock((onEvent: (event: PresenceEvent) => void) => {
    listener = onEvent;
    return unsubscribe;
  });

  const emit = (event: PresenceEvent) =>
    act(() => {
      listener?.(event);
    });

  return { subscribe, unsubscribe, emit };
};

const createAnnounce = () => mock((_update: PresenceUpdate) => {});

const advance = (ms: number) =>
  act(() => {
    jest.advanceTimersByTime(ms);
  });

const states = (announce: ReturnType<typeof createAnnounce>) =>
  announce.mock.calls.map(([update]) => update.state);

const ids = (people: PresencePerson[]) => people.map((person) => person.id);

const setVisibility = (state: DocumentVisibilityState) => {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
};

const AUDREY: PresenceEvent = {
  userId: "u-audrey",
  name: "Audrey Lorea",
  handle: "audrey",
  state: "viewing",
};
const BRIAN: PresenceEvent = {
  userId: "u-brian",
  name: "Brian",
  state: "viewing",
};
const SAM: PresenceEvent = { userId: "u-sam", handle: "sam", state: "viewing" };

describe("usePresence", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    setVisibility("visible");
    jest.useRealTimers();
  });

  const setup = (options: Partial<UsePresenceOptions> = {}) => {
    const transport = createTransport();
    const announce = createAnnounce();

    const hook = renderHook(
      (props: Partial<UsePresenceOptions>) =>
        usePresence({
          selfId: SELF,
          subscribe: transport.subscribe,
          announce,
          ...props,
        }),
      { initialProps: options },
    );

    return { ...hook, ...transport, announce };
  };

  test("announces viewing with the activity on mount and on each heartbeat", () => {
    const { announce, subscribe } = setup({ activity: "Home page" });

    expect(subscribe).toHaveBeenCalledTimes(1);
    expect(announce.mock.calls).toEqual([
      [{ state: "viewing", activity: "Home page" }],
    ]);

    advance(15_000);
    expect(announce).toHaveBeenCalledTimes(2);

    advance(15_000);
    expect(announce).toHaveBeenCalledTimes(3);
    expect(announce.mock.calls[2]?.[0]).toEqual({
      state: "viewing",
      activity: "Home page",
    });
  });

  test("skips heartbeats while hidden and announces again once visible", () => {
    const { announce } = setup({ heartbeatMs: 1_000 });

    setVisibility("hidden");
    advance(5_000);
    expect(announce).toHaveBeenCalledTimes(1);

    setVisibility("visible");
    expect(announce).toHaveBeenCalledTimes(2);
    expect(announce.mock.calls[1]?.[0].state).toBe("viewing");
  });

  test("re-announces when the activity changes, and only then", () => {
    const { announce, rerender } = setup({ activity: "Home page" });

    rerender({ activity: "Home page" });
    expect(announce).toHaveBeenCalledTimes(1);

    rerender({ activity: "Pricing" });
    expect(announce).toHaveBeenCalledTimes(2);
    expect(announce.mock.calls[1]?.[0]).toEqual({
      state: "viewing",
      activity: "Pricing",
    });
  });

  test("ignores the signed-in user's own events", () => {
    const { result, emit } = setup();

    emit({ userId: SELF, name: "Me", state: "typing" });

    expect(result.current.people).toEqual([]);
    expect(result.current.typing).toEqual([]);
  });

  test("lists others in arrival order, updates them in place, and removes them on left", () => {
    const { result, emit } = setup();

    emit(AUDREY);
    emit(BRIAN);
    emit({ userId: "u-audrey", state: "viewing", activity: "Pricing" });

    expect(ids(result.current.people)).toEqual(["u-audrey", "u-brian"]);
    expect(result.current.people[0]).toEqual({
      id: "u-audrey",
      name: "Audrey Lorea",
      handle: "audrey",
      avatarUrl: undefined,
      state: "viewing",
      activity: "Pricing",
    });

    emit({ userId: "u-audrey", state: "left" });

    expect(ids(result.current.people)).toEqual(["u-brian"]);
  });

  test("drops a person who goes silent for expireMs", () => {
    const { result, emit } = setup({ expireMs: 10_000 });

    emit(AUDREY);
    emit(BRIAN);

    // Brian keeps talking, Audrey goes quiet
    advance(6_000);
    emit(BRIAN);
    advance(5_000);

    expect(ids(result.current.people)).toEqual(["u-brian"]);
  });

  test("announces typing once for many keystrokes within 2 seconds, then viewing after typingMs", () => {
    const { result, announce } = setup();
    announce.mockClear();

    act(() => {
      result.current.setTyping();
    });
    advance(500);
    act(() => {
      result.current.setTyping();
    });
    advance(500);
    act(() => {
      result.current.setTyping();
    });

    expect(states(announce)).toEqual(["typing"]);

    // Still typing past the throttle window: one more, to keep it alive
    advance(1_000);
    act(() => {
      result.current.setTyping();
    });
    expect(states(announce)).toEqual(["typing", "typing"]);

    advance(4_999);
    expect(states(announce)).toEqual(["typing", "typing"]);

    advance(1);
    expect(states(announce)).toEqual(["typing", "typing", "viewing"]);
  });

  test("stopTyping announces viewing right away, and does nothing when not typing", () => {
    const { result, announce } = setup();
    announce.mockClear();

    act(() => {
      result.current.stopTyping();
    });
    expect(announce).not.toHaveBeenCalled();

    act(() => {
      result.current.setTyping();
    });
    act(() => {
      result.current.stopTyping();
    });
    expect(states(announce)).toEqual(["typing", "viewing"]);

    // The idle timer was cleared, so no second viewing
    advance(10_000);
    expect(states(announce)).toEqual(["typing", "viewing"]);
  });

  test("heartbeats keep saying typing while this user types", () => {
    const { result, announce } = setup({ heartbeatMs: 1_000, typingMs: 5_000 });
    announce.mockClear();

    act(() => {
      result.current.setTyping();
    });
    advance(1_000);

    expect(states(announce)).toEqual(["typing", "typing"]);
  });

  test("lists others typing in the order they started, and expires stale typing", () => {
    const { result, emit } = setup({ typingMs: 5_000 });

    emit(AUDREY);
    emit(BRIAN);
    emit({ ...BRIAN, state: "typing" });
    advance(500);
    emit({ ...AUDREY, state: "typing" });

    expect(ids(result.current.typing)).toEqual(["u-brian", "u-audrey"]);

    // Brian keeps typing, which does not move him behind Audrey
    advance(2_000);
    emit({ ...BRIAN, state: "typing" });
    expect(ids(result.current.typing)).toEqual(["u-brian", "u-audrey"]);

    // Audrey's last typing event is now older than typingMs + 1 second
    advance(4_000);
    expect(ids(result.current.typing)).toEqual(["u-brian"]);
    expect(
      result.current.people.find((person) => person.id === "u-audrey")?.state,
    ).toBe("viewing");

    emit({ ...BRIAN, state: "viewing" });
    expect(result.current.typing).toEqual([]);
  });

  test("announces again shortly after someone arrives, once for several arrivals", () => {
    const { announce, emit } = setup();
    announce.mockClear();

    emit(AUDREY);
    advance(300);
    emit(BRIAN);
    advance(699);
    expect(announce).not.toHaveBeenCalled();

    advance(1);
    expect(states(announce)).toEqual(["viewing"]);

    // Someone already here is not an arrival
    emit(AUDREY);
    advance(2_000);
    expect(announce).toHaveBeenCalledTimes(1);

    emit(SAM);
    advance(1_000);
    expect(announce).toHaveBeenCalledTimes(2);
  });

  test("announces left and unsubscribes on unmount, leaving no timers behind", () => {
    const { result, announce, unsubscribe, unmount, emit } = setup();

    emit(AUDREY);
    act(() => {
      result.current.setTyping();
    });
    announce.mockClear();

    unmount();

    expect(states(announce)).toEqual(["left"]);
    expect(announce.mock.calls[0]?.[0]).toEqual({ state: "left" });
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    expect(jest.getTimerCount()).toBe(0);
  });

  test("announces left on pagehide", () => {
    const { announce } = setup();
    announce.mockClear();

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    expect(states(announce)).toEqual(["left"]);
  });

  test("a new subscribe resets the people, says left in the old room, and hello in the new one", () => {
    const first = createTransport();
    const second = createTransport();
    const firstAnnounce = createAnnounce();
    const secondAnnounce = createAnnounce();

    const { result, rerender } = renderHook(
      ({ room }: { room: 1 | 2 }) =>
        usePresence({
          selfId: SELF,
          subscribe: room === 1 ? first.subscribe : second.subscribe,
          announce: room === 1 ? firstAnnounce : secondAnnounce,
        }),
      { initialProps: { room: 1 as 1 | 2 } },
    );

    first.emit(AUDREY);
    expect(ids(result.current.people)).toEqual(["u-audrey"]);

    rerender({ room: 2 });

    expect(result.current.people).toEqual([]);
    expect(first.unsubscribe).toHaveBeenCalledTimes(1);
    expect(states(firstAnnounce)).toEqual(["viewing", "left"]);
    expect(states(secondAnnounce)).toEqual(["viewing"]);

    second.emit(BRIAN);
    expect(ids(result.current.people)).toEqual(["u-brian"]);
  });

  test("does nothing without subscribe, and listens only without announce", () => {
    const announce = createAnnounce();
    const disabled = renderHook(() =>
      usePresence({ selfId: SELF, subscribe: null, announce }),
    );

    act(() => {
      disabled.result.current.setTyping();
    });
    advance(60_000);
    disabled.unmount();
    expect(announce).not.toHaveBeenCalled();

    const transport = createTransport();
    const listening = renderHook(() =>
      usePresence({ selfId: SELF, subscribe: transport.subscribe }),
    );

    transport.emit(AUDREY);
    expect(ids(listening.result.current.people)).toEqual(["u-audrey"]);
  });

  test("swallows announce failures, sync and async", async () => {
    const transport = createTransport();
    const throwing = mock(() => {
      throw new Error("offline");
    });
    const rejecting = mock(() => Promise.reject(new Error("offline")));

    const a = renderHook(() =>
      usePresence({
        selfId: SELF,
        subscribe: transport.subscribe,
        announce: throwing,
      }),
    );
    const b = renderHook(() =>
      usePresence({
        selfId: SELF,
        subscribe: transport.subscribe,
        announce: rejecting,
      }),
    );

    await act(async () => {
      a.result.current.setTyping();
      b.result.current.setTyping();
      await Promise.resolve();
    });

    expect(throwing).toHaveBeenCalled();
    expect(rejecting).toHaveBeenCalled();
  });
});

const person = (
  id: string,
  fields: Omit<PresencePerson, "id"> = {},
): PresencePerson => ({ id, ...fields });

describe("PresenceAvatars", () => {
  afterEach(() => {
    cleanup();
  });

  /** Render, then let the avatars settle their image state inside act */
  const renderSettled = async (ui: ReactElement) => {
    const result = render(ui);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    return result;
  };

  test("renders nothing when no one else is here", async () => {
    const { container } = await renderSettled(<PresenceAvatars people={[]} />);

    expect(container.firstChild).toBeNull();
  });

  test("labels the group with how many people are here and who", async () => {
    await renderSettled(
      <PresenceAvatars
        people={[
          person("a", { name: "Audrey Lorea", handle: "audrey" }),
          person("b", { name: "Brian" }),
          person("s", { handle: "sam" }),
        ]}
      />,
    );

    expect(
      screen.getByRole("group", {
        name: "3 people here: Audrey Lorea, Brian, and @sam",
      }),
    ).toBeTruthy();
  });

  test("uses the singular for one person", async () => {
    await renderSettled(
      <PresenceAvatars people={[person("a", { name: "Audrey Lorea" })]} />,
    );

    expect(
      screen.getByRole("group", { name: "1 person here: Audrey Lorea" }),
    ).toBeTruthy();
  });

  test("names each person with what they are doing, and marks who is typing", async () => {
    await renderSettled(
      <PresenceAvatars
        people={[
          person("a", {
            name: "Audrey Lorea",
            handle: "audrey",
            state: "typing",
          }),
          person("b", {
            name: "Brian",
            state: "viewing",
            activity: "Home page",
          }),
        ]}
      />,
    );

    const typing = screen.getByRole("img", {
      name: "Audrey Lorea (@audrey), typing",
    });
    const viewing = screen.getByRole("img", { name: "Brian, Home page" });

    expect(typing.hasAttribute("data-typing")).toBe(true);
    expect(viewing.hasAttribute("data-typing")).toBe(false);
  });

  test("falls back to the initial of the name, then the handle, then ?", async () => {
    await renderSettled(
      <PresenceAvatars
        people={[
          person("a", { name: "audrey Lorea" }),
          person("s", { handle: "sam" }),
          person("x"),
        ]}
      />,
    );

    expect(screen.getByText("A")).toBeTruthy();
    expect(screen.getByText("S")).toBeTruthy();
    expect(screen.getByText("?")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Someone" })).toBeTruthy();
  });

  test("shows max avatars and a +N chip that names the rest", async () => {
    const people = ["A", "B", "C", "D", "E", "F"].map((letter) =>
      person(letter, { name: `${letter} Person` }),
    );

    await renderSettled(<PresenceAvatars people={people} max={4} />);

    expect(screen.getAllByRole("img")).toHaveLength(5);
    expect(screen.getByText("+2")).toBeTruthy();
    expect(
      screen.getByRole("img", { name: "2 more: E Person and F Person" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("group", {
        name: "6 people here: A Person, B Person, C Person, D Person, E Person, and F Person",
      }),
    ).toBeTruthy();
  });

  test("shows no chip at exactly max people", async () => {
    const people = ["A", "B", "C", "D"].map((letter) =>
      person(letter, { name: letter }),
    );

    await renderSettled(<PresenceAvatars people={people} />);

    expect(screen.getAllByRole("img")).toHaveLength(4);
    expect(screen.queryByText(/^\+/)).toBeNull();
  });
});

describe("TypingIndicator", () => {
  afterEach(() => {
    cleanup();
  });

  const AUDREY_TYPING = person("a", { name: "Audrey Lorea", state: "typing" });
  const BRIAN_TYPING = person("b", { name: "Brian Cooper", state: "typing" });

  test("renders nothing when no one is typing", () => {
    const { container } = render(<TypingIndicator people={[]} />);

    expect(container.firstChild).toBeNull();
  });

  test("says one person is typing, by first name, in a polite status", () => {
    render(<TypingIndicator people={[AUDREY_TYPING]} />);

    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toBe("Audrey is typing…");
  });

  test("says two people are typing", () => {
    render(<TypingIndicator people={[AUDREY_TYPING, BRIAN_TYPING]} />);

    expect(screen.getByRole("status").textContent).toBe(
      "Audrey and Brian are typing…",
    );
  });

  test("names three people, and counts the rest past two", () => {
    const sam = person("s", { handle: "sam", state: "typing" });
    const lee = person("l", { name: "Lee", state: "typing" });

    const { rerender } = render(
      <TypingIndicator people={[AUDREY_TYPING, BRIAN_TYPING, sam]} />,
    );
    expect(screen.getByRole("status").textContent).toBe(
      "Audrey, Brian, and @sam are typing…",
    );

    rerender(
      <TypingIndicator people={[AUDREY_TYPING, BRIAN_TYPING, sam, lee]} />,
    );
    expect(screen.getByRole("status").textContent).toBe(
      "Audrey, Brian, and 2 others are typing…",
    );
  });
});
