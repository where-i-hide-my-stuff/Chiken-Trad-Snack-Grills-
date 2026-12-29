// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { open } from './testing';

const online = vi.fn();
beforeEach(() => {
  vi.stubEnv('MODE', 'static');
  vi.stubGlobal('fetch', online);
  vi.stubGlobal('scrollTo', () => {});
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  localStorage.clear();
});

test('the test version adds up the real menu without a server, and the cart writes the WhatsApp message', async () => {
  open('/menu');
  fireEvent.click(await screen.findByRole('button', { name: /ضيف فروج عالفحم/ }));
  expect(screen.queryByText('سفن أب')).toBeNull();
  cleanup();
  open('/cart');
  const send = await screen.findByRole('link', { name: /واتساب/ });
  const link = new URL(send.getAttribute('href')!);
  expect(link.origin + link.pathname).toBe('https://wa.me/96170769793');
  expect(link.searchParams.get('text')).toBe(
    'مرحبا تشكن طراد، بدي أطلب:\n1 × فروج عالفحم: 1,100,000 ل.ل\nالمجموع بلا توصيل: 1,100,000 ل.ل',
  );
  expect(document.querySelector('.ticket .total strong')?.textContent).toBe('1,100,000 ل.ل');
  expect(document.querySelector('.ticket a[href^="tel:"]')).toBeNull();
  expect(screen.queryByRole('button', { name: /كمّل/ })).toBeNull();
  expect(online).not.toHaveBeenCalled();
});

test('the test version has no form and no links to pages that need the server', async () => {
  open('/contact');
  await screen.findByRole('heading', { level: 1 });
  expect(document.querySelector('form')).toBeNull();
  expect(document.querySelector('a[href="/account"], a[href^="/staff"]')).toBeNull();
});
