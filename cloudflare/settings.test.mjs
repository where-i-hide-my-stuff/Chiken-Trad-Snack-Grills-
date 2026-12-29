import assert from 'node:assert/strict';
import { test } from 'node:test';
import { problems, settings } from './settings.mjs';

const good = {
  DATABASE_URL: 'postgresql://user:hidden-word@db.example.com:5432/app?sslmode=verify-full',
  JWT_SECRET: 'x'.repeat(32),
  APP_ORIGIN: 'https://example.com',
  REQUIRE_EMAIL_VERIFICATION: 'false',
};

test('names every missing setting, and the address to type', () => {
  const text = problems({}, 'https://site.example.dev').join('\n');
  for (const word of ['DATABASE_URL', 'JWT_SECRET', 'APP_ORIGIN: https://site.example.dev', 'SMTP_URL'])
    assert.ok(text.includes(word), word);
});

test('accepts good settings, and never shows a value', () => {
  assert.deepEqual(problems(good, 'https://example.com'), []);
  const text = problems(
    { ...good, JWT_SECRET: 'short-one', ADMIN_PASSWORD: 'tiny-word' },
    'https://example.com',
  ).join();
  assert.ok(text.includes('JWT_SECRET') && text.includes('ADMIN_PASSWORD'));
  assert.doesNotMatch(text, /hidden-word|short-one|tiny-word/);
});

test('gives the site clean settings, and nothing else', () => {
  const values = settings({ ...good, APP_ORIGIN: 'https://example.com/', SITE: {}, OTHER: 'x' });
  assert.equal(values.APP_ORIGIN, 'https://example.com');
  assert.equal(values.TRUST_PROXY, '1');
  assert.ok(!('SITE' in values) && !('OTHER' in values));
});

test('removes sslrootcert=system from any place in the database address', () => {
  const clean = (query) => settings({ ...good, DATABASE_URL: `postgresql://db/app?${query}` }).DATABASE_URL;
  assert.equal(clean('sslmode=verify-full&sslrootcert=system'), 'postgresql://db/app?sslmode=verify-full');
  assert.equal(clean('sslrootcert=system&sslmode=verify-full'), 'postgresql://db/app?sslmode=verify-full');
  assert.equal(clean('sslrootcert=system'), 'postgresql://db/app');
});
