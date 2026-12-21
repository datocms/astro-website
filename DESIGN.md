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

### The families

A section picks its theme with `data-theme`; the children inherit. The theme of each page is in "Page themes" (Layout). The pillars: Editing is green, Developers is purple, AI is blue, Media is pink. The home page is orange.

- **The accent** is light in each theme, so text on it is always the deep. It is a full band, the accent half of a split, a button.
- **The deep** is the text, the inverse band, the footer.
- **The paper** is the page: a white that leans to the hue of the accent.

The six accents follow one rule in OKLCH: each accent keeps the lightness and the hue of overnice's value, and its chroma is 82% of the most chroma that sRGB gives at that lightness and hue. The percentage aligns them: a colour at the edge of sRGB looks neon next to the others, and a colour far from it looks faded. Bubblegum and Iris are darker than the rule gives, because at their lightness 82% is a pastel. Do not make an accent lighter to make it softer: a lighter orange is a salmon. The comments of the theme blocks in `tokens.css` have the values and the reasons. Keep the rule when you add or change a hue.

### Signals, code and pixels

- **Signal Green** (signal-green, `--surface-positive`) and **Signal Red** (signal-red, `--surface-negative`): a change applied, something deleted or refused. Only in diagrams, status and form feedback. They do not change with the theme.
- **Code Espresso** (code-espresso, the `--code-background` of the yellow theme) and the `--code-background` of the other themes: the background of a code card. It is a calmer, deeper shade of the theme deep than the inverse surface. The syntax colours come from one OKLCH rule (see the comment in `tokens.css`).
- **Pixel highlights** (`--theme-pixel-highlight`): the brightest cells of the pixel pictures, a light partner of the accent. Each theme sets its own in `tokens.css`.

### Neutral

There is no grey. The neutrals are the deep tone of the theme at an alpha, and each theme sets the alpha that gives 4.5:1 on its ground. The hairline border is the deep at about 11% (in the dark scheme, the paper ink at 18%: a light line on a dark page needs more alpha). **White** (white) is only for a card that sits on a surface that stays light. The docs theme is the exception: its neutrals are greys.

### The docs theme

The docs are a tool, not a story, thus they have a theme of their own: `docs`. Only the docs layout uses it. The dashboard and its login pages (in the `web` repository) take the same colours.

The page is neutral: white paper, an ink with no hue (Docs Ink), greys. The orange of the brand is the one hue, and it is small: a mark here and there, never a band or a large fill, and never text in the light scheme (a dark orange is a brown). The callouts have their own hues, not the hue of the theme.

All the rules of the docs: `src/components/docs/AGENTS.md`.

### Dark scheme

The dark scheme keeps the blocks of colour and uses the colours of the light scheme, with the paper and the deep in opposite roles: the page goes dark, the inverse stays the deep, and the accent band stays the accent. It adds no darker tone of an accent: a colour that the light scheme does not have makes the two schemes look like two different sites. The comment of the dark block in `tokens.css` has the values and the reasons; each theme block has the data (`--theme-dark-*`).

The site opens in the light scheme, whatever the scheme of the system: the brand is built on the light palette, and its light colours are stronger than the dark ones. Dark is a choice of the visitor: the toggle in the header (`SchemeToggle`) sets it, and the site keeps it for the next visits (`src/lib/colorScheme.ts`). The docs do the same. The product is different: it follows the scheme of the system.

- **The page** is a near black in the hue of the accent (OKLCH L 0.17): the rest between the blocks, as the paper in the light scheme. The primary text (headings, labels), the quiet run of a headline and the strong border are the accent (`--theme-dark-ink`; the purple gives its bright accent, because Iris is the darkest of the six). The running text (the soft and the muted roles) is the paper with a fifth of the accent: a paragraph in the accent is hard to read. The body role (`--text-body`) is the same paper ink at full strength, for a block of data (the plan comparison): a table in the accent is a wall of colour, and the accent stays on its headers and its checks.
- **The inverse** is the deep of the theme, the same colour as in the light scheme, with the accent as text (Fern on Fern Deep). The purple gives a lighter deep (`--theme-dark-inverse`): Iris Deep is near the dark page. The footer is 0.06 darker, as in the light scheme. The menus of the header keep the paper ink (`surfaceMenu`): a menu shows text to read.
- **The accent band** is the accent, as in the light scheme, with the deep as text: a light island on the dark page. Each role on it has its value of the light scheme (the text, the quiet run of a headline, the borders, a card, a button). An element with the accent as background takes `surfaceAccent`, and the class gives the band and its text. A ground that cannot take the class (the split header) uses the band tokens: `--surface-accent-band`, `--text-on-accent-band`, `-soft`, `-muted`, `-headline-muted`, `--border-on-accent-band-strong`. The band is itself a colour: accent-hued text and the signals are the ink of the band. An element of the docs theme inside a colour theme does not contain an accent ground.
- **Small accent shapes are the accent too.** A pill, a button or a hovered row has the accent and its deep text, as a band, in each theme and also in the docs.
- **The code card** is a little lighter than the page and darker than the inverse. The hairline of the page is the paper ink at 18%: an alpha of the accent is a muddy line.
- **The pictures follow.** On the accent band the silhouette of the closer and the globes draw as in the light scheme (`--surface-pixel-silhouette`, `--surface-pixel-globe-*`). A screen of the scene kit that follows the page gets the chroma of the page and sits a step under it (`global.css`): a window in the ground, not a grey box on it.
- **The docs are neutral**, with a dark neutral band in the place of the accent band: `src/components/docs/AGENTS.md`.

### Colour: grounds and text roles

The rules below are the whole system. `src/styles/tokens.css` states them, `src/styles/tokens.test.ts` computes every pairing (all roles, all surfaces, seven themes, two schemes) and fails under AA, and `npm run lint:css` refuses a text colour outside the roles.

1. **Three grounds.** Every element sits on one ground: the **page** (`--surface-default` and its tints: `--surface-accent-faint|subtle|muted`, `--surface-inverse-faint`, `--surface-nav-active`, `--surface-status-*`), the **accent** (`--surface-accent`: bright with dark text in the two schemes; the docs have a dark neutral band in the dark scheme) or the **inverse** (`--surface-inverse`, deep in both schemes, light text). The code card (`--code-background`, `--code-*`) is a fourth, small ground.
2. **Canonical text roles**, one set for each ground: page `--text-on-page`, `-body`, `-soft`, `-muted`, `-headline-muted`; accent `--text-on-accent`, `-soft`, `-muted`, `-headline-muted`; inverse `--text-on-inverse-strong`, `--text-on-inverse`, `-soft`, `-muted`, `-headline-muted`. Each role has 4.5:1 or more on every surface of its ground, in the seven themes and the two schemes. The one exception is `*-headline-muted`: 3:1 or more, for the quiet run of a two-tone headline or display lockup only (large text, 24px or more: a `.display` or `.headline` heading, the quiet words of the Single Source lockup; a `.title` is 20px on phones and takes `--text-muted`). Borders: `--border-on-page|accent|inverse` and `-strong`.
3. **Contextual roles follow the ground, not the theme.** A component that does not paint a ground uses `--text-primary`, `--text-body`, `--text-soft`, `--text-muted`, `--text-headline-muted`, `--border-default`, `--border-strong`, `--text-accent`, `--text-positive`, `--text-negative`. They resolve to the canonical roles of the ground that the element sits on. A theme switch (`data-theme`) inside a ground keeps the light or dark text of the ground. `--text-body` is the text of a block of data: the primary text in light and on the accent and the inverse, the paper ink of the running text on the dark page.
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

Items that have a structure of their own (a label and a value, a date and a title and an author) have space between them and no line: the facts of a sidebar, the posts of the blog index, the cards of the partners. Space above a group is larger than space between its items. A line is never an ornament, and never the answer to items that are too near: give them more space. The one exception is the rows of the product updates: each row is one large link, thus a hairline between the rows shows where one link stops and the next starts.

No gradients: surfaces are solid, and the edge of a band cuts its content hard. One exception: a short fade at the edge of an area that scrolls (a row of tabs, a nav, a list in a card) tells that there is more content. The fade shows only at an edge that has more content.

## Shapes

Two families of form. Controls are pills: buttons, tabs, category nav items and switches use a full radius. Surfaces are square: bands, cells, halves and plan cards have no radius at all. The product scenes are the one exception: a frame of the product has only its top-left corner rounded (12px; 4px on phones), because the band cuts it on the right and the bottom. A thin hairline in a mix of the accent and the deep follows the cut edges.

Small radii: 4px for tooltips and the windows inside a scene, 8px for inner screens, form notes and the card of a modal, 12px for code cards.

## Components

The rules here are for every page. The rules of one component are next to its code, in an `AGENTS.md` file: each entry below names the file.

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
- **Hover:** the colours swap instantly, without a transition. A soft or an accent button goes to the colour that contrasts most with the ground. A solid button has that colour at rest, thus it goes to the accent or to the paper. The button roles in `tokens.css` have each case. Active keeps the hover and adds 80% opacity. Focus is a 2px outline in the current colour, 2px offset. Disabled is 40% opacity.
- **Leading logos:** a row of up to three overlapping logos (20px, 24px in size l) leads the label ("Explore Integrations"). The arrow stays optional.
- **Contact card:** a button that reaches a person (`contact`: `sales`, `partners`, `support`) shows a card with the people who answer, on hover and on keyboard focus: `src/components/ContactCard/AGENTS.md`.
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
- **Hover:** a cell or a row that is one link (a case study, a partner, a post, a product update) fills with the accent, instantly, and its text takes the roles of the accent. Never a tint: a tint next to a hairline is a pastel with an outline. The tints are for cells at rest, for controls (a field, a nav item) and for the docs. A cell with a cover has no fill: its title takes an underline, and the cover has its own hover (`src/components/PixelCover/AGENTS.md` for a blog cover; on a chat cover the reply bubble moves).

### Modals

A modal is a small page, not a box of boxes.

- **Card:** below 768, a sheet that fills the screen. From 768, a card in the centre of the viewport, on the page ground, with the 8px radius and no shadow, as tall as its content. The page behind it is dimmed with `--scrim-modal`.
- **Bands, not boxes:** the Full Bleed Rule applies inside the card. A coloured surface goes from side to side of the card, and nothing inside the card has a radius, except the controls (pills).
- **One inset:** only the text has side padding: 20px on a sheet, 30px on a card. All the content starts and stops on this line.

The search of the docs is the reference. The other rules (the top row, the scroll, a warning band, a table, the motion): `src/components/docs/Search/AGENTS.md`.

### Inputs / Fields

- **Style:** no border at rest, Label above the control, padding 30px, square by default.
- **Focus:** a 2px ring in the deep (`--border-strong`) drawn inside the field. Hover fills with the faint accent.
- **Error / Disabled:** error text in `--text-negative`.
- **Box:** the fields of a form sit in a FormBox: `src/components/FormBox/AGENTS.md`.

### Navigation

- **Header:** 82px, on the surface of the page or of the hero band, with no line at the bottom: it runs into the hero. It sticks to the top, slides out of view when the visitor scrolls down, and comes back on a scroll up. After a scroll of more than its height it is 64px tall and on the page ground, with a hairline at the bottom. Its dropdown cards are a field of the deep of the page theme, as the footer, with no border. All the rules: `src/components/SiteHeader/AGENTS.md`.
- **Sticky offsets:** while the header shows, `--header-offset` is its height (82px or 64px), else 0. Each sticky element adds it to its top, or uses `--sticky-offset`, which contains it and the breadcrumb band.
- **Breadcrumb:** each detail page that has an index (a post, a plugin, a partner, a chapter) has a sticky band of 64px directly below its hero, with the trail of the pages above: `src/components/Breadcrumb/AGENTS.md`.
- **Footer:** on `--surface-inverse-deep` of the page theme: a little darker than the page closer above it. It has a `.headline` closing line with a text face, five columns of links in the on-inverse colours (seven to nine links each; below 1152 the groups flow in balanced text columns), a status line with a dot, and a last bar with the logo, the legal links and the company line. On touch, each link is a row of 44px.

### Heading anchors

The link to a heading, on the reference surfaces that visitors quote: docs, glossary, academy, READMEs and blog. Marketing pages have none: their chapters come from the navigation. The rules: `src/components/HeadingAnchor/AGENTS.md`.

### Code card (signature)

A deep window in the theme hue (`--code-background`), 12px radius, max 500px wide, Geist Mono. Tabs are pills, and the current tab takes the accent. Line numbers are faint. Notes can point at a token with a 1px leader line that draws itself.

### Product scene (signature)

The product UI drawn in code (`@datocms/product-scenes`) inside a frame cut by the band. Real field names, and one invented project for each page (`src/scenes/AGENTS.md`, "The stories"). The scene can play a short sequence in view. It never shows what the product cannot do.

### Pixel videos (signature)

The human, playful moment of each page: a hand that waves, a thumbs-up, a dancer, drawn as big flat squares in the colours of the theme. Real footage (or an animated emoji), keyed and reduced to three tones of cells. It is never a photo or an `.mp4`.

- **Where:** in the page closer: the closing call to action, then the video band (494px tall at most, `min(494px, 75vw)`), then the "Questions? Ask away [••]" band. The band is part of the footer and has its deeper surface. One theme, never a grid. The theme is the theme of the page, the same as the footer; the ground is in "Page themes". The one exception is the demo field of the Product menu (`src/components/SiteHeader/AGENTS.md`): a small clip with larger cells and no lens, which mounts when the menu opens.
- **Look:** big flat squares in three tones, from a palette of the theme tokens, with a lens under the pointer. A video never has colours of its own. The cells, the palettes and the files: `src/lib/pixel-video/AGENTS.md`.

### Pixel images

The same language on photos: the image of a card (a post card, a media card) shows its pixel version on hover. 160 cells wide, five tones (deep, shadow, accent, highlight, white), and it "breathes" in 125ms steps (a period of 4s), so it moves like pixel art, not like a video. Portraits and avatars take the theme hue with `mix-blend-mode: luminosity` or `multiply`.

### OG card

The page of the site at the scale of a social feed: a PNG of 1200×700, on the paper of the theme of the page. The card is a split: the two-tone headline at the left, the picture on the full height at the right. No face: the text is from the CMS. The rules: `src/pages/og-card/_resources/AGENTS.md`.

### Diagrams (signature)

A picture of what DatoCMS does when the subject is not a screen of the cms: the real-time stream, the wall of cached pages, the media pipeline, the integrity of the schema. All diagrams speak one grammar, so the eye learns it once: **a pill does the work, a pulse is data that moves, a ring is what changed.**

- **One accent.** No arrows, no dashes, and never red: a purge or a deletion is the product at work, not a failure.
- **Each step waits for the one before:** the pill, then the lines, then the pulse, then the ring. The still (the last step) is the markup.
- **Show the claim, not the mechanism.** A wall of pages that change beats a boxes-and-arrows chart of the CDN.

The look of each part (pill, track, pulse, panel, ring) and the two curves: `src/scenes/AGENTS.md`, "Diagrams".

### Other pictures

Each kind has one language, used by every picture of that kind: the neutral chat (a transcript with no avatar and no product's bubbles), the neutral terminal (mono, a prompt glyph, a block cursor, real CLI output), and a browser with an invented site. A feature that is not the cms (images, video, cache tags, real-time) gets code, a diagram or a before/after, never a fake UI. Rules for all pictures: `src/scenes/AGENTS.md`.

### Two-tone headline with typewriter (signature)

Only a marketing hero types, and each marketing hero types (a reference page, an article or a legal page never types). The 120 characters of the Hero Length Rule keep the typing under approximately 2.5 s, thus the buttons come soon. Hero headlines type themselves in at a human rhythm. The cursor is a bar that becomes the text face. The final text is in the DOM, and reduced motion shows it at once. The buttons fade in (150ms) after the typing.

## Do's and Don'ts

The rules above are the list. These are the ones that have no section of their own, and the ones that agents break most.

### Do:

- **Do** check every change in both schemes.
- **Do** keep motion short and in view only: 150 to 400ms, ease-out or cubic-bezier(0.3, 0, 0, 1), and the final state without JS. Diagrams use their own two curves and step one thing at a time.
- **Do** give the element that paints a band its ground class (`surfaceAccent`, `surfaceInverse`, `surfacePage`), and set `color` to a role of that ground in the same rule as the background.
- **Do** put a pixel video only in the page closer or in the demo field of the Product menu, with a palette from `src/lib/pixel-video/styles.ts`.

### Don't:

- **Don't** use a shadow, a grey, a gradient or a hex in a component.
- **Don't** dim text with `opacity` or `color-mix()`. The quiet text is `--text-muted`; the quiet run of a headline is `--text-headline-muted`.
- **Don't** round a band, a cell or a half, or float a coloured box with margins inside the column.
- **Don't** use screenshots, stock photos or AI imagery where a scene, pixel art or a real customer photo can go.
- **Don't** take a pattern from a page that is not in the reference list (see the comment at the top) without asking.
