import node from '@astrojs/node';
import react from '@astrojs/react';
import expressiveCode from 'astro-expressive-code';
import { defineConfig, envField } from 'astro/config';
import { writeFile } from 'fs/promises';

const MAX_CLIENT_CHUNK_SIZE_IN_KB = 500;

export default defineConfig({
  base: '/', // Can be any string, but MUST be set or component imports on astro build will fail.
  output: 'server',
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
      FASTLY_KEY: envField.string({
        context: 'server',
        access: 'secret',
      }),
      FASTLY_SERVICE_ID: envField.string({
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
      name: 'rollbar',
      hooks: {
        'astro:config:setup': async ({ injectScript }) => {
          injectScript(
            'page-ssr',
            `
              import Rollbar from 'rollbar';
              import { DEPLOYMENT_DESTINATION, ROLLBAR_TOKEN } from 'astro:env/server';

              new Rollbar({
                accessToken: ROLLBAR_TOKEN,
                captureUncaught: true,
                captureUnhandledRejections: true,
                environment: DEPLOYMENT_DESTINATION,
              });
            `,
          );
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
    // For `astro dev` only. The browser loads the video player (`VideoPlayer` of
    // `react-datocms`) straight from `node_modules`, and one of the packages it
    // imports, `react-string-replace`, is CommonJS. The browser cannot import
    // that, so the player never starts. Listing the package here makes Vite
    // convert it first. Production builds do not need this.
    optimizeDeps: {
      include: ['react-datocms > react-string-replace'],
    },
    plugins: [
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
  adapter: node({
    mode: 'standalone',
  }),
  security: {
    checkOrigin: false,
  },
  redirects: {
    '/cma-ts-schema':
      '/docs/content-management-api/resources/item#type-safe-development-with-typescript',
    '/search': '/docs/site-search',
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
    '/cms/react': '/cms/react-cms',
    '/cms/hugo': '/',
    '/cms/nextjs': '/cms/nextjs-cms',
    '/cms/nuxt-js': '/cms/nuxtjs-cms',
    '/cms/jekyll': '/',
    '/cms/middleman': '/',
    '/cms/vue': '/cms/vue-js-cms',
    '/cms/gatsbyjs': '/',
    '/cms/gatsbyjs-cms': '/',
    '/legal/security': '/security',
    '/legal/privacy': '/legal/privacy-policy',
    '/pricing/compare': '/pricing',
    '/partners/harvey-cameron/showcase/jacuzzi ': '/partners',
    '/use-cases': '/',
    '/marketplace/plugins/i/datocms-plugin-gatsby-cloud': '/',
    '/partners/harvey-cameron': '/partners',
    '/partners/dev-kitchen': '/partners',
    '/cms/hugo-cms': '/',
    '/docs/gatsby': '/docs',
    '/docs/other-ssgs': '/docs',
    '/docs/hugo': '/docs',
    '/docs/guides': '/docs',
    '/docs/react/managing-images': '/docs',
    '/marketplace/plugins/i/git@github.com:voorhoede/datocms-plugin-editor-help.git':
      '/marketplace/plugins',
    '/marketplace/plugins/i/license': '/marketplace/plugins',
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
    '/marketplace/starters/next-js-multilingual-blog': '/marketplace/starters',
    '/partners/tecnica': '/partners',
    '/docs/hugo/fields': '/docs',
    '/partners/harvey-cameron/showcase/jacuzzi': '/partners',
    '/docs/jekyll/fields': '/docs',
    '/docs/static-generators/middleman/image-manipulation': '/docs',
    '/docs/gatsby/examples': '/docs',
    '/docs/guides/custom-assets-domain/google-cloud-storage':
      '/docs/enterprise-apps/google-cloud-storage',
    '/use-cases/docs': '/use-cases/headless-cms-knowledge-management',
    '/docs/guides/custom-assets-domain': '/docs',
    '/docs/deployments/zeit': '/docs',
    '/foo': '/docs',
    // 08.01.2025
    '/cda-explorer': '/features/headless-cms-graphql',
    '/docs/pro-tips/manage-draft-published-state-by-locale': '/docs/general-concepts/localization',
    '/docs/building-plugins/sdk-reference': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/general-concepts/environments': '/docs/content-management-api/setting-the-environment',
    '/docs/guides/building-plugins': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/general-concepts/images': '/docs/asset-api/images',
    '/docs/content-management-api/rate-limits': '/docs/content-delivery-api/technical-limits',
    '/marketplace/starters/next-13-company-landing-page-demo':
      '/marketplace/starters/next-js-starter-kit',
    '/docs/general-concepts/transfer': '/docs/plans-pricing-and-billing/transfer',
    '/marketplace/starters/nextjs-blog': '/marketplace/starters/next-js-starter-kit',
    '/plugins/i/datocms-plugin-conditional-fields':
      '/marketplace/plugins/i/datocms-plugin-conditional-fields',
    '/docs/other-ssgs/accessing-records': '/docs',
    '/docs/content-management-api/ruby-client': '/docs',
    '/marketplace/starters/react-js-lodging-spa': '/marketplace/starters',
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
    '/marketplace/starters/next-js-multilingual-blog-per-local-publishing': '/marketplace/starters',
    '/docs/static-generators/metalsmith': '/docs',
    '/docs/building-plugins': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/content-delivery-api/endpoint': '/docs/content-delivery-api/api-endpoints',
    '/marketplace/starters/middleman-portfolio': '/marketplace/starters',
    '/docs/site-search/excluding-text': '/docs/site-search',
    '/docs/plugin-sdk/field-extension': '/docs/plugin-sdk/field-extensions',
    '/product-updates/p/1': '/product-updates',
    '/docs/guides/localizing-images': '/docs/general-concepts/media-area#localization',
    '/docs/content-delivery-api/modular-content': '/docs/content-modelling/modular-content',
    '/docs/static-generators/other-ssg/modular-content': '/docs',
    '/docs/content-delivery-api/rate-limiting': '/docs/content-delivery-api/technical-limits',
    '/docs/content-management-api/resources/upload/updatebut':
      '/docs/content-management-api/resources/item/update',
    '/docs/guides/single-sign-on': '/docs/content-management-api/resources/sso-settings',
    '/partners/locale': '/tech-partners/locale',
    '/features/graphql-content-api': '/features/headless-cms-graphql',
    '/docs/deployments/netlify': '/docs/hosting-and-deployment/netlify',
    '/docs/plugins/creating-a-new-plugin': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/visual-editing/how-to-use-visual-editing': '/docs/content-link/how-to-use-content-link',
    '/documentation': '/docs',
    '/docs/content-delivery-api/tree-like-collections':
      '/docs/content-delivery-api/hierarchical-sorting',
    '/docs/content-modelling/trees': '/docs/content-modelling/hierarchical-sorting',
    '/docs/plugin-sdk': '/docs/plugin-sdk/introduction',
    '/team/best-cms-for-developers': '/made-for/developers',
    '/team/cms-digital-marketing': '/made-for/marketers',
    '/team/content-creators': '/made-for/content-creators',
    '/customer-stories': '/casual-chats',
    '/customer-stories/[...rest]': '/casual-chats/[...rest]',
    '/success-stories': '/customers',
    '/customers/[...rest]': '/case-studies/[...rest]',
    '/use-cases/headless-cms-publishing': '/use-cases/digital-publishing',
    '/use-cases/headless-cms-websites': '/use-cases/modern-websites',
    '/use-cases/headless-ecommerce': '/use-cases/ecommerce',
    '/use-cases/headless-cms-knowledge-management': '/use-cases/knowledge-management',
    '/partners/boldboy': '/partners/peter-coolen',
    '/marketplace/starters/nuxt-js-blog': '/blog/how-to-build-a-nuxt-blog',
    '/docs/building-plugins/publishing': '/docs/plugin-sdk/publishing-to-marketplace',
    '/docs/pro-tips/create-a-select-with-a-single-line-string-field':
      '/docs/content-management-api/resources/field',
    '/docs/plugins/publishing': '/docs/plugin-sdk/publishing-to-marketplace',
    '/docs/building-plugins/creating-a-new-plugin': '/docs/plugin-sdk/build-your-first-plugin',
    '/docs/next-js/setting-up-next-js-preview-mode':
      '/docs/legacy-next-js-documentation/setting-up-next-js-preview-mode',
    '/blog/static-ecommerce-website-snipcart-gatsbyjs-datocms':
      '/marketplace/starters/ecommerce-website',
    '/blog/live-preview-changes-on-gatsby-preview': '/docs',
    '/enterprise': '/enterprise-headless-cms',
    '/docs/content-management-api/resources/item/batch_unpublish':
      '/docs/content-management-api/resources/item/bulk_unpublish',
    '/docs/content-management-api/resources/item/batch_destroy':
      '/docs/content-management-api/resources/item/bulk_destroy',
    '/docs/plugins/install': '/docs/general-concepts/plugins',
    '/docs/content-management-api/resources/item/batch_publish':
      '/docs/content-management-api/resources/item/bulk_publish',
    '/plugins/i/datocms-plugin-shopify-product':
      '/marketplace/plugins/i/datocms-plugin-shopify-product',
    '/docs/building-plugins/entry-point': '/docs/plugin-sdk/introduction',
    '/marketplace/plugins/i/CHANGELOG.md': '/marketplace/plugins',
    '/docs/content-management-api/resources/upload/batch_add_tags':
      '/docs/content-management-api/resources/upload/bulk_tag',
    '/docs/content-management-api/resources/sso-token':
      '/docs/content-management-api/resources/sso-settings',
    '/plugins/i/datocms-plugin-shopify-product-json':
      '/marketplace/plugins/i/datocms-plugin-shopify-product-json',
    '/marketplace/plugins/i/shopify-product-plugin-datocms':
      '/marketplace/plugins/i/datocms-plugin-shopify-product',
    '/marketplace/plugins/i/datocms-plugin-datocms-plugin-next-preview-redux':
      '/marketplace/plugins/i/datocms-plugin-web-previews',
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
    '/docs/overview/datocms-domains-and-content-security-policy-csp':
      '/docs/overview/overview-of-datocms-apis#datocms-domains-and-content-security-policy-csp',
  },
});
