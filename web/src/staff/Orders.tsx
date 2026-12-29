import { useEffect, useState } from 'react';
import { api } from '../api';
import { Status, time } from '../account/OrderStatus';
import { branches } from '../brand';
import type { Order } from '../menu';
import { amount, dollars, money } from '../money';
import { Confirm } from '../ui/Confirm';
import { Chat, Phone } from '../ui/icons';
import { Pager } from '../ui/Pager';
import { Result } from '../ui/Result';
import { usePages } from '../usePages';
import { useSend } from '../useSend';
import { paymentText } from '../whatsapp';

const every = 30_000;
// wa.me needs the country code. A number without one is Lebanese
const international = (phone: string) => {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  return phone.startsWith('+') || digits.startsWith('961') ? digits : `961${digits.replace(/^0/, '')}`;
};

export function Orders() {
  const [open, setOpen] = useState(true);
  const [error, setError] = useState('');
  const { items, loading, reload, ...pager } = usePages<Order>(open ? 'orders?show=open' : 'orders', setError);
  const { busy, error: failed, done, send } = useSend();

  // New orders come in by themselves while the screen is open
  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === 'visible' && reload(), every);
    return () => clearInterval(timer);
  }, [reload]);

  const setStatus = (order: Order, status: Order['status'], message: string) =>
    send(
      async () => {
        await api(`orders/${order.id}`, 'PATCH', { status });
        reload();
        return `طلب ${order.id}: ${message}`;
      },
      () => reload(),
    );

  function change(next: boolean) {
    setOpen(next);
    pager.setPage(1);
  }

  return (
    <>
      <div className="tabs">
        <button type="button" aria-pressed={open} onClick={() => change(true)}>
          ناطرين
        </button>
        <button type="button" aria-pressed={!open} onClick={() => change(false)}>
          كل الطلبات
        </button>
      </div>
      <Result error={failed || error} done={done} />
      {loading && <p aria-busy="true">عم نجيب الطلبات...</p>}
      {!loading && !error && items.length === 0 && (
        <p>{open ? 'ما في طلبات ناطرة. الصفحة بتتحدّث لحالها كل نص دقيقة.' : 'بعد ما في طلبات.'}</p>
      )}
      <ul className="work">
        {items.map((order) => (
          <li key={order.id} data-status={order.status}>
            <header>
              <h2>{order.id}</h2>
              <Status status={order.status} staff />
              <span>{time(order.createdAt)}</span>
            </header>
            <p className="where">
              {order.fulfilment === 'PICKUP'
                ? `استلام: ${branches[order.branch!].name}`
                : `دليفري: ${order.areaName ?? ''}`}
            </p>
            <ul className="rows">
              {order.lines.map((line) => (
                <li key={line.id}>
                  <span className="count">{line.quantity}×</span>
                  <span>{line.name}</span>
                  <span className="sum">{amount(line.priceCents * line.quantity)}</span>
                </li>
              ))}
            </ul>
            {order.note && <p className="note">{order.note}</p>}
            <p className="total">
              <span>{paymentText(order)}</span>
              <strong>{order.totalUsdCents === null ? money(order.totalCents) : dollars(order.totalUsdCents)}</strong>
            </p>
            {order.paymentMethod === 'TRANSFER' && <p>رقم التحويل: {order.paymentReference || 'بعد ما انكتب'}</p>}
            {order.phone && (
              <address>
                <b>{order.customerName}</b>
                {order.address && <span>{order.address}</span>}
                <span className="buttons">
                  <a className="button second" href={`tel:${order.phone.replace(/[^\d+]/g, '')}`}>
                    <Phone /> <bdi>{order.phone}</bdi>
                  </a>
                  <a
                    className="button second"
                    href={`https://wa.me/${international(order.phone)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Chat /> واتساب
                  </a>
                </span>
              </address>
            )}
            {(order.status === 'NEW' || order.status === 'PAID') && (
              <div className="buttons">
                {(order.status === 'PAID' || order.paymentMethod !== 'TRANSFER') && (
                  <Confirm
                    primary
                    label={order.status === 'PAID' ? 'تسلّم' : 'تسلّم وقبضنا'}
                    question={`طلب ${order.id} تسلّم؟ ما فيك ترجع.`}
                    yes="إي، تسلّم"
                    disabled={busy}
                    onYes={() => setStatus(order, 'DELIVERED', 'تسلّم.')}
                  />
                )}
                {order.status === 'NEW' && (
                  <Confirm
                    label="قبضنا بس"
                    question={`قبضنا حق طلب ${order.id}؟`}
                    yes="إي، قبضنا"
                    disabled={busy}
                    onYes={() => setStatus(order, 'PAID', 'مدفوع.')}
                  />
                )}
                <Confirm
                  danger
                  label="الغي"
                  question={`تلغي طلب ${order.id}؟${order.status === 'PAID' ? ' مدفوع، لازم ترجّع المصاري.' : ''}`}
                  yes="إي، الغيه"
                  disabled={busy}
                  onYes={() => setStatus(order, 'CANCELLED', 'التغى.')}
                />
              </div>
            )}
          </li>
        ))}
      </ul>
      <Pager {...pager} />
    </>
  );
}
