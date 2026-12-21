---
"@omnidotdev/thornberry": minor
---

Keyboard shortcuts now run on TanStack Hotkeys, and `use-hotkeys` exports `useHotkey` for new shortcuts; existing `useHotkeys` calls keep working as before and are deprecated. `GLOBAL_HOTKEYS` now uses the TanStack format (`Mod+K`, `?`), so apps that pass it straight to `react-hotkeys-hook` should switch those calls to `useHotkey`.
