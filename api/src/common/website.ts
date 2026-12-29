import express from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const TEXT = new Set(['.css', '.html', '.js', '.json', '.map', '.svg', '.txt', '.webmanifest', '.xml']);
// Vite puts a hash in the names of the files in assets/, so their content never changes
const cacheFor = (path: string) => (path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache');

type Text = { plain: Buffer; br: Buffer; gzip: Buffer };

/** The page of one address: the tags for its <head>, and 404 for an address that does not exist */
export type Page = { status: number; head: string };
export type Pages = {
  page(path: string): Promise<Page>;
  sitemap(): Promise<string>;
  robots(): string;
};

/** Serves the built frontend. Files are compressed once, when the server starts. */
export function serveWebsite(app: { use(handler: RequestHandler): unknown }, dist: string, pages?: Pages) {
  const files = new Map<string, Text>(
    readdirSync(dist, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && TEXT.has(extname(entry.name)))
      .map((entry) => {
        const file = join(entry.parentPath, entry.name);
        const plain = readFileSync(file);
        const path = '/' + relative(dist, file).split(sep).join('/');
        return [path, { plain, br: brotliCompressSync(plain), gzip: gzipSync(plain) }] as const;
      }),
  );
  const index = files.get('/index.html')?.plain.toString('utf8');

  function send(req: Request, res: Response, path: string, text: Text) {
    const encoding = req.acceptsEncodings('br') ? 'br' : req.acceptsEncodings('gzip') ? 'gzip' : null;
    res.type(extname(path));
    res.set('Cache-Control', cacheFor(path));
    res.vary('Accept-Encoding');
    if (encoding) res.set('Content-Encoding', encoding);
    // send() adds an ETag, answers 304 when it matches, and sends no body for HEAD
    res.send(encoding ? text[encoding] : text.plain);
  }

  // Made for each request, so the compression is a quick one
  function sendMade(req: Request, res: Response, path: string, text: string) {
    const plain = Buffer.from(text);
    const params = { [constants.BROTLI_PARAM_QUALITY]: 4 };
    send(req, res, path, { plain, br: brotliCompressSync(plain, { params }), gzip: gzipSync(plain) });
  }

  async function sendPage(req: Request, res: Response, path: string) {
    const page = pages ? await pages.page(path) : { status: 200, head: '' };
    res.status(page.status);
    // A function, because $ has a meaning in replacement text
    sendMade(req, res, '/index.html', page.head ? index!.replace(/<title>.*?<\/title>/s, () => page.head) : index!);
  }

  app.use(async (req: Request, res: Response, next: NextFunction) => {
    const { method, path } = req;
    if (method !== 'GET' && method !== 'HEAD') return next();
    if (pages && path === '/robots.txt') return sendMade(req, res, path, pages.robots());
    if (pages && path === '/sitemap.xml') return sendMade(req, res, path, await pages.sitemap());
    if (path === '/index.html' && index) return sendPage(req, res, '/');
    const file = files.get(path);
    if (!file) return next();
    send(req, res, path, file);
  });
  // Pictures and fonts are compressed already. index: false, because "/" needs its own tags
  const setHeaders = (res: Response, file: string) =>
    res.setHeader('Cache-Control', cacheFor('/' + relative(dist, file).split(sep).join('/')));
  app.use(express.static(dist, { index: false, setHeaders }));

  // Every other page address gets index.html, with the tags of that page
  app.use((req: Request, res: Response, next: NextFunction) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || !index) return next();
    // An API address or a missing file is not a page
    if (/^\/api(\/|$)/i.test(req.path) || /\.[a-z0-9]+$/i.test(req.path) || !req.accepts('html')) return next();
    return sendPage(req, res, req.path);
  });
}
