import { useEffect, useRef, useState } from 'react';

type Props = {
  /** The quiet button */
  label: string;
  question: string;
  /** The button that does it, as a verb */
  yes: string;
  danger?: boolean;
  /** The usual next step */
  primary?: boolean;
  disabled?: boolean;
  onYes: () => void;
};

/** Asks in place before something that cannot be taken back */
export function Confirm({ label, question, yes, danger, primary, disabled, onYes }: Props) {
  const [asking, setAsking] = useState(false);
  const no = useRef<HTMLButtonElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const asked = useRef(false);
  useEffect(() => {
    if (asking) no.current?.focus();
    else if (asked.current) start.current?.focus();
    asked.current = asking;
  }, [asking]);

  if (!asking)
    return (
      <button
        type="button"
        ref={start}
        className={danger ? 'link' : primary ? 'button' : 'button second'}
        disabled={disabled}
        onClick={() => setAsking(true)}
      >
        {label}
      </button>
    );
  return (
    <div className="confirm" role="group" aria-label={question}>
      <p>{question}</p>
      <button
        type="button"
        className={danger ? 'button danger' : 'button'}
        disabled={disabled}
        onClick={() => {
          setAsking(false);
          onYes();
        }}
      >
        {yes}
      </button>
      <button type="button" ref={no} className="button second" onClick={() => setAsking(false)}>
        لأ، رجاع
      </button>
    </div>
  );
}
