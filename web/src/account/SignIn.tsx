import { FormEvent, useState } from 'react';
import { api, ApiError } from '../api';
import { Link } from '../router';
import { useStore } from '../store';
import { Field } from '../ui/Field';
import { Result } from '../ui/Result';
import { useSend } from '../useSend';

type Mode = 'login' | 'register' | 'forgot';
const buttons = { login: 'فوت', register: 'اعمل حساب', forgot: 'ابعتلي رابط' };

type Props = { lead?: string; afterRegister?: string };

export function SignIn({ lead, afterRegister = 'افتح الإيميل يلي بعتناه وأكّد، وبعدين فوت من هون.' }: Props) {
  const { reloadUser, ended, notice, setNotice } = useStore();
  const [mode, setMode] = useState<Mode>('login');
  const [needsCode, setNeedsCode] = useState(false);
  // One email and password for all three, so nobody types them twice
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, setError, done, send } = useSend();

  function change(next: Mode) {
    setMode(next);
    setError('');
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) return;
    const code = String(new FormData(e.currentTarget).get('code') ?? '').trim();
    setNotice('');
    send(
      async () => {
        if (mode === 'login') {
          await api('auth/login', 'POST', { email, password, ...(code && { code }) });
          return reloadUser();
        }
        if (mode === 'register') await api('auth/register', 'POST', { email, password });
        else await api('auth/forgot', 'POST', { email });
        setMode('login');
        return mode === 'register' ? afterRegister : 'إذا في حساب على هالإيميل، بعتناله رابط.';
      },
      (failure) => {
        if (/6-digit code/.test((failure as ApiError).reason)) setNeedsCode(true);
      },
    );
  }

  return (
    <form onSubmit={submit} noValidate className="signin">
      <h2>{mode === 'register' ? 'حساب جديد' : mode === 'forgot' ? 'نسيت كلمة السر' : 'فوت على حسابك'}</h2>
      {ended && <p className="message">انتهت الجلسة. فوت مرة تانية.</p>}
      {notice && <p className="message good">{notice}</p>}
      {lead && <p>{lead}</p>}
      {mode !== 'forgot' && (
        <div className="tabs">
          <button type="button" aria-pressed={mode === 'login'} onClick={() => change('login')}>
            عندي حساب
          </button>
          <button type="button" aria-pressed={mode === 'register'} onClick={() => change('register')}>
            حساب جديد
          </button>
        </div>
      )}
      <Field
        label="الإيميل"
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        wrong="الإيميل مش مكتوب صح. متلاً: name@example.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {mode !== 'forgot' && (
        <Field
          key={mode}
          label="كلمة السر"
          name="password"
          type="password"
          dir="ltr"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          autoCapitalize="none"
          minLength={8}
          hint={mode === 'register' ? '8 أحرف أو أكتر' : undefined}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      )}
      {mode === 'login' && needsCode && (
        <Field
          label="رمز التحقق"
          name="code"
          dir="ltr"
          autoComplete="one-time-code"
          hint="6 أرقام من تطبيق التوثيق، أو رمز احتياطي"
          required
        />
      )}
      <Result error={error} done={done} />
      <button className="button wide" disabled={busy}>
        {busy ? 'لحظة...' : buttons[mode]}
      </button>
      <button type="button" className="link" onClick={() => change(mode === 'forgot' ? 'login' : 'forgot')}>
        {mode === 'forgot' ? 'رجاع' : 'نسيت كلمة السر'}
      </button>
      {mode === 'register' && (
        <p className="hint">
          الإيميل للدخول ورسائل الطلب بس. <Link href="/privacy">الخصوصية</Link> و<Link href="/terms">الشروط</Link>
        </p>
      )}
    </form>
  );
}
