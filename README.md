# Can Hero Carousel — Shopify section

A full-viewport hero carousel that recreates the drink-can slider interaction
(floating tilted cans, oversized flavor title sliding horizontally, prev/next
cans parked at the screen edges, background gradient crossfade, rolling
`3 / 5` counter) as a native Shopify section.

No libraries, no Framer runtime — one small CSS file and one small vanilla JS
file (~6 KB), so it loads fast and the entrance animation finishes in about a
second.

## Files

| File | Purpose |
| --- | --- |
| `sections/can-hero.liquid` | The section: markup + theme-editor schema |
| `assets/can-hero.css` | All styles (positions, transitions, responsive, reduced-motion) |
| `assets/can-hero.js` | Carousel logic: slot rotation, text slide, bg crossfade, counter roll, swipe/keyboard, autoplay |
| `demo/index.html` | Standalone preview — open directly in a browser, no Shopify needed |

## Install into your theme

1. In Shopify admin: **Online Store → Themes → ⋯ → Edit code** (or use the theme GitHub integration / Shopify CLI).
2. Copy `assets/can-hero.css` and `assets/can-hero.js` into your theme's `assets/` folder.
3. Copy `sections/can-hero.liquid` into your theme's `sections/` folder.
4. In the theme editor, open the home page and **Add section → Can Hero Carousel**. It ships preset with 5 flavor slides.

## Customize

Per slide (block settings):

- **Flavor name** — the giant sliding title.
- **Can image** — upload a transparent PNG/WebP of your can (roughly 3:7 tall,
  ~900 px wide is plenty). Until you set one, a placeholder can is drawn
  automatically using the accent color and your logo text.
- **Tagline** and three **feature** labels (bottom-left).
- **Background glow / deep colors** — the radial gradient behind that slide.
- **Accent color** — used on the placeholder can label.

Section settings: logo text (stacks one word per line, top-left), menu icon
link, font picker (pick a grotesque sans like *Archivo* for the closest match
to the reference), section height, counter on/off, CTA label/link, optional
autoplay.

## Interaction details

- Next/prev arrows, left/right arrow keys (while the hero is on screen), and
  touch swipe all navigate; slides wrap around infinitely.
- Cans move between five transform slots (`center`, `left`, `right`,
  `farleft`, `farright`) with a `cubic-bezier(.77, 0, .18, 1)` ease over 1 s,
  while each can independently floats (slow bob + tilt) on an inner wrapper so
  the two motions never fight.
- The giant title slides out through the trailing edge and the next one snaps
  offscreen on the leading edge before easing in — direction aware in both
  cases.
- Background is two stacked gradient layers that crossfade per slide.
- `prefers-reduced-motion` collapses the animation to quick fades.
- Multiple instances per page are supported; the Shopify theme editor
  (`shopify:section:load`) re-initializes automatically.

To change the animation speed, adjust the two `transition: transform 1s ...`
declarations in `assets/can-hero.css` (`.chc-title` and `.chc-can`) and keep
`SLIDE_MS` in `assets/can-hero.js` in sync.

## Preview locally

Open `demo/index.html` in any browser. It uses the exact same CSS/JS as the
Shopify section with the 5 preset slides and placeholder cans.
