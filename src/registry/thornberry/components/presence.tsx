import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { Avatar } from "@/registry/thornberry/components/avatar";
import { Tooltip } from "@/registry/thornberry/components/tooltip";

/** What one person is doing; products may pass their own strings too */
type PresenceState = "viewing" | "typing" | (string & {});

/** Someone else in the shared space, as presence shows them */
interface PresencePerson {
  id: string;
  name?: string | null;
  /** Handle without the leading `@` */
  handle?: string | null;
  avatarUrl?: string | null;
  state?: PresenceState;
  /** Short label of where they are, e.g. "Home page"; optional */
  activity?: string | null;
}

/** What a product's transport delivers for one person */
interface PresenceEvent {
  userId: string;
  name?: string | null;
  handle?: string | null;
  avatarUrl?: string | null;
  state: "viewing" | "typing" | "left" | (string & {});
  activity?: string | null;
}

/** What `announce` sends to tell others what this user is doing */
interface PresenceUpdate {
  state: "viewing" | "typing" | "left";
  activity?: string | null;
}

interface UsePresenceOptions {
  /** The signed-in user's id: their own events are ignored */
  selfId: string | undefined;
  /**
   * Start listening; return a function that stops. Null/undefined disables
   * presence. Memoize it: a new function resubscribes and resets the people
   * list, which is what a new room needs
   */
  subscribe?: ((onEvent: (event: PresenceEvent) => void) => () => void) | null;
  /** Tell others what this user is doing. Failures are swallowed */
  announce?: ((update: PresenceUpdate) => Promise<void> | void) | null;
  /** Current activity label for this user (re-announced when it changes) */
  activity?: string | null;
  /** How often to re-announce while the page is visible, default 15 seconds */
  heartbeatMs?: number;
  /** A person with no event for this long is dropped, default 40 seconds */
  expireMs?: number;
  /** How long typing lasts after the last keystroke, default 5 seconds */
  typingMs?: number;
}

interface UsePresenceResult {
  /** Others here now, in the order they arrived */
  people: PresencePerson[];
  /** Others typing now, in the order they started */
  typing: PresencePerson[];
  /** Call on each keystroke in a shared composer; throttled */
  setTyping: () => void;
  /** Call when the user sends or clears what they typed */
  stopTyping: () => void;
}

const DEFAULT_HEARTBEAT_MS = 15_000;
const DEFAULT_EXPIRE_MS = 40_000;
const DEFAULT_TYPING_MS = 5_000;

/** Least time between two `typing` announcements while typing continues */
const TYPING_THROTTLE_MS = 2_000;

/** Slack on top of `typingMs` before someone else's typing counts as stale */
const TYPING_GRACE_MS = 1_000;

/** Wait after someone arrives before greeting, so arrivals together share one */
const ARRIVAL_ANNOUNCE_MS = 1_000;

interface Entry {
  person: PresencePerson;
  /** When the last event from this person arrived */
  lastSeen: number;
  /** When their current typing run started, `null` while not typing */
  typingSince: number | null;
}

interface Snapshot {
  people: PresencePerson[];
  typing: PresencePerson[];
}

const EMPTY_SNAPSHOT: Snapshot = { people: [], typing: [] };

const isDocumentHidden = () =>
  typeof document !== "undefined" && document.visibilityState === "hidden";

/** Send an update, swallowing sync and async failures: presence is best effort */
const announceSafely = (
  announce: UsePresenceOptions["announce"],
  update: PresenceUpdate,
) => {
  if (!announce) return;

  try {
    Promise.resolve(announce(update)).catch(() => {});
  } catch {
    // A transport that throws synchronously must not break the page either
  }
};

/** Take the incoming value unless the event left it out */
const pick = <T,>(next: T | undefined, previous: T | undefined) =>
  next === undefined ? previous : next;

const samePerson = (a: PresencePerson, b: PresencePerson) =>
  a.id === b.id &&
  a.name === b.name &&
  a.handle === b.handle &&
  a.avatarUrl === b.avatarUrl &&
  a.state === b.state &&
  a.activity === b.activity;

/**
 * Fold an event into what is known about the person. Fields the event leaves
 * out keep their last value, and an unchanged person keeps the same object so
 * a heartbeat does not re-render
 */
const mergePerson = (
  previous: PresencePerson | undefined,
  event: PresenceEvent,
): PresencePerson => {
  const next: PresencePerson = {
    id: event.userId,
    name: pick(event.name, previous?.name),
    handle: pick(event.handle, previous?.handle),
    avatarUrl: pick(event.avatarUrl, previous?.avatarUrl),
    state: event.state,
    activity: pick(event.activity, previous?.activity),
  };

  return previous && samePerson(previous, next) ? previous : next;
};

const sameItems = <T,>(a: T[], b: T[]) =>
  a.length === b.length && a.every((item, index) => item === b[index]);

/**
 * Live presence for one shared space: who else is here, who is typing, and
 * this user's own announcements. The product supplies the transport through
 * `subscribe` and `announce`; the hook keeps the list, heartbeats while the
 * page is visible, says goodbye on leave, and drops people who go silent.
 * Safe to render on the server: it touches the page only in effects
 */
const usePresence = ({
  selfId,
  subscribe,
  announce,
  activity,
  heartbeatMs = DEFAULT_HEARTBEAT_MS,
  expireMs = DEFAULT_EXPIRE_MS,
  typingMs = DEFAULT_TYPING_MS,
}: UsePresenceOptions): UsePresenceResult => {
  const [snapshot, setSnapshot] = useState<Snapshot>(EMPTY_SNAPSHOT);

  const entriesRef = useRef(new Map<string, Entry>());

  const latestRef = useRef({
    selfId,
    announce,
    activity: activity ?? null,
    expireMs,
    typingMs,
  });

  /** Whether this user's announcements are live (subscribed with `announce`) */
  const isAnnouncingRef = useRef(false);
  const isTypingRef = useRef(false);
  const lastTypingAnnounceRef = useRef(0);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const arrivalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Whether a subscription is live, so sweeps are scheduled only while it is */
  const isListeningRef = useRef(false);
  const sweepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Activity sent with the last announcement, to re-announce only on change */
  const announcedActivityRef = useRef<string | null>(null);

  const hasAnnounce = Boolean(announce);

  // Keep the latest options for timers and callbacks. Declared before the
  // effects below so that, when a room changes, their cleanups still say
  // goodbye through the previous room's `announce`
  useEffect(() => {
    latestRef.current = {
      selfId,
      announce,
      activity: activity ?? null,
      expireMs,
      typingMs,
    };
  });

  const say = useCallback((state: PresenceUpdate["state"]) => {
    const { announce: send, activity: label } = latestRef.current;

    if (state === "left") {
      announceSafely(send, { state });
      return;
    }

    announcedActivityRef.current = label;
    announceSafely(send, { state, activity: label });
  }, []);

  const sayCurrent = useCallback(
    () => say(isTypingRef.current ? "typing" : "viewing"),
    [say],
  );

  const clearSweep = useCallback(() => {
    if (sweepTimerRef.current === null) return;

    clearTimeout(sweepTimerRef.current);
    sweepTimerRef.current = null;
  }, []);

  /**
   * Drop silent people, expire stale typing, publish the lists, and schedule
   * the next sweep for the moment the next person or typing signal goes stale
   */
  const refresh = useCallback(
    (now = Date.now()) => {
      const { expireMs: expiry, typingMs: typingWindow } = latestRef.current;
      const typingExpiry = typingWindow + TYPING_GRACE_MS;
      const entries = entriesRef.current;
      let nextSweepAt = Number.POSITIVE_INFINITY;

      for (const [id, entry] of entries) {
        const age = now - entry.lastSeen;

        if (age >= expiry) {
          entries.delete(id);
          continue;
        }

        nextSweepAt = Math.min(nextSweepAt, entry.lastSeen + expiry);

        if (entry.person.state !== "typing") continue;

        // Their "stopped typing" never came; show them as viewing again
        if (age >= typingExpiry) {
          entry.person = { ...entry.person, state: "viewing" };
          entry.typingSince = null;
        } else {
          nextSweepAt = Math.min(nextSweepAt, entry.lastSeen + typingExpiry);
        }
      }

      clearSweep();

      if (isListeningRef.current && Number.isFinite(nextSweepAt)) {
        sweepTimerRef.current = setTimeout(
          () => {
            sweepTimerRef.current = null;
            refresh();
          },
          Math.max(0, nextSweepAt - now),
        );
      }

      const all = [...entries.values()];
      const people = all.map((entry) => entry.person);
      const typing = all
        .filter((entry) => entry.person.state === "typing")
        .sort((a, b) => (a.typingSince ?? 0) - (b.typingSince ?? 0))
        .map((entry) => entry.person);

      setSnapshot((previous) =>
        sameItems(previous.people, people) && sameItems(previous.typing, typing)
          ? previous
          : { people, typing },
      );
    },
    [clearSweep],
  );

  /**
   * Someone new arrived: announce again shortly so they see this user without
   * waiting for the next heartbeat. Arrivals inside the wait share one
   */
  const greetArrival = useCallback(() => {
    if (!isAnnouncingRef.current || arrivalTimerRef.current !== null) return;

    arrivalTimerRef.current = setTimeout(() => {
      arrivalTimerRef.current = null;
      if (isAnnouncingRef.current && !isDocumentHidden()) sayCurrent();
    }, ARRIVAL_ANNOUNCE_MS);
  }, [sayCurrent]);

  const handleEvent = useCallback(
    (event: PresenceEvent) => {
      if (!event?.userId || event.userId === latestRef.current.selfId) return;

      const entries = entriesRef.current;
      const now = Date.now();

      if (event.state === "left") {
        if (entries.delete(event.userId)) refresh(now);
        return;
      }

      const previous = entries.get(event.userId);
      const wasTyping =
        previous?.person.state === "typing" &&
        previous.typingSince !== null &&
        now - previous.lastSeen < latestRef.current.typingMs + TYPING_GRACE_MS;

      // Map.set on a known id keeps its place, so the list stays in arrival
      // order
      entries.set(event.userId, {
        person: mergePerson(previous?.person, event),
        lastSeen: now,
        typingSince:
          event.state === "typing"
            ? wasTyping
              ? (previous?.typingSince ?? now)
              : now
            : null,
      });

      refresh(now);

      if (!previous) greetArrival();
    },
    [refresh, greetArrival],
  );

  // Listen for others. A new `subscribe` (a new room) starts from nobody
  useEffect(() => {
    entriesRef.current = new Map();
    setSnapshot(EMPTY_SNAPSHOT);

    if (!subscribe) return;

    let isActive = true;
    isListeningRef.current = true;

    const unsubscribe = subscribe((event) => {
      if (isActive) handleEvent(event);
    });

    return () => {
      isActive = false;
      isListeningRef.current = false;
      clearSweep();

      try {
        unsubscribe();
      } catch {
        // Stopping a transport is best effort, like the rest of presence
      }
    };
  }, [subscribe, handleEvent, clearSweep]);

  // Announce this user: right away, on every heartbeat while visible, again on
  // return to the page, and "left" on leave
  useEffect(() => {
    // Listen-only without `announce`; a new `subscribe` (a new room) gets a
    // fresh hello here and a goodbye in the old room from the cleanup
    if (!subscribe || !hasAnnounce) return;

    isAnnouncingRef.current = true;
    sayCurrent();

    const heartbeat = setInterval(() => {
      if (!isDocumentHidden()) sayCurrent();
    }, heartbeatMs);

    const handleVisibility = () => {
      if (!isDocumentHidden()) sayCurrent();
    };

    const handlePageHide = () => say("left");

    // Back from the back/forward cache after a "left" on the way out
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted && !isDocumentHidden()) sayCurrent();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      isAnnouncingRef.current = false;
      clearInterval(heartbeat);

      if (arrivalTimerRef.current !== null) {
        clearTimeout(arrivalTimerRef.current);
        arrivalTimerRef.current = null;
      }

      if (typingTimerRef.current !== null) {
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      isTypingRef.current = false;

      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);

      say("left");
    };
  }, [subscribe, hasAnnounce, heartbeatMs, say, sayCurrent]);

  // Re-announce when this user's activity label changes
  useEffect(() => {
    if (!isAnnouncingRef.current) return;
    if ((activity ?? null) === announcedActivityRef.current) return;

    sayCurrent();
  }, [activity, sayCurrent]);

  // Drop the signed-in user if they were listed before their id was known
  useEffect(() => {
    if (selfId && entriesRef.current.delete(selfId)) refresh();
  }, [selfId, refresh]);

  const setTyping = useCallback(() => {
    if (!isAnnouncingRef.current) return;

    const now = Date.now();

    if (
      !isTypingRef.current ||
      now - lastTypingAnnounceRef.current >= TYPING_THROTTLE_MS
    ) {
      isTypingRef.current = true;
      lastTypingAnnounceRef.current = now;
      say("typing");
    }

    if (typingTimerRef.current !== null) clearTimeout(typingTimerRef.current);

    typingTimerRef.current = setTimeout(() => {
      typingTimerRef.current = null;
      isTypingRef.current = false;
      say("viewing");
    }, latestRef.current.typingMs);
  }, [say]);

  const stopTyping = useCallback(() => {
    if (typingTimerRef.current !== null) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (!isTypingRef.current) return;

    isTypingRef.current = false;
    if (isAnnouncingRef.current) say("viewing");
  }, [say]);

  return {
    people: snapshot.people,
    typing: snapshot.typing,
    setTyping,
    stopTyping,
  };
};

const handleOf = (person: PresencePerson) =>
  person.handle?.trim().replace(/^@/, "") || null;

/** Full name, else `@handle`, else "Someone" */
const displayName = (person: PresencePerson) => {
  const name = person.name?.trim();
  if (name) return name;

  const handle = handleOf(person);
  return handle ? `@${handle}` : "Someone";
};

/** First word of the name, else `@handle`, else "Someone" */
const firstName = (person: PresencePerson) => {
  const first = person.name?.trim().split(/\s+/)[0];
  if (first) return first;

  const handle = handleOf(person);
  return handle ? `@${handle}` : "Someone";
};

/** First letter of the name, else of the handle, else "?" */
const initialOf = (person: PresencePerson) => {
  const source = person.name?.trim() || handleOf(person) || "?";

  // Array.from keeps a letter outside the basic plane (an emoji) whole
  return (Array.from(source)[0] ?? "?").toUpperCase();
};

/** "A", "A and B", "A, B, and C" */
const joinNames = (names: string[]) => {
  if (names.length <= 1) return names.join("");
  if (names.length === 2) return `${names[0]} and ${names[1]}`;

  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
};

/** Tooltip and label for one avatar, e.g. "Audrey Lorea (@audrey), typing" */
const describePerson = (person: PresencePerson) => {
  const name = person.name?.trim();
  const handle = handleOf(person);
  const identity =
    name && handle ? `${name} (@${handle})` : displayName(person);

  const state = person.state && person.state !== "viewing" ? person.state : "";
  const activity = person.activity?.trim();

  return [identity, state, activity].filter(Boolean).join(", ");
};

const AVATAR_SIZES = {
  xs: "size-8 text-xs",
  sm: "size-9 text-sm",
} as const;

interface PresenceAvatarsProps {
  /** Who to show, usually `people` from `usePresence` */
  people: PresencePerson[];
  /** Avatars shown before the rest collapse into a "+N" chip, default 4 */
  max?: number;
  size?: "xs" | "sm";
  className?: string;
}

/**
 * Overlapping avatars of the people here, each with a tooltip naming them and
 * what they are doing, and a "+N" chip past `max`. Renders nothing when no one
 * else is here
 */
const PresenceAvatars = ({
  people,
  max = 4,
  size = "xs",
  className,
}: PresenceAvatarsProps) => {
  if (people.length === 0) return null;

  const shown = people.slice(0, Math.max(0, Math.floor(max)));
  const rest = people.slice(shown.length);
  const restNames = joinNames(rest.map(displayName));

  const count = `${people.length} ${people.length === 1 ? "person" : "people"}`;

  return (
    <div
      role="group"
      aria-label={`${count} here: ${joinNames(people.map(displayName))}`}
      className={cn("flex items-center", className)}
    >
      {shown.map((person) => {
        const label = describePerson(person);
        const isTyping = person.state === "typing";

        return (
          <Tooltip
            key={person.id}
            content={label}
            openDelay={300}
            lazyMount
            unmountOnExit
          >
            <span
              role="img"
              aria-label={label}
              data-typing={isTyping ? "" : undefined}
              className="relative -ms-2 inline-flex shrink-0 rounded-full first:ms-0"
            >
              <Avatar
                size={size}
                src={person.avatarUrl}
                alt=""
                fallback={initialOf(person)}
                className="ring-background ring-2"
                fallbackProps={{ className: "font-medium" }}
              />

              {isTyping && (
                <span
                  aria-hidden="true"
                  className="bg-primary ring-background absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 motion-safe:animate-pulse"
                />
              )}
            </span>
          </Tooltip>
        );
      })}

      {rest.length > 0 && (
        <Tooltip content={restNames} openDelay={300} lazyMount unmountOnExit>
          <span
            role="img"
            aria-label={`${rest.length} more: ${restNames}`}
            className={cn(
              "relative -ms-2 inline-flex shrink-0 first:ms-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background",
              AVATAR_SIZES[size],
            )}
          >
            {`+${rest.length}`}
          </span>
        </Tooltip>
      )}
    </div>
  );
};

/** "Audrey is typing…", "Audrey and Brian are typing…", and so on */
const typingText = (people: PresencePerson[]) => {
  const names = people.map(firstName);

  if (names.length === 1) return `${names[0]} is typing…`;
  if (names.length <= 3) return `${joinNames(names)} are typing…`;

  const others = names.length - 2;

  return `${names[0]}, ${names[1]}, and ${others} others are typing…`;
};

interface TypingIndicatorProps {
  /** Who is typing, usually `typing` from `usePresence` */
  people: PresencePerson[];
  className?: string;
}

/** A polite live line such as "Audrey is typing…"; nothing when no one is */
const TypingIndicator = ({ people, className }: TypingIndicatorProps) => {
  if (people.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-w-0 items-center gap-1.5 text-muted-foreground text-xs",
        className,
      )}
    >
      <span aria-hidden="true" className="inline-flex shrink-0 gap-0.5">
        <span className="size-1 rounded-full bg-current motion-safe:animate-pulse" />
        <span className="size-1 rounded-full bg-current motion-safe:animate-pulse motion-safe:delay-150" />
        <span className="size-1 rounded-full bg-current motion-safe:animate-pulse motion-safe:delay-300" />
      </span>

      <span className="truncate">{typingText(people)}</span>
    </div>
  );
};

export {
  PresenceAvatars,
  type PresenceAvatarsProps,
  type PresenceEvent,
  type PresencePerson,
  type PresenceState,
  type PresenceUpdate,
  TypingIndicator,
  type TypingIndicatorProps,
  type UsePresenceOptions,
  type UsePresenceResult,
  usePresence,
};
