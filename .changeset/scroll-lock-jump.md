---
"@omnidotdev/thornberry": patch
---

Opening a dialog or sheet no longer jumps the page to the top in apps whose shell is one screen tall with the page spilling past it. The page lock now lives on `html` alone, so `body` no longer clips the page while an overlay is open
