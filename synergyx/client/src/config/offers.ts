import type { SITE_CONFIG } from './site';

type ServiceSlug = (typeof SITE_CONFIG.services)[number]['slug'];

export interface ServiceOffer {
  /** How a business owner would say it. */
  need: string;
  problem: string;
  build: string;
  receive: readonly string[];
  fits: string;
}

/** Plain-language view of each service, for people who are not developers. */
export const SERVICE_OFFERS: Record<ServiceSlug, ServiceOffer> = {
  'web-mobile-development': {
    need: 'I need a website or an app',
    problem:
      'Customers cannot find what you offer, or orders and requests live in chats and notebooks.',
    build: 'Business websites, catalogues, booking and enquiry flows, portals and mobile apps.',
    receive: [
      'Pages that work on phones first',
      'Forms and flows that reach your team',
      'A deployed site connected to your domain',
    ],
    fits: 'Shops, studios, restaurants, service businesses and startups.',
  },
  'ai-automation': {
    need: 'I answer the same questions all day',
    problem: 'Your team repeats the same answers and chases missing details before quoting.',
    build: 'Assistants that answer from your approved information and prepare a brief for review.',
    receive: [
      'An assistant limited to facts you approve',
      'Draft summaries your team can check',
      'A clear handover to a person',
    ],
    fits: 'Suppliers, clinics, institutes and support desks.',
  },
  'product-ui-ux-design': {
    need: 'My website looks dated or confuses people',
    problem: 'Visitors leave because they cannot work out what to do next.',
    build: 'User journeys, screen designs and clickable prototypes, before any code is written.',
    receive: [
      'Designs you can click through and comment on',
      'Phone and desktop layouts',
      'A reusable set of colours, type and components',
    ],
    fits: 'Businesses redesigning a site, portal or product.',
  },
  'branding-identity': {
    need: 'My business needs to look like one brand',
    problem: 'Your logo, colours and type change from the signboard to the phone screen.',
    build: 'Logo, colour palette and type system for screens and print.',
    receive: ['Logo files for every use', 'Colour and type rules', 'Examples for web and print'],
    fits: 'New businesses and established ones refreshing their look.',
  },
  'seo-growth': {
    need: 'People cannot find us on Google',
    problem: 'Pages are slow, hard to crawl or missing the basics search engines read.',
    build: 'Technical audits and fixes for speed, structure and indexing.',
    receive: [
      'A list of what is blocking your pages',
      'Fixes to structure, metadata and speed',
      'Search Console checks after release',
    ],
    fits: 'Businesses with a site that is not being found.',
  },
  'cloud-hosting': {
    need: 'I need my site online and kept running',
    problem: 'Domains, hosting and databases are confusing, and releases break things.',
    build: 'Hosting setup, domain connection and separate preview and live environments.',
    receive: [
      'Your domain on secure hosting',
      'A preview to check changes before they go live',
      'Checks that forms and database work after release',
    ],
    fits: 'Anyone launching or moving a web application.',
  },
  'network-infrastructure': {
    need: 'I am worried about security',
    problem: 'Logins, uploads and forms can expose customer data if built carelessly.',
    build: 'Role-based access, safe sessions, input checks and rate limits.',
    receive: [
      'Protected admin and client areas',
      'Validated forms and uploads',
      'Secrets kept off the browser',
    ],
    fits: 'Portals and applications that hold customer information.',
  },
  'corporate-printing': {
    need: 'I need brochures, decks or event material',
    problem: 'Printed material does not match your website, or prints badly.',
    build: 'Sales decks, brochures, badges and banners laid out for their final size.',
    receive: [
      'Print-ready files with bleed',
      'A look that matches your digital presence',
      'Editable sources where agreed',
    ],
    fits: 'Launches, exhibitions, events and sales teams.',
  },
};
