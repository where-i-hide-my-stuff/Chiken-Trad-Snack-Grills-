import { useState } from 'react';
import { api, User } from '../api';
import { useStore } from '../store';
import { Confirm } from '../ui/Confirm';
import { Pager } from '../ui/Pager';
import { Result } from '../ui/Result';
import { usePages } from '../usePages';
import { useSend } from '../useSend';

type Row = Pick<User, 'email' | 'role'> & { id: number; disabled: boolean };
const roles = { ADMIN: 'مدير', STAFF: 'موظف', CUSTOMER: 'زبون' };
const roleKeys = Object.keys(roles) as Row['role'][];

export function Users() {
  const { user: me } = useStore();
  const [error, setError] = useState('');
  const { items, loading, reload, ...pager } = usePages<Row>('users', setError);
  const { busy, error: failed, done, send } = useSend();

  const change = (user: Row, changes: Partial<Pick<Row, 'role' | 'disabled'>>) =>
    send(async () => {
      await api(`users/${user.id}`, 'PATCH', changes);
      reload();
      return `انحفظ: ${user.email}`;
    });

  return (
    <>
      <p>المدير بيغيّر المنيو والأسعار والحسابات. الموظف بيشوف الطلبات والرسائل بس.</p>
      <Result error={failed || error} done={done} />
      {loading && <p aria-busy="true">عم نجيب الحسابات...</p>}
      <ul className="work">
        {items.map((user) => (
          <li key={user.id} data-off={user.disabled || undefined}>
            <header>
              <h2>
                <bdi>{user.email}</bdi>
              </h2>
              <span>
                {roles[user.role]}
                {user.disabled && '، موقوف'}
              </span>
            </header>
            {user.email === me?.email ? (
              <p>هيدا حسابك.</p>
            ) : (
              <div className="buttons">
                {roleKeys
                  .filter((role) => role !== user.role)
                  .map((role) => (
                    <Confirm
                      key={role}
                      label={`خلّيه ${roles[role]}`}
                      question={`${user.email} من ${roles[user.role]} لـ${roles[role]}؟`}
                      yes="إي، غيّر"
                      disabled={busy}
                      onYes={() => change(user, { role })}
                    />
                  ))}
                <Confirm
                  danger
                  label={user.disabled ? 'رجّعه' : 'وقّف الحساب'}
                  question={user.disabled ? `${user.email} بيرجع يفوت؟` : `نوقّف ${user.email} ونطلّعه من الحساب؟`}
                  yes={user.disabled ? 'إي، رجّعه' : 'إي، وقّفه'}
                  disabled={busy}
                  onYes={() => change(user, { disabled: !user.disabled })}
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
