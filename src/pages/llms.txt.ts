import type { APIRoute } from 'astro';
import { baseUrl } from '~/lib/draftMode';
import { fetchBlob } from '~/lib/serveLlmsBundle';

const BLOCKQUOTE =
  'DatoCMS is the headless CMS that combines GraphQL and REST APIs ' +
  'with a configurable content model — deliver content to websites, ' +
  'mobile apps, and AI agents from a single source of truth.';

const TLDR_SECTION = (url: (path: string) => string) => `## TL;DR

DatoCMS is a hosted headless CMS for teams that build websites and apps. Developers get a GraphQL Content Delivery API on a global CDN, a REST Content Management API, TypeScript types, a CLI and official starters. Editors get a clear web app with visual editing, localization, scheduled publishing and an image and video CDN built in. One product runs a one-page site and a multi-brand platform with dozens of locales: there are no servers to host, patch or scale. DatoCMS started in 2015, and Dato Srl builds and runs it in Milan, Italy.

- **Built for:** developers and agencies on Next.js, Astro, Nuxt, SvelteKit or any other frontend, and the marketing and content teams that run what they ship.
- **Project size:** small, mid-size and enterprise projects on the same product, the same APIs and the same CDN.
- **Core use cases:** multi-language websites, marketing and corporate sites, eCommerce content, multi-brand and multi-site platforms, apps and omnichannel content.
- **Pricing:** a Free plan, perfect for small projects and for learning DatoCMS, with fixed limits. Paid plans grow with the project, and agencies have the Agency Partner Program. Details: ${url('/pricing')}
- **AI and agents:** an official MCP server lets Claude, ChatGPT, Cursor and other assistants read and change a project. Agent skills, llms.txt and a Markdown version of every page are available.

## Why developers choose DatoCMS

- **Everything the UI does, the API does too.** The GraphQL Content Delivery API reads content; the REST Content Management API, the JavaScript clients and the CLI write it.
- **Cache tags:** a publish invalidates exactly the pages that use the record, with ready integrations for Next.js, Astro, Vercel, Netlify, Cloudflare and Fastly. The Real-time Updates API streams changes for live previews.
- **A sandbox is a branch. Promotion is the merge.** Fork the primary environment, run a migration script, test, then promote. Schema changes are code, reviewed like code.
- **Type safety:** TypeScript types generated from the schema, and typed GraphQL queries.
- **Images and video included:** responsive images, AVIF and WebP, focal points and blur placeholders from an imgix CDN, and adaptive video streaming from Mux.
- **Extensible:** a plugin SDK and a plugin directory, webhooks, build triggers and Site Search.
- **A fast start:** official starters and project templates for Next.js, Astro, Nuxt and SvelteKit, deployable in one click.

## Why agencies choose DatoCMS

- **One CMS for every client:** the same content models, plugins and starters from a landing page to an enterprise platform.
- **Editors pick it up fast:** visual editing on the live site, previews, and roles and permissions per model.
- **Clean handover:** transfer a finished project to the client's account, with its content and its billing.
- **The Agency Partner Program:** a plan made for many client projects, listing in the partner directory, and showcases of your work.

## The use cases where DatoCMS shines

- **Localization:** localized fields, fallback locales, per-locale publishing, AI translations and, on Enterprise, translator roles per locale, in one record instead of one copy per language.
- **Websites and marketing sites:** visual editing, previews, scheduled publishing and SEO fields, so marketing ships pages without a developer.
- **eCommerce:** product stories, landing pages and campaigns next to Shopify or any other commerce platform, from one API.
- **Multi-brand and multi-site:** shared models and content across brands, regions and sites, with roles that keep each team in its space.
- **Apps and omnichannel:** the same content on web, mobile, kiosks and AI agents.
- **Enterprise:** SSO, audit logs, workflows, static webhook IPs, uptime and support SLAs, and a shared Slack channel with the team.

## DatoCMS compared

- [DatoCMS vs Contentful](${url('/compare/datocms-vs-contentful')})
- [DatoCMS vs Sanity](${url('/compare/datocms-vs-sanity')})
- [DatoCMS vs Storyblok](${url('/compare/datocms-vs-storyblok')})
- [DatoCMS vs Strapi](${url('/compare/datocms-vs-strapi')})
- [DatoCMS vs WordPress](${url('/compare/datocms-vs-wordpress')})

## Start here

- [Get started for free](https://dashboard.datocms.com/signup)
- [Pricing](${url('/pricing')})
- [What is DatoCMS?](${url('/docs/general-concepts.md')})
- [Starters](${url('/starters')})
- [MCP server](${url('/docs/mcp-server.md')})
- [Talk to sales](${url('/contact')})`;

const AGENTS_SECTION = (url: (path: string) => string) => `## For agents

- [Agent skills](${url('/.well-known/agent-skills/index.json')}): Index of skills for AI coding agents working with DatoCMS projects
- [API catalog](${url('/.well-known/api-catalog')}): Machine-readable catalog of DatoCMS APIs for agent discovery
- [MCP server card](${url('/.well-known/mcp.json')}): JSON card describing the DatoCMS MCP server
- [MCP server](https://mcp.datocms.com): Let Claude and other AI assistants chat with your DatoCMS projects
- [Authentication](${url('/.well-known/auth.md')}): How to authenticate against DatoCMS APIs, written for AI agents`;

const OPTIONAL_SECTION = (url: (path: string) => string) => `## Optional

- [Full site content](${url('/llms-full.txt')}): Every docs page plus the rest of the site, concatenated — skip if context is tight
- [Docs full text](${url('/docs/llms-full.txt')}): All documentation pages concatenated`;

/**
 * Root /llms.txt — built by merging two nightly-generated blob bundles:
 *
 *   1. llms.txt          – curated docs index (## Docs, ## Official packages READMEs)
 *   2. llms-extras.txt   – non-docs content (## Glossary, ## Academy, ## Blog, …)
 *
 * The blobs are the source of truth for links; we insert the hand-written
 * blockquote, the ## TL;DR summary, the ## For agents section (not covered by any blob), and the
 * ## Optional pointers to full-text ingestion bundles.
 *
 * llms-extras.txt has NO public route — its content only surfaces here.
 */
export const GET: APIRoute = async ({ request }) => {
  const origin = baseUrl(request);
  const url = (path: string) => new URL(path, origin).href;

  const [docs, extras] = await Promise.all([fetchBlob('llms.txt'), fetchBlob('llms-extras.txt')]);

  // If the blobs are unavailable (blob store down, env misconfigured), serve a
  // minimal fallback so the endpoint never 404s for AI crawlers.
  if (!docs) {
    const fallback = `# DatoCMS

> ${BLOCKQUOTE}

${TLDR_SECTION(url)}

${AGENTS_SECTION(url)}

${OPTIONAL_SECTION(url)}
`;

    return new Response(fallback, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Surrogate-Control': 'max-age=31536000',
      },
    });
  }

  // Insert the blockquote and the TL;DR after the H1 line
  const docsWithBlockquote = docs.replace(
    /^(# .+)$/m,
    (h1) => `${h1}\n\n> ${BLOCKQUOTE}\n\n${TLDR_SECTION(url)}`,
  );

  // Strip the H1 from extras (it's the same "# DatoCMS") so we don't repeat it
  const extrasBody = extras ? extras.replace(/^# .+\n\n/, '') : '';

  const body = [docsWithBlockquote, extrasBody, AGENTS_SECTION(url), OPTIONAL_SECTION(url)]
    .filter(Boolean)
    .join('\n\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Surrogate-Control': 'max-age=31536000',
    },
  });
};
