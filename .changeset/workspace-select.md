---
"@omnidotdev/thornberry": minor
---

Add `WorkspaceSelect`, the standard workspace picker for forms, and `WorkspaceMenu`, the switcher's menu opened from any trigger, so every place a workspace is picked shows the same logo, name, Personal badge, and `@handle` as the switcher. The switcher now also exports `toWorkspaceOption`, `WorkspaceAvatar`, `WorkspaceLabel`, `WorkspaceRow`, and `WorkspaceStatus` for mapping and listing workspaces the same way everywhere. Workspace avatars are now hidden from screen readers beside a name (no more name read twice), the fallback letter handles emoji, and type-ahead in the switcher matches a workspace's name rather than its avatar letter.
