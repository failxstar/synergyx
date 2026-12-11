import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';

const clientDir = path.resolve(import.meta.dirname, '..');
const rootDir = path.resolve(clientDir, '..');
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const chromePath = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const WEB_PORT = 4399;
const DEBUG_PORT = 9229;

const cleanEnv = { ...process.env };
delete cleanEnv.HTTP_PROXY;
delete cleanEnv.HTTPS_PROXY;
delete cleanEnv.http_proxy;
delete cleanEnv.https_proxy;
cleanEnv.NO_PROXY = '127.0.0.1,localhost';
delete process.env.HTTP_PROXY;
delete process.env.HTTPS_PROXY;
delete process.env.http_proxy;
delete process.env.https_proxy;
process.env.NO_PROXY = '127.0.0.1,localhost';

async function waitForUrl(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const webProc = spawn(
  process.execPath,
  [viteBin, 'preview', '--port', String(WEB_PORT), '--host', '127.0.0.1', '--strictPort'],
  { cwd: clientDir, stdio: ['ignore', 'inherit', 'inherit'], env: cleanEnv }
);

const userDataDir = path.join(clientDir, '.lh-profile');
fs.mkdirSync(userDataDir, { recursive: true });

const chromeProc = spawn(
  chromePath,
  [
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--proxy-bypass-list=<-loopback>',
  ],
  { stdio: 'ignore', env: cleanEnv }
);

function cleanup() {
  try {
    webProc.kill();
  } catch {
    // ignore
  }
  try {
    chromeProc.kill();
  } catch {
    // ignore
  }
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

try {
  await waitForUrl(`http://127.0.0.1:${WEB_PORT}/`);
  await waitForUrl(`http://127.0.0.1:${DEBUG_PORT}/json/version`);

  const targets = [
    `http://127.0.0.1:${WEB_PORT}/`,
    `http://127.0.0.1:${WEB_PORT}/services/web-mobile-development`,
  ];

  for (const targetUrl of targets) {
    const result = await lighthouse(targetUrl, {
      port: DEBUG_PORT,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      formFactor: 'mobile',
      screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
    });

    if (!result) throw new Error(`No Lighthouse result for ${targetUrl}`);
    const cats = result.lhr.categories;
    const lcpMs = result.lhr.audits['largest-contentful-paint']?.numericValue;
    const cls = result.lhr.audits['cumulative-layout-shift']?.numericValue;

    console.log(`\n=== Lighthouse Mobile: ${targetUrl} ===`);
    console.log({
      performance: Math.round((cats.performance?.score ?? 0) * 100),
      accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round((cats['best-practices']?.score ?? 0) * 100),
      seo: Math.round((cats.seo?.score ?? 0) * 100),
      lcpMs: lcpMs ? Math.round(lcpMs) : null,
      cls: cls !== undefined ? Number(cls.toFixed(4)) : null,
    });

    // Print any failed/low audits for diagnostics
    for (const [catId, cat] of Object.entries(cats)) {
      if ((cat.score ?? 1) < 0.95) {
        const failed = cat.auditRefs
          .map((ref) => ({ id: ref.id, audit: result.lhr.audits[ref.id] }))
          .filter((x) => x.audit && x.audit.score !== null && x.audit.score < 0.9)
          .slice(0, 5)
          .map((x) => `${x.id} (${x.audit?.score}): ${x.audit?.title}`);
        if (failed.length > 0) {
          console.log(`  [${catId} opportunities]:`, failed);
        }
      }
    }
  }
} finally {
  cleanup();
}
