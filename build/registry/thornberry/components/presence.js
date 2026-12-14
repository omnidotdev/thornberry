import {
  Avatar2
} from "../../../chunks/accordion-516n6cnr.js";
import {
  Tooltip2
} from "../../../chunks/accordion-my2xd6yt.js";
import {
  cn
} from "../../../chunks/accordion-81fr4sax.js";

// src/registry/thornberry/components/presence.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var DEFAULT_HEARTBEAT_MS = 15000;
var DEFAULT_EXPIRE_MS = 40000;
var DEFAULT_TYPING_MS = 5000;
var TYPING_THROTTLE_MS = 2000;
var TYPING_GRACE_MS = 1000;
var ARRIVAL_ANNOUNCE_MS = 1000;
var EMPTY_SNAPSHOT = { people: [], typing: [] };
var isDocumentHidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";
var announceSafely = (announce, update) => {
  if (!announce)
    return;
  try {
    Promise.resolve(announce(update)).catch(() => {});
  } catch {}
};
var pick = (next, previous) => next === undefined ? previous : next;
var samePerson = (a, b) => a.id === b.id && a.name === b.name && a.handle === b.handle && a.avatarUrl === b.avatarUrl && a.state === b.state && a.activity === b.activity;
var mergePerson = (previous, event) => {
  const next = {
    id: event.userId,
    name: pick(event.name, previous?.name),
    handle: pick(event.handle, previous?.handle),
    avatarUrl: pick(event.avatarUrl, previous?.avatarUrl),
    state: event.state,
    activity: pick(event.activity, previous?.activity)
  };
  return previous && samePerson(previous, next) ? previous : next;
};
var sameItems = (a, b) => a.length === b.length && a.every((item, index) => item === b[index]);
var usePresence = ({
  selfId,
  subscribe,
  announce,
  activity,
  heartbeatMs = DEFAULT_HEARTBEAT_MS,
  expireMs = DEFAULT_EXPIRE_MS,
  typingMs = DEFAULT_TYPING_MS
}) => {
  const [snapshot, setSnapshot] = useState(EMPTY_SNAPSHOT);
  const entriesRef = useRef(new Map);
  const latestRef = useRef({
    selfId,
    announce,
    activity: activity ?? null,
    expireMs,
    typingMs
  });
  const isAnnouncingRef = useRef(false);
  const isTypingRef = useRef(false);
  const lastTypingAnnounceRef = useRef(0);
  const typingTimerRef = useRef(null);
  const arrivalTimerRef = useRef(null);
  const isListeningRef = useRef(false);
  const sweepTimerRef = useRef(null);
  const announcedActivityRef = useRef(null);
  const hasAnnounce = Boolean(announce);
  useEffect(() => {
    latestRef.current = {
      selfId,
      announce,
      activity: activity ?? null,
      expireMs,
      typingMs
    };
  });
  const say = useCallback((state) => {
    const { announce: send, activity: label } = latestRef.current;
    if (state === "left") {
      announceSafely(send, { state });
      return;
    }
    announcedActivityRef.current = label;
    announceSafely(send, { state, activity: label });
  }, []);
  const sayCurrent = useCallback(() => say(isTypingRef.current ? "typing" : "viewing"), [say]);
  const clearSweep = useCallback(() => {
    if (sweepTimerRef.current === null)
      return;
    clearTimeout(sweepTimerRef.current);
    sweepTimerRef.current = null;
  }, []);
  const refresh = useCallback((now = Date.now()) => {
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
      if (entry.person.state !== "typing")
        continue;
      if (age >= typingExpiry) {
        entry.person = { ...entry.person, state: "viewing" };
        entry.typingSince = null;
      } else {
        nextSweepAt = Math.min(nextSweepAt, entry.lastSeen + typingExpiry);
      }
    }
    clearSweep();
    if (isListeningRef.current && Number.isFinite(nextSweepAt)) {
      sweepTimerRef.current = setTimeout(() => {
        sweepTimerRef.current = null;
        refresh();
      }, Math.max(0, nextSweepAt - now));
    }
    const all = [...entries.values()];
    const people = all.map((entry) => entry.person);
    const typing = all.filter((entry) => entry.person.state === "typing").sort((a, b) => (a.typingSince ?? 0) - (b.typingSince ?? 0)).map((entry) => entry.person);
    setSnapshot((previous) => sameItems(previous.people, people) && sameItems(previous.typing, typing) ? previous : { people, typing });
  }, [clearSweep]);
  const greetArrival = useCallback(() => {
    if (!isAnnouncingRef.current || arrivalTimerRef.current !== null)
      return;
    arrivalTimerRef.current = setTimeout(() => {
      arrivalTimerRef.current = null;
      if (isAnnouncingRef.current && !isDocumentHidden())
        sayCurrent();
    }, ARRIVAL_ANNOUNCE_MS);
  }, [sayCurrent]);
  const handleEvent = useCallback((event) => {
    if (!event?.userId || event.userId === latestRef.current.selfId)
      return;
    const entries = entriesRef.current;
    const now = Date.now();
    if (event.state === "left") {
      if (entries.delete(event.userId))
        refresh(now);
      return;
    }
    const previous = entries.get(event.userId);
    const wasTyping = previous?.person.state === "typing" && previous.typingSince !== null && now - previous.lastSeen < latestRef.current.typingMs + TYPING_GRACE_MS;
    entries.set(event.userId, {
      person: mergePerson(previous?.person, event),
      lastSeen: now,
      typingSince: event.state === "typing" ? wasTyping ? previous?.typingSince ?? now : now : null
    });
    refresh(now);
    if (!previous)
      greetArrival();
  }, [refresh, greetArrival]);
  useEffect(() => {
    entriesRef.current = new Map;
    setSnapshot(EMPTY_SNAPSHOT);
    if (!subscribe)
      return;
    let isActive = true;
    isListeningRef.current = true;
    const unsubscribe = subscribe((event) => {
      if (isActive)
        handleEvent(event);
    });
    return () => {
      isActive = false;
      isListeningRef.current = false;
      clearSweep();
      try {
        unsubscribe();
      } catch {}
    };
  }, [subscribe, handleEvent, clearSweep]);
  useEffect(() => {
    if (!subscribe || !hasAnnounce)
      return;
    isAnnouncingRef.current = true;
    sayCurrent();
    const heartbeat = setInterval(() => {
      if (!isDocumentHidden())
        sayCurrent();
    }, heartbeatMs);
    const handleVisibility = () => {
      if (!isDocumentHidden())
        sayCurrent();
    };
    const handlePageHide = () => say("left");
    const handlePageShow = (event) => {
      if (event.persisted && !isDocumentHidden())
        sayCurrent();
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
  useEffect(() => {
    if (!isAnnouncingRef.current)
      return;
    if ((activity ?? null) === announcedActivityRef.current)
      return;
    sayCurrent();
  }, [activity, sayCurrent]);
  useEffect(() => {
    if (selfId && entriesRef.current.delete(selfId))
      refresh();
  }, [selfId, refresh]);
  const setTyping = useCallback(() => {
    if (!isAnnouncingRef.current)
      return;
    const now = Date.now();
    if (!isTypingRef.current || now - lastTypingAnnounceRef.current >= TYPING_THROTTLE_MS) {
      isTypingRef.current = true;
      lastTypingAnnounceRef.current = now;
      say("typing");
    }
    if (typingTimerRef.current !== null)
      clearTimeout(typingTimerRef.current);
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
    if (!isTypingRef.current)
      return;
    isTypingRef.current = false;
    if (isAnnouncingRef.current)
      say("viewing");
  }, [say]);
  return {
    people: snapshot.people,
    typing: snapshot.typing,
    setTyping,
    stopTyping
  };
};
var handleOf = (person) => person.handle?.trim().replace(/^@/, "") || null;
var displayName = (person) => {
  const name = person.name?.trim();
  if (name)
    return name;
  const handle = handleOf(person);
  return handle ? `@${handle}` : "Someone";
};
var firstName = (person) => {
  const first = person.name?.trim().split(/\s+/)[0];
  if (first)
    return first;
  const handle = handleOf(person);
  return handle ? `@${handle}` : "Someone";
};
var initialOf = (person) => {
  const source = person.name?.trim() || handleOf(person) || "?";
  return (Array.from(source)[0] ?? "?").toUpperCase();
};
var joinNames = (names) => {
  if (names.length <= 1)
    return names.join("");
  if (names.length === 2)
    return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
};
var describePerson = (person) => {
  const name = person.name?.trim();
  const handle = handleOf(person);
  const identity = name && handle ? `${name} (@${handle})` : displayName(person);
  const state = person.state && person.state !== "viewing" ? person.state : "";
  const activity = person.activity?.trim();
  return [identity, state, activity].filter(Boolean).join(", ");
};
var AVATAR_SIZES = {
  xs: "size-8 text-xs",
  sm: "size-9 text-sm"
};
var PresenceAvatars = ({
  people,
  max = 4,
  size = "xs",
  className
}) => {
  if (people.length === 0)
    return null;
  const shown = people.slice(0, Math.max(0, Math.floor(max)));
  const rest = people.slice(shown.length);
  const restNames = joinNames(rest.map(displayName));
  const count = `${people.length} ${people.length === 1 ? "person" : "people"}`;
  return /* @__PURE__ */ jsxs("div", {
    role: "group",
    "aria-label": `${count} here: ${joinNames(people.map(displayName))}`,
    className: cn("flex items-center", className),
    children: [
      shown.map((person) => {
        const label = describePerson(person);
        const isTyping = person.state === "typing";
        return /* @__PURE__ */ jsx(Tooltip2, {
          content: label,
          openDelay: 300,
          lazyMount: true,
          unmountOnExit: true,
          children: /* @__PURE__ */ jsxs("span", {
            role: "img",
            "aria-label": label,
            "data-typing": isTyping ? "" : undefined,
            className: "relative -ms-2 inline-flex shrink-0 rounded-full first:ms-0",
            children: [
              /* @__PURE__ */ jsx(Avatar2, {
                size,
                src: person.avatarUrl,
                alt: "",
                fallback: initialOf(person),
                className: "ring-background ring-2",
                fallbackProps: { className: "font-medium" }
              }),
              isTyping && /* @__PURE__ */ jsx("span", {
                "aria-hidden": "true",
                className: "bg-primary ring-background absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 motion-safe:animate-pulse"
              })
            ]
          })
        }, person.id);
      }),
      rest.length > 0 && /* @__PURE__ */ jsx(Tooltip2, {
        content: restNames,
        openDelay: 300,
        lazyMount: true,
        unmountOnExit: true,
        children: /* @__PURE__ */ jsx("span", {
          role: "img",
          "aria-label": `${rest.length} more: ${restNames}`,
          className: cn("relative -ms-2 inline-flex shrink-0 first:ms-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background", AVATAR_SIZES[size]),
          children: `+${rest.length}`
        })
      })
    ]
  });
};
var typingText = (people) => {
  const names = people.map(firstName);
  if (names.length === 1)
    return `${names[0]} is typing…`;
  if (names.length <= 3)
    return `${joinNames(names)} are typing…`;
  const others = names.length - 2;
  return `${names[0]}, ${names[1]}, and ${others} others are typing…`;
};
var TypingIndicator = ({ people, className }) => {
  if (people.length === 0)
    return null;
  return /* @__PURE__ */ jsxs("div", {
    role: "status",
    "aria-live": "polite",
    className: cn("flex min-w-0 items-center gap-1.5 text-muted-foreground text-xs", className),
    children: [
      /* @__PURE__ */ jsxs("span", {
        "aria-hidden": "true",
        className: "inline-flex shrink-0 gap-0.5",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "size-1 rounded-full bg-current motion-safe:animate-pulse"
          }),
          /* @__PURE__ */ jsx("span", {
            className: "size-1 rounded-full bg-current motion-safe:animate-pulse motion-safe:delay-150"
          }),
          /* @__PURE__ */ jsx("span", {
            className: "size-1 rounded-full bg-current motion-safe:animate-pulse motion-safe:delay-300"
          })
        ]
      }),
      /* @__PURE__ */ jsx("span", {
        className: "truncate",
        children: typingText(people)
      })
    ]
  });
};
export {
  PresenceAvatars,
  TypingIndicator,
  usePresence
};
