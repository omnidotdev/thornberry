---
"@omnidotdev/thornberry": minor
---

New `AppUpdateNotice` (`@omnidotdev/thornberry/app-update`) and `appBuildId` Vite plugin (`@omnidotdev/thornberry/app-update-vite`) keep a tab left open across a deploy on the latest version. When the person comes back to a tab after a deploy, it reloads by itself if nothing would be lost; while text is unsent, a request is running, a dialog is open, or a page guard (`useReloadGuard`) holds it, a "<Product> has been updated" notice offers the reload instead. A lazily loaded file that is gone after a deploy triggers the same check, and a tab reloads by itself at most once per deploy
