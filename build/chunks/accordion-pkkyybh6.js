// src/registry/thornberry/components/use-hotkeys.tsx
import {
  HotkeysProvider as HotkeysProvider2,
  normalizeHotkey,
  useHotkey as useHotkey2
} from "@tanstack/react-hotkeys";
import { useMemo } from "react";
var GLOBAL_HOTKEYS2 = {
  commandPalette: "Mod+K",
  toggleTheme: "T",
  toggleSidebar: "B",
  showShortcuts: "?"
};
var MODIFIERS = {
  mod: "Mod",
  ctrl: "Control",
  control: "Control",
  shift: "Shift",
  alt: "Alt",
  option: "Alt",
  meta: "Meta",
  cmd: "Meta",
  command: "Meta"
};
var NAMED_KEYS = {
  slash: "/",
  backslash: "\\",
  comma: ",",
  period: ".",
  dot: ".",
  minus: "-",
  equal: "=",
  semicolon: ";",
  quote: "'",
  backquote: "`",
  bracketleft: "[",
  bracketright: "]",
  esc: "Escape",
  escape: "Escape",
  enter: "Enter",
  return: "Enter",
  space: "Space",
  tab: "Tab",
  backspace: "Backspace",
  del: "Delete",
  delete: "Delete",
  insert: "Insert",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown",
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  arrowup: "ArrowUp",
  arrowdown: "ArrowDown",
  arrowleft: "ArrowLeft",
  arrowright: "ArrowRight"
};
var toChord = (binding) => {
  const tokens = binding.trim().split("+").map((token) => token.trim()).filter(Boolean);
  const modifiers = [];
  let key = "";
  for (const token of tokens) {
    const lower = token.toLowerCase();
    const modifier = MODIFIERS[lower];
    if (modifier) {
      if (!modifiers.includes(modifier))
        modifiers.push(modifier);
      continue;
    }
    key = NAMED_KEYS[lower] ?? (/^f\d{1,2}$/.test(lower) ? lower.toUpperCase() : null) ?? (token.length === 1 ? token.toUpperCase() : token);
  }
  if (key === "/" && modifiers.includes("Shift")) {
    modifiers.splice(modifiers.indexOf("Shift"), 1);
    key = "?";
  }
  return normalizeHotkey([...modifiers, key].join("+"));
};
var toHotkey2 = (binding) => toChord(binding);
var isApplePlatform = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);
var NAMED_KEY_GLYPHS = {
  slash: "/",
  space: "Space",
  escape: "Esc",
  esc: "Esc",
  enter: "Enter",
  return: "Enter",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  comma: ",",
  period: ".",
  dot: "."
};
var hotkeyLabel2 = (hotkey) => {
  const apple = isApplePlatform();
  const parts = hotkey.split("+");
  const normalized = parts.map((part) => part.trim().toLowerCase());
  if (normalized.length === 2 && normalized.includes("shift") && normalized.includes("slash")) {
    return "?";
  }
  return parts.map((part) => {
    const lower = part.toLowerCase();
    if (lower === "mod")
      return apple ? "⌘" : "Ctrl";
    if (lower === "shift")
      return apple ? "⇧" : "Shift";
    if (lower === "alt" || lower === "option")
      return apple ? "⌥" : "Alt";
    if (lower === "ctrl" || lower === "control")
      return apple ? "⌃" : "Ctrl";
    if (lower === "meta" || lower === "cmd" || lower === "command")
      return apple ? "⌘" : "Meta";
    const glyph = NAMED_KEY_GLYPHS[lower];
    if (glyph)
      return glyph;
    return part.length === 1 ? part.toUpperCase() : part;
  }).join(apple ? "" : "+");
};
var useHotkeys2 = (keys, callback, optionsOrDeps, _deps) => {
  const options = optionsOrDeps && !Array.isArray(optionsOrDeps) ? optionsOrDeps : {};
  const bindingKey = (typeof keys === "string" ? keys.split(",") : keys).map((binding) => binding.trim()).filter(Boolean).join(",");
  const hotkey = useMemo(() => {
    const [first, ...alternates] = bindingKey.split(",").filter(Boolean).map(toChord);
    if (!first)
      return null;
    return alternates.length ? { default: first, alternates } : first;
  }, [bindingKey]);
  const ignoreInputs = !(options.enableOnFormTags || options.enableOnContentEditable);
  const hookOptions = {
    enabled: options.enabled ?? true,
    ignoreInputs,
    preventDefault: options.preventDefault ?? false,
    stopPropagation: false,
    eventType: options.keyup && !options.keydown ? "keyup" : "keydown",
    conflictBehavior: "allow",
    meta: options.description ? { description: options.description } : undefined
  };
  useHotkey2(hotkey, (event) => callback(event), hookOptions);
};
export { HotkeysProvider2, useHotkey2, GLOBAL_HOTKEYS2, toHotkey2, hotkeyLabel2, useHotkeys2 };
