import { dashboardUrl } from '~/lib/datocms/dashboardUrl';
import type { ButtonData } from '~/components/Button';
import type { StatementData } from '~/components/Statement';
import type { CaseStudiesData, CtaBannerData, HeroData } from '~/data/home';

// The SEO tags of the page. The title gets the suffix of the site.
export const seo = {
  title: 'Case studies',
  description: 'How teams build with DatoCMS: the projects, the challenges, and the results.',
};

export const hero: HeroData = {
  label: 'Case studies',
  headline: 'Cream of the crop.',
  subheadline: 'See how teams have used DatoCMS to build successful digital experiences',
  face: 'starry',
  buttons: [
    {
      label: 'Talk to sales',
      href: '/contact',
      arrow: false,
      contact: 'sales',
    },
    { label: 'Explore pricing', href: '/pricing', variant: 'soft' },
  ],
};

/* The button of the highlight story. The page gives the link. */
export const featuredButton: Omit<ButtonData, 'href'> = {
  label: 'Learn more',
  variant: 'soft',
};

export const ctaBuild: CtaBannerData = {
  variant: 'dark',
  theme: 'orange',
  headline: 'Want to build faster?',
  muted: 'Every feature is built around real customer insights and needs',
  buttons: [
    {
      label: 'Get started',
      href: dashboardUrl('/signup'),
      arrow: false,
    },
    { label: 'Explore pricing', href: '/pricing', variant: 'soft' },
  ],
};

export const moreCaseStudies: CaseStudiesData = {
  headline: 'Cool work, alongside cool people.',
  subheadline: 'Explore more case studies to see how different teams work with DatoCMS at scale.',
};

export const ctaBuildShort: CtaBannerData = { ...ctaBuild, muted: undefined };
