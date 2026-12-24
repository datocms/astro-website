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
import { redirects } from './src/lib/redirects';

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

/*
 * The Shiki plugin of Expressive Code runs each highlighter task in one queue
 * for the full isolate. A task waits on a promise of its own, and the loop of
 * the request that started the queue resolves that promise. Cloudflare Workers
 * does not see this as work in progress: when the loop waits (a dynamic import
 * of a grammar, on a new isolate) and a different request has only its task in
 * the queue, the runtime cancels that request ("your Worker's code had hung").
 *
 * This plugin replaces the queue with a chain of promises. A task follows the
 * promise of the task before it, and the runtime knows how to wait on a
 * promise of a different request. The tasks continue to run one at a time.
 * If the request of the task before ends early, the runtime rejects the
 * follower, and the task runs.
 *
 * The build stops if the code of the queue is not found, or if the queue is
 * in a server chunk: examine the new code of the dependency, then change the
 * pattern.
 */
const SHIKI_TASK_QUEUE =
  /var taskQueue = \[\];\s*var processingQueue = false;\s*function runHighlighterTask\(taskFn\) \{[\s\S]*?\n\}\s*async function processQueue\(\) \{[\s\S]*?\n\}/;
const SHIKI_TASK_CHAIN = `var highlighterTaskTail = Promise.resolve();
function runHighlighterTask(taskFn) {
  const run = highlighterTaskTail.then(() => taskFn(), () => taskFn());
  highlighterTaskTail = run.then(() => {}, () => {});
  return run;
}`;
function shikiTaskChain(): Plugin {
  return {
    name: 'shiki-task-chain',
    transform(code, id) {
      const path = id.split('?')[0] ?? id;
      if (!path.endsWith('/@expressive-code/plugin-shiki/dist/index.js')) return null;
      if (!SHIKI_TASK_QUEUE.test(code)) {
        this.error('shiki-task-chain: the task queue of @expressive-code/plugin-shiki changed');
      }
      return { code: code.replace(SHIKI_TASK_QUEUE, SHIKI_TASK_CHAIN), map: null };
    },
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk' && file.code.includes('processingQueue')) {
          this.error(`shiki-task-chain: ${file.fileName} has the task queue of plugin-shiki`);
        }
      }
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
      // Base URL of the API that gives the pricing plans
      // (`src/lib/pricing/perOwnerPricingPlans.ts`). Set it in local dev to
      // read a local account-api, for example `http://account-api.lvh.me:3001`.
      // Without it, the client uses https://account-api.datocms.com.
      DASHBOARD_API_BASE_URL: envField.string({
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
      // build of the draft Workers (`CLOUDFLARE_ENV=draft` and
      // `staging-draft`), which have basic auth. The builds of the public
      // Workers do not have them. An injected
      // route has the origin "external", thus the integration "routes"
      // ignores it.
      name: 'dev-tools',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          const draftBuild = ['draft', 'staging-draft'].includes(process.env.CLOUDFLARE_ENV ?? '');
          if (command !== 'dev' && !draftBuild) return;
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
      shikiTaskChain(),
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
  redirects,
});
