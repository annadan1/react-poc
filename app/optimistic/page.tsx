'use client';

import { useOptimistic, useState } from 'react';
import { Compare } from '../compare';

type Message = {
  id: string;
  text: string;
  sending?: boolean;
};

function wait(ms: number) {
  return new Promise(resolve => {
    window.setTimeout(resolve, ms);
  });
}

function deliver(text: string) {
  const value = text.trim();

  return wait(1200).then(() => {
    if (!value) {
      throw new Error('Напишите сообщение');
    }

    if (value.toLowerCase() === 'ошибка') {
      throw new Error('Бэк ответил 500');
    }

    return { id: crypto.randomUUID(), text: value };
  });
}

function MessageList({ messages }: { messages: Message[] }) {
  if (messages.length === 0) {
    return <p className="hint">Сообщений пока нет.</p>;
  }

  return (
    <div className="card-list">
      {messages.map(message => (
        message.sending
          ? <p className="banner wait" key={message.id}>{message.text} — отправка...</p>
          : <div className="flat" key={message.id}>{message.text}</div>
      ))}
    </div>
  );
}

function BeforeForm() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState<string | null>(null);
  const [error, setError] = useState('');

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const text = String(new FormData(form).get('text') ?? '');
    setError('');
    setSending(text);

    try {
      const saved = await deliver(text);
      setMessages(current => [...current, saved]);
      setSending(null);
    }
    catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Не удалось отправить';
      setError(message);
    }
    finally {
      form.reset();
    }
  };

  const shown: Message[] = sending
    ? [...messages, { id: 'sending', text: sending, sending: true }]
    : messages;

  return (
    <>
      <p className="hint">Два стейта: список и отдельно «отправка...». При 500 вторую строку забыли убрать.</p>
      <MessageList messages={shown} />
      {error ? <p className="banner bad">{error}</p> : null}
      <form className="form-demo" onSubmit={send}>
        <input name="text" placeholder="Сообщение" />
        <button type="submit">Отправить</button>
      </form>
      <pre>{beforeCode}</pre>
    </>
  );
}

function AfterForm() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState('');
  const [shown, addSending] = useOptimistic(
    messages,
    (list: Message[], text: string) => [
      ...list,
      { id: `sending-${list.length}`, text, sending: true },
    ],
  );

  const send = async (formData: FormData) => {
    const text = String(formData.get('text') ?? '');
    setError('');
    addSending(text);

    try {
      const saved = await deliver(text);
      setMessages(current => [...current, saved]);
    }
    catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Не удалось отправить';
      setError(message);
    }
  };

  return (
    <>
      <p className="hint">Пока запрос идёт, в списке строка «отправка...». Ответ с бэка её заменяет. При 500 в список ничего не пишем, и строка пропадает.</p>
      <MessageList messages={shown} />
      {error ? <p className="banner bad">{error}</p> : null}
      <form className="form-demo" action={send}>
        <input name="text" placeholder="Сообщение" />
        <button type="submit">Отправить</button>
      </form>
      <pre>{afterCode}</pre>
    </>
  );
}

const beforeCode = `const [messages, setMessages] = useState([]);
const [sending, setSending] = useState(null);

async function send(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const text = String(new FormData(form).get('text') ?? '');
  setError('');
  setSending(text);

  try {
    const saved = await deliver(text);
    setMessages(current => [...current, saved]);
    setSending(null);
  }
  catch (reason) {
    setError(reason.message);
  }
  finally {
    form.reset();
  }
}`;

const afterCode = `const [messages, setMessages] = useState([]);
const [shown, addSending] = useOptimistic(
  messages,
  (list, text) => [...list, { text, sending: true }],
);

async function send(formData) {
  const text = String(formData.get('text') ?? '');
  setError('');
  addSending(text);

  try {
    const saved = await deliver(text);
    setMessages(current => [...current, saved]);
  }
  catch (reason) {
    setError(reason.message);
  }
}`;

export default function OptimisticPage() {
  const [reset, setReset] = useState(0);

  return (
    <>
      <Compare
        title="useOptimistic"
        purpose="Показывает заглушку до ответа сервера, какой-то временный экран пока идет запрос."
        lead="Напиши сообщение и отправь. «отправка...» видна, пока бэк не ответил. Слово «ошибка» — ответ 500."
        before={<BeforeForm key={reset} />}
        after={<AfterForm key={`after-${reset}`} />}
      />
      <div className="actions">
        <button type="button" className="ghost" onClick={() => setReset(value => value + 1)}>
          Очистить
        </button>
      </div>
    </>
  );
}
