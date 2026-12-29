import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Category } from '@prisma/client';
import { PrismaService } from './database/prisma.service';

// The printed menu and posters in docs/business, prices in thousands of pounds. Without a price: shown, but nobody can
// order it until the admin adds one. The suggested drinks of docs/business/DRINKS.md are hidden until the restaurant
// says what it sells. Used once, to fill an empty menu. After that, the admin screen is the only place to change it.
// The test version on Cloudflare reads the same file: web/src/static.ts
type Row = {
  category: Category;
  name: string;
  price: number | null;
  size?: string;
  description?: string;
  featured?: boolean;
  hidden?: boolean;
};

async function seed() {
  const menu = JSON.parse(readFileSync(join(__dirname, '../starter-menu/menu.json'), 'utf8')) as Row[];
  const db = new PrismaService();
  try {
    if (await db.item.count()) throw new Error('The menu already has items, so nothing was changed');
    const data = menu.map(({ price, ...item }) => ({
      ...item,
      priceCents: price === null ? null : price * 1000 * 100,
    }));
    const { count } = await db.item.createMany({ data });
    console.log(`Added ${count} items`);
  } finally {
    await db.$disconnect();
  }
}
seed().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
