import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of ['index.html', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) {
  await cp(new URL(file, root), new URL(file, output));
}
for (const directory of ['ru/', 'en/', 'img/']) {
  await cp(new URL(directory, root), new URL(directory, output), { recursive: true });
}

const assets = new URL('assets/', output);
await mkdir(assets, { recursive: true });
await cp(new URL(import.meta.resolve('@vercel/analytics')), new URL('vercel-analytics.js', assets));
const analyticsConfig = JSON.stringify(process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG || '');
await writeFile(new URL('analytics.js', assets), `import { inject } from './vercel-analytics.js';

const localHosts = ['localhost', '127.0.0.1', '[::1]'];
if (!localHosts.includes(window.location.hostname)) {
  inject({ mode: 'production' }, ${analyticsConfig});
}
`);

async function addAnalytics(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) {
      await addAnalytics(path);
    } else if (entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      if (/<meta\b[^>]*http-equiv=["']refresh["']/i.test(html)) continue;
      await writeFile(path, html.replace('</head>', '<script type="module" src="/assets/analytics.js"></script>\n</head>'));
    }
  }
}
await addAnalytics(output);

console.log(`Static site built: ${fileURLToPath(output)}`);
