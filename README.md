<!--datocms-autoinclude-header start-->

<a href="https://www.datocms.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://www.datocms.com/brand/datocms-wordmark-white.svg"><img src="https://www.datocms.com/brand/datocms-wordmark-dark.svg" height="24" alt="DatoCMS"></picture></a>

[Visit the DatoCMS homepage](https://www.datocms.com) or see [What is DatoCMS?](#what-is-datocms)

---

<!--datocms-autoinclude-header end-->

# DatoCMS Website

This repository contains the source code of [datocms.com](https://www.datocms.com). It's built with Astro, gql.tada and the DatoCMS Astro SDK.

It's a server-only app (every route is dynamic) on Cloudflare Workers. The cache of the Worker keeps each page until DatoCMS purges it by its [cache tags](https://www.datocms.com/docs/content-delivery-api/cache-tags).

It can also be directly visited by the content editors to see the result of their draft changes in real time.

We have thoroughly discussed this repository on our blog; be sure to explore the complete article series:

https://www.datocms.com/blog/why-we-switched-to-astro

# How to run locally?

1. Clone this repository: `git clone https://github.com/datocms/website`
2. Run `npm run decrypt-env` to decrypt the secrets.
3. Install dependencies with `npm ci`.
4. Run `npm run dev` to start a local development server at [localhost:4321](http://localhost:4321).

# Conventions

The rules for the code, the copy and the design are in these files:

- [`AGENTS.md`](AGENTS.md): the layouts, the components, the styling, the CMS queries, the client scripts, the images, the dev servers, the environment variables, the deployment and the migrations.
- [`src/data/AGENTS.md`](src/data/AGENTS.md): the copy and the pages. [`src/scenes/AGENTS.md`](src/scenes/AGENTS.md): the pictures of the product.
- [`DESIGN.md`](DESIGN.md), [`BRAND.md`](BRAND.md) and [`PRODUCT.md`](PRODUCT.md): the design system, the voice and the positioning.

## Remote markdown content

To render markdown, use `<Markdown of={content} />` or `markdown(content)`, and `inlineMarkdown` for a single paragraph without the wrapping `<p>`. On top of standard GFM, the pipeline supports:

- **Callouts**: GitHub-style blockquotes, `> [!NOTE] Title\n> Body` (also `TIP`, `WARNING`, etc.).
- **Tabs**: `remark-directive` containers, only at the root level. The outer container needs more colons than the inner one. Each tab can contain any markdown.

  ````md
  ::::tabs
  :::tab[Overview]
  A paragraph, then code:

  ```js
  console.log('hi');
  ```

  :::

  :::tab[Details]

  - bullet
  - list
    :::
    ::::
  ````

- **Syntax highlighting**: fenced code blocks render through [Expressive Code](https://expressive-code.com/) (see `ec.config.mjs`).
- **Auto-linked headings**: every heading gets an anchor and a permalink, slugified from its text.

## Structured Text

Render a Structured Text field with the components of `~/components/StructuredText`. Use [`ensureValidStructuredTextProps`](https://github.com/datocms/astro-datocms/blob/main/src/StructuredText/README.md#strict-props-type-checking), so that the type check finds a block or a linked record that has no component.

# Known issues

- **Prettier and white space**: Prettier can put the content of an inline element on its own line, which gives visible white space inside a link ([issue](https://github.com/withastro/prettier-plugin-astro/issues/308)). Add `/* prettier-ignore */` where it occurs.
- **`Astro.slots.has()`** returns true when the slot exists inside a falsy conditional block ([issue](https://github.com/withastro/astro/issues/10024)).

<!--datocms-autoinclude-footer start-->

---

# What is DatoCMS?

<a href="https://www.datocms.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://www.datocms.com/brand/datocms-wordmark-white.svg"><img src="https://www.datocms.com/brand/datocms-wordmark-dark.svg" height="24" alt="DatoCMS"></picture></a>

[DatoCMS](https://www.datocms.com/) is a headless CMS for the modern web. Trusted by 25,000+ businesses, agencies, and individuals, it gives your team one place to manage content and ship it to any website, app, or device via API.

**New here?** [Get started](https://dashboard.datocms.com/signup) and read the [documentation](https://www.datocms.com/docs). Stuck? Ask the [community](https://community.datocms.com/). To see what’s new, read the [product updates](https://www.datocms.com/product-updates).

**Building with AI:** [agent skills](https://www.datocms.com/docs/agent-skills) turn coding assistants (Claude Code, Cursor) into expert DatoCMS developers, with full read and write access through the CLI. No local terminal? Use the [MCP server](https://www.datocms.com/docs/mcp-server).

**Talking to DatoCMS from code:**
- [Content Delivery API](https://www.datocms.com/docs/content-delivery-api) (CDA): the fast, read-only GraphQL API that your website or app uses to fetch published content.
- [Content Management API](https://www.datocms.com/docs/content-management-api) (CMA): the REST API that creates and updates content, models, and project settings, for scripts, migrations, and integrations.
- [CLI](https://www.datocms.com/docs/cli): the terminal tool for schema migrations, and for imports from Contentful and WordPress.

**Framework guides:** recipes that go from start to end for fetching content, rendering Structured Text, optimizing images and video, handling SEO, and setting up live preview with visual editing in [Next.js](https://www.datocms.com/docs/next-js), [Nuxt](https://www.datocms.com/docs/nuxt), [Svelte](https://www.datocms.com/docs/svelte), and [Astro](https://www.datocms.com/docs/astro).

**Want a head start?** Browse our [starter projects](https://www.datocms.com/starters): sites that are ready to deploy, for the popular frameworks.


<!--datocms-autoinclude-footer end-->
