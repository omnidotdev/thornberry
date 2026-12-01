---
"@omnidotdev/thornberry": patch
---

An open dialog, sheet, or drawer now actually locks the page behind it. `base.css` keeps the page scrollbar on `html`, which stopped the dialog's body scroll lock from reaching the page, so a wheel or drag over a sheet's backdrop scrolled the app behind it. The page is now held in place while an overlay is open, with no layout shift, and keeps its scroll position when the overlay closes
