#!/usr/bin/env node
'use strict';
/* Zero-dependency static file server for the Aushadhi PWA shell and demo.
 * Usage: node scripts/serve.js [port]   (or PORT=8000 node scripts/serve.js)
 * Binds 0.0.0.0 so it works in containers and preview environments.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const port = Number(process.argv[2] || process.env.PORT || 8000);
const host = process.env.HOST || '0.0.0.0';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.zip': 'application/zip'
};

// Only the app shell is served; server-side sources, env files and git data stay private.
const allowed = new Set([
  'index.html', 'app.js', 'auth.js', 'styles.css', 'auth.css', 'sw.js',
  'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'
]);

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end('Method not allowed');
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400); return res.end('Bad request');
  }
  if (pathname === '/') pathname = '/index.html';
  const rel = pathname.replace(/^\/+/, '');
  // Serve the shell and the docs from docs/; never expose other files.
  let filePath = null;
  if (allowed.has(rel)) filePath = path.join(root, rel);
  else if (rel.startsWith('docs/') && /^docs\/[A-Za-z0-9._-]+\.(md|pdf)$/.test(rel)) filePath = path.join(root, rel);
  if (!filePath || !filePath.startsWith(root + path.sep)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
    const type = types[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': data.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    if (req.method === 'HEAD') return res.end();
    res.end(data);
  });
});

server.listen(port, host, () => {
  console.log(`Aushadhi demo served at http://localhost:${port} (bound ${host}:${port})`);
  console.log('This is the static PWA demo mode. For accounts/PostgreSQL use: docker compose up --build -d');
});
