import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

const PUBLIC_STATIC_ROUTES = [
  '/',
  '/services',
  '/services/web-mobile-development',
  '/services/ai-automation',
  '/services/product-ui-ux-design',
  '/services/branding-identity',
  '/services/seo-growth',
  '/services/cloud-hosting',
  '/services/network-infrastructure',
  '/services/corporate-printing',
  '/work',
  '/work/ai-discovery-brief-engine',
  '/work/enquiry-admin-operations',
  '/work/browser-local-qr-studio',
  '/expertise',
  '/process',
  '/about',
  '/tools',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
];

const seoAssetsPlugin = (siteUrl: string): Plugin => ({
  name: 'insyraa-seo-assets',
  closeBundle() {
    const outDir = path.resolve(import.meta.dirname, 'dist');
    if (!fs.existsSync(outDir)) return;

    const cleanBase = siteUrl.replace(/\/+$/, '');
    const today = new Date().toISOString().split('T')[0];

    const urlEntries = PUBLIC_STATIC_ROUTES.map(
      (route) =>
        `  <url>\n    <loc>${cleanBase}${route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${route === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
    ).join('\n');

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;

    const robots = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /portal',
      'Disallow: /dev/system',
      '',
      '# AI Answer & Search Crawlers',
      'User-agent: GPTBot',
      'Allow: /',
      'User-agent: OAI-SearchBot',
      'Allow: /',
      'User-agent: ChatGPT-User',
      'Allow: /',
      'User-agent: ClaudeBot',
      'Allow: /',
      'User-agent: PerplexityBot',
      'Allow: /',
      'User-agent: Google-Extended',
      'Allow: /',
      'User-agent: Applebot',
      'Allow: /',
      '',
      `Sitemap: ${cleanBase}/sitemap.xml`,
      '',
    ].join('\n');

    const llmsTxt = [
      '# INSYRAA',
      '',
      '> INSYRAA is an independent technology company building intelligent software, AI-powered products and scalable digital systems.',
      '',
      '## Key Facts',
      '- Company: INSYRAA',
      '- Founded: 25 Sep 2025',
      '- Contact Email: sivag20060525@gmail.com',
      '- Contact Phone: 7092104410',
      '- Process: Discover -> Strategise -> Design -> Engineer -> Launch & Evolve',
      '- Browser-Local Utility: QR Code Generator (PNG and SVG export) at /tools',
      '- Project Scoping: Direct Brief & Guided 4-Step Wizard at /contact',
      '',
      '## Core Service Modules',
      `- [Web & Mobile Development](${cleanBase}/services/web-mobile-development): React, TypeScript, Node.js, MongoDB, PostgreSQL`,
      `- [AI Automation & Assistants](${cleanBase}/services/ai-automation): Google Gemini, OpenAI API, Python, Node.js, Zod`,
      `- [Product & UI/UX Design](${cleanBase}/services/product-ui-ux-design): Figma, Tailwind CSS, Three.js / R3F, Motion`,
      `- [Branding & Visual Identity](${cleanBase}/services/branding-identity): Figma, Adobe Creative Suite, Motion Graphics`,
      `- [SEO & Digital Growth](${cleanBase}/services/seo-growth): Technical SEO, JSON-LD, Lighthouse, Analytics`,
      `- [Cloud & Hosting Architecture](${cleanBase}/services/cloud-hosting): Vercel, Node.js, MongoDB Atlas, Cloudflare`,
      `- [Security Engineering & Hardening](${cleanBase}/services/network-infrastructure): Express Security, Helmet, JWT Cookies, Zod Validation`,
      `- [Digital Product Collateral & Print Media](${cleanBase}/services/corporate-printing): Adobe Illustrator, InDesign, Figma, Print Prepress`,
      '',
      '## Platform Systems',
      `- [INSYRAA AI Discovery & Brief Engine](${cleanBase}/work/ai-discovery-brief-engine): Grounded AI scoping assistant extracting confirmed Zod project briefs.`,
      `- [Enquiry & Operations Control Platform](${cleanBase}/work/enquiry-admin-operations): Full-stack intake, MongoDB persistence, and RBAC triage dashboard.`,
      `- [Browser-Local QR Code Utility](${cleanBase}/work/browser-local-qr-studio): Zero-network QR encoder with PNG and SVG export.`,
      '',
      '## Pages',
      `- [Home](${cleanBase}/)`,
      `- [Services](${cleanBase}/services)`,
      `- [Work](${cleanBase}/work)`,
      `- [Technical Expertise](${cleanBase}/expertise)`,
      `- [Process](${cleanBase}/process)`,
      `- [About](${cleanBase}/about)`,
      `- [QR Code Generator](${cleanBase}/tools)`,
      `- [FAQ](${cleanBase}/faq)`,
      `- [Contact](${cleanBase}/contact)`,
      `- [Full Summary](${cleanBase}/llms-full.txt)`,
      `- [Sitemap](${cleanBase}/sitemap.xml)`,
      '',
    ].join('\n');

    const llmsFullTxt = [
      llmsTxt,
      '## Frequently Asked Questions',
      '- What does INSYRAA engineer? Full-stack web/mobile software, server-proxied AI automation, UI/UX design systems, API architectures, security hardening, and technical SEO foundations.',
      '- How do teams start a project? Submit a brief or launch the Guided 4-Step Scope Wizard on /contact, or consult the INSYRAA AI Consultant.',
      '- Does the QR tool send data to a server? No. The QR Code Generator under /tools executes strictly inside browser memory.',
      '',
    ].join('\n');

    fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap, 'utf8');
    fs.writeFileSync(path.join(outDir, 'robots.txt'), robots, 'utf8');
    fs.writeFileSync(path.join(outDir, 'llms.txt'), llmsTxt, 'utf8');
    fs.writeFileSync(path.join(outDir, 'llms-full.txt'), llmsFullTxt, 'utf8');
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(import.meta.dirname, '..'), '');
  const siteUrl = env.VITE_SITE_URL || 'https://insyraa.example.com';
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000';

  return {
    plugins: [react(), tailwindcss(), seoAssetsPlugin(siteUrl)],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, 'src'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      },
    },
    preview: {
      port: 4173,
      host: '127.0.0.1',
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
