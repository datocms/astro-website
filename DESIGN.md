---
name: DatoCMS
description: Warm Logic. Flat fields of colour, two-tone headlines and the product drawn in code.
colors:
  espresso: '#351615'
  pollen: '#e8d855'
  cream-paper: '#fdfff5'
  ember-deep: '#1d0d08'
  ember: '#f07a3d'
  ember-paper: '#fffbf5'
  fern-deep: '#1a4731'
  fern: '#93d44b'
  fern-paper: '#f5fff5'
  iris-deep: '#18032e'
  iris: '#9d75f7'
  iris-paper: '#f6f5ff'
  harbour-deep: '#1a3a47'
  glacier: '#50c9ed'
  glacier-paper: '#edfeff'
  plum-deep: '#3f0e16'
  bubblegum: '#f28497'
  bubblegum-paper: '#fff7f8'
  docs-ink: '#1b1b1b'
  white: '#ffffff'
  signal-green: '#3f9a4a'
  signal-red: '#f25f5a'
  code-espresso: '#2b1615'
typography:
  display:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '60px'
    fontWeight: 500
    lineHeight: 1
    letterSpacing: '-0.05em'
  headline:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '45px'
    fontWeight: 500
    lineHeight: 1
    letterSpacing: '-0.04em'
  title:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '30px'
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: '-0.02em'
  section:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '36px'
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: '-0.03em'
  body:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '20px'
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: '-0.01em'
  body-long:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '20px'
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: '-0.01em'
  label:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1
    letterSpacing: '-0.01em'
  label-medium:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '16px'
    fontWeight: 500
    lineHeight: 1
    letterSpacing: '-0.01em'
  caption:
    fontFamily: 'ABC Oracle, Helvetica Neue, Helvetica, Arial, sans-serif'
    fontSize: '14px'
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: '-0.01em'
  code:
    fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace'
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: '0em'
  code-inline:
    fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace'
    fontSize: '0.8em'
    fontWeight: 400
    lineHeight: inherit
    letterSpacing: '0em'
  mono-caps:
    fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace'
    fontSize: '14px'
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: '0.06em'
  picture-label:
    fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace'
    fontSize: '12px'
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: '0em'
rounded:
  sm: '4px'
  md: '8px'
  lg: '12px'
  full: '9999px'
spacing:
  5xs: '2px'
  4xs: '4px'
  3xs: '8px'
  2xs: '10px'
  xs: '12px'
  sm: '16px'
  md: '20px'
  lg: '30px'
  xl: '40px'
  2xl: '60px'
  3xl: '80px'
  4xl: '160px'
components:
  button-solid-on-page:
    backgroundColor: '{colors.espresso}'
    textColor: '{colors.cream-paper}'
    typography: '{typography.label-medium}'
    rounded: '{rounded.full}'
    height: '40px'
    padding: '0 16px'
  button-solid-on-page-hover:
    backgroundColor: '{colors.pollen}'
    textColor: '{colors.espresso}'
  button-solid-on-accent:
    backgroundColor: '{colors.espresso}'
    textColor: '{colors.pollen}'
  button-solid-on-accent-hover:
    backgroundColor: '{colors.cream-paper}'
    textColor: '{colors.espresso}'
  button-solid-on-inverse:
    backgroundColor: '{colors.pollen}'
    textColor: '{colors.espresso}'
  button-solid-on-inverse-hover:
    backgroundColor: '{colors.cream-paper}'
    textColor: '{colors.espresso}'
  button-accent-on-page:
    backgroundColor: '{colors.pollen}'
    textColor: '{colors.espresso}'
  button-accent-on-page-hover:
    backgroundColor: '{colors.espresso}'
    textColor: '{colors.pollen}'
  tab-pill:
    textColor: '{colors.espresso}'
    typography: '{typography.label-medium}'
    rounded: '{rounded.full}'
    padding: '12px 16px'
  code-card:
    backgroundColor: '{colors.code-espresso}'
    rounded: '{rounded.lg}'
    padding: '20px'
    width: '500px'
  tooltip:
    backgroundColor: '{colors.espresso}'
    textColor: '{colors.cream-paper}'
    typography: '{typography.caption}'
    rounded: '{rounded.sm}'
    padding: '8px 10px'
---

# Design System: DatoCMS

<!-- Authority: the user. Reference pages (liked, not final): /, /editor-experience, /developers, /media, /ai, /compare, /case-studies/*, /philosophy, /pricing, /contact. Other pages can contain patterns that are not part of this system. Code rules live in AGENTS.md; tokens live in src/styles/tokens.css. -->

## Overview

**Creative North Star: "Warm Logic"**

Technical sharpness with warmth: the site must feel capable and approachable at the same time. The logic is in the structure. A strict type scale, one content column, flat fields of colour that turn the page into chapters, and the product drawn as exact UI, not as a mood picture. The warmth is in the materials. Each neutral is tinted with the hue of its theme (never grey). The accents are soft and slightly dusty, not neon. The headlines speak in two tones, as a person who says the claim and then adds the honest aside. Small text faces (`[••]`, `[•ᴥ•]`, `[•*•]`) wink at the end of a line.

Density is generous on marketing surfaces: big type, much air, one idea for each field of colour. The page is a vertical flow of full-bleed bands. Each band commits to one surface (the pale page, the bright accent or the deep inverse). Splits of two halves (accent | inverse) carry a claim on one side and its proof on the other. Depth does not exist: the change from one surface to the next is the only layering.

This system came from overnice's work ("Warm Logic" is their name for the route), merged with the needs of the old site. It is still in progress. The reference pages above are the evidence. The other pages are not.

**Key Characteristics:**

- Six themes (yellow, orange, green, purple, blue, pink). Each is a set of three surfaces: a near-white paper, a bright accent and a deep inverse, in the hue of the accent (the deep of the yellow, green and purple themes is a neighbouring hue: see Colors). The docs have a seventh theme of their own (see "The docs theme").
- Full-bleed bands of flat colour; a theme changes from section to section, never inside a component.
- Two-tone headlines: the claim in the text colour, then the aside in a muted tone of the same hue.
- One sans (ABC Oracle) at two weights, tight negative tracking; Geist Mono for code and product chrome: 500 in code blocks, and on the page 400 on light grounds and 500 on dark grounds.
- Pill buttons with an arrow; instant hover that swaps the two colours.
- The product as code-rendered scenes, cut off by the edge of the band, with a top-left corner radius only.
- Pixel art as the playful signature: pixel videos of hands and people in the page closer, a pixel hover on photos.
- Diagrams with one grammar (pill, track, pulse, ring) for what the product does when it is not a screen.
- Totally flat: no shadows.

## Colors

Six families for the site, and a seventh theme for the docs. Each family has a deep tone, a bright accent and a paper white. The paper always takes the hue of the accent. The deep takes it too in orange, blue and pink; in the other three it is a different hue that goes with the accent: a brown under the yellow (Espresso), a forest green under the lime green (Fern Deep), a dark plum-violet under the purple, a little warmer than the accent (Iris Deep). The frontmatter holds the anchors; `src/styles/tokens.css` holds the alpha steps and the semantic tokens that components use.

The names here are the design names. In `tokens.css` each theme block gives its colours as literal hex values: `--theme-accent`, `--theme-ink`, `--theme-paper`, and their tints as the same hex with a baked alpha (`--theme-ink-muted`, `--theme-accent-faint`, ...). A primitive (`--color-*`) exists for one of two reasons only. Shared: more than one theme uses the colour (Pollen, Iris and two of its tints, white, the lilac highlight, the code colours that themes share). Brand: the brand page and `scripts/brand-assets.mjs` read the colour (Ember, Ember Deep).

| Theme (`data-theme`) | Accent (`--theme-accent`)                 | Deep (`--theme-ink`)                        | Paper (`--theme-paper`)         |
| -------------------- | ----------------------------------------- | ------------------------------------------- | ------------------------------- |
| `yellow`             | Pollen `#e8d855` `--color-yellow-light-5` | Espresso `#351615`                          | Cream Paper `#fdfff5`           |
| `orange`             | Ember `#f07a3d` `--color-orange-light-5`  | Ember Deep `#1d0d08`                        | Ember Paper `#fffbf5`           |
| `green`              | Fern `#93d44b`                            | Fern Deep `#1a4731`                         | Fern Paper `#f5fff5`            |
| `purple`             | Iris `#9d75f7` `--color-purple-light-5`   | Iris Deep `#18032e` `--color-purple-deep-5` | Iris Paper `#f6f5ff`            |
| `blue`               | Glacier `#50c9ed`                         | Harbour Deep `#1a3a47`                      | Glacier Paper `#edfeff`         |
| `pink`               | Bubblegum `#f28497`                       | Plum Deep `#3f0e16`                         | Bubblegum Paper `#fff7f8`       |
| `docs`               | Orange `#f07a3d` `--color-orange-light-5` | Docs Ink `#1b1b1b`                          | White `#ffffff` `--color-white` |

Careful: Docs Ink (`#1b1b1b`), the ink of the docs theme, is a near black with no hue. It is not the deep tone of a theme.

### Primary

- **Pollen** (pollen): the accent of the yellow theme. A full band, the accent half of a split, the light button, the enterprise plan. It is light, so text on it is always dark (Espresso).
- **Espresso** (espresso): the deep of the yellow theme. The text, the inverse band, the footer of a yellow page, the deep button.
- **Cream Paper** (cream-paper): the page of the yellow theme. A white that leans to yellow.

### Secondary

The five other themes have the same three roles. A section picks its theme with `data-theme`; the children inherit.

- **Ember** (ember) on **Ember Deep** (ember-deep) and **Ember Paper** (ember-paper). Orange: the home page, Help, Brand.
- **Fern** (fern) on **Fern Deep** (fern-deep) and **Fern Paper** (fern-paper). Green: News, the Editing pillar.
- **Iris** (iris) on **Iris Deep** (iris-deep) and **Iris Paper** (iris-paper). Purple, a violet (hue 295) on a dark plum-violet deep (hue 301, a little warmer than the accent): Company and support, pricing, the Developers pillar.
- **Glacier** (glacier) on **Harbour Deep** (harbour-deep) and **Glacier Paper** (glacier-paper). Blue: Ecosystem, the pages for buyers (enterprise, compare), the AI pillar.
- **Bubblegum** (bubblegum) on **Plum Deep** (plum-deep) and **Bubblegum Paper** (bubblegum-paper). Pink, a rose (hue 10, 36 degrees from Ember) on a wine deep: Partners, the Media pillar.

The theme of each page is in "Page themes" (Layout).

The six accents follow one rule in OKLCH: each accent keeps the lightness and the hue of overnice's value, and its chroma is 82% of the most chroma that sRGB gives at that lightness and hue. The percentage aligns them: a colour at the edge of sRGB looks neon next to the others, and a colour far from it looks faded. Bubblegum and Iris are darker than the rule gives, because at their lightness 82% is a pastel. Do not make an accent lighter to make it softer: a lighter orange is a salmon. The comments of the theme blocks in `tokens.css` have the values and the reasons. Keep the rule when you add or change a hue.

### Tertiary

- **Signal Green** (signal-green, `--surface-positive`, `#3f9a4a`) and **Signal Red** (signal-red, `--surface-negative`, `#f25f5a`): a change applied, something deleted or refused. Only in diagrams, status and form feedback. They do not change with the theme.
- **Code Espresso** (code-espresso, `#2b1615`, the `--code-background` of the yellow theme) and the `--code-background` of the other themes: the background of a code card. It is a calmer, deeper shade of the theme deep than the inverse surface. The syntax colours come from one OKLCH rule (see the comment in `tokens.css`): keywords take the accent hue, strings, constants and functions take three other hues of the family.
- **Pixel highlights** (`--theme-pixel-highlight`): the brightest cells of the pixel pictures, a light partner of the accent. Default: cream `#f8f2c2` (not Cream Paper: a deeper cream). Orange: Pollen. Green: lime `#eef0a8`. Purple and docs: lilac `#d1c4ff` (`--color-lilac-pale`). Blue: aqua `#cbf5ee`. Pink: peach `#ffd6b3`.

### Neutral

There is no grey. The neutrals are the deep tone of the theme at alpha: text-soft at 80% on the page and 92% on the accent, text-muted at 61 to 93% (each theme sets the alpha that gives 4.5:1 on its ground: yellow holds 66%, orange and green need about 90% on the accent), and the hairline border at about 11% (in the dark scheme, the paper ink at 18%: a light line on a dark page needs more alpha). The one lighter role is the quiet run of a two-tone headline or display lockup (3:1, large text only). **White** (white) is only for a card that sits on a surface that stays light. The docs theme is the exception (next section).

### The docs theme

The docs are a tool, not a story, thus they have a theme of their own: `docs`. Only the docs layout uses it. The dashboard and its login pages (in the `web` repository) take the same theme: `scripts/brand-assets.mjs` writes its colours and the purple of the field into `packages/ui-static/styles/_website-theme.css` of that repository.

**The idea.** The page is neutral: white paper, an ink with no hue, greys. The orange of the brand is the one hue, and it is small: a mark here and there (the entry that you read, the active tab, a border, an icon, a decoration of the docs home), never a band or a large fill. The orange is never a brown: a dark orange, or an orange mixed with a grey, is a brown. Thus no text is orange in the light scheme, and the orange is always the accent itself or a light tint of it on the page.

- **Grounds.** The page is white, and the ink is **Docs Ink** (docs-ink, `#1b1b1b`): a near black with no hue (OKLCH L 0.22, C 0). The tints of the ink are greys: this is the exception to "There is no grey". In the dark scheme the grounds have no hue, the text is a light grey with no hue (OKLCH L 0.94, C 0), also the running text, and the faint chip (inline code, a soft button) is the paper at 8%, not a tint of the accent. The docs have no accent band in light. In dark, the accent ground is a dark neutral band (OKLCH L 0.19) with the bright accent as text (`--theme-dark-band`): the one place where the text on the accent ground is light.
- **The accent** (Ember, `#f07a3d`, `--surface-accent`): the hairline of the entry that you read in the table of contents, the active tab, the focus ring, the hit of a search, the border of a chip, the icons of the sidebar footer and of the external links, the border of a hovered Quickstart tile, the tints of the glyphs of the docs home, the symbol in the sidebar in the dark scheme (in light it is the ink, as BRAND.md asks for the logo on a light ground). A tint of the accent on the page (`--surface-accent-faint`) is for a small area at rest or on hover: a tag, a tile, a cell. It is never the fill of a list entry: a pale orange next to a grey is a salmon.
- **No orange text in the light scheme.** An orange text with 4.5:1 on white is dark (OKLCH L 0.58 or less), and a dark orange is a brown. Thus `--text-accent` is Docs Ink (`--theme-text-accent`). In dark, `--text-accent` is the bright accent (`--theme-accent-bright`, `#ff915c`), which is not a brown.
- **Links and navigation.** A link is ink with a 1px underline in the colour of the text, and the underline goes on hover. The sidebar is neutral: hover and the entry that you read are the same grey (`--surface-inverse-faint`), and the entry that you read has a 500 label. The table of contents marks the entry that you read with a 2px hairline in the accent, and it follows the scroll (`spyHeadings` in `src/lib/headingSpy.ts`, as `TocShell`). A chip has the page surface, a 1px accent border and ink text.
- **The callouts do not take the hue of the theme.** Each kind has its own hue: info blue, tip violet, positive green, warning amber, danger red. The theme gives them as theme data (`--theme-status-*`); `--surface-status-*` and `--text-status-*` read it. A theme without the data keeps the old rule: info and tip are a tint of the ink, warning is a tint of the accent.
- **The code card** is a near black with no hue (`#1d1d1d`). Only the syntax has colours.
- **The hero of the docs home** has a pixel field (`src/components/docs/PixelField`): the renderer of the pixel videos, with live cells from a slow noise, in the `docsField` palette (a grid of the ground colour; no accent, no glints). The colours are those of the brand band of the login page of the dashboard. In light the ground is Ember Paper (`--surface-pixel-field-ground`), and the cells are a warm grey: the deep ink of the orange theme (`--color-orange-deep-5`) at 3%, 7% and 13% on that paper. In dark the ground is the page, and the cells are the light ink of the page (2%, 6%, 12%) with a part of the purple of the brand (3%, 7%, 13%). The pixel highlight of the docs is the lilac (`--color-lilac-pale`). 6px cells, steps of 125ms, the shared lens. The field is empty at the top left (the headline) and dense at the right and at the bottom. No gradient.

### Dark scheme

The dark scheme keeps the blocks of colour and uses the colours of the light scheme, with the paper and the deep in opposite roles: the page goes dark, the inverse stays the deep, and the accent band stays the accent. It adds no darker tone of an accent: a colour that the light scheme does not have makes the two schemes look like two different sites. The comment of the dark block in `tokens.css` has the values and the reasons; each theme block has the data (`--theme-dark-*`).

The site opens in the light scheme, whatever the scheme of the system: the brand is built on the light palette, and its light colours are stronger than the dark ones. Dark is a choice of the visitor: the toggle in the header (`SchemeToggle`) sets it, and the site keeps it for the next visits (`src/lib/colorScheme.ts`). The docs do the same. The product is different: it follows the scheme of the system.

- **The page** is a near black in the hue of the accent (OKLCH L 0.17): the rest between the blocks, as the paper in the light scheme. The primary text (headings, labels), the quiet run of a headline and the strong border are the accent (`--theme-dark-ink`; the purple gives its bright accent, because Iris is the darkest of the six). The running text (the soft and the muted roles) is the paper with a fifth of the accent: a paragraph in the accent is hard to read.
- **The inverse** is the deep of the theme, the same colour as in the light scheme, with the accent as text (Fern on Fern Deep). The purple gives a lighter deep (`--theme-dark-inverse`): Iris Deep is near the dark page. The footer is 0.06 darker, as in the light scheme. The menus of the header keep the paper ink (`surfaceMenu`): a menu shows text to read.
- **The accent band** is the accent, as in the light scheme, with the deep as text: a light island on the dark page. Each role on it has its value of the light scheme (the text, the quiet run of a headline, the borders, a card, a button). An element with the accent as background takes `surfaceAccent`, and the class gives the band and its text. A ground that cannot take the class (the split header) uses the band tokens: `--surface-accent-band`, `--text-on-accent-band`, `-soft`, `-muted`, `-headline-muted`, `--border-on-accent-band-strong`. The band is itself a colour: accent-hued text and the signals are the ink of the band. An element of the docs theme inside a colour theme does not contain an accent ground.
- **Small accent shapes are the accent too.** A pill, a button or a hovered row has the accent and its deep text, as a band, in each theme and also in the docs.
- **The code card** is a little lighter than the page and darker than the inverse. The hairline of the page is the paper ink at 18%: an alpha of the accent is a muddy line.
- **The pictures follow.** On the accent band the silhouette of the closer and the globes draw as in the light scheme (`--surface-pixel-silhouette`, `--surface-pixel-globe-*`). A screen of the scene kit that follows the page gets the chroma of the page and sits a step under it (`global.css`): a window in the ground, not a grey box on it.
- **The docs are neutral.** Their grounds are near black with almost no chroma, their text is the paper ink on each ground, and they have no vivid ink (the docs theme gives its own `--theme-dark-*` data). Their accent band is a dark neutral with the bright accent as text (`--theme-dark-band`, `--theme-dark-band-ink`): only the docs set these.

### Colour: grounds and text roles

The rules below are the whole system. `src/styles/tokens.css` states them, `src/styles/tokens.test.ts` computes every pairing (all roles, all surfaces, seven themes, two schemes) and fails under AA, and `npm run lint:css` refuses a text colour outside the roles.

1. **Three grounds.** Every element sits on one ground: the **page** (`--surface-default` and its tints: `--surface-accent-faint|subtle|muted`, `--surface-inverse-faint`, `--surface-nav-active`, `--surface-status-*`), the **accent** (`--surface-accent`: bright with dark text in the two schemes; the docs have a dark neutral band in the dark scheme) or the **inverse** (`--surface-inverse`, deep in both schemes, light text). The code card (`--code-background`, `--code-*`) is a fourth, small ground.
2. **Canonical text roles**, one set for each ground: page `--text-on-page`, `-soft`, `-muted`, `-headline-muted`; accent `--text-on-accent`, `-soft`, `-muted`, `-headline-muted`; inverse `--text-on-inverse-strong`, `--text-on-inverse`, `-soft`, `-muted`, `-headline-muted`. Each role has 4.5:1 or more on every surface of its ground, in the seven themes and the two schemes. The one exception is `*-headline-muted`: 3:1 or more, for the quiet run of a two-tone headline or display lockup only (large text, 24px or more: a `.display` or `.headline` heading, the quiet words of the Single Source lockup; a `.title` is 20px on phones and takes `--text-muted`). Borders: `--border-on-page|accent|inverse` and `-strong`.
3. **Contextual roles follow the ground, not the theme.** A component that does not paint a ground uses `--text-primary`, `--text-soft`, `--text-muted`, `--text-headline-muted`, `--border-default`, `--border-strong`, `--text-accent`, `--text-positive`, `--text-negative`. They resolve to the canonical roles of the ground that the element sits on. A theme switch (`data-theme`) inside a ground keeps the light or dark text of the ground.
4. **Ground classes.** The element that paints a ground gets the global class of the ground: `surfacePage` (a window of the page inside another ground: a chat, the mega menu), `surfaceAccent` or `surfaceInverse`. The class sets the contextual roles and `color`. A small shape (a pill, a hovered row) that paints the accent or the inverse sets `color` to a canonical role of that ground in the same rule. A button takes its colours from the button roles (`--surface-button*`, `--text-button*`), which the ground class fills: see Buttons. A ground that comes with the viewport or a state (the split header, a hovered row that turns to the accent) cannot take a class: the rule sets a contextual role to the canonical role of the same kind (`--text-muted: var(--text-on-accent-muted)`), and nothing else.
5. **No alpha on text outside `tokens.css`.** A text colour is a token. No `opacity`, no `color-mix()` and no new `--text-*` property on a text colour in a component: every tint of text is a role. `opacity` under 1 is only for an element without text (a picture, a placeholder card), an inactive control or a pressed state, and says so in a disable comment.

A surface as text is a pill: `--surface-default` on a fill of `--text-primary` (an ink pill), `--surface-inverse` on `--text-on-inverse-strong` (the actor of a diagram). The lint accepts them only with the fill in the same rule.

### Named Rules

**The One Hue Rule.** A section uses the three tones of one family. Two accents of different themes never touch inside a section; they meet only at the edge between two bands.

**The Role Not Colour Rule.** Components use only semantic tokens (`--surface-*`, `--text-*`, `--border-*`), named for their role. A hex in a component is a bug.

**The Dark Text On Accent Rule.** All six accents are light. Text on a bright accent is the deep tone. The dark scheme does not change this. The one exception is the docs: their dark band is a dark neutral with light text.

## Typography

**Display and Body Font:** ABC Oracle, with three metric fallback faces (Helvetica Neue, Arial, Roboto). `src/styles/fonts.css` defines them with `size-adjust` and ascent and descent overrides, so that the swap to ABC Oracle does not move the text.
**Mono Font:** Geist Mono (with ui-monospace, Menlo). Code blocks are always 500: the code ground is deep in both schemes. Mono text on the other grounds is 400 on light and 500 on dark (`--type-mono-weight`). The product scenes use it.

**Character:** One grotesque at two weights (400, 500) with tight negative tracking. It reads as engineered and calm, and the two-tone headlines give it a voice. The mono is for code and for the chrome of the product.

### The ladder

One size ladder, in t-shirt steps, in rem (the zoom of the browser enlarges the text). The `--type-*` tokens in `src/styles/tokens.css` hold it. The 1320 values hold at 1920. The fluid steps are two linear segments through the three Figma frames (393, 768, 1320).

| Step  | 393      | 768 | 1320 | Dense    | Roles                                       |
| ----- | -------- | --- | ---- | -------- | ------------------------------------------- |
| `2xs` | 11       | 12  | 12   |          | picture label (only inside a drawn picture) |
| `xs`  | 13       | 14  | 14   |          | caption, mono caps, small code              |
| `s`   | 14       | 15  | 16   | 14/15/15 | label, code                                 |
| `m`   | 16       | 17  | 20   | 16/17/17 | body, long body                             |
| `l`   | fluid 18 | 21  | 24   | 18/19/19 | small title, h4 to h6 in long text          |
| `xl`  | fluid 20 | 25  | 30   | 20/22/22 | title                                       |
| `2xl` | fluid 24 | 30  | 36   | 24/28/28 | section (the docs h2)                       |
| `3xl` | fluid 30 | 40  | 45   |          | headline                                    |
| `4xl` | fluid 37 | 50  | 60   |          | display                                     |

Dense: the docs layout sets `data-density="dense"` on `<body>`, and the `s`, `m`, `l`, `xl` and `2xl` steps take the dense values.

**Headings in long text** (`Prose`, the text from the CMS): h1 is the headline size, h2 the section size, h3 the title size, h4 to h6 the `l` step at 500. A heading has more space above it than below it, so it goes with the text that follows: 60 above h1 and h2, 40 above h3, 30 above h4 to h6; 20 below, 10 below h4 to h6.

### Hierarchy

The sizes in the frontmatter are the 1320px values. Each role has a class in `src/styles/typography.css`.

- **Display** (500, 1.0, -0.05em): stats, the biggest statements. The `.display` class.
- **Headline** (500, 1.0, -0.04em): heroes, chapter headers, statements, quotes. The `.headline` class.
- **Title** (500, 1.1, -0.02em; 1.2 in dense): sub-headlines, FAQ questions, footer titles. The `.title` class.
- **Small title** (500, 1.2, -0.02em): the title of an item in a grid of many items (a post of the blog index). The `.titleSmall` class.
- **Section** (500, 1.2, -0.03em): the docs h2. The `.section` class.
- **Body** (400, 1.3, -0.01em): running text. The `.body` and `.bodyMedium` (500) classes. `.bodyLong` (line height 1.5) is for intros and for any text over two lines, max 560px.
- **Label** (400, 1.0, -0.01em): buttons, nav. The `.label` and `.labelMedium` (500) classes. A label is one line: a text that wraps takes Body.
- **Caption** (500, 1.35, -0.01em): tooltips, notes, dates, metadata. The `.caption` class.
- **Code** (Geist Mono, 1.55, 0): code cards, product chrome. The `.code` and `.codeSmall` classes.
- **Inline code** (Geist Mono, 0.8em of the running text but not under the xs floor, on a faint chip with no border): the mono has wider letters than ABC Oracle, and each letter takes the same width, so 0.8em gives the two the same visual size. The `.codeInline` class.
- **Mono caps** (Geist Mono 500, 1.3, +0.06em, uppercase): diagram panel titles, docs sidebar group names. The one tracked uppercase role. The `.monoCaps` class.
- **Picture label** (Geist Mono 500, 1.4): text inside drawn pictures only. The `.pictureLabel` class.
- **Tabular**: a treatment, not a role. `.tabular` goes on a role: prices, counts, dates, stats.

**Dark grounds.** On `.surfaceInverse` and in the dark scheme, body, long body and caption get +0.01em tracking (the line height stays the same, thus the text has the same height on all the grounds), and mono text on the page is 500 (`--type-tracking-dark` and `--type-mono-weight` in `tokens.css`).

**Floors.** Outside a picture, no text is under 13px on phones and 14px on desktop. Inside a picture, 11px and 12px.

**Headings** have `overflow-wrap: break-word` and `text-wrap: balance`. Paragraphs have `text-wrap: pretty`. `strong` and `b` render at 500. Headings have no default size. A section picks a typography class.

### Named Rules

**The Two-Tone Rule.** A headline says the claim in the text colour, then continues in the quiet run: `--text-headline-muted`, the headline-muted role of the ground (the muted text on the page, a lighter step on the accent and the inverse, at 3:1 or more because the headline is large text). "Modular how you like it. _And steady how you need it._" The muted half never gets its own size or weight. This is the main voice of the site.

**The Two Weights Rule.** ABC Oracle at 400 and 500 only. `strong` is 500. No bold, no italic as decoration, no uppercase tracking except the mono caps role. The product scenes kit renders at the weight 340 of the cms, inside the pictures only.

**The Text Face Rule.** A hero headline can end with a text face (`[••]`, `[•ᴥ•]`, `[•*•]`), joined to the last word so that it never wraps alone. The typewriter can type it and make it wink. The face is our voice.

- **One face for each headline, at most, and it follows an aside.** The headline is a full sentence (it ends with `.`, `?` or `!`), and the muted run adds to it ("Got issues? We're here to help! [••]"). A title in two tones ("Projects from Our / Partners") has no face.
- **No face** on text from the CMS (a plugin, a starter, a partner), on a title alone or on a legal page. The hero adds no face by default.
- **Each page closer with a call to action ends its headline with a face.** The page selects it (`<PageCloser face="…">`) to fit its subject, and the face plays when it comes into view. The closer face is not the face of the hero of the same page.
- **Each face plays its animation, always**: in a typewriter script (`faceStep`), or with the `Face` component (`<Face name="…">`), which plays it when it comes into view, on load, or each time a form error shows. A hero without the typewriter, a section headline, a form message: all use `Face`.
- **The copy names the face** (`face` in `src/data`, a name from `src/lib/motion/faces.ts`). No component writes the glyphs of a face, and no copy has them.
- **The faces do not repeat.** Each face is on 2 heroes or closers at most, on different pages, and each one fits its copy (its `description` in `faces.ts` tells where). The pages of one template (the `/cms` pages) count as one. The 404 has `confused`. `/dev/face-gallery` shows them all.

**The Hero Length Rule.** The h1 of a hero (the headline, the muted run and the face) has 120 characters at most: 3 lines on a desktop, 6 on a phone. A longer description goes in the `intro`, as body text below the h1, not in the muted run. `src/lib/hero.test.ts` checks the copy of `src/data` and the Hero calls of `src/pages` (the length, the face after a sentence, each face on 2 places at most, no face glyphs outside `faces.ts`, the glyphs read only by the components that play them, the typewriter on the marketing pages only); the dev server warns when text from the CMS goes over.

## Layout

One content column of 1160px (`--content-max`), centred, with side padding of 30 / 60 / 80px (`--section-padding-x`). Centred statements cap at 900px (`--headline-max`); a text column at 560px (`--reading-max`). Backgrounds always go to the full width; above 1320px only the colour grows, not the content.

Vertical rhythm comes from the band: `--section-padding-y` is 50 / 60 / 90 / 100px. Inside a band, use only the `--space-*` scale (2px to 160px).

Recurring structures:

- **The band**: one section, one surface, full bleed.
- **The split**: two halves of 50%, accent on the left and inverse on the right (chapter headers, versus splits, the compare table). The text of each half starts at the edge of the centred column (`--content-inset-half`). The split stacks below 1152px. See "The No Cut-Out Rule".
- **The grid of cells**: cells of two columns with alternating tints, as on /philosophy and /pricing, each cell padded with the band padding.
- **The pillar chapter**: a header split, then a scene, then no, two or four feature fragments on the paper surface (`src/data/AGENTS.md`, "The chapter"). A sticky category nav of pills leads through the chapters.

Breakpoints (min-width): 768, 1152, 1320. The scenes switch from the phone drawing to the desktop drawing at 650. Hover effects only inside `@media (hover: hover)`.

### Page themes

Each page has one theme: the theme of the layout (a necessary prop). Purple is the fallback: `:root` has the purple theme. The header, the hero, the page closer and the footer take it, thus a page starts and ends in the same hue. The chapters between them can take other themes (The One Hue Rule applies to each band).

**A reference page takes the hue of its area.** The colour tells the visitor where they are.

| Area                | Theme  | Pages                                                                                                        |
| ------------------- | ------ | ------------------------------------------------------------------------------------------------------------ |
| Help                | orange | `/user-guides`, `/academy`, `/glossary`                                                                      |
| Docs                | docs   | `/docs` (see "The docs theme")                                                                               |
| News                | green  | `/product-updates`, `/blog`                                                                                  |
| Ecosystem           | blue   | `/plugins`, `/starters`                                                                                      |
| Partners            | pink   | `/partners`, `/tech-partners`                                                                                |
| Company and support | purple | `/support`, `/slack`, `/security`, `/legal`, `/contact`, `/company`, `/partner-program`, `/research-program` |
| Brand               | orange | `/brand`                                                                                                     |

**A marketing page takes the hue of its first chapter**, or of its hero when it has no chapters. The page reads the theme from the data of the first chapter, not from a literal, thus the page and its row in the product list of the home page change together (`src/data/home.ts`).

The pages with no chapters have a chosen hue: `/pricing` purple, `/case-studies` orange, `/philosophy` green, `/wall` pink, `/404` yellow. `/compare/[slug]` is blue, as the pages for buyers.

The same six hues serve the areas and the pillars. On a reference page the hue is the area; on a marketing page it is the pillar. They meet only through links, never on one page.

**The ground of the hero.** A marketing page has its hero on the page ground: the scene or the typewriter carries it. A reference page has its hero on the accent: the band of colour marks the area. The Partners area is the exception: its heroes are on the page ground, because the logo of a partner keeps its own colours there. On `/partners` the accent marks the area one band lower, in the band with the counts and the map. An article (a post, an entry of the changelog) has the header on the accent, above the header of the article on the page ground. No hero is on the inverse: the footer holds the inverse at the end of the page. The header always takes the ground and the theme of the hero.

**The ground of the closer.** The page closer is on the inverse (the `tonal` palette). The footer, with the "Questions? Ask away [••]" band, is on `--surface-inverse-deep`: the inverse of the same hue, 0.06 darker in OKLCH lightness (0.03 in the orange theme: Ember Deep is near black, and 0.06 darker is black). Thus the closer and the footer are two deep blocks in one hue, and the end of the closer stays visible. See "The Second Deep Rule". An accent palette (`silhouette`, `onAccent`) is only for a page whose last band above the closer is on the inverse, thus three deep blocks never stack. In the dark scheme the silhouette is the bright accent: a dark subject does not show on the dark band.

### Named Rules

**The No Cut-Out Rule.** A half of a split, or a cell of a grid, never has the colour of the block above or below it. With the same colour, the half and the block are one L-shape, and the other half looks cut out of it. Two full bands of the same colour, one after the other, are not this defect. The fix depends on the ground:

- On the inverse: one of the two blocks takes `--surface-inverse-deep` (see "The Second Deep Rule").
- On the page: the half or the cell takes `--surface-accent-faint` (the Professional plan of /pricing under the hero, the quiet cells of the benefits of /partner-program).
- On a tint: the band takes a different ground (the importer banner under the compare table is on the inverse, because the tints are the columns of the table).

**The Second Deep Rule.** `--surface-inverse-deep` is the inverse of the same hue, 0.06 darker in OKLCH lightness. It has one job: a deep block that touches a block on `--surface-inverse` and must not join it. It is never a third ground, a darker look for a section, or the ground of a card. The text on it is the text of the inverse (`--text-on-inverse*`, in the same rule). These are all its uses, and the lint refuses a file that is not in `SURFACE_FILES` (`src/lib/tokens/contract.ts`):

- The footer and its "Questions?" band, below the page closer.
- The contact card, above an inverse band.
- The field of the Product menu, in the inverse menu.
- The frame of a diagram in a chapter (`ChapterSplit`), below the inverse half of the header. A product screen is not on it: the split continues behind the screen.
- The inverse half of a `VersusSplit`, between the hero and the reasons band, and above the page closer.

For a new use: make sure that the two blocks touch and that one of them is a part of a split, add the file to `SURFACE_FILES` with its reason, and add it to this list. Two blocks on the deep inverse never touch.

**The Same Hue At Both Ends Rule.** The header, the hero, the page closer and the footer have the theme of the page. Two inverse surfaces of different hues never touch.

**The Full Bleed Rule.** A coloured surface reaches the edges of the viewport. A coloured box that floats in the column with page margins around it is not part of this system. Inside a modal, the edges are those of the card (see "Modals").

## Elevation & Depth

Completely flat. There are no shadows, at rest or on hover. Depth comes only from the change of surface: paper, accent, inverse. A popover, a dropdown, the search panel or a product window separates from what is under it with a surface change and a 1px hairline, not a shadow. Hairlines are `--border-default` (the deep at about 11%) or an inset `box-shadow: inset 0 -1px` used as a rule, never as a blur.

### Named Rules

**The Flat, No Exceptions Rule.** No `box-shadow` with blur, no `drop-shadow`, no glow, in the site and in the docs. There are no shadow tokens. A photo in a diagram has no shadow and no ring.

**The Space Before Line Rule.** Space separates. The test: take the line away. If the groups still read, the line goes. A line stays only when it has a job that space cannot do:

- Rows that open or change their height: the list of "Meet the product", the questions of an FAQ. Without the line, the text of the open row is between two titles and belongs to neither.
- Values to compare across columns: a table (the plan comparison).
- The edge of a bar that sticks over content that scrolls under it (the header, the category nav), and the edge of the breadcrumb band.
- A box of form fields.

Items that have a structure of their own (a label and a value, a number and a title and a text, a date and a title and an author) have space between them and no line: the facts of a sidebar, the steps, the posts of the blog index and of the related posts, the cards of the partners and of the tech partners, the rows of the plugins, the chapters of the user guides and of a course, the letters of the glossary. Space above a group is larger than space between its items, thus a month of the product updates still reads as a group. A line is never an ornament, and never the answer to items that are too near: give them more space. The one exception is the rows of the product updates: each row is one large link, thus a hairline between the rows shows where one link stops and the next starts (on the home, also above the closing link). On the changelog index, the month heading has space under it, thus the hover fill of the first row does not touch it.

No gradients: surfaces are solid, and the edge of a band cuts its content hard. One exception: a short fade at the edge of an area that scrolls (a row of tabs, a nav, a list in a card) tells that there is more content. The fade shows only at an edge that has more content.

## Shapes

Two families of form. Controls are pills: buttons, tabs, category nav items and switches use a full radius. Surfaces are square: bands, cells, halves and plan cards have no radius at all. The product scenes are the one exception: a frame of the product has only its top-left corner rounded (12px; 4px on phones), because the band cuts it on the right and the bottom. A thin hairline in a mix of the accent and the deep follows the cut edges.

Small radii: 4px for tooltips and the windows inside a scene, 8px for inner screens, form notes and the card of a modal, 12px for code cards.

## Components

### Buttons

Friendly and direct: a pill that says where it goes. The ground under the button sets its colours, thus a button has no colour prop: the `Button` component (`src/components/Button/`) takes a `variant`, and the button roles of `src/styles/tokens.css` resolve on the ground. `src/styles/tokens.test.ts` checks every state on every ground, theme and scheme. `/dev/button-gallery` shows them all.

- **Shape:** full pill (9999px). An arrow `→` follows the label by default; `arrow={false}` drops it.
- **Sizes** (`size`):
  - **m** (the default): 40px tall, 16px of air at each side, `.labelMedium` (500). A control that sits next to a button (a split action, an icon button, a page number) is 40px too.
  - **l:** 48px tall, 20px of air at each side, `--type-m` at 500, 24px leading images. For a moment that asks for one action: a hero, a page closer. The buttons of a group have one size.
- **Variants:**
  - **Solid** (the default): the main action. The colour that contrasts most with the ground, with the colour of the ground as text: the deep on the page and on the accent, the accent on the inverse.
  - **Soft:** the secondary action, next to a solid or an accent. A faint tint of the deep (of the accent on the inverse), with the primary text.
  - **Accent:** the loudest action, on the page only: the accent as fill, the deep as text (the hero "Get Started"). On the accent and on the inverse it is the same as solid.
- **Hover:** the colours swap instantly, without a transition. Soft and accent go to the colour that contrasts most with the ground: the deep on a light or a bright ground (the page in the light scheme, the accent), the paper on a dark ground (the page in the dark scheme, the inverse, the dark band of the docs). Solid is already that colour at rest: it goes to the accent on the page in the light scheme, and to the paper everywhere else (the docs page in the dark scheme: the accent). On the accent and on the inverse, accent is the same as solid. Active keeps the hover and adds 80% opacity. Focus is a 2px outline in the current colour, 2px offset. Disabled is 40% opacity.
- **Leading logos:** a row of up to three overlapping logos (20px, 24px in size l) leads the label ("Explore Integrations"). The arrow stays optional.
- **Contact card:** a button that reaches a person (`contact`: `sales`, `partners`, `support`) is a plain pill, with no photo. On hover and on keyboard focus, a card rises above it: the 40px portraits of the people who answer, their names and the role (muted), from the TeamMember records of the CMS (`src/components/ContactCard/contacts.ts`). The card is on the deep inverse surface of the footer (`--surface-inverse-deep`) on every ground, with an 8px radius and no shadow. Touch shows no card: the link goes straight to its page. Every sales, partner and support button has it; a button inside a link does not. The page closer band ("Questions? Ask away", to `/support`) has the support card too.
- **A button inside a link** (a preview that links): `<Button as="span">`, and the link sets the hover of the span with `--surface-button-hover` and `--text-button-hover`.
- **A tint without a ground class** (an accent-subtle cell) is part of the page: its buttons take the page values.

### Chips (category nav, tabs)

- **Style:** pill, `.labelMedium` (500), muted text. The current item gets a faint tint of the deep and the full text colour. A tint pill slides to the current item (300ms, cubic-bezier(0.3, 0, 0, 1)).
- **State:** the nav sticks to the top. A hairline appears under it only when it is stuck.

### Cards / Containers

There are few cards. Content sits in bands, cells and halves.

- **Corner Style:** square.
- **Background:** the surface of the band, or a tint of the accent (`-subtle`, `-faint`) to alternate cells.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** none. Space separates two rows or two cells (see "The Space Before Line Rule").
- **Internal Padding:** the band padding (`--section-padding-y` and `--section-padding-x`).
- **Hover:** a cell or a row that is one link (a case study, a partner, a post, a product update) fills with the accent, instantly, and its text takes the roles of the accent. Never a tint: a tint next to a hairline is a pastel with an outline. The tints are for cells at rest, for controls (a field, a nav item) and for the docs. A cell with a cover has no fill: its title takes an underline, and the cover has its own hover. On a blog cover the seam walks 8 columns to the right in 400ms, by whole columns on an ease-out curve, and walks back when the pointer leaves (no walk with reduced motion); on a chat cover the reply bubble moves.

### Modals

A modal is a small page, not a box of boxes. The search (`src/components/docs/Search`) is the reference, and the dialog that compares the Free plan and the Professional plan (`src/pages/pricing/_sub/FreeLimitsDialog.astro`) follows it.

- **Card:** below 768, a sheet that fills the screen. From 768, a card in the centre of the viewport, on the page ground (`--surface-default`), with the 8px radius and no shadow. The card is as tall as its content, and not taller than the viewport less 30px at the top and at the bottom: it never has empty space below its content. The page behind it is dimmed with `--scrim-modal`. In the dark scheme, a 1px ring in `--border-default` shows the edge of the card. The radius is the only one: nothing inside the card has a radius, except the controls (pills).
- **Bands, not boxes:** the Full Bleed Rule applies inside the card. A coloured surface (a note, a warning, a row with a tint, the row under the pointer) goes from side to side of the card. A coloured box with a radius and a margin around it is not permitted. The card cuts the bands at its edges.
- **Warning band:** a warning in a modal has the signs of a warning callout of the docs: the warning tint (`--surface-status-warning`), the triangle icon (`TriangleAlert`, 20px) and the title (500) in `--text-status-warning`, and the detail in `--text-soft`. The icon is at the inset, in the centre of the first line, and the text is a column at its right.
- **One inset:** only the text has side padding: 20px on a sheet, 30px on a card. The title, the text of each band and the first and the last cell of a table start and stop on this line. The icon of the close button, not its circle, is on this line too.
- **Top row:** the title (`.title`) at the left and the close button at the right (a 40px circle, a muted icon of 20px). When a band of colour follows, the row has no line at the bottom: the change of surface separates them. When content on the page ground follows (the results of the search), a hairline separates them.
- **Scroll:** when the content is taller than the card, the top row and a band directly below it stay, and only the content below them scrolls. The bottom edge of the card ends the last row, with no padding and no line after it.
- **Tables:** a table in a modal has a row for each record, with a hairline between the rows (values to compare across columns) and the faint tint (`--surface-accent-faint`) on each second row. A value and its note are on one line, the note muted, after a dot ("3 · €39/mo per extra project"). Below 768, the name of the row is on its own line, the values are in two columns below it, and the note is on its own line with no dot.
- **Motion:** the card comes 10px from above and fades in (160ms, ease-out), and the scrim fades in. With reduced motion, they show at once.

### Inputs / Fields

- **Style:** no border at rest, Label above the control, padding 30px, square by default.
- **Focus:** a 2px ring in the deep (`--border-strong`) drawn inside the field. Hover fills with the faint accent.
- **Error / Disabled:** error text in `--text-negative`.
- **Box:** the fields of a form sit in a FormBox (`src/components/FormBox`, Astro and React): a box with a 1px line in `--text-soft` and the medium radius, one row for each line of fields, the same line between the rows and between the cells of a row (a row is a stack below 768). The contact forms and the docs forms (Clone and Deploy buttons) use it; a React island takes `FormFieldReactComponent` and the control classes of `src/components/FormField/ReactComponent.tsx`.

### Navigation

- **Header:** 82px, on the surface of the page or of the hero band, with no line at the bottom: it runs into the hero. The logo is at the left, the links start 40px after it, the actions are at the right. "Get Started" is a pill button.
  - The links (`.labelMedium`) are 40px pills like the chips. One tint pill (`--surface-inverse-faint`) slides between the items (300ms, `cubic-bezier(0.3, 0, 0, 1)`): to the item under the cursor or with the focus, else it rests on the open item or on the group of the page that the visitor reads.
  - The header sticks to the top. When the visitor scrolls down past it, it slides up out of view; when the visitor scrolls up by 10px or more, it slides back (200ms, the same curve). It stays while a card or the mobile menu is open, and while the pointer or the focus is in it.
  - After a scroll of more than its height it is 64px tall and on the page ground on all pages, with a hairline at the bottom.
  - While it shows, `--header-offset` is its height (82px or 64px), else 0. Each sticky element adds it to its top (or uses `--sticky-offset`, which contains it), thus it moves down with the header.
- **Dropdown cards:** a card hangs from the bottom of the header under its item, with a width that comes from its columns (one for Customers and Partners, two for Product and Resources). The item of the tint pill (under the cursor, open, or of the page) is wide: its label has the 16px of a button at each side, and the other items have 10px, because the bar has no room for six wide items. When the wide item changes, the labels slide to their new places with the duration and the curve of the pill (a translate, not a change of layout at each frame). This is the one place where a hover moves its neighbours. The text of a card starts under the label of its item. A card with one column and no promo is compact: 40px of air on all sides, and no heading when the heading repeats the label of the item. Philosophy and Pricing are plain links.
  - The card is a field of the deep of the page theme (light text), as the footer, with no border: it stands apart from a page hero and from an accent hero. The tint pill of the open item stays the faint tint.
  - The air is one step: 40px around the card and between its sections, 16px under a heading, 12px between the links. Muted headings, `.title` links, muted descriptions.
  - One shell holds every card: from closed it grows down from the header (260ms) and the rows arrive 20ms apart; from another card it glides to the new place and size (300ms, the same curve) while the two contents cross-fade. With reduced motion, the swaps are instant.
  - The Product card has a field at its right with the ground of the footer: the invitation to the demo (title, muted line with a face, solid button, and a pixel hand that stands on the bottom edge). The face plays and the hand mounts when the menu opens for the first time on the page: the hand comes in once and stays in its OK pose, and it pauses when the menu closes.
  - No other card has a field, and the mobile menu has none: the menus are a map of pages, the demo is the one action, and the demo is not usable on a phone.
- **Breadcrumb:** each detail page that has an index (a post, a plugin, a partner, a chapter) has a band of 64px directly below its hero, on the page ground, with a hairline at the bottom (`src/components/Breadcrumb/`). `/cms/*` and `/compare/*` have no index and no band.
  - At the left, `←` and the trail of the pages above, as muted `.labelMedium` links joined by `/` (an underline on hover). The trail is short, one or two items (`src/data/breadcrumbs.ts`, then a category, a course or a partner from the CMS). The same trail gives the `BreadcrumbList` JSON-LD.
  - At the right, the actions on the page (MarkdownActions, neutral variant), hidden on phones.
  - The band sticks to the top, below the header while the header shows. When it sticks, the trail ends with `/` and the name of the page in the text colour: they fade in, come 8px from the left and get sharp from a 4px blur (320ms, `cubic-bezier(0.23, 1, 0.32, 1)`; with reduced motion, only the fade). When the band stops to stick, the name goes at once.
  - One line always: the last item that shows truncates with an ellipsis.
  - Other sticky elements add `--sticky-offset` (the header offset, plus 64px when the band is on the page) to their top.
- **Footer:** on `--surface-inverse-deep` of the page theme: a little darker than the page closer above it. It has a `.headline` closing line with a text face, five columns of links in the on-inverse colours (seven to nine links each; below 1152 the groups flow in balanced text columns), a status line with a dot, and a last bar with the logo, the legal links and the company line. On touch, each link is a row of 44px.

### Heading anchors

- **HeadingAnchor** (`src/components/HeadingAnchor/`): the link to a heading, on the reference surfaces that visitors quote: docs, glossary, academy, READMEs and blog. Marketing pages have none: their chapters come from the navigation. The mark is the Lucide `Link` icon, muted, 0.7em, in a box of 24px or more. It never goes alone on a new line: `text-wrap: balance` gives it a word next to it, and a heading that is one long token is a row (the error codes of the docs). It shows when the pointer is on the heading, on keyboard focus, and always on a screen with no hover. A click copies the full URL and follows the link; for one second the icon is the Lucide `Check`. The target stops below the sticky bands (`--sticky-offset`, or `--anchor-offset` in the docs) and gets an accent ring that fades. Each `h1`–`h6` with an id has this offset, also with no anchor (legal, security). A heading from Markdown gets the same markup from `autolinkHeadings`.

### Code card (signature)

A deep window in the theme hue (`--code-background`), 12px radius, max 500px wide, Geist Mono. Tabs are pills, and the current tab takes the accent. Line numbers are faint. Notes can point at a token with a 1px leader line that draws itself.

### Product scene (signature)

The product UI drawn in code (`@datocms/product-scenes`) inside a frame cut by the band. Real field names, and one invented project for each page (`src/scenes/AGENTS.md`, "The stories"). The scene can play a short sequence in view. It never shows what the product cannot do.

### Pixel videos (signature)

The human, playful moment of each page: a hand that waves, a thumbs-up, a dancer, drawn as big flat squares in the colours of the theme. Real footage (or an animated emoji), keyed and reduced to three tones of cells. It is never a photo or an `.mp4`.

- **Where:** in the page closer: the closing call to action, then the video band (494px tall at most, `min(494px, 75vw)`), then the "Questions? Ask away [••]" band. The band is part of the footer and has its deeper surface. One theme, never a grid. The theme is the theme of the page, the same as the footer; the ground is in "Page themes". The one exception is the demo field of the Product menu (see Navigation): a small clip with larger cells and no lens, which mounts when the menu opens.
- **Cells:** every video has the same square size on screen. Hands are 80 cells tall, full bodies 120. Each cell is one square with a thin stroke; no blur, no anti-aliasing, no tone curve on the footage.
- **Colour:** a palette gives the full look, always from the theme tokens, never a colour of its own. Three layers (dark, midtone, highlight) take the inverse, the accent and the paper tones. The usual palettes are `tonal` (on the inverse), `onAccent` (dark squares on the accent) and `silhouette` (a dark figure on the accent, for dark subjects). A video that needs a different look gets a new palette, not a setting.
- **Edges:** the ground of the palette fills the band beyond the video. A subject that the frame cuts (an arm from the right) stays on that edge of the band.
- **Interaction:** a lens under the pointer that magnifies and reshapes the squares (the same lens, in cells, for every video).

### Pixel images

The same language on photos: the image of a card (a post card, a media card) shows its pixel version on hover. 160 cells wide, five tones (deep, shadow, accent, highlight, white), and it "breathes" in 125ms steps (a period of 4s), so it moves like pixel art, not like a video. Portraits and avatars take the theme hue with `mix-blend-mode: luminosity` or `multiply`.

### OG card

The page of the site at the scale of a social feed: a PNG of 1200×700 (`src/pages/og-card/`, drawn with satori and sharp), on the paper of the theme of the page (the hue of its area). The top row holds the wordmark and the kicker of the page, as the header holds the logo and the path. The headline is in two tones: the title in the ink, then the excerpt in the quiet run; when the two go over the length of a hero headline, the excerpt is the intro below the title. The chips of the page are at the bottom, with a `+N` chip for the rest. The card is a split: the text on the paper at the left, the picture on the full height at the right. A mark is never drawn as cells: the logos must stay as their owners drew them. The card of a partner shows its logo as the original file, in its own colours, on a white half (`--surface-raised`, as the plate of the partner hero), with a hairline (`--border-default`) against the paper; logos get the same area, not the same width, so a wide logo and a square logo look the same size. Every other card has a band of the accent with the DatoCMS wordmark in the text colour of the accent, and then the top row has only the kicker. A kicker that starts with "DatoCMS" loses the name, and stays on one line. The intro below the title has the line height of long body (1.5). The sizes are the sizes of the site at 1320px, times two. The colours come from `tokens.css` through `_resources/palette.ts`, which a test keeps equal to the tokens. No face: the text is from the CMS.

### Diagrams (signature)

A picture of what DatoCMS does when the subject is not a screen of the cms: the real-time stream, the wall of cached pages, the media pipeline, the integrity of the schema. All diagrams speak one grammar, so the eye learns it once: **a pill does the work, a pulse is data that moves, a ring is what changed.**

- **Surface:** the inverse sheet of the band, inside a `whole` frame (no frame drawn, nothing cut), 960px at most, top-down on phones. A diagram in a fragment sits on the surface of the page, in the scheme of the page (`data-diagram-surface="page"`, and the ground `surfacePage` on the `fill` fragment): light in the light scheme, dark in the dark scheme.
- **Pill:** the actor or the event. 28px tall, full radius, Geist Mono at `.codeSmall` size, the DatoCMS mark at 14px. Light on the inverse (`--text-on-inverse-strong`). An event pill shows one event and its time; the next one replaces it.
- **Track:** a line, 1.5px, quiet (`--border-on-inverse-strong`) and always drawn. No arrows, no dashes.
- **Pulse:** a short 2px dash of the accent that runs along the track once: data on the move.
- **Panel:** a container, 8px radius, a surface darker than the inverse (the inverse mixed with 35% black), a 1px ring and a title in the `.monoCaps` role.
- **Change:** the ring and the tint of the accent. One accent only (`--text-on-inverse`). Never red: a purge or a deletion is the product at work, not a failure.
- **Motion:** two curves, a strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for enter, exit and ping, and a strong ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)` for travel and draw. Durations from 0.32s (fade) to 1s (travel, settle). Each step waits for the one before: the pill, then the lines, then the pulse, then the ring. Nothing appears in one frame. The still (the last step) is the markup.
- **Show the claim, not the mechanism.** A wall of pages that change beats a boxes-and-arrows chart of the CDN.

### Other pictures

Each kind has one language, used by every picture of that kind: the neutral chat (a transcript with no avatar and no product's bubbles), the neutral terminal (mono, a prompt glyph, a block cursor, real CLI output), and a browser with an invented site. A feature that is not the cms (images, video, cache tags, real-time) gets code, a diagram or a before/after, never a fake UI. Rules for all pictures: `src/scenes/AGENTS.md`.

### Two-tone headline with typewriter (signature)

Only a marketing hero types, and each marketing hero types (a reference page, an article or a legal page never types). The 120 characters of the Hero Length Rule keep the typing under approximately 2.5 s, thus the buttons come soon. Hero headlines type themselves in at a human rhythm. The cursor is a bar that becomes the text face. The final text is in the DOM, and reduced motion shows it at once. The buttons fade in (150ms) after the typing.

## Do's and Don'ts

### Do:

- **Do** give each section one theme and one surface, full bleed, and change the theme only between bands.
- **Do** give each page the theme of its area (a reference page) or of its first chapter (a marketing page), and let the header, the hero, the closer and the footer take it.
- **Do** write headlines in two tones: the claim, then the muted aside.
- **Do** use the split (accent half | inverse half) to put a claim next to its proof.
- **Do** show the product as a code-rendered scene, cut by the edge of the band, with only its top-left corner rounded.
- **Do** use only the semantic tokens and the `--space-*` and `--type-*` scales, and check every change in both schemes.
- **Do** give the element that paints a band its ground class (`surfaceAccent`, `surfaceInverse`, `surfacePage`), and set `color` to a role of that ground in the same rule as the background.
- **Do** keep motion short and in view only: 150 to 400ms, ease-out or cubic-bezier(0.3, 0, 0, 1), and the final state without JS. Diagrams use their own two curves and step one thing at a time.
- **Do** draw a new diagram with the shared grammar (`src/scenes/diagram/`): pill, track, pulse, panel, ring, one accent.
- **Do** put a pixel video only in the page closer or in the demo field of the Product menu, with a palette from `src/lib/pixel-video/styles.ts`.

### Don't:

- **Don't** use a shadow of any kind, also on popovers and product windows.
- **Don't** use grey. Every neutral is the deep of the theme at an alpha.
- **Don't** dim text with `opacity` or `color-mix()`. The quiet text is `--text-muted`; the quiet run of a headline is `--text-headline-muted`.
- **Don't** round a band, a cell or a half, or float a coloured box with margins inside the column.
- **Don't** put light text on a bright accent: all six accents take the deep text. (The one exception is the dark band of the docs: `surfaceAccent` does it.)
- **Don't** add a third font weight, a bold, a tracked uppercase text outside the mono caps role or a second typeface for display.
- **Don't** use screenshots, stock photos or AI imagery where a scene, pixel art or a real customer photo can go.
- **Don't** mix two accents of different themes inside one section.
- **Don't** give the header, the closer or the footer a theme that is not the theme of the page, and don't put a hero on the inverse.
- **Don't** use arrows, dashed lines, red or a second accent in a diagram.
- **Don't** give a pixel video colours of its own, a blur or a tone curve: a new look is a new palette.
- **Don't** take a pattern from a page that is not in the reference list (see the comment at the top) without asking.
