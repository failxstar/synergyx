import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { loadEnv } from 'vite';
import { portfolio, render, serviceGuides, site, tools } from '../dist-ssr/prerender.js';

const dist = resolve(import.meta.dirname, '../dist');
const base = site.brand.siteUrl;
const env = loadEnv(
  'production',
  resolve(import.meta.dirname, '../..'),
  'VITE_GOOGLE_SITE_VERIFICATION'
);
const verification = env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
const fontHints = readdirSync(resolve(dist, 'assets'))
  .filter((file) => /^(?:manrope-latin-700|inter-latin-400)-normal-.*\.woff2$/.test(file))
  .map(
    (file) => `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin>`
  )
  .join('\n');
const template = readFileSync(resolve(dist, 'index.html'), 'utf8').replace(
  '<script src="/theme-init.js"',
  `${fontHints}\n    <script src="/theme-init.js"`
);
for (const icon of [
  'favicon.ico',
  'favicon.svg',
  'favicon-48x48.png',
  'favicon-96x96.png',
  'favicon-192x192.png',
  'apple-touch-icon.png',
  'logo-512x512.png',
  'manifest.webmanifest',
]) {
  assert(existsSync(resolve(dist, icon)), `Missing public brand asset: ${icon}`);
}
for (const marker of [
  'rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png"',
  'rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"',
  'rel="apple-touch-icon"',
  'rel="manifest" href="/manifest.webmanifest"',
]) {
  assert(template.includes(marker), `Missing favicon or manifest link: ${marker}`);
}
const routes = [
  '/',
  '/services',
  ...site.services.map((s) => `/services/${s.slug}`),
  '/work',
  ...site.projects.map((p) => `/work/${p.slug}`),
  ...portfolio.map((p) => `/work/${p.slug}`),
  '/process',
  '/about',
  '/tools',
  '/faq',
  '/contact',
  '/terms',
  '/privacy',
];
const privateRoutes = [
  '/admin',
  '/admin/login',
  '/admin/dashboard',
  '/admin-login',
  '/login',
  '/dashboard',
  '/portal',
  '/portal/login',
  '/dev/system',
];
const write = (file, text) => {
  const path = resolve(dist, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
};
const titles = new Set();
const descriptions = new Set();
const pages = new Map();
const shell = (head, body = '') =>
  template
    .replace('</head>', () => `${head}</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);

for (const path of [...routes, '/404']) {
  const markup = await render(path);
  // React 19 hoists document metadata ahead of the root Suspense boundary.
  const split = markup.indexOf('<!--$-->');
  assert(
    split > 0 && !/<!--\$[!?]-->/.test(markup),
    `Incomplete prerender for ${path}: ${markup.slice(0, 130)}`
  );
  const head = markup.slice(0, split);
  assert.equal(head.match(/<title>/g)?.length, 1, path);
  assert.equal(head.match(/name="description"/g)?.length, 1, path);
  const title = head.match(/<title>(.*?)<\/title>/)?.[1];
  const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert(title && !titles.has(title), `Missing/duplicate title: ${path}`);
  assert(description && !descriptions.has(description), `Missing/duplicate description: ${path}`);
  titles.add(title);
  descriptions.add(description);
  assert.equal(markup.match(/<h1\b/g)?.length, 1, path);
  if (path !== '/404') {
    assert.equal(head.match(/rel="canonical"/g)?.length, 1, path);
    assert(head.includes(`property="og:url" content="${base}${path}"`), path);
    for (const tag of ['og:image', 'twitter:image']) {
      assert(head.includes(`"${tag}" content="${base}/social-card.png"`), path);
    }
    assert(head.includes(`rel="canonical" href="${base}${path}"`), path);
    const graph = JSON.parse(
      markup.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]
    )['@graph'];
    assert(
      graph.some((node) => node['@id'] === `${base}${path}#page`),
      path
    );
    const ids = new Set(graph.map((node) => node['@id']));
    assert.equal(ids.size, graph.length, `Duplicate schema identifier: ${path}`);
    const organizationNode = graph.find((node) => node['@type'] === 'Organization');
    assert.equal(
      organizationNode?.logo?.url,
      `${base}/logo-512x512.png`,
      `Missing organization logo: ${path}`
    );
    assert.equal(organizationNode?.image, `${base}/social-card.png`, path);
    for (const node of graph) {
      assert(node['@id'] && node['@type'], `Incomplete graph: ${path}`);
      for (const item of Object.values(node).flat()) {
        if (item?.['@id']) assert(ids.has(item['@id']), `Missing schema reference: ${item['@id']}`);
      }
    }
  } else assert(head.includes('noindex'));
  pages.set(path, markup);
  let staticHead = head.replace(/<(meta|title|link)\b/g, '<$1 data-prerender');
  if (path === '/' && verification && !head.includes('noindex')) {
    assert(/^[A-Za-z0-9_-]+$/.test(verification), 'Invalid Google verification content value.');
    staticHead += `<meta name="google-site-verification" content="${verification}" />`;
  }
  write(
    path === '/' ? 'index.html' : `${path.slice(1)}.html`,
    shell(staticHead, markup.slice(split))
  );
}
for (const path of privateRoutes) {
  write(
    `${path.slice(1)}.html`,
    shell('<meta data-shell name="robots" content="noindex,nofollow">')
  );
}

for (const [path, html] of pages) {
  for (const [, href] of html.matchAll(/<a\b[^>]* href="([^"]+)"/g)) {
    const url = new URL(href, base + path);
    if (
      url.origin !== base ||
      ['/llms.txt', '/sitemap.xml'].includes(url.pathname) ||
      privateRoutes.includes(url.pathname)
    )
      continue;
    assert(pages.has(url.pathname), `Broken internal link ${path} -> ${href}`);
    if (url.hash)
      assert(
        pages.get(url.pathname).includes(`id="${url.hash.slice(1)}"`),
        `Missing anchor ${href}`
      );
  }
}
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((path) => `  <url><loc>${base}${path}</loc></url>`).join('\n')}
</urlset>\n`
);

// A single robots group prevents named crawlers from losing the wildcard exclusions.
write(
  'robots.txt',
  [
    'User-agent: *',
    'Allow: /',
    ...['/admin', '/portal', '/dev/system', '/login', '/dashboard', '/api/', '/404'].map(
      (p) => `Disallow: ${p}`
    ),
    '',
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n')
);
const summary = [
  `# ${site.brand.displayName}`,
  '',
  `> ${site.brand.positioning}`,
  `Founded: ${site.origin.founded}. Contact: ${site.contact.email} | ${site.contact.phone}.`,
  site.studioIntro.whoWeHelp,
  '',
  '## Services',
  ...site.services.map((s) => `- [${s.title}](${base}/services/${s.slug}): ${s.tagline}`),
  '',
  '## Engineering case studies',
  ...site.projects.map((p) => `- [${p.title}](${base}/work/${p.slug}): ${p.summary}`),
  '',
  '## Browser tools',
  ...tools.map((t) => `- [${t.name}](${base}/tools#${t.id}): ${t.description}`),
  '',
  '## Pages',
  ...routes
    .filter((p) => !p.slice(1).includes('/'))
    .map((p) => `- [${p.slice(1) || 'Home'}](${base}${p})`),
  `- [Full summary](${base}/llms-full.txt)`,
  `- [Sitemap](${base}/sitemap.xml)`,
  '',
].join('\n');
write('llms.txt', summary);
write(
  'llms-full.txt',
  [
    summary,
    '## Choosing a service',
    ...site.services.flatMap(({ slug }) => {
      const { title, questions, example, brief } = serviceGuides[slug];
      return [
        `### [${title}](${base}/services/${slug})`,
        ...questions.map(({ question, answer }) => `- ${question} ${answer}`),
        `- [${example.label}](${base}${example.to})`,
        `- Project brief: ${brief}`,
        '',
      ];
    }),
    '## Process',
    ...site.processStages.map((s) => `- ${s.title}: ${s.summary}`),
    '',
    '## Questions',
    ...site.faqs.map((f) => `### ${f.question}\n${f.answer}\n`),
  ].join('\n')
);
console.log(
  `Verified ${routes.length} prerendered public routes, structured data and internal links.`
);
