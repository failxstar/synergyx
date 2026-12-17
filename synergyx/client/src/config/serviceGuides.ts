import type { SITE_CONFIG } from './site';

type ServiceSlug = (typeof SITE_CONFIG.services)[number]['slug'];

interface ServiceGuide {
  title: string;
  questions: { question: string; answer: string }[];
  example: { to: string; label: string };
  brief: string;
}

// Keep the longer decision guides in the lazy service and case study routes.
export const serviceGuides = {
  'web-mobile-development': {
    title: 'Web & Mobile App Development',
    questions: [
      {
        question: 'Should we start with a web portal or a mobile app?',
        answer:
          'Consider a textile supplier in Tiruppur handling sample requests. If buyers only need to choose a fabric, specify quantities and check progress, a link to a mobile-friendly portal may be enough. If staff need to record stock without a connection and sync it later, compare the offline requirements before choosing an app.',
      },
      {
        question: 'What affects the cost of a first release?',
        answer:
          'Start with one request from submission to approval. A shared inbox with a status field is a smaller job than separate buyer accounts, approval limits and a live connection to an inventory system. Mark which steps must work on day one so you can compare proposals on the same basis.',
      },
      {
        question: 'What if the notification email never arrives?',
        answer:
          'On this site, the server saves each accepted enquiry before sending the notification. Staff can look up the reference number in the dashboard and update the status even if the email fails.',
      },
    ],
    example: {
      to: '/work/enquiry-admin-operations',
      label: 'See how our enquiry dashboard tracks requests',
    },
    brief: 'Describe one customer request, who approves it and which tools already hold the data.',
  },
  'ai-automation': {
    title: 'AI Automation & Assistants',
    questions: [
      {
        question: 'Which part of a quotation request should we automate?',
        answer:
          'Take a pump supplier in Coimbatore. A buyer may ask for a quote without specifying flow rate, head or quantity. An assistant can ask for those details and prepare a summary. A technical salesperson should confirm the model, price and delivery date before the buyer receives a quote.',
      },
      {
        question: 'When is a form better than an AI chatbot?',
        answer:
          'Use a form when everyone can answer the same short set of questions. A chatbot helps when customers describe a problem in their own words and the next question depends on what they say. Test both with a few anonymised enquiries, including one with missing information.',
      },
      {
        question: 'Who checks the brief before it becomes an enquiry?',
        answer:
          'Our assistant asks about your goal, budget and timeline. The application checks that the draft contains the required fields. You review the details and decide whether to submit it.',
      },
    ],
    example: {
      to: '/work/ai-discovery-brief-engine',
      label: 'See how our AI assistant prepares a project brief',
    },
    brief:
      'Share a typical question without customer details, the information needed to answer it and when a person should take over.',
  },
  'product-ui-ux-design': {
    title: 'Product & UI/UX Design',
    questions: [
      {
        question: 'How do we test a form in Tamil and English?',
        answer:
          'Prototype a complete task, such as requesting a callback. Use the approved wording in both languages and try it on a narrow phone. Check that vowel marks are visible, labels can wrap and an error explains how to fix the field without losing earlier answers.',
      },
      {
        question: 'What should the prototype show beyond the main screen?',
        answer:
          'Include the empty, invalid and completed states. In our QR tool, for example, clearing the input pauses the preview and disables downloads. Entering valid text restores the preview so you can check the result before saving it.',
      },
    ],
    example: {
      to: '/work/browser-local-qr-studio',
      label: 'Explore the QR preview and download flow',
    },
    brief:
      'Choose one task people struggle to finish. Include the devices, languages and errors the design needs to handle.',
  },
  'branding-identity': {
    title: 'Logo Design & Brand Identity',
    questions: [
      {
        question: 'Will the same logo work on a shopfront and a phone?',
        answer:
          'Test the mark at both sizes. A detailed wordmark may read well on a sign but lose its lettering in a browser tab. Keep a compact version for small spaces and check a single-colour version on invoices and packaging.',
      },
      {
        question: 'How should we choose colours for a bilingual launch?',
        answer:
          'Compare Tamil and English text against each proposed background at the actual reading size. Keep a high-contrast pair for small labels, links and QR codes. Before printing a code, scan a sample on the intended paper under ordinary lighting.',
      },
    ],
    example: { to: '/tools#qr-code-generator', label: 'Preview a QR code in your brand colours' },
    brief:
      'List where the identity will appear first, the smallest format and which versions of your business name are approved.',
  },
  'seo-growth': {
    title: 'Technical SEO Services',
    questions: [
      {
        question: 'Do we need a separate page for every city we serve?',
        answer:
          'Use one service page when the offer and delivery process are the same across the state. A city page is useful when it answers a different question, such as which appointments are available at a particular branch. Give visitors verified details they can act on.',
      },
      {
        question: 'Why is a page in the sitemap but missing from Google?',
        answer:
          'A sitemap helps Google find a URL. Use URL Inspection in Search Console to see whether Google has crawled it and which version it chose to index. Check the response status, indexing directives, canonical link and the content a visitor can read without JavaScript.',
      },
    ],
    example: { to: '/sitemap.xml', label: 'View the public URLs in our XML sitemap' },
    brief:
      'Send the page URL, the search you expected it to appear for and what changed recently on the site.',
  },
  'cloud-hosting': {
    title: 'Cloud Hosting & Web App Deployment',
    questions: [
      {
        question: 'What needs to move when we change website hosts?',
        answer:
          'List the domain records, public pages, API, database and email provider separately. A new website host may only need the web records changed. Check which records handle mail before changing DNS, and agree how to return to the previous release if a check fails.',
      },
      {
        question: 'Why test an enquiry after the homepage loads?',
        answer:
          'A working homepage only proves that the browser can load the site. Our enquiry form also needs permission to contact a separate API, which then writes to a database. A release check should follow a test request through to the staff dashboard.',
      },
    ],
    example: {
      to: '/work/enquiry-admin-operations',
      label: 'Follow an enquiry from the web form to the database',
    },
    brief:
      'Tell us where the site, API and database run today and which customer journeys must work immediately after launch.',
  },
  'network-infrastructure': {
    title: 'Web Application & API Security',
    questions: [
      {
        question: 'Who should be able to read customer enquiries?',
        answer:
          'List what a visitor, signed-in customer and staff member each need to do. A visitor can submit a request without being able to list other submissions. The server must check the permission on every protected request, even when the interface hides the action.',
      },
      {
        question: 'How do we check that permissions work?',
        answer:
          'Test the same action while signed out, signed in without the required role and signed in as an authorised administrator. On this site the dashboard API checks both the session and the admin role before returning enquiry records.',
      },
    ],
    example: {
      to: '/work/enquiry-admin-operations',
      label: 'See how our dashboard restricts access to enquiries',
    },
    brief:
      'List user roles and the actions each should be allowed to perform. Use example records and leave out credentials.',
  },
  'corporate-printing': {
    title: 'Brochure & Print Collateral Design',
    questions: [
      {
        question: 'What should go on a trade fair brochure?',
        answer:
          'Start with what the visitor needs to do next. For a product enquiry, include the model name, key specifications and a short contact link. If the brochure uses Tamil and English, proof both versions at the final size before approving the layout.',
      },
      {
        question: 'How do we check a QR code before a print run?',
        answer:
          'Use a stable page on a domain you control. Export the code as an SVG so it scales cleanly, leave clear space around it and scan a printed proof with more than one phone. Check that the destination opens without requiring a sign-in.',
      },
    ],
    example: {
      to: '/work/browser-local-qr-studio',
      label: 'See how our QR tool creates scalable SVG files',
    },
    brief:
      'Share the finished size, approved text, artwork formats and the printer’s requirements for margins and bleed.',
  },
} satisfies Record<ServiceSlug, ServiceGuide>;
