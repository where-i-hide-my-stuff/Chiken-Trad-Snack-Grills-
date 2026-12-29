import { brand } from './brand';

// Digits 0-9 on every device, like the printed menu
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const other = new Intl.NumberFormat('en', { style: 'currency', currency: brand.currency });

// Amounts are stored in hundredths. The menu writes only the number, so the sign is separate
export const amount = (cents: number) => number.format(cents / 100);
export const money = (cents: number) => (brand.currency === 'LBP' ? `${amount(cents)} ل.ل` : other.format(cents / 100));
export const dollars = (cents: number) => `$${(cents / 100).toLocaleString('en', { minimumFractionDigits: 2 })}`;
// The same rounding as the server
export const inDollars = (cents: number, rate: number) => Math.round(cents / rate);
