import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const imageRoot = resolve(root, 'img');
const pageRoutes = new Map([['/ru', 'ru/index.html'], ['/eu', 'eu/index.html'], ['/eu/start', 'eu/start/index.html']]);
const publicFiles = new Set(['index.html', ...pageRoutes.values(), 'eu/site.js', 'eu/content.en.json', 'eu/content.ru.json', 'eu/start/site.css', 'eu/start/site.js', 'eu/start/Slow_Shine_Where_to_start_EN.pdf', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png']);
const startAssetRoot = resolve(root, 'eu/start/assets');
const publicFilePaths = new Set([...publicFiles].map(file => resolve(root, file)));
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon'
};

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end('Method not allowed');
    return;
  }

  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const redirectPath = pathname === '/' ? '/ru'
      : /^\/en\/?$/.test(pathname) ? '/eu'
      : /^\/(ru|eu|eu\/start)\/$/.test(pathname) ? pathname.slice(0, -1) : null;
    if (redirectPath) {
      response.writeHead(308, { Location: redirectPath + url.search });
      response.end();
      return;
    }

    const relativePath = pageRoutes.get(pathname) || pathname.slice(1);
    if (!publicFiles.has(relativePath) && !relativePath.startsWith('img/') && !relativePath.startsWith('eu/start/assets/')) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    const path = await realpath(resolve(root, relativePath));
    if (!publicFilePaths.has(path) && !path.startsWith(imageRoot + sep) && !path.startsWith(startAssetRoot + sep)) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    const info = await stat(path);
    if (!info.isFile()) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    const body = await readFile(path);
    response.writeHead(200, {
      'Content-Type': types[extname(path).toLowerCase()] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    const status = error instanceof URIError ? 400 : 404;
    response.writeHead(status);
    response.end(status === 400 ? 'Bad request' : 'Not found');
  }
});

server.on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Slow Shine: http://${host}:${server.address().port}`);
});
