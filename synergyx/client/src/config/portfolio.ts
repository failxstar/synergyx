/**
 * Website portfolio. Every description below is limited to what the live site itself shows.
 * Screenshots in /public/work were captured from those sites. No results or testimonials are claimed.
 */
export type PortfolioGroup =
  'Shops & retail' | 'Food & hospitality' | 'Events & studios' | 'Home & travel';

export interface PortfolioProject {
  slug: string;
  name: string;
  sector: string;
  group: PortfolioGroup;
  url: string;
  /** True when the site labels itself as a demo. Shown to visitors. */
  demo?: boolean;
  /** Stage colour taken from the project's own identity. */
  tone: string;
  headline: string;
  summary: string;
  identity: string;
  features: readonly string[];
  fits: string;
}

export const PORTFOLIO: readonly PortfolioProject[] = [
  {
    slug: 'noir',
    name: 'NOIR',
    sector: 'Fashion & clothing',
    group: 'Shops & retail',
    url: 'https://noir-site-kappa.vercel.app/',
    tone: '#1b1b1b',
    headline: 'A fashion storefront that reads like a magazine.',
    summary:
      'Oversized type and black and white photography lead shoppers from the campaign into collections and products.',
    identity: 'Monochrome, editorial and quiet, so the clothing carries the page.',
    features: [
      'Collections for clothing, footwear, accessories and lifestyle',
      'Product grid with prices and size options',
      'Search, wishlist and bag controls',
    ],
    fits: 'Clothing labels, footwear stores and lifestyle brands.',
  },
  {
    slug: 'purple-knights',
    name: 'Purple Knights',
    sector: 'Event management',
    group: 'Events & studios',
    url: 'https://purpleknights.in/',
    tone: '#2c1250',
    headline: 'Celebration energy, with a clear way to book.',
    summary:
      'An event entertainment site covering DJ sets, Chenda Melam, mascot shows and catering, with a package builder.',
    identity: 'Deep purple and gold with lively photography, matched to weddings and parties.',
    features: [
      'Service pages for each kind of performance',
      'Package builder that prepares an enquiry',
      'Gallery, event guides and WhatsApp contact',
    ],
    fits: 'Event planners, entertainers and caterers.',
  },
  {
    slug: 'avis-studio',
    name: 'AVIS Studio',
    sector: 'Photography',
    group: 'Events & studios',
    url: 'https://photo-studio-iiu9.vercel.app/',
    tone: '#14303d',
    headline: 'The photographs do the selling.',
    summary:
      'A studio site from Tiruppur that opens on full-screen wedding work and sets out packages side by side.',
    identity: 'Full-width imagery, italic serif headings and warm terracotta actions.',
    features: [
      'Wedding, portrait and commercial services',
      'Packages with prices and quote buttons',
      'Call and WhatsApp actions on every screen',
    ],
    fits: 'Photo studios, videographers and creative freelancers.',
  },
  {
    slug: 'decode',
    name: 'DECODE',
    sector: 'Gift shops & boutiques',
    group: 'Shops & retail',
    url: 'https://decode-shopping.vercel.app/',
    tone: '#6a2a40',
    headline: 'A gift boutique that feels like unwrapping.',
    summary:
      'Collections arranged by occasion, a custom gift option and a WhatsApp enquiry kept close at hand.',
    identity: 'Blush, cream and wine red with soft motion around the product.',
    features: [
      'Browse by collection or occasion',
      'Build a personalised gift request',
      'Gallery and WhatsApp concierge',
    ],
    fits: 'Gift shops, florists, hamper makers and boutiques.',
  },
  {
    slug: 'sree-maya',
    name: 'Sree Maya',
    sector: 'Beauty centre',
    group: 'Shops & retail',
    url: 'https://sree-maya-beauty-centre.vercel.app/',
    tone: '#26231f',
    headline: 'A retail and wholesale catalogue, made elegant.',
    summary:
      'A Trichy beauty store site organised by category and brand, with enquiries going straight to WhatsApp.',
    identity: 'Charcoal and antique gold with close-up cosmetic photography.',
    features: [
      'Seven beauty categories',
      'Brand and new-arrival sections',
      'WhatsApp enquiry from any page',
    ],
    fits: 'Cosmetic stores, salons and wholesale suppliers.',
  },
  {
    slug: 'restaurant',
    name: 'Umami Nation',
    sector: 'Restaurant & hospitality',
    group: 'Food & hospitality',
    url: 'https://restaurant-kappa-rose.vercel.app/',
    demo: true,
    tone: '#2b1d10',
    headline: 'Appetite first, table booking second.',
    summary:
      'A restaurant presentation demo with a large masthead, signature dishes, menu browsing and reservations.',
    identity: 'Dark, warm and food-led, with tall serif lettering.',
    features: [
      'Menu and signature plate sections',
      'Table reservation request',
      'Visit details and light or dark viewing',
    ],
    fits: 'Restaurants, family dining and caterers.',
  },
  {
    slug: 'car-rentals',
    name: 'Aurelia Drive',
    sector: 'Travel & transportation',
    group: 'Home & travel',
    url: 'https://car-rentals-sage-zeta.vercel.app/',
    demo: true,
    tone: '#101218',
    headline: 'A rental fleet you can compare before calling.',
    summary:
      'A car rental demo presenting self-drive and chauffeur options, a filterable fleet and guided enquiry.',
    identity: 'Near-black with gold, styled after a showroom at night.',
    features: [
      'Fleet catalogue with filters',
      'Airport, wedding and outstation services',
      'Quick enquiry, call and WhatsApp actions',
    ],
    fits: 'Car rental, taxi and tour operators.',
  },
  {
    slug: 'brew-bliss',
    name: 'Brew Bliss',
    sector: 'Café',
    group: 'Food & hospitality',
    url: 'https://brew-bliss-cafe-demo.vercel.app/',
    demo: true,
    tone: '#0d3a39',
    headline: 'Cake orders and table bookings in one visit.',
    summary:
      'A café demo where visitors browse signature cakes and coffee, order a cake or reserve a table.',
    identity: 'Deep teal and cream with a hand-drawn cup mark.',
    features: [
      'Signature cake and drinks showcase',
      'Cake order and table booking flows',
      'Gallery, reviews area and visit details',
    ],
    fits: 'Cafés, bakeries and dessert shops.',
  },
  {
    slug: 'livora',
    name: 'LIVORA',
    sector: 'Interior design & architecture',
    group: 'Home & travel',
    url: 'https://interior-design-two-lovat.vercel.app/',
    tone: '#4b1724',
    headline: 'Design inspiration that leads to a cost estimate.',
    summary:
      'An interiors site pairing room imagery with calculators, planning tools and consultation booking.',
    identity: 'Burgundy, ivory and refined serif type for an atelier feel.',
    features: [
      'Price estimator for homes, kitchens and wardrobes',
      'Material studio and planning tools',
      'Consultation booking',
    ],
    fits: 'Interior designers, architects and modular furniture makers.',
  },
];

export const workImage = (
  slug: string,
  variant: '' | '-640' | '-mobile' | '-detail' = ''
) => `/work/${slug}${variant}.webp`;

/** Every desktop capture comes in three widths, so dense screens get a sharp one. */
export const workSrcSet = (slug: string, variant: '' | '-detail' = '') =>
  [640, 1200, 1920]
    .map((w) => `/work/${slug}${variant}${w === 1200 ? '' : `-${w}`}.webp ${w}w`)
    .join(', ');
