# Design Direction: «Вʼюпорт» (Viewport)

In December 2026 the owner asked for the redesign in two directions, «Глина» (branch `feat/glina-foundation`) and «Вʼюпорт», compared them and preferred «Вʼюпорт», which this document describes. This is the requested redesign that `AGENTS.md` refers to. Everything else in `AGENTS.md` still applies.

## Character

A 3D editor whose scene is the catalog. Shades of ink and mist, thin lines, figures in mono and one orange, the colour of a selection. The interface is precise and quiet; what is alive is the scene behind it, and it answers to the pointer.

What the owner asked for, and what every new page has to keep:

- No pure black or white, only shades.
- Nothing childish: no soft toys, pebbles, stickers or springs that bounce.
- No page on a single flat colour, and no two pages alike. Each one is another workspace of the editor, with a scene of its own.
- More to do with the pointer than to press buttons.
- What can be pressed is told from what cannot at a glance, in the dark theme too.
- Nothing that looks like a tool or a chart and does not say what it is for.

| Page                    | Its scene                                                             | What the pointer does                                       |
| ----------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------- |
| Home                    | A room of seven catalog models (`HeroScene`)                          | Picks a piece, moves it over the floor, turns the room      |
| Catalog                 | The open category's models in wires, a part rendered                  | Leads the rendered part (`RenderRegion`)                    |
| Model                   | The model on an endless grid (`ModelViewer`)                          | Turns it, moves the line between two looks                  |
| Designers               | A node graph of the first designers and their models                  | Drags the nodes, and the dots gather around it (`DotField`) |
| Designer                | Their newest models side by side (`DesignerStage`)                    | Picks and moves them                                        |
| Pricing                 | A cube that hops over a timeline, the faster the bigger the plan      | Moves the playhead (`HopTrack`)                             |
| Signing in and up       | A room that is being rendered, another one on each page               | Leads the rendered part                                     |
| Profile                 | The month's downloads as cubes; the way to the library as a scene     | Lifts the cubes (`LimitCubes`), leads the rendered part     |
| Library                 | None: the covers of the member's own models are the view              | Brings a cover to life (`ModelCover`)                       |
| My models               | The box of the next model (`BoundingBox`)                             | Turns the box                                               |
| Settings                | The dots of the designers' page behind the profile (`DotField`)       | Gathers the dots                                            |
| Model editor            | The file that is being published, in 3D (`SourceStage`)               | Turns it, frames the cover                                  |
| Missing page, a failure | The box of a model that is not there, whole or broken (`BoundingBox`) | Turns the box, and its broken edges get together near it    |

## Reference

The prototype lives on the `prototype/redesign` branch, not on `main`: run it and open `/ua/prototype?v=1`.

## Palettes

Tokens live in `src/app/[locale]/globals.css`.

| Token                           | Mist (light) | Ink (dark) |
| ------------------------------- | ------------ | ---------- |
| `background`                    | `#ebeff3`    | `#0a1117`  |
| `surface`, `card`               | `#f8fafd`    | `#131a21`  |
| `surface-elevated`              | `#fcfdff`    | `#1a2229`  |
| `control` (what can be pressed) | `#fdfeff`    | `#272f38`  |
| `control-hover`                 | `#e3e8ed`    | `#39434c`  |
| `field` (what is typed in)      | `#fafcfd`    | `#080e14`  |
| `stage` (behind a model)        | `#d8dde3`    | `#161d24`  |
| `stage-light` (the light on it) | `#eef1f5`    | `#272f37`  |
| `foreground`                    | `#181c20`    | `#e9edf1`  |
| `muted-foreground`              | `#53595f`    | `#a8b0b7`  |
| `primary` (selection orange)    | `#ff6a2b`    | `#ff7a3d`  |
| `text-primary` (orange text)    | `#a83a08`    | `#ff9a6b`  |

- The shades are cold because most furniture is warm: wood, leather and linen stand out on them, and so does the orange.
- What stands in 3D or on a cover has `bg-studio` behind it, the backdrop of a photo studio: `stage-light` behind the thing itself fades into `stage`. The light stays within one shade. There are no coloured gradients and no glows.
- Orange fills the main action of a screen and marks what is picked: the outline of a model with the button in its tag, a frame, a playhead, the open item of a menu.
- `text-primary` resolves to `--primary-text`, an orange that keeps WCAG AA contrast on the page in both themes.
- Colour that means something comes from the axes of a 3D editor: X red, Y green, Z blue (`axis-x`, `axis-y`, `axis-z`). The plan badges are the same three.
- `stage` tokens dress what is drawn in 3D and on canvas: the wires, the grid, the plain clay look, the cubes. A drawing reads them from the page, so it changes with the theme.

## What Can Be Pressed

- A button, a select and the pressed part of a switch have the `control` fill and a thin edge: they are raised over what is around them, and turn to `control-hover` under the pointer. The main action of a screen is orange.
- A text field is sunken: it has the `field` fill and a shade along its upper edge, and does not change under the pointer.
- A label, as a plan or a format, has neither a border nor a shadow, and nothing happens to it under the pointer.
- A card that leads somewhere gets lighter under the pointer, and its border gets stronger.
- Under the pointer is not yet picked: a row of a menu or a part of a switch gets a weaker fill there than the one that is open. A tool that is on is orange.

## Type

- Geist sets the text and Geist Mono the figures: sizes, counts, prices' units, file names, formats. Both load through `next/font/google` with the `cyrillic` subset.
- Weights stay between 400 and 600. `h1` and `h2` take theirs from the base layer in `globals.css`, so a page sets only their size.
- Sentence case everywhere.

## Shape, Depth and Motion

- Lines, not shadows, divide the page. Shadows are for what floats: menus, dialogs, a dragged node.
- What is inside is less round than what holds it: controls `rounded-lg`, menus `rounded-xl` with `rounded-md` items, cards and dialogs `rounded-2xl`.
- The bar of the header, the panels of the catalog, of a model and of the profile stand edge to edge, as in an editor. Cards are for things that lead somewhere.
- A thing that is picked shows an orange frame or `selection-corners`.
- `ease-spring` is quick at first and settles without a bounce.
- Touch targets are at least 44px. Compact controls grow to 44px on coarse pointers.

## Living Backgrounds

- Everything that moves by itself has one switch (`MotionButton`), and it works for the whole site and is remembered on the device (`src/business/utils/motion.ts`). It says «Зупинити рух фонів». What answers to the pointer goes on.
- Under `prefers-reduced-motion` nothing moves by itself and the switch is not there.
- What is off the screen stands still. No drawing asks for frames that change nothing.
- A picture holds the place until the live scene is there, and stays without WebGL. No text or link waits for a scene.
- Where there is no graphics card, a scene is drawn by the processor and must not make the page wait: it looks the same, with rougher edges, fewer pixels and a simpler shadow on the floor, and the room is rendered at once and without the light of its lamp. Nothing glides there: a model that is turned, moved or shown in another look is there in the next frame.
- A scene is hidden from screen readers. Everything in it is also said by the page, and what can be picked in the home page's room has buttons under it.
- On a touch screen a finger that goes up or down scrolls the page.
- The pictures of `public/scenes` are taken by `npm run scenes:render` from `scripts/scenes.mjs`, each rendered and in wires. A category without its own row (`CATEGORY_SCENES`) shows the row of the whole catalog.

## Header, Menus and Footer

- The header is one bar along the top of every main page. From `lg` it holds the navigation, and «Категорії» opens a panel with every category group and its featured categories. Below `lg` a burger opens a panel over the page with the account, the same links, the theme and the language.
- The search of the whole site is a field in the middle of the bar from `xl`, up to 45rem wide, and an icon below. It opens with Ctrl+K, ⌘K or "/" too, over any page. The focus stays in the field: the arrows choose a result, Enter opens it or, without a choice, all the results in the catalog. From `lg` the chosen model turns in 3D beside the list, and a category shows its scene.
- Before anything is typed the search offers the fullest categories and the most downloaded models. Where nothing is found it leads on to the categories.
- Guests see login, signup and the two switches, creators «Додати модель», and members their avatar. Behind it is everything of their own: the profile with the plan, what is left of the month's downloads, the library, their models, the settings, the way out, the theme and the language.
- Signing out leaves a public page open for the guest. The editor's menu has no way out of the account, because what is not saved would be lost without a question.
- Members have a heart with a count in the bar. It opens the five models that they saved last, and the hearts there take a model out and put it back.
- What needs an account is shown to guests too: hearts, «Підписатися» and the download lead to the login and from there back to the page.

## Error Pages

- An unknown address shows the empty box of a model on the grid. A page that failed shows the same box with its edges apart, says that it did not load and offers to try again. An empty list shows the box too.

## Catalog and Model Card

- From `lg` the categories stand beside the list as the tree of a scene (`CatalogOutliner`), with the formats and the plans under them. A tick acts at once, and there is no button to apply them. The counts are totals of the catalog, not of the current filters.
- Below `lg` the same filters are chips and a drawer, whose button says how many models the picks leave.
- Members on Free and Pro have one more line, «Доступні на моєму плані Pro», which leaves in the list what they can download. All it does is pick those plans, so the address and the filters that are on stay the usual ones.
- A filter changes the address without asking the server for the page: only the list is read anew (`useUrlFilters`).
- A model card is one link: the link in its title covers the card, and the heart and the buttons lie above it. The grid follows the width of the list, so a list needs an `@container/list` around it. The catalog takes the whole width of a wide screen, with up to six cards in a row.
- Under a mouse that stays on a card, its model comes alive in the place of the cover and turns after the pointer (`ModelCover`).
- «Прев’ю» on a card opens the model over the list (`QuickView`) as a window of the editor: the model on its stage, and beside it the facts, the designer, the same download button and heart as on its page, and the way to that page. The address stays, and closing it leads back to the same card.
- An empty or failed list says what happened and offers a way on. When the pressed control goes away with its filter or message, the focus moves to the list.

## Designers

- The list is built from the same parts as the catalog (`src/business/components/ListPage`), so the search, the chips, the drawer, the order and the pages work alike in both.
- A designer card shows how many models they have published and the covers of the three most downloaded. The whole card leads to their page, and «Підписатися» lies above it.
- A designer whose models have no preview files has the dotted canvas of the list on their page in place of the 3D row.
- The page shows every model of the designer, the newest first. It leads back to the list, or to the catalog, the model or the library that it was opened from.
- Only people who may publish have a page. Any other username is a 404 that leads to the list, and the profile offers «Публічний профіль» only to those who have one.

## Model Page

- The model takes the left side from edge to edge and stays in sight while the facts beside it scroll: the designer, the download, the specifications, the files. Below `lg` they follow it.
- A model with a preview file stands there in 3D (`ModelViewer`): as a render, as clay or in wires, or in two of these looks with a line between them. It tells its size in centimetres, turns by itself until it is stopped and looks along an axis when its end is pressed. The cover holds its place until it loads, and keeps it without WebGL.
- The looks are for those who take a model to work: the wires show how it is built, before it is downloaded. Each one says so under the pointer. They are on this page and in the quick view, and not on the home page, whose visitors do not choose a mesh yet.
- The orange button says what it downloads («Завантажити GLB · 1,8 МБ»). The row of marks under it is the month, with the download that this model takes, and the note says the same in words. Whoever cannot have the model gets the way to it instead: a guest «Увійти й завантажити», a lower plan or a used up limit «Переглянути плани» with the reason, down to the day when the limit starts anew. A model that was downloaded this month offers to do it again for free. On cards the same button says it in a word or two: «Ще раз», «План Pro», «З 1 січня».
- A download is answered by a toast that says what is left and leads to the library.
- What is not known about a model has no line among the specifications.
- Up to four other models of the category follow. Without any, or when they cannot be read, there is no such section.
- A missing model has its own 404, which leads to the catalog first. A failed read shows the error page instead, so an outage never looks like a removed model.
- The preview in the model editor is built from the same parts, so creators see the page as it will be.

## Home Page

- The room is made of real models (`src/business/constants/rooms.ts`) and is rendered in buckets in front of the visitor. The tag over the picked piece has its real name, author, plan and size, and leads to its page.
- In the dark theme the floor lamp of the room is lit (`LampLight`, `--stage-lamp`), and its light goes where the lamp is moved.
- Every number, category, model and designer on the page is real. A section with nothing to show, or whose data cannot be read, is not there; the search, the plans and the call to creators always are.
- The plans tell how many models each of them opens and how many a member can download in a month, as arrays of 5, 25 and 100 cubes of one size. Prices stay on the pricing page.

## Pricing

- The page speaks of a working pace, so every plan is a cube on a timeline (`PLAN_HOPS`): in the same time the bigger plan makes more hops.
- The plans are one sheet that lies over the edge of the banner, and each drawing is on the sheet, so that it does not run into the banner behind it.
- From `lg` the plans line up row by row, whatever the lengths of their texts. The popular one has the only orange button.

## Signing In and Up

- From `lg` the scene stands beside the form, below that it lies on top.
- A page has one title, one form and one link to the page that people look for when this one is not theirs. What is wrong with the whole form is said in a `Note` above its button.
- The rule for a field stands under it, and an error takes its place. The fields are checked when the form is sent, and from then on while they are typed in. Not when a field is left: the error would come with the press that left it, and take the link or the button from under the mouse.

## Profile

- The sections stand in a panel along the left edge from `lg`, and in a row that scrolls sideways below that.
- The month's downloads are an array of cubes, the used ones lit. A plan with more than 100 a month gets the numbers alone. The other counts lead to the lists behind them.
- The library has three tabs with their counts, and the open one is always in sight on a phone. It shows the cards of the catalog and of the designers' list, and a designer opened from «Підписки» leads back there.
- «Мої моделі» lists drafts and models as rows of one kind (`UploadRow`): a picture, what it is, what to do with it. A published model leads to its page. What went wrong with a row is said under it. An account that cannot publish is told so, and is not asked for models.
- The settings show the profile as others will see it, while it is being typed.
- Messages that stay on the page are a `Note`: red for what failed, yellow for what to know, green for what is done. Toasts only report the result of a change.

## Model Editor

- The editor is a window with a bar, four steps and an inspector: the file, the details, the cover and the publication, in any order. It has the page to itself, without the profile's sections.
- A GLB, glTF, FBX or OBJ stands in 3D as soon as it is chosen, before anything is sent. The creator sees what is in it (size, triangles, materials), turns it upright when the file does not tell its upper axis, and is told which files it points to and does not carry. Other formats are published without it.
- The model's file name offers a title, and the cover can be taken from the model itself: the frame shows what the catalog's card will show. Only the open step has a 3D stage.
- A saved file is brought back into 3D when it is asked for, because it may weigh 50 MB.
- By every step stand the box that saves, the catalog's card as it will look, and what is still missing. Each missing thing leads to its field, on whatever step it is.
- Nothing is saved by itself, and the editor says so. A saved draft opens at the first step that is not done yet. A check of the account that fails, as without a network, hides nothing that was typed or chosen.
- A file can be dropped on its place or on the file that it replaces. One that does not fit is refused there, with what does. A file dropped anywhere else on the page does nothing.
- Whatever would lose work asks first, and the buttons of the question name what they do («Залишити мій текст», «Відкрити збережену»), never «Так» or «Продовжити».

## Owner Decisions That Stay

The redesign changes how pages look and work, not these decisions from `docs/mvp-status.md`:

- Pricing and payment texts and CTAs stay unchanged.
- One cover per model for the beta. Only the demo's models have a preview file for the 3D view of the public pages: the editor shows a creator's model in 3D from the file itself, but the catalog cannot until the database and Storage can keep a preview.
