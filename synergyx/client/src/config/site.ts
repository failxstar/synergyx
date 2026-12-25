export interface ServiceDefinition {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  status: 'LIVE' | 'CORE';
  tagline: string;
  description: string;
  benefits: readonly string[];
  stack: readonly string[];
  useCases: readonly string[];
}

export type ProjectStatus = 'DEPLOYED' | 'IN DEVELOPMENT' | 'PROTOTYPE' | 'ARCHIVED';

export interface ProjectCaseStudy {
  slug: string;
  code: string;
  title: string;
  category: string;
  year: string;
  status: ProjectStatus;
  summary: string;
  problem: string;
  solution: string;
  architecture: string;
  outcome: string;
  stack: string[];
  /** Optional internal live route inside this INSYRAA application */
  appRoute?: string;
  /** [PLACEHOLDER] Supply real public deployment URL if standalone */
  liveUrl: string;
  /** [PLACEHOLDER] Supply real public GitHub repository URL or leave blank if private */
  githubUrl: string;
  /** [PLACEHOLDER] Supply verified WebP/AVIF screenshot path under /public */
  screenshotUrl: string;
}

export interface FaqItem {
  slug: string;
  category: 'Company' | 'Services & Scoping' | 'Process & Architecture' | 'Tools & Security';
  question: string;
  answer: string;
}

export interface EngineeringPillar {
  code: '01' | '02' | '03';
  id: 'design' | 'engineer' | 'deploy';
  title: 'DESIGN' | 'ENGINEER' | 'DEPLOY';
  headline: string;
  objective: string;
  whatHappens: string;
  capabilities: string[];
  technologies: string[];
  deliverables: string[];
  serviceSlugs: string[];
}

export interface FounderProfile {
  name: string;
  role: string;
  portraitUrl: string;
  shortBio: string;
  background: string;
  vision: string;
  links: {
    linkedin: string;
    github: string;
    x: string;
  };
}

export type TeamGroup = 'founders' | 'leads' | 'operations';

export interface TeamMemberProfile {
  name: string;
  role: string;
  group: TeamGroup;
  duties: string[];
  /** Supplied photograph under public/team/, e.g. '/team/sanjay-s-m.webp'. '' shows a placeholder. */
  photoUrl: string;
}

export const WHATSAPP_DEFAULT_MESSAGE = "Hi INSYRAA team, I'd like to discuss a project with you.";

/** Builds a safe WhatsApp deep-link with prefilled enquiry copy, or null when unconfigured. */
export function getWhatsappHref(rawNumber: string): string | null {
  const digits = rawNumber.replace(/[^\d]/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`;
}

const DEFAULT_SITE_URL = import.meta.env.VITE_SITE_URL;
const CONTACT_PHONE = '+91 96267 35840';
const SERVICE_AREA = { name: 'Tamil Nadu', country: 'India' } as const;

export const SITE_CONFIG = {
  serviceArea: SERVICE_AREA,
  brand: {
    displayName: 'INSYRAA',
    bodyName: 'INSYRAA',
    primaryHeadline: 'We turn ambitious ideas into exceptional digital experiences.',
    alternateHeadline: 'WHERE IDEAS MEET INNOVATION.',
    supportingMessage: `Custom software, AI automation and product design for businesses across ${SERVICE_AREA.name}.`,
    positioning:
      'An independent technology company building intelligent software, AI-powered products and scalable digital systems.',
    // [PLACEHOLDER] Set statusLine only once team confirms availability (e.g., "Accepting new projects")
    statusLine: '',
    siteUrl: DEFAULT_SITE_URL,
  },
  origin: {
    founded: 'October 2026',
    foundedIso: '2026-10',
    companyType: 'Independent Technology Group',
    // [PLACEHOLDER] Supply registered legal entity name & registration ID if/when applicable
    legalEntityPlaceholder: '[PLACEHOLDER: Confirm registered legal entity details]',
    // [PLACEHOLDER] Confirm SLA commitment if desired; never invent response guarantees
    responseExpectationPlaceholder: '[PLACEHOLDER: Confirm expected enquiry response window]',
  },
  contact: {
    email: 'insyraatech@gmail.com',
    phone: CONTACT_PHONE,
    phoneHref: `tel:${CONTACT_PHONE.replaceAll(' ', '')}`,
    instagram: { handle: '@insyraa_tech', url: 'https://www.instagram.com/insyraa_tech/' },
    whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '',
    turnstileSiteKey: import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
    // [PLACEHOLDER] Populate real social URLs when ready; hidden automatically when empty
    socials: {
      github: '',
      linkedin: '',
      instagram: '',
      x: '',
    },
  },
  studioIntro: {
    whatWeDo:
      'INSYRAA understands business and technical bottlenecks first, then designs system architectures, engineers full-stack software and AI products, integrates third-party workflows, and ships through production deployment.',
    whoWeHelp: `We work with founders and growing teams across ${SERVICE_AREA.name}, ${SERVICE_AREA.country}, to launch products and replace manual work with software.`,
    problemsWeSolve:
      'Replacing manual bottlenecks, fragmented tools, brittle APIs, and dated digital experiences with clean, maintainable, scalable architectures.',
    whyDifferent:
      'Every product combines strict full-stack TypeScript discipline, shared schema validation, practical AI integration, and measurable accessibility and performance standards.',
  },
  // [PLACEHOLDER] Populate verified founder identity, portrait, and links when approved; hidden while empty
  founder: {
    name: '',
    role: '',
    portraitUrl: '',
    shortBio: '',
    background: '',
    vision: '',
    links: {
      linkedin: '',
      github: '',
      x: '',
    },
  } satisfies FounderProfile,
  team: [
    {
      name: 'Sanjay S M',
      role: 'Founder & CEO',
      group: 'founders',
      duties: ["Leads the company's vision, strategy and overall business direction."],
      photoUrl: '/team/sanjay-s-m.webp',
    },
    {
      name: 'Nishanth P N',
      role: 'Co-Founder & CTO',
      group: 'founders',
      duties: [
        'Oversees technology strategy and software architecture.',
        'Leads technical innovation and engineering direction.',
      ],
      photoUrl: '/team/nishanth-p-n.webp',
    },
    {
      name: 'Sivaganesh L',
      role: 'Software Development Lead',
      group: 'leads',
      duties: [
        'Managing software development activities.',
        'Leading the development team.',
        'Ensuring code quality and project delivery.',
      ],
      photoUrl: '/team/sivaganesh-l.webp',
    },
    {
      name: 'Vinoth S',
      role: 'SEO Lead',
      group: 'leads',
      duties: [
        'SEO strategy and implementation.',
        'Website optimization.',
        'Search engine ranking improvement.',
      ],
      photoUrl: '/team/vinoth-s.webp',
    },
    {
      name: 'Simson Gilbert D',
      role: 'Client Success Lead',
      group: 'operations',
      duties: [
        'Managing client relationships.',
        'Ensuring every client receives attentive and dependable support.',
        'Client communication and project coordination.',
      ],
      photoUrl: '/team/simson-gilbert-d.webp',
    },
    {
      name: 'Ravi Kumar S',
      role: 'Software Developer',
      group: 'operations',
      duties: [
        'Software and application development.',
        'Coding, debugging and testing.',
        'Maintenance and feature implementation.',
      ],
      photoUrl: '/team/ravi-kumar-s.webp',
    },
    {
      name: 'Bhaanu Devi V',
      role: 'Business Development Executive',
      group: 'operations',
      duties: [
        'Lead generation and client acquisition.',
        'Identifying business opportunities.',
        'Building business relationships and partnerships.',
      ],
      photoUrl: '/team/bhaanu-devi-v.webp',
    },
    {
      name: 'Shahina Anjum A',
      role: 'Digital Marketing Associate',
      group: 'operations',
      duties: [
        'Social media management.',
        'Digital marketing campaigns.',
        'Content promotion and brand awareness.',
      ],
      photoUrl: '/team/shahina-anjum-a.webp',
    },
  ] satisfies TeamMemberProfile[],
  pillars: [
    {
      code: '01',
      id: 'design',
      title: 'DESIGN',
      headline: 'Understand the problem and architect the system before writing production code.',
      objective: 'De-risk product scope, user journeys, and technical feasibility up front.',
      whatHappens:
        'We dissect business goals, map user workflows, validate database and API boundaries, and build accessible interface systems.',
      capabilities: [
        'Product discovery & business requirement analysis',
        'Software architecture & system design',
        'Database schema & API contract planning',
        'UI/UX design, user journeys & visual identity',
      ],
      technologies: ['TypeScript Schemas', 'Zod 4', 'Tailwind Design Tokens'],
      deliverables: [
        'Scoped requirement & feasibility brief',
        'Data model & API contract blueprint',
        'Interactive UI architecture & design system',
      ],
      serviceSlugs: ['product-ui-ux-design', 'branding-identity', 'corporate-printing'],
    },
    {
      code: '02',
      id: 'engineer',
      title: 'ENGINEER',
      headline: 'Turn validated architecture into tested, secure full-stack software.',
      objective: 'Build maintainable interfaces, APIs, data stores, and grounded AI workflows.',
      whatHappens:
        'Engineers assemble frontend modules, Express APIs, database indexes, AI automation pipelines, and automated verification suites.',
      capabilities: [
        'Web & cross-platform mobile application engineering',
        'Backend services, REST APIs & database modeling',
        'Server-proxied AI integrations & workflow automation',
        'System integrations & automated quality assurance',
      ],
      technologies: [
        'React 19',
        'Node.js & Express 5',
        'MongoDB & Mongoose',
        'Google Gemini',
        'Playwright & Vitest',
      ],
      deliverables: [
        'Full-stack TypeScript web & API codebase',
        'Validated database models & auth/RBAC controls',
        'Automated unit, API & E2E test suites',
      ],
      serviceSlugs: ['web-mobile-development', 'ai-automation', 'network-infrastructure'],
    },
    {
      code: '03',
      id: 'deploy',
      title: 'DEPLOY',
      headline: 'Harden, optimize, and ship the complete system into production.',
      objective:
        'Ensure reliable cloud delivery, security posture, search discoverability, and maintainability.',
      whatHappens:
        'We configure hosting, build verification, domain routing, security headers and Lighthouse performance checks.',
      capabilities: [
        'Cloud deployment & hosting configuration',
        'Build verification & production environment setup',
        'Domain, SSL, security hardening & rate limiting',
        'Performance optimization, technical SEO & maintenance',
      ],
      technologies: ['Vercel', 'Cloudflare', 'Helmet CSP', 'Lighthouse', 'MongoDB Atlas'],
      deliverables: [
        'Hardened production deployment & SSL routing',
        'Verified Core Web Vitals & technical SEO assets',
        'Operational handover & monitoring readiness',
      ],
      serviceSlugs: ['cloud-hosting', 'seo-growth', 'network-infrastructure'],
    },
  ] satisfies EngineeringPillar[],
  services: [
    {
      slug: 'web-mobile-development',
      code: 'MOD-01',
      title: 'Web & Mobile Development',
      shortTitle: 'Web & Mobile Dev',
      status: 'CORE',
      tagline: 'Customer portals, business dashboards and mobile apps built around your workflow.',
      description:
        'Build a web application, mobile app or SaaS MVP that lets customers submit requests, track progress and work with your team in one place.',
      benefits: [
        'Clean modular component architecture and strict TypeScript safety',
        'Mobile-first responsive UI with accessible keyboard navigation',
        'Structured API integration, validation, and authentication flows',
      ],
      stack: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Express'],
      useCases: [
        'Multi-tenant operations dashboards and client portals',
        'SaaS web applications and first-release MVPs',
        'Workflow automation portals for internal teams',
      ],
    },
    {
      slug: 'ai-automation',
      code: 'MOD-02',
      title: 'AI Automation & Assistants',
      shortTitle: 'AI Automation',
      status: 'LIVE',
      tagline: 'Grounded conversational assistants and practical AI workflow integrations.',
      description:
        'Use an AI chatbot to answer routine questions, collect missing details and draft a project brief for review before it reaches your team.',
      benefits: [
        'Server-side AI proxies with rate limits and strict input validation',
        'Answers based on a defined set of service and product information',
        'Structured project briefs with validation and a confirmation step',
      ],
      stack: ['Google Gemini', 'TypeScript', 'Node.js', 'Zod'],
      useCases: [
        'Interactive service discovery & project brief qualification',
        'Automated document summarization and structured data extraction',
        'Internal research & support copilots',
      ],
    },
    {
      slug: 'product-ui-ux-design',
      code: 'MOD-03',
      title: 'Product & UI/UX Design',
      shortTitle: 'Product Design',
      status: 'CORE',
      tagline: 'Responsive interfaces, interactive prototypes and reusable design systems.',
      description:
        'Design user flows, responsive interfaces and reusable design systems, with accessible interactions and lightweight 3D visuals built in React.',
      benefits: [
        'Reusable design token systems with WCAG contrast validation',
        'Interactive prototypes tested before production code begins',
        'Lightweight motion choreography that respects reduced-motion preferences',
      ],
      stack: ['React', 'Tailwind CSS', 'Three.js / R3F', 'Motion'],
      useCases: [
        'SaaS and portal redesigns for speed and clarity',
        'Interactive launch microsites and product demos',
        'Component libraries for multi-page web apps',
      ],
    },
    {
      slug: 'branding-identity',
      code: 'MOD-04',
      title: 'Branding & Visual Identity',
      shortTitle: 'Branding & Identity',
      status: 'CORE',
      tagline: 'A consistent logo, colour palette and type system for screens and print.',
      description:
        'Create a visual identity that works on a phone screen, a product deck and a printed brochure, with clear rules for using your logo, colours and type.',
      benefits: [
        'Unified visual direction across web platforms and launch collateral',
        'Scalable vector mark systems and clear design tokens',
        'Consistent storytelling backed by disciplined layout grids',
      ],
      stack: ['Vector graphics', 'Typography', 'Motion design'],
      useCases: [
        'Startup launch brand systems and pitch collateral',
        'Product visual identity refreshes',
        'Design systems for engineering teams',
      ],
    },
    {
      slug: 'seo-growth',
      code: 'MOD-05',
      title: 'SEO & Digital Growth',
      shortTitle: 'SEO & Growth',
      status: 'LIVE',
      tagline: 'Technical SEO audits, search indexing checks and mobile performance improvements.',
      description:
        'Find out why search engines miss a page. Check crawlable HTML, internal links, structured data and Core Web Vitals before measuring results in Search Console.',
      benefits: [
        'Semantic HTML, canonical tags, XML sitemaps, and JSON-LD schema',
        'Mobile load time and layout stability checks with Lighthouse',
        'Actionable search crawlability and metadata audits',
      ],
      stack: ['Technical SEO', 'JSON-LD', 'Lighthouse', 'Google Search Console'],
      useCases: [
        'SaaS and corporate website technical SEO remediation',
        'Search-ready multi-page product architectures',
        'Core Web Vitals performance tuning',
      ],
    },
    {
      slug: 'cloud-hosting',
      code: 'MOD-06',
      title: 'Cloud & Hosting Architecture',
      shortTitle: 'Cloud & Hosting',
      status: 'CORE',
      tagline: 'Cloud deployment, domain routing and separate preview and production settings.',
      description:
        'Deploy a web application and its Node.js API on Vercel, connect your domain and check that forms and database connections work after release.',
      benefits: [
        'Separated frontend edge delivery and hardened Node/API hosting',
        'HTTPS routing and environment settings for previews and production',
        'Clean build verification and deployment workflows',
      ],
      stack: ['Vercel', 'Node.js', 'MongoDB Atlas', 'Cloudflare'],
      useCases: [
        'Frontend and serverless API deployments',
        'Database migration and production configuration hardening',
        'Ongoing engineering maintenance retainers',
      ],
    },
    {
      slug: 'network-infrastructure',
      code: 'MOD-07',
      title: 'Security Engineering & Hardening',
      shortTitle: 'Security & APIs',
      status: 'CORE',
      tagline:
        'Role-based access, session management and validation for web applications and APIs.',
      description:
        'Protect web applications and APIs with role-based access control, secure session cookies, input validation, rate limits and HTTP security headers.',
      benefits: [
        'Request validation, CORS allow-lists and Helmet security headers',
        'Magic-byte upload validation and secret isolation on servers',
        'Protected admin workflows with hashed credentials and scoped RBAC tokens',
      ],
      stack: ['Express Security', 'Helmet', 'JWT Cookies', 'Zod Validation'],
      useCases: [
        'Hardening web portals and REST backends',
        'Implementing httpOnly cookie authentication and RBAC',
        'Bot-protected enquiry and file upload pipelines',
      ],
    },
    {
      slug: 'corporate-printing',
      code: 'MOD-08',
      title: 'Digital Product Collateral & Print Media',
      shortTitle: 'Collateral & Print',
      status: 'CORE',
      tagline: 'Product decks, brochures, badges and print-ready launch materials.',
      description:
        'Turn product information into a sales deck, brochure or event badge with layouts suited to the final print size and a clear next step for readers.',
      benefits: [
        'Press-ready exports with accurate bleed and layout precision',
        'Visual consistency matching your production web application',
        'Streamlined delivery for product launches and conferences',
      ],
      stack: ['Typography', 'Layout design', 'Print prepress'],
      useCases: [
        'Product summit banners, badges, and brochures',
        'Executive company decks and product collateral',
        'Launch-day physical brand kits',
      ],
    },
  ] as const satisfies readonly ServiceDefinition[],
  projects: [
    {
      slug: 'ai-discovery-brief-engine',
      code: 'SYS-01',
      title: 'INSYRAA AI Discovery & Brief Engine',
      category: 'AI-Powered Applications',
      year: '2026',
      status: 'DEPLOYED',
      summary:
        'Server-proxied conversational scoping system that turns natural visitor requirements into schema-validated project briefs.',
      problem:
        'Unstructured website enquiries frequently lack scope clarity, budget bands, or concrete deliverables before engineering calls.',
      solution:
        'Engineered a grounded assistant interface backed by a curated knowledge file, progressive 6-step qualification, structured JSON extraction, and explicit user review prior to enquiry submission.',
      architecture:
        'Lazy React 19 dialog -> Express 5 /api/ai/chat proxy with IP + session rate limits -> @google/genai (gemini-3.8-flash) constrained prompt -> Zod AiProjectBriefSchema parser -> confirmed persistence via POST /api/enquiries.',
      outcome:
        'Active across the live INSYRAA web platform with graceful offline fallback handling when model API keys are unconfigured.',
      stack: ['React 19', 'TypeScript', 'Express 5', 'Google Gemini', 'Zod 4', 'MongoDB'],
      appRoute: '/contact',
      liveUrl: '',
      githubUrl: '',
      screenshotUrl: '',
    },
    {
      slug: 'enquiry-admin-operations',
      code: 'SYS-02',
      title: 'Enquiry & Operations Control Platform',
      category: 'Full-Stack Management Systems',
      year: '2026',
      status: 'DEPLOYED',
      summary:
        'Full-stack intake, spam protection, role-protected triage dashboard, and client workspace API built with MongoDB persistence first.',
      problem:
        'Client leads can be lost when notification emails fail, and reviewing inbound briefs without status tracking or search slows down delivery teams.',
      solution:
        'Built an end-to-end intake pipeline that validates inputs via shared Zod contracts, persists every lead to MongoDB before email delivery, and equips admins with an authenticated review drawer and formula-safe CSV export.',
      architecture:
        'Shared Zod 4 schema contracts -> Express 5 REST routes + Helmet CSP + CORS allow-list -> Mongoose 9 models + bcrypt + httpOnly JWT access/refresh rotation -> React admin dashboard + Vercel serverless bundle.',
      outcome:
        'Verified via automated Vitest + Supertest API tests (mongodb-memory-server) and Playwright end-to-end browser coverage.',
      stack: ['React 19', 'Express 5', 'MongoDB', 'Mongoose 9', 'JWT RBAC', 'Playwright'],
      appRoute: '/admin/login',
      liveUrl: '',
      githubUrl: '',
      screenshotUrl: '',
    },
    {
      slug: 'browser-local-qr-studio',
      code: 'SYS-03',
      title: 'Browser-Local QR Code Utility',
      category: 'Developer Tools',
      year: '2026',
      status: 'DEPLOYED',
      summary:
        'Zero-network client-side QR encoder producing customizable vector SVG and raster PNG exports directly inside browser memory.',
      problem:
        'Simple web QR utilities frequently force external tracking redirects or upload payload URLs to third-party servers unnecessarily.',
      solution:
        'Developed a responsive utility interface using local canvas and SVG rendering with customizable foreground/background colors, input validation, and clean binary downloads.',
      architecture:
        'React 19 stateful tool module -> qrcode deterministic encoder -> live Data URL & inline SVG state -> client Blob object download cleanup with zero API calls.',
      outcome:
        'Ships natively at /tools and passes desktop/mobile E2E checks across 375px to 1920px viewports.',
      stack: ['React 19', 'TypeScript', 'qrcode', 'Tailwind CSS 4', 'Vite'],
      appRoute: '/tools#qr-code-generator',
      liveUrl: '',
      githubUrl: '',
      screenshotUrl: '',
    },
  ] satisfies ProjectCaseStudy[],
  principles: [
    {
      code: '01',
      title: 'Problem-First Thinking',
      description:
        'Every build starts by isolating operational bottlenecks, fragile workflows, and clarity gaps before selecting tools or frameworks.',
    },
    {
      code: '02',
      title: 'Practical Engineering',
      description:
        'We favor readable TypeScript, predictable REST contracts, and verified data models over brittle abstractions.',
    },
    {
      code: '03',
      title: 'Modern, Verified Stack',
      description:
        'From React 19 and Tailwind v4 to Express 5, MongoDB, and Gemini, we keep dependencies audited and current.',
    },
    {
      code: '04',
      title: 'Transparent Collaboration',
      description:
        'Clear stage gates from discovery to launch with testable deliverables and honest engineering trade-offs.',
    },
    {
      code: '05',
      title: 'Scalable Architecture',
      description:
        'Shared validation schemas, decoupled storage/email adapters, and modular components allow products to evolve without rewrites.',
    },
    {
      code: '06',
      title: 'Security & Accessibility by Default',
      description:
        'Input validation, server-side secret isolation, keyboard navigation, and reduced-motion discipline ship inside every build.',
    },
  ],
  processStages: [
    {
      stage: '01',
      title: 'Discover',
      verb: 'PARSING REQUIREMENTS',
      summary:
        'Audit existing workflows, technical constraints, user roles, and business goals without guesswork.',
      deliverables: ['Problem brief', 'Stakeholder alignment', 'Technical feasibility check'],
    },
    {
      stage: '02',
      title: 'Strategise',
      verb: 'ARCHITECTING SYSTEM',
      summary:
        'Define data schemas, API contracts, security boundaries, and realistic milestone pacing.',
      deliverables: ['System architecture', 'Scope specification', 'Delivery roadmap'],
    },
    {
      stage: '03',
      title: 'Design',
      verb: 'COMPILING INTERFACE',
      summary:
        'Craft token-driven visual systems, accessible UI flows, and responsive interactive prototypes.',
      deliverables: ['Design tokens & components', 'Responsive layouts', 'Interactive prototype'],
    },
    {
      stage: '04',
      title: 'Engineer',
      verb: 'BUILDING MODULES',
      summary:
        'Implement frontend, Express APIs, database models, AI workflows, and automated tests.',
      deliverables: [
        'Full-stack implementation',
        'Validation & security hardening',
        'Automated test suite',
      ],
    },
    {
      stage: '05',
      title: 'Launch & Evolve',
      verb: 'DEPLOYING TO PROD',
      summary:
        'Ship with SEO hygiene, verify Lighthouse budgets, monitor runtime health, and iterate on feedback.',
      deliverables: ['Production deployment', 'Documentation & handover', 'Post-launch iterations'],
    },
  ],
  ecosystem: [
    {
      layer: 'Frontend & UI',
      tools: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS 4', 'Motion', 'React Router'],
    },
    {
      layer: 'Backend & Data',
      tools: ['Node.js', 'Express 5', 'MongoDB / Mongoose', 'Zod 4'],
    },
    {
      layer: 'AI & Automation',
      tools: ['Google Gemini API', 'Structured JSON Pipelines'],
    },
    {
      layer: 'Design & 3D',
      tools: ['Three.js / R3F', 'Design Token Systems'],
    },
    {
      layer: 'Quality & Cloud',
      tools: ['Vitest', 'Playwright', 'Lighthouse', 'Vercel'],
    },
  ],
  faqs: [
    {
      slug: 'what-does-insyraa-do',
      category: 'Company',
      question: 'What does INSYRAA build?',
      answer:
        'Websites and mobile apps, assistants that answer common customer questions, and design for screens and print. We also help with hosting, security and getting found on Google.',
    },
    {
      slug: 'how-do-we-scope-a-project',
      category: 'Services & Scoping',
      question: 'How does project scoping and proposal review work?',
      answer:
        'Start a direct brief or launch our Guided 4-Step Scope Wizard on /contact, or speak with the INSYRAA AI Consultant. Every enquiry is reviewed directly by engineering before preparing a tailored proposal.',
    },
    {
      slug: 'how-does-the-build-process-work',
      category: 'Process & Architecture',
      question: 'What are the stages of a project?',
      answer:
        'Every project goes through five stages: discover, plan, design, build, then launch and improve. You get something to review at each one.',
    },
    {
      slug: 'how-does-the-ai-consultant-work',
      category: 'Process & Architecture',
      question: 'How does the INSYRAA AI Consultant work?',
      answer:
        'It answers questions using information we have prepared. It can also walk you through six short questions about your project and draft a summary for you to confirm.',
    },
    {
      slug: 'is-the-qr-tool-private',
      category: 'Tools & Security',
      question: 'Does the QR Code Generator on /tools send data to a server?',
      answer:
        'No. The QR Code Generator under /tools runs 100% locally inside your browser memory to preview and export PNG and SVG files without transmitting your URLs or text to any backend.',
    },
    {
      slug: 'who-does-insyraa-help',
      category: 'Company',
      question: 'Who does INSYRAA work with?',
      answer:
        'We help founders launch software products and help growing teams replace manual workflows, connect separate tools and modernize existing applications.',
    },
    {
      slug: 'tamil-nadu-services',
      category: 'Services & Scoping',
      question: `Does INSYRAA work with businesses across ${SERVICE_AREA.name}?`,
      answer: `Yes. We offer software development, AI automation and design services across ${SERVICE_AREA.name}, ${SERVICE_AREA.country}. To request a proposal, describe one task your team handles today, who uses the result and what you want to improve. If users need Tamil and English screens, include that in your brief.`,
    },
    {
      slug: 'building-ai-assistants',
      category: 'Process & Architecture',
      question: 'How does INSYRAA build AI assistants?',
      answer:
        'We define the task and approved knowledge first. Our own consultant uses Google Gemini through a server-side API and validates the resulting project brief before asking you to confirm it.',
    },
    {
      slug: 'application-security',
      category: 'Process & Architecture',
      question: 'How does INSYRAA protect web applications?',
      answer:
        'Our platform validates requests on the server, limits request rates and restricts administrative actions by role. We keep credentials out of browser code.',
    },
    {
      slug: 'browser-file-formats',
      category: 'Tools & Security',
      question: 'Which image and document formats can I convert?',
      answer:
        'Resize, compress or convert JPEG, PNG and WebP images. Convert text-based documents to PDF, HTML or TXT, or extract text from simple PDFs. Scanned PDFs and OCR are not supported.',
    },
    {
      slug: 'how-to-contact-insyraa',
      category: 'Services & Scoping',
      question: 'How can teams reach INSYRAA directly?',
      answer: `Submit a brief or Guided Scope Wizard entry on /contact, email insyraatech@gmail.com, or call ${CONTACT_PHONE}. Submissions are saved safely to MongoDB before email notifications dispatch.`,
    },
  ] satisfies FaqItem[],
} as const;
