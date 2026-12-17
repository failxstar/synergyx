import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_CONFIG } from '@/config/site';

interface BreadcrumbItem {
  name: string;
  path: string;
}

interface SEOHeadProps {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  path = '/',
  noindex = false,
  breadcrumbs,
  jsonLd,
}) => {
  // A lazy route can mount after React has stopped claiming hoisted head nodes.
  // Keep the static tags until the corresponding client tags are committed.
  React.useLayoutEffect(() => {
    for (const node of document.head.querySelectorAll('[data-prerender]')) {
      const attr = ['name', 'property', 'rel'].find((key) => node.hasAttribute(key));
      const selector = attr
        ? `${node.localName}[${attr}="${node.getAttribute(attr)}"]`
        : node.localName;
      if (document.head.querySelector(`${selector}:not([data-prerender])`)) node.remove();
      else node.removeAttribute('data-prerender');
    }
  }, []);
  const brand = SITE_CONFIG.brand.displayName;
  const fullTitle = title.includes(brand) ? title : `${title} | ${brand}`;
  const baseUrl = SITE_CONFIG.brand.siteUrl.replace(/\/+$/, '');
  const canonicalUrl = `${baseUrl}${path}`;
  const image = `${baseUrl}/social-card.png`;
  const organization = { '@id': `${baseUrl}/#organization` };
  const areaServed = {
    '@type': 'State',
    name: SITE_CONFIG.serviceArea.name,
    containedInPlace: { '@type': 'Country', name: SITE_CONFIG.serviceArea.country },
  };
  const website = { '@id': `${baseUrl}/#website` };
  const page = { '@id': `${canonicalUrl}#page` };

  const breadcrumbSchema =
    breadcrumbs && breadcrumbs.length > 0
      ? {
          '@id': `${canonicalUrl}#breadcrumbs`,
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
            ...breadcrumbs.map((crumb, idx) => ({
              '@type': 'ListItem',
              position: idx + 2,
              name: crumb.name,
              item: `${baseUrl}${crumb.path.startsWith('/') ? crumb.path : `/${crumb.path}`}`,
            })),
          ],
        }
      : null;

  const types: Record<string, string> = {
    '/about': 'AboutPage',
    '/contact': 'ContactPage',
    '/services': 'CollectionPage',
    '/tools': 'CollectionPage',
    '/work': 'CollectionPage',
    '/faq': 'FAQPage',
  };
  const entities = (Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []).map((item) => ({
    '@id': `${canonicalUrl}#${item['@type']}`,
    url: canonicalUrl,
    ...item,
    ...(item['@type'] === 'Service' && { provider: organization, areaServed }),
    ...(item['@type'] === 'CreativeWork' && { creator: organization }),
  }));
  const graph = [
    {
      ...organization,
      '@type': 'Organization',
      name: brand,
      url: `${baseUrl}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/logo-512x512.png`,
        width: 512,
        height: 512,
      },
      image: image,
      description: SITE_CONFIG.brand.positioning,
      email: SITE_CONFIG.contact.email,
      telephone: SITE_CONFIG.contact.phone,
      foundingDate: SITE_CONFIG.origin.foundedIso,
      areaServed,
    },
    {
      ...website,
      '@type': 'WebSite',
      name: brand,
      url: `${baseUrl}/`,
      description: SITE_CONFIG.brand.supportingMessage,
      inLanguage: 'en',
      publisher: organization,
    },
    {
      ...page,
      '@type': types[path] ?? 'WebPage',
      name: fullTitle,
      description,
      url: canonicalUrl,
      isPartOf: website,
      inLanguage: 'en',
      publisher: organization,
      breadcrumb: breadcrumbSchema ? { '@id': breadcrumbSchema['@id'] } : undefined,
      mainEntity:
        path === '/faq'
          ? undefined
          : entities.length
            ? entities.map((item) => ({ '@id': item['@id'] }))
            : undefined,
      ...(path === '/faq' ? jsonLd : {}),
    },
    ...(breadcrumbSchema ? [breadcrumbSchema] : []),
    ...(path === '/faq' ? [] : entities),
  ];
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
    /</g,
    '\\u003c'
  );

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {!noindex && <link rel="canonical" href={canonicalUrl} />}
      {(noindex || import.meta.env.VITE_NOINDEX === 'true') && (
        <meta name="robots" content="noindex,nofollow" />
      )}

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={brand} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`${brand} — Software, AI and product design`} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={`${brand} — Software, AI and product design`} />

      {!noindex && <script type="application/ld+json">{schema}</script>}
    </Helmet>
  );
};
