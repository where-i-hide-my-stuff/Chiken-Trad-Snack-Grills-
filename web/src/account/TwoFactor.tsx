import { FormEvent, useState } from 'react';
import { api } from '../api';
import { Field } from '../ui/Field';
import { Result } from '../ui/Result';
import { useSend } from '../useSend';
import { Password } from './Settings';

type Props = { on: boolean; onChange: () => Promise<unknown> };

export function TwoFactor({ on, onChange }: Props) {
  const [secret, setSecret] = useState('');
  const [codes, setCodes] = useState<string[]>([]);
  const { busy, error, send: run } = useSend();

  function send<T>(e: FormEvent<HTMLFormElement>, path: string, done: (data: T) => unknown) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) return;
    const body = Object.fromEntries(new FormData(form));
    run(async () => {
      const data = await api<T>(path, 'POST', body);
      form.reset();
      await done(data);
    });
  }

  const start = (e: FormEvent<HTMLFormElement>) =>
    send<{ secret: string }>(e, 'auth/2fa/setup', (data) => setSecret(data.secret));

  const turnOn = (e: FormEvent<HTMLFormElement>) =>
    send<{ codes: string[] }>(e, 'auth/2fa/enable', (data) => {
      // Shown first: the server gives the backup codes only once
      setCodes(data.codes);
      setSecret('');
      return onChange();
    });

  const turnOff = (e: FormEvent<HTMLFormElement>) =>
    send(e, 'auth/2fa/disable', () => {
      setCodes([]);
      return onChange();
    });

  return (
    <section className="setting" id="two-factor" tabIndex={-1}>
      <h3>التحقق بخطوتين</h3>
      <p>{on ? 'شغّال' : 'مطفي'}. رمز من تلفونك كل ما تفوت، حتى لو حدا عرف كلمة السر.</p>
      {codes.length > 0 && (
        <div role="status" className="message good">
          <p>احفظ هالرموز هلّق، ما بتبين مرة تانية. كل واحد بيشتغل مرة وحدة إذا ضاع تلفونك:</p>
          <ul className="codes" dir="ltr">
            {codes.map((code) => (
              <li key={code}>
                <code>{code}</code>
              </li>
            ))}
          </ul>
        </div>
      )}
      {secret ? (
        <form onSubmit={turnOn} noValidate>
          <p>
            1. زيد هالمفتاح على تطبيق التوثيق (time-based):
            <br />
            <code dir="ltr">{secret}</code>
          </p>
          <Field
            label="2. اكتب الرمز يلي بيطلع"
            name="code"
            dir="ltr"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />
          <button className="button" disabled={busy}>
            شغّل
          </button>
        </form>
      ) : (
        <details>
          <summary>{on ? 'طفّي' : 'شغّل'} التحقق بخطوتين</summary>
          <form onSubmit={on ? turnOff : start} noValidate>
            {on && <p>الرموز الاحتياطية بتوقف. لتعمل رموز جديدة، طفّيه وشغّله مرة تانية.</p>}
            <Password />
            {on && (
              <Field label="رمز التحقق أو رمز احتياطي" name="code" dir="ltr" autoComplete="one-time-code" required />
            )}
            <button className="button" disabled={busy}>
              {on ? 'طفّي' : 'أعطيني مفتاح'}
            </button>
          </form>
        </details>
      )}
      <Result error={error} />
    </section>
  );
}
