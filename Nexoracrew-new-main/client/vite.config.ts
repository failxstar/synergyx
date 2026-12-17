import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

const CANONICAL_ORIGIN = 'https://insyraa.com';

function publicOrigin(value: string | undefined) {
  const url = URL.parse(value?.trim() || CANONICAL_ORIGIN);
  // Old deployment settings can point at one of the site's redirect aliases.
  if (
    url?.href === 'https://www.insyraa.com/' ||
    url?.href === 'https://synergyx-client.vercel.app/'
  ) {
    return CANONICAL_ORIGIN;
  }
  if (
    !url ||
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.href !== `${url.origin}/` ||
    !url.hostname.includes('.') ||
    /(?:^|\.)(?:example\.(?:com|org|net)|localhost|local|invalid|test|example|vercel\.app|\d+)$/i.test(
      url.hostname
    )
  ) {
    throw new Error('Set VITE_SITE_URL to the confirmed HTTPS production origin without a path.');
  }
  return url.origin;
}

// Match Vercel cleanUrls and its custom 404 page during local production checks.
const previewPages: Plugin = {
  name: 'insyraa-static-preview',
  configurePreviewServer(server) {
    const dist = path.resolve(import.meta.dirname, 'dist');
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url || '/', 'http://localhost');
      if (
        /^\/(?:api|assets)(?:\/|$)/.test(url.pathname) ||
        (path.extname(url.pathname) && !url.pathname.endsWith('.html'))
      )
        return next();
      const route =
        url.pathname
          .replace(/\/+$/, '')
          .replace(/\.html$/, '')
          .replace(/^\/index$/, '') || '/';
      if (route !== url.pathname) {
        res.writeHead(308, { Location: route + url.search });
        return res.end();
      }
      const file = path.join(dist, `${route === '/' ? 'index' : route}.html`);
      const found = route !== '/404' && fs.existsSync(file);
      res.writeHead(found ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(found ? file : path.join(dist, '404.html')).pipe(res);
    });
  },
};

export default defineConfig(({ mode }) => {
  const envDir = path.resolve(import.meta.dirname, '..');
  const env = loadEnv(mode, envDir, 'VITE_');
  const siteUrl = publicOrigin(env.VITE_SITE_URL);
  const preview = process.env.VERCEL_ENV === 'preview' || env.VITE_NOINDEX === 'true';
  const proxy = {
    '/api': { target: env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000', changeOrigin: true },
  };
  return {
    envDir,
    // Public pages have their own HTML. Unknown files should never return the home page.
    appType: mode === 'production' ? 'mpa' : 'spa',
    define: {
      'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl),
      'import.meta.env.VITE_NOINDEX': JSON.stringify(String(preview)),
    },
    plugins: [react(), tailwindcss(), previewPages],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    server: { port: 3000, host: '0.0.0.0', proxy },
    preview: { port: 4173, host: '127.0.0.1', proxy },
    build: { sourcemap: false },
  };
});
