import type { RawApiTypes } from '@datocms/dashboard-client';
import type { AstroGlobal } from 'astro';
import type { Offer, Organization, SoftwareApplication, Thing, WebPage, WebSite } from 'schema-dts';
import { baseUrl } from '~/lib/draftMode';
import { pictureUrl, type Picture } from '~/lib/pictures';

export function organizationId(base: string | URL) {
  return new URL('/#organization', base).href;
}

export function websiteId(base: string | URL) {
  return new URL('/#website', base).href;
}

export function softwareId(base: string | URL) {
  return new URL('/#software', base).href;
}

export function courseId(base: string | URL, slug: string) {
  return new URL(`/academy/${slug}#course`, base).href;
}

export function webPageId(url: string) {
  return `${url}#webpage`;
}

export function breadcrumbId(url: string) {
  return `${url}#breadcrumb`;
}

export function mainEntityId(url: string) {
  return `${url}#main`;
}

export function canonicalUrl(astro: AstroGlobal) {
  return new URL(astro.url.pathname, baseUrl(astro)).href;
}

export function mainEntityRefs(url: string) {
  return { '@id': mainEntityId(url), mainEntityOfPage: webPageRef(url) };
}

export function webPageRef(url: string) {
  return { '@id': webPageId(url) };
}

export function publisherRef(base: string | URL): Organization {
  return { '@type': 'Organization', '@id': organizationId(base) };
}

export function organizationNode(base: string | URL): Organization {
  return {
    '@type': 'Organization',
    '@id': organizationId(base),
    name: 'DatoCMS',
    legalName: 'Dato Srl',
    alternateName: ['Dato', 'Dato Srl'],
    url: new URL('/', base).href,
    logo: {
      '@type': 'ImageObject',
      url: new URL('/brand/datocms-wordmark-dark.png', base).href,
    },
    description:
      'DatoCMS is a headless CMS: teams model content once, editors write it in a web app, and developers read it through GraphQL and REST APIs from any frontend.',
    foundingDate: '2015',
    founder: ['Matteo Papadopoulos', 'Stefano Verna', 'Luca Bonfiglio'].map((name) => ({
      '@type': 'Person' as const,
      name,
    })),
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Via U. Visconti di Modrone 2',
      postalCode: '20122',
      addressLocality: 'Milano',
      addressRegion: 'MI',
      addressCountry: 'IT',
    },
    vatID: 'IT06969620480',
    sameAs: [
      'https://x.com/datocms',
      'https://www.linkedin.com/company/datocms/',
      'https://github.com/datocms',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'support@datocms.com',
    },
  };
}

type PricingPlan = RawApiTypes.PerOwnerPricingPlan;

function planOffer(base: string | URL, plan: PricingPlan): Offer {
  const { name, monthly_price: monthly, yearly_price: yearly } = plan.attributes;
  const url = new URL('/pricing', base).href;

  if (!monthly) {
    return { '@type': 'Offer', name: 'Free plan', url, price: 0, priceCurrency: 'EUR' };
  }

  const yearlyPerMonth = yearly ? Math.round(yearly / 12) : monthly;

  return {
    '@type': 'Offer',
    name: `${name} plan`,
    url,
    price: yearlyPerMonth,
    priceCurrency: 'EUR',
    priceSpecification: [
      {
        '@type': 'UnitPriceSpecification',
        name: 'Billed yearly',
        price: yearlyPerMonth,
        priceCurrency: 'EUR',
        unitCode: 'MON',
      },
      {
        '@type': 'UnitPriceSpecification',
        name: 'Billed monthly',
        price: monthly,
        priceCurrency: 'EUR',
        unitCode: 'MON',
      },
    ],
  };
}

export function softwareNode(base: string | URL, plans: PricingPlan[]): SoftwareApplication {
  return {
    '@type': 'SoftwareApplication',
    '@id': softwareId(base),
    name: 'DatoCMS',
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'Headless CMS',
    operatingSystem: 'Web',
    url: new URL('/', base).href,
    description:
      'A headless CMS with a GraphQL Content Delivery API, a REST Content Management API, localization, an image and video CDN, sandbox environments and visual editing.',
    featureList: [
      'Content modelling with Modular Content and Structured Text',
      'GraphQL Content Delivery API and REST Content Management API',
      'Localization with fallbacks and per-locale publishing',
      'Image CDN and video streaming',
      'Sandbox environments and schema migrations',
      'Visual editing and previews',
      'MCP server for AI assistants',
    ],
    publisher: { '@id': organizationId(base) },
    offers: [...plans]
      .sort((a, b) => a.attributes.monthly_price - b.attributes.monthly_price)
      .map((plan) => planOffer(base, plan)),
  };
}

export function websiteNode(base: string | URL): WebSite {
  return {
    '@type': 'WebSite',
    '@id': websiteId(base),
    name: 'DatoCMS',
    url: new URL('/', base).href,
    inLanguage: 'en',
    publisher: { '@id': organizationId(base) },
  };
}

export function webPageNode(
  base: string | URL,
  url: string,
  page: { title?: string | null; description?: string; image?: string },
  pictures: Picture[] = [],
): WebPage {
  return {
    '@type': 'WebPage',
    '@id': webPageId(url),
    url,
    name: page.title ?? undefined,
    description: page.description,
    inLanguage: 'en',
    isPartOf: { '@id': websiteId(base) },
    ...(page.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: page.image } } : {}),
    ...(pictures.length > 0
      ? {
          image: pictures.map((picture) => ({
            '@type': 'ImageObject' as const,
            '@id': `${url}#picture-${picture.section}`,
            contentUrl: pictureUrl(base, picture),
            url: pictureUrl(base, picture),
            name: picture.title,
            description: picture.alt,
            width: { '@type': 'QuantitativeValue' as const, value: picture.width, unitCode: 'E37' },
            height: {
              '@type': 'QuantitativeValue' as const,
              value: picture.height,
              unitCode: 'E37',
            },
            caption: picture.alt,
            creator: { '@id': organizationId(base) },
            creditText: 'DatoCMS',
            representativeOfPage: false,
          })),
        }
      : {}),
  };
}

export function serializeJsonLd(data: Thing | object) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
