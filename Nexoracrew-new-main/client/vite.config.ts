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
  '/work/jj-canteen-portal',
  '/work/payslip-system',
  '/work/techfest-visual-identity',
  '/process',
  '/about',
  '/team',
  '/community',
  '/careers',
  '/tools',
  '/estimator',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
];

const seoAssetsPlugin = (siteUrl: string): Plugin => ({
  name: 'synergyx-seo-assets',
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
      '# SynergyX',
      '',
      '> SynergyX is an MSME-registered digital innovation studio incubated at JJ College of Engineering and Technology in Trichy, Tamil Nadu (founded 25 Sep 2025).',
      '',
      '## Key Facts',
      '- Studio: SynergyX (SYNERGYX)',
      '- Location: JJ College of Engineering and Technology, Trichy, Tamil Nadu, India',
      '- Contact Email: sivag20060525@gmail.com',
      '- Contact Phone: 7092104410',
      '- Process: Discover -> Strategise -> Design -> Engineer -> Launch & Evolve',
      '- Indicative Project Estimator: Available at /estimator (non-binding range)',
      '- Browser-Only Developer Tools: QR Code Generator, Password Strength Checker, JSON Formatter, and HTML SEO Audit at /tools',
      '',
      '## Core Service Modules',
      `- [Web & Mobile Development](${cleanBase}/services/web-mobile-development): React, TypeScript, Node.js, MongoDB, Firebase, Flutter`,
      `- [AI Automation & Assistants](${cleanBase}/services/ai-automation): Google Gemini, OpenAI, Python, Node.js, Zod`,
      `- [Product & UI/UX Design](${cleanBase}/services/product-ui-ux-design): Figma, Spline, Tailwind CSS, Motion`,
      `- [Branding & Visual Identity](${cleanBase}/services/branding-identity): Adobe Creative Suite, Figma, Motion Graphics`,
      `- [SEO & Digital Growth](${cleanBase}/services/seo-growth): Technical SEO, Analytics Suite, JSON-LD, Lighthouse`,
      `- [Cloud & Hosting Architecture](${cleanBase}/services/cloud-hosting): Vercel, Node.js, MongoDB Atlas, Cloudflare`,
      `- [Network & Security Hardening](${cleanBase}/services/network-infrastructure): Express Security, Helmet, LAN Architecture, TLS`,
      `- [Corporate & Event Print Media](${cleanBase}/services/corporate-printing): Adobe Illustrator, InDesign, Print Prepress`,
      '',
      '## Documented Case Studies',
      `- [JJ Canteen Portal](${cleanBase}/work/jj-canteen-portal): Campus ordering platform reported to reduce queue wait times by 40%.`,
      `- [Faculty Payslip System](${cleanBase}/work/payslip-system): Authenticated payroll PDF distribution for 500+ faculty members.`,
      `- [TechFest 2025 Visual Identity](${cleanBase}/work/techfest-visual-identity): Digital, 3D motion, and print event identity.`,
      '',
      '## Pages',
      `- [Home](${cleanBase}/)`,
      `- [FAQ](${cleanBase}/faq)`,
      `- [Work](${cleanBase}/work)`,
      `- [Process](${cleanBase}/process)`,
      `- [About](${cleanBase}/about)`,
      `- [Careers](${cleanBase}/careers)`,
      `- [Tools](${cleanBase}/tools)`,
      `- [Estimator](${cleanBase}/estimator)`,
      `- [Contact](${cleanBase}/contact)`,
      `- [Full Summary](${cleanBase}/llms-full.txt)`,
      `- [Sitemap](${cleanBase}/sitemap.xml)`,
      '',
    ].join('\n');

    const llmsFullTxt = [
      llmsTxt,
      '## Frequently Asked Questions',
      '- What does SynergyX engineer? Full-stack web/mobile software, server-proxied AI automation, UI/UX design systems, brand identity, technical SEO, cloud deployments, security hardening, and print media.',
      '- How are project costs estimated? Visit /estimator for a transparent non-binding estimate, or submit/use the Guided Scope Wizard on /contact for a formal quotation.',
      '- Do /tools inputs leave the browser? No. All four developer tools run locally inside browser memory.',
      '- Where do student internships apply? View tracks and apply at /careers (3 to 6 months, hybrid supported, MSME-verified).',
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
  const siteUrl = env.VITE_SITE_URL || 'https://synergyx.example.com';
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
