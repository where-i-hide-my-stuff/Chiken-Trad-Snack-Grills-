import type { Category, Prisma } from '@prisma/client';
import { PrismaService } from './database/prisma.service';

// The printed menu and posters in docs/business, prices in thousands of pounds.
// Used once, to fill an empty menu. After that, the admin screen is the only place to change it

type Row = [name: string, price: number | null, extra?: Partial<Prisma.ItemCreateManyInput>];
const sandwichAndMeal = (name: string, sandwich: number, meal: number): Row[] => [
  [name, sandwich, { size: 'سندويش' }],
  [name, meal, { size: 'وجبة' }],
];
const sizes = (name: string, prices: Record<string, number>): Row[] =>
  Object.entries(prices).map(([size, price]) => [name, price, { size }]);
// On the menu without a price: shown, but nobody can order it until the admin adds one
const noPrice = (names: string[]): Row[] => names.map((name) => [name, null]);

const menu: Partial<Record<Category, Row[]>> = {
  GRILLS: [
    ...sizes('مشاوي مشكل', { كيلو: 1900 }),
    ...sizes('كفته', { كيلو: 2000, سندويش: 400 }),
    ...sizes('طاووق', { كيلو: 1700, سندويش: 400 }),
    ...sizes('شقف', { كيلو: 2400, سندويش: 450 }),
  ],
  CHICKEN: [
    ['فروج عالفحم', 1100, { description: 'مع بطاطا وثوم و2 صوص حر', featured: true }],
    ['فروج بروستد 8 قطع', 1200, { description: 'مع بطاطا وثوم وكبيس وحر وسلطة', featured: true }],
    ['فروج عالغاز', 900, { description: 'مع بطاطا', featured: true }],
    ['سندويش عالفحم', 350],
    ['علبة بطاطا', 300],
    ...sizes('صحن بطاطا', { كبير: 550, صغير: 450 }),
  ],
  SANDWICHES: [
    ['بطاطا عربي', 300, { size: 'سندويش' }],
    ...sandwichAndMeal('سودة', 350, 600),
    ...['سجق', 'مقانق', 'طاووق عربي', 'دجاج', 'اسكالوب', 'كرسبي'].flatMap((name) => sandwichAndMeal(name, 450, 700)),
    ...sandwichAndMeal('فيلادلفيا', 550, 800),
    ...['فاهيتا', 'فرنسيسكو', 'تشيكن ساب', 'شاينييز', 'زنجر', 'تويستر', 'ماريا', 'فيليه سمك', 'قريدس'].flatMap((name) =>
      sandwichAndMeal(name, 450, 700),
    ),
  ],
  SHAWARMA: [
    ['شاورما صغير', 270, { featured: true }],
    ['شاورما كبير', 450],
    ['شاورما مرقوق', 350],
    ['شاورما تركي', 500],
    ['وجبة شاورما', 550],
    ['وجبة شاورما مرقوق', 750],
    ...sizes('شاورما بالكيلو', { 'نص كيلو': 1000, كيلو: 1900 }),
  ],
  BURGERS: [
    ['برغر لحمة', 550, { featured: true }],
    ['برغر لحمة دوبل', 800],
    ['برغر لحمة مع جبنة', 700],
    ['برغر تشيكن', 450],
    ['برغر تشيكن مع شيدر', 550],
    ['كلاسيك برغر', 550],
    ['أميركان برغر', 550],
  ],
  MEALS: [
    ...sizes('اسكالوب', { قطعتين: 550 }),
    ...sizes('كرسبي', { '3 قطع': 550, '5 قطع': 700, '10 قطع': 1300, '15 قطعة': 1700 }),
    ...sizes('جوانح', { '10 قطع': 600 }),
    ...sizes('جوانح بربكيو', { '10 قطع': 700 }),
    ...sizes('جوانح حر', { '10 قطع': 700 }),
    ...sizes('جوانح كنتاكي', { '20 قطعة': 1300 }),
    ['بونلس', 600],
    ['بونلس حر', 600],
    ...sizes('كنتاكي', { '4 قطع': 700, '8 قطع مع سرفيس': 1300 }),
    ...sizes('قريدس بانيه', { '10 قطع': 700 }),
  ],
  PIZZA: noPrice([
    'مرتديلا',
    'شاورما',
    'سي فود',
    'بيبروني',
    'خضار',
    '4 أجبان',
    'تونا',
    'تشيكن نابوليتانا',
    'لارج طراد',
    'حلوم',
    'مارجيريتا',
    'ترافل',
    'تشيكن باربكيو',
    'تشيكن بافلو حر',
    'تركي حبش',
    'بوراتا',
    'بيكن',
    'سجق',
  ]),
  CREPE: noPrice(['White', 'Oreo', 'Lotus White', 'Pistachios', 'Nutella', 'Kinder', 'Lotus', 'Brownies']),
  JUICE: noPrice(['كوكتيل', 'منجا', 'ليمون', 'جزر', 'تفاح', 'ليموناضه']),
  DRINKS: [
    ['لبن', 100],
    ['بيبسي', 100],
    // docs/business/DRINKS.md: suggested drinks. Hidden and without the made-up prices,
    // until the restaurant says what it sells
    ...['سفن أب', 'ميرندا', 'بيبسي دايت'].map((name): Row => [name, null, { hidden: true }]),
  ],
};

async function seed() {
  const db = new PrismaService();
  try {
    if (await db.item.count()) throw new Error('The menu already has items, so nothing was changed');
    const data = Object.entries(menu).flatMap(([category, rows]) =>
      rows.map(([name, price, extra]) => ({
        name,
        priceCents: price === null ? null : price * 1000 * 100,
        category: category as Category,
        ...extra,
      })),
    );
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
