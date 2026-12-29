import { opening } from '../menu';
import { useStore } from '../store';

export function OpenNow() {
  const { shop } = useStore();
  // The place is kept, so nothing jumps when the answer comes
  if (!shop) return <p className="open">&nbsp;</p>;
  const { hours, opens } = opening(shop);
  return (
    <p className="open" data-open={shop.open}>
      <b>{shop.open ? 'فاتحين هلّق' : `مسكّرين هلّق، منفتح ${opens}`}</b>
      {shop.open && <span>{hours}</span>}
    </p>
  );
}
