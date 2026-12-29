import { InputHTMLAttributes, ReactNode, SyntheticEvent, useId, useState } from 'react';

type Control = HTMLInputElement | HTMLTextAreaElement;
type Props = Omit<InputHTMLAttributes<Control>, 'onInvalid'> & {
  label: string;
  /** Under the field, before any mistake */
  hint?: ReactNode;
  /** What to say when the text does not fit */
  wrong?: string;
  rows?: number;
};

/** Label, field and its own error. Checked when the person leaves it, cleared while they fix it */
export function Field({ label, hint, wrong, rows, ...input }: Props) {
  const id = useId();
  const [error, setError] = useState('');
  const [shown, setShown] = useState(false);
  const password = input.type === 'password';

  const problem = ({ validity }: Control) => {
    if (validity.valid) return '';
    if (validity.valueMissing) return 'هالخانة لازمة.';
    if (validity.tooShort) return `لازم ${input.minLength} أحرف أو أكتر.`;
    return wrong ?? 'مش مكتوبة صح.';
  };
  const props = {
    ...input,
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${id}-note` : undefined,
    onBlur: (e: SyntheticEvent<Control>) => e.currentTarget.value && setError(problem(e.currentTarget)),
    onInput: (e: SyntheticEvent<Control>) => error && setError(problem(e.currentTarget)),
    // Our words instead of the browser's bubble, and the focus on the first mistake
    onInvalid: (e: SyntheticEvent<Control>) => {
      e.preventDefault();
      setError(problem(e.currentTarget));
      if (e.currentTarget.form?.querySelector('input:invalid, textarea:invalid') === e.currentTarget)
        e.currentTarget.focus();
    },
  };

  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {!input.required && input.type !== 'search' && <small>(مش ضروري)</small>}
      </label>
      {rows ? (
        <textarea {...props} rows={rows} />
      ) : (
        <div className="box">
          <input {...props} type={password && shown ? 'text' : input.type} />
          {password && (
            <button type="button" className="show" aria-pressed={shown} onClick={() => setShown(!shown)}>
              {shown ? 'خبّي' : 'شوف'}
              <span className="sr"> كلمة السر</span>
            </button>
          )}
        </div>
      )}
      {(error || hint) && (
        <p id={`${id}-note`} className={error ? 'error' : 'hint'}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
export const latinDigits = (text: string) => text.replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)));
// "٧٠/٩٣٧٦١٣" becomes "70 937613", which the server accepts
export const phoneNumber = (text: string) => latinDigits(text).replace(/[/.]/g, ' ').trim();

export function PhoneField(props: Partial<Props>) {
  return (
    <Field
      label="رقم التلفون"
      name="phone"
      type="tel"
      autoComplete="tel"
      dir="ltr"
      maxLength={20}
      pattern="[+]?[0-9٠-٩][0-9٠-٩ .\(\)\/\-]{5,19}"
      wrong="رقم التلفون مش مكتوب صح. متلاً: 70 123 456"
      required
      {...props}
    />
  );
}
