import { useState } from 'react';
import { useBusy } from './useBusy';

/** Runs one change at a time and keeps its result: busy, error or done */
export function useSend() {
  const [busy, once] = useBusy();
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const send = (work: () => Promise<string | void>, failed?: (error: Error) => void) =>
    once(async () => {
      setError('');
      setDone('');
      try {
        setDone((await work()) ?? '');
      } catch (e) {
        setError((e as Error).message);
        failed?.(e as Error);
      }
    });
  return { busy, error, setError, done, send };
}
