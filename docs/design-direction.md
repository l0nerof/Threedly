# Design Direction: «Глина» (Clay)

In December 2026 the owner approved «Глина» as Threedly's visual direction and asked for the site to be redesigned in it. This is the requested redesign that `AGENTS.md` refers to: it moves the existing UI to «Глина» page by page. Everything else in `AGENTS.md` still applies.

## Character

A model-maker's workshop: cream drafting paper, navy ink and four buckets of coloured clay (red, blue, yellow, green). Surfaces are soft and tactile. Controls puff up, press in and spring back. Colour comes from flat clay tones, never from colour gradients or glows; only living clay is shaded, within its own tone.

## Reference

The approved prototype lives on the `prototype/redesign` branch, not on `main`. Run that branch and open `/ua/prototype?v=2` to see it. Its theme is under `src/app/[locale]/prototype/_proto/themes/clay/`. The second direction there, «Вʼюпорт» (`?v=1`), is kept as a fallback in case «Глина» does not work out.

## Palettes

Tokens live in `src/app/[locale]/globals.css`: the light theme is the «Ретро» palette, the dark theme (`.dark`) is «Кольорова».

| Token                      | Ретро (light) | Кольорова (dark) |
| -------------------------- | ------------- | ---------------- |
| `background`               | `#f7efd7`     | `#25221f`        |
| `surface`, `card`          | `#fcf8e9`     | `#312e29`        |
| `foreground` (ink)         | `#15274d`     | `#f4edd7`        |
| `muted-foreground`         | `#46587a`     | `#bfbab1`        |
| `primary` (clay red fill)  | `#c93126`     | `#c93126`        |
| `text-primary` (red text)  | `#ba2c22`     | `#f18a76`        |
| `muted` (pressed-in wells) | `#eee1c3`     | `#1a1815`        |

- `bg-primary` is the same clay red in both themes, with cream text on it. `text-primary` resolves to `--primary-text` instead (through `--text-color-primary`), a red that keeps WCAG AA contrast on the page in both themes.
- Borders and input outlines are translucent ink, so they sit right on any surface.
- Focus rings use the ink colour, not the red.
- Plan badges use the clay tones with ink text (cream text in dark). A card's format badge is a quiet `muted` one, so that only the plans are told apart by colour.
- `tone-red`, `tone-blue`, `tone-yellow` and `tone-green` are pale clays (deep ones in dark) that take the same text. Avatars without a picture show initials on one of them, picked by the username. `logo-tile` is the navy tile behind the logo's pyramid.

## Type

- SN Pro (`font-sans`) sets all text and is the only font the pages load. The owner chose it for its plain, restrained look; Unbounded, tried first for headings, felt futuristic.
- Headings are SN Pro at weight 800. `h1` and `h2` get the weight, tracking and word spacing from the base layer in `globals.css`, so a page sets only their size. Card, dialog and sheet titles are `font-extrabold` too.
- SN Pro loads through `next/font/google` with the `cyrillic` subset. Next has no fallback metrics for it, so `globals.css` sizes an Arial stand-in (`SN Pro Fallback`) by hand.

## Shape, Depth and Motion

- Buttons, chips and segmented controls are pills. Fields and menus use `rounded-2xl`, cards `rounded-3xl` (model cards `rounded-4xl` from `sm`). A person's avatar is a hand-rolled pebble (`rounded-blob`).
- Shadows are soft and tinted with the ink colour (`shadow-sm` to `shadow-2xl`).
- Clay relief comes from inset shadows: `inset-shadow-puff` (raised), `inset-shadow-pressed` (pressed in), `inset-shadow-lip` with `shadow-glow` for the red button.
- `ease-spring` is the spring for presses and lifts. Motion follows `prefers-reduced-motion`.
- Touch targets are at least 44px. Compact `sm` controls grow to 44px on coarse pointers.

## Header, Menus and Footer

- The header is one clay bar that floats over every main page. `<html>` has a matching scroll padding, so anchors and focused fields stop below it.
- From `lg` the bar holds the navigation, and «Категорії» opens a panel as wide as the bar with every category group and its featured categories. Below `lg` a burger opens one card over its corner with the account, the same links, the theme and the language.
- The search of the whole site is a field from `xl` and an icon below. It opens with Ctrl+K, ⌘K or "/" too, over any page, and stands at the top of the screen. The focus stays in the field: the arrows choose a result, Enter opens it or, without a choice, all the results in the catalog.
- Before anything is typed the search offers the fullest categories and the most downloaded models. Where nothing is found it leads on to the categories.
- A category group keeps the same clay ball in both menus and in the catalog (`CATEGORY_GROUP_CLAYS`, `CLAY_TONES`).
- Guests see login, signup and the two switches, creators «Додати модель», and members their avatar. Behind it is everything of their own: the profile with the plan, what is left of the month's downloads, the library, their models, the settings, the way out, the theme and the language. The burger's card has the same.
- Signing out leaves a public page open for the guest. The editor's menu has no way out of the account, because what is not saved would be lost without a question.
- Members have a heart with a count in the bar. It opens the five models that they saved last, and the hearts there take a model out and put it back.
- What needs an account is shown to guests too: hearts, «Підписатися» and the download lead to the login and from there back to the page.
- The footer is a quiet slab: logo, copyright, legal links. The theme and language switches live only in the header and its menus.

## Error Pages

- An unknown address shows "404" rolled out of clay coils, whose ring hops. A page that failed shows a clay exclamation mark that rocks, says that it did not load and offers to try again.
- Both keep the header and the footer. The figures are SVG and CSS, hidden from screen readers, and stand still under reduced motion.

## Catalog and Model Card

- A model card is one clay slab and one link: the link in its title covers the card, and the heart and the buttons lie above it. The plan is a slightly turned sticker on the picture.
- The picture stands in a well. The well is neutral in the light theme. In the dark one it takes a clay tone picked by the model's slug (`pickClay`), so a model keeps its colour on every page.
- The catalog has no sidebar at any width: a title, the search, the category groups as chips, the filters that are on, then the models. A single picked group or category names the page.
- Chips act at once. The drawer behind «Фільтри» waits for its red button, which says how many models the picks leave.
- Members on Free and Pro have one more pill, «Доступні на моєму плані Pro», which leaves in the list what they can download. It stands beside «Фільтри» from `lg`, where it acts at once, and among the plans in the drawer at every width. All it does is pick those plans, so the address and the filters that are on stay the usual ones.
- Groups and categories without published models are not offered, unless the address already picks them.
- Under a mouse that stays on a card, its model comes alive in the place of the cover and turns after the pointer (`ModelCover`).
- «Прев’ю» on a card opens the model over the list (`QuickView`): in 3D where it has a preview file, with its facts, its designer, the same download button and heart as on its page, and the way to that page. The address stays, and closing it leads back to the same card. A toast lies over it and can be pressed without closing it.
- An empty or failed list shows a clay figure, says what happened and offers a way on. When the pressed control goes away with its filter or message, the focus moves to the list.

## Designers

- The list is built from the same parts as the catalog (`src/business/components/ListPage`), so the search, the chips, the drawer, the order and the pages work alike in both.
- A designer card shows what the person makes: how many models they have published and the covers of the three most downloaded. The whole card leads to their page, and «Підписатися» lies above it.
- The cards stand on neutral clay. A designer's own tone, picked by the username, is on their avatar and on the slab at the top of their page, where the avatar breathes.
- The page shows every model of the designer, the newest first. It leads back to the list, or to the catalog, the model or the library that it was opened from.
- Only people who may publish have a page. Any other username is a 404 that leads to the list, and the profile offers «Публічний профіль» only to those who have one.

## Model Page

- The breadcrumbs lead to the whole catalog and to the model's category. The model stands large in the same well as on its card. The files lie under it; the designer, the download button and the facts stand beside it.
- A model with a preview file stands there in 3D (`ModelViewer`): it turns by itself until it is stopped, follows a drag, shows itself as a render, as clay and as wires, and tells its size. The cover holds its place until it loads, and keeps it without WebGL. Where the viewer is small, the model stands clear of its buttons, and a finger does the turning.
- The red button says what it downloads («Завантажити GLB · 1,8 МБ»), and the note under it says how many downloads are left this month. Whoever cannot have the model gets the way to it instead: a guest «Увійти й завантажити», a lower plan or a used up limit «Переглянути плани» with the reason, down to the day when the limit starts anew. A model that was downloaded this month offers to do it again for free. On cards the same button says it in a word or two: «Ще раз», «План Pro», «З 1 січня».
- A download is answered by a toast that says what is left and leads to the library.
- The facts are clay labels stuck on a little crooked, in one tone per model. What is not known has no label.
- Nothing hides behind tabs: every file is listed, with a button of its own.
- Up to four other models of the category follow. Without any, or when they cannot be read, there is no such section.
- A missing model has its own 404, which leads to the catalog first. A failed read shows the error page instead, so an outage never looks like a removed model.
- The preview in the model editor is built from the same parts, so creators see the page as it will be.

## Home Page

- Living clay takes the place of the WebGL colour bends. A mass of it breathes behind the turntable, leans towards the mouse and gives under every new figure, and pebbles float around it. The pointer moves the clay only here. The workshop in the call to creators is a plain loop, by the owner's choice: a heap of pebbles builds a sofa, a chair, a table and a lamp in turn.
- The turntable shows a figure of the category picked under it. The page opens with a picture of the figure (`public/clay`), and the live one takes over unnoticed once it is on the screen and the browser has a moment. Without WebGL and under reduced motion the picture stays.
- Where there is no graphics card, 3D is drawn by the processor and must not make the page wait: it looks the same, with rougher edges, fewer pixels and a simpler shadow on the floor.
- The figures are sculpted in code (`src/business/utils/clay/figures.ts`), so there are no model files to load. After a change there or in the light of `turntable.ts`, run `npm run clay:render` and commit the new pictures. `CATEGORY_CLAYS` gives a category its clay and its figures; the tile of a category without them shows a heap of pebbles.
- Every number, category, model and designer on the page is real. A section with nothing to show, or whose data cannot be read, is not there; the search, the plans and the call to creators always are.
- The plans tell how many models each of them opens and how many a member can download in a month. Prices stay on the pricing page.
- Clay that never stops by itself has a pause button by it. Off the screen it stands still, and under reduced motion every pebble is in its place and the workshop shows a finished figure.
- Sections land softly as they scroll into view. Until then they stand a little lower but in full sight, so nothing waits for its animation.
- The breathing repaints large soft shadows. Keep it in steps (`--animate-clay-breathe`): a smooth one repaints them on every frame.

## Pricing

- The page speaks of a working pace, so every plan has a clay metronome: the bigger the plan, the faster it ticks and the more pebbles hop to it (`PLAN_METRONOMES`). One button stops them all, and under reduced motion they stand still.
- From `lg` the plans line up row by row, whatever the lengths of their texts. The popular one has a red ring and the only red button.
- What moves without a stop moves as a box of its own (`Sheet` in `ClayArt`). Browsers hand the movement of a box to the compositor, while that of an SVG element keeps the main thread busy at every frame.

## Signing In and Up

- All five pages share one navy slab with the workshop from the home page at work, and its button that stops it. From `lg` the slab stands beside the form, below that it lies on top and the form covers its foot.
- A page has one title, one form and one link to the page that people look for when this one is not theirs. What is wrong with the whole form is said in a `ClayNote` above its button.
- The rule for a field stands under it, and an error takes its place. The fields are checked when the form is sent, and from then on while they are typed in. Not when a field is left: the error would come with the press that left it, and take the link or the button from under the mouse.

## Profile

- The member stands on a slab of their own clay, with their plan as a sticker. The sections follow it: a column beside the page from `lg`, a row of pills that scrolls sideways below that.
- The overview shows the month's downloads as pebbles on a tray (`QuotaTray`), and a taken one leaves its dent. A plan with more than 100 a month gets the numbers alone. The other counts lead to the lists behind them.
- The library shows the cards of the catalog and of the designers' list, and a designer opened from «Підписки» leads back there.
- «Мої моделі» lists drafts and models as rows of one kind (`UploadRow`): a picture, what it is, what to do with it. A published model leads to its page. What went wrong with a row is said under it. An account that cannot publish is told so, and is not asked for models.
- Messages that stay on the page are slips of clay (`ClayNote`): red for what failed, yellow for what to know, green for what is done. Toasts only report the result of a change.

## Model Editor

- A model goes to the catalog in four steps: the file, the details, the cover and the publication. They stand as pebbles on a groove and can go in any order. The editor has the page to itself, without the profile's sections.
- A GLB, glTF, FBX or OBJ stands in 3D as soon as it is chosen, before anything is sent. The creator sees what is in it (size, triangles, materials), turns it upright when the file does not tell its upper axis, and is told which files it points to and does not carry. Other formats are published without it.
- The model's file name offers a title, and the cover can be taken from the model itself. The camera's frame is the picture of the catalog's card with its clay rim, so it shows what the card will show. Its tools stand under it, because over it they would hide the foot of a tall model. Only the open step has a 3D stage.
- A saved file is brought back into 3D when it is asked for, because it may weigh 50 MB. Until then a heap of clay lies in its place, and a file that cannot be shown leaves a stone with a question mark there.
- In the dark theme the stage, the camera, the cover and the card beside them take one clay tone, picked by the file's name.
- By every step stand the box that saves, the catalog's card as it will look, and what is still missing. Each missing thing leads to its field, on whatever step it is.
- Nothing is saved by itself, and the editor says so. A saved draft opens at the first step that is not done yet. A check of the account that fails, as without a network, hides nothing that was typed or chosen.
- A file can be dropped on its place or on the file that it replaces. One that does not fit is refused there, with what does. A file dropped anywhere else on the page does nothing.
- Whatever would lose work asks first, and the buttons of the question name what they do («Залишити мій текст», «Відкрити збережену»), never «Так» or «Продовжити».

## Rollout

The whole redesign ships as one pull request. Each phase is its own commit (or a few) on that branch, and the pull request stays a draft until the last one is in.

1. Foundation: tokens, fonts, shadows and the shared primitives in `src/shared/components`. Page layouts stay as they are.
2. Header, footer, mobile menu and the error pages.
3. Catalog and the model card.
4. Model page.
5. Home page, with living clay backgrounds instead of the WebGL colour bends.
6. Designers and pricing. Designers get the shared avatar with its initials and tone.
7. Auth and profile pages. «Створити модель» there becomes «Додати модель», as in the header.

## Owner Decisions That Stay

The redesign changes how pages look, not these decisions from `docs/mvp-status.md`:

- Pricing and payment texts and CTAs stay unchanged.
- One cover per model for the beta. Only the demo's models have a preview file for the 3D view of the public pages: the editor shows a creator's model in 3D from the file itself, but the catalog cannot until the database and Storage can keep a preview.
