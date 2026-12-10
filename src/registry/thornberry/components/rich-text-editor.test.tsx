import { afterEach, expect, test } from "bun:test";

import { cleanup, render, waitFor } from "@testing-library/react";

import {
  RichTextContent,
  RichTextEditor,
  dragUnitClass,
  dropSide,
  getDragUnits,
  linkFromText,
  linkifyBareUrls,
  linkifyMarkdownLinks,
} from "@/registry/thornberry/components/rich-text-editor";

afterEach(cleanup);

const DRAG_HANDLE_LABEL = "Drag to reorder block";

test("getDragUnits expands lists so each list item is its own draggable unit", () => {
  const root = document.createElement("div");
  root.innerHTML = "<h2>h</h2><p>p</p><ul><li>a</li><li>b</li></ul><p>q</p>";
  const units = getDragUnits(root);
  expect(units.map((u) => u.tagName)).toEqual(["H2", "P", "LI", "LI", "P"]);
  expect(units.map((u) => u.textContent)).toEqual(["h", "p", "a", "b", "q"]);
});

test("getDragUnits expands ordered lists too", () => {
  const root = document.createElement("div");
  root.innerHTML = "<ol><li>one</li><li>two</li></ol>";
  expect(getDragUnits(root).map((u) => u.textContent)).toEqual(["one", "two"]);
});

test("dragUnitClass distinguishes list items from blocks", () => {
  const li = document.createElement("li");
  const p = document.createElement("p");
  expect(dragUnitClass(li)).toBe("list-item");
  expect(dragUnitClass(p)).toBe("block");
});

test("dropSide picks before above the midpoint and after below it", () => {
  // a unit spanning y=[100,140], midpoint 120
  expect(dropSide(100, 40, 110)).toBe("before");
  expect(dropSide(100, 40, 130)).toBe("after");
  expect(dropSide(100, 40, 120)).toBe("after");
});

test("mounts a block-drag handle when editable and enableBlockDrag is set", async () => {
  const { container } = render(
    <RichTextEditor editable enableBlockDrag defaultContent="<p>one</p>" />,
  );
  // the editor is client-only (mounts behind an effect), so wait for it
  await waitFor(() =>
    expect(
      container.querySelector(`[aria-label="${DRAG_HANDLE_LABEL}"]`),
    ).not.toBeNull(),
  );
});

test("mounts no block-drag handle when enableBlockDrag is not set", async () => {
  const { container } = render(
    <RichTextEditor editable defaultContent="<p>one</p>" />,
  );
  // wait for the editor surface itself, then assert the handle is absent
  await waitFor(() =>
    expect(container.querySelector('[contenteditable="true"]')).not.toBeNull(),
  );
  expect(
    container.querySelector(`[aria-label="${DRAG_HANDLE_LABEL}"]`),
  ).toBeNull();
});

test("mounts no block-drag handle in read-only mode even with enableBlockDrag", async () => {
  const { container } = render(
    <RichTextEditor
      editable={false}
      enableBlockDrag
      defaultContent="<p>one</p>"
    />,
  );
  await waitFor(() =>
    expect(container.querySelector("[data-lexical-editor]")).not.toBeNull(),
  );
  expect(
    container.querySelector(`[aria-label="${DRAG_HANDLE_LABEL}"]`),
  ).toBeNull();
});

test("read-only editor opens a link on click (ClickableLinkPlugin)", async () => {
  const opened: string[] = [];
  const originalOpen = window.open;
  window.open = ((url?: string | URL) => {
    opened.push(String(url));
    return null;
    // biome-ignore lint/suspicious/noExplicitAny: test stub for window.open
  }) as any;

  try {
    const { container } = render(
      <RichTextEditor
        editable={false}
        defaultContent='<p><a href="https://omni.dev">site</a></p>'
      />,
    );

    // the editor mounts behind an effect; wait for the anchor inside it
    await waitFor(() => {
      expect(container.querySelector("[data-lexical-editor] a")).not.toBeNull();
    });

    container
      .querySelector<HTMLAnchorElement>("[data-lexical-editor] a")!
      .click();

    await waitFor(() => expect(opened.length).toBeGreaterThan(0));
    expect(opened[0]).toContain("omni.dev");
  } finally {
    window.open = originalOpen;
  }
});

test("linkFromText treats a lone URL or email as a link href", () => {
  expect(linkFromText("https://omni.dev")).toBe("https://omni.dev");
  expect(linkFromText("  www.omni.dev  ")).toBe("https://www.omni.dev");
  expect(linkFromText("hey@omni.dev")).toBe("mailto:hey@omni.dev");
});

test("linkFromText ignores multi-token or non-URL pastes", () => {
  expect(linkFromText("see https://omni.dev now")).toBeNull();
  expect(linkFromText("just some words")).toBeNull();
  expect(linkFromText("")).toBeNull();
});

test("collapses a markdown link into a labeled anchor", () => {
  expect(linkifyMarkdownLinks("see [the docs](https://omni.dev) now")).toBe(
    'see <a href="https://omni.dev">the docs</a> now',
  );
});

test("supports mailto and relative targets in markdown links", () => {
  expect(linkifyMarkdownLinks("[mail](mailto:a@b.com) and [post](/p/1)")).toBe(
    '<a href="mailto:a@b.com">mail</a> and <a href="/p/1">post</a>',
  );
});

test("ignores markdown-link syntax whose target is not a real link", () => {
  expect(linkifyMarkdownLinks("a [label](not-a-url) here")).toBe(
    "a [label](not-a-url) here",
  );
});

test("does not rewrite markdown-link syntax already inside an anchor", () => {
  const html = '<a href="https://omni.dev">[x](https://evil.com)</a>';
  expect(linkifyMarkdownLinks(html)).toBe(html);
});

test("RichTextContent renders a pasted markdown link as a labeled link", () => {
  // the exact shape stored for backfeed post #22: a pasted markdown link the
  // keystroke-only MarkdownShortcutPlugin never converted
  const { container } = render(
    <RichTextContent html='<p><span style="white-space: pre-wrap;">a [system gesture](https://developer.apple.com/design/gestures).</span></p>' />,
  );
  const anchor = container.querySelector("a");
  expect(anchor?.getAttribute("href")).toBe(
    "https://developer.apple.com/design/gestures",
  );
  expect(anchor?.textContent).toBe("system gesture");
  // the literal markdown brackets must not survive in the rendered text
  expect(container.textContent).not.toContain("](");
});

test("linkifies a bare http URL in text", () => {
  expect(linkifyBareUrls("Visit https://example.com today")).toBe(
    'Visit <a href="https://example.com">https://example.com</a> today',
  );
});

test("leaves trailing sentence punctuation outside the link", () => {
  expect(linkifyBareUrls("See https://example.com.")).toBe(
    'See <a href="https://example.com">https://example.com</a>.',
  );
});

test("prefixes scheme-less www links with https", () => {
  expect(linkifyBareUrls("www.example.com")).toBe(
    '<a href="https://www.example.com">www.example.com</a>',
  );
});

test("linkifies bare email addresses as mailto links", () => {
  expect(linkifyBareUrls("ping me at a@b.com")).toBe(
    'ping me at <a href="mailto:a@b.com">a@b.com</a>',
  );
});

test("does not double-wrap a URL already inside an anchor", () => {
  const html = '<a href="https://example.com">https://example.com</a>';
  expect(linkifyBareUrls(html)).toBe(html);
});

test("never matches inside tag attributes", () => {
  const html = '<a href="https://example.com">click here</a>';
  expect(linkifyBareUrls(html)).toBe(html);
});

test("leaves plain text without links untouched", () => {
  expect(linkifyBareUrls("just some words, e.g. nothing here")).toBe(
    "just some words, e.g. nothing here",
  );
});

test("linkifies a URL nested in other markup", () => {
  expect(linkifyBareUrls("<p>see https://example.com</p>")).toBe(
    '<p>see <a href="https://example.com">https://example.com</a></p>',
  );
});

test("RichTextContent renders a bare URL as a new-tab link", () => {
  const { container } = render(
    <RichTextContent html="<p>Docs at https://omni.dev</p>" />,
  );
  const anchor = container.querySelector("a");
  expect(anchor?.getAttribute("href")).toBe("https://omni.dev");
  expect(anchor?.getAttribute("target")).toBe("_blank");
  expect(anchor?.getAttribute("rel")).toContain("noopener");
});

test("RichTextContent opens existing links in a new tab", () => {
  const { container } = render(
    <RichTextContent html='<p><a href="https://omni.dev">site</a></p>' />,
  );
  const anchor = container.querySelector("a");
  expect(anchor?.getAttribute("target")).toBe("_blank");
  expect(anchor?.getAttribute("rel")).toContain("noopener");
});

test("RichTextContent keeps relative internal links in the same tab", () => {
  const { container } = render(
    <RichTextContent html='<p><a href="/workspaces/acme/123">#123</a></p>' />,
  );
  const anchor = container.querySelector("a");
  expect(anchor?.getAttribute("target")).toBeNull();
  expect(anchor?.getAttribute("rel")).toBeNull();
});

test("the mention menu renders inside the editor, not document.body", async () => {
  const { $createParagraphNode, $createTextNode, $getRoot } = await import(
    "lexical"
  );

  const { container } = render(
    <RichTextEditor
      mentionItems={[{ id: "1", label: "alice", url: "/u/1" }]}
    />,
  );

  const editable = await waitFor(() => {
    const el = container.querySelector("[contenteditable]");
    if (!el) throw new Error("editor not mounted");
    return el as HTMLElement & {
      __lexicalEditor: import("lexical").LexicalEditor;
    };
  });

  editable.__lexicalEditor.update(() => {
    const text = $createTextNode("@al");
    $getRoot().clear().append($createParagraphNode().append(text));
    text.select(3, 3);
  });

  const option = await waitFor(() => {
    const el = Array.from(document.querySelectorAll("li")).find(
      (li) => li.textContent === "@alice",
    );
    if (!el) throw new Error("menu not open");
    return el;
  });

  expect(container.contains(option)).toBe(true);
});

test("RichTextContent wraps long unbroken runs such as URLs", () => {
  const { container } = render(
    <RichTextContent html={`<p>https://example.com/${"a".repeat(200)}</p>`} />,
  );
  expect((container.firstChild as HTMLElement).className).toContain(
    "wrap-anywhere",
  );
});
