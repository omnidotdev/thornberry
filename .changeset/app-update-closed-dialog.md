---
"@omnidotdev/thornberry": patch
---

`AppUpdateNotice` no longer treats a closed dialog that stays mounted (hidden, `data-state="closed"`, still `aria-modal`) as open, so an idle tab with such a dialog on the page now reloads when the person comes back
