import type { AppRoute } from '../utils/siteLogic';

export interface RouteSeoMeta {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  path: string;
  noindex?: boolean;
}

export const SITE_NAME = 'Ologix Technologies Limited';
export const OG_IMAGE_PATH = '/og-image.png';

export const ROUTE_SEO_META: Record<AppRoute, RouteSeoMeta> = {
  home: {
    title: 'Ologix Technologies Limited: Technology your business can rely on',
    description:
      'Ologix sets up business networks, supplies computers and equipment, builds websites and software, and provides managed IT support for businesses and institutions.',
    ogTitle: 'Ologix Technologies Limited: Technology your business can rely on',
    ogDescription:
      'Networks, hardware and software, web and applications, and managed IT, set up and supported by one team.',
    path: '/',
  },
  insights: {
    title: 'Insights and briefs | Ologix Technologies Limited',
    description:
      'Short, practical guides on reliable networks, hardware and software planning, and launching business apps from the Ologix team.',
    ogTitle: 'Insights and briefs | Ologix Technologies Limited',
    ogDescription:
      'Practical notes on networks, hardware and software planning, and launching business applications.',
    path: '/insights',
  },
  privacy: {
    title: 'Privacy notice (draft) | Ologix Technologies Limited',
    description:
      'Draft privacy notice explaining what the Ologix assessment form collects, how your details are used, and how to contact enquiries@ologixtechnologies.com.',
    ogTitle: 'Privacy notice | Ologix Technologies Limited',
    ogDescription:
      'How Ologix Technologies Limited collects, uses and looks after details sent through the assessment form.',
    path: '/privacy',
  },
  'not-found': {
    title: 'Page not found | Ologix Technologies Limited',
    description:
      'This page could not be found. Return to the Ologix Technologies Limited home page to explore our services, insights, or request an assessment.',
    ogTitle: 'Page not found | Ologix Technologies Limited',
    ogDescription:
      'Return to the Ologix Technologies Limited home page to explore our services or get in touch.',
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

export function applySeoMetaToHtml(template: string, route: AppRoute, siteOrigin = ''): string {
  const meta = ROUTE_SEO_META[route];
  const origin = siteOrigin.replace(/\/+$/, '');
  const canonicalUrl = origin ? `${origin}${meta.path}` : meta.path;
  const ogImageUrl = origin ? `${origin}${OG_IMAGE_PATH}` : OG_IMAGE_PATH;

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
    <meta property="og:image:alt" content="Ologix Technologies Limited: Technology your business can rely on" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(meta.ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(meta.ogDescription)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`;

  return template.replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/, seoBlock);
}
