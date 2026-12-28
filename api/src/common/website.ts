import express from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const TEXT = new Set(['.css', '.html', '.js', '.json', '.map', '.svg', '.txt', '.webmanifest', '.xml']);
// Vite puts a hash in the names of the files in assets/, so their content never changes
const cacheFor = (path: string) => (path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache');

/** Serves the built frontend. Text files are compressed once, when the server starts. */
export function serveWebsite(app: { use(handler: RequestHandler): unknown }, dist: string) {
  const files = new Map(
    readdirSync(dist, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && TEXT.has(extname(entry.name)))
      .map((entry) => {
        const file = join(entry.parentPath, entry.name);
        const plain = readFileSync(file);
        const path = '/' + relative(dist, file).split(sep).join('/');
        return [path, { plain, br: brotliCompressSync(plain), gzip: gzipSync(plain) }] as const;
      }),
  );

  function send(req: Request, res: Response, path: string) {
    const file = files.get(path)!;
    const encoding = req.acceptsEncodings('br') ? 'br' : req.acceptsEncodings('gzip') ? 'gzip' : null;
    res.type(extname(path));
    res.set('Cache-Control', cacheFor(path));
    res.vary('Accept-Encoding');
    if (encoding) res.set('Content-Encoding', encoding);
    // send() adds an ETag, answers 304 when it matches, and sends no body for HEAD
    res.send(encoding ? file[encoding] : file.plain);
  }

  app.use((req: Request, res: Response, next: NextFunction) => {
    const path = req.path === '/' ? '/index.html' : req.path;
    if ((req.method !== 'GET' && req.method !== 'HEAD') || !files.has(path)) return next();
    send(req, res, path);
  });
  // Pictures and fonts are compressed already
  app.use(express.static(dist, { setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache') }));
  // Every other page address gets index.html
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' || /^\/api(\/|$)/i.test(req.path) || !req.accepts('html')) return next();
    if (!files.has('/index.html')) return next();
    send(req, res, '/index.html');
  });
}
