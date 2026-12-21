# astro-website

Astro on Cloudflare Workers: two Workers from the same code, the public site and the drafts ("Deployment" below).

## The layout

Read the voice in `BRAND.md` (sections 2, 4, 5 and 7) before you change any text that a visitor sees. More rules are next to the code: `src/data/AGENTS.md` (the copy, the pages, the pillars, the chapters), `src/scenes/AGENTS.md` (the pictures of the product), `src/lib/pixel-video/AGENTS.md` (the `.pxv` files) and `src/components/PixelCover/AGENTS.md` (the blog covers). `DESIGN.md` has the design rules of every page; the design rules of one component are next to it: `src/components/docs/AGENTS.md` (the docs theme), `src/components/docs/Search/AGENTS.md` (modals), `src/components/SiteHeader/AGENTS.md`, `src/components/Breadcrumb/AGENTS.md`, `src/components/HeadingAnchor/AGENTS.md`, `src/components/ContactCard/AGENTS.md`, `src/components/FormBox/AGENTS.md` and `src/pages/og-card/_resources/AGENTS.md`.

- **Pages**: `src/layouts/Layout.astro`. It imports `src/styles/global.css` (a page with a scene imports the CSS of the kit itself: `src/scenes/AGENTS.md`, "The CSS of the kit"), has no router (a full load), and has the layer statement `@layer reset, tokens, base, vendor, blocks, sections, pages;`.
- **Docs pages** (`src/pages/docs/`): `src/layouts/docs/BaseLayout` is the layout of the docs. It imports `src/styles/global.css`, has the same layer statement, has no router (a full load), and its components are in `src/components/docs/` (tokens from `src/styles/tokens.css`).
- Both use `src/layouts/BaseLayout` for the head (SEO, favicon, canonical, RSS, cookie consent, analytics, draft mode). BaseLayout imports no global stylesheet and puts the layer statement as the first child of `<head>`. Its props are `theme` (the `data-theme` of `<body>`) and `density` (the `data-density` of `<body>`). No page uses the view transitions router.
- `Layout` requires `seo`: the `_seoMetaTags` of the CMS record of the page, else `overrideSeo([], seoTitle(title), seoDescription(text))` from `~/lib/datocms/seo`.
- `theme` is the hue of the page (`DESIGN.md`, "Page themes"). A marketing page reads it from the data of its first chapter (`theme={dev.schema.theme}`), not from a literal. The header, the `PageCloser` and the footer take the theme of the page.
- `headerVariant` is the same value as the `variant` of the `Hero`: `page` on a marketing page, `accent` on a reference page.
- Do not remove `id="layout-content"` from `<main>`: `/api/seo-analysis` reads the page from it.
- `PageNav` (bottom left) is a tool for the developers, not part of the design. It shows only in `astro dev`.

## Components

- A component is `src/components/<Name>/` with `Component.astro`, `style.module.css` and `index.ts` (the barrel). Import it from the barrel (`~/components/Name`); inside the directory, use relative imports.
- A section sets `data-theme`, and its children inherit it. A component never takes a theme, a breakpoint or a state (hover, active, focus) as a prop: these are `data-theme`, media queries and CSS/JS.
- `Prose` styles long-form HTML inside `@scope (.prose) to (prose-island > *)`. A block with its own design wraps its markup in `<prose-island>`.
- React only for the product scenes, rendered on the server (no `client:` directive).
- Inline the SVGs: `import key from '~/svg/illustrations/key.svg?raw'`. The docs use `Svg` (`<Svg name="svg/logos/next-squared" />`), which optimizes the file with SVGO.
- Text faces are in `src/lib/motion/faces.ts`. The copy names a face (`face: 'happy'`), never its glyphs, and only `Face` and the typewriter (`faceStep`) draw it. Add a new face there, and check it in `/dev/face-gallery` (`DESIGN.md`, "The Text Face Rule").
- Motion: use the helpers in `src/lib/motion/`, CSS before JS. Reduced motion shows the final state, animations play only in view, no layout shift, and the final state is in the DOM without JS. No Lottie, and no video for what CSS can do.
- Emojis: the middleware (`pixelEmojis`, `src/components/PixelEmoji/html.ts`) draws each emoji in the text of a page as a pixel drawing, and keeps the character in a `visuallyHidden` span. Thus print an emoji of the CMS as text, and use `PixelEmoji` only for a drawing with its own size or animation. The pass does not change attributes, code (`pre`, `code`), `svg`, the islands, the product scenes and an element with `aria-hidden="true"`. To keep the system emojis in an element, give it `data-no-pixel-emoji`. A drawing is one more inline box: in a `flex` or `grid` parent, put the text in a `<span>`. The Markdown versions keep the characters. Each drawing has a rim of one cell (`src/components/PixelEmoji/rim.ts`), outside its box: a cell of the rim shows only where the art next to it is near the lightness of the ground (`--surface-ground`), thus white eyes have an edge on a light page. `/dev/emoji-pass` shows the rim on each ground. The parser is the `HTMLRewriter` of the Workers runtime, which Node does not have: after a change to the pass, open `/dev/emoji-pass`, where each row must say `ok`.
- Highlighted code is in a cache in KV (`src/lib/code/pageCache.ts`): the snippets (`src/lib/code/highlight.ts`), the code blocks of the docs (`src/components/docs/Code/blockCache.ts`) and the Markdown texts with code blocks (`src/lib/code/markdownCache.ts`). A change to `ec.config.mjs` and a new version of Shiki or Expressive Code give new keys (`src/lib/code/versions.ts`). After each other change that gives a different HTML for the same code (a plugin of a Markdown processor, the theme or the languages of `highlight.ts`, the props of the docs `Code`), increase the `CACHE_VERSION` of that file: else the pages keep the old HTML for 30 days.
- `ChatCover` draws the cover of a casual chat from its guests: the portrait is a continuous black and white photograph, never cells. Its theme comes from the slug of the chat (`themeFromSlug` in `src/lib/theme.ts`).
- The dev tools (`/dev/face-gallery`, `/dev/pxv-gallery`, `/dev/cover-gallery`, `/dev/og-gallery`, `/dev/og-scenes`, `/dev/button-gallery`, `/dev/emoji-pass`) are in `src/dev/`, and the integration `dev-tools` in `astro.config.ts` adds their routes in `astro dev` and in the builds of the draft Workers (`CLOUDFLARE_ENV=draft` and `staging-draft`, behind basic auth). The public Workers do not have them.
- After a new tarball of the scene kit in `vendor/`, run `npm install` and restart `astro dev`.

## Styling

- **Cascade layers**, lowest first: `reset, tokens, base, vendor, blocks, sections, pages`. A higher layer wins, whatever the specificity. The Vite plugin `cssLayers` puts a module under `src/pages/` in `pages`, every other module of `src/` in `sections`, unless line 1 is a marker such as `/* @layer blocks */`. `css-scope.mjs` gives its scope.
- If a rule does not win, the file is in the wrong layer, or the block needs an API. Never repeat a class, add an ancestor or use `!important` (outside `global.css`) to win. A section or a page uses the props and the custom properties of a block (`--section-padding-top`, `--section-content-max`), never overrides its longhands. `contentClass` of `Section` never sets `max-width` or `margin-inline`: use `width="headline"` or `width="reading"`.
- Two rules in the same layer on the same element and property: give one more specificity on purpose, or put the base rule in `:where()`, and say why in a comment.
- **Colour**: never a hex in a component, and primitives (`--color-*`) only in `tokens.css`. The system is in `DESIGN.md`, "Colour: grounds and text roles" and "Dark scheme":
  - The element that paints a ground gets `surfacePage`, `surfaceAccent` or `surfaceInverse` (`Section` does it from `background`) and sets `color` to a role of that ground (`--text-on-page*`, `--text-on-accent*`, `--text-on-inverse*`) in the same rule.
  - Inside a ground, use the contextual roles (`--text-primary`, `--text-soft`, `--text-muted`, `--border-default`, `--text-accent`…): they follow the ground and `data-theme`.
  - No `opacity`, `color-mix()` or local `--text-*` on text. `--text-headline-muted` only on large text, in the files of `HEADLINE_MUTED_FILES` (`src/lib/tokens/contract.ts`).
  - `Button` takes only a `variant` (`solid`, `soft`, `accent`): the ground gives its colours.
  - Use a token for its role, not for its colour in light. A rule under `:global(:root[data-color-scheme='dark'])` only when no token fits, with a comment. Check each change in both schemes.
- Spacing only with `--space-*`; type only with the typography classes of `src/styles/typography.css`.
- Breakpoints (min-width): 768, 1152, 1320. The exceptions: `SceneFrame` and `SceneFragment` at 650, and `SiteHeader` below 360. Hover only inside `@media (hover: hover)`.
- `npm run lint:css` enforces the layers and the text roles, and `npm test` checks every pairing of the tokens. A disable comment needs a reason (`-- reason`).
- Fonts: never put a copy of a font file in this repository (the licence does not allow it). The site serves them from `UI_FONTS_BASE_URL`: set it in local dev, else they give 404.
- The design source is the Figma file `WnWBSVVcroe5s4tXQGnhSA`, page **Components** (`455:11066`); for the Figma MCP, use the shared copy `2nEQ2LGxRaWjxWzjuVoXBV` (same node IDs).

## CMS

- Run the queries with `executeQuery(Astro, query, options?)` from `~/lib/datocms/executeQuery`. Queries go in `_graphql.ts` next to the page; a route with parameters must have one (the `routes` integration expects it).
- A component that shows CMS data declares a fragment in its `graphql.ts`, and the barrel exports it. Its props are `FragmentOf<typeof Fragment>`, read with `readFragment`. The page spreads the fragment and passes the result unchanged: do not convert it into the types of `src/data/`.
- A prop that takes records of two types: select `__typename` next to one fragment for each type (see `Quote`). Not a fragment on `RecordInterface` with `... on XRecord`: the CDA refuses it.
- Render Structured Text with `~/components/StructuredText` (`StructuredText`, `InlineParagraphs`, `PlainText`): they keep the stega of Content Link. Make a string only when the target needs one (JSON-LD, a search attribute), say why in a comment, and use `stripStega` when it is not visible text.
- A CMS logo goes in a `LogoItem` with `mask`, not `src`: it then takes the colour of the text.
- A fragment on `ResponsiveImage` sets no `imgixParams`: the caller passes them in the query.

## Files that other apps load

The site does not use the Colfax and Tiempos files in `public/fonts/`. Do not delete them: the CMS, the dashboard, the status site, `sales-tools`, `try.datocms.com` and the assets worker of `cloudflare-workers` load them from `https://www.datocms.com/fonts/`. Before you delete or move a file in `public/`, search the other repos for its URL.

## Client scripts

Each client `<script>` (not `is:inline`) is a custom element that extends `WebComponent` (`src/lib/WebComponent.ts`). Examples: `src/components/docs/TargetToggler/Component.astro`, `src/components/Lightbox/Component.astro`.

- The root element of the markup is the custom element. Define it with `customElements.define('kebab-name', class extends WebComponent { … })`.
- Put the setup in `parsedCallback()`, not in `connectedCallback()`: it runs when the children are parsed.
- Find parts with `this.$(selector)` and lists with `this.$$(selector)`. `this.$` throws `[tag-name]: Could not find <selector>`, so a missing part shows as a clear error. Do not use `querySelector(...)!`, and do not use `if (!el) return` guards for parts that the same file renders.
- Add listeners with `this.on(element, event, [selector], callback)`. It returns a function that removes the listener.
- Do not loop over `document.querySelectorAll('[data-x]')` to start a behaviour. Each instance of the element starts itself.
- A custom element is `display: inline` by default. Set its `display` in the CSS. When the root must be a semantic element (`<form>`, `<nav>`, `<button>`, `<table>`), put the custom element around it.
- Keep a plain script only when no element owns the behaviour, for example analytics or cookie consent.

## Images from DatoCMS

The browser must download a file that has the width of the image on the screen, not more. `@datocms/astro` gives a lazy image `sizes="auto"`: Chrome and Firefox then measure the image. Safari has no `auto` and uses the next value of `sizes`. Thus each `sizes` starts with `auto` and continues with a real width for Safari, never with `100vw` alone.

- Show a raster image of the CMS with `ResponsiveImage` (`src/components/ResponsiveImage`) and `ResponsiveImageFragment`. Use a plain `<img src={asset.url}>` only for an SVG, for a URL with a fixed imgix width at a fixed size on the screen (an avatar: `url(imgixParams: { w: 80, h: 80 })`), or for the cover of a blog post (`PixelCover`: a script reads the pixels of the file, thus the URL asks for a PNG with no loss, at the size of the file).
- Do not ask for `sizes` in a `responsiveImage` query: not the field, not the `sizes:` argument. A `sizes` from the query wins over `auto`.
- Set `imgixParams.w` to the largest CSS width at which the layout shows the image. Do not double it for retina screens: the srcset goes from 0.25 to 4 times `w`.
- The CMS leaves out each step of the srcset that is wider than the original. Thus an original a little wider than `w` gives a file that is too small for a retina screen: pass `fullSize` to `ResponsiveImage` to add the width of the original. Add `fit: max` when the editors can upload small files: without it, imgix makes them larger. Example: the `Image` block.
- Without a `sizes` prop, `ResponsiveImage` gives `auto, (max-width: Wpx) 100vw, Wpx`, with W the width of the query. This is correct when `w` is the largest width on the screen.
- When the image is much smaller than `w`, or its width changes with the breakpoints (a card in a grid, a row, a carousel), give `sizes="auto, <widths>"`. Measure the widths in the browser at 390, 800, 1200 and 1440px, and use the breakpoints of the layout (768, 1152). Examples: `PluginCard` (`auto, 96px` for a row), `carouselCardImageSizes` in `src/components/CarouselCard/index.ts` (each image in the `image` slot of a `CarouselCard`), the `sizes` prop of `src/pages/partners/_Card.astro`.
- Leave out `auto` only when the box of the image is not the width that the file needs:
  - The image has `width: auto` (`ImageCarousel`): the browser cannot measure it before it loads. Calculate the width from the height and the ratio.
  - The image covers a box of a different shape (`object-fit: cover`): the file must be wider than the box. Give the width of the cover crop (`TextWithImage`, `CaseStudyGrid`).
  - The size is fixed: give it in px (`sizes="48px"` for an avatar).
- To check, open the page in a new `agent-browser` session. Chrome uses a larger file from its cache, thus an old session can show wrong results. For each image, compare the width on the screen with the file of `currentSrc` (`w` times `dpr`). The `srcset` and the `sizes` are on the `<source>` of the `<picture>`, not on the `<img>`.
- In the copy and the code samples, do not ask for `sizes` in a query. When the copy speaks of `sizes`, it says that they are automatic. Text about `srcSet` is correct.

## Dev servers, checks and worktrees

Many agents can work on this repo at the same time. Each agent must use its own port and its own processes.

### Dev servers

- Always start `astro dev` with `--ignore-lock` and `--port`. Start it with the Bash tool's `run_in_background`:
  ```
  npx dotenv -e .env.development -- npx astro dev --ignore-lock --port 4701
  ```
- Do not start `astro dev` without `--ignore-lock`. Astro finds the agent and starts a background server. If a server already runs on the same tree, Astro prints `Dev server already running at <url>`, ignores your `--port`, and exits with 0. Your server does not start.
- Use a port that is not the default port 4321. Before you start, make sure that the port is free. This command must print nothing:
  ```
  lsof -nP -iTCP:4701 -sTCP:LISTEN
  ```
- Vite does not stop when the port is busy. It takes the next free port and logs `Port 4701 is in use, trying another one...`. Then your requests go to the server of a different agent. Read the `Local` URL in your log.
- Wait for the server with `/_astro/status`. It answers when the server is ready:
  ```
  curl -sf --retry 60 --retry-connrefused --retry-delay 1 -o /dev/null http://localhost:4701/_astro/status
  ```
- Stop only your server. Stop it by its port:
  ```
  kill $(lsof -nP -iTCP:4701 -sTCP:LISTEN -t)
  ```
- Do not use `astro dev stop`, `pkill` or `killall`. `astro dev stop` stops the background server of the tree, and that server can belong to the user or to a different agent.
- Two servers on the same tree see the same files. An edit from one agent changes the pages of all the servers on that tree.

### Checks and builds

- You can run `astro check` and `astro build` while a dev server runs on the same tree. The dev server continues to answer.
- `astro check` takes approximately 45 s. `astro build` takes approximately 5 s.
- Run them in a worktree, not in the main tree, when a different agent works in the main tree. `astro build` writes `dist/`, and `astro check` and `astro build` write `.astro/`.

### Worktrees

- Use a worktree when you change files that a different agent also changes, or when you want your own `dist/`.
- Put the worktree outside the main tree. Make it with the script. The script runs `npm ci` (approximately 15 s):
  ```
  scripts/agent-worktree.sh /path/to/worktree
  ```
- Use `--clone` when you have no network. The script then makes an APFS clone of `node_modules` (approximately 22 s).
- Do not make `node_modules` a symlink. Vite resolves the symlink to a path outside the worktree. Then every page gives a 500 error (`No cached compile metadata found`), or the React islands do not load (`outside of Vite serving allow list`).
- Do not put the worktree below a directory that has a `node_modules`, with no `node_modules` in the worktree. The same 403 error occurs.
- Do not copy `.env.development` into the worktree. Read the file of the main tree with an absolute path:
  ```
  cd /path/to/worktree && npx dotenv -e /path/to/main/.env.development -- npx astro dev --ignore-lock --port 4702
  cd /path/to/worktree && npx dotenv -e /path/to/main/.env.development -- npx astro check
  cd /path/to/worktree && npx dotenv -e /path/to/main/.env.development -- npx astro build
  ```
- When you copy the tree with `rsync` or `cp`, do not copy `.astro/`. It contains `dev.json`, the lock of a server that runs in the main tree.
- When you finish, stop your servers and remove the worktree:
  ```
  git worktree remove --force /path/to/worktree
  ```

### Browsers

- Give each `agent-browser` call your own session: `agent-browser --session <your-name> ...`. Without `--session`, all agents share the `default` session.
- Close only your session: `agent-browser --session <your-name> close`. Do not use `close --all`.

## Git commit messages

- Subject: one line, 72 characters maximum, imperative mood ("Fix", "Add",
  "Remove"), no period at the end. It says what the commit changes, not the
  state of the code after it.
- Line 2 is empty.
- Body: wrapped at 72 characters. It gives the reason for the change and the
  details that the diff does not show. Leave it out when the subject says
  everything.
- One logical change for each commit. If the subject needs "and", make two
  commits.
- No vague subjects ("Small change", "Formatting", "Fixes").
- When the commit comes from a Basecamp card, put the link of the card as the last line of the body, after an empty line. If the message has trailers (`Co-Authored-By`), the link goes before them.
- The hook `scripts/commit-msg.sh` refuses a subject of more than 72 characters and a line 2 that is not empty.

## Markdown versions of the pages

Each page has a Markdown version at `<path>.md`, and at its own URL with `Accept: text/markdown`. `src/lib/llmtxt/converter.ts` makes it from the HTML. `llms-txt` (a different repo) reads these files each night and makes the `/llms.txt` bundles. `knowledge` reads the same bundles. Thus the markup of a page is an API. The consumers use:

- **The H1**: the title of the page in `llms.txt`. A page with no H1 shows as `Untitled`. When the headline is a sentence, declare a short title: `<meta slot="head" name="datocms-md-title" content="…" />`.
- **`aside#sidebar` with an `h6`** (docs): the links after the `h6` become `## Related content in "…"`. `llms-txt` finds the docs pages from these links. Do not change the `id` or the `h6`.
- **`<time datetime={iso} data-datocms-llm-date>`**: becomes `[date: <iso>]`. `knowledge` reads the first marker as the date of the page.

The attributes that control the conversion:

- `data-datocms-md-root` marks the content of a page: on `<main>` in `Layout`, on the article in `ContentPlusToc` and on the docs home. Each page has exactly one. Without it, the conversion gives an error.
- `data-datocms-nomd` removes an element. Use it for what has no meaning as text: faces, forms, duplicated links, calls to action.
- `aria-hidden="true"` removes an element too: a space replaces it. Thus a picture of the product (the kit hides each screen outside `astro dev`) and a separator such as `·` are not in the Markdown.
- `data-datocms-as-tag="dt"` converts an element as a different tag. Use it for a layout that is not good Markdown (`ComparisonTable`).
- `data-datocms-link-text` on a part of a large link keeps only that part in the link.
- `data-datocms-subline` moves the muted run of a headline out of the heading.
- `data-compare-product="Name"` on a `dd` gives `**Name:** text`.
- `data-datocms-code-line` on each line of a code block in a `<pre>` (`CodeSnippetPreview`) gives one line of the fenced block for each element, without the white space of the template.

To check a change, compare the `.md` of the page with `https://www.datocms.com/<path>.md`.

## Environment variables

Ask: is the value secret?

### A public value: `cloudflare.build.env`

A value that is not secret goes in the bundle at build time (the client scripts, `astro:env/client`). Do the three steps:

1. **`astro.config.ts`**: declare it with `context: 'client', access: 'public'`:
   ```ts
   MY_VAR: envField.string({ context: 'client', access: 'public' }),
   ```
2. **`cloudflare.build.env`**: add `MY_VAR=value`. The file is committed: the value is public.
3. **`.env.example`**: add `MY_VAR=` for local dev.

`context: 'client'` does not mean "only in the browser": the server reads the value too, and the build puts it in the code. Examples: `PUBLIC_HOSTNAME`, `TURNSTILE_SITE_KEY`, `KNOWLEDGE_BASE_URL`, `LINKEDIN_PARTNER_ID`.

A value that is not secret and that the server reads at request time, and that is different on the two Workers, goes in `vars` of `wrangler.jsonc` (`DEPLOYMENT_DESTINATION`, `DRAFT_MODE_HOSTNAME`). Set it in the top level and in `env.draft`.

### A secret: `wrangler secret`

1. **`astro.config.ts`**: declare it with `context: 'server', access: 'secret'`.
2. **Set the value on both Workers**:
   ```
   npx wrangler secret put MY_SECRET --name astro-website
   npx wrangler secret put MY_SECRET --name astro-website-draft
   ```
   The value is active at once, with no deploy.
3. **`.env.example`**: add `MY_SECRET=` for local dev.

The build needs no secret. Examples: `DATOCMS_API_TOKEN`, `ROLLBAR_TOKEN`, `PIPEDRIVE_TOKEN`, `MAILERLITE_TOKEN`, `TURNSTILE_SECRET_KEY`, `LINKEDIN_ACCESS_TOKEN`.

A value that only production has: declare it `optional: true` in `astro.config.ts` and check it in the code, so that the other hosts and local dev do not crash.

## Deployment

Two Workers come from the same code and the same `wrangler.jsonc`:

- `astro-website`: the public site, in the cache of the Worker, with the cron of the data sources.
- `astro-website-draft` (`env.draft`): the drafts, with basic auth, never in the cache.

They are two Workers because the cache of a Worker does not separate its hostnames. Draft mode comes from the host of the request (`src/lib/draftMode.ts`). Each Worker has a custom domain (`www.datocms.com`, `www-draft.datocms.com`) in `wrangler.jsonc`: Cloudflare makes its DNS record and its certificate.

Workers Builds deploys both Workers on each push to `main`. Both Workers are connected to the repository `datocms/astro-website` (Workers & Pages → the Worker → Settings → Build):

| Setting                   | `astro-website`            | `astro-website-draft`                     |
| ------------------------- | -------------------------- | ----------------------------------------- |
| Build command             | `npm run build:cloudflare` | `npm run build:cloudflare`                |
| Deploy command            | `npx wrangler deploy`      | `npx wrangler deploy`                     |
| Root directory            | `/`                        | `/`                                       |
| Build variables           | `NODE_VERSION=22`          | `NODE_VERSION=22`, `CLOUDFLARE_ENV=draft` |
| Builds for other branches | off                        | off                                       |

- The build needs no secret.
- Wrangler deploys the config that the build writes (`dist/server/wrangler.json`). A Worker refuses a build whose config has a different `name`: thus the draft Worker needs `CLOUDFLARE_ENV=draft`.

### Staging

The branch `staging` deploys the same pair on a different zone: `astro-website-staging` (`env.staging`, `www.staging-datocms.com`) and `astro-website-staging-draft` (`env.staging-draft`, `www-draft.staging-datocms.com`). They read the same DatoCMS project and environment as production. Push a branch to `staging` to show it before it goes to `main`.

| Setting                   | `astro-website-staging`                           | `astro-website-staging-draft`                           |
| ------------------------- | ------------------------------------------------- | ------------------------------------------------------- |
| Production branch         | `staging`                                         | `staging`                                               |
| Build command             | `CLOUDFLARE_ENV=staging npm run build:cloudflare` | `CLOUDFLARE_ENV=staging-draft npm run build:cloudflare` |
| Deploy command            | `npx wrangler deploy`                             | `npx wrangler deploy`                                   |
| Build variables           | none (`.nvmrc` gives the Node version)            | none (`.nvmrc` gives the Node version)                  |
| Builds for other branches | off                                               | off                                                     |

- `scripts/build-cloudflare.sh` reads `cloudflare.build.staging.env` before `cloudflare.build.env` for the two staging Workers: `PUBLIC_HOSTNAME` is `www.staging-datocms.com` in their bundle.
- `DEPLOYMENT_DESTINATION` is `staging`: the pages have `noindex`, and the links go to `dashboard.staging-datocms.com`.
- The staging Workers have their own secrets (`wrangler secret put … --name astro-website-staging`). The Turnstile widget must allow both staging hostnames.

To deploy by hand:

```
npm run build:cloudflare && npx wrangler deploy
CLOUDFLARE_ENV=draft npm run build:cloudflare && npx wrangler deploy
CLOUDFLARE_ENV=staging npm run build:cloudflare && npx wrangler deploy
CLOUDFLARE_ENV=staging-draft npm run build:cloudflare && npx wrangler deploy
```

A deploy gives a new version id, and the pages in the cache have a tag with the id: after a deploy, each page is a MISS one time.

## Migrations (`migrations/`)

DatoCMS schema/data migrations live in `migrations/`, prefixed with a unix timestamp, and are tracked in the `schema_migration` model (re-running requires clearing that record).

- **Scaffold with `datocms migrations:new <name> --schema=<api_keys>` (or `--schema=all`).** This embeds a **frozen, inline schema snapshot** (the `ItemTypeDefinition` types + `{ ID, REF }` consts) into the migration file. A migration must be self-contained and reproducible forever.
- **Never `import … from '../src/lib/cma-schema'` in a migration.** That file is regenerated (`npm run generate-cma-schema`) whenever the schema changes — so a later migration that drops a field will break the _type-checking_ of every earlier migration that referenced it via the shared file. The inline snapshot from `--schema` is immune to this.
- The scaffold imports must be type-only where needed (`verbatimModuleSyntax` is on): `import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node'`.
- **Running:** `npx datocms migrations:run --in-place --allow-primary` runs un-run migrations against primary. Add `--dry-run` first to validate (it simulates without executing the body, so `console.log` counts won't print). `migrations:run` does **not** run the `cma:script` structural validator, so `error: unknown` etc. are fine there.
- **`--allow-primary` is meant for strictly additive changes** (no rollback on partial failure). Destructive migrations (e.g. `client.fields.destroy`) work but are irreversible — confirm first, and make them idempotent (look the field up by `api_key`, skip if absent) so a re-run is a no-op.
- After a schema-changing migration, regenerate both schemas: `npm run generate-cma-schema` and `npm run generate-schema`, then `npx astro check`.
