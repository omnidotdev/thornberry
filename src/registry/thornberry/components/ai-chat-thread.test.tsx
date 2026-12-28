import { afterEach, describe, expect, mock, test } from "bun:test";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";

import {
  AiChatThread,
  shouldSendOnKey,
} from "@/registry/thornberry/components/ai-chat-thread";

import type {
  ChatMessage,
  ChatPart,
  ComposerKeyEvent,
} from "@/registry/thornberry/components/ai-chat-thread";
import type { ComposerAttachment } from "@/registry/thornberry/components/attachment-composer";

afterEach(cleanup);

const messages: ChatMessage[] = [
  { id: "m1", role: "user", parts: [{ type: "text", text: "make a cube" }] },
  {
    id: "m2",
    role: "assistant",
    parts: [
      { type: "text", text: "Here you go" },
      { type: "tool-call", name: "run_cad_script", status: "done" },
    ],
  },
];

const noop = () => {};

describe("AiChatThread", () => {
  test("renders messages, their text, and tool-call parts", () => {
    const { getByText } = render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );
    expect(getByText("make a cube")).toBeDefined();
    expect(getByText("Here you go")).toBeDefined();
    expect(getByText("run_cad_script")).toBeDefined();
  });

  test("copies an answer's text, without its thinking or tool calls", async () => {
    const writeText = mock(async (_text: string) => {});
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    try {
      render(
        <AiChatThread
          messages={[
            messages[0],
            {
              id: "m2",
              role: "assistant",
              parts: [
                { type: "thinking", text: "hmm" },
                { type: "text", text: "**First**" },
                { type: "tool-call", name: "run_cad_script", status: "done" },
                { type: "text", text: "Second" },
              ],
            },
          ]}
          input=""
          onInputChange={noop}
          onSend={noop}
        />,
      );

      // One button: the user's own message has none
      fireEvent.click(screen.getByRole("button", { name: /copy/i }));
      await screen.findByRole("button", { name: /copied/i });
      expect(writeText).toHaveBeenCalledWith("**First**\n\nSecond");
    } finally {
      if (original) Object.defineProperty(navigator, "clipboard", original);
      else Reflect.deleteProperty(navigator, "clipboard");
    }
  });

  test("offers no copy while the answer is being written, or when turned off", () => {
    const thread = (props: { status?: "streaming"; copyable?: boolean }) => (
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        {...props}
      />
    );
    const { rerender } = render(thread({ status: "streaming" }));
    expect(screen.queryByRole("button", { name: /copy/i })).toBeNull();
    rerender(thread({ copyable: false }));
    expect(screen.queryByRole("button", { name: /copy/i })).toBeNull();
    rerender(thread({}));
    expect(screen.getByRole("button", { name: /copy/i })).toBeDefined();
  });

  test("tries the last answer again once it is finished", () => {
    const onRegenerate = mock();
    const thread = (props: { status?: "streaming" }) => (
      <AiChatThread
        messages={[
          ...messages,
          { ...messages[0], id: "m3" },
          { ...messages[1], id: "m4" },
        ]}
        input=""
        onInputChange={noop}
        onSend={noop}
        onRegenerate={onRegenerate}
        {...props}
      />
    );
    const { rerender } = render(thread({ status: "streaming" }));
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();

    // Only under the last of the two answers
    rerender(thread({}));
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });

  test("shows the empty state when there are no messages", () => {
    const { getByText } = render(
      <AiChatThread
        messages={[]}
        input=""
        onInputChange={noop}
        onSend={noop}
        emptyState="Start a conversation"
      />,
    );
    expect(getByText("Start a conversation")).toBeDefined();
  });

  test("Enter sends when the input is non-empty; Shift+Enter does not", () => {
    const onSend = mock(() => {});
    const { getByLabelText } = render(
      <AiChatThread
        messages={messages}
        input="hello"
        onInputChange={noop}
        onSend={onSend}
      />,
    );
    const composer = getByLabelText("Message");

    fireEvent.keyDown(composer, { key: "Enter", shiftKey: true });
    expect(onSend).toHaveBeenCalledTimes(0);

    fireEvent.keyDown(composer, { key: "Enter" });
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  test("does not send an empty/whitespace input on Enter", () => {
    const onSend = mock(() => {});
    const { getByLabelText } = render(
      <AiChatThread
        messages={messages}
        input="   "
        onInputChange={noop}
        onSend={onSend}
      />,
    );
    fireEvent.keyDown(getByLabelText("Message"), { key: "Enter" });
    expect(onSend).toHaveBeenCalledTimes(0);
  });

  test("shows a typing indicator while streaming", () => {
    const { getByLabelText } = render(
      <AiChatThread
        messages={messages}
        status="streaming"
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );
    expect(getByLabelText("Assistant is typing")).toBeDefined();
  });

  test("renderAvatar replaces the default role icon for every message", () => {
    const { getAllByText } = render(
      <AiChatThread
        messages={messages}
        status="streaming"
        input=""
        onInputChange={noop}
        onSend={noop}
        renderAvatar={(m) => <span>avatar:{m.role}</span>}
      />,
    );
    // Two messages (user + assistant) plus the streaming assistant row
    expect(getAllByText(/^avatar:/)).toHaveLength(3);
  });

  test("renders the composer accessory, actions, and footer hint slots", () => {
    const { getByText } = render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        composerAccessory={<div>model picker</div>}
        composerActions={<button type="button">voice</button>}
        footerHint="Shift+Enter for a new line"
      />,
    );
    expect(getByText("model picker")).toBeDefined();
    expect(getByText("voice")).toBeDefined();
    expect(getByText("Shift+Enter for a new line")).toBeDefined();
  });

  test("hides the keyboard hint on touch-first devices", () => {
    const { getByText } = render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        footerHint="Shift+Enter for a new line"
      />,
    );
    expect(getByText("Shift+Enter for a new line").className).toContain(
      "pointer-coarse:hidden",
    );
  });

  test("drafts a picked example prompt into the composer, without sending", () => {
    const onInputChange = mock();
    const onSend = mock();
    const { getByText, getByRole } = render(
      <AiChatThread
        messages={[]}
        input=""
        onInputChange={onInputChange}
        onSend={onSend}
        suggestions={["A booking site for a dog groomer"]}
      />,
    );

    expect(getByRole("group", { name: "Example prompts" })).toBeDefined();

    fireEvent.click(getByText("A booking site for a dog groomer"));

    expect(onInputChange).toHaveBeenCalledWith(
      "A booking site for a dog groomer",
    );
    expect(onSend).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(getByRole("textbox"));
  });

  test("hides the examples once the user types or the thread has messages", () => {
    const suggestions = ["A booking site for a dog groomer"];
    const { queryByRole, rerender } = render(
      <AiChatThread
        messages={[]}
        input="a bakery"
        onInputChange={noop}
        onSend={noop}
        suggestions={suggestions}
      />,
    );

    expect(queryByRole("group", { name: "Example prompts" })).toBeNull();

    rerender(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        suggestions={suggestions}
      />,
    );

    expect(queryByRole("group", { name: "Example prompts" })).toBeNull();

    rerender(
      <AiChatThread
        messages={[]}
        input=""
        onInputChange={noop}
        onSend={noop}
        suggestions={suggestions}
      />,
    );

    expect(queryByRole("group", { name: "Example prompts" })).not.toBeNull();
  });
});

describe("AiChatThread for a phone", () => {
  const thinking: ChatMessage[] = [
    { id: "u1", role: "user", parts: [{ type: "text", text: "why?" }] },
    {
      id: "a1",
      role: "assistant",
      parts: [{ type: "thinking", text: "The user asks why." }],
    },
  ];

  test("shows the typing indicator while a message is submitting", () => {
    const { getByLabelText } = render(
      <AiChatThread
        messages={[messages[0] as ChatMessage]}
        status="submitting"
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );
    expect(getByLabelText("Assistant is typing")).toBeDefined();
  });

  test("turns send into Stop while busy when the host can stop", () => {
    const onStop = mock(() => {});
    const onSend = mock(() => {});
    const { getByLabelText, queryByLabelText, rerender } = render(
      <AiChatThread
        messages={messages}
        status="streaming"
        input=""
        onInputChange={noop}
        onSend={onSend}
        onStop={onStop}
      />,
    );
    expect(queryByLabelText("Send message")).toBeNull();
    fireEvent.click(getByLabelText("Stop"));
    expect(onStop).toHaveBeenCalledTimes(1);

    rerender(
      <AiChatThread
        messages={messages}
        input="more"
        onInputChange={noop}
        onSend={onSend}
        onStop={onStop}
      />,
    );
    expect(queryByLabelText("Stop")).toBeNull();
    fireEvent.click(getByLabelText("Send message"));
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  test("shows a failed answer as an alert with Try again", () => {
    const onRetry = mock(() => {});
    const { getByRole } = render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        error="The model is restarting. Try again in a moment."
        onRetry={onRetry}
      />,
    );
    const alert = getByRole("alert");
    expect(alert.textContent).toContain("The model is restarting");
    fireEvent.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test("keeps the error back while an answer is in flight", () => {
    const { queryByRole } = render(
      <AiChatThread
        messages={messages}
        status="streaming"
        input=""
        onInputChange={noop}
        onSend={noop}
        error="Failed"
      />,
    );
    expect(queryByRole("alert")).toBeNull();
  });

  test("leaves avatars out when asked, for a narrow screen", () => {
    const { queryAllByText } = render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        avatars={false}
        renderAvatar={(m) => <span>avatar:{m.role}</span>}
      />,
    );
    expect(queryAllByText(/^avatar:/)).toHaveLength(0);
  });

  test("folds thinking away, saying Thinking while it streams", () => {
    const { container, getByText, rerender } = render(
      <AiChatThread
        messages={thinking}
        status="streaming"
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );
    const details = container.querySelector("details");
    expect(details?.open).toBe(false);
    expect(getByText("Thinking...")).toBeDefined();
    expect(getByText("The user asks why.")).toBeDefined();

    rerender(
      <AiChatThread
        messages={thinking}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );
    expect(getByText("Reasoning")).toBeDefined();
  });

  test("hands renderText the message, and leaves its whitespace to it", () => {
    const { getByText } = render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        renderText={(text, message) => (
          <span>
            {message.role}:{text}
          </span>
        )}
      />,
    );
    const rendered = getByText("assistant:Here you go");
    expect(getByText("user:make a cube")).toBeDefined();
    expect(rendered.parentElement?.className).not.toContain(
      "whitespace-pre-wrap",
    );
  });

  test("comfortable density gives the send button a 48px target", () => {
    const { getByLabelText } = render(
      <AiChatThread
        messages={messages}
        input="hi"
        onInputChange={noop}
        onSend={noop}
        density="comfortable"
      />,
    );
    expect(getByLabelText("Send message").className).toContain("size-12");
    expect(getByLabelText("Message").className).toContain("min-h-12");
  });
});

describe("shouldSendOnKey", () => {
  const key = (
    overrides: Partial<ComposerKeyEvent> = {},
  ): ComposerKeyEvent => ({
    key: "Enter",
    shiftKey: false,
    altKey: false,
    metaKey: false,
    ctrlKey: false,
    isComposing: false,
    ...overrides,
  });

  test("Enter sends with a hardware keyboard", () => {
    expect(shouldSendOnKey(key(), false)).toBe(true);
    expect(shouldSendOnKey(key({ shiftKey: true }), false)).toBe(false);
    expect(shouldSendOnKey(key({ altKey: true }), false)).toBe(false);
  });

  test("Enter inserts a newline on a touch keyboard", () => {
    expect(shouldSendOnKey(key(), true)).toBe(false);
  });

  test("Cmd/Ctrl+Enter always sends", () => {
    expect(shouldSendOnKey(key({ metaKey: true }), true)).toBe(true);
    expect(shouldSendOnKey(key({ ctrlKey: true }), false)).toBe(true);
  });

  test("never sends while an IME is composing", () => {
    expect(shouldSendOnKey(key({ isComposing: true }), false)).toBe(false);
    expect(shouldSendOnKey(key({ keyCode: 229 }), false)).toBe(false);
  });

  test("ignores other keys", () => {
    expect(shouldSendOnKey(key({ key: "a" }), false)).toBe(false);
  });
});

describe("AiChatThread attachments", () => {
  const controller = (
    attachments: ComposerAttachment[],
    overrides: Record<string, unknown> = {},
  ) =>
    ({
      attachments,
      error: "That file is empty.",
      errorCode: null,
      dragging: false,
      limits: {
        maxAttachments: 3,
        maxImageBytes: 1,
        maxSourceImageBytes: 1,
        maxImageEdge: 1,
        maxPdfBytes: 1,
        maxTextFileBytes: 1,
      },
      documents: true,
      disabled: false,
      addFiles: async () => {},
      remove: mock(),
      clear: () => {},
      restore: () => {},
      setError: () => {},
      onPaste: () => {},
      dropZoneProps: {
        onDragEnter: () => {},
        onDragOver: () => {},
        onDragLeave: () => {},
        onDrop: () => {},
      },
      ...overrides,
    }) as never;

  test("sends a message carrying only attachments, and shows the refusal", () => {
    const onSend = mock();

    render(
      <AiChatThread
        messages={[]}
        input=""
        onInputChange={noop}
        onSend={onSend}
        attachments={controller([
          {
            kind: "document",
            id: "d1",
            name: "menu.pdf",
            mediaType: "application/pdf",
            data: "JVBERi0=",
          },
        ])}
      />,
    );

    expect(screen.getByRole("button", { name: "Attach files" })).toBeTruthy();
    expect(screen.getByText("menu.pdf")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("That file is empty.");

    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(onSend).toHaveBeenCalledTimes(1);
  });

  test("shows a content check refusal from the server with its support link, until dismissed", () => {
    const setError = mock();

    render(
      <AiChatThread
        messages={[]}
        input=""
        onInputChange={noop}
        onSend={noop}
        attachments={controller([], {
          error: "One of the attached images can't be used.",
          errorCode: "content_refused",
          setError,
        })}
        nothingChargedOnRefusal
      />,
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "didn't pass Omni's content check",
    );
    expect(screen.getByRole("alert").textContent).toContain(
      "Nothing was charged.",
    );
    expect(
      screen
        .getByRole("link", { name: "support@omni.dev" })
        .getAttribute("href"),
    ).toBe("mailto:support@omni.dev");

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(setError).toHaveBeenCalledWith(null);
  });

  test("shows a sent message's images and files", () => {
    render(
      <AiChatThread
        messages={[
          {
            id: "u1",
            role: "user",
            parts: [
              {
                type: "image",
                src: "data:image/png;base64,iVBO",
                name: "a.png",
              },
              { type: "file", name: "menu.pdf", detail: "PDF" },
              { type: "text", text: "what is on this menu" },
            ],
          },
        ]}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );

    expect(screen.getByAltText("Attached image: a.png")).toBeTruthy();
    expect(screen.getByText("menu.pdf")).toBeTruthy();
  });
});

describe("AiChatThread panel", () => {
  test("frames the thread with a titled bar and its accessory", () => {
    render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        variant="panel"
        title="Fractal assistant"
        headerAccessory={<span>Beta</span>}
        renderAvatar={(m) => <span>avatar:{m.role}</span>}
      />,
    );

    expect(
      screen.getByRole("region", { name: "Fractal assistant" }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Fractal assistant" }));
    expect(screen.getByText("Beta")).toBeTruthy();
    // A panel is compact and shows no avatars
    expect(screen.queryByText(/^avatar:/)).toBeNull();
  });

  test("shows no title bar by default", () => {
    render(
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );

    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByRole("region")).toBeNull();
  });
});

describe("AiChatThread tool calls and results", () => {
  const deploy: ChatMessage[] = [
    {
      id: "a1",
      role: "assistant",
      parts: [
        {
          type: "tool-call",
          name: "deploy_repo",
          label: "Fractal",
          status: "done",
          args: [
            {
              name: "repoUrl",
              value: "github.com/larkspur-bakery/storefront",
            },
            { name: "withDatabase", value: "true" },
          ],
        },
        {
          type: "tool-result",
          name: "deploy_repo",
          items: [
            { label: "Project", value: "storefront" },
            { label: "PostgreSQL database", value: "storefront-db" },
            {
              label: "URL",
              value: "https://storefront.fractal.dev",
              href: "https://storefront.fractal.dev",
            },
            { label: "Docs", value: "unsafe", href: "javascript:alert(1)" },
          ],
        },
      ],
    },
  ];

  test("renders a tool card with its label, id, and argument rows", () => {
    render(
      <AiChatThread
        messages={deploy}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );

    expect(screen.getByText("Fractal")).toBeTruthy();
    expect(screen.getByText("deploy_repo")).toBeTruthy();

    const repo = screen.getByText("repoUrl");
    expect(repo.tagName).toBe("DT");
    expect(repo.nextElementSibling?.textContent).toBe(
      "github.com/larkspur-bakery/storefront",
    );
    expect(
      screen.getByText("withDatabase").nextElementSibling?.textContent,
    ).toBe("true");
  });

  test("lists result items, linking only safe addresses in a new tab", () => {
    render(
      <AiChatThread
        messages={deploy}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );

    const results = screen.getByText("Project").closest("dl");
    expect(results?.getAttribute("aria-label")).toBe("deploy_repo");
    expect(screen.getByText("storefront-db")).toBeTruthy();

    const link = screen.getByRole("link", {
      name: /https:\/\/storefront\.fractal\.dev/,
    });
    expect(link.getAttribute("href")).toBe("https://storefront.fractal.dev");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");

    // A script address is never a link
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByText("unsafe").closest("a")).toBeNull();
  });

  test("still renders a detail-only tool call, with the detail as its row", () => {
    render(
      <AiChatThread
        messages={[
          {
            id: "a1",
            role: "assistant",
            parts: [
              {
                type: "tool-call",
                name: "web_search",
                status: "pending",
                detail: 'query: "bakery hours"',
              },
              {
                type: "tool-result",
                name: "web_search",
                ok: false,
                detail: "timed out",
              },
            ],
          },
        ]}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );

    expect(screen.getAllByText("web_search")).toHaveLength(2);
    expect(screen.getByText('query: "bakery hours"')).toBeTruthy();
    expect(screen.getByText("Running")).toBeTruthy();
    expect(screen.getByText("timed out")).toBeTruthy();
    expect(screen.getByText("Failed:")).toBeTruthy();
  });
});

describe("AiChatThread approvals", () => {
  // Poll on real timers: testing-library's `waitFor` takes many seconds to see
  // an Ark dialog unmount under happy-dom, even for a bare `ConfirmDialog`
  const until = async (check: () => boolean, timeout = 2000) => {
    const end = Date.now() + timeout;
    while (!check() && Date.now() < end)
      await new Promise((resolve) => setTimeout(resolve, 20));
  };
  const dialogClosed = () => screen.queryByRole("alertdialog") === null;

  const approval = (
    overrides: Partial<Extract<ChatPart, { type: "approval" }>> = {},
  ): ChatMessage[] => [
    {
      id: "a1",
      role: "assistant",
      parts: [
        {
          type: "approval",
          id: "act-1",
          title: "Deploy a new project",
          target: "storefront",
          args: [{ name: "repoUrl", value: "github.com/larkspur/storefront" }],
          state: "pending",
          ...overrides,
        },
      ],
    },
  ];

  test("approves and declines a write action by its id", () => {
    const onApprove = mock();
    const onDecline = mock();

    render(
      <AiChatThread
        messages={approval()}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={onApprove}
        onDecline={onDecline}
      />,
    );

    const card = screen.getByRole("group", { name: "Deploy a new project" });
    expect(within(card).getByText("storefront")).toBeTruthy();
    expect(within(card).getByText("repoUrl")).toBeTruthy();

    fireEvent.click(within(card).getByRole("button", { name: "Decline" }));
    expect(onDecline).toHaveBeenCalledWith("act-1");

    fireEvent.click(within(card).getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledWith("act-1");

    // A second click before the host moves the state on never fires twice
    fireEvent.click(within(card).getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  test("shows the outcome in place of the buttons once decided", () => {
    const { rerender } = render(
      <AiChatThread
        messages={approval({ state: "running" })}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={noop}
        onDecline={noop}
      />,
    );

    expect(
      (screen.getByRole("button", { name: "Approve" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Decline" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);

    rerender(
      <AiChatThread
        messages={approval({ state: "approved" })}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={noop}
        onDecline={noop}
      />,
    );

    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(screen.getByText("Approved")).toBeTruthy();
  });

  test("edits an action in the host's form, then returns to the card", () => {
    const thread = (messages: ChatMessage[]) => (
      <AiChatThread
        messages={messages}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={noop}
        onDecline={noop}
        renderApprovalEditor={(part, close) => (
          <button type="button" onClick={close}>
            Save {part.id}
          </button>
        )}
      />
    );
    const { rerender } = render(thread(approval({ editable: true })));

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    // The form stands alone: nothing can be approved while it is open
    expect(screen.queryByText("repoUrl")).toBeNull();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Save act-1" }));
    expect(screen.getByText("repoUrl")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Edit" }),
    );

    // An action settled while its form is open closes the form
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    rerender(thread(approval({ editable: true, state: "declined" })));
    expect(screen.queryByRole("button", { name: "Save act-1" })).toBeNull();
    expect(screen.getByText("Declined")).toBeTruthy();
  });

  test("offers Edit only for an editable action with a form", () => {
    const { rerender } = render(
      <AiChatThread
        messages={approval()}
        input=""
        onInputChange={noop}
        onSend={noop}
        renderApprovalEditor={() => null}
      />,
    );
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();

    rerender(
      <AiChatThread
        messages={approval({ editable: true })}
        input=""
        onInputChange={noop}
        onSend={noop}
      />,
    );
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  });

  test("confirms a destructive action in a dialog before it runs", async () => {
    const onApprove = mock();
    const destructive = approval({
      tone: "destructive",
      title: "Replace all environment variables",
      args: [{ name: "Removes", value: "API_KEY, OLD_FLAG" }],
    });

    const { rerender } = render(
      <AiChatThread
        messages={destructive}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={onApprove}
        onDecline={noop}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).not.toHaveBeenCalled();

    const dialog = await screen.findByRole("alertdialog");
    expect(
      within(dialog).getByText(
        'Replace all environment variables on "storefront"?',
      ),
    ).toBeTruthy();
    expect(within(dialog).getByText("API_KEY, OLD_FLAG")).toBeTruthy();
    expect(within(dialog).getByText("This cannot be undone.")).toBeTruthy();

    const confirm = within(dialog).getByRole("button", { name: "Approve" });
    expect(confirm.className).toContain("bg-destructive");

    fireEvent.click(confirm);
    expect(onApprove).toHaveBeenCalledWith("act-1");

    // While the action is in flight the dialog stays up and cannot be cancelled
    rerender(
      <AiChatThread
        messages={approval({
          tone: "destructive",
          title: "Replace all environment variables",
          state: "running",
        })}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={onApprove}
        onDecline={noop}
      />,
    );

    const pending = screen.getByRole("alertdialog");
    const cancel = within(pending).getByRole("button", { name: "Cancel" });
    expect((cancel as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(pending, { key: "Escape" });
    await until(dialogClosed, 200);
    expect(screen.getByRole("alertdialog")).toBeTruthy();

    rerender(
      <AiChatThread
        messages={approval({
          tone: "destructive",
          title: "Replace all environment variables",
          state: "approved",
        })}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={onApprove}
        onDecline={noop}
      />,
    );

    await until(dialogClosed);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  test("cancelling the dialog runs nothing", async () => {
    const onApprove = mock();

    render(
      <AiChatThread
        messages={approval({ tone: "destructive" })}
        input=""
        onInputChange={noop}
        onSend={noop}
        onApprove={onApprove}
        onDecline={noop}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Cancel",
      }),
    );

    await until(dialogClosed);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onApprove).not.toHaveBeenCalled();
  });
});
