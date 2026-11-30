'use client';

import { startTransition, useActionState, useState } from 'react';
import { Compare } from '../compare';

type Sort = 'cheap' | 'expensive';

type Flat = { id: string; name: string; price: number };

type ListState = { sort: Sort; cards: Flat[] };

const FLATS: Flat[] = [
  { id: '1', name: 'Студия', price: 12 },
  { id: '2', name: '1-комнатная', price: 18 },
  { id: '3', name: '2-комнатная', price: 27 },
  { id: '4', name: '3-комнатная', price: 34 },
];

const TITLES: Record<Sort, string> = {
  cheap: 'сначала дешёвые',
  expensive: 'сначала дорогие',
};

function wait(ms: number) {
  return new Promise(resolve => {
    window.setTimeout(resolve, ms);
  });
}

async function load(sort: Sort): Promise<ListState> {
  await wait(sort === 'cheap' ? 1400 : 350);
  const cards = [...FLATS].sort((a, b) => (
    sort === 'cheap' ? a.price - b.price : b.price - a.price
  ));
  return { sort, cards };
}

const initial = loadSync('expensive');

function loadSync(sort: Sort): ListState {
  const cards = [...FLATS].sort((a, b) => (
    sort === 'cheap' ? a.price - b.price : b.price - a.price
  ));
  return { sort, cards };
}

function ListView({
  cards,
  lastClick,
  shown,
  pending,
}: {
  cards: Flat[];
  lastClick: Sort;
  shown: Sort;
  pending: boolean;
}) {
  const matches = shown === lastClick;
  let tone = 'good';
  let text = `На экране «${TITLES[shown]}» — это последний клик.`;
  if (pending) {
    tone = 'wait';
    text = 'Запрос ещё идёт.';
  }
  else if (!matches) {
    tone = 'bad';
    text = `На экране «${TITLES[shown]}», а последней нажали «${TITLES[lastClick]}». Это устаревший ответ.`;
  }

  return (
    <>
      <p className={`banner ${tone}`}>{text}</p>
      <div className="card-list">
        {cards.map(card => (
          <div className="flat" key={card.id}>
            <span>{card.name}</span>
            <b>{card.price} млн</b>
          </div>
        ))}
      </div>
    </>
  );
}

function BeforeList() {
  const [shown, setShown] = useState(initial);
  const [lastClick, setLastClick] = useState<Sort>('expensive');
  const [inFlight, setInFlight] = useState(0);

  const choose = (sort: Sort) => {
    setLastClick(sort);
    setInFlight(count => count + 1);
    load(sort).then(result => {
      setShown(result);
      setInFlight(count => count - 1);
    });
  };

  return (
    <>
      <p className="hint">Два запроса бегут параллельно. Кто ответил последним, тот и рисуется — даже если кликнули его раньше.</p>
      <SortButtons selected={lastClick} onChoose={choose} />
      <ListView cards={shown.cards} lastClick={lastClick} shown={shown.sort} pending={inFlight > 0} />
      <pre>{beforeListCode}</pre>
    </>
  );
}

function AfterList() {
  const [lastClick, setLastClick] = useState<Sort>('expensive');
  const [state, dispatch, isPending] = useActionState(
    async (_previous: ListState, sort: Sort) => load(sort),
    initial,
  );

  const choose = (sort: Sort) => {
    setLastClick(sort);
    startTransition(() => {
      dispatch(sort);
    });
  };

  return (
    <>
      <p className="hint">useActionState выполняет клики по очереди. На экране остаётся результат последнего, isPending един на всю очередь.</p>
      <SortButtons selected={lastClick} onChoose={choose} />
      <ListView cards={state.cards} lastClick={lastClick} shown={state.sort} pending={isPending} />
      <pre>{afterListCode}</pre>
    </>
  );
}

const beforeListCode = `const [shown, setShown] = useState(initial);
const [inFlight, setInFlight] = useState(0);

function choose(sort) {
  setInFlight(count => count + 1);
  load(sort).then(result => {
    setShown(result);
    setInFlight(count => count - 1);
  });
}`;

const afterListCode = `const [state, dispatch, isPending] = useActionState(
  async (previous, sort) => load(sort),
  initial,
);

function choose(sort) {
  startTransition(() => {
    dispatch(sort);
  });
}`;

type FormResult = { message: string; error: string };

const emptyForm: FormResult = { message: '', error: '' };

function sendRequest(name: string) {
  const value = name.trim();

  return wait(800).then(() => {
    if (!value) {
      throw new Error('Напишите имя');
    }

    if (value.toLowerCase() === 'ошибка') {
      throw new Error('Не удалось отправить');
    }

    return `Заявка принята, ${value}`;
  });
}

function BeforeForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get('name') ?? '');
    setPending(true);
    setMessage('');
    setError('');

    sendRequest(name).then(text => {
      setMessage(text);
    }).catch((reason: unknown) => {
      const text = reason instanceof Error ? reason.message : 'Не удалось отправить';
      setError(text);
    }).finally(() => {
      setPending(false);
      form.reset();
    });
  };

  return (
    <>
      <p className="hint">три отдельных useState: pending на отправку, message на успешный ответ и error на ошибку.</p>
      <form className="form-demo" onSubmit={onSubmit}>
        <input name="name" placeholder="Имя" disabled={pending} />
        <button type="submit" disabled={pending}>{pending ? 'Отправляем' : 'Отправить'}</button>
        {error ? <p className="banner bad">{error}</p> : null}
        {message ? <p className="banner good">{message}</p> : null}
      </form>
      <pre>{beforeFormCode}</pre>
    </>
  );
}

async function submitRequest(_previous: FormResult, formData: FormData): Promise<FormResult> {
  try {
    const message = await sendRequest(String(formData.get('name') ?? ''));
    return { message, error: '' };
  }
  catch (reason) {
    const error = reason instanceof Error ? reason.message : 'Не удалось отправить';
    return { message: '', error };
  }
}

function AfterForm() {
  const [state, submit, isPending] = useActionState(submitRequest, emptyForm);

  return (
    <>
      <p className="hint">message и error лежат в объекте state, а isPending — третье значение из того же хука.</p>
      <form className="form-demo" action={submit}>
        <input name="name" placeholder="Имя" />
        <button type="submit" disabled={isPending}>{isPending ? 'Отправляем' : 'Отправить'}</button>
        {state.error ? <p className="banner bad">{state.error}</p> : null}
        {state.message ? <p className="banner good">{state.message}</p> : null}
      </form>
      <pre>{afterFormCode}</pre>
    </>
  );
}

const beforeFormCode = `const [pending, setPending] = useState(false);
const [message, setMessage] = useState('');
const [error, setError] = useState('');

function onSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = new FormData(form).get('name');
  setPending(true);
  setMessage('');
  setError('');

  send(name).then((text) => {
    setMessage(text);
  }).catch((reason) => {
    setError(reason.message);
  }).finally(() => {
    setPending(false);
    form.reset();
  });
}

<form onSubmit={onSubmit}>
  <input name="name" disabled={pending} />
  <button disabled={pending}>
    {pending ? 'Отправляем' : 'Отправить'}
  </button>
</form>`;

const afterFormCode = `const emptyForm: FormResult = { message: '', error: '' };

async function submitRequest(_previous: FormResult, formData: FormData): Promise<FormResult> {
  try {
    const message = await sendRequest(String(formData.get('name') ?? ''));
    return { message, error: '' };
  }
  catch (reason) {
    const error = reason instanceof Error ? reason.message : 'Не удалось отправить';
    return { message: '', error };
  }
}
  
const [state, submit, isPending] = useActionState(
  submitRequest,
  emptyForm,
);

<form action={submit}>
  <input name="name" />
  <button disabled={isPending}>
    {isPending ? 'Отправляем' : 'Отправить'}
  </button>
  {state.error}
  {state.message}
</form>`;

function SortButtons({
  selected,
  onChoose,
}: {
  selected: Sort;
  onChoose: (sort: Sort) => void;
}) {
  return (
    <div className="actions">
      <button type="button" data-on={selected === 'cheap'} onClick={() => onChoose('cheap')}>
        Дешёвые · 1.4 с
      </button>
      <button type="button" data-on={selected === 'expensive'} onClick={() => onChoose('expensive')}>
        Дорогие · 0.3 с
      </button>
    </div>
  );
}

export default function ActionStatePage() {
  const [reset, setReset] = useState(0);

  return (
    <>
      <Compare
        title="useActionState"
        purpose="Запоминает результат действия и показывает, идёт ли запрос. Если нажать несколько раз подряд, на экране останется ответ последнего нажатия."
        lead="Список уже отсортирован «сначала дорогие». Нажми «Дешёвые», и сразу, не дожидаясь, «Дорогие». Слева через секунду список снова станет дешёвым. Справа останется дорогим."
        before={<BeforeList key={reset} />}
        after={<AfterList key={`after-${reset}`} />}
      />
      <div className="actions">
        <button type="button" className="ghost" onClick={() => setReset(value => value + 1)}>
          Сбросить оба списка
        </button>
      </div>
      <section className="notes">
        <h2>Что ещё даёт хук</h2>
        <p>
          <b>Форма.</b> Функцию можно повесить прямо на форму. По кнопке «Отправить» React сам её вызовет и передаст поля.
          Пока ждём бэк, <code>isPending</code> равен true — на кнопке можно написать «Отправляем», отдельный стейт загрузки не нужен.
        </p>
        <p>
          <b>Ответ с бэка.</b> Что функция вернула, то и появляется на экране. Не нужно после запроса руками вызывать setState и раскладывать ответ по переменным.
        </p>
        <p>
          <b>Ошибка.</b> Если бэк ответил ошибкой, её можно вернуть из той же функции, рядом с данными. <code>isPending</code> при этом сам становится false.
          Слева это делают руками.
        </p>
      </section>
      <section className="form-block">
        <h2>Форма</h2>
        <p className="lead">Отправь пустое имя или слово «ошибка», потом обычное имя.</p>
        <div className="cols">
          <section className="col col-before">
            <h2>Было</h2>
            <BeforeForm key={`form-before-${reset}`} />
          </section>
          <section className="col col-after">
            <h2>Стало</h2>
            <AfterForm key={`form-after-${reset}`} />
          </section>
        </div>
      </section>
    </>
  );
}
