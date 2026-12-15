---
"@omnidotdev/thornberry": minor
---

Add `product-mark` and `suggested-actions`. `ProductMark` renders any Omni product's logo mark by catalog id, in brand colors or (`variant="mono"`) the surrounding text color, from a generated map of the catalog's content-hashed logo URLs (`bun marks:sync` regenerates it from omni-api's public catalog). It renders nothing for an id the catalog does not list, and `isProductId` / `productName` check and name ids that come from a model or an API. `SuggestedActions` (and its `ActionChip`) shows next-step chips for an AI chat, each a prompt or an app action: a step that uses another Omni product shows that product's mark and names it in a tooltip and in its accessible name ("Uses Herald"), a step that needs a paid plan names the plan ("with Pro"), and an unknown product id is dropped rather than rendered as a broken image.
