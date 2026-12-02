# AGENTS.md: the breadcrumb band

Each detail page that has an index (a post, a plugin, a partner, a chapter) has a band of 64px directly below its hero, on the page ground, with a hairline at the bottom (`src/components/Breadcrumb/`). `/cms/*` and `/compare/*` have no index and no band.

- At the left, `←` and the trail of the pages above, as muted `.labelMedium` links joined by `/` (an underline on hover). The trail is short, one or two items (`src/data/breadcrumbs.ts`, then a category, a course or a partner from the CMS). The same trail gives the `BreadcrumbList` JSON-LD.
- At the right, the actions on the page (MarkdownActions, neutral variant), hidden on phones.
- The band sticks to the top, below the header while the header shows. When it sticks, the trail ends with `/` and the name of the page in the text colour: they fade in, come 8px from the left and get sharp from a 4px blur (320ms, `cubic-bezier(0.23, 1, 0.32, 1)`; with reduced motion, only the fade). When the band stops to stick, the name goes at once.
- One line always: the last item that shows truncates with an ellipsis.
- Other sticky elements add `--sticky-offset` (the header offset, plus 64px when the band is on the page) to their top.
