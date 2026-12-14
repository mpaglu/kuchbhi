# Kuch Bhi — design system

Warm, bright and local: a Pakistani bazaar-poster feel (rani pink, teal, marigold, bunting,
jharoka arch) for a "just ask us" services business. Not a redesign — this records what the
site uses so every change stays consistent. Tokens live as CSS variables in `:root` in
`index.html`; use the names, never raw values.

## Colour

| Token | Light | Dark | Role |
|---|---|---|---|
| `--pink` | `#d81b60` | `#d81b60` | Brand. Hero, nav, primary buttons on light, invalid fields |
| `--pinkd` | `#d81b60` | `#a3134a` | Pink fields (nav, hero) — deeper at night |
| `--pinkdeep` | `#a3134a` | `#a3134a` | Ground shapes in illustrations |
| `--gold` | `#ffb627` | `#ffb627` | Accent. Main call to action, highlights, focus ring, "How it works" band |
| `--teal` | `#0b6e69` | `#0e4f4c` | Support. Stats strip, request band, icon tiles |
| `--onteal` | `#d6efed` | `#d6efed` | Secondary text on teal |
| `--night` | `#1d0f17` | `#1d0f17` | Text on gold, footer, dark buttons |
| `--bg` | `#fff8ef` | `#160b12` | Page background |
| `--card` | `#ffffff` | `#241520` | Cards, form panel, inputs |
| `--ink` | `#1d0f17` | `#fbefe9` | Body text |
| `--soft` | `#5c4652` | `#cdb6c0` | Secondary text |
| `--line` | `#efdccf` | `#3a2431` | Borders, dividers |
| `--tag` | `#fff1d6` | `#3b2a12` | Example tags on service cards |
| `--err` | `#b0103f` | `#ff8fb1` | Form error text |

Rules: one colour field per band, edge to edge. Gold is the only "do this" colour; never put
white text on gold. All text meets 4.5:1 (checked with axe and Lighthouse: 0 issues).

## Typography

| Family | Use | Weights |
|---|---|---|
| Baloo 2 | Headings, logo, step numbers, contact values | 800 (600 loaded) |
| Inter | Body, labels, buttons | 400, 500, 600 |
| Noto Nastaliq Urdu | کچھ بھی in the logo and hero; the whole page in Urdu mode (line-height 1.9–2.1, smaller heading sizes) | 400, 600 |

Scale (px): 13 · 14 · 16 (body) · 18 (lead) · 20–22 (h3, FAQ) · 30–46 (h2, fluid) · 40–64 (h1, fluid).
Headings line-height 1.05; body 1.55; lines under 70 characters. Fonts load without blocking
the page (preload + `display=swap`).

## Spacing

4px base: 4 · 8 · 12 · 16 · 24 · 32 · 40. Bands: `clamp(36px, 5vw, 72px)` top and bottom,
side gutter `max(5vw, 16px)`, content max 1240px. Card grids gap 16px; card padding 24px.

## Shape

| Token | Value | Use |
|---|---|---|
| `--r-s` | 12px | Inputs, small links |
| `--r-m` | 16px | Icon tiles, contact cards, toast |
| `--r-l` | 24px | Service cards, form panel |
| `--pill` | 999px | Buttons, tags |

No shadows except the toast. Borders 2px `--line`.

## Components

- **Buttons** (pill, min 44px tall, Inter 600 16px): primary `gold` (gold on night text) for the
  one main action; `ghost` (2px currentColor border) for secondary; pink with white text on
  service cards. Focus: 3px gold outline, 2px offset. Disabled: 60% opacity.
- **Service card**: icon tile (teal with gold line icon), Baloo title, one-line description,
  example tags, a "Request …" button pinned to the bottom. "Something else" is the gold variant.
- **Request form**: labels above fields, optional fields marked "(optional)", errors in one
  line under the fields plus a pink border on each missing field; focus moves to the first one.
- **Contact cards**: on teal, darkened panel, small white label over a large gold value.
- **FAQ**: native `<details>`, Baloo summary, divider below.
- **Reel**: 9:16 video, `--r-l` corners, cover image as poster, loads only when played. English or Urdu file follows the page language.
- **Promise list**: teal circle with a gold tick, one line each.
- **Join band**: pink band with the same two-column layout as the request band; diamond gold bullets.
- **Gallery and reviews**: cards with `--r-l` corners; reviews on `--tag`. Hidden until real content is added.
- **Language button**: outlined pill in the nav; shows the other language's name in its own script.
- **Toast**: night background, bottom centre, 9 seconds, `role="status"`.

## Imagery and icons

- One flat illustration (arch, camera, laptop with video, calligraphy card and pen, film reel,
  bunting) — flat shapes, one light direction, brand colours only.
- Icons: 24px line icons, 2px stroke, round joins, `currentColor`. No emoji on the site.
- Social preview `og.png` (1200×630) and icons come from the same palette; logo option A
  (gold speech bubble) is the favicon.
