import { FormEvent, useState } from 'react';
import { api } from '../api';
import type { Area } from '../menu';
import { amount } from '../money';
import { useStore } from '../store';
import { Confirm } from '../ui/Confirm';
import { Field, latinDigits } from '../ui/Field';
import { Result } from '../ui/Result';
import { useSend } from '../useSend';

const digits = (value: FormDataEntryValue | null) => latinDigits(String(value ?? '')).replace(/[^\d]/g, '');
const numbers = {
  inputMode: 'numeric',
  dir: 'ltr',
  pattern: '[0-9٠-٩,،٬ ]{1,14}',
  wrong: 'اكتب أرقام بس.',
} as const;

/** What the admin changes without a programmer: delivery places and fees, hours, dollar rate, WhatsApp */
export function ShopSettings() {
  const { shop, reload, failed } = useStore();
  if (!shop) return failed ? <Result error={failed} /> : <p aria-busy="true">لحظة...</p>;
  return (
    <>
      <Areas areas={shop.areas} reload={reload} />
      <General />
    </>
  );
}

function Areas({ areas, reload }: { areas: Area[]; reload: () => Promise<void> }) {
  const [editing, setEditing] = useState<Area | null>(null);
  const { busy, error, done, send } = useSend();

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) return;
    const fields = new FormData(form);
    const body = { name: String(fields.get('name')), feeCents: Number(digits(fields.get('fee'))) * 100 };
    send(async () => {
      if (editing) await api(`shop/areas/${editing.id}`, 'PATCH', body);
      else await api('shop/areas', 'POST', body);
      form.reset();
      setEditing(null);
      await reload();
      return `انحفظ: ${body.name}`;
    });
  }

  return (
    <section className="panel narrow">
      <h2>مناطق التوصيل</h2>
      {areas.length === 0 && <p className="message">بلا مناطق ما فيه دليفري عالموقع. ضيف أول منطقة.</p>}
      <ul className="list">
        {areas.map((area) => (
          <li key={area.id}>
            <span>{area.name}</span>
            <span className="sum">{area.feeCents ? amount(area.feeCents) : 'بلا أجرة'}</span>
            <button type="button" className="link" onClick={() => setEditing(area)}>
              عدّل<span className="sr"> {area.name}</span>
            </button>
            <Confirm
              danger
              label="شيل"
              question={`نوقّف التوصيل على ${area.name}؟`}
              yes="إي، شيلها"
              disabled={busy}
              onYes={() =>
                send(async () => {
                  await api(`shop/areas/${area.id}`, 'DELETE');
                  if (editing?.id === area.id) setEditing(null);
                  await reload();
                  return `انشالت: ${area.name}`;
                })
              }
            />
          </li>
        ))}
      </ul>
      <form key={editing?.id ?? 'new'} onSubmit={save} noValidate>
        <h3>{editing ? `عدّل: ${editing.name}` : 'ضيف منطقة'}</h3>
        <Field label="اسم المنطقة" name="name" maxLength={60} defaultValue={editing?.name} required />
        <Field
          label="أجرة التوصيل بالليرة"
          name="fee"
          {...numbers}
          hint="0 يعني بلا أجرة"
          defaultValue={editing ? amount(editing.feeCents) : ''}
          required
        />
        <Result error={error} done={done} />
        <div className="buttons">
          <button className="button" disabled={busy}>
            {editing ? 'احفظ' : 'ضيف المنطقة'}
          </button>
          {editing && (
            <button type="button" className="button second" onClick={() => setEditing(null)}>
              بلا تغيير
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

const hourName = (hour: number) => `${hour % 24}:00`.padStart(5, '0');

function General() {
  const { shop, reload } = useStore();
  const { busy, error, done, send } = useSend();
  const { usdRate, opensAt, closesAt, whatsappMaarakeh, whatsappAbbasiyeh } = shop!;

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) return;
    const fields = new FormData(e.currentTarget);
    const body = {
      usdRate: Number(digits(fields.get('usdRate'))) || null,
      opensAt: Number(fields.get('opensAt')),
      closesAt: Number(fields.get('closesAt')),
      whatsappMaarakeh: digits(fields.get('whatsappMaarakeh')) || null,
      whatsappAbbasiyeh: digits(fields.get('whatsappAbbasiyeh')) || null,
    };
    send(async () => {
      await api('shop', 'PUT', body);
      await reload();
      return 'انحفظ.';
    });
  }

  const whatsapp = { type: 'tel', dir: 'ltr', maxLength: 20, hint: 'مع رمز البلد، متلاً 961 70 123 456' } as const;
  return (
    <form className="panel narrow" onSubmit={save} noValidate>
      <h2>الدوام والدولار والواتساب</h2>
      <div className="pair">
        <div className="field">
          <label htmlFor="opensAt">منفتح</label>
          <select id="opensAt" name="opensAt" defaultValue={opensAt}>
            {Array.from({ length: 24 }, (_, hour) => (
              <option key={hour} value={hour}>
                {hourName(hour)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="closesAt">منسكّر</label>
          <select id="closesAt" name="closesAt" defaultValue={closesAt}>
            {Array.from({ length: 24 }, (_, i) => i + 1).map((hour) => (
              <option key={hour} value={hour}>
                {hour === 24 ? 'نص الليل' : hourName(hour)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="hint">برّا هالوقت الموقع ما بيستلم طلبات. إذا التسكير قبل الفتح، يعني تاني يوم.</p>
      <Field
        label="سعر الدولار بالليرة"
        name="usdRate"
        {...numbers}
        hint="إذا فاضي، الموقع ما بيعرض الدفع بالدولار"
        defaultValue={usdRate ? usdRate.toLocaleString('en') : ''}
      />
      <Field label="واتساب العباسية" name="whatsappAbbasiyeh" {...whatsapp} defaultValue={whatsappAbbasiyeh ?? ''} />
      <Field label="واتساب معركة" name="whatsappMaarakeh" {...whatsapp} defaultValue={whatsappMaarakeh ?? ''} />
      <p className="hint">الدليفري بيروح لرقم العباسية. إذا في رقم واحد بس، كل الطلبات بتروح عليه.</p>
      <Result error={error} done={done} />
      <button className="button" disabled={busy}>
        احفظ
      </button>
    </form>
  );
}
