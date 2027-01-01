import type { AppRoute } from '../utils/siteLogic';

export interface RouteSeoMeta {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  path: string;
  noindex?: boolean;
}

export const SITE_NAME = 'Ologs Technologies Limited';
export const SITE_URL = 'https://ologs-technologies-limited.vercel.app';
export const OG_IMAGE_PATH = '/og-image.jpg';

export const ROUTE_SEO_META: Record<AppRoute, RouteSeoMeta> = {
  home: {
    title: 'Ologs Technologies Limited | IT partner for businesses',
    description:
      'Networks, computers, software and IT support for businesses and institutions in Nigeria.',
    ogTitle: 'Ologs Technologies Limited | IT partner for businesses',
    ogDescription:
      'Networks, computers, software and IT support for businesses and institutions in Nigeria.',
    path: '/',
  },
  insights: {
    title: 'Insights and briefs | Ologs Technologies Limited',
    description:
      'Short, practical guides on reliable networks, hardware and software planning, and launching business apps from the Ologs team.',
    ogTitle: 'Insights and briefs | Ologs Technologies Limited',
    ogDescription:
      'Practical notes on networks, hardware and software planning, and launching business applications.',
    path: '/insights',
  },
  privacy: {
    title: 'Privacy notice (draft) | Ologs Technologies Limited',
    description:
      'Draft privacy notice explaining what the Ologs assessment form collects, how your details are used, and how to contact enquiries@ologixtechnologies.com.',
    ogTitle: 'Privacy notice | Ologs Technologies Limited',
    ogDescription:
      'How Ologs Technologies Limited collects, uses and looks after details sent through the assessment form.',
    path: '/privacy',
  },
  'not-found': {
    title: 'Page not found | Ologs Technologies Limited',
    description:
      'This page could not be found. Return to the Ologs Technologies Limited home page to explore our services, insights, or request an assessment.',
    ogTitle: 'Page not found | Ologs Technologies Limited',
    ogDescription:
      'Return to the Ologs Technologies Limited home page to explore our services or get in touch.',
    path: '/404.html',
    noindex: true,
  },
};

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function applySeoMetaToHtml(template: string, route: AppRoute): string {
  const meta = ROUTE_SEO_META[route];
  const canonicalUrl = `${SITE_URL}${meta.path}`;
  const ogImageUrl = `${SITE_URL}${OG_IMAGE_PATH}`;

  const robotsTag = meta.noindex
    ? '<meta name="robots" content="noindex, follow" />'
    : '<meta name="robots" content="index, follow" />';

  const canonicalTag = meta.noindex
    ? ''
    : `\n    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`;

  const seoBlock = `<title>${escapeHtmlAttr(meta.title)}</title>
    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />
    ${robotsTag}${canonicalTag}
    <meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />
    <meta property="og:title" content="${escapeHtmlAttr(meta.ogTitle)}" />
    <meta property="og:description" content="${escapeHtmlAttr(meta.ogDescription)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Ologs Technologies Limited homepage hero with its logo, headline, and service orbit" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(meta.ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(meta.ogDescription)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`;

  return template.replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/, seoBlock);
}
