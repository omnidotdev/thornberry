---
"@omnidotdev/thornberry": minor
---

`LogoLockup` now shows the product's catalog logo by default: with no `logo` prop it renders the mark that `bun brand:sync` pulls into `public/brand/mark.svg`, so every app's header uses the same, current logo. `logoSrc` points it elsewhere and `logoClassName` styles it; passing `logo` still overrides it
