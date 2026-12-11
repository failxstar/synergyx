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
  '/privacy',
  '/terms',
];

const seoAssetsPlugin = (siteUrl: string): Plugin => ({
  name: 'nexora-seo-assets',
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
      `Sitemap: ${cleanBase}/sitemap.xml`,
      '',
    ].join('\n');

    fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap, 'utf8');
    fs.writeFileSync(path.join(outDir, 'robots.txt'), robots, 'utf8');
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(import.meta.dirname, '..'), '');
  const siteUrl = env.VITE_SITE_URL || 'https://nexoracrew.example.com';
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
