# Unit Test Coverage

This file documents the Vitest coverage in this repository and should stay in sync with the actual specs.

## Publication Editor UX — 2 November 2026

The approved editor follow-up adds a searchable shared Base UI Combobox, visible five-item publication readiness, optional-description labels, text-field padding, a left-aligned preview return action, confirmed deletion from the draft list and a distinct published state. The assertions and completed verification below describe this package; earlier dated totals remain historical evidence.

- `model-publication-editor.spec.tsx`: progress changes while titles/category/files remain local; undoing a cover removes its completed item; category/group search is case-insensitive, renders group context, handles no matches and clears the selection; empty descriptions remain publishable while an oversized optional description shows an error and blocks publication. A reloaded published editor has the correct heading and localized Create another link without draft hints/progress; failed cleanup remains retryable, a delayed reread keeps retry pending and a successful RPC cannot hide remaining server-side temporary records.
- `model-publication-editor-utils.spec.ts`: exactly five required items (UA title, EN title, known category, source and cover), 2–90-character title bounds, optional descriptions up to 600 characters, valid local replacements, invalid replacements over saved files and validated persisted cleanup state. All five items can be complete while invalid optional metadata still blocks publication.
- `model-publication-editor-pages.spec.tsx`: draft-list deletion requires confirmation, cancellation writes nothing, pending confirmation cannot duplicate the action, partial cleanup remains retryable, conflicts require a reread and another confirmation, failed reconciliation blocks another write, account/session changes ignore late results and deleting the last row normalizes the draft page on the server without changing model pagination.
- `model-publication-actions.spec.ts`: a published draft's cleanup state comes from the actual owner-scoped remaining asset count, including more than one cleanup batch; malformed/failed counts cannot claim success, foreign drafts are rejected before that read and unfinished lifecycles do not invent published cleanup state. The read returns no Storage paths and performs no cleanup mutation.
- `model-publication-preview.spec.tsx`: the return control precedes the preview heading in both interface locales and restores focus to its opener without persisting changes.

The readiness display and Publish eligibility use the same `publicationReadiness` result. Rapid Escape/reopen after empty results filters against the current external query, so a new group search immediately returns matching categories without a write. Published cleanup is derived by a read of existing asset rows, rather than a new database flag or migration; it is rechecked after cleanup and survives an editor reload. Unit fixtures control SDK/Next boundaries; actual CSS padding, geometry, keyboard behavior, HTTP/cookies and real Storage cleanup are separately verified by the browser checks in `e2e/README.md`. Production is untouched.

Verification on 2 November: **735/735 unit tests in 49 files**, adding 42 checks over the previous 693-test baseline. Typecheck passed, including after the E2E helper adjustments; lint reported zero errors and seven pre-existing warnings; the Next.js 16.4.3 production build and scoped Prettier check across 26 files passed. Targeted real-local Chromium passed **7/7**; the final full run passed **95/95**, with zero unexpected, flaky or skipped tests, in 8.7 minutes. Browser artifacts and visual-review limits are documented in `e2e/README.md`.

## Email Verification Cooldown — 27 October 2026

The full suite passed **693/693 in 49 files** after adding eight checks in `verify-email-form.spec.tsx`. The real `VerifyEmailForm`, shared OTP control, next-intl messages and Sonner are rendered; only server-action/Next routing boundaries, time and missing jsdom browser APIs are controlled.

- Resend stays disabled before 60 seconds and becomes available at the deadline.
- A single delayed timer callback uses elapsed time instead of requiring all missed callbacks.
- Focus and visibility changes refresh the remaining time immediately; partial seconds round up without enabling early.
- A successful resend starts its new 60 seconds after the response, prevents duplicate pending clicks and empties the field for the new OTP.
- A failed resend displays feedback, keeps the expired cooldown available and permits retry.
- Missing email remains blocked after the deadline.
- Unmount removes the interval and focus/visibility subscriptions.

`vi.setSystemTime` advances the clock without firing timers for the delayed/focus/visibility regressions. This models the drift found by real Chromium, which still displayed 20 seconds after a 65-second wait. Unit time control is not used in E2E; the browser suite waits through the actual cooldown. Typecheck, production build and lint with zero errors/seven existing warnings passed. The full Chromium run passed **93/93 without skips** on 27 October; its saved report was confirmed on 28 October. Details are recorded in `e2e/README.md`.

## Sign-in Forms (`auth-forms.spec.tsx`)

- [x] Login, signup and password recovery keep and send what was typed before their scripts came
- [x] Each of them says what is wrong when it is sent and then while it is typed in, but not when a field is left
- [x] The rule for a field gives its place to what is wrong with it
- [x] Each of them says so when the server cannot be reached, and can be sent again
- [x] The form for the code from the email does not stay busy then either, whether the code is checked or asked for again

- [x] Signing in goes on to the page that a guest came from, and signing up passes it to the form for the code
- [x] An error shows the way on: from login to the code for an email that is not confirmed, from signup to login with the email that has an account
- [x] With a known email only the password is left to type
- [x] The last digit of the code sends it, once; a wrong code stays to be corrected, and a new one gets an empty field (`verify-email-form.spec.tsx`)
- [x] Those who come from login can ask for a new code at once (`verify-email-form.spec.tsx`)

For the first check the forms are rendered to HTML, typed into and only then brought to life, as on a slow connection. Only the server actions, toasts, Next's routing, the clock and `ResizeObserver` are controlled.

## The Way Back (`return-path.spec.ts`, `session-proxy.spec.ts`, `auth-actions.spec.ts`)

- [x] Only a page of this site is a way back: other sites, also written the way only a browser reads them, and the auth pages themselves lead home
- [x] Guests are sent from the profile to sign in, with the page and its query kept, also when its address is written in codes
- [x] Every other address lets a guest in, an unknown one too
- [x] Login and the code from the email lead to that page in the language of the form, and signup keeps it for the code

## Dependency Verification — 27 October 2026

The full suite passed **685/685 in 48 files** with Next.js/eslint-config-next 16.4.3, Zod 4.6.6 and shadcn CLI 4.22.2. Typecheck and production build passed; both npm audits reported zero known vulnerabilities. The real Chromium suite also passed 76/76 without skips on these dependencies. The user separately approved React compatibility fixes for the new lint preset: lint now has zero errors and seven warnings (six previous warnings plus the React Hook Form/Compiler warning; an obsolete Waves disable was removed).

Of the seventeen checks added then, these remain:

- `use-url-filters.spec.ts`: typing/debounce, short input, external URL changes, unrelated URL parameters, paging, a few quick presses that are all kept, the same filters again that open nothing, a reset that takes the search off with the filters, and unmount without a late navigation.
- Existing catalog/designer specs: replacing only changed URL-backed draft fields and preserving other unapplied selections. Only the designers' filters still work this way: the catalog's drawer starts from the applied filters each time it opens.

`unit/mocks/url-filters.ts` works on jsdom's own address and stands in for Next's router. These unit tests do not establish CSS geometry or animation fidelity; real app rendering belongs to the E2E/visual check. The others covered the carousel and the mobile hook, which left with the old home page and the old sidebar in December 2026.

## Publication Navigation Guard — 26 October 2026

The full suite passed **668/668 in 46 files** after adding four navigation checks. Editor, preview and route specs mount the real `nextjs-nav-guard@1.1.3` provider and a typed Next router boundary through `EditorNavigationProvider`; the navigation library, React, forms and shared dialog are not mocked.

- [x] Dirty text/native unload warning, cancelling editor Back and accepting the requested destination exactly once without saving.
- [x] File-only changes retain their selection after cancelling; undo and a confirmed save remove the unload warning.
- [x] A pending save allows staying in the editor and disables premature exit confirmation.
- [x] Existing creation, publication, deletion and preview checks retain their behavior.

Actual sidebar/header/history transitions, clean-page navigation, Escape/focus and native close/reload belong to the real Chromium recovery suite. The final full Chromium run passed 76/76, including the mobile-header cancellation/confirmed-navigation/Back regression. jsdom does not establish real Next.js navigation or browser history behavior.

## Publication Page Preview (`model-publication-preview*.spec.*`)

Three specs add 42 deterministic checks using the real editor, Sheet/Dialog, shared model-detail views, React Query, translations and read actions/helpers, with only existing SDK/Next boundaries and missing jsdom APIs controlled. Full suite after this stage: 664/664 in 46 files.

- [x] Unsaved titles/descriptions, access plan, bilingual content switching and explicit incomplete-draft placeholders.
- [x] Current local source with its format and size, current cover, independent blob URLs and cleanup on close/unmount without losing the editor's selected files.
- [x] No save, upload, publication, cleanup, real download or route change while previewing; no invented identity, dates, statistics or author.
- [x] Real owner-scoped author fields, avatar resolution, missing/malformed/error responses, explicit retry and shared server deadline.
- [x] Fresh private cover reads, image-error retry, safe signed URLs and rejection of an asset changed on another device without changing local text.
- [x] Escape/focus restoration in jsdom, fresh content on reopen, closed-preview late responses, changed accounts and new session revisions.
- [x] Transport cancellation/timeout and actual Next.js control-flow preservation.

Existing public hero/files tests also verify that the real Download controls retain their behavior after extracting shared presentation. Content-language switching changes model text and file-size formatting; interface labels retain the editor's current locale. jsdom checks do not establish real keyboard behavior, file bytes, HTTP/cookies, responsive/fullscreen layout or visual fidelity. Those remain for final browser/E2E QA; no dev server or browser was started.

## Publication Editor UI (`model-publication-editor*.spec.*`)

Three new specs exercise 46 checks through the actual routes/editor, React Hook Form/Zod, shared controls, React Query, translations and server actions/helpers. Reusable SDK/Next boundary fixtures and missing browser APIs live in `unit/mocks/model-publication-editor.ts`; no real network is used. An additional completed-publication list assertion extends the existing action spec. At the editor UI stage the full suite passed 622/622 in 43 files; the later preview coverage is described above.

- [x] New/existing UA/EN routes, owner/session access, invalid/missing IDs, service failures and noindex metadata.
- [x] No writes on mount, typing or file selection; explicit partial draft save and a stable create ID after failure.
- [x] The catalog's card beside the form takes its title and format from what is typed and chosen.
- [x] Manual direct source upload, valid/invalid cover selection, local undo and blob URL cleanup.
- [x] Confirmed text/old active files retained after transfer failure, retry without repeating the confirmed metadata save.
- [x] Complete unchanged draft publication, frozen-copy retry without a new model, cancellation and confirmed deletion.
- [x] Standalone cleanup retry, unavailable categories, revoked upload access and reauthentication states.
- [x] Conflict preservation, explicit discard before loading the saved version, failed reconciliation and bounded waits.
- [x] Duplicate-write prevention, hidden stale-account editors and ignored late session results.
- [x] Expired/failed private image refresh without losing edits, editor Back confirmation and beforeunload warning.
- [x] A sent file is not called missing while the next one is on its way, and a published model can be left while its private copies are removed.
- [x] The editor opens at the first step that is not done, and goes on from the same step after the first save, with the focus by the save button.
- [x] A later account check lets the typing go on, keeps the text and the files when it fails, and only the writes wait for it.
- [x] The text of a draft that was changed elsewhere can be copied, though not edited.
- [x] An account without upload access is told how the access is given, with a way to the catalog and no useless retry.
- [x] «Далі» and «Назад» move the focus to the title of the step, a missing item leads to its field, and a save that the details keep from going through opens them.
- [x] A file dropped on its place is taken or refused with what fits, and one dropped beside it does not replace the page.
- [x] A file reaches the storage as plain bytes, whatever the system calls its type.
- [x] A declined question gives the focus back to its button, and a deleted draft hands it to the list.
- [x] Unfinished list states/links, independent draft pagination and completed-publication exclusion in count/range.

The SDK fixture controls responses; it is not a replacement for real-role SQL coverage or browser verification. HTTP cookies, real Storage bytes, file-picker behavior, sidebar/browser-history navigation, browser focus restoration and responsive layout remain for final QA. Page preview now has separate unit coverage above. The old upload form still has isolated component/action coverage but is no longer mounted by My Models. Existing E2E expectations for that form need updating during final QA.

## The Editor in 3D (`read-model-file.spec.ts`, `title-from-file-name.spec.ts`, `model-publication-stage.spec.tsx`)

The real loaders read real files: a demo model and small ones written in `unit/mocks/model-files.ts`. Only WebGL, the pictures that jsdom does not load and the storage are controlled.

- [x] A GLB, glTF, FBX or OBJ is read in the browser: how many triangles and materials it has, its size when the file tells its units, and the files that it points to and does not hold
- [x] The file's own lamps go out, old paint becomes new, a texture without its picture is dropped, and a shape without normals gets them
- [x] A file that does not tell its upper axis can be put on its feet; one that does is not asked about
- [x] The chosen file stands on the stage before anything is sent, another one takes its place, and it is still there after the first save
- [x] A saved file is asked for only when it is wanted; a lost connection is not blamed on the file and can be tried again
- [x] The cover taken from the model is a square picture, starts from where the camera was left and goes with the draft; the old one stays until then
- [x] The name of the file is offered for each title that is still empty, unless it says nothing

## Publication Editor Backend (`model-publication-*.spec.ts`)

The four backend specs use actual schemas/actions/helpers with reusable Supabase/Next boundary mocks in `unit/mocks/model-publication.ts`. There is no real network in these tests. The backend stage initially added 77 checks (575 total at that point); the UI stage adds the completed-list filter assertion and the editor coverage above.

- [x] Partial metadata, strict field/UUID/revision/confirmation contracts, file formats and size bounds.
- [x] Canonical private/public paths and rejection of foreign, nested, traversal or encoded cleanup paths.
- [x] Create/save/reserve/attach/release intent, live Auth failures, server conflicts and Next control-flow errors.
- [x] Minimal draft reads, private signed cover validation, stable owner-scoped pages, empty/error separation and bounded recount.
- [x] Prepare/copy/finalize, duplicate-copy retry, already-published reconciliation and failure without false publication.
- [x] Validated batch cleanup, partial Storage errors, pending tombstones, shared deadlines and ignored late results.
- [x] Direct authenticated file transfer, safe replacement failure, session changes, attachment conflicts and cancellation.
- [x] No direct SDK overwrite, old-file deletion, admin key or invented successful result.

Database permissions, the final privileged Storage INSERT guard and late-copy tombstones have separate pgTAP coverage (103 new / 439 total checks). One-off local diagnostics also passed 50 actual action/SDK/Storage checks and six synchronization assertions across two SQL transaction barriers; all fixtures were removed. Those diagnostics are not CI tests or HTTP/cookie/browser verification. Editor/preview are connected locally; final E2E/manual QA remains deferred.

## Local Setup

- Run `npm run test:unit` for a one-off run.
- Run `npm run test:unit:watch` during active feature work.
- Vitest uses `jsdom` together with `React Testing Library`.
- Shared test exports live in `unit/fixtures`.
- Reusable browser and environment mocks live in `unit/mocks`.

## Catalog UI Shell (`catalog-shell.spec.tsx`)

The real page, messages and query client; only routing, the catalog's two actions and the signed-in user are controlled.

- [x] A single picked group or category names the page
- [x] The tree beside the list narrows it as soon as something is ticked, ticks what is left of a group, says how many models each category has and takes all the filters off, and only them
- [x] The groups of a long tree fold, but not the one in use
- [x] Group chips keep the search and the other filters, leave the page number behind and mark what is picked
- [x] A pressed chip narrows the list without a request for the page, and keeps a filter that was pressed a moment before
- [x] Groups and categories without models are left out, unless the address picks them
- [x] The filters drawer applies its picks together, opens with the applied ones and forgets the rest
- [x] The drawer counts what the picks would leave, and still applies them when they cannot be counted
- [x] Whole groups and single categories replace each other
- [x] The drawer's Reset clears the picks without applying them
- [x] The search through categories appears from 12 of them and matches the names of categories and groups
- [x] Members on Free and Pro leave in the list what their plan opens, at one press beside the list or in the drawer; guests and Max members are not asked
- [x] Applied filters come off one by one or together, without the search, the order and a single group
- [x] Clearing the search keeps the focus in its field, and Enter leads to the models
- [x] The sort menu marks the current order and keeps the usual one out of the address
- [x] The list is busy until its models arrive and starts each page from its top
- [x] The page number in the address is checked, and one past the end shows the first page
- [x] An empty list says why and can be reset, and a failed one can be asked for again
- [x] The focus moves to the list when the pressed control goes away

## Catalog Data (`catalog-actions.spec.ts`)

- [x] Category groups resolve to their categories before the models are filtered
- [x] Every order ends with the model's ID, so models that are equal otherwise never change pages
- [x] A page past the end answers with the first one and the same filters, and other database errors are not hidden
- [x] A single model comes with its designer, its category, the facts about its file and public picture addresses
- [x] A model that cannot be read is an error, not a missing model

## Search (`model-search.spec.ts`, `site-search.spec.tsx`, `search-preview.spec.tsx`)

The catalog's own read answers from the in-memory database of `unit/mocks/database.ts`, which understands the search's PostgREST filters. The dialog in the header asks the same database.

- [x] A word finds the models of the category that it names, in any form and in both languages, by the category's group or by a synonym
- [x] «Стіл» finds tables and not «Стільці», which begin with the same letters
- [x] Titles and descriptions are searched too, with other endings and any apostrophe; every word has to match; small words and signs are left out
- [x] The dialog opens with Ctrl+K, ⌘K, the same key of a Ukrainian keyboard and "/", but not while someone types a slash or another dialog is open, and gives the focus back
- [x] Before anything is typed it offers the fullest categories and the most downloaded models
- [x] The arrows walk through the results and the field, Enter opens the chosen one or all of them in the catalog, even before the answer
- [x] An old answer neither replaces a newer one nor can be chosen from with the arrows
- [x] Nothing found leads on to the categories, and a failure can be tried again
- [x] The chosen model stands beside the results, first as its cover and then in 3D on one stage for all of them; nothing is loaded for those that are only passed by, nor on a phone, where the preview is not shown
- [x] A chosen category tells how many models it has, a designer their name, and without WebGL the cover stays

## Catalog Filters and Categories (`catalog-filters-utils.spec.ts`, `category-utils.spec.ts`)

- [x] Single categories in the address win over whole groups, and unknown plans and formats are dropped
- [x] A group keeps its place, and with it its clay, when others are left out
- [x] Unknown slugs become readable labels
- [x] Categories say whether they have models, and Ukrainian names use the apostrophe that the font draws right

## Plural Forms (`plural-form.spec.ts`)

- [x] Counts take the right Ukrainian and English forms of the noun

## Designers Actions (`designers-action.spec.ts`)

The real queries over the in-memory database of `unit/mocks/database.ts`.

- [x] Each designer comes with the number of their published models and the covers of the most downloaded, without drafts
- [x] The three orders go by downloads, by models and by date, and designers that are equal never change pages
- [x] A page past the end answers with the first one
- [x] Category groups, plans and the name, with or without its "@", narrow the list and its count alike
- [x] Those who may not publish are neither listed nor found by their username
- [x] A database error is not hidden

## Designers UI Shell (`designers-shell.spec.tsx`)

The real list, messages and query client; only routing, the two actions and the signed-in user are controlled. What the list shares with the catalog is covered in more detail by `catalog-shell.spec.tsx`.

- [x] The address sets the search, the groups, the plans, the order and the page, without plans that do not exist
- [x] A card says how many models the designer has, in the right form of the noun, and leads to their page
- [x] Group chips keep the rest of the address, narrow the list without a request for the page, and empty groups are left out
- [x] Applied filters go by their names, come off one by one or together, and leave a single group to its chip
- [x] The drawer counts what the picks would leave and applies them together
- [x] The search clears at once, and the usual order stays out of the address
- [x] Each page starts from its top, with the focus there
- [x] An empty list says why and can be reset, and a failed one can be asked for again

## Designer's Page (`designer-page.spec.tsx`)

The real page, queries and messages over the same in-memory database.

- [x] The designer comes with their plan, their bio and only their own published models, the newest first
- [x] Every model can be reached page by page, each page from its top, with the way back kept
- [x] The way back leads only to our own pages that open this one, whatever the address says
- [x] Without models the page says so and offers other designers
- [x] An unknown username, or one who may not publish, is a 404, and an outage is not
- [x] Browsers and search engines get the designer's own title and description

## Profile Sidebar (`profile-sidebar.spec.tsx`)

- [x] The section that is open is marked, the overview only on its own address
- [x] Only those who may publish get a link to their public page
- [x] The editor of a model has the page to itself
- [x] A name saved in the settings shows on the card at once

## Featured Models Copy (`featured-models-copy.spec.ts`)

- [x] Ukrainian featured models heading uses recommendation-oriented wording

## Home Page (`home-page.spec.tsx`)

The real sections, queries and messages over an in-memory database (`unit/mocks/database.ts`). Only the Supabase clients, the download action and Next's routing are controlled.

- [x] The first screen counts the models and the designers, and its search and quick filters lead into the catalog in the page's language
- [x] Only categories with published models are offered, the fullest first, and a model of the room leads to its page, or to its category when the catalog has no such model
- [x] Featured models come in whole rows, and no section is longer than two rows
- [x] Model cards keep the catalog's link and its separate download button
- [x] Designers go by their downloads, with the covers of their best published models, and nobody is offered to follow themselves
- [x] Every plan says its monthly limit and how many models it opens, the reader's own is marked, and only guests are told to sign in
- [x] The call to publish leads guests to signup and creators to the editor, and tells everybody without access how it is given
- [x] There are no empty sections in a new marketplace, nor when the database does not answer

## Living Scenes (`hero-scene.spec.tsx`, `lamp-light.spec.ts`, `living-backgrounds.spec.tsx`, `scene-layout.spec.ts`, `frame-loop.spec.ts`)

- [x] The room of the home page comes in wires, is rendered in buckets and then shows a piece, unless the visitor was faster to pick one
- [x] Its buttons have their place from the start, so that nothing below jumps, and work once the room is there
- [x] A piece is picked in the room or in the row below it, moves over the floor and never leaves it; a hand that shakes a little moves nothing
- [x] A drag of the floor turns the room, a finger only turns it, and one press puts everything back
- [x] The room is rendered at once under reduced motion
- [x] The lamp of the room shines from its bulb straight down, wherever the bulb is in the model
- [x] The room gives its place back to the picture when the browser takes WebGL away
- [x] One switch stops all that moves by itself on the whole site, is remembered, and works for the visit where nothing can be stored
- [x] Each drawing moves until it is stopped, rests off the screen, stands still under reduced motion and leaves nothing behind
- [x] After a slow frame a drawing leaves the page as much time for itself, but no more than a second
- [x] The region shows the render inside and the wires only around it. It goes after the pointer over the whole banner and back home, or around by itself while nobody leads it, and does not follow a finger that scrolls
- [x] The buckets go from the middle outwards and take the same time whatever their number, even after a long frame
- [x] Models in a row stand around the middle without touching, and the camera takes all of them in a narrow frame too
- [x] Arrays of cubes fill their slots with the farthest cube painted first, and the month's marks count what is used
- [x] The axes in the corner of a viewer turn with the camera, and no button of theirs covers another

`unit/mocks/live-browser.ts` supplies the observers, frames, animations and sizes that jsdom lacks and moves time by hand. `unit/mocks/scene-stage.ts` stands in for the room's WebGL. How a scene looks is a matter for a check in the browser.

## Models in 3D (`model-stage.spec.ts`, `add-wires.spec.ts`, `model-viewer.spec.tsx`, `no-graphics-card.spec.ts`)

- [x] A file is asked for once however many places show it, again after a failure, and the sixteen shown last are kept
- [x] The viewer's stage comes smoothly where it is sent and no further than it may, turns under a drag and by itself, goes back the short way and rests when nothing is left to move
- [x] A new look comes across from the left, or at once under reduced motion, and says under the pointer what it is for
- [x] The wires lie on every part of the model, also where its bones bend it, and on each of its copies
- [x] The rulers lie along the model, and their labels stay inside the stage
- [x] The viewer keeps the cover until the model comes, and says so when the file, WebGL or its context is not there
- [x] It compares two looks on both sides of a line, which moves with the pointer or the arrow keys, and looks along an axis when its end is pressed
- [x] It takes the colours of the theme, and tells the size in centimetres, only of a model with units
- [x] Without a graphics card the stages spare work and pixels, a room is rendered at once, and what is turned or moved is there in one frame; the browser is asked about the card once
- [x] A card's cover turns after the mouse that stays on it, not after one that passes by or a finger; all the cards share one canvas and give it back

`unit/mocks/model-stage.ts` stands in for WebGL and makes glTF files that the real loader reads. How a model looks is a matter for `e2e/tests/model.spec.ts` and a check in the browser.

## Quick View (`quick-view.spec.tsx`)

Opened from a real model card.

- [x] It tells the model's facts and leads to its designer, its download and its page, without what is not known
- [x] It stands in 3D, or shows the cover of a model that has no 3D view
- [x] It takes the focus itself and gives it back to the card, and closes behind its links
- [x] A press on a toast leaves it open, a press beside it does not

## Missing Data (`load-or-null.spec.ts`)

- [x] A part of a page can do without data that cannot be read: the reason is logged, and a redirect still goes through

## Model Page (`model-page.spec.tsx`)

- [x] The model and its facts read in the page's language, without the facts that are not known
- [x] The download button names the format and the size
- [x] The designer's page gets the way back, and the breadcrumbs lead to the catalog and to the category
- [x] Up to four other models of the category follow; there is no section without them or when they cannot be read
- [x] Browsers and search engines get the model's own title and description
- [x] A missing model is a 404, and one that cannot be read is an error

`unit/mocks/intl-server.ts` gives server components called directly the real messages.

## Model Texts (`model-text.spec.ts`)

- [x] File sizes follow the language, in whole kilobytes below a megabyte
- [x] Titles and descriptions follow the language and use the apostrophe that the font draws right

## Designer Seed Data (`designer-seed.spec.ts`)

- [x] Seeded public designers include model assignments for profile-page QA

## Demo Seed Data (`demo-seed.spec.ts`)

- [x] Polygons and sizes of the demo models are those of their files in `public/demo`
- [x] Every demo model has an author, since a download asks for one
- [x] A demo file goes where a download looks for it: over nothing, a placeholder or its older version, never over what its creator published

## Main Pages Layout (`main-pages-layout.spec.tsx`)

- [x] Short main pages stretch to the viewport height so the footer stays at the bottom

## Header (`header.spec.tsx`)

- [x] Guests are offered login and signup, creators a link to add a model, other members neither
- [x] Members have their favorites at hand, guests do not
- [x] A username saved in the settings form shows at once on the member's picture and in the menu behind it, in lower case as the action saves it
- [x] The catalog link is marked on the catalog and on the pages under it
- [x] Another language keeps the catalog's filters, and choosing the current one does not navigate
- [x] The mobile menu lists category groups without their categories
- [x] The mobile menu closes when the page changes without a click on its links, as with browser Back or the editor's leave dialog

### The Account's Menu (`account-menu.spec.tsx`)

Opened from the header, both behind the member's picture and in the menu that phones have.

- [x] The profile with its plan and the sections, «My models» only for those who can upload
- [x] What is left of the month's downloads, and the way to the plans when nothing is
- [x] Signing out leaves the page to a guest; a failed one says so and changes nothing
- [x] The theme and the language change at one press, and the catalog's filters stay
- [x] No way out of the account in the editor, where work may be unsaved

## Error Page (`error-page.spec.tsx`)

- [x] A failed page says that it failed, logs the error and loads again on request
- [x] A missing model leads to the catalog first, a missing designer to the list of designers

## Avatar Initials (`avatar.spec.ts`)

- [x] Come from the first two parts of a username, and are empty for underscores only

## Models Pagination (`models-pagination.spec.tsx`)

- [x] Previous and next pagination buttons render localized visible labels

## Model Upload MVP

- [x] Upload helper returns supported file extensions in lowercase
- [x] Upload helper rejects unsupported file names
- [x] Upload helper builds user/model-scoped storage paths
- [x] Upload helper builds cover image and lightweight preview paths
- [x] Upload metadata schema accepts bilingual model metadata
- [x] Upload metadata schema rejects missing titles and invalid categories
- [x] Upload server action stores source file, cover image, and model metadata through mocked Supabase
- [x] Upload server action publishes uploaded models immediately
- [x] Upload server action stores optional lightweight 3D preview paths
- [x] Upload server action rejects unsupported files before storage writes
- [x] Upload server action rejects unsupported cover and preview files before storage writes
- [x] Upload server action rejects guests, accounts without `can_upload`, and missing profiles before storage writes
- [x] Upload server action stops without writes when the upload permission query fails
- [x] Upload server action removes stored source, preview, and cover files when metadata save fails

## Profile Settings (`profile-settings-form.spec.tsx`)

- [x] Saving public profile details invalidates cached designers data
- [x] The profile is shown as others will see it while it is being typed
- [x] Only a photo that is there can be removed, and the focus goes to the button that uploads another
- [x] A server that cannot be reached is reported, for the texts and for the photo alike

## Owned Model Management (`model-management-action.spec.ts`, `model-management-utils.spec.ts`, `model-management-ui.spec.tsx`, `profile-uploads.spec.tsx`)

- [x] Reads only validated own editor fields with explicit model/creator filters
- [x] Rejects invalid UUIDs, extra fields, missing deletion confirmation, guests and Auth failures
- [x] Saves the strict metadata whitelist and maps archive/publication to explicit RPC intent
- [x] Validates generated RPC responses, target identity, result codes and bounded unique path arrays
- [x] Rejects foreign, traversal, nested, encoded and malformed cleanup paths before any Storage call
- [x] Starts durable deletion before cleanup and finalizes only after both Storage calls succeed
- [x] Handles empty/partial batches, both bucket failures and pending/remaining-object responses without false success
- [x] Uses one deadline across Auth/RPC/Storage and prevents late responses from starting further writes
- [x] Preserves actual Next.js control-flow errors, invalidates existing route patterns and clears request timers
- [x] Validates the own-model list/profile/category boundary, exact counts, stable bounded pages, clamping and one retry after a concurrent range/count change
- [x] Separates list errors/timeouts, genuine empty accounts and unavailable categories without inventing private fields, counts or file sizes
- [x] Renders the actual uploads page, existing upload form, localized own rows, pagination and login/clamped-page redirects
- [x] Loads current editor values, validates metadata and saves only the whitelist through the real form, select and server action
- [x] Preserves unsaved values after failure, retries editor reads and ignores late responses after close/reopen
- [x] Archives/publishes with server confirmation, respects revoked publication permission and prevents duplicate pending writes
- [x] Requires explicit deletion confirmation, focuses Cancel, supports Escape cancellation and keeps pending deletion non-cancellable
- [x] Hands the focus to the list when a deleted model takes its buttons away, the last one included
- [x] Keeps both lists and an open edit when a later account check fails
- [x] Does not ask for models from an account that cannot upload them
- [x] Retries incomplete file cleanup without edit/publication controls or false success; requires a reread when the mutation and reconciliation are both unconfirmed
- [x] Invalidates existing client data, refreshes server data, displays actual UA/EN toasts and ignores another session's results
- [x] Closes private editor/confirmation UI and hides old list rows after an account change; does not reuse old session state on return

Shared Supabase/Next boundary fixtures and the missing jsdom `scrollIntoView` polyfill live in `unit/mocks/model-management.ts`. Tests use real React Query, React Hook Form, Zod, translations, Radix/shared UI and Sonner; no real network or server-action/component mocks. The async uploads page is invoked directly, not through Next.js HTTP. Real SQL roles, access rules, immutable service fields, publication, pending-state protection, cleanup batching, favorites/history behavior and quota preservation have separate rollback-based coverage in `supabase/tests/database/model_management.test.sql`. The one-off actual-file SDK diagnostic is not a unit/E2E test. HTTP/cookies, RSC refresh rendering, real focus/keyboard flow and visual/mobile checks remain deferred to final browser QA.

## Model Download Server Action (`model-download-action.spec.ts`)

- [x] Authenticates the caller and validates profile/model/file data against the verified database shape
- [x] Rejects guests, insufficient plans, unpublished models, forged IDs, foreign paths, and unsupported buckets/providers before signing
- [x] Selects the primary source deterministically or scopes an explicit file ID to the requested model
- [x] Prepares a 60-second attachment URL before invoking the user-bound quota RPC
- [x] Encodes the original filename without overwriting the signed token
- [x] Rejects malformed, foreign-origin, or unexpected-path signing responses without recording quota
- [x] Does not call the quota RPC on signing failures, including the Storage `400` / `statusCode: "404"` missing-object response
- [x] Does not return the prepared URL on quota denial, RPC errors, or unrecognized statuses
- [x] Bounds the action to ten seconds for stalled Auth, profile/model/file reads, signing, and RPC; clears its timer on completion
- [x] Uses shared network/client-boundary mocks in `unit/mocks/model-download.ts`; no real network is used by this spec

The live Storage/RPC diagnostic is separate from these unit tests. Next.js cookies, HTTP Server Action handling, and Download buttons still need browser coverage at final MVP QA; the dev server remains stopped by the user's choice.

## Model Download UI (`model-download-button.spec.tsx`)

- [x] Starts the attachment only after action success and removes the temporary link
- [x] Invalidates the existing catalog/designer caches and refreshes server data without touching unrelated query data
- [x] Prevents duplicate pending requests and allows another attempt afterward
- [x] Passes explicit file IDs and names the file even when the label is hidden
- [x] Says on the button itself what will be downloaded, where it is given the details
- [x] A small button says its state in a word or two: "Preparing…", or the day of the new month with the month shortened
- [x] Shows every typed action error and rejected-action failures without downloading or refreshing
- [x] Renders real EN/UA messages using the actual toast UI and query client
- [x] Leads a guest to the login and back, a lower plan and a used up limit to the plans; the month is the database's one, in UTC
- [x] Tells a member what is left, gives the last free place, and says that the same model can be repeated this month, even with the limit used up
- [x] After a download the toast says what is left and leads to the library; after a refusal it leads to the login or the plans, and the button learns why
- [x] Promises nothing while the month cannot be read, and downloads all the same

The member's month comes from the in-memory database of `unit/mocks/database.ts`.

## Public Model Files (`model-files.spec.tsx`)

- [x] Checks publication and model identity before scoped administrative access
- [x] Selects and returns only validated public summary fields, stripping unexpected private metadata
- [x] Uses stable ordering and a bounded file list; malformed, oversized and failed reads return a recoverable failure
- [x] Aborts slow metadata reads after ten seconds
- [x] Renders actual filenames, formats, localized sizes, primary flags and specific-file download controls
- [x] Says that several formats count as one download, and only when there are several
- [x] Separates empty and error states without fictional formats or raw database errors

The metadata reader and async `ModelFiles` are invoked directly in these tests with controlled Supabase and Next.js runtime boundaries. This does not verify streaming, hydration or real browser file transfer.

## Profile Overview (`profile-overview.spec.tsx`)

- [x] Authenticates the current user and calls the parameterless statistics RPC with a bounded request
- [x] Validates the generated response contract, safe counts and profile identity; strips unexpected private fields
- [x] Separates a missing/expired session from service outages and missing profile data without fabricated defaults
- [x] Handles rejected requests and a shared ten-second deadline for client creation, Auth and RPC; clears timers
- [x] Preserves real Next.js control-flow errors rather than converting them to profile failures
- [x] Renders actual Free/Pro/Max plan labels, usage, remaining quota, published uploads and favorites
- [x] The counts of models and favorites lead to the lists behind them
- [x] Supports zero usage, lowered/zero limits, UA number formatting, localized login redirects and invalid locales
- [x] Shows recoverable generic/timeout states and locale-aware library/retry links without fixed Free/zero placeholders

The async page is invoked directly with the real action, schemas, translation messages and shared UI. These tests do not validate Next.js HTTP cookies, browser retry navigation or visual layout; those remain for final MVP QA.

## Profile Library (`profile-library-action.spec.ts`, `profile-library.spec.tsx`)

- [x] Authenticates before calling the session-bound pagination RPC, validating the generated contract and public summaries
- [x] Normalizes invalid URL parameters, passes tab/page only and accepts the clamped last page
- [x] Rejects wrong-user, wrong-tab, malformed, duplicated, oversized and inconsistent count/page responses
- [x] Resolves cover/avatar paths and strips unexpected private fields from nested data
- [x] Reads what the quick view shows for the models of the page, and opens without it when that fails or does not end
- [x] Separates guests, service failures, valid empty accounts and timeouts; preserves Next.js control-flow errors
- [x] Uses one ten-second deadline across client creation, Auth and RPC, clearing timers on completion
- [x] Renders full counts, real model/designer cards, locale-aware links and Ukrainian numbers
- [x] Navigates pages through the real pagination component, preserves URL state and resets the page on tab change
- [x] Restores active section/page from changed server props and supports keyboard tab activation
- [x] Renders distinct empty/error/timeout states and localized retry links without fabricated counts
- [x] A designer opened from «Підписки» gets the way back to the same page of it

These specs use shared Supabase/Next boundary fixtures in `unit/mocks/profile-library.ts`, real React Query/providers, schemas, translations and shared UI. They do not verify actual browser history, HTTP cookies, navigation pending timing or visual layout. Favorite/follow synchronization has separate unit coverage below; its real app flows remain for final MVP QA. Database grouping, isolation and stable pagination have separate real-role coverage in `supabase/tests/database/profile_library_pagination.test.sql`.

## Favorites And Follows

### Queries (`favorites-queries.spec.ts`)

- [x] Validates real UUID/row contracts and checks live ownership before private reads/writes
- [x] Separates guests, service outages, stale identities, missing targets and invalid requests without exposing raw errors
- [x] Reads more than 1000 IDs through ordered bounded batches, including short nonempty server pages
- [x] Rejects invalid/duplicate/backward IDs, oversized responses and later-page failures rather than partial lists
- [x] Uses owner-scoped idempotent adds/removes and blocks self-follow
- [x] Supports cancellation, shared ten-second Auth/read/write deadlines, late Auth responses and timer cleanup

### Controls (`favorite-buttons.spec.tsx`)

- [x] Leads guests to the login and back to the page, hides self-follow and renders actual saved states
- [x] Waits in its place until it is known who is here, without a mismatch on a page that is streamed in late
- [x] Says in words what a click will do where a label is asked for, and is a bare icon elsewhere
- [x] Adds/removes favorites and follows, refreshes server data and preserves unrelated caches
- [x] Prevents duplicate writes across two cards and waits for confirmation before changing selection
- [x] Renders real UA/EN toast failures, safe timeout copy and recoverable read-error controls
- [x] Rechecks identity before writes and when retrying stale-owner reads
- [x] Prevents parent card navigation for save and retry clicks

### The Header's List (`favorites-menu.spec.tsx`)

- [x] Counts the member's published favorites, lists the latest five and leads to all of them
- [x] A model that is taken out stays in its place until the list is closed, and its heart puts it back
- [x] A heart pressed on the page changes the count and the list
- [x] Without favorites it says how to save a model, and a failed read offers to try again

### Session Synchronization (`favorites-session.spec.tsx`)

- [x] Registers one listener in the real QueryProvider and unsubscribes on unmount
- [x] Clears/cancels previous users' private data while preserving public catalog queries
- [x] Handles sign-out and ignores same-user token events without repeated refreshes
- [x] Rejects late Auth/list/mutation results from a previous account
- [x] Re-reads actual state after switching away and back instead of applying an old click
- [x] Revalidates server-action login/logout on pathname changes without a browser auth event
- [x] Keeps SDK Auth calls outside the auth-state callback

Shared SDK/router recorders and deterministic fixtures live in `unit/mocks/favorites.ts`. These specs use the real QueryClient, providers, React, schemas, messages, buttons and toast UI, not mocks of those libraries. Browser cookies, real cross-tab delivery, RSC refresh rendering and full library flows still require final MVP QA. The local SQL rollback diagnostic for INSERT ON CONFLICT DO NOTHING/repeated DELETE is separate, not an additional CI test.

## Marketplace Plan Constants

- [x] Plan keys stay aligned with the product tiers: `free`, `pro`, `max`
- [x] Plan badge color maps cover every known plan key

## Coverage Map

| Area                        | Source                                                                          | Spec                               | Status        |
| --------------------------- | ------------------------------------------------------------------------------- | ---------------------------------- | ------------- |
| Sign-in forms               | `src/app/[locale]/(auth)/components`                                            | `auth-forms.spec.tsx`              | `[x] Covered` |
| Way back after signing in   | `src/business/utils/returnPath.ts` and the auth actions                         | `return-path.spec.ts`              | `[x] Covered` |
| Session proxy               | `src/proxy.ts` and `src/business/utils/supabase/proxy.ts`                       | `session-proxy.spec.ts`            | `[x] Covered` |
| Catalog UI shell            | `src/app/[locale]/(main-pages)/catalog/components/CatalogShell`                 | `catalog-shell.spec.tsx`           | `[x] Covered` |
| Catalog data                | `src/app/[locale]/(main-pages)/catalog/actions.ts`                              | `catalog-actions.spec.ts`          | `[x] Covered` |
| Search                      | `src/business/utils/modelSearch.ts`                                             | `model-search.spec.ts`             | `[x] Covered` |
| Search in the header        | `src/business/components/SiteSearch`                                            | `site-search.spec.tsx`             | `[x] Covered` |
| Catalog filters             | `src/business/utils/catalogFilters.ts`                                          | `catalog-filters-utils.spec.ts`    | `[x] Covered` |
| Category names              | `src/business/utils/categories.ts`                                              | `category-utils.spec.ts`           | `[x] Covered` |
| Plural forms                | `src/business/utils/pluralForm.ts`                                              | `plural-form.spec.ts`              | `[x] Covered` |
| Class merging               | `src/shared/utils/cn.ts`                                                        | `cn.spec.ts`                       | `[x] Covered` |
| Designers actions           | `src/app/[locale]/(main-pages)/designers/actions.ts`                            | `designers-action.spec.ts`         | `[x] Covered` |
| Designers UI shell          | `src/app/[locale]/(main-pages)/designers/components/DesignersShell`             | `designers-shell.spec.tsx`         | `[x] Covered` |
| Designer's page             | `src/app/[locale]/(main-pages)/designers/[username]`                            | `designer-page.spec.tsx`           | `[x] Covered` |
| Featured models copy        | `messages/ua.json`                                                              | `featured-models-copy.spec.ts`     | `[x] Covered` |
| Home page                   | `src/business/components/Hero` and the other sections of the home page          | `home-page.spec.tsx`               | `[x] Covered` |
| Frames of the live scenes   | `src/business/utils/frameLoop.ts`                                               | `frame-loop.spec.ts`               | `[x] Covered` |
| Room of the home page       | `src/business/hooks/useLiveScene.ts` and `src/business/utils/scene`             | `hero-scene.spec.tsx`              | `[x] Covered` |
| Lamp of the room            | `src/business/utils/scene/lampLight.ts`                                         | `lamp-light.spec.ts`               | `[x] Covered` |
| Living backgrounds          | `src/business/utils/{dots,cubes,hops,box}`, `LiveRegion`, `useMotion`           | `living-backgrounds.spec.tsx`      | `[x] Covered` |
| Layout of the scenes        | `src/business/utils/{scene,cubes,stage}` and `downloadMarks.ts`                 | `scene-layout.spec.ts`             | `[x] Covered` |
| Preview in the search       | `src/business/components/SiteSearch/SearchPreview.tsx`                          | `search-preview.spec.tsx`          | `[x] Covered` |
| Model files in the browser  | `src/business/utils/stage/readModelFile.ts`                                     | `read-model-file.spec.ts`          | `[x] Covered` |
| Title from a file name      | `src/business/utils/titleFromFileName.ts`                                       | `title-from-file-name.spec.ts`     | `[x] Covered` |
| Editor in 3D                | `src/business/hooks/usePublicationModel.ts` and the editor's stage and camera   | `model-publication-stage.spec.tsx` | `[x] Covered` |
| Models in 3D                | `src/business/utils/stage`                                                      | `model-stage.spec.ts`              | `[x] Covered` |
| 3D without a graphics card  | `src/business/utils/stage/graphics.ts`                                          | `no-graphics-card.spec.ts`         | `[x] Covered` |
| Wireframe of a model        | `src/business/utils/stage/addWires.ts`                                          | `add-wires.spec.ts`                | `[x] Covered` |
| 3D viewer and live covers   | `src/business/components/ModelViewer` and `ModelCover`                          | `model-viewer.spec.tsx`            | `[x] Covered` |
| Quick view                  | `src/business/components/QuickView` and `ModelMedia`                            | `quick-view.spec.tsx`              | `[x] Covered` |
| Missing data                | `src/business/utils/loadOrNull.ts`                                              | `load-or-null.spec.ts`             | `[x] Covered` |
| Model page                  | `src/app/[locale]/(main-pages)/catalog/[slug]`                                  | `model-page.spec.tsx`              | `[x] Covered` |
| Model texts                 | `src/business/utils/formatFileSize.ts` and `localizedModelText.ts`              | `model-text.spec.ts`               | `[x] Covered` |
| Designer seed data          | `scripts/post-seed-designers.mjs`                                               | `designer-seed.spec.ts`            | `[x] Covered` |
| Demo seed data              | `scripts/post-seed-demo-files.mjs`, `supabase/seeds/02_models.sql`              | `demo-seed.spec.ts`                | `[x] Covered` |
| Main pages layout           | `src/app/[locale]/(main-pages)/layout.tsx`                                      | `main-pages-layout.spec.tsx`       | `[x] Covered` |
| Header and its mobile menu  | `src/business/components/Header`                                                | `header.spec.tsx`                  | `[x] Covered` |
| Account menu                | `src/business/components/Header/AccountMenu.tsx` and `AccountPanel.tsx`         | `account-menu.spec.tsx`            | `[x] Covered` |
| Error pages                 | `src/app/[locale]/(main-pages)/error.tsx`, a model's and a designer's 404       | `error-page.spec.tsx`              | `[x] Covered` |
| Avatar initials             | `src/business/utils/avatar.ts`                                                  | `avatar.spec.ts`                   | `[x] Covered` |
| Models pagination           | `src/business/components/ModelsPagination`                                      | `models-pagination.spec.tsx`       | `[x] Covered` |
| Plan constants              | `src/business/constants/plans.ts`                                               | `plan-constants.spec.ts`           | `[x] Covered` |
| Model upload helpers        | `src/business/utils/modelUpload.ts`                                             | `model-upload-utils.spec.ts`       | `[x] Covered` |
| Model upload schema         | `src/business/schemas/modelUpload.ts`                                           | `model-upload-schema.spec.ts`      | `[x] Covered` |
| Model upload action         | `src/app/[locale]/(main-pages)/profile/uploads/actions.ts`                      | `model-upload-action.spec.ts`      | `[x] Covered` |
| Model management actions    | `src/app/[locale]/(main-pages)/profile/uploads/management-actions.ts`           | `model-management-action.spec.ts`  | `[x] Covered` |
| Model management boundaries | `src/business/schemas/modelManagement.ts` and `utils/modelManagement.ts`        | `model-management-utils.spec.ts`   | `[x] Covered` |
| Model management UI         | `src/business/hooks/useModelManagement.ts` and uploads controls                 | `model-management-ui.spec.tsx`     | `[x] Covered` |
| Profile uploads page        | `src/app/[locale]/(main-pages)/profile/uploads/page.tsx`                        | `profile-uploads.spec.tsx`         | `[x] Covered` |
| Model download action       | `src/app/[locale]/(main-pages)/catalog/download-actions.ts`                     | `model-download-action.spec.ts`    | `[x] Covered` |
| Model download UI           | `src/business/components/DownloadModelButton`                                   | `model-download-button.spec.tsx`   | `[x] Covered` |
| Public model files          | `src/business/utils/supabase/modelFiles.ts` and the model page's `ModelFiles`   | `model-files.spec.tsx`             | `[x] Covered` |
| Profile settings form       | `src/app/[locale]/(main-pages)/profile/settings/components/ProfileSettingsForm` | `profile-settings-form.spec.tsx`   | `[x] Covered` |
| Profile sidebar             | `src/app/[locale]/(main-pages)/profile/components/ProfileSidebar`               | `profile-sidebar.spec.tsx`         | `[x] Covered` |
| Profile overview            | `src/app/[locale]/(main-pages)/profile/actions.ts` and `page.tsx`               | `profile-overview.spec.tsx`        | `[x] Covered` |
| Profile library action      | `src/app/[locale]/(main-pages)/profile/library/actions.ts`                      | `profile-library-action.spec.ts`   | `[x] Covered` |
| Profile library UI/page     | `src/app/[locale]/(main-pages)/profile/library`                                 | `profile-library.spec.tsx`         | `[x] Covered` |
| Favorite/follow queries     | `src/business/queries/favorites.ts`                                             | `favorites-queries.spec.ts`        | `[x] Covered` |
| Favorite/follow controls    | `src/business/hooks/useFavorites.ts` and shared buttons                         | `favorite-buttons.spec.tsx`        | `[x] Covered` |
| Favorites in the header     | `src/business/components/Header/FavoritesMenu.tsx`                              | `favorites-menu.spec.tsx`          | `[x] Covered` |
| Favorite session sync       | `src/business/hooks/useFavoritesSession.ts` and `QueryProvider`                 | `favorites-session.spec.tsx`       | `[x] Covered` |

## Known Gaps

- [ ] No shared utility coverage yet
- [ ] Most async server components should remain primarily in e2e coverage

## Authoring Notes

- Prefer public behavior over implementation details.
- Keep reusable mocks in `unit/mocks` instead of redefining them inside each spec.
- Mock app/runtime boundaries only when the real dependency cannot run deterministically in jsdom, such as Supabase clients, Next runtime hooks, or missing browser APIs.
- Do not mock Vitest, React Testing Library, React, or browser/library behavior that jsdom can exercise directly; use the real implementation instead.
- Use `unit/fixtures` as the single import surface for shared Vitest and Testing Library helpers.
- Keep this file updated whenever a new spec is added, removed, or broadened.
