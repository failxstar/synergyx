export type ExpertiseLayerId =
  | 'frontend'
  | 'backend'
  | 'database'
  | 'api-integration'
  | 'security'
  | 'cloud-devops'
  | 'ai-automation'
  | 'testing-qa'
  | 'system-design'
  | 'product-engineering';

export interface TechnicalLayer {
  id: ExpertiseLayerId;
  code: string;
  letter: string;
  title: string;
  shortTitle: string;
  capabilityLevel: 'Production Core' | 'Applied Architecture' | 'Foundational Practice';
  overview: string;
  problemsSolved: string[];
  practicalApplications: string[];
  subtopics: string[];
  relatedProjectSlugs: Array<
    'ai-discovery-brief-engine' | 'enquiry-admin-operations' | 'browser-local-qr-studio'
  >;
}

export interface ArchitectureFlowNode {
  id: ExpertiseLayerId;
  stage: string;
  label: string;
  role: string;
}

export const ARCHITECTURE_FLOW: ArchitectureFlowNode[] = [
  { id: 'frontend', stage: '01', label: 'Client UI & Design', role: 'React, TS, Tailwind, A11y' },
  {
    id: 'api-integration',
    stage: '02',
    label: 'API & Auth Boundary',
    role: 'REST, JWT, Zod Contracts',
  },
  { id: 'security', stage: '03', label: 'Security Controls', role: 'RBAC, CSP, Rate Limits' },
  { id: 'backend', stage: '04', label: 'Application Services', role: 'Node, Express, Python' },
  { id: 'ai-automation', stage: '05', label: 'AI & Workflows', role: 'Gemini, RAG, JSON Output' },
  { id: 'database', stage: '06', label: 'Data Persistence', role: 'MongoDB, SQL, Indexing' },
  { id: 'cloud-devops', stage: '07', label: 'Cloud & Testing', role: 'Vercel, CI/CD, Playwright' },
];

export const TECHNICAL_EXPERTISE_LAYERS: TechnicalLayer[] = [
  {
    id: 'frontend',
    code: 'LAYER-A',
    letter: 'A',
    title: 'Frontend Engineering',
    shortTitle: 'Frontend',
    capabilityLevel: 'Production Core',
    overview:
      'Accessible, strict TypeScript interfaces optimized for fast first paint, zero layout shift, and predictable state.',
    problemsSolved: [
      'Eliminating sluggish initial bundles, cumulative layout shifts, and mobile touch overflow across multi-route SPAs',
      'Replacing brittle, inconsistent CSS sheets with responsive WCAG-AA verified Light and Dark component systems',
    ],
    practicalApplications: [
      'Route-split React 19 single-page applications built with Vite and Tailwind CSS v4',
      'Dual-theme design token architectures with accessible keyboard and reduced-motion support',
    ],
    subtopics: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'TypeScript',
      'React',
      'Next.js',
      'Vite',
      'Tailwind CSS',
      'Responsive design',
      'Component architecture',
      'State management',
      'Accessibility',
      'Performance optimisation',
      'Animation systems',
      'Progressive Web Applications',
    ],
    relatedProjectSlugs: [
      'browser-local-qr-studio',
      'ai-discovery-brief-engine',
      'enquiry-admin-operations',
    ],
  },
  {
    id: 'backend',
    code: 'LAYER-B',
    letter: 'B',
    title: 'Backend Engineering',
    shortTitle: 'Backend',
    capabilityLevel: 'Production Core',
    overview:
      'Modular server applications prioritizing request validation, clean error boundaries, and durable execution.',
    problemsSolved: [
      'Preventing silent lead loss during third-party email outages by decoupling persistence before side-effect adapters',
      'Eliminating untyped payload drift across form submission, admin workflows, and AI proxy endpoints',
    ],
    practicalApplications: [
      'Express 5 ESM services separating route handlers, middleware guards, and storage/email adapters',
      'Python and FastAPI/Django API workflows for automation and structured processing',
    ],
    subtopics: [
      'Node.js',
      'Express.js',
      'Python',
      'FastAPI',
      'Django',
      'REST API design',
      'GraphQL fundamentals',
      'Middleware',
      'Request validation',
      'Authentication',
      'Authorisation',
      'Background jobs',
      'Webhooks',
      'Error handling',
      'Logging',
    ],
    relatedProjectSlugs: ['enquiry-admin-operations', 'ai-discovery-brief-engine'],
  },
  {
    id: 'database',
    code: 'LAYER-C',
    letter: 'C',
    title: 'Database Engineering',
    shortTitle: 'Databases',
    capabilityLevel: 'Production Core',
    overview:
      'Structured relational and document data modelling designed around query patterns, integrity constraints, and clean indexes.',
    problemsSolved: [
      'Eliminating stale refresh sessions via automatic MongoDB TTL expiration and hashed token revocation records',
      'Keeping inbound intake collections searchable and filterable without full-collection query scans',
    ],
    practicalApplications: [
      'Mongoose 9 schemas with indexed status queries and TTL-indexed token revocation records',
      'Relational schema modelling, normalization, and migration discipline with PostgreSQL/MySQL',
    ],
    subtopics: [
      'MySQL',
      'PostgreSQL',
      'MongoDB',
      'Mongoose',
      'Prisma',
      'Redis',
      'Database normalisation',
      'Indexing',
      'Query optimisation',
      'Transactions',
      'Data modelling',
      'Backup and recovery',
    ],
    relatedProjectSlugs: ['enquiry-admin-operations'],
  },
  {
    id: 'api-integration',
    code: 'LAYER-D',
    letter: 'D',
    title: 'API & System Integration',
    shortTitle: 'APIs & Integrations',
    capabilityLevel: 'Production Core',
    overview:
      'Predictable service boundaries backed by shared validation contracts, third-party adapters, and clean versioning.',
    problemsSolved: [
      'Synchronizing client forms and server controllers through one single @synergyx/shared Zod source of truth',
      'Abstracting email and storage vendors behind clean adapter interfaces to prevent vendor lock-in',
    ],
    practicalApplications: [
      'Shared Zod validation contracts connecting browser forms cleanly to Express endpoints',
      'Swappable adapter patterns for transactional email (Resend) and object storage',
    ],
    subtopics: [
      'REST architecture',
      'API versioning',
      'JSON',
      'OAuth 2.0',
      'JWT',
      'WebSockets',
      'Third-party API integration',
      'Payment gateway integration',
      'Email services',
      'Webhooks',
      'API documentation',
      'OpenAPI / Swagger',
    ],
    relatedProjectSlugs: ['ai-discovery-brief-engine', 'enquiry-admin-operations'],
  },
  {
    id: 'security',
    code: 'LAYER-E',
    letter: 'E',
    title: 'Security Engineering',
    shortTitle: 'Security',
    capabilityLevel: 'Production Core',
    overview:
      'Defense-in-depth defaults covering input sanitization, credential hashing, strict headers, and least-privilege access.',
    problemsSolved: [
      'Blocking automated spam floods, exposed AI API keys, and cross-site token theft across admin routes',
      'Stopping spreadsheet formula-injection attacks in CSV exports and extension-spoofed file uploads',
    ],
    practicalApplications: [
      'Helmet CSP, strict CORS origin allow-lists, per-route rate limits, and Turnstile verification',
      'httpOnly JWT access/refresh rotation, RBAC guards, and magic-byte file upload validation',
    ],
    subtopics: [
      'Secure authentication',
      'Role-based access control',
      'Password hashing',
      'HTTPS',
      'CORS',
      'CSRF protection',
      'XSS prevention',
      'SQL injection prevention',
      'Rate limiting',
      'Input sanitisation',
      'Secure file uploads',
      'Secret management',
      'Security headers',
    ],
    relatedProjectSlugs: ['enquiry-admin-operations', 'ai-discovery-brief-engine'],
  },
  {
    id: 'cloud-devops',
    code: 'LAYER-F',
    letter: 'F',
    title: 'Cloud & DevOps',
    shortTitle: 'Cloud & DevOps',
    capabilityLevel: 'Applied Architecture',
    overview:
      'Reproducible builds, serverless/Node deployments, reverse-proxy hygiene, and environment configuration discipline.',
    problemsSolved: [
      'Resolving serverless bundling gaps across npm workspaces with deterministic esbuild Vercel packaging',
      'Preventing misconfigured environment deployments by validating startup keys cleanly with Zod',
    ],
    practicalApplications: [
      'Vercel static edge builds paired with bundled esbuild Express serverless handlers',
      'Git workflows, Linux runtime setups, Nginx reverse proxying, and environment validation via Zod',
    ],
    subtopics: [
      'AWS',
      'Azure',
      'Google Cloud',
      'Vercel',
      'Docker',
      'Kubernetes fundamentals',
      'Git',
      'GitHub Actions',
      'CI/CD',
      'Linux',
      'Nginx',
      'Environment configuration',
      'Monitoring',
      'Logging',
      'Deployment pipelines',
    ],
    relatedProjectSlugs: ['enquiry-admin-operations'],
  },
  {
    id: 'ai-automation',
    code: 'LAYER-G',
    letter: 'G',
    title: 'AI & Automation',
    shortTitle: 'AI Engineering',
    capabilityLevel: 'Production Core',
    overview:
      'Deterministic application wrappers around language models—combining curated knowledge grounding with schema-validated outputs.',
    problemsSolved: [
      'Converting vague visitor enquiries into reviewable Zod-verified project briefs without hallucinated pricing',
      'Isolating Gemini credentials strictly behind rate-limited server endpoints with graceful offline fallbacks',
    ],
    practicalApplications: [
      'Server-side Gemini API consultant producing confirmed JSON briefs without client key exposure',
      'Prompt pipelines, RAG indexing concepts, and automated workflow orchestration',
    ],
    subtopics: [
      'LLM integration',
      'Prompt engineering',
      'Gemini API',
      'OpenAI API',
      'Retrieval-Augmented Generation',
      'Embeddings',
      'Vector databases',
      'AI agents',
      'Workflow automation',
      'Speech-to-text',
      'Document processing',
      'Structured AI outputs',
    ],
    relatedProjectSlugs: ['ai-discovery-brief-engine'],
  },
  {
    id: 'testing-qa',
    code: 'LAYER-H',
    letter: 'H',
    title: 'Testing & Quality Engineering',
    shortTitle: 'Testing & QA',
    capabilityLevel: 'Production Core',
    overview:
      'Automated quality gates pairing strict type-checking and linting with real database integration tests and browser verification.',
    problemsSolved: [
      'Catching RBAC regressions, broken routes, mobile overflow, and bundle regressions before any deployment',
      'Validating API persistence end-to-end against real MongoDB engines without mock drift',
    ],
    practicalApplications: [
      'Vitest + Supertest suites validating Mongoose CRUD, RBAC rules, and file-upload magic bytes',
      'Playwright end-to-end checks verifying responsive widths (375–1920px), zero console errors, and WCAG flows',
    ],
    subtopics: [
      'Unit testing',
      'Integration testing',
      'API testing',
      'Playwright',
      'Vitest',
      'Jest',
      'Debugging',
      'Code reviews',
      'Type checking',
      'Linting',
      'Performance testing',
      'Accessibility testing',
    ],
    relatedProjectSlugs: ['enquiry-admin-operations', 'browser-local-qr-studio'],
  },
  {
    id: 'system-design',
    code: 'LAYER-I',
    letter: 'I',
    title: 'System Design & Architecture',
    shortTitle: 'System Design',
    capabilityLevel: 'Applied Architecture',
    overview:
      'Choosing appropriate structural boundaries—from modular monorepos and adapters to asynchronous queues and caching.',
    problemsSolved: [
      'Balancing rapid single-team shipping with clean modular separation across shared, client, and server workspaces',
      'Ensuring browser-local tools work offline at zero server cost while transactional workflows persist cleanly',
    ],
    practicalApplications: [
      'Shared contract monorepo design eliminating frontend/backend validation drift',
      'Fail-safe enquiry persistence guarantees decoupled from outbound email/storage providers',
    ],
    subtopics: [
      'Monolithic architecture',
      'Modular monoliths',
      'Microservices',
      'Event-driven architecture',
      'Message queues',
      'Caching',
      'Scalability',
      'Load balancing',
      'Distributed systems',
      'High availability',
      'Fault tolerance',
      'Observability',
    ],
    relatedProjectSlugs: ['enquiry-admin-operations', 'browser-local-qr-studio'],
  },
  {
    id: 'product-engineering',
    code: 'LAYER-J',
    letter: 'J',
    title: 'Product Engineering',
    shortTitle: 'Product Design',
    capabilityLevel: 'Production Core',
    overview:
      'Bridging UX clarity, token-driven design systems, and iterative scoping workflows into measurable shipped interfaces.',
    problemsSolved: [
      'Replacing overwhelming static marketing copy with interactive scoping wizards, live search palettes, and self-contained tools',
      'Ensuring interactive 3D and scroll choreography stays crisp on desktop while gracefully simplifying on phones',
    ],
    practicalApplications: [
      'Tokenized Light & Dark systems aligned directly between Figma specifications and Tailwind v4',
      'Guided user flows, accessible form error patterns, and structured scoping experiences',
    ],
    subtopics: [
      'UI/UX',
      'Figma',
      'Design systems',
      'User research',
      'User journeys',
      'Wireframes',
      'Prototyping',
      'Interaction design',
      'Design handoff',
      'Product analytics',
    ],
    relatedProjectSlugs: ['browser-local-qr-studio', 'ai-discovery-brief-engine'],
  },
];
