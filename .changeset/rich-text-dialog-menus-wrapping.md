---
"@omnidotdev/thornberry": patch
---

`RichTextEditor`'s `@`-mention and `#`-reference suggestions can now be clicked when the editor is inside a dialog. The suggestion menu used to open outside the dialog, where the dialog blocked clicks on it, so a person could only be picked with the keyboard. Long links and other unbroken text in `RichTextEditor` and `RichTextContent` now wrap instead of running off the side on narrow screens
