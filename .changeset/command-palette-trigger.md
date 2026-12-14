---
"@omnidotdev/thornberry": minor
---

Command palette: a new `CommandPaletteTrigger` button opens the palette from a header, labeled with its shortcut (`⌘K` on Apple platforms, `Ctrl+K` elsewhere), and can collapse to its icon below a breakpoint. An action can now carry a `description`, shown muted after its label and matched by search, and actions that share a label stay separately selectable (before, the second of two same-named actions could not be picked from the keyboard). Search matches labels, descriptions, and keywords, never ids. Pass `loading` while actions are still being fetched to show a loading line in place of "No results found." The palette now has a docs page
