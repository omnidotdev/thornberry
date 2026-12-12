"use client";

import { useState } from "react";

import { AiChatThread } from "@/registry/thornberry/components/ai-chat-thread";
import { Badge } from "@/registry/thornberry/components/badge";

import type {
  ChatApprovalState,
  ChatMessage,
  ChatPart,
} from "@/registry/thornberry/components/ai-chat-thread";

const MARK_POLYGONS = [
  "21.53,17.05 21.53,12.73 17.86,14.87",
  "21.14,6.27 17.39,4.11 17.42,8.36",
  "11.61,1.23 7.87,3.39 11.55,5.49",
  "2.47,6.95 2.47,11.27 6.14,9.13",
  "2.86,17.73 6.61,19.89 6.58,15.64",
  "12.39,22.77 16.13,20.61 12.45,18.51",
  "17.45,14.14 21.18,12 17.45,9.86",
  "16.58,8.36 16.59,4.05 12.86,6.21",
  "11.14,6.21 7.41,4.05 7.42,8.36",
  "6.55,9.86 2.82,12 6.55,14.14",
  "7.42,15.64 7.41,19.95 11.14,17.79",
  "12.86,17.79 16.59,19.95 16.58,15.64",
  "21.53,6.95 21.53,11.27 17.86,9.13",
  "12.39,1.23 16.13,3.39 12.45,5.49",
  "2.86,6.27 6.61,4.11 6.58,8.36",
  "2.47,17.05 2.47,12.73 6.14,14.87",
  "11.61,22.77 7.87,20.61 11.55,18.51",
  "21.14,17.73 17.39,19.89 17.42,15.64",
];

/** The Fractal mark, colored by the theme's primary */
const FractalMark = () => (
  <svg
    viewBox="-0.24 -0.24 24.48 24.48"
    className="text-primary size-4.5"
    fill="currentColor"
    aria-hidden
  >
    {MARK_POLYGONS.map((points) => (
      <polygon key={points} points={points} />
    ))}
  </svg>
);

const REPO = "github.com/larkspur-bakery/storefront";
const SITE_URL = "https://storefront.fractal.dev";

const transcript: ChatMessage[] = [
  {
    id: "u1",
    role: "user",
    parts: [
      {
        type: "text",
        text: `Deploy ${REPO} with a Postgres database`,
      },
    ],
  },
  {
    id: "a1",
    role: "assistant",
    parts: [
      {
        type: "tool-call",
        name: "deploy_repo",
        label: "Fractal",
        icon: <FractalMark />,
        status: "done",
        args: [
          { name: "repoUrl", value: REPO },
          { name: "withDatabase", value: "true" },
        ],
      },
      {
        type: "tool-result",
        name: "deploy_repo",
        items: [
          { label: "Project", value: "storefront" },
          { label: "PostgreSQL database", value: "storefront-db" },
          { label: "Web service", value: "storefront" },
          { label: "URL", value: SITE_URL, href: SITE_URL },
        ],
      },
      {
        type: "text",
        text: "Building now. The first build takes a few minutes.",
      },
    ],
  },
];

/** The assistant panel from the docs, with a deploy already in the thread */
const AiChatThreadExample = () => {
  const [messages, setMessages] = useState(transcript);
  const [input, setInput] = useState("");

  return (
    <AiChatThread
      variant="panel"
      title="Fractal assistant"
      headerAccessory={<Badge variant="outline">Beta</Badge>}
      messages={messages}
      input={input}
      onInputChange={setInput}
      onSend={() => {
        const text = input.trim();
        if (!text) return;
        setMessages((current) => [
          ...current,
          {
            id: `u${current.length + 1}`,
            role: "user",
            parts: [{ type: "text", text }],
          },
        ]);
        setInput("");
      }}
      placeholder="Ask about your projects"
    />
  );
};

type Approval = Extract<ChatPart, { type: "approval" }>;

const initialApprovals: Approval[] = [
  {
    type: "approval",
    id: "deploy",
    title: "Deploy a repository",
    target: "storefront",
    approveLabel: "Deploy",
    args: [
      { name: "repoUrl", value: REPO },
      { name: "withDatabase", value: "true" },
    ],
    state: "pending",
  },
  {
    type: "approval",
    id: "replace-env",
    tone: "destructive",
    title: "Replace all environment variables",
    target: "storefront",
    args: [
      { name: "Removes", value: "SESSION_SECRET, LEGACY_API_URL" },
      { name: "Sets", value: "DATABASE_URL" },
    ],
    state: "pending",
  },
];

/** Approval cards that settle a moment after a decision, as a real host would */
const AiChatApprovalExample = () => {
  const [approvals, setApprovals] = useState(initialApprovals);
  const [input, setInput] = useState("");

  const settle = (id: string, state: ChatApprovalState) =>
    setApprovals((current) =>
      current.map((approval) =>
        approval.id === id ? { ...approval, state } : approval,
      ),
    );

  return (
    <AiChatThread
      variant="panel"
      title="Fractal assistant"
      headerAccessory={<Badge variant="outline">Beta</Badge>}
      messages={[
        {
          id: "u1",
          role: "user",
          parts: [
            {
              type: "text",
              text: `Deploy ${REPO}, then clear out the old environment variables`,
            },
          ],
        },
        { id: "a1", role: "assistant", parts: approvals },
      ]}
      input={input}
      onInputChange={setInput}
      onSend={() => setInput("")}
      onApprove={(id) => {
        settle(id, "running");
        setTimeout(() => settle(id, "approved"), 1200);
      }}
      onDecline={(id) => settle(id, "declined")}
    />
  );
};

export { AiChatApprovalExample };

export default AiChatThreadExample;
