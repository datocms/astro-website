import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import react from '@astrojs/react';
import expressiveCode from 'astro-expressive-code';
import { defineConfig, envField } from 'astro/config';
import { readdirSync, readFileSync } from 'fs';
import { fileURLToPath } from 'node:url';
import { rm, writeFile } from 'fs/promises';
import type { Plugin } from 'vite';
import { cssLayerArea } from './css-scope.mjs';
import { readHeader } from './src/lib/pixel-video/format';
import { pruneKitCss } from './src/lib/sceneKitCss';
import {
  featureTargets,
  landingPageTargets,
  redirectsFrom,
  useCaseTargets,
} from './src/lib/retiredRoutes';

const MAX_CLIENT_CHUNK_SIZE_IN_KB = 500;

/*
 * Cascade layers by role. Without layers, two rules with the same
 * specificity win or lose by the order of the CSS in the page, and the dev
 * server and the build give different orders. With layers, a rule in a
 * higher layer wins over a rule in a lower layer, in any order.
 *
 * The order of the layers is in src/layouts/BaseLayout/Component.astro (the
 * first child of <head>) and at the top of src/styles/global.css:
 * reset, tokens, base, vendor, blocks, sections, pages.
 *
 * This plugin puts each CSS module of src/ in a layer, and the CSS of the
 * scene kit (@datocms/product-scenes) in "vendor".
 *
 * It runs before the CSS plugin of Vite, thus CSS modules and minification
 * see the @layer block. The layer comes from:
 * 1. A marker on the first line of the file: "/* @layer <name> *\/".
 * 2. Else the path: the kit is "vendor", src/pages/ is "pages", all
 *    other modules are "sections".
 *
 * src/scenes/diagram/ stays in "sections", with the scenes. A scene puts
 * a class of the diagram and its own class on the same element. The
 * states of the diagram (`.change[data-changed]`) must win over the own
 * class of the scene, and only the specificity in one layer gives that.
 */
const LAYER_MARKER = /^\s*\/\*\s*@layer\s+([\w-]+)\s*\*\//;
// An @property rule has no nested braces.
const PROPERTY_RULE = /@property\s+[\w-]+\s*\{[^{}]*\}/g;

// The module `virtual:pxv-headers` gives the header of each .pxv file of
// public/videos (size, edges, settings), by URL. The server reads the
// settings with no fetch: for example, PageCloser selects the surface from
// the palette of the file. In `astro dev`, a change of a file loads the
// module again.
const PXV_DIR = new URL('./public/videos/', import.meta.url);
const PXV_MODULE = 'virtual:pxv-headers';
function pxvHeaders(): Plugin {
  const resolved = `\0${PXV_MODULE}`;
  return {
    name: 'pxv-headers',
    resolveId: (id) => (id === PXV_MODULE ? resolved : null),
    load(id) {
      if (id !== resolved) return null;
      const headers: Record<string, unknown> = {};
      for (const file of readdirSync(PXV_DIR).sort()) {
        if (!file.endsWith('.pxv')) continue;
        const path = new URL(file, PXV_DIR);
        this.addWatchFile(path.pathname);
        headers[`/videos/${file}`] = readHeader(new Uint8Array(readFileSync(path)));
      }
      return `export default ${JSON.stringify(headers)};`;
    },
    configureServer(server) {
      const dir = PXV_DIR.pathname;
      server.watcher.add(dir);
      server.watcher.on('all', (_event, file) => {
        if (!file.startsWith(dir) || !file.endsWith('.pxv')) return;
        for (const environment of Object.values(server.environments)) {
          const module = environment.moduleGraph.getModuleById(resolved);
          if (module) environment.moduleGraph.invalidateModule(module);
        }
      });
    },
  };
}

/*
 * Development only: the file and the line of each <SceneFragment> and
 * <SceneFrame> tag in a .astro file. The plugin adds the prop `devSource`
 * to the tag, and the DevConfig of the component copies it with the props,
 * thus an agent knows which tag to change.
 */
const ROOT_DIR = fileURLToPath(new URL('./', import.meta.url));
const DEV_SOURCE_TAGS = /<(SceneFragment|SceneFrame)(?=[\s>])/g;

function devSource(): Plugin {
  return {
    name: 'dev-source',
    apply: 'serve',
    enforce: 'pre',
    transform: {
      // Before the transform of Astro, which compiles the file.
      order: 'pre',
      handler(code, id) {
        if (!id.endsWith('.astro') || !id.startsWith(ROOT_DIR)) return null;
        // Only the template: the frontmatter can have `<SceneFrame` in a type.
        const frontmatterEnd = code.startsWith('---') ? code.indexOf('\n---', 3) + 4 : 0;
        const template = code.slice(frontmatterEnd);
        if (!/<(SceneFragment|SceneFrame)[\s>]/.test(template)) return null;
        const file = id.slice(ROOT_DIR.length);
        const lineOffset = code.slice(0, frontmatterEnd).split('\n').length - 1;
        const tagged = template.replace(DEV_SOURCE_TAGS, (tag, _name, offset: number) => {
          const line = lineOffset + template.slice(0, offset).split('\n').length;
          return `${tag} devSource="${file}:${line}"`;
        });
        return { code: code.slice(0, frontmatterEnd) + tagged, map: null };
      },
    },
  };
}

/*
 * The CSS of the scene kit for each page (src/lib/sceneKitCss.ts).
 *
 * A page under src/pages/ that shows a scene imports
 * '@datocms/product-scenes/product-scenes.css'. This plugin gives the
 * import a query with the path of the page, and the transform keeps only the
 * rules of the classes that src/scenes/kit-classes.json lists for that page.
 * Thus each page loads the CSS of its own scenes: about 15 KB gzipped, not
 * 47 KB. The test src/scenes/kitClasses.test.ts writes the list
 * (`npm run scene-classes`) and fails when it is old. Outside src/pages/ (the
 * dev tools of src/dev/) the import gives the whole file.
 */
const KIT_CSS = '@datocms/product-scenes/product-scenes.css';
const KIT_CLASSES = fileURLToPath(new URL('./src/scenes/kit-classes.json', import.meta.url));
const PAGES_DIR = fileURLToPath(new URL('./src/pages/', import.meta.url));
const KIT_PAGE_QUERY = 'scene-page';

function sceneKitCss(): Plugin {
  return {
    name: 'scene-kit-css',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (source !== KIT_CSS || !importer) return null;
      const importerPath = importer.split('?')[0] ?? importer;
      if (!importerPath.startsWith(PAGES_DIR)) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (!resolved) return null;
      const page = importerPath.slice(PAGES_DIR.length);
      return `${resolved.id}?${KIT_PAGE_QUERY}=${encodeURIComponent(page)}`;
    },
    transform(code, id) {
      const [path, query] = id.split('?');
      if (!path?.endsWith('/product-scenes.css') || !query) return null;
      const page = new URLSearchParams(query).get(KIT_PAGE_QUERY);
      if (!page) return null;
      this.addWatchFile(KIT_CLASSES);
      const manifest: Record<string, string[]> = JSON.parse(readFileSync(KIT_CLASSES, 'utf8'));
      const classes = manifest[page];
      if (!classes) {
        this.error(
          `src/pages/${page} imports ${KIT_CSS}, but src/scenes/kit-classes.json has no classes for it. Run \`npm run scene-classes\`.`,
        );
      }
      return { code: pruneKitCss(code, new Set(classes)), map: null };
    },
    // In `astro dev`, a new list gives the pages their new CSS.
    configureServer(server) {
      server.watcher.add(KIT_CLASSES);
      server.watcher.on('change', (file) => {
        if (file !== KIT_CLASSES) return;
        for (const environment of Object.values(server.environments)) {
          for (const module of environment.moduleGraph.idToModuleMap.values()) {
            if (module.id?.includes(`?${KIT_PAGE_QUERY}=`)) {
              environment.moduleGraph.invalidateModule(module);
            }
          }
        }
      });
    },
  };
}

function cssLayers(): Plugin {
  return {
    name: 'css-layers',
    enforce: 'pre',
    transform(code, id) {
      const path = id.split('?')[0] ?? id;
      const isKit = path.endsWith('/product-scenes.css') && path.includes('product-scenes');
      if (!isKit && !path.endsWith('.module.css')) return null;

      const area = isKit ? 'vendor' : cssLayerArea(path);
      // A module outside src/ gets no layer.
      if (!area) return null;

      // Do not wrap a file two times.
      if (/^\s*@layer\s+[\w-]+\s*\{/.test(code)) return null;

      const marker = code.match(LAYER_MARKER);
      let layer = 'sections';
      if (marker?.[1]) layer = marker[1];
      else if (isKit) layer = 'vendor';
      else if (area === 'pages') layer = 'pages';

      // Keep the @property rules out of the layer. A registered property
      // is global, and some tools do not accept @property in a block.
      // Each rule becomes empty lines, thus the line numbers stay the same.
      const properties: string[] = [];
      const body = code.replace(PROPERTY_RULE, (rule) => {
        properties.push(rule);
        return rule.replace(/[^\n]/g, '');
      });

      // The opening of the block is on line 1, and the hoisted rules come
      // after the end. Thus each line keeps its number, and the source map
      // of the file before this step is still correct (map: null).
      return {
        code: `@layer ${layer} {${body}\n}\n${properties.join('\n')}`,
        map: null,
      };
    },
  };
}

export default defineConfig({
  base: '/', // Can be any string, but MUST be set or component imports on astro build will fail.
  output: 'server',
  // Each page is a full load. On hover of a link, the browser gets the next
  // page before the click.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  image: {
    // What `/_image` may fetch: Mux thumbnails, and the files of our own DatoCMS
    // project (205). Do not allow all of `www.datocms-assets.com`: that host also
    // serves what every other DatoCMS customer uploads.
    domains: ['image.mux.com'],
    remotePatterns: [
      { protocol: 'https', hostname: 'www.datocms-assets.com', pathname: '/205/**' },
    ],
  },
  trailingSlash: 'never',
  env: {
    schema: {
      DEPLOYMENT_DESTINATION: envField.string({
        context: 'server',
        access: 'secret',
        default: 'development',
      }),
      DRAFT_MODE_HOSTNAME: envField.string({
        context: 'server',
        access: 'secret',
        default: 'localhost',
      }),
      PUBLIC_HOSTNAME: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      DATOCMS_API_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
      }),
      DATOCMS_ENVIRONMENT: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      SECRET_API_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
      }),
      ROLLBAR_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      PIPEDRIVE_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
      }),
      MAILERLITE_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
      }),
      // Cloudflare Turnstile secret for the forms. Unset → verification is skipped
      // for that environment (see `~/lib/turnstile`).
      TURNSTILE_SECRET_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      SLACK_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BASECAMP_ACCOUNT_ID: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BASECAMP_CLIENT_ID: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BASECAMP_CLIENT_SECRET: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BASECAMP_REFRESH_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BASECAMP_USER_AGENT: envField.string({
        context: 'server',
        access: 'secret',
      }),
      FRONT_CHANNEL_URL_SALES: envField.string({
        context: 'server',
        access: 'secret',
      }),
      FRONT_CHANNEL_URL_PARTNER_PROGRAM: envField.string({
        context: 'server',
        access: 'secret',
      }),
      FRONT_CHANNEL_URL_SUPPORT: envField.string({
        context: 'server',
        access: 'secret',
      }),
      // Cloudflare Turnstile sitekey for the forms, baked at build time. Unset → no
      // widget is rendered (see `~/lib/loadTurnstile`).
      TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      KNOWLEDGE_BASE_URL: envField.string({
        context: 'client',
        access: 'public',
      }),
      OPENAI_API_KEY: envField.string({
        context: 'server',
        access: 'secret',
      }),
      BASE64_SPAM_DETECTOR_PROMPT: envField.string({
        context: 'server',
        access: 'secret',
      }),
      LINKEDIN_ACCESS_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      LINKEDIN_PARTNER_ID: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      // Base URL of the `llms-txt` Cloudflare Worker that serves the generated
      // llms.txt bundles out of R2. No trailing slash.
      //
      // `access: 'public'` means this is inlined at build time, so changing it
      // in the environment has no effect until the site is rebuilt.
      LLMS_BLOB_BASE_URL: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
      // Base URL of the `datocms-ui-fonts` Cloudflare Worker
      // (`workers/ui-fonts/`) that serves the UI fonts out of R2. No trailing
      // slash. Inlined at build time, like LLMS_BLOB_BASE_URL.
      UI_FONTS_BASE_URL: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
    },
    validateSecrets: false,
  },
  devToolbar: {
    enabled: false,
  },
  integrations: [
    react(),
    expressiveCode(),
    {
      // The Cloudflare adapter writes the redirects of the config into
      // `_redirects`. Cloudflare refuses that file: a rule with `*` or `:` makes
      // all the rules after it dynamic, and the limit is 100 dynamic rules.
      // The adapter also writes wrong targets for the `[...rest]` redirects.
      // Thus we remove the file, and the Worker answers each redirect.
      name: 'no-underscore-redirects',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          await rm(new URL('_redirects', dir), { force: true });
        },
      },
    },
    {
      // The tools of the developers. They are not in src/pages/, thus they
      // have no route by default. Add their routes in `astro dev` and in the
      // build of the draft Worker (`CLOUDFLARE_ENV=draft`), which has basic
      // auth. The build of the public Worker does not have them. An injected
      // route has the origin "external", thus the integration "routes"
      // ignores it.
      name: 'dev-tools',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          if (command !== 'dev' && process.env.CLOUDFLARE_ENV !== 'draft') return;
          injectRoute({
            pattern: '/dev/pxv-gallery',
            entrypoint: './src/dev/pxv-gallery.astro',
          });
          injectRoute({
            pattern: '/dev/face-gallery',
            entrypoint: './src/dev/face-gallery.astro',
          });
          injectRoute({
            pattern: '/dev/cover-gallery',
            entrypoint: './src/dev/cover-gallery.astro',
          });
          injectRoute({
            pattern: '/dev/og-gallery',
            entrypoint: './src/dev/og-gallery.astro',
          });
          injectRoute({
            pattern: '/dev/og-scenes',
            entrypoint: './src/dev/og-scenes.astro',
          });
          injectRoute({
            pattern: '/dev/button-gallery',
            entrypoint: './src/dev/button-gallery.astro',
          });
          injectRoute({
            pattern: '/dev/emoji-pass',
            entrypoint: './src/dev/emoji-pass.astro',
          });
        },
      },
    },
    {
      name: 'routes',
      hooks: {
        'astro:routes:resolved': async ({ routes }) => {
          const routesWithParams = routes
            .filter(
              (r) =>
                (r.origin === 'project' && r.type === 'endpoint') ||
                (r.origin === 'project' &&
                  r.type === 'page' &&
                  r.params.length > 0 &&
                  !r.params.includes('pageIndex')),
            )
            .map(({ entrypoint, patternRegex, params }) => ({
              entrypoint:
                entrypoint
                  .replace('src/pages/', '../../../')
                  .replace('.astro', '')
                  .replace('/index', '') + '/_graphql.ts',
              pattern: patternRegex.toString(),
              params,
            }));

          const routesWithNoParams = [
            ...routes
              .filter((r) => r.origin === 'project' && r.type === 'page' && r.params.length === 0)
              .map(({ pattern }) => pattern),
            ...routes
              .filter(
                (r) =>
                  r.origin === 'project' &&
                  r.type === 'endpoint' &&
                  r.params.length === 0 &&
                  !r.pattern.startsWith('/api/') &&
                  !r.pattern.endsWith('.js'),
              )
              .map(({ pattern }) => pattern),
          ];

          await writeFile(
            './src/pages/api/normalize-structured-text/_utils/routes.json',
            JSON.stringify({ routesWithParams, routesWithNoParams }, null, 2),
          );
        },
      },
    },
  ],
  // This project does not use static markdown, only remote. See our <Markdown /> component
  markdown: {},
  vite: {
    // In `astro dev` the server code runs in workerd, and Vite bundles its
    // dependencies before the first request. The scan does not find these
    // three: without this list, Vite bundles them when a page first needs
    // them and loads the program again. After that, a page with a React
    // scene gets two copies of React and gives a 500 error.
    ssr: {
      optimizeDeps: {
        include: [
          'astro-expressive-code/components',
          'datocms-structured-text-to-html-string',
          'remove-markdown',
        ],
      },
    },
    plugins: [
      // Before cssLayers: it prunes the file of the kit, then cssLayers puts
      // it in the layer "vendor".
      sceneKitCss(),
      devSource(),
      cssLayers(),
      pxvHeaders(),
      // Stop the build when a client JS chunk that a page loads immediately is
      // larger than the limit. The plugin examines the entry chunks and the
      // chunks that they import statically. It ignores the chunks that load
      // only through a dynamic import (for example, Shiki grammars).
      // This replaces `vite-plugin-bundlesize`, which does not work with Vite 8.
      {
        name: 'client-chunk-size-limit',
        applyToEnvironment: (environment) => environment.name === 'client',
        generateBundle(_options, bundle) {
          const chunks = Object.values(bundle).filter((file) => file.type === 'chunk');
          const chunksToExamine = new Set(chunks.filter((chunk) => chunk.isEntry));

          for (const chunk of chunksToExamine) {
            for (const importedFileName of chunk.imports) {
              const importedChunk = bundle[importedFileName];
              if (importedChunk?.type === 'chunk') chunksToExamine.add(importedChunk);
            }
          }

          const chunksOverLimit = [...chunksToExamine].flatMap((file) => {
            const sizeInKb = Buffer.byteLength(file.code) / 1000;
            return sizeInKb > MAX_CLIENT_CHUNK_SIZE_IN_KB
              ? [`${file.fileName} (${sizeInKb.toFixed(1)} kB)`]
              : [];
          });

          if (chunksOverLimit.length > 0) {
            this.error(
              `These client chunks are larger than ${MAX_CLIENT_CHUNK_SIZE_IN_KB} kB:\n${chunksOverLimit.join('\n')}`,
            );
          }
        },
      },
    ],
    build: {
      sourcemap: 'hidden',
    },
  },
  // The tests (Vitest) need the Vite config of Astro, not the Worker: with the
  // adapter, Vitest starts workerd and the tests do not run.
  ...(process.env.VITEST
    ? {}
    : {
        adapter: cloudflare(),
        cache: {
          provider: cacheCloudflare(),
        },
      }),
  security: {
    checkOrigin: false,
  },
  redirects: {
    '/cma-ts-schema':
      '/docs/content-management-api/resources/item#type-safe-development-with-typescript',
    '/search': '/docs/site-search',
    ...redirectsFrom('/features', featureTargets),
    ...redirectsFrom('/use-cases', useCaseTargets),
    ...redirectsFrom('/cms', landingPageTargets),
    '/made-for/developers': '/developers',
    // The about page redirects to the philosophy page.
    '/company/about': '/philosophy',
    '/blog/2': '/blog/p/2',
    '/changelog/2': '/product-updates/p/2',
    '/changelog/3': '/product-updates/p/3',
    '/changelog/4': '/product-updates/p/4',
    '/changelog/5': '/product-updates/p/5',
    '/changelog/6': '/product-updates/p/5',
    '/changelog/[...rest]': '/product-updates/[...rest]',
    '/marketplace/hosting/zeit': '/docs/hosting-and-deployment/vercel',
    '/marketplace/hosting': '/docs/hosting-and-deployment',
    '/marketplace/hosting/netlify': '/docs/hosting-and-deployment/netlify',
    '/marketplace/hosting/vercel': '/docs/hosting-and-deployment/vercel',
    '/marketplace/hosting/gitlab': '/docs/hosting-and-deployment/gitlab',
    '/marketplace/hosting/custom-webhook': '/docs/hosting-and-deployment/custom-webhook',
    '/marketplace/enterprise': '/docs/enterprise-apps',
    '/marketplace/enterprise/aws-s3': '/docs/enterprise-apps/aws-s3',
    '/marketplace/enterprise/azure-blob-storage': '/docs/enterprise-apps/azure-blob-storage',
    '/marketplace/enterprise/google-cloud-storage': '/docs/enterprise-apps/google-cloud-storage',
    '/marketplace/enterprise/cloudflare-r2': '/docs/enterprise-apps/cloudflare-r2',
    '/marketplace/enterprise/okta-sso': '/docs/enterprise-apps/okta-sso',
    '/marketplace/enterprise/azure-active-directory': '/docs/enterprise-apps/microsoft-entra-id',
    '/marketplace/enterprise/onelogin-sso': '/docs/enterprise-apps/onelogin-sso',
    '/marketplace/enterprise/google-workspace': '/docs/enterprise-apps/google-workspace',
    // The old marketplace URLs. Plugins and starters are now two separate pages.
    '/marketplace': '/plugins',
    '/marketplace/plugins': '/plugins',
    '/marketplace/plugins/[...rest]': '/plugins/[...rest]',
    '/marketplace/starters': '/starters',
    '/marketplace/starters/[...rest]': '/starters/[...rest]',
    '/cms/react': '/cms/nextjs-cms',
    '/cms/hugo': '/developers',
    '/cms/nextjs': '/cms/nextjs-cms',
    '/cms/nuxt-js': '/cms/nuxtjs-cms',
    '/cms/jekyll': '/developers',
    '/cms/middleman': '/developers',
    '/cms/vue': '/cms/nuxtjs-cms',
    '/cms/gatsbyjs': '/developers',
    '/cms/gatsbyjs-cms': '/developers',
    // The old page of the brand assets, and the old zip of the logo files.
    '/company/brand-assets': '/brand',
    '/brand-assets': '/brand',
    '/brand/brand-kit.zip': '/brand/datocms-brand-assets.zip',
    // The old logo files, which other pages link to. A lockup becomes the
    // dark wordmark. An icon becomes the app icon, because the purple tile
    // shows on a light ground and on a dark ground.
    '/brand/main-lockup.svg': '/brand/datocms-wordmark-dark.svg',
    '/brand/alternative-lockups.svg': '/brand/datocms-wordmark-dark.svg',
    '/brand/vertical-lockups.svg': '/brand/datocms-wordmark-dark.svg',
    '/brand/main-icon.svg': '/brand/datocms-app-icon.svg',
    '/brand/alt-icon1.svg': '/brand/datocms-app-icon.svg',
    '/brand/alt-icon2.svg': '/brand/datocms-app-icon.svg',
    '/legal/security': '/security',
    '/legal/privacy': '/legal/privacy-policy',
    '/pricing/compare': '/pricing',
    '/use-cases': '/case-studies',
    '/lp/migcs': '/features',
    '/lp/migcs/thanks': '/features',
    '/lp/modernize-cms': '/partners/voorhoede',
    '/lp/modernize-cms/thanks': '/partners/voorhoede',
    '/lp/nuxt2eol': '/partners/voorhoede',
    '/lp/nuxt2eol/thanks': '/partners/voorhoede',
    '/marketplace/plugins/i/datocms-plugin-gatsby-cloud': '/plugins',
    '/partners/harvey-cameron': '/partners',
    '/partners/dev-kitchen': '/partners',
    '/cms/hugo-cms': '/developers',
    // The list of the DatoCMS domains is a section of the overview of the APIs.
    '/docs/overview/datocms-domains-and-content-security-policy-csp':
      '/docs/overview/overview-of-datocms-apis#datocms-domains-and-content-security-policy-csp',
    '/docs/gatsby': '/docs',
    '/docs/other-ssgs': '/docs',
    '/docs/hugo': '/docs',
    '/docs/guides': '/docs',
    '/docs/react/managing-images': '/docs',
    '/marketplace/plugins/i/git@github.com:voorhoede/datocms-plugin-editor-help.git': '/plugins',
    '/marketplace/plugins/i/license': '/plugins',
    '/docs/gatsby/gatsby-cloud': '/docs',
    '/docs/single-page-apps/react': '/docs',
    '/docs/static-generators/gatsbyjs': '/docs',
    '/docs/react/structured-text-fields': '/docs',
    '/marketplace/plugins/i/LICENSE.txt': '/docs/plugin-sdk/publishing-to-marketplace',
    '/docs/middleman': '/docs',
    '/docs/vue/rendering-structured-text-fields': '/docs/nuxt/rendering-structured-text-fields',
    '/product-updates/undefined': '/product-updates',
    '/docs/content-management-api/resources/item/instances/docs/content-management-api/resources/item/instances':
      '/docs/content-management-api',
    '/marketplace/starters/next-js-multilingual-blog': '/starters',
    '/partners/tecnica': '/partners',
    '/docs/hugo/fields': '/docs',
    '/partners/harvey-cameron/showcase/jacuzzi': '/partners',
    '/docs/jekyll/fields': '/docs',
    '/docs/static-generators/middleman/image-manipulation': '/docs',
    '/docs/gatsby/examples': '/docs',
    '/docs/guides/custom-assets-domain/google-cloud-storage':
      '/docs/enterprise-apps/google-cloud-storage',
    '/use-cases/docs': '/case-studies',
    '/docs/guides/custom-assets-domain': '/docs',
    '/docs/deployments/zeit': '/docs',
    '/foo': '/docs',
    // 08.01.2025
    '/cda-explorer': '/developers#graphql',
    '/docs/pro-tips/manage-draft-published-state-by-locale': '/docs/general-concepts/localization',
    '/docs/building-plugins/sdk-reference': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/general-concepts/environments': '/docs/content-management-api/setting-the-environment',
    '/docs/guides/building-plugins': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/general-concepts/images': '/docs/asset-api/images',
    '/docs/content-management-api/rate-limits': '/docs/content-delivery-api/technical-limits',
    '/marketplace/starters/next-13-company-landing-page-demo': '/starters/next-js-starter-kit',
    '/docs/general-concepts/transfer': '/docs/plans-pricing-and-billing/transfer',
    '/marketplace/starters/nextjs-blog': '/starters/next-js-starter-kit',
    '/docs/other-ssgs/accessing-records': '/docs',
    '/docs/content-management-api/ruby-client': '/docs',
    '/marketplace/starters/react-js-lodging-spa': '/starters',
    '/docs/jekyll/image-manipulation': '/docs',
    '/docs/guides/installing-site-search/widget': '/docs/site-search',
    '/features/structured-text': '/docs/content-modelling/structured-text',
    '/docs/react': '/docs',
    '/docs/jekyll': '/docs',
    '/docs/guides/building-plugins/creating-a-new-plugin':
      '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/building-plugins/using-the-generator': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/guides/offline-backups': '/docs/import-and-export/export-data',
    '/docs/static-generators/hugo/localization': '/docs',
    '/marketplace/starters/next-js-multilingual-blog-per-local-publishing': '/starters',
    '/docs/static-generators/metalsmith': '/docs',
    '/docs/building-plugins': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/content-delivery-api/endpoint': '/docs/content-delivery-api/api-endpoints',
    '/marketplace/starters/middleman-portfolio': '/starters',
    '/docs/site-search/excluding-text': '/docs/site-search',
    '/docs/plugin-sdk/field-extension': '/docs/plugin-sdk/field-extensions',
    '/docs/guides/localizing-images': '/docs/general-concepts/media-area#localization',
    '/docs/content-delivery-api/modular-content': '/docs/content-modelling/modular-content',
    '/docs/static-generators/other-ssg/modular-content': '/docs',
    '/docs/content-delivery-api/rate-limiting': '/docs/content-delivery-api/technical-limits',
    '/docs/content-management-api/resources/upload/updatebut':
      '/docs/content-management-api/resources/item/update',
    '/docs/guides/single-sign-on': '/docs/content-management-api/resources/sso-settings',
    '/partners/locale': '/tech-partners/locale',
    '/features/graphql-content-api': '/developers#graphql',
    '/docs/deployments/netlify': '/docs/hosting-and-deployment/netlify',
    '/docs/plugins/creating-a-new-plugin': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/visual-editing/how-to-use-visual-editing': '/docs/content-link/how-to-use-content-link',
    '/documentation': '/docs',
    '/docs/content-delivery-api/tree-like-collections':
      '/docs/content-delivery-api/hierarchical-sorting',
    '/docs/content-modelling/trees': '/docs/content-modelling/hierarchical-sorting',
    '/docs/plugin-sdk': '/docs/plugin-sdk/introduction',
    // The site of react-ui documents the components of the plugins.
    '/docs/plugin-sdk/button': 'https://react-ui.datocms.com/Actions/Button',
    '/docs/plugin-sdk/button-group': 'https://react-ui.datocms.com/Actions/Actions',
    '/docs/plugin-sdk/dropdown': 'https://react-ui.datocms.com/Actions/Dropdown',
    '/docs/plugin-sdk/form': 'https://react-ui.datocms.com/Forms/Form',
    '/docs/plugin-sdk/section': 'https://react-ui.datocms.com/Layout/Page',
    '/docs/plugin-sdk/sidebar-panel': 'https://react-ui.datocms.com/Layout/SidebarPanel',
    '/docs/plugin-sdk/spinner': 'https://react-ui.datocms.com/Feedback/Progress',
    '/docs/plugin-sdk/toolbar': 'https://react-ui.datocms.com/Layout/Toolbar',
    '/docs/plugin-sdk/sidebars-and-split-views': 'https://react-ui.datocms.com/Layout/SplitPane',
    '/team/best-cms-for-developers': '/developers',
    '/team/cms-digital-marketing': '/editor-experience',
    '/team/content-creators': '/editor-experience',
    '/made-for/marketers': '/editor-experience',
    '/made-for/content-creators': '/editor-experience',
    '/customer-stories': '/blog/casual-chats',
    '/customer-stories/p/[...rest]': '/blog/casual-chats',
    '/customer-stories/[...rest]': '/blog/casual-chats/[...rest]',
    '/docs/real-time-updates-api/rate-limiting': '/docs/real-time-updates-api/limits-and-pricing',
    // The casual chats are part of the blog.
    '/casual-chats': '/blog/casual-chats',
    '/casual-chats/p/[...rest]': '/blog/casual-chats',
    '/casual-chats/[...rest]': '/blog/casual-chats/[...rest]',
    // The customers pages redirect to the case studies. The product overview is gone.
    '/success-stories': '/case-studies',
    '/customers': '/case-studies',
    '/how-to-datocms': '/academy',
    '/customers/[...rest]': '/case-studies/[...rest]',
    '/product': '/features',
    '/use-cases/headless-cms-publishing': '/case-studies',
    '/use-cases/headless-cms-websites': '/case-studies',
    '/use-cases/headless-ecommerce': '/case-studies',
    '/use-cases/headless-cms-knowledge-management': '/case-studies',
    '/partners/boldboy': '/partners/peter-coolen',
    '/marketplace/starters/nuxt-js-blog': '/blog/how-to-build-a-nuxt-blog',
    '/docs/building-plugins/publishing': '/docs/plugin-sdk/publishing-to-marketplace',
    '/docs/pro-tips/create-a-select-with-a-single-line-string-field':
      '/docs/content-management-api/resources/field',
    '/docs/plugins/publishing': '/docs/plugin-sdk/publishing-to-marketplace',
    '/docs/building-plugins/creating-a-new-plugin': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/next-js/setting-up-next-js-preview-mode':
      '/docs/legacy-next-js-documentation/setting-up-next-js-preview-mode',
    '/blog/static-ecommerce-website-snipcart-gatsbyjs-datocms': '/starters/ecommerce-website',
    '/blog/live-preview-changes-on-gatsby-preview': '/docs',
    '/enterprise': '/enterprise-headless-cms',
    '/docs/content-management-api/resources/item/batch_unpublish':
      '/docs/content-management-api/resources/item/bulk_unpublish',
    '/docs/content-management-api/resources/item/batch_destroy':
      '/docs/content-management-api/resources/item/bulk_destroy',
    '/docs/plugins/install': '/docs/general-concepts/plugins',
    '/docs/content-management-api/resources/item/batch_publish':
      '/docs/content-management-api/resources/item/bulk_publish',
    '/docs/building-plugins/entry-point': '/docs/plugin-sdk/introduction',
    '/marketplace/plugins/i/CHANGELOG.md': '/plugins',
    '/docs/content-management-api/resources/upload/batch_add_tags':
      '/docs/content-management-api/resources/upload/bulk_tag',
    '/docs/content-management-api/resources/sso-token':
      '/docs/content-management-api/resources/sso-settings',
    '/marketplace/plugins/i/shopify-product-plugin-datocms':
      '/plugins/i/datocms-plugin-shopify-product',
    '/marketplace/plugins/i/datocms-plugin-datocms-plugin-next-preview-redux':
      '/plugins/i/datocms-plugin-web-previews',
    '/docs/content-management-api/resources/upload/batch_destroy':
      '/docs/content-management-api/resources/item/bulk_destroy',
    '/docs/remix': '/docs/react-router',
    '/docs/remix/get-started': '/docs/react-router',
    '/docs/remix/remix-images': '/docs/react-router/managing-images',
    '/docs/remix/remix-structured-text-fields': '/docs/react-router/structured-text-fields',
    '/docs/remix/add-seo-to-remix': '/docs/react-router/seo-management',
    '/docs/remix/setting-up-a-preview-mode-with-remix':
      '/docs/react-router/setting-up-a-preview-mode',
    '/docs/remix/using-cache-tags': '/docs/content-delivery-api/cache-tags',
    '/docs/remix/[...rest]': '/docs/react-router/[...rest]',
    '/cms/remix': '/docs/react-router',
    '/cms/remix-cms': '/docs/react-router',
    '/academy/ancillary-concepts': '/academy/frontend-frameworks',
    '/academy/ancillary-concepts/react-concepts': '/academy/frontend-frameworks/react',
    '/academy/ancillary-concepts/astro-concepts': '/academy/frontend-frameworks/astro',
    '/academy/ancillary-concepts/next-js-concepts': '/academy/frontend-frameworks/nextjs',
  },
});
