# AGENTS.md: the design of the docs

The `docs` theme, its dark scheme, and the pixel field of the docs home. The system of the site is in `DESIGN.md`; the code rules are in the root `AGENTS.md` ("Docs pages").

## The docs theme

The docs are a tool, not a story, thus they have a theme of their own: `docs`. Only the docs layout uses it. The dashboard and its login pages (in the `web` repository) take the same theme: `scripts/brand-assets.mjs` writes its colours and the purple of the field into `packages/ui-static/styles/_website-theme.css` of that repository.

**The idea.** The page is neutral: white paper, an ink with no hue, greys. The orange of the brand is the one hue, and it is small: a mark here and there (the entry that you read, the active tab, a border, an icon, a decoration of the docs home), never a band or a large fill. The orange is never a brown: a dark orange, or an orange mixed with a grey, is a brown. Thus no text is orange in the light scheme, and the orange is always the accent itself or a light tint of it on the page.

- **Grounds.** The page is white, and the ink is **Docs Ink** (docs-ink, `#1b1b1b`): a near black with no hue (OKLCH L 0.22, C 0). The tints of the ink are greys: this is the exception to "There is no grey". In the dark scheme the grounds have no hue, the text is a light grey with no hue (OKLCH L 0.94, C 0), also the running text, and the faint chip (inline code, a soft button) is the paper at 8%, not a tint of the accent. The docs have no accent band in light. In dark, the accent ground is a dark neutral band (OKLCH L 0.19) with the bright accent as text (`--theme-dark-band`): the one place where the text on the accent ground is light.
- **The accent** (Ember, `#f07a3d`, `--surface-accent`): the hairline of the entry that you read in the table of contents, the active tab, the focus ring, the hit of a search, the border of a chip, the icons of the sidebar footer and of the external links, the border of a hovered Quickstart tile, the tints of the glyphs of the docs home, the symbol in the sidebar in the dark scheme (in light it is the ink, as BRAND.md asks for the logo on a light ground). A tint of the accent on the page (`--surface-accent-faint`) is for a small area at rest or on hover: a tag, a tile, a cell. It is never the fill of a list entry: a pale orange next to a grey is a salmon.
- **No orange text in the light scheme.** An orange text with 4.5:1 on white is dark (OKLCH L 0.58 or less), and a dark orange is a brown. Thus `--text-accent` is Docs Ink (`--theme-text-accent`). In dark, `--text-accent` is the bright accent (`--theme-accent-bright`, `#ff915c`), which is not a brown.
- **Links and navigation.** A link is ink with a 1px underline in the colour of the text, and the underline goes on hover. The sidebar is neutral: hover and the entry that you read are the same grey (`--surface-inverse-faint`), and the entry that you read has a 500 label. The table of contents marks the entry that you read with a 2px hairline in the accent, and it follows the scroll (`spyHeadings` in `src/lib/headingSpy.ts`, as `TocShell`). A chip has the page surface, a 1px accent border and ink text.
- **The callouts do not take the hue of the theme.** Each kind has its own hue: info blue, tip violet, positive green, warning amber, danger red. The theme gives them as theme data (`--theme-status-*`); `--surface-status-*` and `--text-status-*` read it. A theme without the data keeps the old rule: info and tip are a tint of the ink, warning is a tint of the accent.
- **The code card** is a near black with no hue (`#1d1d1d`). Only the syntax has colours.

## The dark scheme of the docs

Their grounds are near black with almost no chroma, their text is the paper ink on each ground, and they have no vivid ink (the docs theme gives its own `--theme-dark-*` data). Their accent band is a dark neutral with the bright accent as text (`--theme-dark-band`, `--theme-dark-band-ink`): only the docs set these.

The rules of the dark scheme of the site are in `DESIGN.md`, "Dark scheme".

## The pixel field of the docs home

The hero of the docs home has a pixel field (`src/components/docs/PixelField`): the renderer of the pixel videos, with live cells from a slow noise, in the `docsField` palette (a grid of the ground colour; no accent, no glints). The colours are those of the brand band of the login page of the dashboard. In light the ground is Ember Paper (`--surface-pixel-field-ground`), and the cells are a warm grey: the deep ink of the orange theme (`--color-orange-deep-5`) at 3%, 7% and 13% on that paper. In dark the ground is the page, and the cells are the light ink of the page (2%, 6%, 12%) with a part of the purple of the brand (3%, 7%, 13%). The pixel highlight of the docs is the lilac (`--color-lilac-pale`). 6px cells, steps of 125ms, the shared lens. The field is empty at the top left (the headline) and dense at the right and at the bottom. No gradient.
