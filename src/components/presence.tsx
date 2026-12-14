"use client";

import { useCallback, useState } from "react";

import {
  PresenceAvatars,
  TypingIndicator,
  usePresence,
} from "@/registry/thornberry/components/presence";
import { Textarea } from "@/registry/thornberry/components/textarea";

import type {
  PresenceEvent,
  PresenceUpdate,
} from "@/registry/thornberry/components/presence";

const ADA: PresenceEvent = {
  userId: "u-ada",
  name: "Ada Lovelace",
  handle: "ada",
  state: "viewing",
  activity: "Home page",
};

const GRACE: PresenceEvent = {
  userId: "u-grace",
  name: "Grace Hopper",
  handle: "grace",
  state: "viewing",
  activity: "Pricing",
};

const OTHERS: PresenceEvent[] = [
  { userId: "u-alan", name: "Alan Turing", handle: "alan", state: "viewing" },
  { userId: "u-hedy", name: "Hedy Lamarr", state: "viewing" },
  { userId: "u-katherine", handle: "katherine", state: "viewing" },
  { userId: "u-linus", name: "Linus", state: "viewing" },
];

const GUESTS = [ADA, GRACE, ...OTHERS];

/** Each scripted round: guests type, stop, and check in so none expire */
const ROUND_MS = 9_000;

/**
 * A scripted room standing in for a real transport: guests arrive one by one,
 * then Ada and Grace take turns typing every round
 */
const subscribeToDemoRoom = (onEvent: (event: PresenceEvent) => void) => {
  const timers: ReturnType<typeof setTimeout>[] = [];
  const at = (ms: number, event: PresenceEvent) => {
    timers.push(setTimeout(() => onEvent(event), ms));
  };

  GUESTS.forEach((guest, index) => {
    at(300 + index * 500, guest);
  });

  const round = () => {
    at(500, { ...ADA, state: "typing" });
    at(1_500, { ...GRACE, state: "typing" });
    at(2_500, { ...ADA, state: "typing" });
    at(4_000, ADA);
    at(4_500, GRACE);
    for (const guest of OTHERS) at(5_000, guest);
  };

  round();
  const rounds = setInterval(round, ROUND_MS);

  return () => {
    clearInterval(rounds);
    for (const timer of timers) clearTimeout(timer);
  };
};

/** Presence demo: a scripted room plus a composer that announces typing */
const PresenceExample = () => {
  const [announced, setAnnounced] =
    useState<PresenceUpdate["state"]>("viewing");

  const announce = useCallback((update: PresenceUpdate) => {
    setAnnounced(update.state);
  }, []);

  const { people, typing, setTyping, stopTyping } = usePresence({
    selfId: "u-you",
    subscribe: subscribeToDemoRoom,
    announce,
    activity: "Home page",
  });

  return (
    <div className="bg-card text-card-foreground flex w-full max-w-md flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">Home page</p>
        <PresenceAvatars people={people} />
      </div>

      <Textarea
        aria-label="Message"
        placeholder="Type to announce typing, Enter to send"
        onChange={(event) => {
          if (event.target.value) setTyping();
          else stopTyping();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey) return;
          event.preventDefault();
          event.currentTarget.value = "";
          stopTyping();
        }}
      />

      <div className="flex min-h-4 items-center justify-between gap-3">
        <TypingIndicator people={typing} />
        <p className="text-muted-foreground ml-auto shrink-0 text-xs">
          Your status: {announced}
        </p>
      </div>
    </div>
  );
};

export default PresenceExample;
