import { afterEach, expect, test, vi } from 'vitest';
import { api, signedOut } from './api';
import { arabic } from './errors';

const reply = (status: number, body: object) =>
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(body), { status }));

afterEach(() => vi.unstubAllGlobals());

test('shows every input error in Arabic, and each one once', async () => {
  reply(400, { message: 'Invalid input', errors: ['email must be an email', 'Wrong code', 'Wrong code'] });
  await expect(api('items')).rejects.toThrow('الإيميل مش مكتوب صح. متلاً: name@example.com الرمز غلط.');
});

test('an unknown message never shows English to a customer', () => {
  expect(arabic('Something unexpected')).not.toMatch(/[a-z]/i);
  // Not a name every object has
  expect(arabic('constructor')).not.toMatch(/[a-z]/i);
});

test('an expired session is announced, a wrong password is not', async () => {
  const page = new EventTarget();
  const heard = vi.fn();
  page.addEventListener(signedOut, heard);
  vi.stubGlobal('window', page);
  reply(401, { message: 'Unauthorized' });
  await expect(api('auth/login', 'POST', {})).rejects.toThrow();
  expect(heard).not.toHaveBeenCalled();
  await expect(api('orders')).rejects.toThrow();
  expect(heard).toHaveBeenCalledOnce();
});

test('a lost connection gives a clear message', async () => {
  vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('offline')));
  await expect(api('items')).rejects.toThrow('ما قدرنا نوصل للموقع');
});
