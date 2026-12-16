import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(scriptDir, '..');
const outFile = path.join(serverDir, 'dist', 'vercel.bundle.mjs');
const dtsFile = path.join(serverDir, 'dist', 'vercel.bundle.d.mts');

await esbuild.build({
  entryPoints: [path.join(serverDir, 'src', 'vercel.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  external: ['mongodb-memory-server'],
  banner: {
    js: "import { createRequire as __bundleCreateRequire } from 'node:module'; const require = __bundleCreateRequire(import.meta.url);",
  },
  outfile: outFile,
});

await fs.writeFile(
  dtsFile,
  [
    "import type { IncomingMessage, ServerResponse } from 'node:http';",
    'declare function handler(req: IncomingMessage, res: ServerResponse): Promise<void>;',
    'export default handler;',
    '',
  ].join('\n'),
  'utf8'
);
