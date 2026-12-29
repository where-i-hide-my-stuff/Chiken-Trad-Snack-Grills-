import { useState } from 'react';
import { api, isStaff } from '../api';
import type { Order } from '../menu';
import { money } from '../money';
import { Link, useHeading } from '../router';
import { useStore } from '../store';
import { Pager } from '../ui/Pager';
import { Result } from '../ui/Result';
import { usePages } from '../usePages';
import { useSend } from '../useSend';
import { Status, time } from './OrderStatus';
import { Settings } from './Settings';
import { SignIn } from './SignIn';

export function AccountPage() {
  const { user, userKnown, setUser, count } = useStore();
  const heading = useHeading('حسابي');
  const { busy, error, send } = useSend();
  const staff = isStaff(user);

  return (
    <div className="day">
      <div className="wrap narrow">
        <h1 {...heading}>حسابي</h1>
        {!userKnown && <p aria-busy="true">لحظة...</p>}
        {userKnown && !user && (
          <div className="panel">
            <SignIn />
          </div>
        )}
        {user && (
          <>
            {user.needsTwoFactor && (
              <p className="message">
                شاشات الإدارة مقفولة لحتى <a href="#two-factor">تشغّل التحقق بخطوتين</a>.
              </p>
            )}
            {staff ? (
              <Link href="/staff" className="button">
                افتح الإدارة
              </Link>
            ) : (
              <>
                {count > 0 && (
                  <p className="message">
                    السلة فيها {count}. <Link href="/checkout">كمّل الطلب</Link>
                  </p>
                )}
                <MyOrders />
              </>
            )}
            <Settings />
            <Result error={error} />
            <button
              type="button"
              className="button second"
              disabled={busy}
              onClick={() =>
                send(async () => {
                  try {
                    await api('auth/logout', 'POST', {});
                  } catch (e) {
                    throw new Error(`بعدك فايت على حسابك. ${(e as Error).message}`, { cause: e });
                  }
                  setUser(null);
                })
              }
            >
              اطلع من الحساب عن كل الأجهزة
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function MyOrders() {
  const [error, setError] = useState('');
  const { items, loading, ...pager } = usePages<Order>('orders', setError);
  return (
    <section>
      <h2>طلباتي</h2>
      <Result error={error} />
      {loading && <p aria-busy="true">عم نجيب الطلبات...</p>}
      {!loading && !error && items.length === 0 && (
        <p>
          بعد ما في طلبات. <Link href="/menu">افتح المنيو</Link>
        </p>
      )}
      <ul className="orders">
        {items.map((order) => (
          <li key={order.id}>
            <Link href={`/account/orders/${order.id}`}>
              <span>
                <b>طلب رقم {order.id}</b> <Status status={order.status} />
              </span>
              <span>{order.lines.map((line) => `${line.quantity}× ${line.name}`).join('، ')}</span>
              <span>
                {time(order.createdAt)} <strong>{money(order.totalCents)}</strong>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Pager {...pager} />
    </section>
  );
}
