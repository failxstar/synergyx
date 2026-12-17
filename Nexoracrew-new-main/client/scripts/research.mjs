// Offline research only. Read the finished public pages, never chat, uploads or customer data.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { site, tools, serviceGuides, loadSearch } from '../dist-ssr/prerender.js';

const searchPalette = await loadSearch();
const out = resolve(import.meta.dirname, '../../../seo-research');
const read = (file) => readFileSync(resolve(import.meta.dirname, '../dist', file), 'utf8');
const routes = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => new URL(m[1]).pathname
);
mkdirSync(out, { recursive: true });
function save(name, content) {
  writeFileSync(resolve(out, name), content.trimEnd() + '\n');
}
function csv(name, header, rows) {
  const quote = (value) =>
    `"${String(value)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""')}"`;
  save(name, [header, ...rows].map((row) => row.map(quote).join(',')).join('\n'));
}
const normalize = (text) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
const words = (text) => normalize(text).match(/[\p{L}\p{M}\d]+(?:[./-][\p{L}\p{M}\d]+)*/gu) ?? [];
const inventory = new Map();
const pages = new Map();
const executablePath = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find(existsSync);
const browser = await chromium.launch({ executablePath });
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.route('**/*', (route) => route.abort());
  for (const route of routes) {
    await page.setContent(read(route === '/' ? 'index.html' : `${route.slice(1)}.html`));
    const data = await page.evaluate(() => {
      const all = (selector) => Array.from(document.querySelectorAll(selector));
      const title = document.title;
      const description = document.querySelector('meta[name=description]').content;
      const graph = JSON.parse(
        document.querySelector('script[type="application/ld+json"]').textContent
      )['@graph'];
      const links = all('a[href]')
        .map((a) => a.getAttribute('href'))
        .filter((href) => /^[#/]/.test(href));
      for (const node of all(
        '#team, [aria-hidden=true], [href^="tel:"], [href^="mailto:"], main script, main svg'
      ))
        node.remove();
      const content = (el) =>
        Array.from(el.childNodes, (child) => child.textContent.trim())
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
      const h1 = content(document.querySelector('h1'));
      const texts = [title, description, h1, ...all('img[alt]').map((img) => img.alt)];
      for (const el of all(
        'main h2, main h3, main p, main li, main dt, main dd, main label, main option, main button, main a, main span, header nav a, footer a'
      )) {
        if (el.querySelector('div,p,li,button,a,h2,h3')) continue;
        texts.push(content(el));
      }
      return {
        title,
        description,
        h1,
        links: [...new Set(links)],
        schema: graph.map((n) => n['@type']),
        texts: [...new Set(texts)],
      };
    });
    pages.set(route, data);
    for (const text of data.texts) {
      if (/@|https?:|₹|\$\d|placeholder|\+91|\/api\/|^SYS-|^MOD-/i.test(text)) continue;
      for (const sentence of text
        .replace(/#[a-f0-9]{6}\b/gi, '')
        .split(/[?!;,:\n]|[.](?=\s|$)|[—→]/)) {
        const tokens = words(sentence);
        for (let i = 0; i < tokens.length; i++) {
          for (let size = 1; size <= 5 && i + size <= tokens.length; size++) {
            const phrase = tokens.slice(i, i + size).join(' ');
            if (!/\p{L}/u.test(phrase)) continue;
            if (!inventory.has(phrase)) inventory.set(phrase, new Set());
            inventory.get(phrase).add(route);
          }
        }
      }
    }
  }
} finally {
  await browser.close();
}

// Each service owns compatible tasks and technology, avoiding a global cross product.
const seeds = {
  'web-mobile-development': [
    [
      'web application development',
      'mobile app development',
      'SaaS MVP development',
      'client portal development',
      'custom software development',
      'business dashboard development',
      'REST API development',
    ],
    ['React', 'Node.js', 'TypeScript'],
    'replace manual data entry',
    'a client portal',
  ],
  'ai-automation': [
    [
      'AI assistant development',
      'AI workflow automation',
      'AI chatbot development',
      'AI lead qualification',
    ],
    ['Google Gemini', 'Node.js'],
    'qualify leads automatically',
    'a lead qualification assistant',
  ],
  'product-ui-ux-design': [
    ['UI/UX design', 'product design', 'design system development', 'interactive prototyping'],
    ['React', 'Tailwind CSS'],
    'simplify a product interface',
    'a reusable design system',
  ],
  'branding-identity': [
    ['brand identity design', 'logo design', 'visual identity design'],
    [],
    'refresh a brand identity',
    'a brand launch kit',
  ],
  'seo-growth': [
    [
      'technical SEO',
      'Core Web Vitals optimization',
      'metadata audits',
      'website performance optimization',
    ],
    ['Lighthouse'],
    'improve website performance',
    'a technical SEO audit',
  ],
  'cloud-hosting': [
    ['cloud deployment', 'serverless API deployment', 'web application hosting'],
    ['Vercel'],
    'deploy a web application',
    'a production deployment plan',
  ],
  'network-infrastructure': [
    ['API security hardening', 'web application security', 'role-based access control'],
    [],
    'secure a web API',
    'a role-based access system',
  ],
  'corporate-printing': [
    [
      'brochure design',
      'product deck design',
      'print collateral design',
      'conference badge design',
    ],
    [],
    'prepare print-ready files',
    'a product brochure',
  ],
};
const primary = {
  '/': ['INSYRAA', 'brand'],
  '/services': ['software engineering services', 'commercial'],
  '/work': ['software engineering case studies', 'commercial'],
  '/process': ['software development process', 'informational'],
  '/about': ['INSYRAA team', 'brand'],
  '/faq': ['INSYRAA FAQ', 'informational'],
  '/tools': ['browser tools', 'utility'],
  '/contact': ['contact INSYRAA', 'transactional'],
  '/privacy': ['INSYRAA privacy policy', 'navigational'],
  '/terms': ['INSYRAA terms of service', 'navigational'],
};
const audiences = [
  'startups',
  'founders',
  'growing businesses',
  'product teams',
  'established organizations',
];
// Sample wording for internal search. A city qualifier does not imply a local office.
const localExamples = {
  'custom software development': [
    'custom software development company in Tamilnadu',
    'மென்பொருள் உருவாக்கம் தமிழ்நாடு',
  ],
  'mobile app development': ['mobile app developers Chennai', 'சென்னை செயலி உருவாக்கம்'],
  'client portal development': ['client portal development Tiruppur'],
  'AI chatbot development': ['AI chatbot development Coimbatore'],
  'AI workflow automation': [
    'AI automation company in Tamil Nadu',
    'செயற்கை நுண்ணறிவு தானியக்கம் கோவை',
  ],
  'UI/UX design': ['UI UX design agency in Madurai'],
  'product design': ['product design Tamil-Nadu'],
  'brand identity design': ['brand identity design Trichy'],
  'logo design': ['லோகோ வடிவமைப்பு தமிழ்நாடு'],
  'technical SEO': ['technical SEO agency Chennai', 'SEO services in Tamilnadu'],
  'web application hosting': ['web app hosting Salem'],
  'cloud deployment': ['Vercel deployment Tamil Nadu'],
  'API security hardening': ['API security Kovai'],
  'web application security': ['web application security Tamilnadu', 'web application security TN'],
  'brochure design': ['brochure design Erode'],
  'print collateral design': ['print collateral design Tiruchirappalli'],
};
const localQueries = new Set();
function addLocal(route, subject, query) {
  add(route, subject, 'commercial', query);
  localQueries.add(normalize(query));
}
const candidates = new Map();
const clusters = new Map();
let generated = 0,
  rejected = 0;
function add(path, cluster, intent, query) {
  generated++;
  const key = normalize(query);
  const route = path.split('#')[0];
  const page = pages.get(route);
  assert(page, route);
  if (!key || candidates.has(key)) {
    if (candidates.has(key))
      assert.equal(candidates.get(key).path, path, `Competing destinations: ${key}`);
    rejected++;
    return;
  }
  const id = `${path} | ${normalize(cluster)}`;
  if (!clusters.has(id)) clusters.set(id, { path, topic: cluster, queries: [] });
  clusters.get(id).queries.push(key);
  const meaningful = words(key).filter(
    (w) => !/^(a|an|for|with|to|how|does|in|i|can|my|the)$/.test(w)
  );
  const covered = meaningful.filter((w) => inventory.get(w)?.has(route)).length / meaningful.length;
  const match = key.includes(normalize(cluster)) ? 1 : 0.75;
  const intentFit =
    key === normalize(cluster) ||
    ['technical', 'utility', 'transactional', 'brand'].includes(intent)
      ? 1
      : 0.8;
  const business = ['transactional', 'commercial'].includes(intent) ? 1 : 0.6;
  const gap = inventory.get(key)?.has(route) ? 0 : 1;
  const score = Math.round(30 * match + 25 * intentFit + 20 * covered + 15 * business + 10 * gap);
  const results = searchPalette(key);
  const rank = results.findIndex((item) => item.to?.split('?')[0] === path) + 1;
  candidates.set(key, { path, cluster, intent, score, rank });
}
for (const [route, [topic, intent]] of Object.entries(primary)) add(route, topic, intent, topic);
for (const p of site.projects) {
  const route = `/work/${p.slug}`;
  primary[route] = [p.title, 'technical'];
  for (const term of [p.title, `${p.title} architecture`, `${p.title} case study`])
    add(route, p.title, 'technical', term);
}
for (const s of site.services) {
  const route = `/services/${s.slug}`;
  const [subjects, technologies, problem, deliverable] = seeds[s.slug];
  primary[route] = [subjects[0], 'commercial'];
  add(route, subjects[0], 'brand', `INSYRAA ${s.title}`);
  add(route, subjects[0], 'conversational', `how can I ${problem}?`);
  add(route, subjects[0], 'transactional', `request ${deliverable}`);
  for (const { question } of serviceGuides[s.slug].questions)
    add(route, subjects[0], 'conversational', question);
  for (const subject of subjects) {
    for (const query of localExamples[subject] ?? []) addLocal(route, subject, query);
    addLocal(route, subject, `${subject} in ${site.serviceArea.name}`);
    addLocal(route, subject, `${site.serviceArea.name} ${subject}`);
    addLocal(route, subject, `${subject} for ${site.serviceArea.name} businesses`);
    add(route, subject, 'commercial', subject);
    add(route, subject, 'brand', `INSYRAA ${subject}`);
    add(route, subject, 'conversational', `how does INSYRAA approach ${subject}?`);
    add(route, subject, 'transactional', `request a proposal for ${subject}`);
    for (const audience of audiences) {
      add(route, subject, 'commercial', `${subject} for ${audience}`);
      add(route, subject, 'commercial', `${audience} looking for ${subject}`);
    }
    for (const tech of technologies) {
      if (
        (/mobile|REST API/.test(subject) && tech === 'React') ||
        (/mobile/.test(subject) && tech === 'Node.js') ||
        (tech === 'Lighthouse' && subject === 'metadata audits')
      )
        continue;
      add(route, subject, 'technical', `${subject} using ${tech}`);
      for (const audience of audiences)
        add(route, subject, 'technical', `${subject} with ${tech} for ${audience}`);
    }
    for (const spelling of [
      subject.replaceAll('optimization', 'optimisation'),
      subject.replace('UI/UX', 'UI UX'),
      subject.replace('AI ', 'artificial intelligence '),
    ]) {
      if (spelling !== subject) add(route, subject, 'commercial', spelling);
    }
  }
}
for (const faq of site.faqs) add(`/faq#${faq.slug}`, faq.question, 'conversational', faq.question);
for (const t of tools) add(`/tools#${t.id}`, t.name, 'utility', t.name);
for (const input of ['URL', 'text', 'vCard'])
  for (const output of ['SVG', 'PNG']) {
    const topic = `${input} to QR code`;
    add('/tools#qr-code-generator', topic, 'utility', `${input} to ${output} QR code`);
    add(
      '/tools#qr-code-generator',
      topic,
      'conversational',
      `how do I create a QR code from ${input} and download it as ${output}?`
    );
  }
const image = ['jpeg', 'jpg', 'png', 'webp'];
const formats = [
  ['image-converter', image, image],
  [
    'document-converter',
    ['txt', 'text', 'markdown', 'csv', 'json', 'html', 'rtf', 'pdf'],
    ['pdf', 'txt', 'html'],
  ],
];
const format = (f) => ({ jpg: 'jpeg', text: 'txt' })[f] ?? f;
for (const [tool, inputs, outputs] of formats)
  for (const from of inputs)
    for (const to of outputs) {
      const topic = `${format(from)} to ${format(to)}`;
      for (const query of [
        `${from} to ${to}`,
        `convert ${from} to ${to}`,
        `${from} to ${to} converter`,
        `how do I convert ${from} to ${to} in my browser?`,
      ]) {
        if (format(from) === format(to)) {
          generated++;
          rejected++;
          continue;
        }
        add(`/tools#${tool}`, topic, query.startsWith('how') ? 'conversational' : 'utility', query);
      }
    }
for (const type of image)
  for (const action of ['resize', 'compress'])
    add('/tools#image-converter', `${action} images`, 'utility', `${action} ${type} image`);
for (const query of [
  'contact email',
  'project enquiry',
  'project inquiry',
  'guided scope wizard',
  'start a project',
])
  add('/contact', 'contact INSYRAA', 'transactional', query);

const entries = [...candidates].sort(
  (a, b) => b[1].score - a[1].score || a[0].localeCompare(b[0], 'en')
);
csv(
  'KEYWORD-INVENTORY.csv',
  ['source phrase', 'length', 'page count', 'source paths'],
  [...inventory].map(([key, paths]) => [
    key,
    key.split(' ').length,
    paths.size,
    [...paths].join(' '),
  ])
);
const columns = [
  'query',
  'topic',
  'intent',
  'destination',
  'heuristic score',
  'local search position',
];
const rows = entries.map(([term, x]) => [
  term,
  x.cluster,
  x.intent,
  x.path,
  x.score,
  x.rank || 'missing',
]);
csv('KEYWORD-COMBINATIONS.csv', columns, rows);
const regional = rows.filter(([term]) => localQueries.has(term));
csv('TAMIL-NADU-QUERIES.csv', columns, regional);
save('KEYWORD-CLUSTERS.json', JSON.stringify([...clusters.values()], null, 2));
csv(
  'SEARCH-INTENT-MAP.csv',
  ['destination', 'topic', 'intent', 'queries'],
  [...clusters.values()].map((x) => [
    x.path,
    x.topic,
    [...new Set(x.queries.map((q) => candidates.get(q).intent))].join(', '),
    x.queries.length,
  ])
);
csv(
  'PAGE-SEO-MATRIX.csv',
  ['path', 'primary topic', 'intent', 'title', 'description', 'h1', 'supporting topics', 'schema'],
  [...pages].map(([path, p]) => [
    path,
    ...primary[path],
    p.title,
    p.description,
    p.h1,
    [...clusters.values()]
      .filter((x) => x.path.split('#')[0] === path)
      .map((x) => x.topic)
      .join('; '),
    p.schema.join('; '),
  ])
);
save(
  'INTERNAL-LINK-MAP.json',
  JSON.stringify(Object.fromEntries([...pages].map(([path, p]) => [path, p.links])), null, 2)
);
save(
  'STRUCTURED-DATA-REPORT.md',
  [
    '# Structured data inventory',
    '',
    'Each public page has a JSON-LD graph. Types below are top-level nodes, not rich-result eligibility.',
    '',
    '| URL | Types |',
    '|---|---|',
    ...[...pages].map(([path, p]) => `| ${path} | ${p.schema.join(', ')} |`),
  ].join('\n')
);
const counts = [1, 2, 3, 4, 5].map(
  (n) => [...inventory.keys()].filter((k) => k.split(' ').length === n).length
);
save(
  'SEO-AUDIT.md',
  `# INSYRAA search research

Source: ${pages.size} static public pages. Regenerate after building with \`npm --workspace=@synergyx/client run seo:research\` from the app workspace. Uses local Chromium with scripts and network disabled.

| Metric | Count |
|---|---:|
| Unique source words | ${counts[0]} |
| Two-, three-, four-, five-word sequences | ${counts.slice(1).join(' / ')} |
| Total source candidates | ${inventory.size} |
| Template candidates | ${generated} |
| Rejected duplicates or same-format pairs | ${rejected} |
| Accepted queries | ${entries.length} |
| Intent clusters | ${clusters.size} |
| ${site.serviceArea.name} service queries (subset) | ${regional.length} |
| Regional queries with the intended service first | ${regional.filter((row) => row.at(-1) === 1).length} |
| Destination first in local search | ${entries.filter(([, x]) => x.rank === 1).length} |
| Destination absent from local search | ${entries.filter(([, x]) => !x.rank).length} |

Search positions use the command palette against these synthetic queries. The comparison uses the first matching route, including tool and FAQ anchors, ignoring wizard mode and non-navigation actions. This is a reproducible coverage check, not external search rankings or evidence of visitor behavior.

The inventory includes ordinary words and phrase fragments from headings, metadata, controls and public copy. Page count measures coverage, not demand. The curated queries combine compatible services, audiences, tasks, technologies and directional formats. They are research hypotheses, not text to paste into pages. Scores weight topic match (30%), intent fit (25%), page vocabulary evidence (20%), commercial relevance (15%) and phrase coverage gaps (10%). The selected market is ${site.serviceArea.name}, ${site.serviceArea.country}. The regional subset tests alternate spellings, Tamil script and city qualifiers; search volume, rankings and visitor locations are unknown.

## Decisions

- Keep tools on one page with three named anchors. Image compression and conversion share controls; creating one page per format would duplicate the experience.
- Maintain one canonical URL per topic. Queries and fragments are useful navigation states, not additional sitemap entries.
- Reserve deliberate misspellings for local fuzzy search. Do not publish typo pages or unverified local listings.
- Compare query impressions, clicks and landing pages in Search Console once reporting begins. Only split pages when a distinct task and substantial content justify it.`
);
console.log({
  pages: pages.size,
  counts,
  generated,
  rejected,
  accepted: entries.length,
  clusters: clusters.size,
});
