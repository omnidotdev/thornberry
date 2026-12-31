# @omnidotdev/thornberry

## 0.22.1

### Patch Changes

- [#202](https://github.com/omnidotdev/thornberry/pull/202) [`420d6bf`](https://github.com/omnidotdev/thornberry/commit/420d6bfb701cb88ec1c3329e98c176d02aa9a542) Thanks [@coopbri](https://github.com/coopbri)! - Pages with the account menu no longer redraw after loading when a proxy hides email addresses in the page. The menu now adds the user's email in the browser.

## 0.22.0

### Minor Changes

- [#200](https://github.com/omnidotdev/thornberry/pull/200) [`68b6ee7`](https://github.com/omnidotdev/thornberry/commit/68b6ee7fae49b0337b7c02bcbcbe6ded72dfc06e) Thanks [@coopbri](https://github.com/coopbri)! - An approval card in the AI chat thread can now offer an Edit button, so people can change an action before they approve it.

## 0.21.0

### Minor Changes

- [#199](https://github.com/omnidotdev/thornberry/pull/199) [`26e96fe`](https://github.com/omnidotdev/thornberry/commit/26e96fea3d9e94d893c38ce98da31e40b1f8bfd8) Thanks [@coopbri](https://github.com/coopbri)! - `ai-chat-thread` now has a copy button under each finished answer, and with `onRegenerate` a Try again button under the last one. Turn copying off with `copyable={false}`.

- [#195](https://github.com/omnidotdev/thornberry/pull/195) [`b863edf`](https://github.com/omnidotdev/thornberry/commit/b863edf1608b07d67b16d06b717793436c1b43a6) Thanks [@coopbri](https://github.com/coopbri)! - `ai-chat-thread` can stop an answer, show a failed answer with Try again, and fit phones with `density="comfortable"` and `avatars={false}`. Thinking now folds away under a Reasoning summary, the typing indicator also shows while a message is submitting, and `renderText` gets the message and owns its own whitespace.

- [#198](https://github.com/omnidotdev/thornberry/pull/198) [`b1e3384`](https://github.com/omnidotdev/thornberry/commit/b1e3384de65571924ccf8e76888fb34ee9b40384) Thanks [@coopbri](https://github.com/coopbri)! - `content-check-notice` can now say that something is under review, for products that hold an upload and publish it once approved.

## 0.20.0

### Minor Changes

- [#193](https://github.com/omnidotdev/thornberry/pull/193) [`08146a2`](https://github.com/omnidotdev/thornberry/commit/08146a2887c5e0d44d9385cb8a640c490724eb1a) Thanks [@coopbri](https://github.com/coopbri)! - `use-hotkeys` no longer exports the deprecated `useHotkeys`; bind shortcuts with `useHotkey`.

## 0.19.0

### Minor Changes

- [#191](https://github.com/omnidotdev/thornberry/pull/191) [`6e3a923`](https://github.com/omnidotdev/thornberry/commit/6e3a923e2aa4670a0dc4b808764da75749afe373) Thanks [@coopbri](https://github.com/coopbri)! - Keyboard shortcuts now run on TanStack Hotkeys, and `use-hotkeys` exports `useHotkey` for new shortcuts; existing `useHotkeys` calls keep working as before and are deprecated. `GLOBAL_HOTKEYS` now uses the TanStack format (`Mod+K`, `?`), so apps that pass it straight to `react-hotkeys-hook` should switch those calls to `useHotkey`.

## 0.18.0

### Minor Changes

- [#190](https://github.com/omnidotdev/thornberry/pull/190) [`6234f93`](https://github.com/omnidotdev/thornberry/commit/6234f932103bf56dfdbc905986af4ebe5a43c9a5) Thanks [@coopbri](https://github.com/coopbri)! - Add a Content Check Notice that says plainly, with a next step and a support link, when something didn't pass Omni's content check or couldn't be checked, and show it in place until dismissed for rich text editor images, chat attachments, and account photo and banner uploads. Apps that use these components need `@omnidotdev/providers` v0.40.0 or later.

### Patch Changes

- [#188](https://github.com/omnidotdev/thornberry/pull/188) [`16a39c8`](https://github.com/omnidotdev/thornberry/commit/16a39c8b723dc57673ba7af29a08ce734aa7f258) Thanks [@coopbri](https://github.com/coopbri)! - Updates TanStack Start to fix a cross-site scripting issue.

## 0.17.0

### Minor Changes

- [#184](https://github.com/omnidotdev/thornberry/pull/184) [`5ab352f`](https://github.com/omnidotdev/thornberry/commit/5ab352fadbe5b7f2f6f90d0a9b1f4f6bd146b539) Thanks [@coopbri](https://github.com/coopbri)! - Add `product-mark` and `suggested-actions`. `ProductMark` renders any Omni product's logo mark by catalog id, in brand colors or (`variant="mono"`) the surrounding text color, from a generated map of the catalog's content-hashed logo URLs (`bun marks:sync` regenerates it from omni-api's public catalog). It renders nothing for an id the catalog does not list, and `isProductId` / `productName` check and name ids that come from a model or an API. `SuggestedActions` (and its `ActionChip`) shows next-step chips for an AI chat, each a prompt or an app action: a step that uses another Omni product shows that product's mark and names it in a tooltip and in its accessible name ("Uses Herald"), a step that needs a paid plan names the plan ("with Pro"), and an unknown product id is dropped rather than rendered as a broken image.

## 0.16.0

### Minor Changes

- [#182](https://github.com/omnidotdev/thornberry/pull/182) [`27407c1`](https://github.com/omnidotdev/thornberry/commit/27407c11f6624285a110acf58506adca59fab6fc) Thanks [@coopbri](https://github.com/coopbri)! - Command palette: a new `CommandPaletteTrigger` button opens the palette from a header, labeled with its shortcut (`⌘K` on Apple platforms, `Ctrl+K` elsewhere), and can collapse to its icon below a breakpoint. An action can now carry a `description`, shown muted after its label and matched by search, and actions that share a label stay separately selectable (before, the second of two same-named actions could not be picked from the keyboard). Search matches labels, descriptions, and keywords, never ids. Pass `loading` while actions are still being fetched to show a loading line in place of "No results found." The palette now has a docs page

## 0.15.1

### Patch Changes

- [#180](https://github.com/omnidotdev/thornberry/pull/180) [`48d11dd`](https://github.com/omnidotdev/thornberry/commit/48d11dd32eb26626ced5f388a3c6d9484e8f0b51) Thanks [@coopbri](https://github.com/coopbri)! - `useScrollAnchor` keeps its place in panes styled with `scroll-behavior: smooth`, where its corrections used to animate and read back as the reader scrolling away, and stays quick on logs of thousands of lines

## 0.15.0

### Minor Changes

- [#178](https://github.com/omnidotdev/thornberry/pull/178) [`0ec2590`](https://github.com/omnidotdev/thornberry/commit/0ec259068538288966e74553c6f5237fba0d0363) Thanks [@coopbri](https://github.com/coopbri)! - Share dialog: every dropdown now looks the same. `RoleSelect` (beside the share input, on each person's row, and in the workspace members list) now uses the same select field as "Access ends" and every `OptionsSelect`: a bordered field with a down chevron, through the new `SelectFieldTrigger` they share. A read-only grant can set `roleLabel` (for example "Owner") to show a label other than its role, so the resource's owner can be listed first, and the workspace access summary now sits under the people listed instead of above them.

## 0.14.0

### Minor Changes

- [#176](https://github.com/omnidotdev/thornberry/pull/176) [`4be5f11`](https://github.com/omnidotdev/thornberry/commit/4be5f111e4786567684f6c1779beb92a5507d96d) Thanks [@coopbri](https://github.com/coopbri)! - New `useScrollAnchor` hook (`@omnidotdev/thornberry/use-scroll-anchor`) keeps a chat, transcript, or log pane in place. At the bottom, it stays at the bottom when the window is resized, the pane is hidden and shown again, or new content arrives. Scrolled up, the message at the top stays where it was. Turn off `follow` to pause a live log. `AiChatThread` now uses it, so resizing the window no longer leaves the thread short of its newest message, a reply arriving while you read earlier messages no longer pulls you down, and sending a message or opening another conversation still jumps to the newest message

## 0.13.0

### Minor Changes

- [#174](https://github.com/omnidotdev/thornberry/pull/174) [`38bc280`](https://github.com/omnidotdev/thornberry/commit/38bc28031654efc4f2343a2bb355ff1a58777d23) Thanks [@coopbri](https://github.com/coopbri)! - New `@omnidotdev/thornberry/presence` module shows who else is in a shared space, such as a site editor or a group chat. `usePresence` takes the product's own transport (`subscribe` to hear other people's events, `announce` to send this user's) and returns `people` (everyone else here, in arrival order) and `typing` (who is typing, in the order they started), plus `setTyping` and `stopTyping` for a shared composer. It announces "viewing" on mount, on a heartbeat while the page is visible, on return to the page, and when `activity` changes; announces again shortly after someone new arrives so they see everyone already here; throttles "typing" to once every 2 seconds and reverts to "viewing" after `typingMs` without keystrokes; says "left" on unmount, on a new room, and when the page closes; ignores the user's own events; and drops anyone silent for `expireMs`. Failed announcements are ignored, and the hook is safe to render on the server. `PresenceAvatars` shows overlapping avatars with initials as a fallback, a tooltip naming each person and what they are doing, a pulsing dot for anyone typing, and a "+N" chip past `max`. `TypingIndicator` is a polite live line such as "Audrey and Brian are typing…". Both render nothing when no one is there, and their motion stops under reduced motion

## 0.12.2

### Patch Changes

- [#171](https://github.com/omnidotdev/thornberry/pull/171) [`aa166b5`](https://github.com/omnidotdev/thornberry/commit/aa166b52dfe090b1adf6677434dc3bd781d1aee0) Thanks [@coopbri](https://github.com/coopbri)! - Ship the built Share dialog with the "Share and close" fix from 0.12.1, whose package build still carried the old dialog

## 0.12.1

### Patch Changes

- [#169](https://github.com/omnidotdev/thornberry/pull/169) [`940016f`](https://github.com/omnidotdev/thornberry/commit/940016f2e295f09f28eb901cd5d0ffcdf70f35a8) Thanks [@coopbri](https://github.com/coopbri)! - Share dialog: with a person typed or picked but not shared yet, Done reads "Share and close" and shares them before closing, instead of closing and silently dropping them. The close button and Escape still discard

## 0.12.0

### Minor Changes

- [#166](https://github.com/omnidotdev/thornberry/pull/166) [`b187e9a`](https://github.com/omnidotdev/thornberry/commit/b187e9ad87089a5d93f6b8bc9e7af1e7bd104098) Thanks [@coopbri](https://github.com/coopbri)! - The new `ShareDialog` shares one resource, such as a site, store, repo, or project, with a person instead of adding them to the whole workspace. People are added by `@handle` or email, with suggestions from `searchPeople`, a role from the `roles` the product passes in (each with an optional description), and an optional end date (never, 7 days, 30 days, or a picked date). The "People with access" list shows each person's avatar, name, handle, email, and when their access ends, with a role select and Remove on every row; the signed-in user's row is marked "(you)", and `inheritedAccess` adds a read-only line for access that comes from the workspace. Pending invitations can be resent and canceled. Removing someone or canceling an invitation asks first in a confirmation that names them and says the change is immediate. The dialog never fetches anything: grants, invitations, and every action are passed in, each action shows its own pending state, and a failed one shows a short message inline (throw a `ShareError` to show your own). `SharePanel` is the same flow without the dialog, for a settings page or a sheet. The role picker is also available on its own as `RoleSelect`, and the workspace members screen now uses it, so its role names read "Owner", "Admin", and "Member" as before. `ConfirmDialog` gains `finalFocusEl` to choose where focus lands once it closes

## 0.11.1

### Patch Changes

- [#164](https://github.com/omnidotdev/thornberry/pull/164) [`fdd321f`](https://github.com/omnidotdev/thornberry/commit/fdd321f0300d02b7730741488650cdb2b2afdcef) Thanks [@coopbri](https://github.com/coopbri)! - Keep transparency when the attachment composer scales an image down. A large PNG or WebP with a transparent background (such as a logo) was re-encoded as JPEG, which turned its clear pixels black; it is now re-encoded as PNG, drawn smaller until it fits the byte limit, and only opaque images become JPEG

## 0.11.0

### Minor Changes

- [#162](https://github.com/omnidotdev/thornberry/pull/162) [`8e160b0`](https://github.com/omnidotdev/thornberry/commit/8e160b05f64489801cacfd1c962a9ff04b84af44) Thanks [@coopbri](https://github.com/coopbri)! - `AiChatThread` has a new look and can run as an in-app assistant. Set `variant="panel"` for a framed card with a title bar (`title`, `titleIcon`, and `headerAccessory` for a badge or a close button), sized for a drawer or a dashboard. Tool calls now render as cards that show who runs the tool (`label`, `icon`), the tool id, and its `args` as rows; a call with only a `detail` shows it as the single row. Tool results take `items`, one checked row each, and a row with an `href` becomes a link that opens in a new tab. The new `approval` part holds an action until the user approves or declines it (`onApprove`, `onDecline`), and a `destructive` one asks again in a confirmation dialog that names the target and cannot be dismissed while the action runs. Every existing prop and part keeps working, but the thread looks different without any change: the user's messages sit in a tinted bubble instead of a solid one, the assistant's replies are plain prose instead of a gray bubble, messages are no wider than a comfortable line length, tool calls are cards instead of badges, and the list scrolls itself to the newest message without moving the page. Motion respects reduced-motion settings. Define two new theme tokens for the full look, `--success` for check marks and `--primary-text` for links and tool ids, and map them in `@theme` as `--color-success` and `--color-primary-text`; without them those marks and links fall back to the text color

## 0.10.0

### Minor Changes

- [#160](https://github.com/omnidotdev/thornberry/pull/160) [`891f7f0`](https://github.com/omnidotdev/thornberry/commit/891f7f09d45afd80ac0eba9e85683727360d822f) Thanks [@coopbri](https://github.com/coopbri)! - `Board` is ready for interactive kanban boards. It now takes a `ref` to its scroll container while keeping its own drag-to-scroll, and the new `useBoardAutoScroll` hook scrolls the board while a card is dragged near its left or right edge, with any drag-and-drop library. Drag-to-scroll no longer starts on cards (hello-pangea, dnd-kit, native `draggable`, or `data-board-card`) or on buttons, links, inputs, and other controls; add your own exclusions with `dragScrollIgnore` and tune the momentum with `dragScrollOptions`. Set `bounded` for equal-height columns whose bodies scroll on their own, and `stackOnMobile={false}` to keep columns in a row on small screens. `BoardColumnHeader` gains an `actions` slot beside the count and a `dotClassName` for class-based dot colors, `BoardColumnBody` highlights as a drop target with `isDropTarget`, and the new `BoardColumnFooter` and `BoardSkeleton` cover quick-add controls and loading states. Existing boards look and behave the same, except that drag-to-scroll now ignores presses on controls and the right mouse button

## 0.9.2

### Patch Changes

- [#158](https://github.com/omnidotdev/thornberry/pull/158) [`57107a6`](https://github.com/omnidotdev/thornberry/commit/57107a67f0b61b1e0e880cff92bf0e65df6bf224) Thanks [@coopbri](https://github.com/coopbri)! - `RichTextEditor`'s `@`-mention and `#`-reference suggestions can now be clicked when the editor is inside a dialog. The suggestion menu used to open outside the dialog, where the dialog blocked clicks on it, so a person could only be picked with the keyboard. Long links and other unbroken text in `RichTextEditor` and `RichTextContent` now wrap instead of running off the side on narrow screens

## 0.9.1

### Patch Changes

- [#156](https://github.com/omnidotdev/thornberry/pull/156) [`6b4e283`](https://github.com/omnidotdev/thornberry/commit/6b4e283fdea500f51c8f3510aca1773a017471e9) Thanks [@coopbri](https://github.com/coopbri)! - `appBuildId` no longer fails the build with "createHash is not a function": it hashes the build's files without `node:crypto`

## 0.9.0

### Minor Changes

- [#154](https://github.com/omnidotdev/thornberry/pull/154) [`e80e0ab`](https://github.com/omnidotdev/thornberry/commit/e80e0abe236bc6557b85047e76dd8a3ffa82b268) Thanks [@coopbri](https://github.com/coopbri)! - `AppUpdateNotice` no longer asks people to reload when nothing they use changed, and Reload now always lands on the new version. The build id comes from the browser files a build produced instead of the commit, so a deploy that ships the same browser code (a CI-only change, a server-only fix, a rebuilt image) keeps the id. In apps that work offline, Reload first brings the service worker up to date, so it no longer brings back the saved old version and the notice with it. New `updateServiceWorker()` does the same for apps that reload their own way. Set `VITE_BUILD_ID` or pass `appBuildId({ id })` to name builds yourself; `GIT_SHA` is no longer read

## 0.8.0

### Minor Changes

- [#152](https://github.com/omnidotdev/thornberry/pull/152) [`efe5308`](https://github.com/omnidotdev/thornberry/commit/efe5308b76f47ae7b526517e2eea17626288a45b) Thanks [@coopbri](https://github.com/coopbri)! - Add `ImpersonationBanner` and `impersonatorId`: a full-width notice, with a link to stop, shown in an app while an admin is impersonating the signed-in account. `impersonatorId` reads the admin from the RFC 8693 `act` claim of a decoded token or userinfo response, and the banner renders nothing without one

### Patch Changes

- [#150](https://github.com/omnidotdev/thornberry/pull/150) [`99fedc2`](https://github.com/omnidotdev/thornberry/commit/99fedc2ddddf9630ab2734cafc2ca95872985adf) Thanks [@coopbri](https://github.com/coopbri)! - The two-factor block no longer flashes "Enable 2FA" for an account that already has it on: until the session loads it shows a placeholder instead of an enable or disable button

## 0.7.3

### Patch Changes

- [#148](https://github.com/omnidotdev/thornberry/pull/148) [`8e637bd`](https://github.com/omnidotdev/thornberry/commit/8e637bd8824657735cd1345bddb4f2d6a264495e) Thanks [@coopbri](https://github.com/coopbri)! - A workspace row's status can now use `tone: "destructive"` to flag a problem to fix, such as "Fix payment", in red

## 0.7.2

### Patch Changes

- [#146](https://github.com/omnidotdev/thornberry/pull/146) [`4327ea5`](https://github.com/omnidotdev/thornberry/commit/4327ea565c84db96d04c1f2d9250bde8e38ccd82) Thanks [@coopbri](https://github.com/coopbri)! - Opening a dialog or sheet no longer jumps the page to the top in apps whose shell is one screen tall with the page spilling past it. The page lock now lives on `html` alone, so `body` no longer clips the page while an overlay is open

- [#146](https://github.com/omnidotdev/thornberry/pull/146) [`4327ea5`](https://github.com/omnidotdev/thornberry/commit/4327ea565c84db96d04c1f2d9250bde8e38ccd82) Thanks [@coopbri](https://github.com/coopbri)! - The mobile sidebar's open button now has an accessible name ("Open sidebar"), so screen readers announce it

## 0.7.1

### Patch Changes

- [#144](https://github.com/omnidotdev/thornberry/pull/144) [`8bc653c`](https://github.com/omnidotdev/thornberry/commit/8bc653c92482dfce187f9c57bea8fa12b71480dd) Thanks [@coopbri](https://github.com/coopbri)! - An open dialog, sheet, or drawer now actually locks the page behind it. `base.css` keeps the page scrollbar on `html`, which stopped the dialog's body scroll lock from reaching the page, so a wheel or drag over a sheet's backdrop scrolled the app behind it. The page is now held in place while an overlay is open, with no layout shift, and keeps its scroll position when the overlay closes

## 0.7.0

### Minor Changes

- [#142](https://github.com/omnidotdev/thornberry/pull/142) [`10c5b25`](https://github.com/omnidotdev/thornberry/commit/10c5b25efd027a80cb0c4d404821e7cadaa79600) Thanks [@coopbri](https://github.com/coopbri)! - Add `WorkspaceSelect`, the standard workspace picker for forms, and `WorkspaceMenu`, the switcher's menu opened from any trigger, so every place a workspace is picked shows the same logo, name, Personal badge, and `@handle` as the switcher. The switcher now also exports `toWorkspaceOption`, `WorkspaceAvatar`, `WorkspaceLabel`, `WorkspaceRow`, and `WorkspaceStatus` for mapping and listing workspaces the same way everywhere. Workspace avatars are now hidden from screen readers beside a name (no more name read twice), the fallback letter handles emoji, and type-ahead in the switcher matches a workspace's name rather than its avatar letter.

## 0.6.1

### Patch Changes

- [#140](https://github.com/omnidotdev/thornberry/pull/140) [`7d32d2c`](https://github.com/omnidotdev/thornberry/commit/7d32d2c82099fb5b42b81d25c8ae342743522c8e) Thanks [@coopbri](https://github.com/coopbri)! - Sheets and the mobile sidebar now scroll their own content instead of the page behind them. The mobile sidebar renders in a portal, so an app shell with a transform or blur no longer traps the drawer; every sheet is bounded to the viewport, scrolls when its content overflows, and keeps that scroll from reaching the page. A popover inside a sheet that does not portal is now clipped at the sheet's edge (pass `overflow-visible` to opt out), and a top or bottom sheet whose content can overflow should pass `swipeToClose={false}` so a vertical drag scrolls it

## 0.6.0

### Minor Changes

- [#138](https://github.com/omnidotdev/thornberry/pull/138) [`9f613e6`](https://github.com/omnidotdev/thornberry/commit/9f613e628ef431993991aaa33c0f1f4069d74d96) Thanks [@coopbri](https://github.com/coopbri)! - `LogoLockup` now shows the product's catalog logo by default: with no `logo` prop it renders the mark that `bun brand:sync` pulls into `public/brand/mark.svg`, so every app's header uses the same, current logo. `logoSrc` points it elsewhere and `logoClassName` styles it; passing `logo` still overrides it

## 0.5.1

### Patch Changes

- [#136](https://github.com/omnidotdev/thornberry/pull/136) [`96bdf89`](https://github.com/omnidotdev/thornberry/commit/96bdf89a24e1d036c2b2b977a40864d571981629) Thanks [@coopbri](https://github.com/coopbri)! - `AppUpdateNotice` no longer treats a closed dialog that stays mounted (hidden, `data-state="closed"`, still `aria-modal`) as open, so an idle tab with such a dialog on the page now reloads when the person comes back

## 0.5.0

### Minor Changes

- [#135](https://github.com/omnidotdev/thornberry/pull/135) [`f8e7194`](https://github.com/omnidotdev/thornberry/commit/f8e71946ee02090e4ff5d787df11272893c97869) Thanks [@coopbri](https://github.com/coopbri)! - New `AppUpdateNotice` (`@omnidotdev/thornberry/app-update`) and `appBuildId` Vite plugin (`@omnidotdev/thornberry/app-update-vite`) keep a tab left open across a deploy on the latest version. When the person comes back to a tab after a deploy, it reloads by itself if nothing would be lost; while text is unsent, a request is running, a dialog is open, or a page guard (`useReloadGuard`) holds it, a "<Product> has been updated" notice offers the reload instead. A lazily loaded file that is gone after a deploy triggers the same check, and a tab reloads by itself at most once per deploy

- [#133](https://github.com/omnidotdev/thornberry/pull/133) [`a0c5dd4`](https://github.com/omnidotdev/thornberry/commit/a0c5dd4a5dc766a6ba5795fbbae8a6ce43fef574) Thanks [@coopbri](https://github.com/coopbri)! - New `SpendingLimitCard`: a workspace's spending limit for one product, shared by every Omni product that bills usage past its plan. It shows overage spent this billing period against the monthly cap with a progress bar, when the period ends, and a paused notice once the cap is reached. Owners and admins set, raise, or lower the cap ($10 to $100,000) with validation, and confirm before a cap at or below the spend so far pauses usage; there is no way to remove a cap. `variant="row"` fits one product per line in a list, and `withSoftLimit` also edits an alert threshold. The component is presentational: the product passes the value and saves through `onSave`

## 0.4.0

### Minor Changes

- [#130](https://github.com/omnidotdev/thornberry/pull/130) [`953bbe6`](https://github.com/omnidotdev/thornberry/commit/953bbe6ba1af5121333105442f44ed37781424bd) Thanks [@coopbri](https://github.com/coopbri)! - Add `AttachmentComposer` pieces (`@omnidotdev/thornberry/attachment-composer`) for chat attachments: `useAttachments` (pick, paste a screenshot, or drop files; each read and checked in the browser, with large images scaled down, up to 3 per message), `AttachButton`, `AttachmentList` (removable previews), `AttachmentError`, and `AttachmentDropOverlay`. The limits match the server checks in `@omnidotdev/providers/attachments`. `AiChatThread` takes the controller as `attachments` (plus `attachTitle`) and wires the button, previews, paste, drop, and refusals into its composer; a message with attachments sends without text, and sent attachments render as new `image` and `file` message parts

## 0.3.0

### Minor Changes

- [#129](https://github.com/omnidotdev/thornberry/pull/129) [`235f78b`](https://github.com/omnidotdev/thornberry/commit/235f78b5574da27c1714e3f704b8e5324f6400e1) Thanks [@coopbri](https://github.com/coopbri)! - `AccountMenu` can list the other accounts signed in on the browser (`accounts` with `onSelectAccount`), so switching takes one click, and splits sign-out when other accounts are signed in: Sign out ends only this account, and Sign out of all accounts (`onSignOutAll`, `signOutAllLabel`) ends every one

- [#125](https://github.com/omnidotdev/thornberry/pull/125) [`a527180`](https://github.com/omnidotdev/thornberry/commit/a52718027d57ad238d17aedb3897a8a3e4ada995) Thanks [@coopbri](https://github.com/coopbri)! - `AccountMenu` takes an optional `onSwitchAccount` (and `switchAccountLabel`), which adds a Switch account entry just above Sign out for apps that let people change which Omni account they use

- [#118](https://github.com/omnidotdev/thornberry/pull/118) [`911f1f5`](https://github.com/omnidotdev/thornberry/commit/911f1f57ba2de998a2832aa45724f75dfb2e220e) Thanks [@coopbri](https://github.com/coopbri)! - Add `account-profile-settings` and `account-security-settings` blocks: full Profile (avatar, name, username, email change) and Security (password, two-factor with backup codes, passkeys, active sessions) settings pages, so an identity server and a relying-party account app render the same account page

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - `Card` and `Avatar` shorthands for the layouts products use most: `<Card title description footer>` puts its children in the content, and `<Avatar src alt fallback>` renders the image over its fallback. Both are built on the composable parts, which stay available for any other layout.

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - `ConfirmDialog` covers what products kept local copies for: `error` shows a failed attempt's message above the actions, `pendingLabel` labels the in-flight confirm button (e.g. "Deleting..."), and `confirmVariant` styles the confirm button for confirmations that are irreversible but not destructive. It now renders with the `alertdialog` role, mounts only while open, and still cancels on an outside click or Escape (newer Ark versions ignore outside clicks on alert dialogs by default).

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - Closes gaps products kept local copies for:
  - One scrollbar look across the fleet: `base.css` makes scrollbars thin with a muted, theme-following thumb on a clear track, and ships the `no-scrollbar` utility so it means the same in every app; tables no longer hide their horizontal scrollbar
  - `OptionsSelect`: a single-choice select from a flat list of options (label, hints, disabled options, placeholder), so products stop carrying their own dropdown wrappers; its list mounts on open so it stays above a dialog it sits in; select lists now show their scrollbar like menus do
  - `DataTable` takes controlled `sorting`/`onSortingChange` (e.g. sort kept in the URL), `onRowClick`, an `emptyState` that replaces the whole table, `minWidth`, right-aligned columns via `meta.align`, and marks sorted headers with `aria-sort`; `getRowId` is optional
  - `OptionsCombobox` (items with descriptions, opens on click, empty state, list matches the input width so long labels truncate) and a `ComboboxEmpty` part
  - `Skeleton` uses the muted surface instead of the accent color (which read red or teal in branded apps), and `Switch` shows a disabled state
  - `ContextMenu`: a right-click menu from a list of items that nests safely inside other menus and context menus
  - `Checkbox` and `Tooltip` shorthands (`<Checkbox label>` with an indeterminate dash, `<Tooltip content>`); tooltips wrap longer text instead of clipping to one line
  - `CheckboxLabel` takes `className` and wraps long labels with readable line height; the box no longer shrinks beside them
  - `Button` gains an `xs` size
  - `SheetPortal`, `SheetBackdrop` ships the standard overlay styling, and sheets close when swiped toward their edge on touch screens (`swipeToClose={false}` opts out)
  - A `Card` without a title or description pads its content's top edge
  - A wide child (a code editor) no longer stretches a dialog past a phone screen, and dialog text uses the foreground color (titles were unreadable in dark-only apps)
  - `Sidebar` no longer flashes the desktop panel on phones before hydration, its phone drawer is wider (`w-5/6 max-w-xs`, overridable with `mobileClassName`) and has a backdrop
  - `Sidebar` with `collapsible="none"` uses the sidebar background instead of a leftover red debug color, and sidebar menu buttons show a pointer

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - `GLOBAL_HOTKEYS` now includes `toggleSidebar` (`b`) and `showShortcuts` (`shift+slash`, the `?` key), so every Omni app binds the sidebar and the shortcuts list the same way. The sidebar reads its shortcut from it.

- [#127](https://github.com/omnidotdev/thornberry/pull/127) [`4b7b5fa`](https://github.com/omnidotdev/thornberry/commit/4b7b5fa8e86e1e4c6a4db4c383a0e923a7c49c93) Thanks [@coopbri](https://github.com/coopbri)! - `Image` supports blur-up: pass `lqip` (a tiny data URI made at upload) and a smoothly blurred preview fills the image box until it loads, with no wrapper and no layout change. `blurUpStyle` exposes the same placeholder for images drawn another way

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - New `ShortcutsDialog`: the standard keyboard shortcuts list, opened with `?` (`GLOBAL_HOTKEYS.showShortcuts`). It lists the global hotkeys an app binds, then the app's own shortcut groups, with platform-correct key labels.

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - New `Textarea`: a multi-line text control styled to match `Input`, with an `aria-invalid` error state. `TextareaField` in `form` now renders it.

### Patch Changes

- [#122](https://github.com/omnidotdev/thornberry/pull/122) [`8efd5b7`](https://github.com/omnidotdev/thornberry/commit/8efd5b768367a30728a63a929b44655e98ff9543) Thanks [@coopbri](https://github.com/coopbri)! - `base.css` falls back to the app's `--border` hairline for border color, so a bare `border` or an unmapped token utility (such as `border-input` in an app that never maps `--color-input`) no longer paints a bright text-colored outline

- [#122](https://github.com/omnidotdev/thornberry/pull/122) [`8efd5b7`](https://github.com/omnidotdev/thornberry/commit/8efd5b768367a30728a63a929b44655e98ff9543) Thanks [@coopbri](https://github.com/coopbri)! - `AiChatThread`'s composer inserts a newline on Enter on touch-first devices, where there is no Shift key, and the send button sends. With a hardware keyboard Enter still sends and Shift+Enter adds a line. Cmd/Ctrl+Enter always sends, and Enter never sends while an IME is composing. The decision is exported as `shouldSendOnKey`

- [#122](https://github.com/omnidotdev/thornberry/pull/122) [`8efd5b7`](https://github.com/omnidotdev/thornberry/commit/8efd5b768367a30728a63a929b44655e98ff9543) Thanks [@coopbri](https://github.com/coopbri)! - `AiChatThread` hides its `footerHint` on touch-first devices, where an on-screen keyboard has no Shift+Enter, so keep the hint to keyboard tips

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - `base.css` sets `color-scheme: dark` under the dark theme (`.dark` or `data-theme="dark"`), so scrollbars and native form controls render dark in dark mode instead of light-on-dark, in the command palette, menus, and every other scroll container.

- [#124](https://github.com/omnidotdev/thornberry/pull/124) [`75eb5c2`](https://github.com/omnidotdev/thornberry/commit/75eb5c2019eeffeeff17b340e5c7451a8cff5bf7) Thanks [@coopbri](https://github.com/coopbri)! - Dialogs keep a gutter and rounded corners on narrow screens instead of running edge to edge on a phone, and a dialog taller than the screen scrolls instead of pushing its actions out of reach.

- [#128](https://github.com/omnidotdev/thornberry/pull/128) [`4a4aabc`](https://github.com/omnidotdev/thornberry/commit/4a4aabc8681cc56eedcd967c71774499a2fbe235) Thanks [@coopbri](https://github.com/coopbri)! - `Image` and `blurUpStyle` only use an `lqip` that is a small base64 image data URI; anything else (a URL, SVG, or an oversized value) shows no placeholder, since previews can come from stored user data

## 0.2.0

### Minor Changes

- [#100](https://github.com/omnidotdev/thornberry/pull/100) [`e1a6c63`](https://github.com/omnidotdev/thornberry/commit/e1a6c63da9857cd0f7ca919eb0551057aefdae88) Thanks [@coopbri](https://github.com/coopbri)! - `AccountMenu` takes `variant="sidebar"`: a full-width row with the avatar, name, and email for a sidebar footer, opening the same menu to the right and shrinking to the avatar in a collapsed icon sidebar.

  `WorkspaceSwitcher` workspaces take an optional `slug`, shown as `@handle` under each name in the list, and the "Manage workspaces" link is now a menu entry you can reach with the keyboard.

- [#99](https://github.com/omnidotdev/thornberry/pull/99) [`72f8d3a`](https://github.com/omnidotdev/thornberry/commit/72f8d3a87cf626b4902ca64600b98a01f988a472) Thanks [@coopbri](https://github.com/coopbri)! - Add `account-menu`, the standard Omni account menu: the signed-in user's avatar (with up to two initials while no image loads) opens a menu headed by their name and email, followed by the app's own destinations (`AccountMenuItem`, which wraps any router link with `asChild`), an optional "Manage account" link to the account hub, and Sign out. Every entry is keyboard reachable and gets a 44px target on touch screens.

  `MenuTrigger` now shows a pointer cursor, a keyboard focus ring, and a disabled state, and `MenuRadioItem` highlights on hover and keyboard focus like the other menu items.

- [#81](https://github.com/omnidotdev/thornberry/pull/81) [`606a5fd`](https://github.com/omnidotdev/thornberry/commit/606a5fd1a6f4466b1b69951625d1fe4b74e827fb) Thanks [@coopbri](https://github.com/coopbri)! - feat(ai-describe-panel): add a live `pendingLabel` status and a footer `meta` slot

  The describe-to-draft panel now surfaces host-driven progress and context so a
  multi-step generation no longer reads as a frozen spinner:
  - `pendingLabel`: a short live status shown beside the spinner while `isPending`
    (e.g. "Generating", "Checking the render", "Refining"), so the host can
    narrate a multi-call pipeline.
  - `meta`: a persistent footer slot, left of the actions, for the context a user
    weighs right before spending (a credit balance, a per-run cost estimate). It
    is hidden while pending so the live status takes its place, and the actions
    never shift.

  Both are optional and presentational; existing callers are unaffected.

- [#80](https://github.com/omnidotdev/thornberry/pull/80) [`5153f5b`](https://github.com/omnidotdev/thornberry/commit/5153f5b29e7130f8d2cd9030f06ba38e017e56f8) Thanks [@coopbri](https://github.com/coopbri)! - Add a `lineWrapping` option to the code editor so long lines can soft-wrap instead of scrolling sideways.

- [#103](https://github.com/omnidotdev/thornberry/pull/103) [`f2de8b6`](https://github.com/omnidotdev/thornberry/commit/f2de8b63331fda9606429168801da977389d3cd1) Thanks [@coopbri](https://github.com/coopbri)! - `code-editor` adds opt-in token-aware syntax colors to go with `tokenTheme`: `tokenHighlightStyle` (and `tokenSyntax()`, the same style as an editor extension) colors keywords, tags, strings, literals, attributes, properties, comments, and punctuation from the design system's custom properties (`--primary`, `--chart-1` to `--chart-5`, `--muted-foreground`), each with a literal fallback, so code follows the app's palette in light and dark. Pass `theme: [tokenTheme({ dark }), tokenSyntax()]`. `@lezer/highlight` is now a peer dependency, kept external so its identity-keyed tags match the app's language packages.

- [#105](https://github.com/omnidotdev/thornberry/pull/105) [`df4a02e`](https://github.com/omnidotdev/thornberry/commit/df4a02e524039e709fe85119978c0f3ee9f1ce70) Thanks [@coopbri](https://github.com/coopbri)! - feat(ai-describe-panel): show example prompts through `PromptSuggestions`

  The describe panel's starter chips now come from the shared `PromptSuggestions`, the same chips `AiChatThread` shows: drawn in a random order each time the panel opens, with **More ideas** to swap in the next set when there are more than fit. `suggestions` also takes `{ label, prompt }` objects, and the new `suggestionCount` sets how many show at once (4 by default). A pick still hands the prompt to `onPickSuggestion`, and now also focuses the prompt so it can be edited before generating; it never generates outright. Existing callers keep working unchanged.

- [#84](https://github.com/omnidotdev/thornberry/pull/84) [`6e01c83`](https://github.com/omnidotdev/thornberry/commit/6e01c832048b4ef80564e95c0d17faf6872e670e) Thanks [@coopbri](https://github.com/coopbri)! - Upgrade the rich text editor to Lexical 0.53. Consumers must install Lexical 0.53 or newer (peer range raised to >=0.53.0).

- [#107](https://github.com/omnidotdev/thornberry/pull/107) [`b6d3b75`](https://github.com/omnidotdev/thornberry/commit/b6d3b75b0e4b22c1367e569eac434c048c668f06) Thanks [@coopbri](https://github.com/coopbri)! - Add `NativeSelect`, a styled native select for plain form choices.

  It is a real `<select>` that matches `Input` (height, border, focus ring, disabled, and `aria-invalid` error styles) with a chevron, so it submits with forms, opens the OS picker on phones, and keeps full keyboard and screen reader support. Pass `options` and an optional `placeholder` for a one-line select, or write `<option>` and `<optgroup>` children. It comes in `sm`, `md`, and `lg` sizes, follows light and dark themes (including the OS dropdown list), and never grows past its container. Every native prop, `ref` included, goes to the `<select>`; `className` sets the width of the control. Import it from `@omnidotdev/thornberry/native-select`.

  The Select docs now explain when to use `NativeSelect` (plain form choices) and when to use the Ark `Select` (rich custom option rendering).

- [#106](https://github.com/omnidotdev/thornberry/pull/106) [`fb4f9ea`](https://github.com/omnidotdev/thornberry/commit/fb4f9ea586cbc516a82d27607fe83c53f675f286) Thanks [@coopbri](https://github.com/coopbri)! - feat(options-menu): add a settings menu for a composer's secondary choices

  `OptionsMenu` is a small icon trigger (sliders, named "Options") that opens a popover of secondary settings beside a composer's send button, so the main row keeps only the prompt, attach, and send. `OptionsMenuChoice` is a radio group for one setting, each row with a plain name, an optional hint such as a relative cost, and a one-line description. Touch targets are 44px, the menu is portaled so a clipped composer never cuts it off, and the host owns and persists every value.

  fix(ai-describe-panel): stack the footer on phones

  On a narrow screen the describe panel's meta (credit balance, cost estimate) now sits above Cancel and Generate instead of being squeezed into a narrow column beside them, and the footer buttons get 44px touch targets.

- [#94](https://github.com/omnidotdev/thornberry/pull/94) [`273b64e`](https://github.com/omnidotdev/thornberry/commit/273b64ee575b125b6f8c1e84e4bc424973306f9b) Thanks [@coopbri](https://github.com/coopbri)! - Add five new components:
  - `progress`: a linear `Progress` bar and a `CircularProgress` ring, each with determinate and indeterminate states, an optional label and value text, and `sm`/`md`/`lg` sizes.
  - `scroll-area`: a `ScrollArea` container with styled vertical and horizontal scrollbars.
  - `segment-group`: a pill-style `SegmentGroup` segmented control whose indicator slides to the selected option.
  - `toggle` and `toggle-group`: a `Toggle` button and a `ToggleGroup` with single or multiple selection, in `ghost`, `outline`, and `solid` variants sized to match buttons.
  - `clipboard`: a `Clipboard` read-only field with a copy button, plus a standalone `CopyButton` that copies a value and briefly shows a check, so a copy button no longer needs to be hand-rolled.

- [#102](https://github.com/omnidotdev/thornberry/pull/102) [`890142a`](https://github.com/omnidotdev/thornberry/commit/890142a455b73714c6db44110e778049766495c2) Thanks [@coopbri](https://github.com/coopbri)! - Add `prompt-suggestions`: example prompt chips for an empty composer. It shows a few concrete examples drawn in a random order per visit, a More ideas control that cycles through the rest, and hands a picked example's prompt to the host to draft for editing rather than sending. Each chip gets a 44px target on touch screens. `AiChatThread` takes optional `suggestions` (and `suggestionCount`) and shows them above its composer while the thread is empty and the composer is blank; a pick drafts the prompt and focuses the composer.

- [#109](https://github.com/omnidotdev/thornberry/pull/109) [`1894bc9`](https://github.com/omnidotdev/thornberry/commit/1894bc9e7ec1785830bd52a329bee69155d725a0) Thanks [@coopbri](https://github.com/coopbri)! - Add call-to-action buttons to the rich text editor.

  Pass `buttons` to `RichTextEditor` to get an "Insert button" toolbar control that takes button text and a link. Each button is a block of its own and exports as `<p><a href="…" data-variant="button">Label</a></p>`, so your email template or sanitizer styles it. Links must be `https://` or `mailto:` (never `javascript:`, `data:`, or plain `http://`), and `isAllowedHref` can narrow them further, for example to your own domains. Click a button, or select it with the arrow keys and press Enter, to edit its text and link or remove it. Without `buttons`, the editor is unchanged and button links load as ordinary links. `RichTextContent` keeps `data-variant="button"` only on `https://` and `mailto:` links and renders them as pills.

- [#104](https://github.com/omnidotdev/thornberry/pull/104) [`dc40b52`](https://github.com/omnidotdev/thornberry/commit/dc40b522d076c672238d93824569d78fb9e1d639) Thanks [@coopbri](https://github.com/coopbri)! - Add images to the rich text editor and a new date time picker.

  Pass `images` to `RichTextEditor` to upload, paste, drop, or link images. Images are blocks of their own with required alt text, width presets, and keyboard access (select one with the arrow keys, then press Enter). They export as email-safe HTML with https sources only; `isAllowedSrc` keeps every exported image on your own host, and images from elsewhere wait for an uploaded copy (`hasExternalImages`). `onUpdate` also reports `hasMissingAltText` and `isUploading` so sending can wait. Without `images`, the editor is unchanged. `RichTextContent` renders images only with the new `allowImages` prop.

  `DateTimePicker` picks a date and a time in an explicit time zone and reports an ISO 8601 string with offset. It reads times in the locale's own format, explains daylight saving gaps and repeats, keeps the same moment when the time zone changes, and supports `minValue="now"` and `maxValue` limits.

- [#95](https://github.com/omnidotdev/thornberry/pull/95) [`ecf521f`](https://github.com/omnidotdev/thornberry/commit/ecf521f223b886365f2a415d9247bbc52083f899) Thanks [@coopbri](https://github.com/coopbri)! - Add four new components:
  - `tree-view`: a data-driven `TreeView` with expandable branches, single or multiple selection, keyboard navigation and typeahead, optional per-node icons and trailing content, and a `fileIcons` file tree style with folder and file icons.
  - `qr-code`: a `QrCode` that renders any value as a scannable code, with a `size`, an `errorCorrection` level, and an optional centered `overlay` such as a logo, plus a download trigger part.
  - `splitter`: a `Splitter` of resizable panels, horizontal or vertical, with minimum and maximum sizes, collapsible panels, an optional grip handle, and keyboard resizing.
  - `steps`: a `Steps` multi-step wizard, horizontal or vertical, showing complete, current, and upcoming steps with per-step content, back and next buttons, and completed content.

  The two-factor authentication block now draws its setup QR code with `QrCode`, and the `react-qr-code` dependency is removed.

- [`15c01ea`](https://github.com/omnidotdev/thornberry/commit/15c01ea8f770655efd8f969a4ee76ce3a86bebec) Thanks [@coopbri](https://github.com/coopbri)! - Add a workspace banner editor to account organizations

- [#113](https://github.com/omnidotdev/thornberry/pull/113) [`6be0d1c`](https://github.com/omnidotdev/thornberry/commit/6be0d1c6055304e9cb199601ed9021751694a94b) Thanks [@coopbri](https://github.com/coopbri)! - `WorkspaceSwitcher` covers what every Omni app needs, so apps can drop their own switchers:
  - `actions` adds entries below the list, such as "New workspace" or "All workspaces". Each one is a link (in a new tab when `external`) or an in-app callback.
  - A workspace's `description` shows in place of its `@handle` (for example the viewer's role), and its `badge` tags the name (for example "Personal").
  - `onItemIntent` is called when a workspace is highlighted, before it is chosen, so you can preload its route.
  - With no active workspace, the trigger shows `placeholder` and still opens the list. With no workspaces but some actions, the menu offers just the actions.
  - `hideWhenSingle` renders nothing for a single workspace instead of a static label. A single workspace with actions now opens a menu.
  - In a collapsed icon sidebar, the sidebar variant shrinks to the avatar and opens its menu beside the rail.
  - The trigger is named "<workspace>, switch workspace" for screen readers.

  `WorkspaceSwitcher` now has a docs page and a registry entry.

### Patch Changes

- [#101](https://github.com/omnidotdev/thornberry/pull/101) [`0a4bce5`](https://github.com/omnidotdev/thornberry/commit/0a4bce5280f1a557dfaf3ab9d1bfc48a427c159e) Thanks [@coopbri](https://github.com/coopbri)! - In a collapsed icon sidebar, the `AccountMenu` sidebar row now keeps the user's name for screen readers instead of removing it, so the avatar-only row still has an accessible name.

- [#88](https://github.com/omnidotdev/thornberry/pull/88) [`2eaa5a2`](https://github.com/omnidotdev/thornberry/commit/2eaa5a222f31ccdfd956e01ceb933d5d6e75f76f) Thanks [@coopbri](https://github.com/coopbri)! - Update dependencies (Biome, lucide icons, elkjs, devtools) and give the two-factor "Learn more" link a descriptive label.

- [#92](https://github.com/omnidotdev/thornberry/pull/92) [`20fbff4`](https://github.com/omnidotdev/thornberry/commit/20fbff4879054af57fb063318ea7fc9d734156e4) Thanks [@coopbri](https://github.com/coopbri)! - Update tooling and docs dependencies to their latest major versions (TypeScript 7, Vite 8, lucide 1, fumadocs, Tailwind 4.3).

- [#112](https://github.com/omnidotdev/thornberry/pull/112) [`5b57f6c`](https://github.com/omnidotdev/thornberry/commit/5b57f6c6b4b445d4b3b1958e15b4b465569d279c) Thanks [@coopbri](https://github.com/coopbri)! - `Menu` panels now fit the space left in the viewport and scroll when their entries don't fit. Before, a long menu ran off screen and its lower entries couldn't be reached.

  `WorkspaceSwitcher` scrolls its list of workspaces on its own, with the "Workspaces" heading and the "Manage workspaces" link always in view.

- [#98](https://github.com/omnidotdev/thornberry/pull/98) [`37e4906`](https://github.com/omnidotdev/thornberry/commit/37e490639176410735b0f1c5619a6c305e0adc3b) Thanks [@coopbri](https://github.com/coopbri)! - Move to the `@omnidotdev/providers` v0.2.0 release.

- [#114](https://github.com/omnidotdev/thornberry/pull/114) [`2f56f50`](https://github.com/omnidotdev/thornberry/commit/2f56f507fd32ed41946008c10f698b2fa59e6649) Thanks [@coopbri](https://github.com/coopbri)! - Installing a component from the Thornberry registry with `shadcn add` now brings its current source and every package and local file it needs. Several entries had been missing dependencies or shipping outdated code, and eight components (including the AI chat thread, calendar, and command palette) were missing from the registry.

- [#108](https://github.com/omnidotdev/thornberry/pull/108) [`87cc2d6`](https://github.com/omnidotdev/thornberry/commit/87cc2d6d3a4032acb69b58b8a1134ffede778282) Thanks [@coopbri](https://github.com/coopbri)! - Apps using Thornberry no longer need to install `class-variance-authority`, `clsx`, `@internationalized/date`, or `@omnidotdev/cadence` themselves for component types to resolve.

- [#97](https://github.com/omnidotdev/thornberry/pull/97) [`2f1621f`](https://github.com/omnidotdev/thornberry/commit/2f1621fe261933f62da7358df33119ee3892a4be) Thanks [@coopbri](https://github.com/coopbri)! - The "Scheduled for deletion" banner now shows the exact date the workspace will be permanently deleted (for example "December 6, 2026") instead of an approximate one, and says that restoring cancels the deletion.
