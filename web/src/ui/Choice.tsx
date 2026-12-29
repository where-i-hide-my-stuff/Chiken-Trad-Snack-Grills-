import { ReactNode } from 'react';

type Option<T> = { value: T; title: string; text?: ReactNode; disabled?: boolean };
type Props<T> = { legend: string; name: string; value: T | null; options: Option<T>[]; onChange: (value: T) => void };

/** Large cards for a few choices, instead of a list that hides them */
export function Choice<T extends string | number>({ legend, name, value, options, onChange }: Props<T>) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            required
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span>
            <b>{option.title}</b>
            {option.text && <small>{option.text}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
