import menu from '../../api/starter-menu/menu.json';
import { isOpen } from '../../api/src/shop/hours';
import type { Item, Shop } from './menu';

// The test version (npm run build:static) has no server: no accounts, no orders and no staff screens.
// The menu comes from the file that also fills the database of the full version
const items = menu
  .map(({ price, ...item }, i): Item => ({
    size: null,
    description: null,
    hidden: false,
    featured: false,
    ...(item as Pick<Item, 'name' | 'category'>),
    id: i + 1,
    priceCents: price === null ? null : price * 1000 * 100,
    version: 0,
    imageVersion: null,
  }))
  .filter((item) => !item.hidden);

const hours = { opensAt: 8, closesAt: 24 };
const shop = (): Shop => ({
  ...hours,
  open: isOpen(hours),
  usdRate: null,
  whatsappMaarakeh: null,
  whatsappAbbasiyeh: null,
  areas: [],
});

export function answer(path: string) {
  if (path === 'shop') return shop();
  if (path.startsWith('items?')) return { items, hasMore: false };
  return null;
}
