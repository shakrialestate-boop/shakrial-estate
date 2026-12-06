# Shakrial Estate & Builders: Design Tokens (v0.3)

Single source of truth. Phase 1 turns these into CSS variables (`client/src/styles/tokens.css`) that the Tailwind theme reads. Components use token names only.

## 1. Colour

| Token | Value | Use |
|---|---|---|
| `white` | #FFFFFF | Page, cards on grey, inputs on grey |
| `surface` | #F4F4F4 | Cards, panels, inputs on white |
| `border` | #E4E4E4 | Decorative borders and dividers |
| `border-strong` * | #8A8A8A | Input and control outlines |
| `text` | #111111 | Headings, body |
| `muted` | #6B6B6B | Secondary text, on white or surface only |
| `blue` | #1260A8 | Brand accent, links, form submit, focus ring |
| `blue-hover` * | #0E4D87 | Hover for blue |
| `navy` | #0F1B2D | Primary buttons, announcement bar, dark panels |
| `navy-hover` * | #1D2D47 | Hover for navy |
| `on-dark-muted` * | #C5CCD6 | Secondary text on navy |
| `accent-on-dark` * | #8FC2F2 | Links and focus ring on navy or photos |
| `whatsapp` * | #0F7A4A | WhatsApp button fill with a white icon (your layouts) |
| `error` * | #B42318 | Validation and destructive actions |
| `success` * | #17693A | Saved confirmations, Available badge text |
| `scrim` * | linear-gradient(180deg, rgb(10 20 35 / .72) 0%, rgb(10 20 35 / .45) 45%, rgb(10 20 35 / .75) 100%) | Over hero and PageHero photos |
| `overlay` * | rgb(15 27 45 / .60) | Behind dialogs and the mobile menu |

### Contrast (calculated, WCAG 2.1)

| Pair | Ratio | Result |
|---|---|---|
| text on white / surface | 18.88 / 17.17 | Pass |
| muted on white / surface | 5.33 / 4.85 | Pass |
| muted on #E4E4E4 | 4.19 | **Fail: never use** |
| blue on white / surface | 6.43 / 5.85 | Pass |
| white on blue / navy | 6.43 / 17.28 | Pass |
| blue on navy | 2.69 | **Fail: use accent-on-dark (9.19)** |
| on-dark-muted on navy | 10.69 | Pass |
| border on white | 1.27 | Decorative only |
| border-strong on white / surface | 3.45 / 3.14 | Pass for control outlines |
| white on whatsapp | 5.38 | Pass |
| error on white / surface | 6.57 / 5.98 | Pass |
| success on white / surface | 6.73 / 6.12 | Pass |

Text over photos depends on the photo, so it is checked again with the real images.

## 2. Typography

Font: Poppins 300, 400, 500, self-hosted, `font-display: swap`.

| Token | Size | Line height | Weight | Tracking |
|---|---|---|---|---|
| `h1` | clamp(36px, 4.6vw, 62px) | 1.10 | 500 | -0.02em |
| `h2` | clamp(28px, 3vw, 40px) | 1.20 | 400 | -0.01em |
| `h3` | clamp(22px, 2vw, 27px) | 1.30 | 400 | 0 |
| `body` | 16px | 1.75 | 300 | 0 |
| `small` * (line height) | 14px | 1.60 | 400 | 0 |
| `label` * | 14px | 1.40 | 500 | 0 |

- Buttons use `body` size, weight 500, line height 1.
- Weight 300 is for 16px and up. All 14px text is 400 or 500 so grey text stays readable.
- No text below 14px. The layouts use smaller text in badges and meta rows; it moves up to `small`.
- Headings on text blocks are capped at `measure-heading` * (18em); paragraphs at `measure` * (65ch).

## 3. Spacing and layout

| Token | Value |
|---|---|
| `space-1, 2, 3, 4, 5, 6, 8, 10, 12, 16` * | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px |
| `section-y` | clamp(64px, 8vw, 104px) |
| `container` | 1344px content width |
| `gutter` | clamp(20px, 4vw, 48px), outside the container |
| `grid-gap` | 24px |
| `card-inset` * | 12px (space around a card image) |
| `card-pad` * | 24px |
| `panel-pad` * | clamp(24px, 4vw, 64px) |
| `heading-gap` * | clamp(32px, 4vw, 48px) (SectionHeading to content) |

Two sections with the same background share one `section-y` between them, not two.

Breakpoints *: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. Supported range 360 to 1920px.
Grids: 1 column, 2 from `md`, 3 from `lg`. Team: 2 columns on mobile, 4 from `lg`.

## 4. Shape, size and depth

| Token | Value |
|---|---|
| `radius-card` | 28px |
| `radius-panel` | 36px |
| `radius-image` | 20px |
| `radius-pill` | 9999px (buttons, inputs, badges) |
| `radius-field-multi` * | 20px (textareas and upload zones, which cannot be pills) |
| `control` | 52px (buttons, inputs, selects) |
| `control-sm` * | 44px (card actions, filter chips, admin rows; minimum touch target) |
| `fab` * | 60px (WhatsApp and chatbot buttons) |
| `badge` * | 32px high |
| `navbar` * | 72px mobile, 88px from `lg` |
| `announcement` * | 44px minimum, may wrap |
| `actionbar` * | 72px plus safe-area inset |
| `hero-home` * | 100svh, minimum 560px |
| `hero-page` * | clamp(420px, 60svh, 520px) |
| `chat-width` * | 384px (full width minus gutters on mobile) |
| `chat-height` * | min(640px, 75dvh) |
| `admin-sidebar` * | 264px |
| `icon` / `icon-lg` * | 20px / 24px, 1.5px stroke (Lucide) |
| `border-width` * | 1px |
| `focus-ring` * | 2px solid, 2px offset |
| `shadow-raised` * | 0 8px 24px rgb(15 27 45 / .10) |
| `shadow-float` * | 0 16px 48px rgb(15 27 45 / .18) |

## 5. Media ratios *

| Token | Ratio | Use |
|---|---|---|
| `ratio-property` | 3:2 | PropertyCard, galleries |
| `ratio-project` | 6:5 | ProjectCard |
| `ratio-team` | 6:5 | TeamCard |
| `ratio-portrait` | 1:1 | Owner photo |
| `ratio-og` | 1200:630 | Sharing image |

Logos use `object-fit: contain`; all other photos use `cover`.

## 6. Motion

| Token | Value |
|---|---|
| `ease` * | cubic-bezier(0.22, 1, 0.36, 1), the only easing for UI transitions |
| `duration-fast` | 200ms (buttons, links) |
| `duration-base` | 300ms (cards, navbar, panels) |
| `duration-image` * | 600ms (image zoom) |
| `lift` * | -4px |
| `zoom` * | 1.04 |
| `hero-scroll` * | 250vh of pinned scroll |

The hero build is scrubbed, so scroll position drives it (linear). Under `prefers-reduced-motion`, below `lg`, or if GSAP fails, the static hero shows and transforms are switched off.

### Looping hero illustration *

| Token | Value | Use |
|---|---|---|
| `loop-slow` | 24s, linear | Cloud drift |
| `loop-base` | 8s, ease-in-out | Crane swing, lifted block |
| `loop-fast` | 3s, ease-in-out | Window lights |
| `loop-distance` | 8px | Largest float movement |

Loops run in CSS or SVG only, pause when off screen, stay still under `prefers-reduced-motion`, and have a small pause button (WCAG 2.2.2).

## Illustrations and icons *

Original SVG artwork drawn for this site, inspired by your screenshots, not copied from them.

| Token | Value |
|---|---|
| `art-sky` | #C9D6E3 |
| `art-mid` | #8FA7BF |
| `art-deep` | #5D7893 |
| `art-light` | #F6F8FA |
| `art-line` | #B9C6D3 |
| `art-green` | #8FA98F |
| accent | `blue` and `navy` |

Art colours are decorative only, never text. Icons are Lucide at `icon` / `icon-lg`.

## Logo

Used as supplied, inside a white circle: `logo` 52px in the navbar, `logo-sm` 44px in the footer. A transparent version is cut from your file in Phase 1. Its measured blue is #0F61AB; the UI keeps `blue` #1260A8.

## 7. Layers *

`z-sticky` 10, `z-header` 20, `z-actionbar` 30, `z-fab` 40, `z-chat` 50, `z-overlay` 60, `z-dialog` 70, `z-toast` 80.

## 8. Button variants

| Variant | Style | Use |
|---|---|---|
| `primary` | navy fill, white text | Main action |
| `accent` | blue fill, white text | Form submit only |
| `outline` | text-colour border | Secondary action |
| `light` | white fill, text colour | Main action on photos or navy |
| `glass` | white 1px border, white text, white 12% fill | Secondary action on photos |
| `danger` | error fill, white text | Admin delete confirmation |

## 9. Layout values replaced by tokens

| Your layouts use | Becomes |
|---|---|
| H1 62, 64, 72px | `h1` |
| H2 36 to 56px | `h2` |
| H3 20 to 36px | `h3` |
| Buttons and inputs 44 to 56px | `control` or `control-sm` |
| Card radius 24 and 28px | `radius-card` |
| Navbar 96px | `navbar` |
| Footer and labels 13 and 15px, badges 12px | `small` or `body` |

## 10. Changes from your starting scale

Your values are unchanged. `*` marks additions. Reasons for the non-obvious ones:

1. `border-strong`: #E4E4E4 is too faint to be the only outline of an input.
2. `accent-on-dark`: brand blue is unreadable on navy.
3. `control-sm`: the small card buttons in your layout would look oversized at 52px.
4. `radius-field-multi`: a fully rounded textarea clips its text.
5. H3 is written as a clamp so your 22 to 27px range scales smoothly.
6. All headings share one scale. "Why Choose Us" is larger in the layout and becomes a normal `h2`.

The logo file's blue looks very close to `blue`; the token stays as you set it.

## 11. Changes in v0.3 (4 Dec 2026)

**Playful accents.** Text and icon colours only on the public site (never page backgrounds).
Soft tints are for badges and the admin panel.

| Token | Value | On white / surface |
|---|---|---|
| `pop-red` | #C2362B | 5.45 / 4.95 |
| `pop-yellow` | #8A5D00 | 5.76 / 5.24 |
| `pop-yellow-mark` | #F2B705 | decorative marks only, never text |
| `pop-green` | #1E7A4C | 5.33 / 4.84 |
| `pop-blue` | #1260A8 (same as `blue`) | 6.43 / 5.85 |
| `pop-*-soft` | #FDECEA, #FFF3D1, #E5F4EC, #E8F1FB | accent text on its tint: 4.69 to 5.64 |

**Type.** Smaller on mobile; card titles get their own size.

| Token | Was | Now |
|---|---|---|
| `h1` | clamp(36px, 4.6vw, 62px) | clamp(32px, 4.6vw, 62px) |
| `h2` | clamp(28px, 3vw, 40px) | clamp(24px, 3vw, 40px) |
| `h3` | clamp(22px, 2vw, 27px) | clamp(20px, 2vw, 27px) |
| `title` (new) | | clamp(16px, 1.3vw, 19px), 1.35, 500: property, project, team names |
| `price` (new) | | clamp(16px, 1.4vw, 20px), 1.2, 500 |

Prices on cards use the portal style "PKR 3.95 Crore", with the full figure on the detail page.
Numbers use tabular figures.

**Shape.** `radius-sharp` 0: the `.ui-sharp` scope sets every radius to 0 (admin panel, chat
assistant, mobile menu). Where the browser supports `corner-shape: squircle`, cards, panels and
images get continuous corners (radius raised to 44 / 56 / 32px to look the same size).

**Sizes and motion.** `icon-chip` 40px, `kbd` 24px, `duration-sheet` 320ms (menu and chat
sheets, CSS transitions so they can reverse mid-way), `toast-time` 6s (undo window),
`shimmer` 1.4s (skeletons). Page changes use a short view transition, off under reduced motion.
