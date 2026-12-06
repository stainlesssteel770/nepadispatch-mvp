# PROJECT_HANDOFF.md — Dispatch App MVP (static prototype)

## Status

RESTORE NOTE (2026-12-05): on 2026-12-05 two pushes from a different
session (lend rework 925d846b, polish port de401701) were built on a
stale Nov 23 local tree and overwrote main's merged work from Nov 26 –
Dec 1 (PR #1 polish merge + PR #2 redesign/new-look merge b8ead5ef).
Main was restored the same day to the exact b8ead5ef tree (restore
commit dfbbf272, live byte-verified, `?v=20261201-batch22`, 392/392
smoke checks). The Dec 5 lend work remains in git history at
925d846b/de401701 if any of it is still wanted on top of this tree.
RULE: before any push, fetch the remote main tree and diff — a local
tree is not evidence of what main holds.

Built 2026-11-17 as a static GitHub Pages prototype (Stage 0 + core
call lifecycle) in `~/workspace/dispatch-mvp/`. Pushed to
stainlesssteel770/nepadispatch-mvp (commit a63d3850) and live at
https://stainlesssteel770.github.io/nepadispatch-mvp/ (repo public,
Pages built). No Firebase.

Polish pass 2026-11-17 (same day): visual redesign to the dark-navy reference card plus the one-tap Correct button. PUSHED 2026-11-17 (commit 7d4fcbcc) and live-verified — live app.js and styles.css byte-match local (md5), `closeCorrect` present. See "Polish pass — 2026-11-17" below.

Card-tap fix 2026-11-17 (same day): the whole call card is now tappable, and the first action-bar segment is Add member instead of Open. PUSHED 2026-11-17 (commit 485ad9bf) and live-verified — live app.js and styles.css byte-match local (md5). See "Card-tap fix — 2026-11-17" below.

Instinct findings batch 2026-11-17 (same day): 15 fixes from Instinct's phone-width test of the live v2 prototype (full matrix at https://files.instinct.com/sqo0sywvcdn8-nepadispatch-mvp-ui-test-findings). PUSHED 2026-11-17 (commit da2e3419) and live-verified — live app.js and styles.css byte-match local (md5), `parseETA` present. See "Instinct findings batch — 2026-11-17" below.

Card colors 2026-11-17 (same day): the owner's decision on the open question — urgent stays visually urgent, but the card also shows others are responding. Rule for open calls: neutral (white) when uncovered and not urgent, red when urgent and uncovered, blue when covered and not urgent, red + blue COVERED badge + blue responder pills when urgent and covered (urgent wins). PUSHED 2026-11-17 (commit 156405fa) and live-verified — live app.js and styles.css byte-match local (md5). See "Card colors — 2026-11-17" below.

Navigation + undo + banner 2026-11-17 (same day, evening): Instinct's rerun of the live v=20261117-colors prototype (phone-size desktop Chrome, fake data only) re-verified all previous fixes and raised four new items — app-first navigation (first screen was ~480/844px of chrome), one-tap Correct with no undo, the Decided table still 585px wide, and announcement entries that never aged out. PUSHED 2026-11-17 (commit c5f0e46f) and live-verified — live app.js and styles.css byte-match local (md5), index.html serves ?v=20261117-nav. See "Navigation + undo + banner — 2026-11-17" below.
Rerun #4 fixes 2026-11-17 (same day, evening): Instinct's rerun #4 of the live v=20261117-nav prototype (phone-size desktop Chrome, fake data only) re-verified the nav rebuild, banner dismiss, Decided table, Correct Undo, unassign two-tap, equipment-blocked close and Manage explanations, and raised four new items — fake-filled nature field, outcome codes without spaces, silent Add-equipment, member can't see own privacy-request status. PUSHED 2026-11-17 (commit 528a63e2) and live-verified — live app.js and styles.css byte-match local (md5), `outcomeLabel` + `Choose a call nature` present. See "Rerun #4 fixes — 2026-11-17" below.
Draft vs completed card style 2026-11-17 (same day, evening): owner's production screenshot — draft cards go muted gray with a plain gray side strip, closed cards go blue with a bright blue side strip carrying the town vertically; responder pills show unit codes (new optional `unit` field, e.g. PA-01); PRIVACY REVERSAL — members who responded to a call CAN see its caller on the closed call. PUSHED 2026-11-17 (commit ab8ba16f) and live-verified — live app.js and styles.css byte-match local (md5). 124/124 smoke checks. See "Draft vs completed card style — 2026-11-17" below.
Confirm toast + respond on card 2026-11-17 (same day, evening): owner-approved answers to the open questions — the checkmark no longer closes instantly, it pops a toast asking Corrected / Not corrected / Cancelled (× or tap elsewhere dismisses); members get an inline ETA input + Respond button right on the open call card. PUSHED 2026-11-17 (commit 37a5b1ec) and live-verified — live app.js and styles.css byte-match local (md5). 142/142 smoke checks. See "Confirm toast + respond on card — 2026-11-17" below.

Pass 5 fixes 2026-11-17 (same day, evening): Instinct pass 5 on the live v=20261117-batchb prototype (phone-size desktop Chrome, fake data only, 41 items) — headline: member Home was ~3 screens tall, drafts visible to members, privacy requests gave no feedback on the call detail, stale closed-call copy, urgent banner went stale after close, and all 7 seed members showed no unit code on devices with pre-unit stored state; plus contrast, phone-link and new-call-preservation polish, and smoke coverage for the four items Instinct left untested. PUSHED 2026-11-17 (commit 3f34a7ab) and live-verified — live app.js and styles.css byte-match local (md5). `?v=20261117-pass5`, 183/183 smoke checks. See "Pass 5 fixes — 2026-11-17" below.

Design overhaul (PWA + bottom tabs) 2026-11-17 (same day, night): turn the prototype into something that feels like a real phone app — installable from Chrome (manifest + service worker + real icons), a fixed bottom tab bar with icons, visual polish on the dark navy look, and Android-back handling for the dialog and drawer. PUSHED 2026-11-18 (commit ca716557) and live-verified — live app.js, styles.css, manifest, sw.js and icons byte-match local (md5). `?v=20261117-pwa`, 201/201 smoke checks. See "Design overhaul (PWA + bottom tabs) — 2026-11-17" below.

Fix 1 — equipment return in the call detail (UI/UX test v2, Finding 1, sev 3; owner-approved 2026-11-23): the call detail now shows a "Mark returned" button (48px tall) next to each item out, dispatcher/coordinator only; tapping it returns the item in place and unblocks closing. The Menu → Equipment → "Mark returned" path is unchanged, and the close block (red toast naming the item) is unchanged. PUSHED 2026-11-23 (commit b839162f) and live-verified; `?v=20261123-fix1`, 206/206 smoke checks. See "Fix 1 — equipment return — 2026-11-23" below.

Fix 2 — toasts no longer cover the card action bars (UI/UX test v2, Finding 2, sev 2; owner-approved 2026-11-23, Batch A): toasts are now docked under the sticky header instead of above the bottom tab bar. Bottom-docked, the choice toast (195×230 at 390px) covered the Backup/Correct/Call segments of the next card and the Undo toast overlapped their bottom 11px; top-docked, no visible card action bar is under either toast at scroll 0 or scrolled to the bottom, and the banner dismiss × stays clear. Toast text, outcome buttons, ✕ dismiss, ~8s Undo window and the card action bar layout are unchanged. PUSHED 2026-11-23 (commit 79e75aa6) and live-verified; `?v=20261123-fix2`, 215/215 smoke checks. See "Fix 2 — toast overlap — 2026-11-23" below.

Q1 — reopen restores backup (UI/UX test v2, Finding 10, sev 2; owner decision 2026-11-23, Option A, Batch A): closeCall stashed `backupNeeded` in `backupWasNeeded` before clearing it; reopenCall restores the flag and re-creates the backup alert, so Undo and detail Reopen both bring the BACKUP NEEDED badge and banner back. Closed calls still never surface in the banner (D2). PUSHED 2026-11-23 (commit b4a08ee7) and live-verified; `?v=20261123-fixq1`, 220/220 smoke checks. See "Q1 — reopen restores backup — 2026-11-23" below.

Q2 — checkmark button label "Correct" → "Close" (UI/UX test v2, Finding 6, sev 2; owner decision 2026-11-23, Option B, Batch A): the card action-bar button now reads "Close" (checkmark ✓ kept); the choice toast still asks the outcome (Corrected / Not corrected / Cancelled), ~8s Undo unchanged, full 7-outcome dialog unchanged. PUSHED 2026-11-23 (commit 73ee1d8d) and live-verified; `?v=20261123-fixq2`, 226/226 smoke checks. See "Q2 — "Correct" → "Close" label — 2026-11-23" below.

Fix 3 — responder ETA on the list card (UI/UX test v2, Finding 3, sev 2; owner-approved 2026-11-23, Batch B): each responder pill on the Calls list card now carries that responder's ETA — "PA-05 · 20 min"; a dispatcher-assigned member with no ETA shows "PA-05 · ETA —", so the absence is explicit rather than blank. The call detail keeps "ETA 20 min" as now. PUSHED 2026-11-23 (commit cc3a6118) and live-verified; `?v=20261123-fix3`, 232/232 smoke checks. See "Fix 3 — ETA on card — 2026-11-23" below.

Fix 4 — backup recipients (UI/UX test v2, Finding 4, sev 2; owner-approved 2026-11-23, Batch B): requesting backup now names who was told — the call detail lists the alerted people by name ("NEEDED — alerted: Rivka Coordinator, Dana Dispatcher, Moishe Member, Yossi Member, Levi Member and Shmuel Member"), and the banner adds a second line naming the roles ("Backup requested — all coordinators, dispatchers and members alerted"), both computed live from Store.alertTargets() (everyone except super admin). Toast, "Backup NEEDED" badge and backup-request button unchanged. PUSHED 2026-11-23 (commit cb4e3f13) and live-verified; `?v=20261123-fix4`, 239/239 smoke checks. See "Fix 4 — backup recipients — 2026-11-23" below.

Fix 5 — rename Dashboard to My stats (UI/UX test v2, Finding 5, sev 2; owner-approved 2026-11-23, Batch C): the hamburger-menu page is now "My stats" — menu entry, page heading, and the coordinator org sub-heading ("Organisation stats (last 30 days)"); the stats themselves, bottom-nav Home, and every other menu label are unchanged. PUSHED 2026-11-23 (commit 90e1ae2a) and live-verified; `?v=20261123-fix5`, 247/247 smoke checks. See "Fix 5 — rename Dashboard — 2026-11-23" below.
Fix 6 — address suggestions (UI/UX test v2, Finding 7, sev 1; owner-approved 2026-11-23, Batch C): the New call address field's history suggestions are now addresses only — `Store.historySuggestions()` returns past-call addresses (same-phone calls, or a past address the typed text starts) instead of call natures, and tapping a suggestion fills the address field; the saved-address datalist and the nature picker are unchanged. PUSHED 2026-11-23 (commit 07c3a98e) and live-verified; `?v=20261123-fix6`, 255/255 smoke checks. See "Fix 6 — address suggestions — 2026-11-23" below.

Fix 7 — secondary control sizes (UI/UX test v2, Finding 8, sev 2; owner-approved 2026-11-23, Batch C): the banner dismiss ✕ is now 48×48 (was 44×44), the call-detail dialog gains a 48×48 ✕ (it had none — the tester's "detail-modal ✕ ≈30px" did not exist in the build), and the Manage nature-row controls (↑/↓, Rename, Delete) are now 48px tall (were 44px). Primary actions unchanged (bar segments 62px, ETA input 44px, tab buttons 44px — measured, no regression). PUSHED 2026-11-23 (commit 15c74379) and live-verified; `?v=20261123-fix7`, 268/268 smoke checks. See "Fix 7 — secondary control sizes — 2026-11-23" below.

Fix 8 — footer spacing (UI/UX test v2, Finding 9, sev 1; owner-approved 2026-11-23, Batch C): the last call card now sits 52px above the footer (was 28px) at every width — the Calls list gets a deeper main bottom pad, compensated by dropping the footer's bottom margin on Calls only so the document height and max-scroll geometry are unchanged. Footer text, card layout and bottom nav unchanged. PUSHED 2026-11-23 (commit 03302f8f) and live-verified; `?v=20261123-fix8`, 276/276 smoke checks. See "Fix 8 — footer spacing — 2026-11-23" below.

Polish pass 2 (review + redesign, 2026-11-25): full review, broken/rough flows fixed, and a cleaner mobile-first look on top of the existing layout. Card colour meanings, labels and every settled owner decision unchanged. MERGED to main 2026-11-25 (PR #1, commit 96f46ae) and live-verified; `?v=20261125-polish`, 292/292 smoke checks; also adds on-scene status and Calls search. See "Polish pass 2 — 2026-11-25" below.

New look + Railway ideas (2026-11-29): every screen re-skinned in the calmer look the owner approved from the preview (warm off-white page, white surfaces, soft shadows, one calm blue, light and dark mode), plus four ideas borrowed from the Railway reference app: a big Navigate button on the call sheet, optional cross streets on a call, Open / Covered / Closed counts on Calls, and an Appearance setting (Auto / Light / Dark). Card colour meanings and every settled owner decision unchanged. ON BRANCH `redesign/new-look`, NOT merged (merging changes the live Pages site); `?v=20261201-batch22`, 392/392 smoke checks. See "New look — 2026-11-29", "Equipment picker + staff Home — 2026-11-29", "Review batch — 2026-11-29", "No new-call banner — 2026-11-29" "UX review security fixes — 2026-11-30" "Five UX review fixes — 2026-11-30", "Four ideas — 2026-11-30", "Owner's per-item batch — 2026-11-30" and "Empty screens and a safer close — 2026-12-01" below.

Lent agreement flow (2026-12-05, owner ask): loan items now lend from the equipment picker itself — a loan item in stock gets a Lend button (and the code box a Lend button beside Add), which parks the item on the call as a lent item; the call sheet's "Lent agreement — <item>" button then opens the loan form for that item alone, and a made loan's button reads "(agreed)" and opens the agreement read-only. The inline loan form on the call sheet is gone. Built on top of the restored redesign tree; PUSHED 2026-12-05 (commit 48cc48a1) and live-verified (remote tree diffed against local before the push — only the 7 intended files changed). `?v=20261205-lentagree`, 401/401 smoke checks. See "Lent agreement flow — 2026-12-05" below.

Close outcome dropdown (2026-12-06, owner ask): the "Close this call" outcomes are now a dropdown menu instead of radio tiles — a labelled select with a "Choose an outcome…" placeholder and the seven outcomes as "Name — description" options; nothing else in the close form changed. PUSHED 2026-12-06 (commit 158350b1) and live-verified (remote tree diffed against local before the push — only the 6 intended files changed). `?v=20261206-closedropdown`, 405/405 smoke checks. See "Close outcome dropdown — 2026-12-06" below.

## Architecture

Plain HTML/CSS/JS, no build step, no framework, no network calls.

- `index.html` — shell (header with brand + hamburger only, alert
  banner, visible test-data warning, a single `<dialog>`; the
  primary tabs live in a fixed bottom tab bar, and the role switcher
  lives in the hamburger drawer). PWA links: manifest, theme-color,
  apple-touch-icon, favicon.
- `manifest.webmanifest` — PWA manifest (name "Dispatch MVP",
  short_name "Dispatch", display standalone, theme/background
  `#f6f6f3` since the 2026-11-29 new look (was `#16233f`), icons
  192 + 512 + 512 maskable).
- `sw.js` — service worker: app-shell cache only (versioned cache
  name `dispatch-mvp-20261117-pwa`; precaches index/styles/app/seed/
  manifest/icons; deletes old caches on activate; navigations
  network-first with cache fallback, versioned assets cache-first).
  No push, no background sync, no network calls beyond static
  assets. Role checks and privacy hiding remain browser-only
  simulations.
- `icons/` — real PNG icons (192, 512, 512 maskable, 180
  apple-touch, 32 favicon), generated by `tools/make_icons.py`
  (navy rounded square, white pin + navy check).
- `styles.css` — mobile-first styles, 390px-first layout.
- `seed.js` — fake seed data only (`window.DISPATCH_SEED`): 7 fake
  users, 5 fake calls (2 open, 1 draft, 2 closed), 6 equipment items,
  1 loan, 3 vehicles, 4 saved addresses, 1 excluded address.
- `app.js` — two parts:
  - **Store**: the only object that touches `localStorage` (keys
    prefixed `dispatch-mvp-`). All rules live here as methods with
    validation (`createCall`, `respond`, `unassign`, `requestBackup`,
    `closeCall`, `reopenCall`, `requestHidden`/`approveHidden`,
    `checkoutEquipment`/`returnEquipment`, `createLoan`/`advanceLoan`,
    and the manage methods). A later backend (Firebase) replaces
    this object without touching UI code.
  - **UI**: tab rendering per role, call detail dialog, forms. All
    persistence goes through Store; UI never touches localStorage
    directly.
- `tests/smoke.mjs` — 201 headless-browser checks (puppeteer-core).

## Data model (Store.state)

- `org`: one demo org, “Chaverim of NEPA (Demo Org)”.
- `users[]`: `{id, name, role, phone, inventoryManager}`. Roles:
  super-admin, coordinator, dispatcher, member.
- `calls[]`: `{id, incident, nature, status (open|draft|closed),
  address, vehicle, callerName, callerPhone, notes, coordinates,
  mapsLink, urgent, notify, createdAt, closedAt, outcome,
  responders[{userId, eta, at}], backupNeeded, equipmentOut[], idemKey,
  vehicleColor, plate, events[{at, by, text}]}` (colour, plate and the
  timeline added 2026-11-29; older saved calls get a timeline rebuilt
  from their times on load).
- `equipment[]`: `{id, tag (EQ-xxx, unique), name, kind (call-only|loan-only),
  status (in-stock|out-on-call|out-on-loan), callId, checkedOutBy}`.
- `loans[]`: `{id, itemId, callId, borrower, loanAgreed, status
  (out|returned), createdAt, returnedAt, collateralCollected,
  collateralNote}` (two states since 2026-11-29; older five-step loans
  map across on load).
- `flaggedCallers[]`: `{phone (digits only), note, by, at}`.
- `addressNotes{}`: address → note.
- `fleet[]`: `{id, name, active}`.
- `savedAddresses[]`, `excludedAddresses[]`, `callNatures[]`.
- `hiddenRequests[]`: `{id, callId, requesterId, fields, status
  (pending|approved|denied), durationMinutes, approvedBy, approvedAt,
  expiresAt}`.
- `alerts[]` (in-app only), `activityLog[]`, `currentUserId`,
  `usedKeys[]` (idempotency), `nextIncident`.

## State diagrams (as built)

Call: Draft →(dispatcher: put out)→ Open →(member: respond with ETA,
self-assigning)→ Responding →(dispatcher: close with 1 of 7 outcomes)→
Closed →(dispatcher: reopen)→ Open, with responders/assignments/
equipment restored as they were. Backup-needed is a flag on an open
call, requestable by members on the call or dispatcher, clearable by
either. No member unrespond exists.

Equipment: In stock →(checkout on an open call)→ Out on call →(return)→
In stock. Loan: Out (loan-agreed checkbox, collateral collected or not,
collateral notes) → Returned (item back in stock). Superseded
2026-11-29: the old Created → Released → Picked up → Returned → Closed
steps. One active checkout per item, checked in the Store.

Hidden data: member requests name+phone (callback-number-only while a
call is open) → any dispatcher approves with a duration (15 min /
30 min / 1 hr / 1 day / 1 week; "forever" removed 2026-11-30) → grant
is active until expiry → access ends.
After a call closes, a member who RESPONDED to it keeps seeing the
caller (owner reversal 2026-11-17, see Decision log); anyone else
needs an unexpired grant. Requests and grants are logged and visible
to the coordinator.

## Permission matrix (as built)

| Action | Super admin | Coordinator | Dispatcher | Member | Inventory mgr |
|---|---|---|---|---|---|
| Manage org / members / natures / fleet / addresses / reports | Y | Y (own org) | N | N | N |
| Create / put out / close / reopen / unassign calls | N | Y | Y | N | N |
| Approve hidden-data requests | N | Y* | Y | N | N |
| Respond to calls (with ETA) | N | Y | Y (since 2026-11-30) | Y | (as member) |
| See caller name + phone | N | Y | Y | While responding (open or closed) or with an unexpired grant; on a closed call, non-responders still need a grant | (as member) |
| Request callback number / hidden data | N | — | — | Y (approval needed) | (as member) |
| Request / clear backup | N | Y | Y | Y if on the call | (as member) |
| Use equipment on a call | N | Y | Y | Y if on the call | (as member) |
| Manage inventory directly (add/edit items) | Y | Y | N | N | Y |
| Contacts directory, own history, personal dashboard | Y | Y | Y | Y | Y |
| Org dashboard | Y | Y | N | N | N |
| Reset / clear / import data | Y | Y | N | N | N |

\* Coordinator “can do everything” per the owner’s decisions, so
coordinator is treated as dispatcher + org admin throughout.

## Decision log (complete — owner answers 2026-11-15, Q1–27 + follow-ups)

Hidden data = caller name + phone only, both requestable; any
dispatcher approves; grant duration picked from 15 min / 30 min /
1 hr / forever; requests/grants logged for the coordinator.
Responding is self-assigning — a responding member CAN get the
callback number and phone the caller back. No member unrespond —
only a dispatcher can unassign. Alerts to all of the org EXCEPT super
admin. Coordinator can do everything; super admin is purely
administrative. Call natures managed by coordinator and above;
members/fleet/saved addresses by coordinator. Per-nature minimum
fields not important for MVP. Dispatchers CAN initiate backup.
Equipment must be returned before a call can close. Reopening
restores responses/assignments/equipment as they were. Equipment
steps by member on the call, dispatcher, or inventory manager;
inventory manager can be a regular member. Drafts managed by
dispatcher and above; putting a draft out sends the normal alert.
Close outcomes: Received, OnTheWay, NeedsCoordinator, Interstate,
NotCorrected, Corrected, Cancelled. Interstate button is a
placeholder only (visible, sends nothing). Dashboard period 1 month;
“covered” = responded then the call closed; personal dashboard per
member + org dashboard for coordinators. Reports coordinator and
above. Hide-don’t-disable UI; near one-screen member home.
Acceptance criteria A1–A19 confirmed. Waiver signing OUT of v1.
One person in one org. Original Nov 14–15 testing notes: none from
the owner; prompt for Instinct written at
`~/workspace/your_files/dispatch-mvp-prompt-for-instinct.md`.
GitHub: stainlesssteel770 / nepadispatch-mvp — not connected at
build time.

**Added 2026-11-17 (Instinct findings batch, item 12 — judgment call, reversible on the owner's word):** after a call closes, NOBODY sees the caller name+phone without an unexpired dispatcher-approved grant — including past responders. This follows the decided rule that caller data is requestable post-close via a grant; the prototype previously let a past responder keep seeing the caller on a closed call. Dispatcher/coordinator access is unchanged. If the owner wants past responders to keep seeing it, this is a one-line change in `Store.canSeeCaller`.

**SUPERSEDED 2026-11-17 (owner decision, in reply to the 7 open questions — PRIVACY REVERSAL):** the judgment call above is reversed. A member who RESPONDED to a call CAN see its caller name+phone on the closed call — no grant needed. Everyone else (non-responders, members who never touched the call) still needs an unexpired approved grant to see the caller on a closed call. Implemented in `Store.canSeeCaller` (responder check now applies regardless of open/closed); dispatcher/coordinator access unchanged; super admin still sees nothing. Smoke section 13 check 12 was retargeted to the new rule, and section 17 checks it at card level too.

**Added 2026-11-17 (owner decision, same reply — unit codes):** members have an optional `unit` field (e.g. "PA-01"). Responder pills show the unit code when the member has one, otherwise the member's first name. Seed members carry PA-01/02/05/09/19/21 (super admin has none — admin-only, never a responder). The member add/edit form has an optional Unit code field. No format is enforced; members without a code keep working exactly as before. NOT a new member identity — names, ids, and roles are unchanged; Reports/CSV/history still show names.

**Added 2026-11-17 (owner clarification, Instinct rerun):** ETAs are not really ever adjusted — whatever is put in is what goes. So NO ETA-editing feature is needed at all (neither member nor dispatcher editing). Member un-respond stays dispatcher-only, as decided. The rerun's "member can't un-respond/correct ETA" item is therefore fully settled, not open.

**Added 2026-11-17 (owner requirement):** fake seed data stays the
starting point, but the owner can also input his own data and test
the full call cycle with it. Everything seeded is addable, editable,
and deletable in the UI by the roles allowed to manage it: members
(add/edit, coordinator+), call natures (add/edit/reorder/delete,
coordinator+), saved addresses (add/edit/delete + exclude control,
coordinator+), equipment (add/edit, inventory manager+), fleet
(add/rename/deactivate, coordinator+). Own data persists in
localStorage, with “Reset to fake seed data”, “Clear all my data”
(blank slate), and JSON export/import on the My data tab.

**Added 2026-11-23 (owner answers to the UI/UX test v2 open questions):** Q1-A — reopening a call restores the backup request too; close-clears-backup is a BUG, not intended (reopen is settled to restore state as it was). To be fixed as its own item (Batch A). Q2-B — the checkmark button label changes from "Correct" to "Close" (checkmark kept); the confirm toast still asks the outcome (Corrected / Not corrected / Cancelled). To be fixed as its own item (Batch A). Q3 — the builder's 390px browser measurements are enough; no real-phone re-check of the Decided log / first-card top / Home height is needed before calling the fixes done.

**Added 2026-11-25 (owner said yes to two new features):** On-scene status — a responder taps "I’m on scene" on the call sheet (undo: "Not on scene yet"); a dispatcher/coordinator can mark or undo any responder. The pill then reads "PA-05 · On scene" (card colours unchanged), the sheet shows "On scene since …", and each change is logged. ETA itself is still not editable. Calls search — one box on the Calls tab matching incident, address, town, nature, vehicle, notes, status/outcome, responder names and unit codes; caller name/number are searchable only for users who can see them, so search never reveals a hidden caller (UI-only, like every rule here).

**Changed 2026-11-29 (owner: "Don't need the banner on top showing new calls/incidents"):** the banner under the header no longer shows new or newly urgent calls; it shows only backup requests (with their dismiss ✕). New-call alerts are still recorded in the data. Supersedes the earlier banner behaviour for new calls. See "No new-call banner — 2026-11-29".
**Changed 2026-11-30 (owner approved five fixes from the UX review: "Approved your 5 list here"):** (1) address notes show only to people who can see the caller; (2) a call with equipment still out can now be closed in one step: Close names the item and offers "Return and close", and the close form says what is out and its button reads "Return equipment and close" — closing returns the item to stock. This supersedes "Equipment must be returned before a call can close" as a separate step; equipment is still never left out on a closed call; (3) the caller name is optional, and a call needs an address OR a location (a description such as "I-81 N near exit 170", coordinates, or a Maps link) instead of a street address — supersedes the earlier required Caller name and Address; the callback number stays required; (4) dispatchers can respond to calls and mark themselves on scene, like members; (5) the Interstate placeholder button and the fake "use my location" ETA are removed (the Interstate close outcome stays), a Text caller button sits beside Call caller, a member hears in the banner when their caller request is approved or denied, and contrast and screen-reader fixes. See "Five UX review fixes — 2026-11-30".
**Changed 2026-11-30 (owner's per-item answers to the full review list, "Ready to build … Second list … 4. Ok 5. Ok"):** grants no longer offer "forever": lengths are 15 min, 30 min, 1 hr, 1 day or 1 week, and an old forever grant now runs out a week after it was approved (supersedes "15 min / 30 min / 1 hr / forever" above). New calls drop the "Don't notify" alert choice: Normal or Urgent, with Save as draft for a call that isn't ready. Unchanged on the owner's word ("Leave as dispatch only can change"): only a dispatcher can unassign, and nobody edits ETAs. Caller details stay on closed calls for responders (second list 7: "No"). Declined for now: a warning when responding to a second call (7: "No warning"), quick chips on the card's ETA box ("No chips"), and items 15 and 17–20 ("not important for the test"). Still waiting on the owner: empty states (16), one outcome list (second list 2), an outcome sheet with Cancel and a longer Undo (3), and moving Exclude this address to Manage (6). See "Owner's per-item batch — 2026-11-30".

**Changed 2026-12-01 (owner's answers "1. I guess let's try it 2. Quick close on the card should only have the 3 options 3. Ok 4. Ok"):** empty lists now say what fills them, and staff get a New call button on an empty Calls list (16). The card's quick close keeps exactly three outcomes, Corrected / Not corrected / Cancelled; no single shared outcome list (second list 2). The close choice is now a bottom sheet over a dimmed page with a full-width Cancel; it no longer times out or closes on a tap elsewhere, and Undo after a close lasts 20 seconds instead of 8 (supersedes the 8 s Undo and the tap-elsewhere dismiss) (3). Excluding an address from history suggestions moved off New call into Manage, where any address can be typed in (6). See "Empty screens and a safer close — 2026-12-01".
**Added 2026-11-30 (owner: "Add 1-4 skip number 5"):** (1) a dispatcher or coordinator can send a call's alert again when nobody has responded; (2) New call warns when the address already has an open call (not blocking); (3) a "No callback number" switch lets a call go out with no phone — this supersedes "callback number always required" only when the switch is ticked; (4) loans can carry an optional due date, and an Out loan past it shows Overdue. Idea 5, a first-run intro for new members, was declined: don't build it unless the owner asks. See "Four ideas — 2026-11-30".

**Added 2026-11-29, review batch (owner's yes to each item):** dispatchers can edit a call, open or closed (making an open call urgent alerts everyone again); every call has a timeline; repeat callers show their earlier calls; flagged callers show a warning (only to people who can see the caller); calls take car colour and plate; addresses can carry a note; equipment QR labels print from the Equipment page; loans are just Out or Returned, with a Collateral collected check and a Collateral notes box (how and what was collected); My stats, Reports and My history are one Activity page; the test-data warning shows in the header tag, on New call and on My data (banner and footer removed); page intros are shorter. See "Review batch — 2026-11-29".

**Added 2026-11-29 (owner asks):** Equipment goes on a call by its own item number: the call sheet opens a picker to type the number, search, or scan the item's QR code (where the phone's browser supports it), instead of a button per item; each item has a unique number shown on the Equipment page. Dispatcher / coordinator / super-admin Home is a short summary of rows like the member Home; full cards stay on Calls. See "Equipment picker + staff Home — 2026-11-29".

**Added 2026-12-05 (owner ask, confirmed "add on top" of the restored redesign):** the lend flow moves into the equipment picker. A loan item is lent from the picker (its row's Lend button, the code box's Lend button, or a QR scan, which routes by the item's kind) and waits on the call as a lent item (`lentPending`); the call sheet shows a "Lent agreement — <item>" button per waiting item, opening the loan form for that item alone (same fields as the old inline form), and "Lent agreement — <item> (agreed)" per loan made from the call, opening the agreement read-only. The inline loan form on the call sheet is removed. Closing a call drops waiting items (no loan was made); reopening does not restore them. See "Lent agreement flow — 2026-12-05".

**Added 2026-12-06 (owner ask):** the call sheet's close outcomes are a dropdown, not radio tiles — a select with a "Choose an outcome…" placeholder (nothing pre-chosen, as before) and the seven outcomes in the same order, each option reading "Name — description" from OUTCOME_LABELS. Stored codes, the submit path, and the no-outcome inline error are unchanged. See "Close outcome dropdown — 2026-12-06".

## What was built

- Role switcher with 7 fake users; tabs and actions hidden per role.
- Calls list, create-call form with typeahead + history suggestions
  (offered, never auto-selected; excluded addresses drive no history
  suggestions), one-page review summary before confirming, draft vs
  put-out, alert options (normal / urgent / don’t notify), in-app
  alert banner.
- Respond with ETA (typed or location-prefill with manual fallback),
  dispatcher unassign, backup request/clear, close dialogue with the
  7 outcomes (blocked while equipment is out), reopen, Interstate
  placeholder.
- Caller-privacy hiding, callback-number request, post-close
  hidden-data request with duration dropdown, approval log.
- Equipment use-on-call + return, loan flow with “loan agreed”
  checkbox and step buttons, inventory add/edit.
- Contacts directory, member call history, personal + org dashboards
  (1 month, “covered” = responded then closed, ABOVE/BELOW average
  label), basic report with CSV export.
- Manage tab, My data tab (export/import/reset/clear), Reset demo
  data in the header.
- Visible test-data warning in the app and README.

## What was tested

Smoke suite `tests/smoke.mjs`, headless Chrome (puppeteer-core),
390×844 mobile viewport, served over local HTTP. **91/91 passed**
on 2026-11-17 after the navigation + undo + banner change (was
74/74 after the card-colors change, 67/67 after the Instinct
findings batch, 36/36 after the card-tap fix, 28/28 after the polish
pass, 23/23 before it): home render + warning; role switcher; caller hidden for a non-responding
member; caller visible with tap-to-call after responding; new call
with own data through the summary step; duplicate submit returns the
existing record; close blocked while equipment is out, then succeeds
after return; backup request/clear; draft put out; hidden-data
request → 30-min approval → member sees caller on the closed call;
manage adds (nature, address, vehicle, equipment); JSON export
parses; clear-all-my-data empties calls + equipment; reset-to-seed
restores the seed; state persists across reload; **one-tap Correct:
button shown to dispatcher on the 2 open calls, one tap closes
INC-1043 as Corrected with confirmation, Correct on INC-1042 (jack
out) leaves the call open with the return-equipment message, Correct
hidden for members (0 buttons)**; **whole-card tap: tapping the card
body (address) opens the call detail; Add member shown to dispatcher
on the 2 open calls; picker opens and assigning adds a responder with
ETA "—" plus a log entry and a responder pill; Backup tap on a card
does NOT open the dialog; Add member hidden for members (0 buttons);
tapping the tap-to-call number on a card does NOT open the dialog**;
**Instinct batch (section 13): empty ETA and "banana" ETA rejected
with an inline dialog error, "45" stored as "45 min", "1h 30m"
stored as "1h 30m"; past responder cannot see the caller on closed
INC-1039; loan without the checkbox shows the inline error, then
creates; created loan shows only "Mark released", released loan only
"Mark picked up"; close form has no pre-selected outcome and friendly
labels ("Fixed on scene", no raw "OnTheWay"), closing with none
picked shows the inline error and the call stays open, picking
Corrected closes with the stored code; backup banner shows on
request, clears from the banner and the stored alerts on clear, and
stays clean after a full reload; first unassign tap only arms the
confirm ("Tap again to confirm unassign"), second tap removes the
responder; callback number is marked "* (required)"; Back to edit
keeps every field filled; Edit draft opens the form prefilled and
saving updates the same draft with no duplicate; member phone "123"
rejected inline and the member is not added, a valid phone saves;
Decided log sits in a scroll container with no page overflow
(scrollWidth 390); Contacts shows 8 tap-to-call links; the dialog
dismiss button reads "Cancel"; the duplicate-nature error toast is
still visible after 4.5s; a responding member sees
"Only a dispatcher can unassign you." with no unrespond control, and
super admin has no New call or Requests tab**; no page errors.
`node --check` clean on `app.js` and `seed.js`.

Test-harness note (found debugging section 13): in headless Chrome,
a real `tel:` navigation swallows all later CDP mouse input — the
tab and submit clicks in section 13 silently stopped working after
section 12's tap-to-call click, even though the click landed on the
right element (verified via elementFromPoint) and JS-dispatched
clicks still worked. The app is not at fault. Section 12(e) now
dispatches the tap-to-call click with a one-time preventDefault so
the browser never attempts the tel: navigation; the app's link guard
is still exercised. Never add a real tel: click back into the suite
without re-checking the clicks after it.

Two failures appeared on the first post-polish run and were fixed,
both in the new work, not in the old flows: (1) the redesigned card
had dropped the caller *name* (number only) — restored, so roles
allowed to see the caller see name + phone on the card; (2) the
smoke test clicked the card's bell button while the call dialog was
open, so the click landed on the modal overlay — the test now clicks
the backup buttons inside the dialog. No app behaviour was changed
for (2) beyond the dialog-reopen guard (see below).

Test-run note: `tests/smoke.mjs` imports `puppeteer-core`, which is
not installed in this repo. For the 2026-11-17 run it was resolved
via a temporary symlink
`node_modules/puppeteer-core -> ~/workspace/steady/tests/node_modules/puppeteer-core`,
removed afterwards to keep the tree clean. Re-create that symlink
(or `npm install puppeteer-core`) before running the suite again.

## Polish pass — 2026-11-17 (visual redesign + Correct button)

Owner feedback: "very good first prototype, but it looks very ugly"
and a one-click button on each call to close it out as Corrected
was missing. Design model: the owner's reference screenshot of the
other app's call card (layout only — its address, phone number and
vehicle were NOT copied into seed data). Guiding principle from the
owner: smooth and sleek, simple and easy to use.

Visual changes (`styles.css`, plus `callCard()` in `app.js`):
- Call cards are dark navy with a blue right edge (red if urgent,
  amber if backup needed), large bold address top-left with a pin
  icon, incident + time top-right, icon-led rows for what/vehicle
  (vehicle in caps), caller name + tap-to-call number, and notes.
- Responders are white pill chips with blue text; "No one yet" is a
  dim pill. Status pills are distinct per status (open blue, draft
  grey, closed green, urgent red, backup amber).
- Bottom action bar on each card, thumb-sized icon segments with
  short labels: Add (person+ icon — dispatcher/coordinator assigns a
  member from a picker; open calls only), Backup (bell — requests
  backup, or clears it when already needed), Correct (green
  checkmark, dispatcher/coordinator only), Call (phone — tap-to-call,
  only when the role may see the caller), Maps (opens the address in
  Google Maps, new tab; uses the call's saved Maps link when one
  exists). All icons are inline SVG — no network, no emoji. The old
  "Open" segment is gone — tapping anywhere on the card body opens
  the call detail instead (see "Card-tap fix" below).
- Smooth and sleek throughout: generous rounded corners (18px
  cards, pill tabs/buttons), soft shadows, consistent spacing,
  subtle 0.15s transitions on taps and tab changes, sticky navy
  header, 44px+ tap targets, focus outlines. No new screens, no
  extra options — if a flourish fought simplicity, simplicity won.
- The "PROTOTYPE — FAKE DATA ONLY" warning is unchanged.

One-tap Correct (`Store.closeCorrect()`, one line over
`closeCall(id, "Corrected")`):
- On each OPEN call card, a prominent green "✓ Correct" segment in
  the action bar. Visible ONLY to dispatcher and coordinator
  (`Store.can("close")`); hidden for members, inventory manager
  (member role) and super admin, per hide-don't-disable.
- One tap closes the call with outcome Corrected — no dialog, no
  extra steps. Shows "Call closed as Corrected." and the call moves
  to closed; reopen stays available if it was a mistake.
- Equipment-out case: if equipment is still out on the call, the
  tap does NOT close it — the toast shows "Equipment must be
  returned before closing: <item names>" (the decided
  return-before-close rule, enforced by the same `closeCall`).
- The full close dialogue (all 7 outcomes) is unchanged for other
  outcomes.

Behaviour change to note (dialog vs card actions): backup,
unassign and equipment-checkout handlers used to re-open the call
dialog after every tap. Card-bar taps now only refresh the dialog
if it is already open, so tapping the bell on a card stays on the
list instead of popping the dialog open. Dialog-originated taps
behave exactly as before. No decided rule changed; every existing
test selector/ID is stable (the card's "Open call" action kept its
`data-action="open-call"`).

## Card-tap fix — 2026-11-17 (whole card tappable + Add member)

Owner report from his phone: tapping a call card did nothing — the
only way into a call was the small "Open" segment, and its person+
icon read as "add member" (as in his reference screenshot), so the
one way in didn't even look like the way in. The smoke tests only
ever clicked that small button, which is why they missed it.

Changes (`app.js` `callCard()` + click handler, `styles.css`):
- The whole card is tappable: the card `<article>` itself carries
  `data-action="open-call"`, so tapping the address, info rows,
  pills or badges opens the call detail exactly as the old Open
  segment did. Taps on action-bar buttons/links keep their own
  behaviour: the delegated click handler takes the closest
  `[data-action]` (a bar button wins over the card), and taps on a
  link inside the card (tap-to-call number, Call/Maps segments) are
  explicitly ignored for opening — the link proceeds instead.
  Affordance: a chevron at the right of the card header, pointer
  cursor, a slight press state, and a focus outline; Enter/Space on
  a focused card also opens it.
- First action-bar segment is now **Add member** (person+ icon,
  dispatcher/coordinator only, open calls only, hide-don't-disable),
  matching the reference screenshot. Tapping it opens a picker
  listing members/coordinators not already responding to the call;
  picking one calls the new `Store.assign(callId, userId)` — open
  calls only, dispatcher/coordinator only (enforced in the Store
  method via a new `can("assign")` permission), no duplicate
  assignment, responder recorded with ETA "—" (dispatcher-assigned,
  ETA unknown), assignment logged. Undo is the existing dispatcher
  unassign in the call detail. This replaces the old "Open" segment
  entirely — the card tap is now the way in. The My-history "Open
  call" button (a plain button, not a card) is unchanged.

## Instinct findings batch — 2026-11-17 (items 1–15)

Instinct tested the live v2 prototype at phone width (fake data
only; full matrix at
https://files.instinct.com/sqo0sywvcdn8-nepadispatch-mvp-ui-test-findings)
and sent 17 findings. 15 are fixed here; 2 were confirmed intended
(see "Left as intended" below). All fixes are in `app.js`,
`styles.css`, and `tests/smoke.mjs` (new section 13, one check per
item). Smoke suite is now **74/74** (section 14 covers the four card-color states).

1. **Error toasts hidden behind dialogs.** The call dialog is a
   native `<dialog>` (top layer — no z-index can put a toast above
   it), so errors raised while a dialog is open now render INLINE
   inside the dialog: each dialog form has a `#dlg-error` slot near
   its submit button, shown by `dlgError(msg, form)`; `showError`
   picks the inline slot when a dialog is open and falls back to a
   toast otherwise. Toasts remain only for page-level feedback.
   Fixed for respond (no ETA), loan (no checkbox), close-form,
   member and equipment forms, and dialog click actions
   (backup/unassign/checkout/assign/request).
2. **Close form.** The 7 outcome radios now show friendly labels
   with a one-line description each ("Corrected — Fixed on scene,
   caller is good to go", "On the way", "Needs coordinator",
   "Interstate", "Not corrected", "Received", "Cancelled") via
   `OUTCOME_LABELS`; the stored outcome codes are unchanged. No
   radio is pre-selected — closing requires picking one; submitting
   with none picked shows the inline error and the call stays open.
   The one-tap Correct button is unchanged.
3. **Callback number required but unmarked.** The New call field is
   now labelled "Callback number * (required)". The 7-digit
   validation is unchanged.
4. **Back to edit lost the form.** The New call form now prefills
   from `App.pendingCall`, so Back to edit returns to a filled form.
   A manual trip to the New call tab still starts fresh (and clears
   any in-progress draft edit).
5. **Stale alert banner.** Root cause fixed two ways: clearing
   backup now removes the matching backup alert from the stored
   alerts (same on close and on re-request, which first drops any
   stale one), AND the banner only renders alerts that are still
   true for live state (a backup alert shows only while its call is
   open and still needs backup). `Store.load` also prunes stale
   backup alerts from persisted state. The only other alert kind is
   "call" (a past event notification, not a live-state claim), so
   no other kind has this staleness pattern.
6. **Unassign needs confirmation.** In-app two-tap confirm (no
   native confirm): the first tap arms the button ("Tap again to
   confirm unassign"), the second tap removes the responder.
7. **Drafts can be edited.** New `Store.updateDraft(callId, data,
   status)` — same validation as createCall, edits the draft in
   place, never creates a duplicate; "Save as draft" keeps it a
   draft, "Put out call" puts it out with the normal alert. The
   call detail has an "Edit draft" button (dispatcher/coordinator)
   that opens the New call form prefilled with the draft's data.
8. **Member phone not validated.** `addMember`/`editMember` now
   apply the same 7+ digit rule as the callback number (a phone
   that is entered must have at least 7 digits; empty stays
   allowed), surfaced through the inline dialog error.
9. **Decided log too wide.** The Requests "Decided" table (and the
   Reports, Contacts, and Manage member tables, same pattern) is
   wrapped in a `.table-scroll` horizontal-scroll container; no
   column is lost and the page no longer overflows at 390px
   (scrollWidth 390).
10. **ETA accepts anything.** New `parseETA`: accepts a number of
    minutes ("15", "15 min", "15m") or hours+minutes ("1h",
    "1h 30m"); anything else ("banana", "soon") is rejected with
    the inline error "Enter an ETA like 15 min or 1h 30m". The
    ETA is stored and displayed normalised ("45 min", "1h 30m").
    `Store.respond` enforces this; dispatcher-assigned members
    still show ETA "—".
11. **Contacts numbers not tappable.** Every member phone on
    Contacts (and the Manage members table and My-history caller
    line) is now a `tel:` link via `telLink()`.
12. **Privacy on closed calls (judgment call, recorded decision).**
    `Store.canSeeCaller` now returns false for a CLOSED call
    unless the viewer has an unexpired approved grant — including
    past responders. Dispatcher/coordinator access is unchanged.
    The closed-call copy says so ("Hidden after close"). Recorded
    in the Decision log above; reversible on the owner's word (one
    line in `canSeeCaller`).
13. **Three "Close" names in one dialog.** The dismiss button in
    the call detail now reads "Cancel". The "Close this call"
    heading and the "Close call" action are unchanged.
14. **Toasts vanish too fast.** `toast(msg)` keeps the 3.5s
    lifetime for success/info; `toastErr(msg)` stays 8 seconds,
    is styled red, and any toast dismisses on tap. All error paths
    now use `toastErr` / `showError` / `dlgError`.
15. **Loan cards show every lifecycle button.** Each loan card now
    shows only the NEXT action for its state (Created → Mark
    released, Released → Mark picked up, Picked up → Mark
    returned, Returned → Close loan, Closed → none) with a small
    "Next: …" hint. `Store.advanceLoan` itself is unchanged.

Left as intended (verified, no change):
- A member cannot un-respond or correct their own ETA; only a
  dispatcher can unassign (the dialog says so; smoke-checked).
- Super admin has no New call or Requests tab — super admin is
  purely administrative by decision (smoke-checked).
- Not in this batch (deferred): member withdraw/correct-own-response,
  and replacing the remaining native confirm/prompt dialogs
  (reset/clear/import/delete/nature/address/fleet renames) — those
  were blocked in Instinct's testing and are still untested on a
  device.

## Card colors — 2026-11-17 (urgent wins, covered still shows)

Owner decision resolving the open question from Instinct's findings:
an urgent call must stay visually urgent, but the card must also show
that others are already responding. Decided rule, for OPEN calls
("covered" = currently has ≥1 responder):

- Open, not urgent, no responders: NEUTRAL card (white, dark text).
- Open, urgent, no responders: RED card (deep red, white text).
- Open, covered, not urgent: BLUE card (strong blue, white text).
- Open, urgent AND covered: the card STAYS RED (urgent wins — it
  must still read as urgent at a glance) AND gains a blue COVERED
  badge plus solid-blue responder pills, so covered is unmistakable.
- Draft and closed cards: unchanged — they keep the plain dark
  treatment from the polish pass.

Implemented in `callCard()` (`app.js`): the state is derived from
`c.urgent` and `c.responders.length` into distinct classes
(`card-neutral` / `card-urgent` / `card-covered` /
`card-urgent-covered`) plus a `.badge.covered` (blue; white-on-blue
on the blue card). The URGENT badge stays on all urgent cards; the
chevron, action bar, tap-to-open behaviour, and backup edge are
unchanged. No decided rule changed.

Tested in `tests/smoke.mjs` section 14 (7 new checks, 74/74 total
passed in headless Chrome at 390×844): plain open call is neutral
with no badges; urgent uncovered is red with URGENT and no COVERED;
covered non-urgent is blue with COVERED and no URGENT; urgent +
covered stays red with both badges and blue pills (computed
`rgb(37, 99, 235)`); draft and closed cards carry no state class.

Harness note: after a `page.reload()` Chrome restores the old scroll
position, and the sticky header then covers the tab buttons — a CDP
click lands on the header, not the tab (same family as the
toast-UNDO/tab-bar tap-interception lessons). Section 14 scrolls to
the top (`window.scrollTo(0, 0)`) before tab clicks. This is a test
harness artifact, not an app bug: a real user scrolls the tabs back
into view before tapping.

## Navigation + undo + banner — 2026-11-17 (PUSHED, commit c5f0e46f)

Instinct's rerun (fresh on v=20261117-colors, phone-size desktop
Chrome, fake data only; matrix at
https://files.instinct.com/sqo0sywvcdn8-nepadispatch-mvp-ui-test-findings)
re-verified all previous fixes and raised four new items, all fixed
here. Card colors unchanged (urgent wins — already decided by the
owner). Asset version bumped to `?v=20261117-nav`.

### 1. App-first navigation

Before: first call card top 781px (header 162px, tabs 160px wrapping
3 rows, banner 122px with two alerts) — ~480/844px of chrome before
any call. After (measured in the smoke run, 390×844): header 65px,
warn strip 61px, tabs 60px, banner 45px (one line), **first card top
420px**.

- Compact header: one slim row — brand + hamburger button. The role
  switcher moved OUT of the header into the side menu (it is a
  test/demo control, not a daily control). The "PROTOTYPE — FAKE
  DATA ONLY" tag stays visible but small. (Probe catch: the tag's
  min-content width of 198px overflowed the one-row header and pushed
  the page to 402px wide; removing `white-space: nowrap` from `.tag`
  lets it wrap — page back to 390px.)
- Primary tabs, 3–4 per role, one non-wrapping row at 390px
  (`primaryTabs()` in `app.js`): Member — Home, Calls, Contacts;
  Dispatcher — Home, Calls, New call, Requests; Coordinator — Home,
  Calls, New call, Requests; Super admin — Home, Calls, Manage.
  Inventory-manager members keep the member primaries; their Manage
  access lives in the menu. New call is prominent for
  dispatchers/coordinators (filled green `.tab-new` style).
- Hamburger side menu: slide-in drawer from the left with a close
  button, a backdrop tap to close, and Escape to close
  (`openMenu()`/`closeMenu()`). Everything else grouped with small
  headings — Activity (Dashboard, My history, Reports where the
  role has it), Equipment (Equipment), Directory (Contacts where not
  already a primary, Manage where the role has it), Personal (My
  data) — plus the role switcher ("Signed in as" select) and Reset
  demo data at the bottom. Nothing deleted, only moved; menu tab
  clicks use the same `App.tab` + render path as the primary tabs.
- Announcement strip: only renders when a live alert exists, one
  compact line (ellipsis + "+N more" count) with a dismiss (×)
  button (see §4).
- Home's "What needs my attention" / "My calls right now" sections
  unchanged.

### 2. One-tap Correct undo window

One-tap Correct stays one-tap (owner's explicit one-click ask), but
after a Correct close the confirmation toast now carries a real
"Undo" button for ~8s (`toastAction()`, `closeCorrect` passes
`undo: "correct-call"` with the call id). Tapping Undo reopens the
call via the existing reopen path (responses/assignments/equipment
restored as they were). The toast does NOT disappear on the first
tap elsewhere before the window ends — `toast()` only auto-hides a
toast when it has no action, and the undo toast is on its own
8-second timer. The Undo button is a real `<button>` in the toast
(`.toast-undo`), not plain toast text. The full 7-outcome close
dialogue is unchanged (choice + confirm step, no undo needed there).

Related fix found while running the suite: the toast body itself
used to swallow taps — after data-clear, the "All your data cleared"
toast sat over the Reset button's center and the test's reset click
landed on the toast (confirmed with `elementFromPoint`). The toast
body is now click-through (`pointer-events: none` on `.toast`;
`pointer-events: auto` only on `.toast-undo`), so a transient toast
can never eat a tap meant for a button underneath it. Tap-to-dismiss
for plain toasts is gone (the timer already dismisses them); the
Undo button stays tappable.

### 3. Decided table root cause — it was never the wrapper

The rerun measured the Requests "Decided" table at 585px in a 390px
view. The previous batch's `.table-scroll` wrapper WAS applied to
this table — and it did contain the page overflow (page scrollWidth
was 390) — but the table itself still rendered 545px wide inside
its 366px wrapper (Reports was 525px), so the right columns were
only reachable via an undiscoverable inner horizontal scroll. The
root cause is the tables' content: 6–7 columns of unbreakable text
(IDs, phone numbers, dates) at their min-content widths simply do
not fit 366px, and no wrapper can shrink a table below its
min-content width. A second bug surfaced during the probe: the
tables had no `<thead>` — the header row was an implicit-tbody
`<tr>` whose `th` cells rendered at min-content width and pushed the
page to 402px; adding an explicit `<thead>` fixed that.

Fix (real, measured): the two wide tables (Decided log, Reports)
render with class `stack-narrow` + `data-label` attributes on every
`<td>` and explicit `<thead>`/`<tbody>`, and a ≤560px media query
stacks them into labelled cards (thead hidden, rows become cards,
labels via `td::before { content: attr(data-label) }`). After the
fix both tables measure 366px (fit container) and page scrollWidth
is 390 everywhere. Contacts and Manage tables already fit at 366px
and were left alone.

### 4. Announcements age out / dismiss

- Dismiss: the banner's (×) button hides it; dismissed alert ids
  persist in `state.dismissedAlerts` (new field, normalized in
  `Store.load`, cleared by `clearMyData`, seeded empty) so a reload
  does not resurrect them. The underlying log/activity data is
  untouched. Live-state alerts (e.g. backup-needed while
  `backupNeeded` is true) are never dismissible this way — they keep
  their existing live-state filtering.
- Age-out: "call" (new-call notification) alerts older than 24h
  never render in the banner. Live-state alerts are unaffected by
  the 24h rule while still true.
- The banner now shows the most recent live alert as one compact
  line (ellipsis + "+N more").

### Tests

New `tests/smoke.mjs` section 15 (17 checks; **91/91 total** in
headless Chrome at 390×844): (a) primary tabs per role — dispatcher
Home/Calls/New call/Requests in one row with New call prominent,
member Home/Calls/Contacts, super admin Home/Calls/Manage; (b)
hamburger opens with grouped moved screens + role switch + reset,
menu tab navigates and closes the menu, Escape closes it, role
switch works from inside the menu; (c) first call card top 420px
(<500px); (d) one-tap Correct shows a real Undo button, Undo
reopens the call, Undo toast survives a tap elsewhere; (e) Decided
and Reports tables fit 390px (page scrollWidth 390, tables 366px);
(f) banner dismiss persists across reload, >24h-old "call" alert
never renders.

Harness notes from this batch (all test-side, not app bugs):
- `goTab()` helper: clicks a primary tab if present, else opens the
  menu and clicks the menu item. All 26 existing `clickAction("tab")`
  calls were retargeted through it.
- The `#menu-backdrop` also carries `data-action="menu-close"`, so a
  bare `page.click('[data-action="menu-close"]')` clicks the
  full-screen backdrop's center — which the drawer covers — instead
  of the close button. The test now uses `#menu
  [data-action="menu-close"]`.
- The `window.confirm = () => true` override is needed for the
  data-clear/reset checks (native confirm auto-dismisses as false
  in headless Chrome).

## What was NOT tested

- Real phones, real browsers other than headless Chrome, desktop
  widths, or touch interaction beyond the mobile viewport.
- Location prefill (geolocation) — the button exists and falls back
  to manual ETA, but no live location was exercised in the smoke run.
- CSV download contents beyond generating the file (not opened).
- JSON import round-trip through the file picker (import code path
  exercised only by code review, not by the browser run).
- Any multi-user or cross-device behaviour — by design, there is
  none in this prototype.
- Urgent-alert sound/vibration and OS do-not-disturb bypass — not
  implemented beyond the urgent banner/badge in this static build.
- Real-device Chrome "Install app" prompt, standalone relaunch on a
  real phone, and iPhone Add to Home Screen — installability is
  verified in headless Chrome only (manifest valid, service worker
  active, offline reload renders); only a real device can prove the
  install flow.
- Server-side enforcement of any rule — impossible in a static
  site; see README.

## Known limits / next stage

- Single-device only: each browser has its own localStorage copy.
- Privacy and concurrency rules are UI-only simulations.
- Next stage (owner-approved direction): multi-phone expansion via
  Firebase — replace the Store with Firebase (auth, Firestore, and
  server-side rules), keeping the UI and data model. Before that:
  connect GitHub, create `stainlesssteel770/nepadispatch-mvp`,
  push this tree, enable Pages, and test on the owner’s phone.

## Rerun #4 fixes — 2026-11-17

Instinct rerun #4 (same day ~19:35–19:50 EST, build v=20261117-nav,
phone-size desktop Chrome, fake data only) re-verified the nav rebuild,
banner dismiss, Decided table, Correct Undo, unassign two-tap,
equipment-blocked close and Manage explanations. New items fixed 1–4;
item 5 is an owner judgment (one-tap Correct still closes instantly —
Undo ~8–9s and Reopen both work), left exactly as is. "Urgent + covered
shows red" is already decided by the owner (red wins, blue COVERED
signal) — no card-color change. The rerun's design proposals (white
cards with strips, nature-first layout, respond-on-card ETA, PA-01
badges, tile menu) are NOT approved and NOT part of this batch.

### Item 1 — fake-filled nature field (root cause, probe-verified)

The nature `<select>` had NO option marked `selected`. A native
`<select>` then displays its FIRST option ("Flat Tire") as if chosen,
while the form state was never set — so the screen showed a filled
value that didn't count. Headless probe: `value: "Flat Tire",
selectedIndex: 0, anySelectedAttr: false`; Review with the untouched
default PASSED with `pendingNature: "Flat Tire"` — the error Instinct
saw ("nature… required") was the combined missing-fields message
naming nature first whenever the form was otherwise incomplete, which
made the user blame the nature field that looked filled.

Fix (placeholder route, `app.js`): the nature select now starts with
an honest disabled placeholder option, `Choose a call nature…`
(empty value, selected when the draft has no nature), and the form
fails honestly with an inline error when nothing was picked. The
combined error is gone: `missingCallFields(data)` /
`callRequiredError(data)` name exactly the fields that are missing
("Call nature is required." / "Call nature and Caller name are
required." / "Call nature, Address and Caller name are required."),
used by `Store.createCall` and `Store.updateDraft` and shown inline in
the form's new `#nc-error` slot (the callback-number error goes there
too). Rule added to the code comment: no field may display a value
that doesn't count.

Other selects audited, all OK (displayed value genuinely counts):
alert radios default to Normal (checked in markup, matches Store
default); loan-item select options are real items; Requests duration
select is a real value; member role select matches the Store default
("member"); equipment kind select matches the Store default
("call-only").

### Item 2 — outcome codes render without spaces

New helper `outcomeLabel(code)` in `app.js` (returns
`OUTCOME_LABELS[code][0]`, else the code) applied at all six render
sites: call-card closed badge ("CLOSED — Not corrected" — note the
badge has `text-transform: uppercase`, so the DOM text now carries the
spaces), call-detail status line ("closed (Not corrected)"), Reports
outcome column, My history outcome, exported CSV, and the closeCall
activity-log text. Stored outcome codes are unchanged; only display
changed. "On the way" and "Needs coordinator" render with spaces the
same way.

### Item 3 — Add equipment with empty name is silent (root cause)

Native HTML `required` on the name input blocks the submit event, and
Chrome shows no validation bubble inside a native `<dialog>` — so an
empty name failed silently: dialog stayed open, no error, no item.
Headless probe confirmed: `nameValidity: false`, `errVisible: false`,
nothing created; same for the member form.

Fix: `novalidate` added to member-form and equip-form and the
`required` attribute removed from the name inputs; the Store's
validation ("Item name is required." / "Member name is required.")
now reaches the inline `dlgError` slot as the other forms do.

Audit of every other dialog/form in the app (all in `app.js`):

| Form | Before | Verdict |
|---|---|---|
| respond-form, close-form, loan-form | no `required` attrs; errors already route to `dlgError` | OK, no change |
| member-form, equip-form | `required` on name, silent failure | FIXED (novalidate + remove `required`) |
| new-call-form (not a dialog) | JS validation, errors were toast-only | improved: inline `#nc-error` (item 1) |
| Manage inline adds (nature/address/fleet) | no `required`; Store errors surface via `toastErr` | OK, no change |
| import-form (missing file) | `toastErr` | OK, no change |
| nature/address/fleet renames via `prompt()` | empty input → Store error → `toastErr` | OK, feedback exists; native-prompt replacement still deferred |

### Item 4 — member can't see their own privacy-request status

Two views added; the approval flow and who can approve are unchanged:

(a) Call detail dialog (`callDetailHTML`): if the signed-in
member/coordinator has a request for this call, a "Your request" row
shows its status — "Pending dispatcher approval." / "Approved — you
can see the caller until <time> / forever." / "Approved grant expired
<time> — you can request again." / "Denied by a dispatcher — you can
request again." (replaces the old "Your grant" row, which only
covered the approved case). While a request is pending or an active
grant exists, the request button for that call is hidden, not just
rejected on tap — no duplicate request. The existing member-facing
`Store.requestHidden` guard ("Request already pending") still stands
behind it.

(b) Home tab (`viewHome`): a new "My privacy requests" section after
"My calls right now", listing the signed-in user's own requests
(call incident + nature, fields, status, expiry where applicable)
with an "Open call" button per row. Only renders when the user has
requests.

### Tests

New `tests/smoke.mjs` section 16 (24 checks; **115/115 total** in
`tests/smoke.mjs`, run in headless Chrome 390×844, served over local
HTTP; zero page errors):

- (1) Nature placeholder shows with nothing pre-filled; Review with
  no nature fails honestly with inline `#nc-error` naming nature;
  picking a nature lets Review pass; the missing-fields error names
  exactly the missing fields; alert radios genuinely default to
  Normal.
- (2) Call INC-1043 closed as NotCorrected shows "Not corrected"
  with spaces on the card badge (asserted on `textContent`, because
  the badge has `text-transform: uppercase`), in the detail status
  line, in My history, in the Reports outcome column, and in the
  exported CSV (captured by overriding `URL.createObjectURL` in
  `page.evaluate` and reading `blob.text()`); stored code stays
  "NotCorrected".
- (3) Add equipment / Add member / Edit equipment with an empty name
  show an inline `dlgError` and create/change nothing, then succeed
  with a name; nature-add with an empty name shows an error toast
  (audit coverage).
- (4) Member requests on closed INC-1039 → status "Pending
  dispatcher approval" in the detail + no duplicate request button +
  Home "My privacy requests" lists it with an Open-call link that
  opens the call; dispatcher approves 30 min → detail shows
  "Approved — you can see the caller until …" + caller visible +
  still no duplicate button, Home shows "Approved until …"; deny path
  on INC-1038 → detail shows "Denied by a dispatcher" + request
  button returns, Home shows "Denied".

Two pre-existing checks were retargeted (not weakened): section 2 and
section 13(4) now explicitly pick a nature before Review, because the
placeholder means "not chosen" — the form no longer silently defaults
to Flat Tire.

### Asset version

`index.html` asset version bumped `?v=20261117-nav` →
`?v=20261117-rerun4` (styles.css, seed.js, app.js). PUSHED 2026-11-17 (commit 528a63e2) and live-verified — live app.js and styles.css byte-match local (md5).

## Draft vs completed card style — 2026-11-17

Owner's screenshot of the production Chaveirim PA app (layout/style
reference only — its blurred addresses, phones, and names were NOT
copied into seed data): the top card is a DRAFT, the bottom two are
COMPLETED. This batch applies exactly that draft-vs-completed style
to the prototype's cards. Open / urgent / covered card colors are
unchanged (white / red / blue, urgent wins — already decided). No
date separators, search bar, red FAB buttons, or extra info line
from the photo — draft/closed card style only.

### 1. Draft card — muted gray

New class `card-draft` (`callCard()` in `app.js`, rules in
`styles.css`): dimmer desaturated navy background, gray border, gray
pin/info/phone/clip icons, muted text, gray action-bar segments. A
plain light-gray vertical strip (`.card-strip.strip-draft`) runs down
the card's right edge, full height, with no text.

### 2. Completed (closed) card — blue

New class `card-closed`: dark navy kept, bright blue border all
around, bright blue pin/info/phone/clip icons, responder pills white
with bold blue text (as in the photo). A bright blue vertical strip
(`.card-strip.strip-closed`) runs down the right edge carrying the
town of the call in vertical white uppercase text, reading
bottom-to-top (`writing-mode: vertical-rl` + 180deg turn), e.g.
"KINGSTON". The town is parsed from the address by `townOf()` (the
part before the state: "100 Main St, Kingston, PA" → "Kingston");
when no town is parseable the strip renders plain blue with no text.

### 3. Side strip mechanics

The strip replaces the base card's 6px accent right edge
(`border-right-width: 1px` on draft/closed cards): the card gets
`position: relative` + `padding-right: 50px` so content clears the
26px strip, and the action bar ends at the strip's left edge
(`margin-right: -24px`, bottom-right corner square) instead of
running under it. The strip is `aria-hidden` (decorative — the town
is already in the address line). Open cards have no strip.

### 4. Unit-code responder pills (owner decision, same night)

New optional `unit` field on members (e.g. "PA-01"). Responder
pills show the unit code when the member has one, otherwise the
member's first name (`responderLabel()` in `app.js`). Seed members:
coordinator PA-01, dispatcher PA-02, members PA-05 / PA-09 / PA-19 /
PA-21; super admin has none (admin-only, never a responder). The
member add/edit form has an optional Unit code field (no format
enforced); `Store.addMember` / `Store.editMember` take the unit as
an extra trailing argument, so existing callers keep working.
Reports, CSV, history, and the call-detail responder line still show
names — only the pills use the code. Pills keep the white-background
/ bold-blue-text style from the photo.

### 5. Privacy reversal (owner decision, same night)

Supersedes the Instinct-batch judgment call (see Decision log):
`Store.canSeeCaller` now returns true for a member who responded to
the call whether it is open OR closed. Non-responders on a closed
call still need an unexpired approved grant; dispatcher/coordinator
access unchanged; super admin still sees nothing. The closed-card
"Caller hidden after close" line still shows for non-responders.
Smoke section 13 check 12 was retargeted to the new rule.

### NOT built in this batch (owner-approved, later batch)

- Tile menu page — owner said no; the hamburger drawer stays.
- Correct confirm step and respond-on-card were in this list and are
  now BUILT — see "Confirm toast + respond on card — 2026-11-17" below.

### Tests

New `tests/smoke.mjs` section 17 (9 checks; **124/124 total** in
headless Chrome at 390×844, served over local HTTP; zero page
errors):

- (17a) Draft INC-1044: `card-draft`, gray pin `rgb(138, 148, 166)`,
  gray strip `rgb(185, 191, 201)`, no town text.
- (17b) Closed INC-1039: `card-closed`, blue border + blue strip
  `rgb(37, 99, 235)`, bright blue pin `rgb(77, 141, 255)`, strip
  town "Kingston" with `text-transform: uppercase`; pill white
  `rgb(255, 255, 255)` with blue text `rgb(29, 78, 216)`, text
  "PA-09".
- (17c) Open INC-1042 responder pill shows "PA-05", not the name.
- (17d) A member added without a unit code falls back to the
  first-name pill ("Zed" beside "PA-05").
- (17e) A closed call whose address has no parseable town
  ("5 Nowhere Rd") gets a plain blue strip with no town text.
- (17f) Privacy reversal at card level: responder u-m2 sees caller
  name+phone on the closed INC-1039 card; non-responder u-m4 sees
  the hidden line.

Two pre-existing checks were retargeted (not weakened): section 14e
(draft/closed now carry `card-draft` / `card-closed` instead of "no
state class") and section 13 check 12 (past responder CAN see the
caller on a closed call; a non-responder still cannot without a
grant).

Test note: `textContent` of the town is "Kingston" — the uppercase
is CSS (`text-transform`), so the check asserts the computed
`text-transform: uppercase` alongside the text (first run failed on
exactly this, app was correct).

### Asset version

`index.html` asset version bumped `?v=20261117-rerun4` →
`?v=20261117-draftclosed` (styles.css, seed.js, app.js). PUSHED 2026-11-17 (commit ab8ba16f) and live-verified — live app.js and styles.css byte-match local (md5).

## Confirm toast + respond on card — 2026-11-17

Owner answers to the open questions from the rerun #4 round (same
night): (Q2) the checkmark gets a confirm step — a pop-up toast
asking Corrected / Not corrected / Cancelled; (Q3) respond-on-card
for members, YES. Both built here. This supersedes the one-tap
Correct close from the polish pass (the checkmark no longer closes
instantly); the ~8s Undo toast after a close stays, and the full
7-outcome close dialog is unchanged.

### 1. Correct confirm step — a choice toast, not an instant close

New `toastChoices(msg, choices, onPick, ms)` in `app.js`
(`styles.css`: `.toast.choices`, `.toast-choice`, `.toast-x`):

- Tapping the checkmark (Correct) on an open call card pops a toast
  reading "Close INC-1043 as…" with three tappable choices —
  "Corrected", "Not corrected", "Cancelled" — and an ×. The call
  stays open until one is picked.
- Picking a choice closes through the same `closeCall` path as the
  close dialog (`closeFromToast`): the equipment-out block still
  applies (the error shows and the call stays open), and after a
  successful close the existing Undo toast appears for ~8s (reopen
  restores everything, as before).
- Dismissing without choosing: the ×, or a tap anywhere else. The
  outside-tap listener is registered a tick after the toast opens
  (`setTimeout(0)`), so the tap that opened the toast cannot
  dismiss it in the same bubble; choice/× taps stopPropagation.
  The toast also auto-dismisses after ~15s.
- Toast plumbing (`toast` / `toastAction` / `hideToast` /
  `clearToastState`): every toast kind now clears the shared timer
  and drops the outside-tap listener first, so a plain toast or an
  Undo toast replacing the choice toast can never leave a stale
  listener behind. The Undo toast keeps its existing behaviour — a
  tap elsewhere does NOT dismiss it before its window ends.
- The checkmark stays dispatcher/coordinator-only (`Store.can("close")`),
  as before. `Store.closeCorrect` remains as a one-line Store
  convenience; the card button no longer calls it directly.

### 2. Respond on the card (members)

New `.card-respond` row in `callCard()` (`app.js`, rules in
`styles.css`): on an OPEN call card, a signed-in member who is not
already responding sees a small "ETA (min)" input plus a Respond
button, right on the card — no extra screen. Enter in the input
responds too (keydown handler).

- Same path as the dialog form: `respondFromCard` calls
  `Store.respond` with the same `parseETA` rules ("15", "15 min",
  "1h 30m" accepted and normalised; "banana" rejected). An invalid
  ETA shows an inline error on the card (`.card-eta-error`), never
  a silent failure. On success the card re-renders with the
  member's unit-code pill and the control gone for that member.
- Dispatcher/coordinator cards do NOT get the control — they
  assign, not respond (coordinators can still respond through the
  call-detail dialog, unchanged). The dialog respond form is
  unchanged for both members and coordinators.
- Card-open guard: taps on the ETA input or the inline error do not
  open the call detail (the delegated click handler returns early
  for taps inside `.card-respond`); only the Respond button acts.
  The keyboard handler likewise only opens a card on Enter/Space
  when the focused element IS the card, so typing in the input
  never opens the dialog.

### Tests

New `tests/smoke.mjs` section 18 (15 checks; **142/142 total** in
headless Chrome at 390×844, served over local HTTP; zero page
errors). Two pre-existing blocks were retargeted (not weakened):
section 11(a)/(b) and section 15d now go through the confirm toast
(the tap asks first, then the pick closes), which adds 3 checks.

- (18a) Correct tap shows the 3-choice toast + × and the call
  stays open; × dismisses it with no close.
- (18b) A tap elsewhere (page heading) also dismisses the confirm
  toast with no close.
- (18c) Picking "Not corrected" closes as NotCorrected with Undo;
  picking "Cancelled" closes as Cancelled with Undo; Undo reopens
  in both cases.
- (18d) Member card shows the ETA input + Respond button.
- (18e) Tapping the card ETA input does not open the dialog.
- (18f) "banana" ETA on the card shows the inline error, adds no
  responder, opens no dialog.
- (18g) "25 min" responds from the card — PA-21 pill appears,
  control gone, "You are responding" toast; Enter in the ETA input
  responds too (INC-1042, "22 min").
- (18h) Dispatcher and coordinator cards have no inline respond
  control (0 `.card-respond` rows for either role).
- (18i) Dialog respond flow still works: member and coordinator
  each respond via the dialog on a fresh call (ETAs "20 min" /
  "35 min" stored).

Harness note: the suite run was interrupted once by a service
restart mid-run; the re-run after restarting the local HTTP server
completed clean (142/142). Cleanup note: `pkill -f "http.server
8123"` matches the shell running the pkill command itself and kills
it — use the bracket form (`pkill -f "[h]ttp.server 8123"`) or
verify with a curl instead.

### Asset version

`index.html` asset version bumped `?v=20261117-draftclosed` →
`?v=20261117-batchb` (styles.css, seed.js, app.js). PUSHED 2026-11-17 (commit 37a5b1ec) and live-verified — live app.js and styles.css byte-match local (md5).

## Pass 5 fixes — 2026-11-17

Instinct pass 5 (same day, evening, build v=20261117-batchb, desktop
Chrome 390×844, fake data only; matrix at
https://files.instinct.com/sqo0sywvcdn8-nepadispatch-mvp-ui-test-findings
— requires sign-in, not fetchable, worked from the detailed findings
summary). 41 items; the fix batch covers items 1–8 plus coverage for
the four items Instinct left untested. PUSHED 2026-11-17 (commit 3f34a7ab) and live-verified — live app.js and styles.css byte-match local (md5).

- (M2 / item 31) MEMBER HOME IS ONE SCREEN NOW. Member Home was
  ~3 screens tall (measured: u-m4 1530px, u-m2 1767px scrollHeight at
  390×844). Restructured to compact one-line rows (incident — nature,
  then address/status, one tap opens the call) instead of full cards,
  capped at 2 rows per section with the count + an inline "View all N
  →" link in the section heading for the rest (the link rides inside
  the heading so it costs no extra vertical space). The "Signed in
  as" line is dropped (identity is already in the header role
  switcher); the backup-needed signal folds into the row meta
  ("BACKUP" beside the ETA / URGENT) instead of a separate attention
  strip; section headings and row padding tightened. Measured after:
  u-m4 seed 588px body height, u-m2 seed fits, and a synthetic worst
  case (3 own calls + 3 privacy requests + 3 open calls needing a
  response) fits at document scrollHeight 844 with 6 rows + 3 "View
  all 3 →" links. Full cards — and the inline respond control — stay
  on the Calls tab; other roles keep the full-card home. Section 1
  of the smoke suite needed one line changed (it opened a card from
  the member Home tab; it now goes to Calls first).
- (D1 / item 11) DRAFTS HIDDEN FROM MEMBERS. `viewCalls` filters
  drafts out for the member role (heading reads "Open" instead of
  "Open & drafts"); the member Home attention/need lists only ever
  contained open calls, and the Data Calls count is role-aware
  (member: 4 of 5). Opening a draft by id is also refused for a
  member (click + keyboard paths) with an inline error. Dispatcher /
  coordinator / super admin visibility unchanged.
- (M1 / item 6) PRIVACY REQUEST FEEDBACK ON THE DETAIL. After a
  member requests caller access, the open dialog now re-renders
  immediately so the "Your request — Pending dispatcher approval"
  row is visible right away, and the "Request sent" toast fires.
  (Caveat: the toast is a fixed div; while the native `<dialog>` is
  open it sits behind the dialog's top layer and becomes visible
  when the dialog closes. The re-rendered detail is the primary
  feedback and is visible at once.)
- (M3) STALE CLOSED-CALL COPY FIXED. The detail's closed-call line
  said past responders "can no longer see" the caller — the opposite
  of the owner's reversal. Now: "members who responded to this call
  can still see it." The My history intro was stale the same way
  ("unless you have an approved grant") and now reads "unless you
  responded to the call or have an approved grant." Behavior was
  already correct; only wording changed.
- (D2) URGENT BANNER GOES STALE — FIXED. `closeCall` now prunes
  ALL alerts for the closed call (it used to clear only backup
  alerts), and the banner's render filter requires a "call" alert's
  call to still be open. Closing urgent INC-1043 removes it from
  the banner (verified: banner drops from "INC-1042 +1 more" to
  just INC-1042, and no stored alert for c2 remains).
- (item 22 note) UNIT-CODE MIGRATION. `backfillSeedUnits` runs on
  `Store.load()` and on `importJSON()`: when a stored member record
  for a known seed id has no `unit` property, it is backfilled
  (u-coord PA-01, u-disp PA-02, u-m1 PA-05, u-m2 PA-09, u-m3 PA-19,
  u-m4 PA-21). A stored empty string is a deliberate blank and is
  left alone; owner-entered members are untouched. This fixes the
  owner's own phone, which had the same stale stored state.
  Verified by simulating pre-unit stored state, reloading, and
  seeing PA-05 pills on INC-1042.
- (7a) CONTRAST — all above 4.5:1 now (computed in-page, WCAG
  luminance with ancestor backgrounds composited). DRAFT badge
  3.06 → 5.98 (`#8a94a6` → `#5a6474`); CLOSED badge 3.43 → 5.36
  (`var(--green)` → `var(--green-dark)` `#157a4a`); bar-seg labels
  incl. Maps: covered 6.85, urgent 6.13, draft 7.84
  (`var(--card-mute)` → `#c3ccd9`, draft bar-seg `#8a94a6` →
  `#c3ccd9`); draft dim text 7.28 (`#8a94a6` → `#b9bfc9`, draft
  pill.dim likewise). The draft pin/icon/chevron stay `#8a94a6`
  (icons, 3:1 non-text criterion; section 17a asserts the pin
  colour). The unused `.badge.open` (exactly 4.50) was left alone.
- (7b) PHONE LINKS ≥44px. Inline `tel:` links in card rows,
  dialog kv lists and table cells are now `inline-block` with
  `min-height: 44px; line-height: 44px; white-space: nowrap` (the
  nowrap matters: "555-0001" was wrapping to two lines in the
  narrow Contacts phone column, measuring 88px). Measured after:
  card caller rows 44px, Contacts links 44px. The bar-seg Call
  links are untouched by the rule (already 58px+ flex segments).
- (7c) NEW-CALL INPUT SURVIVES TAB SWITCHES. New
  `captureNewCallDraft()` helper: leaving the New call tab (or
  switching roles) captures the typed form values into
  `App.pendingCall`, and returning prefills them (the existing
  prefill in `viewNewCall`). Two deliberate exceptions: leaving a
  draft edit abandons it (a manual trip to New call must never
  silently keep editing a draft), and leaving while the Review
  summary is showing abandons the review (fresh form on return —
  the old rule; section 16-1 depends on it, and the first version
  of this capture broke it by preserving the reviewed values).
- (7d) ACTION BAR — NO CHANGE NEEDED. All segments measure
  71–72 × 61 CSS px, already ≥44px in both dimensions. Asserted by
  a smoke check instead.
- (8) COVERAGE FOR UNTESTED ITEMS — all verified, no UI change
  needed: item 7 — super admin sees no caller name/phone in the
  Calls list, a call detail, or Contacts (checked against all five
  seed caller names/numbers); item 9 — member My history renders
  (u-m2: INC-1039, Corrected, caller visible; u-m4: "No closed
  calls you responded to yet."); item 32 — Manage sections enforce
  per-section access (coordinator and super admin see all four;
  inventory-manager member u-m3 sees the Manage tab but none of
  the four sections; dispatcher has no Manage tab in primaries or
  menu); item 15 — 24h banner aging re-verified with a seeded
  25h-old alert (never renders; 15f already covered dismiss
  persistence).
- NOT BUILT (per the task): urgent sound/vibration or alert
  delivery (no real notifications in this static prototype); CSV
  export contents (already covered by blob-override checks);
  grant durations other than 15 min (same code path); a loan
  due/overdue marker — loans carry no due date in the model
  (`{id, itemId, callId, borrower, loanAgreed, status, createdAt}`),
  so the feature was not invented.

Smoke suite section 19 added (41 new checks): member Home fits one
viewport (seed u-m4/u-m2 + 3+3+3 stress + View-all navigation + row
opens call); drafts hidden from members in Calls/Home/counts,
visible to dispatchers; request re-renders detail with pending state
+ toast; stale wording gone from source and rendered copy; banner
drops a closed urgent call + stored alerts pruned; migration from
simulated pre-unit state via load and via importJSON + blank-unit
rule; contrast ratios computed in-page; tel: heights on Calls and
Contacts; new-call preservation across tab and role switches +
draft-edit abandonment; action-bar segments ≥44; super-admin
caller hiding; My history renders + empty state; Manage per-section
enforcement; 24h banner aging. Full suite: **183/183 passed**
(was 142/142).

### Asset version

`index.html` asset version bumped `?v=20261117-batchb` →
`?v=20261117-pass5` (styles.css, seed.js, app.js). PUSHED 2026-11-17 (commit 3f34a7ab) and live-verified — live app.js and styles.css byte-match local (md5).

## Design overhaul (PWA + bottom tabs) — 2026-11-17

Turn the static prototype into something that feels like a real phone
app: installable from Chrome, a fixed bottom tab bar, and a polish
pass on the dark navy look. Still static, still fake data only, no
backend, no real notifications. PUSHED 2026-11-18 (commit ca716557) and live-verified — live app.js, styles.css, manifest, sw.js and icons byte-match local (md5).

### 1. PWA — manifest, service worker, real icons

- `manifest.webmanifest` (repo root): name "Dispatch MVP",
  short_name "Dispatch", display "standalone", start_url ".",
  scope ".", id ".", theme_color + background_color `#16233f`
  (matches the navy header), orientation portrait, icons 192 +
  512 + 512 maskable.
- `icons/` — real PNGs generated by `tools/make_icons.py` (PIL):
  navy `#16233f` rounded square with a white location pin carrying
  a navy check; the maskable 512 keeps the mark inside the central
  80% safe zone. Verified pixel dimensions: icon-512.png 512×512,
  icon-512-maskable.png 512×512, icon-192.png 192×192,
  apple-touch-icon.png 180×180, favicon-32.png 32×32. The old
  placeholder favicon is replaced.
- `sw.js` (repo root, so its scope covers the app path): app-shell
  cache only. Versioned cache name `dispatch-mvp-20261117-pwa`
  (matches the `?v=` token); precaches `./`, index.html,
  styles.css/app.js/seed.js with `?v=20261117-pwa`, the manifest,
  and all icons; deletes old caches on activate; `skipWaiting` +
  `clients.claim`; never intercepts sw.js itself; navigations are
  network-first with cache fallback, versioned assets are
  cache-first. No push, no background sync, no network calls
  beyond static assets.
- `index.html` meta: `viewport-fit=cover`, `theme-color #16233f`,
  `mobile-web-app-capable` + `apple-mobile-web-app-capable` +
  `apple-mobile-web-app-status-bar-style black-translucent`,
  manifest + favicon-32 + apple-touch-icon links. Header and bottom
  bar respect safe-area insets (`env(safe-area-inset-*)`).
- Registration is guarded in app.js: only when `serviceWorker` is
  in navigator and the protocol is not `file:`.
- Role persistence: `Store.state.currentUserId` was already saved
  on role switch and restored on `Store.load()` — no new code was
  needed; the installed app opens with the last-used role, and a
  smoke check (20c) now asserts it across a reload.

### 2. Bottom tab bar

- `<nav id="tabs">` moved after `<main>` and restyled as a fixed
  bottom bar (57px tall measured; icons 22px + `.75rem` labels;
  `safe-area-inset-bottom` included). Same tabs per role as before:
  Member = Home/Calls/Contacts; Dispatcher & Coordinator =
  Home/Calls/New call (filled green, prominent)/Requests; Super
  admin = Home/Calls/Manage. Header is brand + hamburger only; the
  role switcher stays in the drawer (which keeps its secondary
  items); no tile menu.
- `id="tabs"` is kept: the smoke suite selects `#tabs button`
  everywhere, and tab buttons now carry an SVG icon span + label
  span (icons: home, list, plus, inbox, users, gear, wrench, chart,
  file, clock, database in the existing `ICONS` style).
- Content gets bottom padding (`body padding-bottom: calc(64px +
  env(safe-area-inset-bottom))`) so nothing sits under the bar; the
  toast moved to `bottom: calc(76px + env(safe-area-inset-bottom))`
  so it sits above the bar (toast bottom 768 vs bar top 787,
  measured). Bar z-index 15, toast 20, backdrop 25, drawer 30,
  native `<dialog>` top layer.
- Member Home still fits one 390×844 screen WITH the bar: the
  document height is exactly 844 on u-m4 seed, u-m2 seed, and the
  3+3+3 stress case — ZERO slack on the document height. The bar
  costs ~64px of bottom padding; it was offset by cutting main
  padding-bottom 48→16px, home-row min-height 48→44px, row margin
  6→4px, and the compact-home h2 margin .5em→.4em. Treat any
  further bottom-padding growth as breaking the one-screen rule.
- First call card top re-measured after the move: the smoke suite's
  15c check asserts it stays under 500px at 390×844 (it was 420px
  with the old top-tab layout).

### 3. Visual polish (dark navy, no new card clutter)

- Shared CSS tokens: spacing scale, type scale, radius + shadow
  tokens used consistently across cards, buttons, tabs, drawer.
- 150–250ms transitions on cards, buttons, tabs, drawer, menu
  items, bar segments, home rows; visible press states (cards,
  buttons, tab-bar items).
- Empty states got a shared `.empty` dashed style (no calls, no
  requests, empty history, no contacts results, empty Manage
  sections).
- Sub-12px audit — every rule under 12px was raised to `.75rem`:
  `.tag` .68→.75, `.badge` .72→.75, `.bar-seg` .72→.75,
  stacked-table `td::before` .72→.75. Already ≥12px: menu-group h3,
  req-hint, home-row-meta, home-row-text.muted, th, foot.
- Contrast fixes from the restyle: `--accent` #2f6bff→#2456d6
  (white text 6.2:1), `--green` #1e9e62→#177245 (white text 5.9:1),
  `--green-dark` #157a4a→#0f5c36 (white text 8.0:1; also lifts the
  CLOSED badge above its 5.36 pass-5 value).
- Touch targets: `.btn.small` min-height 40→44px; `.toast-undo`
  min-height 36→44px; the confirm-choice toast buttons measure
  129×44 and its dismiss is 44×44; the Undo button 66×44; card
  action-bar segments 71–72 × 61. No interactive element below
  24px, none below 44px (section 20e).
- All decided card treatments preserved unchanged (class names and
  colours): `.card-neutral/.card-urgent/.card-urgent-covered/
  .card-covered/.card-draft/.card-closed`, `.card-strip`,
  `.strip-town`, `.pill`, `.badge` variants, `.card-bar/.bar-seg`,
  `.home-compact` (its load-bearing `margin-bottom: -32px` kept),
  `.toast-undo/.toast.choices/.toast-choice/.toast-x`,
  `.table-scroll table.stack-narrow`, `.menu-item`,
  `.alert-banner.urgent/.banner-line/.banner-x`.

### 4. Android back — dialog / drawer close first

- History-state approach: `pushOverlayState()` on `openDialog` /
  `openMenu` (guarded by an `overlayPushed` flag;
  `history.pushState({dispatchOverlay: true}, "")`); a `popstate`
  handler closes the dialog (or the menu if no dialog is open);
  programmatic close pops the entry via `history.back()` in
  `syncOverlayHistory()`, called from the dialog `close` event
  (single cleanup point) and from `closeMenu()`.
- TWO findings from this session, both in the code now:
  1. **The dialog `close` event is ASYNCHRONOUS in this Chrome**
     — a listener has NOT run when `d.close()` returns (probe:
     `syncAfterClose: false`, `afterTick0: true`). The original
     design assumed it was synchronous. Consequence: a fast
     close-then-reopen landed in `syncOverlayHistory` with the NEW
     dialog already open, and popping history ate the new
     overlay's entry — the deferred popstate then closed it. This
     crashed the suite at section 6 (put-out click, "Node is
     either not clickable or not an Element") in 2 of 3 runs.
     Fix: `syncOverlayHistory` returns early (without clearing
     the flag or popping) if a newer overlay is open — `d.open`
     bails for both callers; `!m.hidden` bails unless the caller
     is `closeMenu` itself. The stale entry already on the stack
     then backs the new overlay, and the new overlay's own close
     pops it. Plus an `overlayOpenedAt` / `ownBackAt` timestamp
     guard: the popstate handler leaves a newer overlay open when
     a popstate from our own back() arrives after a newer overlay
     opened.
  2. **A reload while a dialog/menu is open strands the history
     pointer on that overlay's entry** (the overlay itself is
     gone — fresh page, nothing open). The section-5 test reloads
     with the INC-1042 dialog open; the next dialog's push then
     stacked on the stale entry (len 3→4), and every later
     back() landed on the stale entry instead of the page entry,
     so back stopped closing overlays — the 20d failure. Fix: at
     init, if `history.state` carries our overlay state, strip it
     with `history.replaceState(null, "")` so the push/back
     discipline starts clean (touches only the current entry;
     entries further down are plain already).
- The suite's `page.click` is overridden (right after page
  creation) to `scrollIntoView({block: "center"})` + 80ms sleep
  before every click: the Data "Clear all my data" button's
  centre sat UNDER the fixed tab bar (rect top 787 / bottom 883,
  bar top 787), so the CDP click hit the bar and the confirm never
  fired. A real user does the same by scrolling the button clear
  of the bar; fixed elements are unaffected.

### Tests

New smoke section 20 (18 checks): 20a manifest fetchable + valid
fields (name Dispatch MVP, standalone, `#16233f`, icons
192/512/maskable) and icons at their real pixel sizes
(192/512/512/180/32); 20b service worker registers, cache
`dispatch-mvp-20261117-pwa` holds the shell, and an offline reload
renders (tabs 4, INC-1042 present); 20c role u-m2 restored after
reload; 20d Android back closes an open call dialog first, then
the drawer; 20e touch + contrast re-checked (choice-toast buttons
129×44, dismiss 44×44, Undo 66×44, no interactive element below
44px; tabInactive 5.98, tabActive 6.22, tabNew 5.95, foot 5.28,
tel link 9.4); 20f bar geometry (fixed, bottomGap 0, barH 57,
icons on every tab), toast above the bar (toastBottom 768, barTop
787), member Home doc 844 with footer bottom 516 vs bar top 787;
20g regression for the reload-while-open strand — after a reload
with the dialog open, back still closes a fresh dialog.
Section 15a now trims `innerText` (icon spans can add whitespace).
20e uses INC-1043 for the Correct flow: INC-1042 has the hydraulic
jack checked out, so its close is correctly blocked by the
equipment rule and no Undo toast appears (15d proves the block).

Full suite: **201/201 passed** (was 183/183), run twice to green
(the history race reproduced only 2 of 3 runs before the fix, so
the second green run matters). No page errors.

### Asset version

`index.html` asset version bumped `?v=20261117-pass5` →
`?v=20261117-pwa` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-18 (commit ca716557) and live-verified — live app.js, styles.css, manifest, sw.js and icons byte-match local (md5).

## Fix 1 — equipment return — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 1,
severity 3 — the top finding: a dispatcher hitting the "equipment
must be returned" block had no Return control on the screen in
front of them; return lived only on the Equipment page. Owner
approved the fix list 2026-11-23 (Batch A: Fix 1 first, then Fix 2,
backup-restore, label change — one item per commit).

### Change

- `callDetailHTML` (app.js): the "Equipment out" row now renders
  one `.equip-out-row` per item out — name + a "Mark returned"
  button (`data-action="return-equipment"`, `data-item` + `data-id`
  of the call). Shown only when the call is open and the signed-in
  user can close (dispatcher/coordinator, `Store.can("close")`);
  hidden for other roles (hide, don't disable).
- The `return-equipment` action now re-renders the open dialog
  after a successful return (`openDialog(callDetailHTML(c))`,
  same pattern as checkout/backup), so the "Equipment out" list
  updates on the same screen. The Equipment page button carries no
  `data-id`, so `Store.call(undefined)` is falsy and nothing extra
  happens there.
- styles.css: `.equip-out-row` (flex, wrap) and
  `.equip-out-row .btn.small { min-height: 48px; }` — the
  Android-first bar; plain `.btn.small` is 44px.

### Not changed

The close block (still blocked while any equipment is out, same
red toast naming the item); who can take equipment out; the
equipment list; the close outcomes; the Menu → Equipment →
"Mark returned" path (same `Store.returnEquipment` underneath).

### Pre-existing time-bomb fixed along the way (not Fix 1)

The suite could not run at all on 2026-11-23: the seeded alerts
a1/a2 carry fixed Nov-17 timestamps, and the banner hides "call"
alerts older than 24h — so the banner was empty and section 5's
backup check plus 15f failed (15f then crashed the suite on the
missing dismiss button, before section 21 could run). The app
behaviour was correct (verified by probe: state right, banner
hidden; `innerText` on a hidden banner still returns its text in
this Chrome, which is what the section-5 check tripped on).
Fix: `freshSeed()` now shifts every seeded alert forward so the
newest lands on now, preserving relative spacing. The 24h rule
itself is untouched, and 15f's injected 25h-old alert still never
renders. Side benefit: a demo reset on the owner's phone now opens
with fresh new-call alerts instead of an empty banner.

### Tests

New smoke section 21 (5 checks): 21a detail shows the control
("Mark returned", 48px tall, item e2, call c1); 21b tapping it
removes the item from "Equipment out" on the same screen (dialog
stays open, list reads "None", jack in-stock); 21c Equipment page
shows the same state (IN-STOCK, no Return button); 21d the call
then closes as Corrected through the checkmark flow with Undo;
21e regression — fresh seed, close attempted first, still blocked
with the toast naming "Hydraulic jack". Failing-test-first: on the
pre-fix tree the run was 202/206 with only 21a–21d failing (21e
already passed); after the fix, **206/206 passed**, zero page
errors. The 20b SW checks hardcode the version token, so they were
bumped to `20261123-fix1` with the rest; 21c's regex went
case-insensitive (`/in-stock/i`) because the badge renders
"IN-STOCK" via `text-transform: uppercase`.

T6 re-run (Fix 1) vs baseline (~4 min, ~8 taps, 0 errors, return
path hard to find): 8s scripted wall, 7 scripted taps, 0 errors —
4 core taps (open card → Return in detail → checkmark → Corrected)
plus 3 navigation taps, no Menu → Equipment detour and no role
switch. The human time saving is the removed hunt, not the
scripted seconds.

### Asset version

`index.html` asset version bumped `?v=20261117-pwa` →
`?v=20261123-fix1` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit b839162f) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Fix 2 — toast overlap — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 2,
severity 2 — the close/Undo toasts overlaid the card action bars
beneath them for 8–10 s, so a dispatcher closing one call then
tapping the next card's Backup hit a dead spot. Owner approved the
fix list 2026-11-23 (Batch A: Fix 1 first, then Fix 2 — one item
per commit).

### Change

- styles.css, `.toast` only: `bottom: calc(76px +
  env(safe-area-inset-bottom))` → `top: calc(75px +
  env(safe-area-inset-top))`. The toast now docks directly under
  the sticky header (measured 67px tall at 390px, safe-area 0)
  instead of above the bottom tab bar. Nothing else about the
  toast changed: same text, same three outcome buttons, same ✕,
  same ~8 s Undo window, same click-through body
  (`pointer-events: none` except the toast's own buttons), same
  outside-tap dismiss on the choice toast, same deliberate
  no-outside-dismiss on the Undo toast.

### Measured before / after (390×844, dispatcher, Calls tab, scroll 0)

Before (probe, pre-fix tree):
- Choice toast 195×230 at x 98–293, y 538–768 — rect-overlapped
  3 of the 5 visible segments of INC-1042's action bar (Backup,
  Correct, Call; bar y 626–688). The toast body is click-through,
  so `elementFromPoint` at the segment centres still returned the
  segments — but the toast's buttons sit inside that rect, so taps
  off-centre could land on a choice button, and the segments were
  visually covered.
- Undo toast 195×92 at y 676–768 — overlapped the same 3
  segments' bottom 11px.
- Scrolled +500 with the Undo toast up: no overlap (bars sit
  above the bottom-docked toast once scrolled).

After (probe + suite, fixed tree):
- Choice toast 195×230 at y 75–305, Undo toast 195×92 at y
  75–167 — 0 of 5 visible segments overlapped at scroll 0 and
  scrolled to the bottom, all centres hit-test to the segments.
  First card top 322px (banner showing) clears the choice toast
  bottom (305) by 17px; with the banner dismissed the first card
  top moves to 277px and its bar to y 581 — still clear.
- The banner dismiss × (x 342–386, y 66–110) stays clear of the
  centred toast (ends x 293) and hit-tests to itself while either
  toast is up. The toast zone at scroll 0 covers only the banner
  middle, the warning line and headings — no tappable control.

### Residual edge (measured, not covered by the acceptance criteria)

A fixed toast can always be scrolled under: parking a card's
action bar under the toast zone (scroll +500, bar y 125–188) with
a toast up, a 5×3 tap grid per segment shows the choice toast's
stacked buttons (Corrected y 145–189, Not corrected y 197–241,
Cancelled y 249–293, all x 116–245) block up to 10 of 15 sample
points on the Correct segment (centre included), 6/15 on Backup,
2/15 on Call; Add and Maps stay 15/15 clear. The Undo toast's
single button (x 207–273, y 111–155) blocks at most 3/15 points
(Call), all segment centres clear. This needs the user to scroll
while a toast is up and then tap a bar parked under a toast they
can see — at the natural scroll positions (scroll 0, bottom) the
finding is fully fixed. Dismissing the toast on scroll was
rejected: it would kill the Undo window when the user scrolls to
look at another card.

### Not changed

Toast text; the three outcome buttons; the ✕ dismiss; the Undo
duration (~8 s, verified still visible at ~6 s and gone by ~10 s);
the card action bar layout; the choice toast's outside-tap dismiss
(still works — 22c uses a real tap on the header brand); the Undo
toast's deliberate no-outside-dismiss.

### Tests

New smoke section 22 (9 checks): 22a choice toast up — no
visible action bar under it, 3 outcome buttons visible ≥44px;
22b Undo toast up — same, Undo button visible ≥44px, plus the
same check scrolled to the bottom, plus the ~8 s window
(still visible at ~6 s, gone by ~10 s); 22c real tap elsewhere
dismisses the choice toast, call stays open; 22d T5 re-run —
respond with ETA 20 min, close as Corrected, Undo restores the
responder, close again. Failing-test-first: on the pre-fix tree
the run was 212/214 with only 22a and 22b (overlap) failing; after
the fix, **215/215 passed**, zero page errors. The 20b SW checks
hardcode the version token, so they were bumped to
`20261123-fix2` with the rest.

T5 re-run (Fix 2) vs baseline (~3 min, ~6 taps, 0 errors): 2s
scripted wall, 7 scripted taps (2 respond + 5 close/Undo/close),
0 errors — the close/Undo/close flow itself is 5 taps, one fewer
than baseline; the human time saving is the unblocked next tap,
not the scripted seconds.

### Asset version

`index.html` asset version bumped `?v=20261123-fix1` →
`?v=20261123-fix2` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit 79e75aa6) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Q1 — reopen restores backup — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 10,
severity 2 — after close → Undo, the call reopened with the responder
restored but the BACKUP NEEDED badge was gone. Owner decision
2026-11-23, Option A: close-clears-backup is a bug, not intended —
reopening restores responses, assignments, and equipment as they were,
so the backup request comes back too. Added to Batch A as its own
commit, after Fix 2.

### Mechanism found

- `Store.closeCall` did two things that destroyed the backup request:
  it set `c.backupNeeded = false` (the flag that drives the BACKUP
  NEEDED badge and the detail "Backup: NEEDED" line) AND it pruned
  ALL alerts for the call (`a.callId !== callId`) — the pass-5 D2
  rule that keeps a closed call out of the banner.
- `Store.reopenCall` restored only status/outcome/closedAt — it never
  touched `backupNeeded` or alerts, so the badge and the banner alert
  stayed gone after reopen. Both the Undo path and the detail Reopen
  button go through `Store.reopenCall`, so the fix lives there once.

### Change (app.js, Store only)

- `closeCall` now stashes `c.backupWasNeeded = c.backupNeeded`
  before clearing the flag. The flag clear and the alert pruning are
  unchanged — a closed call still has no backup flag and no alerts,
  so D2 is untouched.
- `reopenCall`, when `c.backupWasNeeded` is set: clears the stash,
  sets `c.backupNeeded = true`, re-creates the backup alert (same
  shape as `requestBackup` — fresh id, `at: nowISO()`, text "BACKUP
  NEEDED on INC-…"), and logs "Backup request restored on INC-… on
  reopen". The banner only renders a backup alert while its call is
  open and needs backup, so the restored alert can only surface once
  the call is open again.
- No change to who can request backup, the badge, the toast, or the
  close block. A call closed with no backup request gains nothing on
  reopen (`backupWasNeeded` false/undefined); a backup cleared via
  Clear before closing is not restored.

### Tests

New smoke section 23 (5 checks): 23a backup requested — badge, flag,
alert and banner; 23b closed call keeps no flag/alert and never shows
in the banner (D2); 23c Undo reopens with badge, flag, alert and
banner restored; 23d detail Reopen restores the same; 23e reopening a
call that never needed backup restores no badge. Failing-test-first:
on the pre-fix tree the run was 218/220 with only 23c and 23d
failing; after the fix, **220/220 passed**, zero page errors. The 20b
SW checks hardcode the version token, so they were bumped to
`20261123-fixq1` with the rest (the SW itself was already serving
the new cache — the stale token was the only failure).

T5 re-run (Q1) vs baseline (~3 min, ~6 taps, 0 errors): 8s scripted
wall, 11 scripted taps (T5 core close→Undo→close = 5 taps), 0 errors.

### Asset version

`index.html` asset version bumped `?v=20261123-fix2` →
`?v=20261123-fixq1` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit b4a08ee7) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Q2 — "Correct" → "Close" label — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 6,
severity 2 — the checkmark button was labelled "Correct", which a
first-timer can read as "mark correct" rather than "close the call"
(the toast "Close INC-… as…" clarified only after the tap). Owner
decision 2026-11-23, Option B: label it "Close", checkmark kept,
outcome asked in the toast as now. Added to Batch A as its own
commit, after the backup-restore fix.

### Change (app.js, one line + one comment)

- The card action-bar button's visible label is now "Close"
  (`<span>Close</span>` in `callCard`); the checkmark icon, the
  `data-action="correct-call"` hook, the `act-correct` class, and the
  aria-label ("Close this call as Corrected") are unchanged.
- The choice toast, its three outcome buttons (Corrected / Not
  corrected / Cancelled), the ✕ dismiss, the ~8s Undo, and the full
  7-outcome close dialog are unchanged. Outcome names stay
  "Corrected" / "Not corrected" — only the button label changes.
- The 5-icon bar comment in `callCard` now reads "Add, Backup,
  Close, Call, Maps". Remaining "Correct" strings in app.js are
  code comments and the internal `Store.closeCorrect` method name
  only — nothing user-visible.

### Tests

New smoke section 24 (6 checks): 24a checkmark button's visible
label is "Close" on open calls; 24b no action-bar button still reads
"Correct"; 24c Close tap shows "Close INC-1043 as…" with Corrected /
Not corrected / Cancelled + ✕ and the call stays open; 24d picking
Corrected closes with Undo; 24e Undo reopens; 24f Close again after
Undo closes as Corrected. Existing section 11/15d/18 check names
that described the button as "Correct" were renamed to "Close" (they
assert via `data-action`, not the label). Failing-test-first: on the
pre-fix tree the run was 224/226 with only 24a and 24b failing;
after the fix, **226/226 passed**, zero page errors. The 20b SW
checks hardcode the version token, so they were bumped to
`20261123-fixq2` with the rest (the SW itself was already serving
the new cache — the stale token was the only failure; one run also
died in ~14s on a transient Chrome launch failure, clean on retry).

T5 re-run (Q2) vs baseline (~3 min, ~6 taps, 0 errors): 4s scripted
wall, 5 scripted taps, 0 errors.

### Asset version

`index.html` asset version bumped `?v=20261123-fixq1` →
`?v=20261123-fixq2` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit 73ee1d8d) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Fix 3 — ETA on card — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 3,
severity 2 — after responding, the ETA appeared only in the call
detail, not on the list card, so a dispatcher scanning the list had
to open every card to know who arrives when; dispatcher-assigned
members had no ETA at all. Owner-approved 2026-11-23, Batch B
(list readability, with Fix 4 as its own commit).

### Change (app.js, one render site + one comment)

- In `callCard`, each responder pill now reads the label plus the
  ETA — "PA-05 · 20 min" — using the responder record's stored
  `eta` (the same string the detail already shows). A
  dispatcher-assigned member (`r.eta` is "—") shows "PA-05 · ETA —",
  so the absence is explicit rather than blank; a responder record
  with no `eta` field at all (legacy stored state) reads the same
  way. The pill element, the unit-code label (first-name fallback),
  the COVERED badge, and the card colours are unchanged.
- No CSS change: `.pills` already wraps (`flex-wrap: wrap`), so the
  longer pills wrap inside the pills row; the action bar is
  untouched.

### Tests

New smoke section 25 (6 checks): 25a seed responder's ETA shows on
the card ("PA-05 · 15 min" on INC-1042); 25b T2 re-run — responding
with ETA 20 shows "PA-09 · 20 min" on the list card and the detail
shows the same ETA ("Yossi Member (ETA 20 min)"); 25c dispatcher-
assigned member shows "ETA —" on the card; 25d layout at 390px with
two ETA pills — no page/card overflow (doc 390, card overflow 0),
action bar fully inside the card (bar right 372 vs card right 378)
and on screen; 25e regression — garbage ETA "abc" still shows the
inline error and records no response. Failing-test-first: on the
pre-fix tree the run was 229/232 with only 25a, 25b and 25c failing
(25d layout and 25e regression already passed); after the fix,
**232/232 passed**, zero page errors. Five pre-existing checks
asserted exact pill text ("PA-09", "PA-05", "Zed", "PA-21") and
were retargeted test-only to prefix matches (`startsWith`) — 17b,
17c, 17d, 18g, 19-6 — no behaviour change; the pills now read
"PA-09 · 20 min", "PA-05 · 15 min", "Zed · ETA —" as the fix
requires. The 20b SW checks hardcode the version token, so they
were bumped to `20261123-fix3` with the rest.

T2 re-run (Fix 3) vs baseline (~1 min, ~4 taps, 0 errors): 7s
scripted wall, ~5 scripted taps, 0 errors.

### Asset version

`index.html` asset version bumped `?v=20261123-fixq2` →
`?v=20261123-fix3` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit cc3a6118) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Fix 4 — backup recipients — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 4,
severity 2 — requesting backup showed only "everyone alerted": no
recipient list anywhere, so a member roadside asking for help could
not tell who specifically had been told. Owner-approved 2026-11-23,
Batch B (list readability, with Fix 3 as its own commit).

### Change (app.js, two render sites + styles.css)

- New `joinAnd()` helper (top level) and two Store helpers beside
  `alertTargets()`: `backupRecipientNames()` (the alerted people's
  names) and `backupRecipientRoles()` (their distinct roles, in
  first-seen order). Both are computed from `alertTargets()` —
  everyone in the chapter except super admin — so the wording can
  never drift from who is actually alerted.
- Call detail Backup row: when backup is needed it now reads
  "NEEDED — alerted: Rivka Coordinator, Dana Dispatcher, Moishe
  Member, Yossi Member, Levi Member and Shmuel Member"; "Not needed"
  is unchanged.
- Banner: when the most recent live alert is a backup alert, a
  second line appears under it — "Backup requested — all
  coordinators, dispatchers and members alerted". Names don't fit
  the one-line banner (`.banner-line` is nowrap + ellipsis), so the
  banner names the roles and the detail names the people. A backup
  alert for another call is not the line shown, so no sub-line for
  it.
- New `.banner-sub` CSS: .82rem, semibold, wraps normally, 2px top
  margin; the dismiss ✕ stays vertically centred.
- Unchanged: who is actually alerted, the "Backup NEEDED" badge,
  the "Backup requested — everyone alerted." toast, and the
  backup-request button.

### Tests

New smoke section 26 (7 checks): 26a T4 re-run — the detail names
the alerted people after requesting backup as a responding member;
26b toast wording unchanged; 26c banner names the roles while the
backup alert is the most recent; 26d "BACKUP NEEDED" badge still on
the card; 26e reload — backup state and recipient text persist
(detail and banner); 26f regression — backup on a second call
(INC-1043) leaves the first call's (INC-1042) backup state and
recipients unchanged; 26g fit at 390px — banner sub-line present,
no overlap with the dismiss ✕, no page overflow. Failing-test-first:
on the pre-fix tree the run was 234/239 with only 26a, 26c, 26e, 26f
and 26g failing (26b toast and 26d badge already passed); after the
fix, **239/239 passed**, zero page errors. The 20b SW checks
hardcode the version token, so they were bumped to `20261123-fix4`
with the rest.

T4 re-run (Fix 4) vs baseline (~1 min, 2 taps, 0 errors): 1s
scripted wall, 2 scripted taps, 0 errors.

### Asset version

`index.html` asset version bumped `?v=20261123-fix3` →
`?v=20261123-fix4` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit cb4e3f13) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Fix 5 — rename Dashboard — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 5,
severity 2 — bottom-nav Home ("What needs my attention") and the
hamburger-menu Dashboard (stats only) were two different pages with
confusingly similar jobs. Owner-approved 2026-11-23, Batch C (small,
separate commits).

### Change (app.js, three label sites — no logic change)

- Menu entry (`allTabs()`): `["dashboard", "My stats"]` — the tab id
  stays "dashboard" (internal only), so `goTab("dashboard")` and the
  section-15b menu-id checks are untouched.
- Page heading (`viewDashboard()`): `<h1>Dashboard</h1><h2>My
  dashboard</h2>` → `<h1>My stats</h1>` — the h2 was a redundant
  duplicate of the h1, so it was dropped rather than renamed; the
  stats (Calls I'm on / Covered by me (last 30 days)) follow
  immediately as before.
- Org sub-heading on the same page (coordinators,
  `Store.can("org-dashboard")`): "Organisation dashboard (last 30
  days)" → "Organisation stats (last 30 days)", with the same Open /
  Covered / Total numbers.
- Left as-is (not user-facing labels): the `dashboard` tab id, the
  `viewDashboard()` function name, the `org-dashboard` permission
  key, and the word "dashboard" in a styles.css comment. The
  PROJECT_HANDOFF decision-log mentions of "Dashboard" are
  historical records of the decided concept and were left unchanged.

### Tests

New smoke section 27 (8 checks): 27a T11 re-run — member Home still
shows "What needs my attention" and fits one screen (no scroll); 27b
menu entry reads "My stats", no menu entry reads "Dashboard", no
"Dashboard" anywhere on screen; 27c no other member menu label
changed (["My stats", "My history", "Equipment", "My data"] — group
order, Activity first); 27d stats page heading is "My stats" with
the same stats; 27e no "Dashboard" text anywhere on the stats page;
27f back on Home — attention list unchanged; 27g coordinator page —
org section renamed with the same numbers; 27h regression — role
switch via the hamburger still works (dispatcher tabs Home/Calls/New
call/Requests). Failing-test-first: on the pre-fix tree the run was
242/247 with only 27b, 27c, 27d, 27e and 27g failing (27a, 27f, 27h
already passed); after the fix, **247/247 passed**, zero page
errors. The 20b SW checks hardcode the version token, so they were
bumped to `20261123-fix5` with the rest. (One correction during the
failing run: the 27c expectation first assumed menu order
[Equipment, My stats, …]; the actual group order is Activity first,
so the expected list is ["My stats", "My history", "Equipment", "My
data"].)

T11 re-run (Fix 5) vs baseline (~1 min, 3 taps, 0 errors): 3s
scripted wall, 3 scripted taps, 0 errors.

### Asset version

`index.html` asset version bumped `?v=20261123-fix4` →
`?v=20261123-fix5` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit 90e1ae2a) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Fix 6 — address suggestions — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 7,
severity 1 — the New call address field suggested "Flat Tire", a call
nature, as an address. Owner-approved 2026-11-23, Batch C (small,
separate commits).

### Root cause

`Store.historySuggestions(address, phone)` collected `c.nature`
from past calls at the typed address (exact match) or from the same
phone number, and the `#nc-suggest` box under the address field
rendered those natures as tappable buttons — so they read as address
suggestions, and tapping one set the nature dropdown instead of
filling the address. The saved-address `<datalist>` was already
addresses-only; the leak was solely the history box.

### Change (app.js — `historySuggestions` + the `[data-suggest]` click handler)

- `historySuggestions()` now returns past-call **addresses**
  (deduped), never natures:
  - byPhone: a past non-draft call whose caller phone matches →
    that call's address.
  - byAddr: the typed text is a case-insensitive proper prefix of a
    past call's address → that address (so typing "100 M" suggests
    "100 Main St, Kingston, PA" from history; typing the full exact
    address suggests nothing — it is already typed).
  - Excluded addresses drive no suggestions — the exclusion check
    now also covers the byPhone path (the old code checked it only
    for byAddr, although the Manage copy promises excluded
    addresses stop being suggested from a caller's phone-number
    history). Drafts still excluded, as before.
- Tapping a suggestion now fills `#nc-address` with that address
  and clears the box (the suggestion is consumed); the "Suggestion
  applied: …" toast is unchanged.
- Unchanged: the address field, the saved-addresses datalist, the
  nature picker, the New call flow, the "Exclude this address from
  history suggestions" checkbox and the Manage excluded-addresses
  section (all still accurate — they describe address suggestions).

### Tests

New smoke section 28 (8 checks): 28a typing "F" suggests no call
nature (datalist or box); 28b typing a past call's full address
("100 Main St, Kingston, PA") never offers its nature; 28c typing
the start of a saved address still suggests it, no nature appears
(the box now offers the history address too: "From past calls here:
100 Main St, Kingston, PA"); 28d a repeat caller's phone
(555-0101) suggests their past address, never a nature; 28e tapping
a history suggestion fills the address field with that address;
28f nature picker still lists all six call natures; 28g regression
— summary step shows the saved address before confirming; 28h the
call created with the saved address appears on the list with the
right town. Failing-test-first: on the pre-fix tree the run was
252/255 with exactly 28b, 28d and 28e failing — the failure output
showed the leak verbatim ("From past calls here: Flat Tire"); after
the fix, **255/255 passed**, zero page errors. The 20b SW checks
hardcode the version token, so they were bumped to
`20261123-fix6` with the rest.

T9 re-run (Fix 6) vs baseline (~2 min, 4 taps, 0 errors): 3s
scripted wall, 4 scripted taps, 0 errors.

### Asset version

`index.html` asset version bumped `?v=20261123-fix5` →
`?v=20261123-fix6` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit 07c3a98e) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Fix 7 — secondary control sizes — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 8,
severity 2 — Manage nature rows ↑/↓, Rename/Delete (≈30px), detail-modal
✕ (≈30px), and banner dismiss ✕ (≈20–24px, borderline vs the 24px WCAG
floor) are below the 48px Android-first bar. Owner-approved 2026-11-23,
Batch C (small, separate commits).

### Measured pre-fix at 390×844 (headless Chrome — the tester measured at
desktop width only, so these are the first real 390px numbers)

| Control | Pre-fix size | Post-fix size |
|---|---|---|
| Banner dismiss ✕ (`.banner-x`) | 44×44 | **48×48** |
| Detail-modal ✕ | **did not exist** — no ✕ in the `<dialog>` at all (closes via Done/Cancel buttons, 44px tall, or Esc) | **48×48** (added) |
| Manage nature-row ↑ / ↓ | 33×44 | 33×**48** |
| Manage nature-row Rename | 81×44 | 81×**48** |
| Manage nature-row Delete | 68×44 | 68×**48** |
| Card action-bar segments (primary, unchanged) | 62px tall | 62px tall |
| Inline ETA input on a member card (primary, unchanged) | 44px tall | 44px tall |
| Bottom tab-bar buttons (primary, unchanged) | 44px tall | 44px tall |
| Choice-toast ✕ (`.toast-x`, unchanged — not named in Fix 7) | 44×44 | 44×44 |
| Hamburger-menu ✕ (`.btn small secondary`, unchanged — not named in Fix 7) | 38×44 | 38×44 |

No control is below the 24px WCAG 2.2 SC 2.5.8 floor, before or after.
The tester's ≈30px / ≈20–24px figures could not be reproduced at
390px — every measured box was already 44px (the `.btn` / `.btn.small`
min-heights), except the banner ✕ the tester measured as a glyph rather
than its button box. The one genuine gap the tester found was real in a
different way: the detail dialog has no ✕ control at all.

### Change

- **Banner ✕** (styles.css `.banner-x`): min-width/min-height 44px →
  48px. The banner's right padding grows 48px → 56px so the wider
  button never tucks text under it. The button stays absolutely
  positioned, so the banner itself does not grow — member Home stays
  exactly one screen (844px, zero slack). At 390px the 48px button
  overflows the single-line banner (45px tall) by ~2px top and bottom,
  over the header's bottom edge and the warn strip's top edge — neither
  holds an interactive control at the right edge (verified by check
  29b: no intersection with the menu button or the toast).
- **Detail-modal ✕** (index.html + styles.css): a static
  `<button class="dlg-x" data-action="close-dialog" aria-label="Close">✕</button>`
  inside `<dialog id="dlg">`, before `#dlg-body`, so it persists across
  every dialog the app opens. 48×48, top-right, glyph 1.15rem (same
  size as the banner ✕). It closes through the existing `close-dialog`
  path — the same handler as Done/Cancel — so no behaviour changes.
  All dialog contents start with an `<h2>`, so
  `#dlg-body > h2:first-child { padding-right: 52px; }` keeps the first
  line of every dialog title clear of it (measured: title text right
  edge 206px vs ✕ left edge 320px on INC-1042).
- **Manage nature rows** (app.js `viewManage` + styles.css): each nature
  row is now `<div class="card nature-row">`, and
  `.nature-row .btn.small { min-height: 48px; }` raises only those four
  controls per row. Scoped deliberately — member Edit and
  address/fleet buttons stay at the 44px `.btn.small` default (above
  the 24px floor); the fix doc named nature rows only.
- Unchanged: primary actions (bar segments, Respond, ETA field, toast
  choice buttons, bottom nav), what Rename/Delete/Move do, the Manage
  page structure, the toast ✕ and menu ✕ (measured and documented
  above, not resized — neither was named in Fix 7).

### Tests

New smoke section 29 (13 checks): 29a banner ✕ ≥48×48; 29b the
enlarged banner ✕ overlaps no neighbouring interactive control (menu
button, toast) and the page stays 390px wide; 29c the dialog has a ✕
≥48×48 with the title text clear of it, and tapping it closes the
detail; 29h choice-toast ✕ stays ≥24px (documented, unchanged) and
dismissing the choice toast via it leaves the call open; 29g
regression — card bar segments stay ≥48px tall, tab buttons ≥44px, ETA
input ≥44px, no overflow; 29e dismissing the banner via the ✕ hides
it and it stays hidden after reload; 29d every nature-row control
≥48px tall and ≥24px wide; 29f regression — moving a nature up and
renaming one (via the native prompt, answered by the suite's dialog
handler) still work. Failing-test-first: on the pre-fix tree the run
was 265/268 with exactly 29a, 29c and 29d failing (29a measured the
banner ✕ at 44×44; 29c found no `.dlg-x` at all; 29d measured the
nature-row buttons at 44px tall); after the fix, **268/268 passed**,
zero page errors. The 20b SW checks hardcode the version token, so
they were bumped to `20261123-fix7` with the rest.

T12 re-run (Fix 7) vs baseline (~2 min, ~8 taps, 0 errors per the
brief — the report's full-T12 row is ~5 min, ~12 taps for add
member/nature/address + export; the re-run below is the
open-call/close-detail slice the brief names): 6s scripted wall, 2
scripted taps (open the card, close via the dialog ✕), 0 errors.

### Asset version

`index.html` asset version bumped `?v=20261123-fix6` →
`?v=20261123-fix7` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit 15c74379) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Fix 8 — footer spacing — 2026-11-23

UI/UX test v2 (Fri 2026-11-20, live `?v=20261117-pwa`), Finding 9,
severity 1 — the footer line "Static prototype for single-phone
testing…" sits tight against / overlapping the bottom edge of the last
call card. Owner-approved 2026-11-23, Batch C (small, separate
commits). No baseline task exists for this one — it is a layout fix,
not a task fix.

### Measured pre-fix (headless Chrome — the tester measured at desktop width only)

| Width | Gap, last card → footer | Footer vs tab bar at max scroll |
|---|---|---|
| 390×844 | **28px** (12px card margin-bottom + 16px main padding-bottom) | footer bottom 31px above the tab bar top |
| 1280×800 | **28px** | footer bottom 31px above the tab bar top |

The footer never overlapped the card or the tab bar — the finding is
the tightness, not an overlap. Member Home (u-m4, seed) is exactly
one screen (844px, zero slack), and the first call card top is 322px
at 390px with the banner showing.

### Change

- **Calls-only bottom pad** (app.js `render()` + styles.css):
  `render()` now sets `main.dataset.view = App.tab`, and
  `main[data-view="calls"] { padding-bottom: 40px; }` — so the gap
  between the last card and the footer is 12px + 40px = **52px** at
  every width. Scoped to the Calls view on purpose: a global `.foot`
  margin-top would push member Home past one screen (844px, zero
  slack — sections 19-1/20f).
- **Compensation** (styles.css): the extra 24px is paid back by
  `main[data-view="calls"] ~ .foot { margin-bottom: 0; }` — the
  footer's own bottom margin drops 24px → 0 on Calls only. The
  document height is therefore unchanged, and so is the max-scroll
  geometry. This mattered: the first, uncompensated version (pad 40px
  alone) passed the gap checks but broke the Fix 2 toast check 22b —
  pre-fix the nearest card bar sat just 14px below the toast zone at
  max scroll, so +24px of document height pushed its Call/Maps
  segments 10px under the top-docked Undo toast. With the
  compensation, 22b passes with its original 14px clearance. The
  footer still clears the fixed tab bar at max scroll on Calls: 7px
  (64px body padding − 57px bar — check 30h).
- Unchanged: footer text, card layout, card-to-card spacing, first
  card top, bottom navigation, and every other view (Home keeps its
  16px main pad and the footer's 24px bottom margin).

### Tests

New smoke section 30 (8 checks): 30a gap ≥40px at 390px (52px);
30b gap ≥40px at desktop 1280×800 (52px); 30c footer text unchanged;
30d last card (INC-1038) still opens its detail; 30e member Home
(u-m4) still fits one 390×844 screen (844px); 30f first card top
unchanged at 390px (322px); 30g no page overflow at 390px on Calls;
30h footer still clears the bottom tab bar at max scroll on Calls
(foot bottom 780 vs bar top 787). Failing-test-first: on the pre-fix
tree the run was 273/275 with exactly 30a and 30b failing (gap 28px
at both widths — 30f needed its viewport-relative top corrected to
absolute coordinates first, a test bug, not an app bug); after the
fix, **276/276 passed**, zero page errors. The 20b SW checks hardcode
the version token, so they were bumped to `20261123-fix8` with the
rest.

### Asset version

`index.html` asset version bumped `?v=20261123-fix7` →
`?v=20261123-fix8` (styles.css, seed.js, app.js, and the SW cache
name matches). PUSHED 2026-11-23 (commit 03302f8f) and live-verified — live app.js, styles.css, manifest and sw.js byte-match local (md5).

## Polish pass 2 — 2026-11-25 (review + redesign)

Asked for: review the app, keep it a fully working test app (no real
backend), and make it look good. Worked on branch
`polish/review-and-redesign`; nothing merged to the default branch.

### What the review found

- Toasts raised while the call sheet was open (e.g. "Request sent")
  rendered under the modal dialog, because the dialog's top layer
  covered them.
- Native `confirm()` / `prompt()` boxes for delete, rename, clear data
  and reset: unstyled, easy to dismiss by accident on Android, and
  they block the page.
- Member Home: the footer overlapped the last row (pre-existing
  `margin-bottom: -32px` pull-up on `.home-compact`).
- Call cards were `role="button"` while containing other buttons
  (nested interactive controls, which screen readers announce badly).
- Call detail was one long flat list; the caller phone link was padded
  like a 44px button inside a text table; the dialog close button's
  focus ring spilled outside the sheet.
- Caller name was required by `createCall` but not marked required on
  the form.
- Equipment page showed raw status codes (`in-stock`) and offered
  "Mark returned" to people who could not return the item.
- Card and detail times showed only a clock time, even for days-old
  calls.
- Stats page was a plain two-column list; the comparison read "up
  from" without saying from what.
- Header showed nothing about who is signed in; the new-call banner
  line could not be tapped.

### What changed

- `mountToast()` moves `#toast` into the open `#dlg` (top layer) and
  back to `<body>` when the dialog closes, so toasts always show on
  top.
- `askConfirm()` / `askText()` replace every native confirm/prompt
  with the app's own sheet (still one `<dialog>` at a time).
  Destructive confirms use the red button.
- Call detail regrouped: kicker (INC · date · time), nature, status
  badges, address, quick Call caller / Open in Maps, a details box,
  then Respond (ETA chips 10/15/20/30 min fill the ETA field), People,
  Equipment, Close (outcome tiles), Interstate, Draft, Cancel. Every
  existing label the tests and owner decisions rely on is kept.
- Cards: no `role="button"`; the chevron is its own labelled button;
  the card body stays tappable. Card colours, badge and pill rules
  are untouched. `whenText()` shows "Nov 17 · 2:20 PM" for older
  calls.
- New call form grouped into panels (The call / Caller / Alert);
  Caller name marked required; coordinates and map links tucked into
  an optional "Location extras" section; alert choices as tiles.
- Home (dispatcher/coordinator/admin): stats strip (Open / No one yet
  / Backup / Requests). Member Home layout unchanged except the footer
  overlap fix; it still fits one 390×844 screen.
- Equipment: friendly status labels and badges; "Mark returned" only
  for people who can close calls, inventory managers, the person who
  checked it out, or someone responding to that call. UI-only rule,
  like every rule here; not server enforcement.
- My stats as number tiles; the comparison reads "Up from the
  previous 30 days (n)". Section headings are sentence case.
- Header: signed-in chip (initials + unit code) that opens the menu;
  menu items have icons; the banner line opens its call.
- Visual layer appended to `styles.css` ("Polish layer — 2026-11-25"
  and "polish fixes (round 2)"): typography, spacing, light item
  cards, badges, buttons, form panels, bottom-sheet dialog under
  600px, reduced-motion support.
- Asset/SW version `20261125-polish`.

### Settled decisions — none changed

Card colour semantics, unit codes on pills, responders seeing the
caller on closed calls, no ETA editing, "Close" label + confirm toast
+ Undo, reopen restores backup, "Cancel" dialog dismiss, member Home
fits one screen with the footer above the tab bar, toasts docked
under the header, 48px secondary controls: all kept and still covered
by the smoke suite.

### Tests

284/284 smoke checks, zero page errors. Updated on purpose: clear and
reset data and nature rename now answer the in-app sheet instead of
native dialogs; "closed (Not corrected)" now reads "Closed (Not
corrected)"; equipment status text is "In stock"; the Add-member count
is scoped to `main` (the detail sheet has its own Add a member
button). New section 31 (8 checks): member Home footer below the last
row and still one screen; toast on top of an open call sheet and back
on the page after; card has no role=button and a labelled chevron;
Clear data asks in-app and Cancel keeps the data with no native
dialog; Caller name marked required; banner line opens its call; My
stats tiles keep their labels.

### Added after the owner's yes (same branch): on-scene + Calls search

- `Store.setOnScene(callId, userId, on)` sets or clears
  `responder.onSceneAt` on an open call; self, or `can("assign")` for
  anyone. Logged.
- Pill "PA-05 · On scene" (✓ prefix, same pill colours); detail
  "Responding" reads "Name (On scene since …)"; buttons "I’m on scene"
  / "Not on scene yet" for the responder, "Mark … on scene" / "Undo …
  on scene" for dispatchers.
- Calls tab search box (sticky under the page title); typing re-renders
  only `#calls-results`, so the box keeps focus. All words must match.
  Match count is announced (`role="status"`) with a Clear search
  button.
- Tests: 30f's first-card-top range moved down by the search box
  height (intentional). New section 32 (8 checks): filter + focus,
  clear, unit code + nature, hidden caller not findable by a member,
  responder on scene and undo, member can't mark others, dispatcher can.
  292/292. The suite once crashed early ("DispatchStore is not
  defined" around the draft put-out step) and passed on rerun; the
  same crash happened once on the untouched baseline, so it is an
  existing harness flake, not caused by this work.

## New look — 2026-11-29 (re-skin + Railway ideas)

Owner's ask: "rebuild with the new look borrowing the railway best
ideas", after approving the preview page ("NepaDispatch New Look")
and a read-only look around the Railway reference app (no data from
it is in this repo).

### What changed — look (styles.css, "New look" layer, loaded last)
- Tokens use `light-dark()` with `color-scheme: light dark`, so the
  whole app follows the device's light or dark mode. Warm off-white
  page, white surfaces, soft shadows, one calm blue (#2563eb light /
  #7aa2ff dark), sentence-case section labels, system font.
- Header is light and translucent (was solid navy); the test-data tag
  is a small amber chip; the warning line is quiet grey text.
- Call cards: the same colour meanings, shown as soft tints with a
  6px coloured LEFT edge instead of solid fills. Neutral = white, no
  edge. Urgent = red tint + red edge. Covered = blue tint + blue edge,
  white pills with blue text. Urgent + covered = red tint + red edge,
  solid blue pills (#2563eb, decided). Draft = gray tint, plain gray
  strip (#b9bfc9), gray pin (#8a94a6). Closed = navy tint, blue strip
  (#2563eb) carrying the town vertically, blue pin (#4d8dff), white
  pills with #1d4ed8 text, border colour #2563eb (zero width). The
  strip moved from the right edge to the left edge. Backup needed is
  a violet chip (no extra edge). Action bar: hairline on top, quiet
  labels, Close in green text (no green fill).
- Bottom tab bar floats as a rounded translucent bar; the nav box
  itself stays full width and fixed at the viewport bottom (checks
  measure it); the visible bar is its `::before`. The nav ignores
  taps outside its buttons (`pointer-events`), so the gap around the
  bar never swallows a tap. New call is a blue rounded button.
- Dialog is a rounded sheet that slides up; menu slides in. Both
  animations use `backwards` fill so the sheet never keeps a
  transform (a transform would trap the toast inside the sheet).
  `prefers-reduced-motion` turns them off.
- Browser bar colour (theme-color) and the manifest follow the new
  page colour: #f6f6f3 light, #0e1014 dark (two media-tagged metas).

### What changed — Railway ideas (app.js, seed.js)
- Navigate: the call sheet leads with one full-width blue Navigate
  button (opens the address in Maps, same link as before); Call
  caller sits under it only when the caller is visible.
- Cross streets: optional `crossStreets` field on a call — New call
  form (after Address), Review summary, saved by `createCall` and
  `updateDraft`, kept by draft capture / edit draft, shown under the
  address on the card and the sheet, and searchable on Calls. Two
  seed calls carry fake cross streets.
- Calls counts: Open / Covered / Closed counts above the Calls list
  (counts open calls only, so drafts never show to members).
- Appearance: Auto / Light / Dark in the menu. A device preference,
  kept by the Store under its own key (`dispatch-mvp-state-v1-
  appearance`, absent = Auto), so Reset demo data and Clear my data
  leave it alone. Sets `data-theme` on `<html>`.
- Skipped on purpose: the dispatcher split list + detail view (the
  app is one dialog at a time, decided) and anything that would
  reverse a settled decision.

### Settled decisions — none changed
Colour meanings, unit codes on pills, Close label + confirm toast +
Undo, Cancel on dialogs, toasts under the header, 48px secondary
controls, member Home on one 390x844 screen, hide-don't-disable.

### Tests — 300/300
- Updated on purpose: 20a (theme colour #f6f6f3), 20b (cache
  `dispatch-mvp-20261129-newlook`), 22a/22b (tappable viewport now
  ends at the measured tab-bar top, not a fixed 787px), 30f (first
  card top 435-480px: the counts strip sits above the search box).
- New section 33 (8 checks): cross streets through New call, Review,
  store, card and search; Calls counts match the calls; Navigate is a
  full-width Maps link on the sheet; Appearance Auto/Dark/Auto, and
  Dark survives a reload and a demo reset.
- Screenshots at 390x844 in light and dark: Home, Calls, call sheet,
  New call, menu, member Home.

### Asset version
`20261129-newlook` (sw.js cache name and every `?v=` in index.html).


## Equipment picker + staff Home — 2026-11-29 (same branch, PR #2)

Owner asks (2026-11-29): "equipment on a call should open up a picker
list... scan a QR code or type in an item ID number, and it will
assign a specific equipment number", and a yes to "trim the
dispatcher Home to a short summary, like the member one, and leave
the full cards to Calls".

### Decided
- Every item has its own number (`tag`, "EQ-101"). Seed items keep
  their seed number; older saved data and imports are backfilled on
  load; new items get the next free number from EQ-801. Numbers are
  unique (edit refuses a duplicate). Item numbers show on the
  Equipment page, on the call's "Equipment out" list and in loans.
- On a call, one "Add equipment" button replaces the button per item.
  The picker (it replaces the sheet's body, one dialog at a time)
  takes a typed number ("EQ-102", "eq102" or "102"), a name search
  (one match is enough to add), or a QR scan. It lists at most 8
  in-stock items, and when searching also says why a matching item is
  not available (out on another call, on loan, loan-only).
- QR scanning uses the browser's own BarcodeDetector, no library and
  no network. Android Chrome has it; iPhone Safari does not, so the
  Scan button is hidden there and typing the number works the same.
  The QR code should just hold the item number (e.g. "EQ-102"). The
  camera stops when an item is added, on Stop, on Back, and whenever
  the dialog closes.
- The Equipment page has a search box (number or name).
- Dispatcher / coordinator / super-admin Home is now a summary like
  the member Home: counts (Open is a link to Calls), then one-line
  rows capped at 3 per section for Backup needed, No one on it yet,
  Drafts to put out, My calls, My privacy requests, and "See all
  calls". Full cards stay on Calls. The signed-in line is gone (the
  header already shows who you are) and so is the separate backup
  strip (backup calls lead the list).

### Tests — 314/314
- Updated: 252 (seed has 14 items), "close blocked while equipment
  out" and 2 (read the close form's own error box: the loan form now
  shows too, since a loan item is in stock), 15 (pick the test loan
  item in the loan form), 15c (first Home row, not first card), 20b
  (offline Home shows its summary), 20b cache `20261129-equip`.
- New section 34 (9 checks): one Add equipment button; picker focus
  and cap; search narrows; busy item says where it is; exact number
  adds that item; number without "EQ-"; Scan button only with
  BarcodeDetector; Equipment page numbers and search; unique numbers
  and next free number.
- New section 35 (5 checks): staff Home is rows not cards and fits one
  screen; uncovered calls are rows; a row opens the sheet; See all
  calls goes to Calls; a backup call leads the coordinator Home.

### Asset version
`20261129-equip` (sw.js cache name and every `?v=` in index.html).

## Review batch — 2026-11-29

The owner asked for a review of what was missing and what was
overcomplicated, then said yes to every item (2026-11-29). ON BRANCH
`redesign/new-look`, NOT merged.

### Missing pieces added
1. **Edit a call** (dispatcher, coordinator, super-admin; open or
   closed). Edit call on the sheet opens New call filled in ("Edit
   INC-x"), then Review changes, then Save changes. Same checks as a
   new call. The change is written on the timeline ("Edited: plate,
   notes"). An open call made urgent sends a new "Now URGENT" alert;
   an open call's priority is Normal or Urgent only. Nothing changed
   says so. `Store.updateCall`.
2. **Timeline** on every call sheet: put out, responded, added,
   on scene, backup, equipment, loans, collateral, edits, closed,
   reopened, with who did it. `Store.ev`.
3. **Repeat and flagged callers.** The caller row says "Called once
   before: INC-1038 (Nov 9)". Staff can Flag this caller with a note;
   the sheet and New call show "Flagged caller." with the note.
   Flags follow the caller privacy rule: only people who can see
   the caller see the flag. Matching is by phone digits.
4. **Car colour and plate** on New call, the review, the sheet
   ("Silver Honda Accord · plate ABC-1234"), the card and search.
   **Address notes** (gate codes, entrances) show under the address
   on the sheet and as you type on New call; set from the call
   sheet or Manage → Saved addresses; they follow an address edit.
5. **Printable QR labels**: Equipment → Print QR labels shows one
   label per item (QR code with the item number, plus the name);
   Print lays them out 4 per row. The QR encoder is built in (no
   library, no network); checked with a real QR reader.

### Simplified
1. **Loans are Out or Returned**, with a Collateral collected check
   and a **Collateral notes** box (owner, 2026-11-29: "we need to
   have a spot to verify if the collateral was collected or not",
   then "add a spot to mark how the collateral was collected. A
   notes box essentially"). The loan form has the check and the
   notes box; an Out loan without collateral has a Collateral
   collected button; once collected, Edit collateral notes (also on
   returned loans). Mark returned reminds you to give the collateral
   back.
2. **Activity** replaces My stats, Reports and My history: my
   stats, org stats (for roles that had them), my past calls, and
   the calls report with CSV export for roles that had Reports.
   Old links open Activity.
3. **The test-data warning shows once per place**: the header tag
   ("PROTOTYPE — FAKE DATA ONLY"), New call (not when editing) and
   My data (which also says nothing here is enforced on a server).
   The banner under the header and the footer are gone. The AGENTS
   rule "the warning in the app and README stays" still holds.
4. **Shorter intros**: Calls, Manage and Contacts lost theirs;
   Requests and Equipment are one line.

### Tests — 338/338
- Updated for the batch: menu items (Activity), loans (15), past
  calls on Activity (19-4), layout checks now measure to the tab bar
  instead of the footer (20e, 20f, 30, 31a), warning check reads the
  header tag.
- New section 36 (23 checks): edit call (form, review, same call,
  timeline entry, urgent re-alert, no-change, closed call, hidden
  from members), timeline from seed, colour and plate, repeat
  caller, flag shown and hidden, flag and unflag, address note on
  the sheet and New call, search by plate, Manage note buttons, QR
  labels (14 labels, Print, print style), Activity for staff and
  members, collateral notes box and editing.
- Found by the new checks and fixed: the QR labels page bounced back
  to Home because it isn't a tab.

### Asset version
`20261129-review` (sw.js cache name and every `?v=` in index.html).

## No new-call banner — 2026-11-29

Owner, 2026-11-29 evening: "Don't need the banner on top showing new
calls/incidents." ON BRANCH `redesign/new-look`, NOT merged.

- The banner under the header now shows **backup requests only**
  (live, open calls that still need backup; dismiss ✕ unchanged).
  New-call and "Now URGENT" alerts are still stored in `alerts[]`
  (a real build would send them as notifications) but never show in
  the banner. Super admin still sees no banner.
- When nothing shows, the banner's contents are cleared too, so no
  stale text sits in the hidden element.

### Tests — 339/339
- Changed: "home renders" (INC-1042 is covered, so it isn't a Home
  row; look for INC-1042 or INC-1043), 15f (seeded new-call alerts
  show no banner; dismiss and reload checks now use a backup request),
  19-5 (the urgent call's alert is recorded but no banner shows),
  section 29 (requests backup first so the banner ✕ checks have a
  banner), 30f (first card sits higher without the banner: 323px,
  range now 300–420), 31f (tapping the backup banner opens the call).
- Section 6 waits for the page to settle after Put out (an old
  intermittent "DispatchStore is not defined" there). The same
  intermittent error can still appear early in a run; a rerun passes.

### Asset version
`20261130-nobanner` (sw.js cache name and every `?v=` in index.html).

## UX review security fixes — 2026-11-30

The owner sent a UX review of the try-it page (version 1795991225-ce88)
with no other words. Its two severity-4 findings that apply to this
test were real and are fixed here; the rest was sent back to the owner
as a short list to choose from. ON BRANCH `redesign/new-look`, NOT merged.

- **Maps links (review R3 / H7):** a `javascript:` link saved as the
  Maps link ran when Navigate was tapped. Now only https links on
  Google Maps (google.<tld>/maps, maps.google.<tld>, maps.app.goo.gl,
  goo.gl/maps) or Apple Maps (maps.apple.com) are accepted on New call,
  draft edits and Edit call; anything else gets an inline error. A bad
  link already saved or arriving in an imported file is dropped on
  load. Navigate goes to the Maps link, then the coordinates (when they
  read as "lat, lng"), then the address.
- **Export (review R4):** Export my data used to download everything,
  including callers the person can't see. The file now holds only what
  that person may see: caller name and phone are blanked on calls they
  can't see the caller on (and the name is blanked in timeline lines,
  the activity log and loan borrowers there), caller flags are kept
  only for callers they can see; a member's file also leaves out
  address notes, drafts and other members' requests. Dispatchers and
  coordinators still get everything. Super admin can't see callers in
  the app, so their file leaves callers out too.

### Tests — 345/345
New section 37 (6 checks): Maps link allow-list; import drops a bad
link; Navigate uses coordinates; member export leaves out hidden
callers, flags, notes and drafts; member export keeps a caller they
responded to; dispatcher export keeps everything.

### Asset version
`20261130-secfix`.

## Five UX review fixes — 2026-11-30

The owner approved the five fixes proposed after the UX review ("Approved
your 5 list here, anything else?"). ON BRANCH `redesign/new-look`, NOT merged.

- **Address notes (review R5):** the note for an address shows on the
  call sheet only to people who can see the caller (dispatcher,
  coordinator, a member while responding or with a grant). The address
  note button stays staff-only.
- **Closing with equipment out (W1–W3):** tapping Close on a card with
  equipment out opens "Equipment still out", naming each item by number
  and name, with "Return and close" and Cancel. Return and close asks
  the outcome (Corrected / Not corrected / Cancelled) and only then
  returns the items and closes; dismissing the outcome toast changes
  nothing. On the call sheet, each item out has its own Mark returned
  button, the close form says "Still out on this call: … Closing returns
  it to stock." and its button reads "Return equipment and close". Undo
  after closing reopens the call; returned items stay in stock.
- **Highway calls (W6/W7):** Caller name is optional (cards and the sheet
  say "Unknown caller"). The address field is now "Address or location"
  and takes a description; coordinates or a Maps link alone also count.
  A call with no address shows "Coordinates lat,lng" (or "Location in
  the Maps link") wherever the address would show, including alert text.
  Address suggestions and saved addresses skip calls with no address.
  The callback number stays required.
- **Dispatchers respond (G7):** the dispatcher gets the Respond form on
  the call sheet and "I'm on scene" once responding. The inline respond
  on the list card stays members-only. "Only a dispatcher can unassign
  you" shows only to people who can't unassign.
- **Cleanup:** removed the Interstate placeholder button and the fake
  "use my location" ETA (and their handlers); added Text caller (an
  `sms:` link) beside Call caller; a member who asked for the caller sees
  a banner line only they see — "Approved: INC-1042 caller, until 6:48
  AM" or "Denied: INC-1043 caller request" — dismissable like any banner
  line (alert kind `request` with `userId`).
- **Accessibility (A1–A5, A8, A9):** text field edges at 3.4:1 (light
  #858b96, dark #6b7280, token `--field-line`); placeholders in the
  muted text colour; error text #b3261e in light mode; a solid 2px blue
  focus ring instead of the faint halo; the toast is a live region
  (`role="status"`, `role="alert"` for errors); the Equipment page has
  an "Items" heading so headings don't skip a level; the Manage table's
  last column is named "Actions" for screen readers.

### Tests — 356/356
Older checks moved to the new behaviour (close with equipment out,
Caller name optional, the Interstate button gone; the call-sheet error
helper reads whichever form's error box is showing). New section 38
(9 checks): address note privacy; dispatcher responds and goes on
scene; placeholders gone and Text caller; location rules for highway
calls; a highway call reaches review; approval and denial notices only
for the member who asked; toast live region and 3:1 field edge; table
headers named and Equipment heading order.

### Asset version
`20261130-ux5`.

## Four ideas — 2026-11-30

The owner picked four of the five ideas offered after the UX review fixes
("Add 1-4 skip number 5"). The fifth, a first-run intro, was declined.
ON BRANCH `redesign/new-look`, NOT merged.

- **Send the alert again (G6):** on an open call nobody has responded
  to, a dispatcher or coordinator sees "Nobody has responded yet" with
  "Send the alert again" ("Send an alert" if it went out without one).
  It records an alert ("Still needs a responder: …"), adds "Alert sent
  again" to the timeline and the activity log, and the note then says
  when it was last sent. Members don't see it; it goes away once anyone
  responds. Like every alert here, nothing leaves the device.
- **Same-address warning (E3):** while typing the address on New call,
  and again on the review, "Already open at this address: INC-1043 …"
  names any open call at the same address (case, spaces and punctuation
  ignored), with a link to open it. It warns, it doesn't block.
- **No callback number (E2):** a "No callback number (the caller has no
  phone)" checkbox under Callback number. Ticked, the number field is
  disabled and not required; the call is stored with an empty number.
  Cards and the call sheet say "No callback number" and drop the Call,
  Text caller and Flag caller buttons; members get no Request callback
  number button for it; repeat-caller matching ignores it. Edit call
  and drafts keep the box ticked for such calls.
- **Loan due dates (G10):** the loan form has an optional "Due back"
  date. Out loans show "Due back Dec 3", or "Overdue: was due back Nov
  17" with an Overdue badge, and the Loans heading counts overdue loans.
  Out loans have Set / Change due date (a date picker; empty removes
  it). A due date can't be in the past. Out loans sort soonest due
  first. The seed loan is due Nov 17, so it shows as overdue.

### Tests — 365/365
Section 39 (9 checks): send the alert again and when it shows;
same-address warning on the form and review; no-callback switch, card
and sheet, and no request button for members; overdue badge and count,
past dates refused, date picker and clearing. Two loan checks in
section 15 now expect the Set due date button.

### Asset version
`20261130-ideas4`.

## Owner's per-item batch — 2026-11-30

Built from the owner's item-by-item answers to the full list of what
was left in the UX review ("Ready to build 1. Yes 2. Yes …"). ON BRANCH
`redesign/new-look`, NOT merged.

- **On scene first (W10):** for a member responding to a call, the On
  scene block ("I'm on scene", or "Not on scene yet") sits right under
  Navigate, above the details. The note under it reads "Only a
  dispatcher can take you off this call."
- **Each thing once (C7):** the details list no longer repeats Status
  (it's the first badge) or Cross streets (they're under the address).
- **Short labels and More (H13/C8):** call-sheet buttons are 1 to 3
  words (Respond, Need backup, Got backup, Add member, Reopen call,
  Lend to the caller, Clear all data). Address note, Flag caller / Edit
  flag / Remove flag and Unassign sit under a closed "More"; Edit call
  stays in view.
- **One ask button (W13/C6):** members and coordinators who can't see
  the caller get one "Ask for caller details" button under the hidden
  caller line, on open and closed calls. It asks for name and number;
  the two older request buttons are gone.
- **Got backup (H3):** the card bar's "Backup ✓" now reads "Got backup".
- **Minutes away:** the card's ETA box label. No quick chips on the card
  (owner: "No chips"); the call sheet keeps its chips.
- **Phone check on leaving the field (W8):** a callback number under 7
  digits shows "That number looks too short" under the field as soon as
  you leave it; it clears once fixed. Review still checks it too.
- **Short alert choice (W9):** Normal — alerts everyone; Urgent —
  louder, even at night. "Don't notify" is gone (decision log).
- **Open / Closed switch:** the Calls list shows Open (and drafts for
  staff) by default; one switch flips it to Closed. A search says how
  many more match on the other side.
- **QR scanning on iPhone (W12):** where the browser has no built-in
  QR reader, the picker loads jsQR 1.4.0 (Apache-2.0) from `vendor/`,
  same site, no other network call, only when someone scans. It is in
  the offline cache. A check decodes the app's own printed labels with it.
- **Loans after a reopen (E5):** checked: loans stay tied to the call,
  not its status, so a close and a reopen keep them. The sheet now has
  an "On loan" row (item, due date, Overdue; borrower only for people
  who can see the caller).
- **Who saw the caller (R7):** opening a call with the caller showing
  is logged (one line per person per call every 10 minutes, latest 500
  kept). Dispatchers and coordinators see "Who saw the caller (n)" at
  the foot of the sheet. Members' exports carry none of it. In this
  prototype the log lives on the device like everything else.
- **Flag kinds and history (R6):** a flag needs a kind (Safety concern,
  Abusive or threatening, Prank or false calls, Other) and a note. The
  warning reads "Flagged caller: <kind>." Every flag, edit and removal is
  kept, and the flag dialog lists them with who and when. Old flags
  became Other; the seed flag is Prank or false calls. A retention rule
  is still open for live.
- **Text caller with the ETA:** Text caller opens the phone's messages
  app with "On the way, about 15 min." filled in from the first
  responder with an ETA. The member still taps Send there.
- **No forever grants (C9):** see the decision log.

### Tests — 384/384
Section 40 (19 checks) covers each item above. Older checks changed
with the screens: the request buttons are now `request-caller`, the
flag form has a kind, Calls checks flip the Open / Closed switch to
find a closed call (the test harness does it before a card lookup),
32b counts the Open side only, 33e looks for cross streets under the
address, and 34g expects Scan wherever there is a camera.

### Asset version
`20261130-batch21`.

## Empty screens and a safer close — 2026-12-01

Owner's answers to the four open items: "1. I guess let's try it
2. Quick close on the card should only have the 3 options 3. Ok 4. Ok".

- **Empty screens (16):** Calls (Open and Closed), Equipment, Loans,
  History, Requests, Saved addresses and Fleet each say what will show
  there. Staff get a New call button on an empty Calls list; members
  are told they'll get an alert. An empty Equipment list points an
  inventory manager to the Add equipment item button above it.
  Member Home is unchanged.
- **Card quick close stays at three (second list 2):** Corrected,
  Not corrected, Cancelled. Nothing changed.
- **Close sheet (3):** tapping Close shows the three outcomes as a
  sheet at the bottom over a dimmed page, with a full-width Cancel.
  It stays until a choice or Cancel: no timeout, no tap-elsewhere
  dismiss. Undo after a close lasts 20 seconds (`UNDO_MS`).
- **Exclude in Manage (6):** New call no longer has an "Exclude this
  address" box. Manage > Saved addresses > Excluded from history
  suggestions has an Exclude form (suggests saved and call addresses);
  an empty box is refused. Call records are kept.

### Tests — 392/392
Section 41 (8 checks) covers the above. 18b now checks that a tap
elsewhere leaves the sheet up; 18a and 29h use Cancel; 22a–22c check
the sheet, the 20 s Undo and that the sheet ignores outside taps.

### Asset version
`20261201-batch22`.

## Lent agreement flow — 2026-12-05

Owner's ask (2026-12-05): the lend tool screen should come up from
adding equipment on a call — "Don't list in stock items, only have
the box to type the code or the QR code scanner. And have the
buttons there add or lend" — and a "lent agreement" button under
the add equipment button opening the lend-out form. Confirmed
2026-12-05 as an addition on top of the restored redesign tree
(the Dec 1 state), not the older build the ask was first made
against.

### Decided
- The picker lends: a loan-only item in stock shows in the main
  results with a **Lend** button (call equipment keeps **Add**);
  only items that are out appear under "Not available". The code
  box has **Add** and **Lend** buttons; each resolves the typed
  text the same way (exact item number, else the single search
  match, else the usual inline error). Add on a loan item refuses
  and points at Lend; Lend on a call item refuses and points at
  Add. A QR scan has no Add/Lend choice, so the scanned item's
  kind routes it: call equipment is checked out, a loan item is
  parked. `Store.checkoutEquipment` still refuses loan items, as
  the backstop behind the Add path.
- Lending parks the item: `Store.lendPending(callId, itemId)` adds
  it to the call's `lentPending` list (validated: open call, loan
  item, in stock, not already waiting). The item stays in stock
  until the loan is made. `Store.createLoan` clears the pending
  entry on success; `Store.removeLentPending` takes it off with no
  loan; closing a call drops the list, and reopening does not
  restore it. Seed calls carry `lentPending: []`; load/import
  backfill it in `migrateState`, like the other call fields.
- The call sheet's inline loan form is gone. Under the Add
  equipment button (which now shows even when no call equipment is
  in stock, since the picker lends too) there is one button per
  waiting item, "Lent agreement — <item>", and one per loan made
  from this call and still out, "Lent agreement — <item>
  (agreed)". The first swaps the dialog to the lend-out form for
  that item alone — the same form (id `loan-form`, same field ids
  and names, the item fixed in a hidden field), plus Remove from
  call and Back to the call; success returns to the call sheet.
  The second opens the agreement read-only (item, borrower under
  the usual caller rule, agreed, collateral, due date, status,
  date made). Loan steps after creation (return, collateral, due
  date) stay on the Equipment page, unchanged.

### Tests — 401/401
- Retargeted, not weakened: the section 15 loan flow and 36w now
  reach `#loan-form` through picker-Lend → Lent agreement button →
  pop-up form; the same validations are exercised (borrower typed,
  "loan agreed" required inline, collateral notes box present).
  Section 15 closes the dialog before going to the Equipment page,
  since success now returns to the call sheet instead of closing.
- New section 42 (9 checks): picker rows offer Add vs Lend; a
  typed number + Lend parks the item (button appears, item still
  in stock, toast explains); Add on a loan number points at Lend;
  Lend on a call number points at Add; the agreement form creates
  the loan, clears pending and flips the button to "(agreed)"; the
  agreed view is read-only; Remove from call makes no loan;
  closing a call drops a waiting item; the scan code path
  (`App.addEquipByCode` with no Add/Lend choice, exposed for the
  tests) routes a loan number to parked and a call number to
  checked out.

### Asset version
`20261205-lentagree`.

## Close outcome dropdown — 2026-12-06

Owner's ask (2026-12-06): "The close this call options should be a
drop down menu."

### Decided
- The `#close-form` outcome radio tiles are replaced by a labelled
  dropdown: `<label for="close-outcome">Outcome</label>` and
  `<select id="close-outcome" name="outcome">`. The first option is
  a disabled, pre-selected placeholder, "Choose an outcome…" with
  value `""` — nothing is pre-chosen, as with the tiles. The seven
  outcomes follow in the usual OUTCOMES order, each option's text
  "Name — description" built from OUTCOME_LABELS (plain text; the
  stored values are still the OUTCOMES codes).
- Everything else in the form is unchanged: the still-out warning,
  `data-equip-out`, the `#dlg-error` slot, and the submit button
  ("Close call" / "Return equipment and close"). The submit
  handler is untouched — FormData reads `name="outcome"` as
  before, and the placeholder's `""` flows into the same path an
  unchecked radio did: `Store.closeCall` rejects it with "Pick one
  of the seven close outcomes." in the form's inline error slot.
  No Store change.
- The select uses the tree's existing form-control styling (the
  global `select` rule: themed field background, chevron, 48px
  min-height in light and dark) — no new CSS. The Normal/Urgent
  tiles in the New call form and the My-stats tiles are not close
  options and are unchanged.

### Tests — 405/405
- Retargeted, not weakened: the four places that checked a close
  radio (equipment-out close in section 4, the Corrected close in
  section 2, the NotCorrected close in 16-2, the close in 42h) now
  set `#close-outcome`'s value; the same closes are exercised end
  to end. Check 2's structure probe now reads the select (no
  radios, value `""`, friendly option texts, no raw codes) and the
  no-outcome submit still shows the inline error with the call
  staying open.
- New section 43 (4 checks): the form holds a `select#close-outcome`
  and no radio inputs or tiles; the options are the placeholder
  plus all seven outcomes in order with "Name — description"
  texts; the placeholder is selected and disabled by default; the
  rendered dropdown is 48px tall.

### Asset version
`20261206-closedropdown`.
