---
"@omnidotdev/thornberry": patch
---

Sheets and the mobile sidebar now scroll their own content instead of the page behind them. The mobile sidebar renders in a portal, so an app shell with a transform or blur no longer traps the drawer; every sheet is bounded to the viewport, scrolls when its content overflows, and keeps that scroll from reaching the page. A popover inside a sheet that does not portal is now clipped at the sheet's edge (pass `overflow-visible` to opt out), and a top or bottom sheet whose content can overflow should pass `swipeToClose={false}` so a vertical drag scrolls it
