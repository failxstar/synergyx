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
  const fullTitle = title.includes('SYNERGYX') ? title : `${title} | SYNERGYX`;
  const baseUrl = SITE_CONFIG.brand.siteUrl.replace(/\/+$/, '');
  const canonicalUrl = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const breadcrumbSchema =
    breadcrumbs && breadcrumbs.length > 0
      ? {
          '@context': 'https://schema.org',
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

  const schemas: Record<string, unknown>[] = [];
  if (Array.isArray(jsonLd)) {
    schemas.push(...jsonLd);
  } else if (jsonLd) {
    schemas.push(jsonLd);
  }
  if (breadcrumbSchema) {
    schemas.push(breadcrumbSchema);
  }

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />

      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};
