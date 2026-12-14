"use client";

import { useRef, useState } from "react";

import { Button } from "@/registry/thornberry/components/button";
import { useScrollAnchor } from "@/registry/thornberry/components/use-scroll-anchor";

const LINES = [
  "Can you tighten the hero copy?",
  "Done. The headline is now one line on phones and the subhead drops the second clause.",
  "Make the pricing cards stack on small screens.",
  "They stack below 640px now, with the recommended plan first so it is the first thing a phone shows.",
  "Add a short FAQ under pricing.",
  "Added four questions about billing, refunds, and plan changes. Each answer is two sentences or fewer.",
];

const ScrollAnchorExample = () => {
  const pane = useRef<HTMLDivElement>(null);
  const { scrollToBottom } = useScrollAnchor(pane);
  const [messages, setMessages] = useState(() =>
    Array.from({ length: 12 }, (_, i) => LINES[i % LINES.length] as string),
  );
  const [shown, setShown] = useState(true);

  const send = () => {
    setMessages((current) => [...current, "Here is one more change."]);
    scrollToBottom();
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={send}>
          Send a message
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setMessages((current) => [
              ...current,
              LINES[current.length % LINES.length] as string,
            ])
          }
        >
          Add a reply
        </Button>
        <Button size="sm" variant="outline" onClick={() => setShown((s) => !s)}>
          {shown ? "Hide the pane" : "Show the pane"}
        </Button>
      </div>
      {/* Drag the corner to resize: the place in the thread holds */}
      <div className="border-border h-72 w-full max-w-full min-w-48 resize-x overflow-hidden rounded-xl border">
        <div
          ref={pane}
          className={`${shown ? "flex" : "hidden"} h-full flex-col gap-2 overflow-y-auto p-3`}
        >
          {messages.map((text, i) => (
            <p
              // biome-ignore lint/suspicious/noArrayIndexKey: demo rows never reorder
              key={i}
              className={`max-w-4/5 rounded-2xl px-3 py-2 text-sm ${
                i % 2 === 0
                  ? "bg-primary/20 text-foreground self-end"
                  : "bg-muted text-foreground self-start"
              }`}
            >
              {i + 1}. {text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ScrollAnchorExample;
