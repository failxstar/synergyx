export interface ServiceDefinition {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  status: 'LIVE' | 'CORE';
  tagline: string;
  description: string;
  benefits: string[];
  stack: string[];
  useCases: string[];
}

export interface ProjectCaseStudy {
  slug: string;
  code: string;
  title: string;
  category: string;
  year: string;
  status: 'DEPLOYED' | 'ARCHIVED';
  summary: string;
  problem: string;
  solution: string;
  outcome: string;
  stack: string[];
  /** [PLACEHOLDER] Supply real live URL if public */
  liveUrl: string;
  /** [PLACEHOLDER] Supply real GitHub repository URL if public */
  githubUrl: string;
  /** [PLACEHOLDER] Supply verified WebP/AVIF screenshot path under /public */
  screenshotUrl: string;
}

export interface TeamMemberProfile {
  name: string;
  role: string;
  department: 'Leadership' | 'Development' | 'Design' | 'Content' | 'SEO';
  /** [PLACEHOLDER] Supply verified portrait path under /public */
  photoUrl: string;
}

export interface CareerRole {
  slug: string;
  title: string;
  track: string;
  type: string;
  location: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

export interface FaqItem {
  slug: string;
  category: 'Studio' | 'Services & Pricing' | 'Process & Tech' | 'Tools & Careers';
  question: string;
  answer: string;
}

export const SITE_CONFIG = {
  brand: {
    displayName: 'SYNERGYX',
    bodyName: 'SynergyX',
    primaryHeadline: "WE ENGINEER WHAT'S NEXT.",
    alternateHeadline: 'WHERE IDEAS MEET INNOVATION.',
    positioning:
      'An independent digital innovation studio engineering meaningful digital experiences, intelligent systems and next-generation products.',
    // [PLACEHOLDER] Set statusLine only once team confirms availability (e.g., "Accepting new projects — Q1")
    statusLine: '',
    // [PLACEHOLDER] Replace with final production domain
    siteUrl: import.meta.env.VITE_SITE_URL || 'https://synergyx.example.com',
  },
  origin: {
    founded: '25 Sep 2025',
    incubation: 'Nov 2025',
    registrationNote: 'MSME-registered student innovation studio',
    campusLocation: 'JJ College of Engineering and Technology, Trichy, Tamil Nadu',
    // [PLACEHOLDER] Supply Udyam / MSME registration code & legal entity details for Privacy/Terms pages
    legalEntityPlaceholder: '[PLACEHOLDER: Confirm registered legal entity name and Udyam ID]',
    // [PLACEHOLDER] Confirm SLA commitment if desired; never invent response guarantees
    responseExpectationPlaceholder: '[PLACEHOLDER: Confirm expected enquiry response window]',
  },
  contact: {
    email: 'sivag20060525@gmail.com',
    phone: '7092104410',
    phoneHref: 'tel:+917092104410',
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
      'SynergyX designs, engineers, and ships full-stack web applications, AI automation workflows, visual brand systems, and scalable cloud setups.',
    whoWeHelp:
      'Academic institutions, emerging startups, and growing regional businesses looking for practical modern software without agency bloat.',
    problemsWeSolve:
      'Replacing manual campus and operational bottlenecks—like queue delays, paper payroll distribution, fragmented customer support, and static web presence—with reliable digital systems.',
    whyDifferent:
      'Incubated inside JJ College of Engineering & Technology and MSME-registered, we combine multidisciplinary student engineering, design, content, and SEO squads under structured agile sprints.',
  },
  services: [
    {
      slug: 'web-mobile-development',
      code: 'MOD-01',
      title: 'Web & Mobile Development',
      shortTitle: 'Web & Mobile Dev',
      status: 'CORE',
      tagline: 'Full-stack TypeScript web platforms and cross-platform mobile apps.',
      description:
        'High-performance digital products engineered with React, Node.js, Firebase, MongoDB, and Flutter—built for clarity, responsiveness, and long-term maintainability.',
      benefits: [
        'Clean modular component architecture and strict TypeScript safety',
        'Mobile-first responsive UI with accessible keyboard navigation',
        'Structured API integration, validation, and authentication flows',
      ],
      stack: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Firebase', 'Flutter'],
      useCases: [
        'Digital campus & canteen ordering portals',
        'Internal employee & faculty operations dashboards',
        'Custom SaaS MVPs and customer-facing web platforms',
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
        'Custom Gemini and LLM-backed support agents, structured lead qualification bots, and automated document workflows wrapped behind secure backend endpoints.',
      benefits: [
        'Server-side AI proxies with rate limits and strict input validation',
        'Curated domain knowledge grounding to prevent off-brand hallucinations',
        'Structured JSON output pipelines feeding straight into CRM or enquiry queues',
      ],
      stack: ['Google Gemini', 'OpenAI', 'Python', 'Node.js', 'Zod'],
      useCases: [
        'Interactive service discovery & project brief qualification',
        'Automated document summarization and PDF data extraction',
        'Internal research & support copilots',
      ],
    },
    {
      slug: 'product-ui-ux-design',
      code: 'MOD-03',
      title: 'Product & UI/UX Design',
      shortTitle: 'Product Design',
      status: 'CORE',
      tagline: 'System-driven interfaces, interactive prototypes, and 3D web craft.',
      description:
        'End-to-end interface architecture from user flows and Figma design systems to interactive motion and 3D product showcases built with Spline and React.',
      benefits: [
        'Reusable design token systems with WCAG contrast validation',
        'Interactive prototypes tested before production code begins',
        'Lightweight motion choreography that respects reduced-motion preferences',
      ],
      stack: ['Figma', 'Spline', 'Tailwind CSS', 'Motion'],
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
      tagline: 'Cohesive visual languages, motion graphics, and launch kits.',
      description:
        'Distinct brand marks, typography systems, event identity suites, and promotional motion assets designed to translate seamlessly across screen and print.',
      benefits: [
        'Unified visual direction across web, social, stage, and print',
        'Scalable vector logo systems and clear usage guidelines',
        'Consistent brand storytelling supported by our Content Lead squad',
      ],
      stack: ['Adobe Creative Suite', 'Figma', 'Motion Graphics'],
      useCases: [
        'Technical festival and institutional event identities',
        'Startup launch brand systems and pitch collateral',
        'Product visual refreshes',
      ],
    },
    {
      slug: 'seo-growth',
      code: 'MOD-05',
      title: 'SEO & Digital Growth',
      shortTitle: 'SEO & Growth',
      status: 'LIVE',
      tagline: 'Technical SEO hygiene, analytics instrumentation, and organic reach.',
      description:
        'Search-first site architecture, structured metadata, Core Web Vitals optimization, and content workflows built to earn sustainable organic visibility.',
      benefits: [
        'Semantic HTML, canonical tags, XML sitemaps, and JSON-LD schema',
        'Performance tuning targeting sub-2.5s mobile LCP',
        'Actionable analytics and technical SEO audit workflows',
      ],
      stack: ['Technical SEO', 'Analytics Suite', 'JSON-LD', 'Lighthouse'],
      useCases: [
        'Startup website SEO audits and metadata remediation',
        'Search-ready landing page systems',
        'Content structure optimization for regional discovery',
      ],
    },
    {
      slug: 'cloud-hosting',
      code: 'MOD-06',
      title: 'Cloud & Hosting Architecture',
      shortTitle: 'Cloud & Hosting',
      status: 'CORE',
      tagline: 'Reliable deployment pipelines, uptime monitoring, and maintenance.',
      description:
        'Production hosting setup across modern cloud providers, automated build/deploy pipelines, environment hardening, and ongoing technical maintenance.',
      benefits: [
        'Separated frontend edge delivery and hardened Node API hosting',
        'Automated SSL, environment separation, and backup discipline',
        'Ongoing dependency updates and uptime checks',
      ],
      stack: ['Vercel', 'Node.js', 'MongoDB Atlas', 'Cloudflare'],
      useCases: [
        'Zero-downtime frontend + API deployments',
        'Database migration and backup configuration',
        'Retainer maintenance for institutional portals',
      ],
    },
    {
      slug: 'network-infrastructure',
      code: 'MOD-07',
      title: 'Network & Security Hardening',
      shortTitle: 'Network & Security',
      status: 'CORE',
      tagline: 'Server configuration, LAN architecture, and web security baselines.',
      description:
        'Practical server provisioning, local network architecture, HTTP security header hardening, rate limiting, and role-based access implementation.',
      benefits: [
        'OWASP-aligned input validation, CORS allow-lists, and helmet headers',
        'Clean LAN and server topology planning for campuses and offices',
        'Protected admin workflows with hashed credentials and scoped tokens',
      ],
      stack: ['Express Security', 'Helmet', 'LAN Architecture', 'TLS'],
      useCases: [
        'Hardening existing campus or SME web portals',
        'Office/lab LAN setup and workstation provisioning',
        'Authentication and role-permission upgrades',
      ],
    },
    {
      slug: 'corporate-printing',
      code: 'MOD-08',
      title: 'Corporate & Event Print Media',
      shortTitle: 'Corporate Printing',
      status: 'CORE',
      tagline: 'Print-ready stationery, brochures, badges, and event signage.',
      description:
        'High-resolution, press-ready corporate stationery, business cards, brochures, ID badges, and promotional print collateral aligned to your brand system.',
      benefits: [
        'CMYK press-ready exports with accurate bleed and margin tolerances',
        'Visual consistency matching your digital web and event presence',
        'Fast turnaround for college fests, summits, and startup launches',
      ],
      stack: ['Adobe Illustrator', 'InDesign', 'Print Prepress'],
      useCases: [
        'Conference and tech-fest banners, badges, and brochures',
        'Executive business cards and institutional folders',
        'Launch-day physical brand kits',
      ],
    },
  ] satisfies ServiceDefinition[],
  projects: [
    {
      slug: 'jj-canteen-portal',
      code: 'CASE-01',
      title: 'JJ Canteen Portal',
      category: 'Web Application',
      year: '2025',
      status: 'DEPLOYED',
      summary:
        'Digital campus canteen ordering platform designed to reduce peak-hour counter queues.',
      problem:
        'Students and faculty experienced long physical counter queues during limited lunch breaks, leading to order bottlenecks and manual order tracking.',
      solution:
        'Engineered a responsive web ordering workflow backed by React, Node.js, and MongoDB so orders are placed digitally with streamlined queue tracking.',
      outcome: 'Reported 40% reduction in queue wait times in the existing project documentation.',
      stack: ['React', 'Node.js', 'MongoDB'],
      liveUrl: '',
      githubUrl: '',
      screenshotUrl: '',
    },
    {
      slug: 'payslip-system',
      code: 'CASE-02',
      title: 'Faculty Payslip System',
      category: 'Enterprise Tooling',
      year: '2025',
      status: 'DEPLOYED',
      summary:
        'Authenticated payroll PDF generation and distribution portal built for faculty operations.',
      problem:
        'Monthly payslip generation and distribution across hundreds of faculty members required repetitive manual handling and lacked centralized access controls.',
      solution:
        'Built an authenticated portal with Firebase and automated PDF generation so authorized staff can securely access monthly payslips ahead of schedule.',
      outcome:
        'Automated PDF generation and distribution for 500+ faculty members (delivered ahead of schedule per HOD testimonial).',
      stack: ['Firebase', 'Secure Auth', 'PDF Generation'],
      liveUrl: '',
      githubUrl: '',
      screenshotUrl: '',
    },
    {
      slug: 'techfest-visual-identity',
      code: 'CASE-03',
      title: 'TechFest 2025 Visual Identity',
      category: 'Branding & Motion',
      year: '2025',
      status: 'DEPLOYED',
      summary:
        'End-to-end digital, 3D motion, and print branding suite for campus technical events.',
      problem:
        'Multi-track technical festivals often suffer from disconnected posters, digital teasers, and printed collateral created ad hoc.',
      solution:
        'Created a cohesive brand language combining Adobe Suite graphics, 3D assets, motion teasers, and print-ready event materials.',
      outcome:
        'Unified visual identity deployed across digital promotions and physical print assets.',
      stack: ['Adobe Suite', '3D Assets', 'Print Media'],
      liveUrl: '',
      githubUrl: '',
      screenshotUrl: '',
    },
  ] satisfies ProjectCaseStudy[],
  // Existing codebase team roster — confirm photos and detailed bios in CONFIG-TODO.md
  team: [
    { name: 'Tharsan S', role: 'CEO & Founder', department: 'Leadership', photoUrl: '' },
    { name: 'Sharugesh', role: 'Chief Technical Lead', department: 'Development', photoUrl: '' },
    { name: 'Surendar', role: 'Technical Lead', department: 'Development', photoUrl: '' },
    { name: 'Hemadharshini', role: 'Technical Lead', department: 'Development', photoUrl: '' },
    { name: 'Shiva', role: 'Technical Lead', department: 'Development', photoUrl: '' },
    { name: 'Dharshini', role: 'Design Lead', department: 'Design', photoUrl: '' },
    { name: 'Keerthiga', role: 'Design Lead', department: 'Design', photoUrl: '' },
    { name: 'Durga Devi', role: 'Content Lead', department: 'Content', photoUrl: '' },
    { name: 'Ananthi', role: 'Content Lead', department: 'Content', photoUrl: '' },
    { name: 'Sahana', role: 'SEO Lead', department: 'SEO', photoUrl: '' },
  ] satisfies TeamMemberProfile[],
  // Existing codebase partners & testimonials — mark for confirmation in CONFIG-TODO.md
  collaborators: [
    { name: 'SECURIX', domain: 'Cyber Security' },
    { name: 'UMMATI', domain: 'Tech & Branding' },
    { name: 'JJ INCUBATION', domain: 'Incubation Infrastructure' },
    { name: 'CYBER DEPT', domain: 'Academic Partner' },
  ],
  testimonials: [
    {
      quote:
        'SynergyX built a fully functional digital canteen portal with modern UI. Excellent work.',
      author: 'Principal',
      affiliation: 'JJ College of Engineering',
    },
    {
      quote: 'A strong team with dedication and talent. We truly appreciate their passion.',
      author: 'Team Securix',
      affiliation: 'Security Partner',
    },
    {
      quote: 'The SynergyX team delivered a secure and user-friendly payslip system ahead of time.',
      author: 'HOD',
      affiliation: 'Cybersecurity Dept',
    },
  ],
  capabilities: [
    {
      code: 'CAP-01',
      title: 'Frontend Engineering',
      summary:
        'Accessible React 19 & TypeScript interfaces, responsive layouts, and motion choreography.',
    },
    {
      code: 'CAP-02',
      title: 'Backend Architecture',
      summary:
        'Express REST APIs, Zod schema contracts, rate-limited endpoints, and structured error handling.',
    },
    {
      code: 'CAP-03',
      title: 'Databases & Persistence',
      summary: 'MongoDB / Mongoose data modeling and Firebase real-time document storage.',
    },
    {
      code: 'CAP-04',
      title: 'Applied AI Systems',
      summary:
        'Gemini API integration, structured brief extraction, and safe server-side orchestration.',
    },
    {
      code: 'CAP-05',
      title: 'Cloud & Deployment',
      summary:
        'Modular frontend + Node service deployments, environment separation, and build optimization.',
    },
    {
      code: 'CAP-06',
      title: 'Workflow Automation',
      summary:
        'Automated PDF generation, form-to-CRM intake pipelines, and email/webhook adapters.',
    },
    {
      code: 'CAP-07',
      title: 'Security Hygiene',
      summary:
        'Helmet CSP headers, bcrypt hashing, httpOnly JWT cookies, Turnstile spam defense, and upload allow-lists.',
    },
    {
      code: 'CAP-08',
      title: 'Product & Brand Design',
      summary:
        'Design token systems, Figma prototyping, Spline 3D assets, and press-ready print prepress.',
    },
  ],
  principles: [
    {
      code: '01',
      title: 'Problem-First Thinking',
      description:
        'Every build begins with the operational bottleneck—reducing manual steps, queue times, or friction before choosing frameworks.',
    },
    {
      code: '02',
      title: 'Practical Engineering',
      description:
        'We favor predictable, readable TypeScript and proven data models over over-engineered abstractions.',
    },
    {
      code: '03',
      title: 'Modern, Verified Stack',
      description:
        'From React 19 and Tailwind v4 to Node, MongoDB, and Gemini, we keep dependencies current and audited.',
    },
    {
      code: '04',
      title: 'Transparent Collaboration',
      description:
        'Clear stage gates from discovery to delivery with testable milestones and realistic scope boundaries.',
    },
    {
      code: '05',
      title: 'Scalable Architecture',
      description:
        'Shared validation schemas, clean API adapters, and modular components so features grow without rewrites.',
    },
    {
      code: '06',
      title: 'Continuous Improvement',
      description:
        'Incubated as a student-led crew, we iterate rapidly through live builds, reviews, and community workshops.',
    },
  ],
  processStages: [
    {
      stage: '01',
      title: 'Discover',
      verb: 'PARSING REQUIREMENTS',
      summary:
        'Audit existing workflows, constraints, user roles, and business goals without guesswork.',
      deliverables: ['Problem brief', 'Stakeholder alignment', 'Technical feasibility check'],
    },
    {
      stage: '02',
      title: 'Strategise',
      verb: 'ARCHITECTING SYSTEM',
      summary:
        'Define data schemas, route map, security boundaries, and realistic milestone pacing.',
      deliverables: ['System architecture', 'Indicative cost breakdown', 'Delivery roadmap'],
    },
    {
      stage: '03',
      title: 'Design',
      verb: 'COMPILING INTERFACE',
      summary:
        'Craft token-driven visual systems, accessible UI flows, and interactive prototypes.',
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
        'Ship with SEO hygiene, verify Lighthouse budgets, monitor uptime, and iterate on feedback.',
      deliverables: ['Production deployment', 'Documentation & handover', 'Post-launch iterations'],
    },
  ],
  ecosystem: [
    {
      layer: 'Frontend & UI',
      tools: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Motion', 'React Router'],
    },
    {
      layer: 'Backend & Data',
      tools: ['Node.js', 'Express', 'MongoDB / Mongoose', 'Firebase', 'Zod'],
    },
    {
      layer: 'AI & Automation',
      tools: ['Google Gemini', 'OpenAI', 'Python', 'PDF Automation'],
    },
    {
      layer: 'Design & Media',
      tools: ['Figma', 'Adobe Creative Suite', 'Spline', 'Three.js / R3F'],
    },
    {
      layer: 'Quality & Growth',
      tools: ['Vitest', 'Playwright', 'Lighthouse', 'Technical SEO & Analytics'],
    },
  ],
  careers: [
    {
      slug: 'developer-intern',
      title: 'Full-Stack Developer Intern',
      track: 'Development Team',
      type: 'Internship (3–6 Months)',
      location: 'Trichy / Hybrid',
      summary:
        'Work alongside our Technical Leads to ship React, TypeScript, Node.js, and MongoDB modules for live client and campus systems.',
      responsibilities: [
        'Build responsive React components and REST API endpoints',
        'Write Zod validation schemas and Vitest unit tests',
        'Participate in code reviews and sprint demos',
      ],
      requirements: [
        'Solid fundamentals in HTML, CSS, JavaScript/TypeScript, and React',
        'Familiarity with Git workflows and REST APIs',
        'Curiosity to learn backend security and database modeling',
      ],
    },
    {
      slug: 'ui-ux-design-intern',
      title: 'UI/UX & Visual Design Intern',
      track: 'Design Team',
      type: 'Internship (3–6 Months)',
      location: 'Trichy / Hybrid',
      summary:
        'Collaborate with our Design Leads on Figma component systems, web interfaces, motion assets, and brand kits.',
      responsibilities: [
        'Design clean, accessible wireframes and production Figma specs',
        'Create visual assets, social kits, and event branding collateral',
        'Ensure WCAG contrast and responsive consistency across breakpoints',
      ],
      requirements: [
        'Hands-on experience with Figma or Adobe Creative Suite',
        'Understanding of typography, spacing, and visual hierarchy',
        'Portfolio or sample student project work',
      ],
    },
    {
      slug: 'content-seo-intern',
      title: 'Content & Technical SEO Intern',
      track: 'Content & SEO Team',
      type: 'Internship (3–6 Months)',
      location: 'Trichy / Hybrid',
      summary:
        'Support our Content and SEO Leads with clear product copy, technical articles, and search optimization audits.',
      responsibilities: [
        'Write concise web copy, case study summaries, and community articles',
        'Conduct metadata, heading structure, and keyword hygiene reviews',
        'Coordinate publication schedules across studio launches',
      ],
      requirements: [
        'Clear English technical writing ability',
        'Interest in on-page SEO fundamentals and digital storytelling',
        'Attention to factual accuracy without fluff',
      ],
    },
  ] satisfies CareerRole[],
  internshipOverview: {
    duration: '3 to 6 months, project-dependent',
    compensation: 'Performance-based stipends for commercial projects',
    mode: 'Hybrid model supported',
    certification: 'Verified by MSME-registered startup',
    // Existing codebase intake snapshot from Process.tsx
    cohortSnapshot: [
      { track: 'Designers', applied: 16, selected: 12 },
      { track: 'Developers', applied: 18, selected: 6 },
      { track: 'Writers', applied: 5, selected: 3 },
    ],
  },
  faqs: [
    {
      slug: 'what-does-synergyx-do',
      category: 'Studio',
      question: 'What does SynergyX engineer and design?',
      answer:
        'SynergyX builds full-stack web & mobile applications, server-backed AI automation workflows, product UI/UX design systems, branding, technical SEO, cloud deployments, security baselines, and event print media.',
    },
    {
      slug: 'how-much-does-a-project-cost',
      category: 'Services & Pricing',
      question: 'How does project estimation and pricing work?',
      answer:
        'Use the interactive Project Cost Estimator (/estimator) for an immediate, non-binding budget range broken down by pages, authentication, integrations, AI features, and maintenance. Formal proposals and fixed quotations are confirmed after reviewing your scope on /contact.',
    },
    {
      slug: 'how-does-the-build-process-work',
      category: 'Process & Tech',
      question: 'What happens during the 5-stage build pipeline?',
      answer:
        'Every engagement follows Discover → Strategise → Design → Engineer → Launch & Evolve. Each stage produces tangible deliverables—architecture blueprints, Figma specs, tested full-stack builds, and production documentation—before advancing.',
    },
    {
      slug: 'where-is-synergyx-based',
      category: 'Studio',
      question: 'Where is SynergyX incubated and who do you work with?',
      answer:
        'SynergyX is an MSME-registered digital innovation studio founded on 25 Sep 2025 and incubated at JJ College of Engineering and Technology in Trichy, Tamil Nadu. We partner with educational institutions, emerging startups, and growing businesses.',
    },
    {
      slug: 'how-does-the-ai-consultant-work',
      category: 'Process & Tech',
      question: 'How does the SynergyX AI Consultant work?',
      answer:
        'The SynergyX AI Consultant answers studio questions using a curated knowledge base via a rate-limited backend API (never exposing keys in the browser). It can also walk through 6 scoping questions and draft a structured brief that you confirm before saving.',
    },
    {
      slug: 'are-developer-tools-private',
      category: 'Tools & Careers',
      question: 'Do utilities on /tools upload passwords or JSON to a server?',
      answer:
        'No. The QR Code Generator, Password Strength Checker, JSON Formatter, and SEO HTML Audit under /tools run 100% locally inside your browser memory without transmitting pasted text or passwords to any backend.',
    },
    {
      slug: 'how-do-internships-work',
      category: 'Tools & Careers',
      question: 'How do student internships at SynergyX work?',
      answer:
        'SynergyX offers 3 to 6 month hybrid internship tracks in Development, UI/UX & Visual Design, and Content & Technical SEO, verified by an MSME-registered startup with performance-based stipends on commercial builds. Apply directly on /careers.',
    },
    {
      slug: 'how-to-contact-synergyx',
      category: 'Services & Pricing',
      question: 'How can we contact the SynergyX team directly?',
      answer:
        'Submit a brief or launch the Guided Scope Wizard on /contact, email sivag20060525@gmail.com, or call 7092104410. Every enquiry is persisted to MongoDB before email notifications dispatch.',
    },
  ] satisfies FaqItem[],
} as const;
