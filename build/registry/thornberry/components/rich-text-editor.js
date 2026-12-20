import {
  Button2
} from "../../../chunks/accordion-h4yrvya3.js";
import"../../../chunks/accordion-gc0pt2r1.js";
import {
  checkImageSrc2,
  RichTextImageNode2,
  getRichTextImageSummary2,
  RichTextImages2,
  RichTextImageToolbarControls2
} from "../../../chunks/accordion-7r5b3ej9.js";
import {
  checkButtonHref2,
  RichTextButtonNode2,
  RichTextButtons2,
  RichTextButtonToolbarControl2
} from "../../../chunks/accordion-xabbvh5f.js";
import {
  Skeleton2
} from "../../../chunks/accordion-htat80e9.js";
import {
  cn
} from "../../../chunks/accordion-81fr4sax.js";

// src/registry/thornberry/components/rich-text-editor.tsx
import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html";
import {
  $createLinkNode,
  AutoLinkNode,
  LinkNode,
  TOGGLE_LINK_COMMAND
} from "@lexical/link";
import {
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListItemNode,
  ListNode
} from "@lexical/list";
import {
  BOLD_ITALIC_STAR,
  BOLD_ITALIC_UNDERSCORE,
  BOLD_STAR,
  BOLD_UNDERSCORE,
  CHECK_LIST,
  HEADING,
  INLINE_CODE,
  ITALIC_STAR,
  ITALIC_UNDERSCORE,
  LINK as LINK_TRANSFORMER,
  ORDERED_LIST,
  QUOTE,
  STRIKETHROUGH,
  UNORDERED_LIST
} from "@lexical/markdown";
import {
  AutoLinkPlugin,
  createLinkMatcherWithRegExp
} from "@lexical/react/LexicalAutoLinkPlugin";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { ClickableLinkPlugin } from "@lexical/react/LexicalClickableLinkPlugin";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { TabIndentationPlugin } from "@lexical/react/LexicalTabIndentationPlugin";
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  useBasicTypeaheadTriggerMatch
} from "@lexical/react/LexicalTypeaheadMenuPlugin";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import DOMPurify from "isomorphic-dompurify";
import {
  $createParagraphNode,
  $createTextNode,
  $getNearestNodeFromDOMNode,
  $getNodeByKey,
  $getRoot,
  $getSelection,
  $insertNodes,
  $isRangeSelection,
  $setSelection,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  KEY_MODIFIER_COMMAND,
  PASTE_COMMAND
} from "lexical";
import {
  Bold,
  GripVertical,
  Italic,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { jsx, jsxs, Fragment } from "react/jsx-runtime";
var defaultTheme = {
  paragraph: "mb-2 last:mb-0",
  heading: {
    h1: "mt-4 mb-2 font-bold text-xl first:mt-0",
    h2: "mt-3 mb-2 font-bold text-lg first:mt-0",
    h3: "mt-3 mb-1 font-semibold text-base first:mt-0"
  },
  text: {
    bold: "font-semibold",
    italic: "italic",
    strikethrough: "line-through",
    underline: "underline",
    code: "rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]"
  },
  list: {
    ul: "mb-2 ml-5 list-disc",
    ol: "mb-2 ml-5 list-decimal",
    listitem: "mb-1",
    listitemUnchecked: "before:text-muted-foreground before:content-['○']",
    listitemChecked: "text-muted-foreground line-through before:text-primary before:content-['✓']"
  },
  link: "text-primary underline underline-offset-2 hover:opacity-80",
  quote: "my-2 border-border border-l-2 pl-3 text-muted-foreground italic"
};
var CHECKLIST_ITEM_GEOMETRY = "relative list-none pl-6 before:absolute before:top-1 before:left-0 before:h-4 before:w-4 before:cursor-pointer before:text-center before:leading-4";
var NESTED_LIST_ITEM_GEOMETRY = "list-none before:hidden after:hidden";
var MARKDOWN_TRANSFORMERS = [
  HEADING,
  QUOTE,
  UNORDERED_LIST,
  ORDERED_LIST,
  CHECK_LIST,
  BOLD_ITALIC_STAR,
  BOLD_ITALIC_UNDERSCORE,
  BOLD_STAR,
  BOLD_UNDERSCORE,
  ITALIC_STAR,
  ITALIC_UNDERSCORE,
  STRIKETHROUGH,
  INLINE_CODE,
  LINK_TRANSFORMER
];
var URL_MATCHER = /((https?:\/\/(www\.)?)|(www\.))[-\w@:%.+~#=]{1,256}\.[a-z]{2,6}\b([-\w@:%+.~#?&/=]*)/i;
var EMAIL_MATCHER = /[\w.+-]+@([\w-]+\.)+[a-z]{2,}/i;
var AUTO_LINK_MATCHERS = [
  createLinkMatcherWithRegExp(URL_MATCHER, (text) => text.startsWith("http") ? text : `https://${text}`),
  createLinkMatcherWithRegExp(EMAIL_MATCHER, (text) => `mailto:${text}`)
];
var linkFromText = (text) => {
  const value = text.trim();
  if (!value || /\s/.test(value))
    return null;
  if (/^https?:\/\/\S+$/i.test(value))
    return value;
  if (/^www\.\S+$/i.test(value))
    return `https://${value}`;
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value))
    return `mailto:${value}`;
  return null;
};
var exportToHtml = (editor) => {
  let html = "";
  editor.getEditorState().read(() => {
    html = $generateHtmlFromNodes(editor);
  });
  return html;
};
var getTextContent = (editor) => {
  let text = "";
  editor.getEditorState().read(() => {
    text = $getRoot().getTextContent();
  });
  return text;
};
var isEditorEmpty = (editor) => {
  let empty = true;
  editor.getEditorState().read(() => {
    empty = $getRoot().getTextContent().trim().length === 0;
  });
  return empty;
};
var importFromHtml = (editor, html) => {
  editor.update(() => {
    const dom = new DOMParser().parseFromString(html, "text/html");
    const nodes = $generateNodesFromDOM(editor, dom);
    const root = $getRoot();
    root.clear();
    $insertNodes(nodes);
    $setSelection(null);
  });
};
var ToolbarButton = ({
  label,
  children,
  className,
  ...rest
}) => /* @__PURE__ */ jsx(Button2, {
  type: "button",
  size: "icon",
  variant: "ghost",
  "aria-label": label,
  title: label,
  className: cn("size-8", className),
  onMouseDown: (event) => event.preventDefault(),
  ...rest,
  children
});
var Toolbar = ({
  enableChecklist,
  enableImages,
  enableButtons,
  className
}) => {
  const [editor] = useLexicalComposerContext();
  const format = (type) => editor.dispatchCommand(FORMAT_TEXT_COMMAND, type);
  const insertLink = () => {
    const url = window.prompt("Link URL");
    if (url)
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, url.trim());
  };
  return /* @__PURE__ */ jsxs("div", {
    className: cn("relative flex items-center gap-0.5 border-input border-b px-1 py-1", className),
    children: [
      /* @__PURE__ */ jsx(ToolbarButton, {
        label: "Bold",
        onClick: () => format("bold"),
        children: /* @__PURE__ */ jsx(Bold, {})
      }),
      /* @__PURE__ */ jsx(ToolbarButton, {
        label: "Italic",
        onClick: () => format("italic"),
        children: /* @__PURE__ */ jsx(Italic, {})
      }),
      /* @__PURE__ */ jsx(ToolbarButton, {
        label: "Bulleted list",
        onClick: () => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined),
        children: /* @__PURE__ */ jsx(List, {})
      }),
      /* @__PURE__ */ jsx(ToolbarButton, {
        label: "Numbered list",
        onClick: () => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined),
        children: /* @__PURE__ */ jsx(ListOrdered, {})
      }),
      enableChecklist && /* @__PURE__ */ jsx(ToolbarButton, {
        label: "Checklist",
        onClick: () => editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined),
        children: /* @__PURE__ */ jsx(ListChecks, {})
      }),
      /* @__PURE__ */ jsx(ToolbarButton, {
        label: "Link",
        onClick: insertLink,
        children: /* @__PURE__ */ jsx(LinkIcon, {})
      }),
      enableImages && /* @__PURE__ */ jsx(RichTextImageToolbarControls2, {
        renderButton: ({ label, icon, onClick, pressed }) => /* @__PURE__ */ jsx(ToolbarButton, {
          label,
          "aria-pressed": pressed,
          onClick,
          children: icon
        }, label)
      }),
      enableButtons && /* @__PURE__ */ jsx(RichTextButtonToolbarControl2, {
        renderButton: ({ label, icon, onClick, pressed }) => /* @__PURE__ */ jsx(ToolbarButton, {
          label,
          "aria-pressed": pressed,
          "aria-expanded": pressed,
          onClick,
          children: icon
        })
      })
    ]
  });
};
var EditablePlugin = ({ editable }) => {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    editor.setEditable(editable);
  }, [editor, editable]);
  return null;
};
var DRAG_HANDLE_GUTTER = 4;
var DROP_LINE_INSET = 24;
var getDragUnits = (rootEl) => {
  const units = [];
  for (const child of Array.from(rootEl.children)) {
    if (!(child instanceof HTMLElement))
      continue;
    if (child.tagName === "UL" || child.tagName === "OL") {
      for (const li of Array.from(child.children)) {
        if (li instanceof HTMLElement && li.tagName === "LI")
          units.push(li);
      }
    } else {
      units.push(child);
    }
  }
  return units;
};
var dragUnitClass = (el) => el.tagName === "LI" ? "list-item" : "block";
var dropSide = (top, height, clientY) => clientY < top + height / 2 ? "before" : "after";
var buildBlockDragImage = (unit) => {
  const rect = unit.getBoundingClientRect();
  const preview = unit.cloneNode(true);
  preview.setAttribute("data-block-drag-image", "");
  preview.className = cn(unit.className, "rounded-md border border-border bg-background px-3 py-2 text-sm shadow-lg");
  Object.assign(preview.style, {
    position: "fixed",
    top: "-10000px",
    left: "-10000px",
    width: `${Math.round(rect.width)}px`,
    margin: "0",
    boxSizing: "border-box",
    pointerEvents: "none"
  });
  document.body.appendChild(preview);
  return preview;
};
var BlockDragPlugin = ({ anchorElem }) => {
  const [editor] = useLexicalComposerContext();
  const handleRef = useRef(null);
  const lineRef = useRef(null);
  const hoveredUnitRef = useRef(null);
  const dragRef = useRef(null);
  const dropRef = useRef(null);
  const unitNodeKey = useCallback((unit) => {
    let key = "";
    editor.read(() => {
      const node = $getNearestNodeFromDOMNode(unit);
      if (node)
        key = node.getKey();
    });
    return key;
  }, [editor]);
  useEffect(() => {
    const rootEl = editor.getRootElement();
    if (!rootEl)
      return;
    const placeHandle = (unit) => {
      const el = handleRef.current;
      if (!el)
        return;
      if (!unit) {
        el.style.opacity = "0";
        return;
      }
      const a = anchorElem.getBoundingClientRect();
      const u = unit.getBoundingClientRect();
      const top = u.top - a.top + (u.height - el.offsetHeight) / 2 + anchorElem.scrollTop;
      el.style.transform = `translate(${DRAG_HANDLE_GUTTER}px, ${Math.round(top)}px)`;
      el.style.opacity = "1";
    };
    const placeLine = (unit, side) => {
      const line = lineRef.current;
      if (!line)
        return;
      const a = anchorElem.getBoundingClientRect();
      const u = unit.getBoundingClientRect();
      const edge = side === "before" ? u.top : u.bottom;
      line.style.transform = `translate(${DROP_LINE_INSET}px, ${Math.round(edge - a.top + anchorElem.scrollTop)}px)`;
      line.style.width = `${Math.round(u.width)}px`;
      line.style.opacity = "1";
    };
    const hideLine = () => {
      if (lineRef.current)
        lineRef.current.style.opacity = "0";
    };
    const unitAtY = (clientY, kind) => {
      const units = kind ? getDragUnits(rootEl).filter((u) => dragUnitClass(u) === kind) : getDragUnits(rootEl);
      let nearest = null;
      let nearestDist = Number.POSITIVE_INFINITY;
      for (const u of units) {
        const r = u.getBoundingClientRect();
        if (clientY >= r.top && clientY <= r.bottom)
          return u;
        const dist = clientY < r.top ? r.top - clientY : clientY - r.bottom;
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = u;
        }
      }
      return nearest;
    };
    const onMouseMove = (e) => {
      if (dragRef.current)
        return;
      const unit = unitAtY(e.clientY);
      hoveredUnitRef.current = unit;
      placeHandle(unit);
    };
    const onMouseLeave = () => {
      if (dragRef.current)
        return;
      hoveredUnitRef.current = null;
      placeHandle(null);
    };
    const onDragOver = (e) => {
      const drag = dragRef.current;
      if (!drag)
        return;
      e.preventDefault();
      const unit = unitAtY(e.clientY, drag.kind);
      if (!unit) {
        dropRef.current = null;
        hideLine();
        return;
      }
      const r = unit.getBoundingClientRect();
      const side = dropSide(r.top, r.height, e.clientY);
      const key = unitNodeKey(unit);
      dropRef.current = key ? { key, side } : null;
      placeLine(unit, side);
    };
    const endDrag = () => {
      dragRef.current = null;
      dropRef.current = null;
      hideLine();
      placeHandle(null);
    };
    const onDrop = (e) => {
      const drag = dragRef.current;
      if (!drag)
        return;
      e.preventDefault();
      const drop = dropRef.current;
      if (drop && drop.key !== drag.key) {
        editor.update(() => {
          const dragged = $getNodeByKey(drag.key);
          const target = $getNodeByKey(drop.key);
          if (dragged && target && dragged !== target) {
            if (drop.side === "after")
              target.insertAfter(dragged);
            else
              target.insertBefore(dragged);
          }
        });
      }
      endDrag();
    };
    anchorElem.addEventListener("mousemove", onMouseMove);
    anchorElem.addEventListener("mouseleave", onMouseLeave);
    anchorElem.addEventListener("dragover", onDragOver);
    anchorElem.addEventListener("drop", onDrop);
    anchorElem.addEventListener("dragend", endDrag);
    return () => {
      anchorElem.removeEventListener("mousemove", onMouseMove);
      anchorElem.removeEventListener("mouseleave", onMouseLeave);
      anchorElem.removeEventListener("dragover", onDragOver);
      anchorElem.removeEventListener("drop", onDrop);
      anchorElem.removeEventListener("dragend", endDrag);
    };
  }, [editor, anchorElem, unitNodeKey]);
  const onHandleDragStart = (e) => {
    const unit = hoveredUnitRef.current;
    const key = unit ? unitNodeKey(unit) : "";
    if (!unit || !key) {
      e.preventDefault();
      return;
    }
    dragRef.current = { key, kind: dragUnitClass(unit) };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", "");
    const preview = buildBlockDragImage(unit);
    e.dataTransfer.setDragImage(preview, 12, 16);
    requestAnimationFrame(() => preview.remove());
  };
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsx("div", {
        ref: handleRef,
        draggable: true,
        onDragStart: onHandleDragStart,
        "data-block-drag-handle": true,
        "aria-label": "Drag to reorder block",
        role: "button",
        tabIndex: -1,
        className: "hover:bg-muted absolute top-0 left-0 flex cursor-grab rounded-sm px-0.5 py-1 opacity-0 transition-all duration-150 ease-out will-change-transform active:cursor-grabbing",
        children: /* @__PURE__ */ jsx(GripVertical, {
          className: "text-muted-foreground size-4"
        })
      }),
      /* @__PURE__ */ jsx("div", {
        ref: lineRef,
        className: "bg-primary pointer-events-none absolute top-0 left-0 h-0.5 rounded-full opacity-0 transition-all duration-150 ease-out will-change-transform"
      })
    ]
  });
};
var LinkShortcutsPlugin = () => {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    const unregisterPaste = editor.registerCommand(PASTE_COMMAND, (event) => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection) || selection.isCollapsed()) {
        return false;
      }
      const data = "clipboardData" in event ? event.clipboardData : ("dataTransfer" in event) ? event.dataTransfer : null;
      const href = linkFromText(data?.getData("text/plain") ?? "");
      if (!href)
        return false;
      event.preventDefault();
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, href);
      return true;
    }, COMMAND_PRIORITY_LOW);
    const unregisterShortcut = editor.registerCommand(KEY_MODIFIER_COMMAND, (event) => {
      const isLinkShortcut = (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k";
      if (!isLinkShortcut)
        return false;
      const selection = $getSelection();
      if (!$isRangeSelection(selection) || selection.isCollapsed()) {
        return false;
      }
      event.preventDefault();
      const url = window.prompt("Link URL");
      if (url?.trim()) {
        editor.dispatchCommand(TOGGLE_LINK_COMMAND, url.trim());
      }
      return true;
    }, COMMAND_PRIORITY_LOW);
    return () => {
      unregisterPaste();
      unregisterShortcut();
    };
  }, [editor]);
  return null;
};
var EditorApiPlugin = ({
  editorApi,
  defaultContent
}) => {
  const [editor] = useLexicalComposerContext();
  const seeded = useRef(false);
  useEffect(() => {
    if (defaultContent && !seeded.current) {
      seeded.current = true;
      importFromHtml(editor, defaultContent);
    }
  }, [editor, defaultContent]);
  useEffect(() => {
    if (!editorApi)
      return;
    editorApi.current = {
      clearContent: () => editor.update(() => {
        const root = $getRoot();
        root.clear();
        const paragraph = $createParagraphNode();
        root.append(paragraph);
        paragraph.select();
      }),
      focus: () => editor.focus(() => editor.update(() => {
        $getRoot().selectEnd();
      }))
    };
  }, [editor, editorApi]);
  return null;
};

class MentionTypeaheadOption extends MenuOption {
  item;
  constructor(item) {
    super(item.id);
    this.item = item;
  }
}
var MentionTypeahead = ({
  items,
  parent
}) => {
  const [editor] = useLexicalComposerContext();
  const [query, setQuery] = useState(null);
  const triggerFn = useBasicTypeaheadTriggerMatch("@", { minLength: 0 });
  const options = useMemo(() => {
    const normalized = (query ?? "").toLowerCase();
    return items.filter((item) => item.label.toLowerCase().includes(normalized)).slice(0, 6).map((item) => new MentionTypeaheadOption(item));
  }, [items, query]);
  const onSelectOption = useCallback((option, nodeToReplace, closeMenu) => {
    editor.update(() => {
      const mention = $createLinkNode(option.item.url ?? "#");
      mention.append($createTextNode(`@${option.item.label}`));
      if (nodeToReplace)
        nodeToReplace.replace(mention);
      const trailing = $createTextNode(" ");
      mention.insertAfter(trailing);
      trailing.select();
      closeMenu();
    });
  }, [editor]);
  return /* @__PURE__ */ jsx(LexicalTypeaheadMenuPlugin, {
    onQueryChange: setQuery,
    onSelectOption,
    triggerFn,
    options,
    parent: parent ?? undefined,
    menuRenderFn: (anchorRef, { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex }) => anchorRef.current && options.length ? createPortal(/* @__PURE__ */ jsx("ul", {
      className: "bg-popover text-popover-foreground z-50 max-h-56 min-w-44 overflow-auto rounded-md border p-1 shadow-md",
      children: options.map((option, index) => /* @__PURE__ */ jsxs("li", {
        className: cn("cursor-pointer rounded-sm px-2 py-1.5 text-sm", selectedIndex === index && "bg-muted"),
        onMouseEnter: () => setHighlightedIndex(index),
        onMouseDown: (event) => {
          event.preventDefault();
          selectOptionAndCleanUp(option);
        },
        children: [
          "@",
          option.item.label
        ]
      }, option.key))
    }), anchorRef.current) : null
  });
};

class IssueReferenceOption extends MenuOption {
  item;
  constructor(item) {
    super(String(item.id));
    this.item = item;
  }
}
var IssueReferenceTypeahead = ({
  items,
  parent
}) => {
  const [editor] = useLexicalComposerContext();
  const [query, setQuery] = useState(null);
  const triggerFn = useBasicTypeaheadTriggerMatch("#", { minLength: 0 });
  const options = useMemo(() => {
    const normalized = (query ?? "").toLowerCase();
    return items.filter((item) => String(item.number).startsWith(normalized) || item.title.toLowerCase().includes(normalized)).slice(0, 6).map((item) => new IssueReferenceOption(item));
  }, [items, query]);
  const onSelectOption = useCallback((option, nodeToReplace, closeMenu) => {
    editor.update(() => {
      const reference = $createTextNode(`#${option.item.number}`);
      if (nodeToReplace)
        nodeToReplace.replace(reference);
      const trailing = $createTextNode(" ");
      reference.insertAfter(trailing);
      trailing.select();
      closeMenu();
    });
  }, [editor]);
  return /* @__PURE__ */ jsx(LexicalTypeaheadMenuPlugin, {
    onQueryChange: setQuery,
    onSelectOption,
    triggerFn,
    options,
    parent: parent ?? undefined,
    menuRenderFn: (anchorRef, { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex }) => anchorRef.current && options.length ? createPortal(/* @__PURE__ */ jsx("ul", {
      className: "bg-popover text-popover-foreground z-50 max-h-56 max-w-72 min-w-56 overflow-auto rounded-md border p-1 shadow-md",
      children: options.map((option, index) => /* @__PURE__ */ jsxs("li", {
        className: cn("flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm", selectedIndex === index && "bg-muted"),
        onMouseEnter: () => setHighlightedIndex(index),
        onMouseDown: (event) => {
          event.preventDefault();
          selectOptionAndCleanUp(option);
        },
        children: [
          /* @__PURE__ */ jsxs("span", {
            className: "text-muted-foreground shrink-0 font-medium",
            children: [
              "#",
              option.item.number
            ]
          }),
          /* @__PURE__ */ jsx("span", {
            className: "truncate",
            children: option.item.title
          })
        ]
      }, option.key))
    }), anchorRef.current) : null
  });
};
var RichTextEditor = ({
  editorApi,
  onUpdate,
  defaultContent,
  editable = true,
  placeholder,
  hideToolbar = false,
  toolbarClassName,
  mentionItems,
  issueReferenceItems,
  enableChecklist,
  enableBlockDrag,
  images,
  buttons,
  extraNodes,
  plugins,
  theme,
  skeletonClassName,
  className,
  editorClassName,
  ...rest
}) => {
  const [mounted, setMounted] = useState(false);
  const [isEmpty, setIsEmpty] = useState(!defaultContent);
  const [anchorElem, setAnchorElem] = useState(null);
  const onAnchorRef = useCallback((el) => {
    if (el !== null) {
      setAnchorElem(el);
    }
  }, []);
  const blockDragEnabled = Boolean(enableBlockDrag) && editable;
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return /* @__PURE__ */ jsx(Skeleton2, {
      className: cn("h-24 w-full rounded-md", skeletonClassName ?? className),
      ...rest
    });
  }
  const baseTheme = theme ?? defaultTheme;
  const editorTheme = {
    ...baseTheme,
    list: {
      ...baseTheme.list,
      nested: {
        ...baseTheme.list?.nested,
        listitem: cn(NESTED_LIST_ITEM_GEOMETRY, baseTheme.list?.nested?.listitem)
      },
      ...enableChecklist ? {
        listitemUnchecked: cn(CHECKLIST_ITEM_GEOMETRY, baseTheme.list?.listitemUnchecked ?? defaultTheme.list?.listitemUnchecked),
        listitemChecked: cn(CHECKLIST_ITEM_GEOMETRY, baseTheme.list?.listitemChecked ?? defaultTheme.list?.listitemChecked)
      } : {}
    }
  };
  const initialConfig = {
    namespace: "RichTextEditor",
    theme: editorTheme,
    editable,
    onError: (error) => console.error("Lexical error:", error),
    nodes: [
      HeadingNode,
      QuoteNode,
      ListNode,
      ListItemNode,
      LinkNode,
      AutoLinkNode,
      RichTextImageNode2,
      RichTextButtonNode2,
      ...extraNodes ?? []
    ]
  };
  const handleChange = (_state, editor) => {
    const imageSummary = images ? getRichTextImageSummary2(editor) : null;
    const empty = isEditorEmpty(editor) && !imageSummary?.count;
    setIsEmpty(empty);
    onUpdate?.({
      getHTML: () => exportToHtml(editor),
      getText: () => getTextContent(editor),
      isEmpty: empty,
      hasMissingAltText: imageSummary?.hasMissingAltText ?? false,
      isUploading: imageSummary?.isUploading ?? false,
      hasExternalImages: imageSummary?.hasExternalImages ?? false
    });
  };
  return /* @__PURE__ */ jsx("div", {
    className: cn("rounded-md border border-input bg-background text-sm focus-within:ring-1 focus-within:ring-ring", className),
    "data-rich-text-editor": "",
    ...rest,
    children: /* @__PURE__ */ jsx(LexicalComposer, {
      initialConfig,
      children: /* @__PURE__ */ jsx(RichTextImages2, {
        options: images,
        children: /* @__PURE__ */ jsxs(RichTextButtons2, {
          options: buttons,
          children: [
            !hideToolbar && editable && /* @__PURE__ */ jsx(Toolbar, {
              enableChecklist,
              enableImages: Boolean(images),
              enableButtons: Boolean(buttons),
              className: toolbarClassName
            }),
            /* @__PURE__ */ jsxs("div", {
              className: "relative",
              ref: onAnchorRef,
              children: [
                /* @__PURE__ */ jsx(RichTextPlugin, {
                  contentEditable: /* @__PURE__ */ jsx(ContentEditable, {
                    className: cn("min-h-20 px-3 py-2 text-base outline-none md:text-sm", "wrap-anywhere", blockDragEnabled && "pl-7", editorClassName),
                    spellCheck: true
                  }),
                  placeholder: placeholder && isEmpty ? /* @__PURE__ */ jsx("div", {
                    className: cn("pointer-events-none absolute top-2 left-3 select-none text-muted-foreground", blockDragEnabled && "left-7"),
                    children: placeholder
                  }) : null,
                  ErrorBoundary: LexicalErrorBoundary
                }),
                /* @__PURE__ */ jsx(HistoryPlugin, {}),
                /* @__PURE__ */ jsx(ListPlugin, {}),
                enableChecklist && /* @__PURE__ */ jsx(CheckListPlugin, {}),
                /* @__PURE__ */ jsx(TabIndentationPlugin, {}),
                /* @__PURE__ */ jsx(MarkdownShortcutPlugin, {
                  transformers: MARKDOWN_TRANSFORMERS
                }),
                /* @__PURE__ */ jsx(LinkPlugin, {}),
                /* @__PURE__ */ jsx(LinkShortcutsPlugin, {}),
                /* @__PURE__ */ jsx(AutoLinkPlugin, {
                  matchers: AUTO_LINK_MATCHERS
                }),
                /* @__PURE__ */ jsx(ClickableLinkPlugin, {}),
                mentionItems?.length ? /* @__PURE__ */ jsx(MentionTypeahead, {
                  items: mentionItems,
                  parent: anchorElem
                }) : null,
                issueReferenceItems?.length ? /* @__PURE__ */ jsx(IssueReferenceTypeahead, {
                  items: issueReferenceItems,
                  parent: anchorElem
                }) : null,
                blockDragEnabled && anchorElem ? /* @__PURE__ */ jsx(BlockDragPlugin, {
                  anchorElem
                }) : null,
                plugins,
                /* @__PURE__ */ jsx(OnChangePlugin, {
                  onChange: handleChange,
                  ignoreHistoryMergeTagChange: !images && !buttons
                }),
                /* @__PURE__ */ jsx(EditablePlugin, {
                  editable
                }),
                /* @__PURE__ */ jsx(EditorApiPlugin, {
                  editorApi,
                  defaultContent
                })
              ]
            })
          ]
        })
      })
    })
  });
};
var LINKIFY_PATTERN = /(?:https?:\/\/|www\.)[^\s<]+|[^\s<@]+@[^\s<@]+\.[a-z]{2,}/gi;
var TRAILING_PUNCTUATION = /[.,!?;:)\]]+$/;
var linkifyBareUrls = (html) => {
  let anchorDepth = 0;
  return html.split(/(<[^>]+>)/).map((segment) => {
    if (segment.startsWith("<")) {
      if (/^<a[\s>]/i.test(segment))
        anchorDepth++;
      else if (/^<\/a\s*>/i.test(segment) && anchorDepth > 0)
        anchorDepth--;
      return segment;
    }
    if (anchorDepth > 0)
      return segment;
    return segment.replace(LINKIFY_PATTERN, (match) => {
      const isEmail = match.includes("@") && !/^(https?:\/\/|www\.)/i.test(match);
      const trailing = isEmail ? "" : TRAILING_PUNCTUATION.exec(match)?.[0] ?? "";
      const core = trailing ? match.slice(0, -trailing.length) : match;
      const href = isEmail ? `mailto:${core}` : core.startsWith("http") ? core : `https://${core}`;
      return `<a href="${href}">${core}</a>${trailing}`;
    });
  }).join("");
};
var MARKDOWN_LINK_PATTERN = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)/g;
var linkifyMarkdownLinks = (html) => {
  let anchorDepth = 0;
  return html.split(/(<[^>]+>)/).map((segment) => {
    if (segment.startsWith("<")) {
      if (/^<a[\s>]/i.test(segment))
        anchorDepth++;
      else if (/^<\/a\s*>/i.test(segment) && anchorDepth > 0)
        anchorDepth--;
      return segment;
    }
    if (anchorDepth > 0)
      return segment;
    return segment.replace(MARKDOWN_LINK_PATTERN, (_match, text, url) => `<a href="${url}">${text}</a>`);
  }).join("");
};
var openLinksInNewTab = (node) => {
  const href = node.tagName === "A" ? node.getAttribute("href") : null;
  if (href && /^https?:\/\//i.test(href)) {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
};
var IMAGE_ATTRIBUTES = new Set(["src", "alt", "width"]);
var sanitizeImage = (node, allowInsecureHttp, isAllowedSrc) => {
  if (node.tagName !== "IMG") {
    for (const name of IMAGE_ATTRIBUTES) {
      if (name !== "alt")
        node.removeAttribute(name);
    }
    return;
  }
  const src = node.getAttribute("src");
  if (!src || checkImageSrc2(src, { allowInsecureHttp, isAllowedSrc }) !== "allowed") {
    node.remove();
    return;
  }
  for (const { name } of Array.from(node.attributes)) {
    if (!IMAGE_ATTRIBUTES.has(name))
      node.removeAttribute(name);
  }
  node.setAttribute("src", new URL(src.trim()).href);
  const width = (node.getAttribute("width") ?? "").trim();
  if (!/^\d+$/.test(width) || Number(width) === 0) {
    node.removeAttribute("width");
  }
};
var sanitizeButtonVariant = (node) => {
  if (!node.hasAttribute("data-variant"))
    return;
  const isButton = node.tagName === "A" && node.getAttribute("data-variant") === "button" && checkButtonHref2(node.getAttribute("href")).ok;
  if (!isButton)
    node.removeAttribute("data-variant");
};
var RichTextContent = ({
  html,
  fallback = null,
  allowImages = false,
  allowInsecureHttp = false,
  isAllowedSrc,
  className,
  ...rest
}) => {
  if (!html?.trim())
    return /* @__PURE__ */ jsx(Fragment, {
      children: fallback
    });
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    openLinksInNewTab(node);
    sanitizeButtonVariant(node);
    if (allowImages)
      sanitizeImage(node, allowInsecureHttp, isAllowedSrc);
  });
  const clean = DOMPurify.sanitize(linkifyBareUrls(linkifyMarkdownLinks(html)), {
    ALLOWED_TAGS: [
      "p",
      "br",
      "b",
      "strong",
      "i",
      "em",
      "u",
      "s",
      "code",
      "pre",
      "ul",
      "ol",
      "li",
      "a",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "blockquote",
      "span",
      ...allowImages ? ["img"] : []
    ],
    ALLOWED_ATTR: [
      "href",
      "target",
      "rel",
      "class",
      "data-variant",
      ...allowImages ? ["src", "alt", "width"] : []
    ]
  });
  DOMPurify.removeHook("afterSanitizeAttributes");
  return /* @__PURE__ */ jsx("div", {
    className: cn("wrap-anywhere", "[&_a[data-variant=button]]:inline-flex [&_a[data-variant=button]]:rounded-md [&_a[data-variant=button]]:bg-primary [&_a[data-variant=button]]:px-4 [&_a[data-variant=button]]:py-2 [&_a[data-variant=button]]:font-medium [&_a[data-variant=button]]:text-primary-foreground [&_a[data-variant=button]]:no-underline [&_a[data-variant=button]]:hover:opacity-90", "[&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:my-2 [&_blockquote]:border-border [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_blockquote]:italic [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_h1]:font-bold [&_h1]:text-xl [&_h2]:font-bold [&_h2]:text-lg [&_h3]:font-semibold [&_h3]:text-base [&_ol]:ml-5 [&_ol]:list-decimal [&_ol_ol]:list-[lower-alpha] [&_p:last-child]:mb-0 [&_p]:mb-2 [&_ul]:ml-5 [&_ul]:list-disc [&_ul_ul]:list-[circle]", className),
    dangerouslySetInnerHTML: { __html: clean },
    ...rest
  });
};
var rich_text_editor_default = RichTextEditor;
export {
  RichTextContent,
  RichTextEditor,
  rich_text_editor_default as default,
  dragUnitClass,
  dropSide,
  getDragUnits,
  linkFromText,
  linkifyBareUrls,
  linkifyMarkdownLinks
};
