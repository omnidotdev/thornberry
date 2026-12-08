---
"@omnidotdev/thornberry": minor
---

`AppUpdateNotice` no longer asks people to reload when nothing they use changed, and Reload now always lands on the new version. The build id comes from the browser files a build produced instead of the commit, so a deploy that ships the same browser code (a CI-only change, a server-only fix, a rebuilt image) keeps the id. In apps that work offline, Reload first brings the service worker up to date, so it no longer brings back the saved old version and the notice with it. New `updateServiceWorker()` does the same for apps that reload their own way. Set `VITE_BUILD_ID` or pass `appBuildId({ id })` to name builds yourself; `GIT_SHA` is no longer read
