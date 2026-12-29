import { useState } from 'react';
import { api } from '../api';
import { time } from '../account/OrderStatus';
import { Confirm } from '../ui/Confirm';
import { Pager } from '../ui/Pager';
import { Result } from '../ui/Result';
import { usePages } from '../usePages';
import { useSend } from '../useSend';

type Message = { id: number; name: string; email: string; message: string; createdAt: string };

// What people sent with the contact form, newest first
export function Messages() {
  const [error, setError] = useState('');
  const { items, loading, reload, ...pager } = usePages<Message>('contact', setError);
  const { busy, error: failed, done, send } = useSend();

  return (
    <>
      <Result error={failed || error} done={done} />
      {loading && <p aria-busy="true">عم نجيب الرسائل...</p>}
      {!loading && !items.length && !error && <p>ما في رسائل.</p>}
      <ul className="work">
        {items.map((message) => (
          <li key={message.id}>
            <header>
              <h2 dir="auto">{message.name}</h2>
              <span>{time(message.createdAt)}</span>
            </header>
            <p className="message-text" dir="auto">
              {message.message}
            </p>
            <div className="buttons">
              <a className="button second" href={`mailto:${message.email}`}>
                رد: <bdi>{message.email}</bdi>
              </a>
              <Confirm
                danger
                label="امحي الرسالة"
                question={`تمحي رسالة ${message.name}؟`}
                yes="إي، امحيها"
                disabled={busy}
                onYes={() =>
                  send(async () => {
                    await api(`contact/${message.id}`, 'DELETE');
                    reload();
                    return 'انمحت الرسالة.';
                  })
                }
              />
            </div>
          </li>
        ))}
      </ul>
      <Pager {...pager} />
    </>
  );
}
