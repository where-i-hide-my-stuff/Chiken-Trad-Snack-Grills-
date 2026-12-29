import type { Order } from '../menu';

export const statusText = { NEW: 'وصل المطعم', PAID: 'مدفوع', DELIVERED: 'تسلّم', CANCELLED: 'ملغى' };

export const Status = ({ status, staff }: { status: Order['status']; staff?: boolean }) => (
  <span className="status" data-status={status}>
    {staff && status === 'NEW' ? 'جديد' : statusText[status]}
  </span>
);

// The restaurant's clock, wherever the phone is
const when = new Intl.DateTimeFormat('ar-LB-u-nu-latn', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Beirut',
});
export const time = (date: string) => when.format(new Date(date));
