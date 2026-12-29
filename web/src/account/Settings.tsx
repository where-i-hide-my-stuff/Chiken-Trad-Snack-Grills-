import { FormEvent, ReactNode, useState } from 'react';
import { api } from '../api';
import { go } from '../router';
import { useStore } from '../store';
import { Confirm } from '../ui/Confirm';
import { Field } from '../ui/Field';
import { Result } from '../ui/Result';
import { useSend } from '../useSend';
import { TwoFactor } from './TwoFactor';

type Fields = Record<string, string>;

export const Password = ({ name = 'password', label = 'كلمة السر', fresh = false }) => (
  <Field
    label={label}
    name={name}
    type="password"
    dir="ltr"
    autoComplete={fresh ? 'new-password' : 'current-password'}
    minLength={fresh ? 8 : undefined}
    hint={fresh ? '8 أحرف أو أكتر' : undefined}
    required
  />
);

/** Shows what is set now. The fields come only after "Change" */
function Setting({
  title,
  now,
  button,
  save,
  children,
}: {
  title: string;
  now: string;
  button: string;
  save: (fields: Fields) => Promise<string>;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { busy, error, done, send } = useSend();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget)) as Fields;
    send(async () => {
      const message = await save(fields);
      setOpen(false);
      return message;
    });
  }

  return (
    <section className="setting">
      <h3>{title}</h3>
      <p>
        <bdi>{now}</bdi>
      </p>
      <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'سكّر' : 'غيّر'}
        <span className="sr"> {title}</span>
      </button>
      {open && (
        <form onSubmit={submit} noValidate>
          {children}
          <button className="button" disabled={busy}>
            {button}
          </button>
        </form>
      )}
      <Result error={error} done={done} />
    </section>
  );
}

export function Settings() {
  const { user, reloadUser, setUser } = useStore();
  const { busy, error, send } = useSend();
  const [password, setPassword] = useState('');

  const remove = () =>
    send(async () => {
      await api('auth/delete', 'POST', { password });
      setUser(null);
      go('/');
    });

  return (
    <section className="panel settings">
      <h2>الإعدادات</h2>
      <Setting
        title="الإيميل"
        now={user!.email}
        button="غيّر الإيميل"
        save={async (fields) => {
          await api('auth/email', 'POST', fields);
          return 'افتح الإيميل الجديد وأكّد، لحتى يصير التغيير.';
        }}
      >
        <Field
          label="الإيميل الجديد"
          name="newEmail"
          type="email"
          dir="ltr"
          autoComplete="email"
          autoCapitalize="none"
          wrong="الإيميل مش مكتوب صح."
          required
        />
        <Password />
      </Setting>
      <Setting
        title="كلمة السر"
        now="••••••••"
        button="غيّر كلمة السر"
        save={async (fields) => {
          await api('auth/password', 'POST', fields);
          return 'تغيّرت كلمة السر.';
        }}
      >
        <Password name="currentPassword" label="كلمة السر الحالية" />
        <Password name="newPassword" label="كلمة السر الجديدة" fresh />
      </Setting>
      <TwoFactor on={user!.twoFactor} onChange={reloadUser} />
      <section className="setting">
        <h3>معلوماتك</h3>
        <p>
          <a href="/api/v1/auth/export" download="my-data.json">
            نزّل نسخة عن معلوماتك
          </a>
        </p>
        <details>
          <summary>امحي الحساب</summary>
          <p>منمحي إيميلك، ومنشيل اسمك ورقمك وعنوانك من الطلبات القديمة. ما فينا نرجّعه.</p>
          <Field
            label="كلمة السر"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Confirm
            danger
            label="امحي حسابي"
            question="متأكد؟ الحساب ما بيرجع."
            yes="إي، امحيه"
            disabled={busy || !password}
            onYes={remove}
          />
          <Result error={error} />
        </details>
      </section>
    </section>
  );
}
