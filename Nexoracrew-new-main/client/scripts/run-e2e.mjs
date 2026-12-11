import { spawn } from 'node:child_process';
import path from 'node:path';

const clientDir = path.resolve(import.meta.dirname, '..');
const rootDir = path.resolve(clientDir, '..');
const serverDir = path.join(rootDir, 'server');
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const pwBin = path.join(rootDir, 'node_modules', '@playwright', 'test', 'cli.js');

const API_PORT = 5299;
const WEB_PORT = 4299;

const cleanEnv = { ...process.env };
delete cleanEnv.HTTP_PROXY;
delete cleanEnv.HTTPS_PROXY;
delete cleanEnv.http_proxy;
delete cleanEnv.https_proxy;
cleanEnv.NO_PROXY = '127.0.0.1,localhost';

async function waitForUrl(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const serverProc = spawn(process.execPath, ['dist/index.js'], {
  cwd: serverDir,
  stdio: 'inherit',
  env: {
    ...cleanEnv,
    NODE_ENV: 'development',
    PORT: String(API_PORT),
    USE_IN_MEMORY_DB: 'true',
    CORS_ORIGINS: `http://127.0.0.1:${WEB_PORT},http://localhost:${WEB_PORT}`,
    ADMIN_SEED_EMAIL: 'admin@nexoracrew.test',
    ADMIN_SEED_PASSWORD: 'NexoraTestPass!2026',
  },
});

const webProc = spawn(
  process.execPath,
  [viteBin, 'preview', '--port', String(WEB_PORT), '--host', '127.0.0.1'],
  {
    cwd: clientDir,
    stdio: 'inherit',
    env: {
      ...cleanEnv,
      VITE_API_PROXY_TARGET: `http://127.0.0.1:${API_PORT}`,
    },
  }
);

function cleanup() {
  try {
    serverProc.kill();
  } catch {
    // ignore
  }
  try {
    webProc.kill();
  } catch {
    // ignore
  }
}

process.on('SIGINT', () => {
  cleanup();
  process.exit(130);
});

try {
  await waitForUrl(`http://127.0.0.1:${API_PORT}/api/health`);
  await waitForUrl(`http://127.0.0.1:${WEB_PORT}/`);

  const exitCode = await new Promise((resolve) => {
    const pwProc = spawn(process.execPath, [pwBin, 'test'], {
      cwd: clientDir,
      stdio: 'inherit',
      env: {
        ...cleanEnv,
        E2E_BASE_URL: `http://127.0.0.1:${WEB_PORT}`,
        E2E_API_URL: `http://127.0.0.1:${API_PORT}`,
      },
    });
    pwProc.on('close', (code) => resolve(code ?? 1));
  });

  cleanup();
  process.exit(exitCode);
} catch (err) {
  console.error(err);
  cleanup();
  process.exit(1);
}
