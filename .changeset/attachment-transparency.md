---
"@omnidotdev/thornberry": patch
---

Keep transparency when the attachment composer scales an image down. A large PNG or WebP with a transparent background (such as a logo) was re-encoded as JPEG, which turned its clear pixels black; it is now re-encoded as PNG, drawn smaller until it fits the byte limit, and only opaque images become JPEG
