# Design Record · Dr. Sumaiya & Mo. Faiz · Ruksati

Bespoke digital wedding invitation for the Ruksati Ceremony of **Dr. Sumaiya** and **Mo. Faiz**, hosted by Late Gulambhai Attarwala and Mrs. Memunabai Attarwala on Thursday, 14 January 2027 at Aadil Bunglows, Bharuch.

## 5-Line Unslop Direction

1. **Tone**: Nocturnal Mughal manuscript — reverent, hushed, architectural, and ceremonial rather than celebratory SaaS or template stationery.
2. **Surface & Depth**: Deep royal indigo-plum nocturnal ground (`#120926`) layered with warm parchment folios, candlelight gold hairlines, and photographic twilight depth.
3. **Typography Discipline**: Classical monumental serif (`Cinzel`), editorial book serif (`Cormorant Garamond`), calligraphic Arabic (`Amiri`), and restrained script (`Pinyon Script`) — all self-hosted with zero external font calls.
4. **Copy Restraint**: Verbatim family card wording and Surah Ar-Rum 30:21; zero exclamation marks, zero emojis, zero trailing periods on headlines, buttons, or labels.
5. **Interaction Economy**: One ceremonial opening gate, subtle scroll choreography across six acts, tactile heirloom music box playback, and direct phone/WhatsApp RSVP without modal clutter.

## 6-Act ScrollCraft Curve

| Stage | Section ID | `data-sc-act` | Narrative Role & Visual Beat |
| :--- | :--- | :--- | :--- |
| Prologue | `#gate` | — | Split Mughal palace doors parting around the gold `SF` wax-seal medallion on tap, unlocking body scroll and optional flute melody |
| Act 1 | `#hero` | `hero` | Full-bleed twilight palace vista with protective scrim, Bismillah, couple monument (`Dr. Sumaiya & Mo. Faiz`), date/city line, and quiet scroll cue |
| Act 2 | `#verse` | `verse` | Illuminated manuscript folio featuring the `SF` lotus-leaf crest and Surah Ar-Rum (30:21) in RTL `Amiri` Arabic with English translation |
| Act 3 | `#invitation` | `invite` | Scalloped Mughal arch finial framing the Attarwala hosts' invitation and the two-line couple & parentage spread |
| Act 4 | `#ruksati` | `ruksati` | Full-bleed candlelit canopy backdrop behind the Ruksati Ceremony ledger (Day, Time, Venue) with Google Maps and Google Calendar actions |
| Act 5 | `#countdown-section` | `keepsake` | Split composition pairing the interactive heirloom music box (`#musicBoxTrigger`) with the live countdown to 14 January 2027, 8:00 PM IST |
| Act 6 | `#rsvp` | `rsvp` | Direct family RSVP ledger populated via `<template id="rsvpRow">` with one-tap Call and WhatsApp links |
| Closing | `#closing` | `close` | Quiet dua sign-off, hosts' names, return-to-top anchor, and monochrome `klyrò` colophon mark |

## Typography & Palette Tokens

### Self-Hosted Typefaces (`fonts.css`)

- **Display / Monument**: `Cinzel` (`400`) — couple names, `SF` monogram, section headings, countdown numerals
- **Editorial Serif**: `Cormorant Garamond` (`400`, `500`, `600`, `400i`, `500i`) — hosts copy, English verse, ceremony ledger, parentage lines
- **Sacred Arabic**: `Amiri` (`400`, `700`, Arabic + Latin subsets) — Bismillah and Surah Ar-Rum 30:21 (`lang="ar" dir="rtl"`)
- **Script Accent**: `Pinyon Script` (`400`) — "Wedding Invitation" folio rubric

### Core Palette

- **Nocturnal Indigo Ground**: `#120926` (`meta[name="theme-color"]` and primary stage canvas)
- **Candlelight Gold**: Warm burnished antique gold for hairlines, filigree SVGs, monograms, and primary affordances
- **Ivory Parchment**: Soft warm off-white for primary display ink and high-contrast editorial copy
- **Muted Lavender-Stone**: Secondary metadata, ledger labels, and quiet top chrome

## Nano Banana Visual & Audio Assets

| Asset Path | Placement | Purpose |
| :--- | :--- | :--- |
| `assets/gate-left.jpg` | `#gate .door-left` | Left half of the split Mughal palace entrance doors (`decoding="async"`) |
| `assets/gate-right.jpg` | `#gate .door-right` | Right half of the split Mughal palace entrance doors (`decoding="async"`) |
| `assets/hero-palace.jpg` | `#hero .hero-scene` | Preloaded (`fetchpriority="high"`) twilight palace architecture backdrop for Act 1 |
| `assets/ruksati-canopy.jpg` | `#ruksati .canopy-scene` | Lazy-loaded candlelit ceremonial canopy scene for Act 4 |
| `assets/music-box.jpg` | `#musicBoxTrigger` | Lazy-loaded hand-painted ivory and gold Mughal heirloom music box for Act 5 |
| `og.jpg` | `meta[property="og:image"]` | `1200x630` Open Graph share card for WhatsApp and social previews |
| `music/flute.mp3` | `#bgAudio` | Looped ceremonial flute melody (`preload="none"`), toggled via `#chrome` or `#musicBoxTrigger` |

## Shared DOM Contract Guarantees

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) with `aria-labelledby`, `aria-label`, `role="dialog"`, `role="timer"`, and `aria-pressed` states synced to `app.js`.
- All IDs, classes, `data-sc-act` attributes, and `<template id="rsvpRow">` hooks (`[data-call]`, `[data-wa]`, `.rsvp-phone`) preserved verbatim for `styles.css` and `app.js`.
- All inline SVGs use crisp `1.5px` stroke icons (`16px`) or `1px` filigree hairlines inheriting `currentColor`, with a `14px` monochrome `klyrò` 3-petal wing `K` mark in the colophon.
