import { useRef } from 'react';
import { fullName, Item } from '../menu';
import { amount } from '../money';
import { maxQuantity, useStore } from '../store';
import { Minus, Plus } from './icons';

/** The price of one dish. The whole cell adds it; then it becomes minus, count and plus in the same place */
export function Cell({ item }: { item: Item }) {
  const { lines, setQuantity } = useStore();
  const plus = useRef<HTMLButtonElement>(null);
  const quantity = lines.find((line) => line.item.id === item.id)?.quantity ?? 0;

  function less() {
    // The minus button goes away, so the focus moves to its neighbour
    if (quantity === 1) plus.current?.focus();
    setQuantity(item, quantity - 1);
  }

  return (
    <div className="cell" data-on={quantity > 0 || undefined}>
      {quantity > 0 && (
        <button type="button" onClick={less}>
          <Minus />
          <span className="sr">نقّص {fullName(item)}</span>
        </button>
      )}
      <span className="what">
        {quantity > 0 && <b>{quantity}</b>}
        {item.size && <span className="size">{item.size}</span>}
        {quantity === 0 && <span className="price">{amount(item.priceCents!)}</span>}
      </span>
      <button
        type="button"
        ref={plus}
        className="plus"
        disabled={quantity >= maxQuantity}
        onClick={() => setQuantity(item, quantity + 1)}
      >
        <Plus />
        <span className="sr">
          ضيف {fullName(item)}، {amount(item.priceCents!)} ليرة
        </span>
      </button>
    </div>
  );
}
