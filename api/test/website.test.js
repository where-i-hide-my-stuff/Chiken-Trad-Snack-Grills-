// Needs no database
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const express = require('express');
const { serveWebsite } = require('../dist/common/website');

const script = 'console.log(1);'.repeat(100);
let dist, server, url;

before(async () => {
  dist = mkdtempSync(join(tmpdir(), 'web-'));
  mkdirSync(join(dist, 'assets'));
  writeFileSync(join(dist, 'index.html'), '<!doctype html><title>t</title>');
  writeFileSync(join(dist, 'assets/app-abc123.js'), script);
  const app = express();
  serveWebsite(app, dist, {
    page: async (path) =>
      path === '/gone'
        ? { status: 404, head: '<title>gone</title>' }
        : { status: 200, head: `<title>t $& ${path}</title>` },
    sitemap: async () => '<urlset></urlset>',
    robots: () => 'User-agent: *',
  });
  await new Promise((done) => (server = app.listen(0, '127.0.0.1', done)));
  url = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  rmSync(dist, { recursive: true });
});

test('hashed files are compressed and kept for a year', async () => {
  for (const encoding of ['br', 'gzip']) {
    const res = await fetch(`${url}/assets/app-abc123.js`, { headers: { 'Accept-Encoding': encoding } });
    assert.equal(res.headers.get('content-encoding'), encoding);
    assert.match(res.headers.get('cache-control'), /max-age=31536000, immutable/);
    assert.match(res.headers.get('content-type'), /javascript/);
    assert.equal(await res.text(), script);
  }
});

test('index.html is always checked again, on any page address', async () => {
  for (const path of ['/', '/index.html', '/some/page']) {
    const res = await fetch(url + path, { headers: { Accept: 'text/html' } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-cache');
    assert.match(await res.text(), /<title>t \$& \/.*<\/title>/);
  }
});

test('an unknown page answers 404 with a page, and a missing file without one', async () => {
  const headers = { Accept: 'text/html' };
  const gone = await fetch(`${url}/gone`, { headers });
  assert.equal(gone.status, 404);
  assert.match(await gone.text(), /<title>gone/);
  const file = await fetch(`${url}/assets/old-123.js`, { headers: { Accept: '*/*' } });
  assert.equal(file.status, 404);
  assert.doesNotMatch(await file.text(), /<title>gone/);
  assert.match(await (await fetch(`${url}/sitemap.xml`)).text(), /urlset/);
  assert.match(await (await fetch(`${url}/robots.txt`)).text(), /User-agent/);
});

test('a missing API address is not answered with the page', async () => {
  assert.equal((await fetch(`${url}/api/nothing`, { headers: { Accept: 'text/html' } })).status, 404);
});
