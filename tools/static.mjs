// Small static file server for the project folder, shared by serve.mjs and check.mjs.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

/** Start serving on the port (0 = any free port); resolves to { url, close }. */
export function serve(port = 0) {
  const server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const file = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
    const hidden = /^\.[^/\\]*([/\\]|$)/.test(path.relative(ROOT, file));          // .git, .claude
    if (hidden || !(file + path.sep).startsWith(ROOT + path.sep) || !fs.existsSync(file)) { res.writeHead(404); res.end('Not found'); return; }
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': /^(text|application\/json)/.test(type) ? `${type}; charset=utf-8` : type, 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok, fail) => {
    server.on('error', fail);
    server.listen(port, () => ok({ url: `http://localhost:${server.address().port}/`, close: () => server.close() }));
  });
}
