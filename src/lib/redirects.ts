import { featureTargets, landingPageTargets, redirectsFrom, useCaseTargets } from './retiredRoutes';

// The redirects of the site. `astro.config.ts` gives them to Astro, and the
// Markdown versions of the pages use them too (`markdownRedirect`).
export const redirects: Record<string, string> = {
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
  // Links in the content and in the schema of the CMA that went to pages
  // with no redirect.
  '/features/workflows': '/editor-experience#workflows',
  '/features/multi-language': '/editor-experience#localization',
  '/features/video-streaming-encoding': '/media#video',
  '/docs/plugin-sdk/sdk/manual-field-extensions': '/docs/plugin-sdk/manual-field-extensions',
  '/docs/plugin-sdk/publishing-to-marketplace':
    '/docs/plugin-sdk/publishing-to-the-plugin-directory',
  '/docs/scripting-migrations/installing-the-cli':
    '/docs/scripting-migrations/scripting-migrations-with-the-datocms-cli',
  '/docs/content-management-api/resources/access-token/regenerate-token':
    '/docs/content-management-api/resources/access-token/regenerate_token',
  '/docs/security': '/security',
  '/docs/content-management-api/js-client': '/docs/content-management-api/using-the-nodejs-clients',
  // The recipes of the old marketplace have no page now. The blog post explains them.
  '/marketplace/recipes': '/blog/schema-import-exports-and-recipes',
  '/marketplace/recipes/[...rest]': '/blog/schema-import-exports-and-recipes',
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
  '/marketplace/plugins/i/LICENSE.txt': '/docs/plugin-sdk/publishing-to-the-plugin-directory',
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
  '/marketplace/starters/nextjs-template-blog': '/starters/next-js-starter-kit',
  '/docs/other-ssgs/accessing-records': '/docs',
  '/docs/content-management-api/ruby-client': '/docs',
  '/marketplace/starters/react-js-lodging-spa': '/starters',
  '/docs/jekyll/image-manipulation': '/docs',
  '/docs/guides/installing-site-search/widget': '/docs/site-search',
  '/features/structured-text': '/docs/content-modelling/structured-text',
  '/docs/react': '/docs',
  '/docs/jekyll': '/docs',
  '/docs/guides/building-plugins/creating-a-new-plugin': '/docs/plugin-sdk/build-your-first-plugin',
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
  '/partners/jespercodes': '/partners/lund-consult',
  '/marketplace/starters/nuxt-js-blog': '/blog/how-to-build-a-nuxt-blog',
  '/docs/building-plugins/publishing': '/docs/plugin-sdk/publishing-to-the-plugin-directory',
  '/docs/pro-tips/create-a-select-with-a-single-line-string-field':
    '/docs/content-management-api/resources/field',
  '/docs/plugins/publishing': '/docs/plugin-sdk/publishing-to-the-plugin-directory',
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
  // The episodes of the old series of the user guides go to the episode of
  // the new series on the same subject.
  ...userGuidesRedirects({
    'the-basics': {
      'intro-to-this-series': 'getting-started-with-datocms/welcome-to-the-datocms-user-guides',
      'intro-to-the-content-area':
        'content-management-in-datocms/intro-to-content-management-in-datocms',
      'intro-to-the-schema-builder':
        'content-modeling-in-datocms/intro-to-content-modeling-in-datocms',
      'intro-to-the-asset-area':
        'media-management-in-datocms/intro-to-digital-asset-management-in-datocms',
      'intro-to-settings-configurations':
        'content-management-in-datocms/content-operations-in-datocms',
      'intro-to-the-plugin-ecosystem':
        'content-management-in-datocms/content-operations-in-datocms',
    },
    'content-modeling': {
      'intro-to-models-in-datocms': 'content-modeling-in-datocms/building-models-in-datocms',
      'intro-to-blocks-in-datocms': 'content-modeling-in-datocms/building-blocks-in-datocms',
      'intro-to-fields-in-datocms': 'content-modeling-in-datocms/building-models-in-datocms',
      'intro-to-string-text-fields': 'content-modeling-in-datocms/building-models-in-datocms',
      'intro-to-the-media-assets-field': 'content-modeling-in-datocms/building-blocks-in-datocms',
      'intro-to-the-link-field': 'content-modeling-in-datocms/building-models-in-datocms',
      'intro-to-the-seo-fields': 'content-management-in-datocms/seo-and-social-previews-in-datocms',
      'intro-to-the-modular-content-field':
        'content-management-in-datocms/modular-content-deep-dive-in-datocms',
      'intro-to-other-fields': 'content-modeling-in-datocms/building-models-in-datocms',
      'working-together-let-s-build-blocks':
        'content-modeling-in-datocms/building-blocks-in-datocms',
      'bonus-content-lo-fi-break-for-blocks':
        'content-modeling-in-datocms/building-blocks-in-datocms',
      'working-together-let-s-build-models':
        'content-modeling-in-datocms/building-models-in-datocms',
      'bonus-content-lo-fi-break-for-models':
        'content-modeling-in-datocms/building-models-in-datocms',
      'schema-organization-wrapping-up': 'content-modeling-in-datocms/building-models-in-datocms',
    },
    'content-management': {
      'understanding-the-content-area':
        'content-management-in-datocms/intro-to-content-management-in-datocms',
      'working-together-creating-our-first-record':
        'content-management-in-datocms/creating-a-blog-post-in-datocms',
      'working-together-enriching-content-with-blocks':
        'content-management-in-datocms/modular-content-deep-dive-in-datocms',
      'working-together-creating-our-first-case-study':
        'content-management-in-datocms/creating-a-blog-post-in-datocms',
      'working-together-creating-our-first-blog-post':
        'content-management-in-datocms/creating-a-blog-post-in-datocms',
      'deep-dive-into-structured-text-in-datocms':
        'content-management-in-datocms/structured-text-deep-dive-in-datocms',
      'understanding-seo-in-datocms':
        'content-management-in-datocms/seo-and-social-previews-in-datocms',
      'content-records-publishing-scheduling-and-versioning':
        'content-management-in-datocms/content-operations-in-datocms',
      'building-pages-and-deep-dive-into-modular-content':
        'content-management-in-datocms/modular-content-deep-dive-in-datocms',
      'visual-editing-in-datocms':
        'content-management-in-datocms/visual-editing-and-web-previews-in-datocms',
      'working-with-the-datocms-mcp':
        'content-management-in-datocms/creating-content-with-the-datocms-mcp',
    },
    'media-management': {
      'understanding-the-media-area-in-datocms':
        'media-management-in-datocms/intro-to-digital-asset-management-in-datocms',
      'images-and-image-optimization':
        'media-management-in-datocms/image-management-and-optimization-in-datocms',
      'videos-and-video-optimizations':
        'media-management-in-datocms/video-management-and-optimization-in-datocms',
      'media-seo-in-datocms': 'media-management-in-datocms/image-and-video-seo-in-datocms',
    },
  }),
};

// Make the redirects of the user guides. The keys are the slug of the old
// chapter and the slug of the old episode. The value is the path of the new
// episode, under `/user-guides/`.
function userGuidesRedirects(
  chapters: Record<string, Record<string, string>>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(chapters).flatMap(([chapter, episodes]) =>
      Object.entries(episodes).map(([episode, target]) => [
        `/user-guides/${chapter}/${episode}`,
        `/user-guides/${target}`,
      ]),
    ),
  );
}

const REST = '/[...rest]';

/**
 * Give the target of the redirect of a path, or `undefined` when the path has
 * no redirect. A pattern that ends with `/[...rest]` matches each path below
 * its prefix.
 */
export function redirectTarget(pathname: string): string | undefined {
  const exact = redirects[pathname];
  if (exact) return exact;

  for (const [from, to] of Object.entries(redirects)) {
    if (!from.endsWith(REST)) continue;
    const prefix = from.slice(0, -REST.length);
    if (!pathname.startsWith(`${prefix}/`)) continue;
    const rest = pathname.slice(prefix.length + 1);
    return to.endsWith(REST) ? `${to.slice(0, -REST.length)}/${rest}` : to;
  }

  return undefined;
}

/**
 * Give the Markdown URL that a Markdown URL moves to, or `undefined`. The
 * fragment of the target goes away: a Markdown file has no anchors.
 */
export function markdownRedirect(htmlPathname: string): string | undefined {
  const target = redirectTarget(htmlPathname);
  if (!target || !target.startsWith('/')) return undefined;
  const [path] = target.split('#');
  return `${path}.md`;
}
