import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { App } from './App';
import type { Item, Order, Shop } from './menu';

// Shared by the tests of the screens: a pretend server and a few things to sell
export const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });

export const item = (id: number, name: string, more: Partial<Item> = {}): Item => ({
  id,
  name,
  size: null,
  description: null,
  category: 'CHICKEN',
  priceCents: 90_000_000,
  hidden: false,
  featured: false,
  version: 0,
  imageVersion: null,
  ...more,
});
export const shop: Shop = {
  usdRate: null,
  opensAt: 8,
  closesAt: 24,
  whatsappMaarakeh: null,
  whatsappAbbasiyeh: null,
  areas: [{ id: 5, name: 'الحارة', feeCents: 5_000_000 }],
  open: true,
};
export const order: Order = {
  id: 7,
  status: 'NEW',
  totalCents: 95_000_000,
  deliveryFeeCents: 5_000_000,
  lines: [{ id: 1, name: 'فروج', quantity: 1, priceCents: 90_000_000 }],
  fulfilment: 'DELIVERY',
  branch: null,
  paymentMethod: 'CASH',
  paymentReference: null,
  currency: 'LBP',
  usdRate: null,
  totalUsdCents: null,
  customerName: 'Anna',
  phone: '70 123456',
  areaName: 'الحارة',
  address: 'Main street 1',
  note: null,
  createdAt: '2026-01-02T10:00:00.000Z',
};
export const customer = { email: 'a@example.com', role: 'CUSTOMER', twoFactor: false, needsTwoFactor: false };
export const admin = { ...customer, role: 'ADMIN' };

type Reply = object | (() => Response | Promise<Response>);
export type Sent = { route: string; body?: Record<string, unknown> };

/** Answers from a list of 'METHOD path' replies and remembers what was sent. Nobody is signed in unless said */
export function serve(replies: Record<string, Reply> = {}) {
  const sent: Sent[] = [];
  const all: Record<string, Reply> = {
    'GET shop': shop,
    'GET items?page=1&limit=100': { items: [item(1, 'فروج'), item(2, 'شاورما')], hasMore: false },
    'GET auth/me': () => json({ message: 'Unauthorized' }, 401),
    ...replies,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const route = `${init?.method ?? 'GET'} ${url.replace('/api/v1/', '')}`;
    sent.push({ route, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const reply = all[route] ?? { items: [], hasMore: false };
    return typeof reply === 'function' ? (reply as () => Response)() : json(reply);
  });
  return sent;
}
export const changes = (sent: Sent[]) => sent.filter(({ route }) => !route.startsWith('GET'));

/** Opens the whole app at an address */
export function open(path: string) {
  history.replaceState(null, '', path);
  return render(<App />);
}

export const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
export const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
export const inCart = (...rows: object[]) => localStorage.setItem('cart', JSON.stringify(rows));
