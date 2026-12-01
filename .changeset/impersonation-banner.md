---
"@omnidotdev/thornberry": minor
---

Add `ImpersonationBanner` and `impersonatorId`: a full-width notice, with a link to stop, shown in an app while an admin is impersonating the signed-in account. `impersonatorId` reads the admin from the RFC 8693 `act` claim of a decoded token or userinfo response, and the banner renders nothing without one
