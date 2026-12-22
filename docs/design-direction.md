# Design Direction: «Глина» (Clay)

In December 2026 the owner approved «Глина» as Threedly's visual direction and asked for the site to be redesigned in it. This is the requested redesign that `AGENTS.md` refers to: it moves the existing UI to «Глина» page by page. Everything else in `AGENTS.md` still applies.

## Character

A model-maker's workshop: cream drafting paper, navy ink and four buckets of coloured clay (red, blue, yellow, green). Surfaces are soft and tactile. Controls puff up, press in and spring back. Colour comes from flat clay tones, never from gradients or glows.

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
- Plan and format badges use the clay tones with ink text (cream text in dark).

## Type

- SN Pro (`font-sans`) sets all text. The owner chose it for its plain, restrained look; Unbounded, tried first for headings, felt futuristic.
- Headings are SN Pro at weight 800. `h1` and `h2` get the weight, tracking and word spacing from the base layer in `globals.css`, so a page sets only their size. Card, dialog and sheet titles are `font-extrabold` too.
- SN Pro loads through `next/font/google` with the `cyrillic` subset. Next has no fallback metrics for it, so `globals.css` sizes an Arial stand-in (`SN Pro Fallback`) by hand.

## Shape, Depth and Motion

- Buttons, chips and segmented controls are pills. Fields and menus use `rounded-2xl`, cards `rounded-3xl`.
- Shadows are soft and tinted with the ink colour (`shadow-sm` to `shadow-2xl`).
- Clay relief comes from inset shadows: `inset-shadow-puff` (raised), `inset-shadow-pressed` (pressed in), `inset-shadow-lip` with `shadow-glow` for the red button.
- `ease-spring` is the spring for presses and lifts. Motion follows `prefers-reduced-motion`.
- Touch targets are at least 44px. Compact `sm` controls grow to 44px on coarse pointers.

## Rollout

The whole redesign ships as one pull request. Each phase is its own commit (or a few) on that branch, and the pull request stays a draft until the last one is in.

1. Foundation: tokens, fonts, shadows and the shared primitives in `src/shared/components`. Page layouts stay as they are.
2. Header, footer, mobile menu and the error pages.
3. Catalog and the model card.
4. Model page.
5. Home page, with living clay backgrounds instead of the WebGL colour bends.
6. Designers and pricing.
7. Auth and profile pages.

Separate features come later: a 3D viewer with clay, material and wireframe modes, search in the header, the download quota display and model dimensions.

## Owner Decisions That Stay

The redesign changes how pages look, not these decisions from `docs/mvp-status.md`:

- Pricing and payment texts and CTAs stay unchanged.
- One cover per model for the beta. The interactive 3D viewer is future work, and the disabled public Preview buttons stay.
