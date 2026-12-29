/** What happened, next to the button that was pressed. Always there, so screen readers hear the change */
export function Result({ error, done }: { error?: string; done?: string }) {
  return (
    <>
      <div role="alert">{error && <p className="message bad">{error}</p>}</div>
      <div role="status">{done && <p className="message good">{done}</p>}</div>
    </>
  );
}
