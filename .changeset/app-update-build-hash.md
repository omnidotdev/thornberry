---
"@omnidotdev/thornberry": patch
---

`appBuildId` no longer fails the build with "createHash is not a function": it hashes the build's files without `node:crypto`
