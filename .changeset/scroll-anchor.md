---
"@omnidotdev/thornberry": minor
---

New `useScrollAnchor` hook (`@omnidotdev/thornberry/use-scroll-anchor`) keeps a chat, transcript, or log pane in place. At the bottom, it stays at the bottom when the window is resized, the pane is hidden and shown again, or new content arrives. Scrolled up, the message at the top stays where it was. Turn off `follow` to pause a live log. `AiChatThread` now uses it, so resizing the window no longer leaves the thread short of its newest message, a reply arriving while you read earlier messages no longer pulls you down, and sending a message or opening another conversation still jumps to the newest message
