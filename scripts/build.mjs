import { cp, mkdir, rm } from 'node:fs/promises';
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

console.log(`Static site built: ${fileURLToPath(output)}`);
