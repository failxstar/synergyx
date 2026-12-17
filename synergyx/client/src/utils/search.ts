const aliases: Record<string, string> = {
  jpg: 'jpeg',
  pictures: 'image',
  picture: 'image',
  images: 'image',
  photo: 'image',
  optimise: 'optimize',
  optimisation: 'optimization',
  optimizations: 'optimization',
  enquiries: 'enquiry',
  inquiry: 'enquiry',
  inquiries: 'enquiry',
  colour: 'color',
  websites: 'website',
  apps: 'app',
  applications: 'app',
  application: 'app',
  apis: 'api',
  services: 'service',
  projects: 'project',
  tools: 'tool',
  developers: 'developer',
  dashboards: 'dashboard',
  systems: 'system',
  prototypes: 'prototype',
  badges: 'badge',
  deployments: 'deployment',
  refreshes: 'refresh',
  audits: 'audit',
  chatbot: 'assistant',
  chatbots: 'assistant',
  assistants: 'assistant',
  generator: 'generate',
  maker: 'generate',
  make: 'generate',
  create: 'build',
  secure: 'security',
  convert: 'converter',
  compressor: 'compress',
  documents: 'document',
  txt: 'text',
};

function normalize(text: string) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\b(node|react|express)[. -]?js\b/g, '$1')
    .replace(/\b(full|front|back|web|e)[ -]+(stack|end|site|commerce)\b/g, '$1$2')
    .replace(/\bqr[ -]?code(s)?\b/g, 'qr')
    .replace(/\bui[ /-]?ux\b/g, 'ui ux')
    .replace(/\btamil[\s-]+nadu\b|தமிழ்[\s-]*நாடு/gu, 'tamilnadu')
    .replace(/செயற்கை\s+நுண்ணறிவு/gu, 'ai')
    .replace(/\bartificial intelligence\b/g, 'ai')
    .replace(/\bsearch engine optimi[zs]ation\b/g, 'seo')
    .replace(/\buser (interface|experience)\b/g, (_, term) => (term === 'interface' ? 'ui' : 'ux'))
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

function tokens(text: string) {
  return normalize(text)
    .split(' ')
    .filter(
      (t) =>
        t &&
        !/^(how|do|i|a|an|the|to|in|for|with|can|my|is|and|of|does|what|your|you|from|into|using|looking|it|as)$/.test(
          t
        )
    );
}
const canonical = (word: string) => (Object.hasOwn(aliases, word) ? aliases[word] : word);

// Bounded Damerau-Levenshtein: one insertion, deletion, substitution or swap.
function near(a: string, b: string) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length)
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}

interface Searchable {
  label: string;
  heading?: string;
  subtitle: string;
  keywords: string;
}

export function buildSearch<T extends Searchable>(actions: T[]) {
  const index = actions.map((item) => {
    const title = normalize(item.label);
    // The page heading can be more specific than the short navigation label.
    const titles = `${title} ${item.heading ?? ''}`;
    const words = [...new Set(tokens(`${titles} ${item.subtitle} ${item.keywords}`))];
    return {
      item,
      title,
      firstWord: canonical(title.split(' ')[0]),
      words,
      keys: words.map(canonical),
      titleKeys: tokens(titles).map(canonical),
    };
  });
  return (query: string) => {
    const text = normalize(query.slice(0, 200));
    if (!text) return actions;
    const terms = tokens(text);
    if (!terms.length) return [];
    return index
      .flatMap(({ item, title, firstWord, words, keys, titleKeys }) => {
        let rank = 0;
        if (title !== text) {
          if (title.startsWith(`${text} `)) rank = 1;
          else if (` ${title} `.includes(` ${text} `)) rank = 1.5;
          else if (title.startsWith(text)) rank = 2;
          else {
            rank = 3;
            for (const token of terms) {
              if (words.includes(token)) continue;
              if (keys.includes(canonical(token))) rank = Math.max(rank, 4);
              else if (token.length >= 3 && words.some((w) => w.startsWith(token)))
                rank = Math.max(rank, 4);
              else if (words.some((w) => near(token, w))) rank = 5;
              else return [];
            }
          }
        }
        return [
          {
            item,
            rank,
            titleHits: terms.filter((t) => titleKeys.includes(canonical(t))).length,
            startsWithTopic: Number(firstWord === canonical(terms[0])),
          },
        ];
      })
      .sort(
        (a, b) =>
          a.rank - b.rank || b.titleHits - a.titleHits || b.startsWithTopic - a.startsWithTopic
      )
      .map((entry) => entry.item);
  };
}
