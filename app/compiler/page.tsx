'use client';

import { useEffect, useRef, useState } from 'react';
import { Compare } from '../compare';

const flats = [
  { id: '1', title: 'первый', price: '1000' },
  { id: '2', title: 'второй', price: '2000' },
  { id: '3', title: 'третий', price: '3000' },
  { id: '4', title: 'четвертый', price: '4000' },
];

function FlatCard({
  title,
  price,
  liked,
  onToggle,
}: {
  title: string;
  price: string;
  liked: boolean;
  onToggle: () => void;
}) {
  const renders = useRef(0);
  const frame = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  renders.current += 1;

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
  });

  return (
    <div ref={frame} className="flat">
      <div>
        <b>{title}</b>
        <div>{price} · рендеров {ready ? renders.current : '…'}</div>
      </div>
      <button type="button" className={liked ? undefined : 'ghost'} onClick={onToggle}>
        В избранное
      </button>
    </div>
  );
}

function Row({
  flat,
  liked,
  toggle,
}: {
  flat: { id: string; title: string; price: string };
  liked: boolean;
  toggle: (id: string) => void;
}) {
  "use memo";

  return (
    <FlatCard
      title={flat.title}
      price={flat.price}
      liked={liked}
      onToggle={() => toggle(flat.id)}
    />
  );
}

function BeforeList() {
  "use no memo";
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setLiked(current => ({ ...current, [id]: !current[id] }));
  };

  return (
    <>
      <p className="hint">На списке нет «use memo». После клика toggle — новая функция, вспыхивает весь список.</p>
      <div className="card-list">
        {flats.map(flat => (
          <Row key={flat.id} flat={flat} liked={Boolean(liked[flat.id])} toggle={toggle} />
        ))}
      </div>
      <pre>{beforeCode}</pre>
    </>
  );
}

function AfterList() {
  "use memo";
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setLiked(current => ({ ...current, [id]: !current[id] }));
  };

  return (
    <>
      <p className="hint">«use memo» на списке и на строке. Компилятор запоминает toggle и рисует заново только карточку, у которой изменилось liked.</p>
      <div className="card-list">
        {flats.map(flat => (
          <Row key={flat.id} flat={flat} liked={Boolean(liked[flat.id])} toggle={toggle} />
        ))}
      </div>
      <pre>{afterCode}</pre>
    </>
  );
}

const beforeCode = `function Row({ flat, liked, toggle }) {
  return (
    <Card
      liked={liked}
      onToggle={() => toggle(flat.id)}
    />
  );
}

function List() {
  const toggle = (id) => {
    setLiked(current => ({ ...current, [id]: !current[id] }));
  };

  return flats.map(flat => (
    <Row key={flat.id} flat={flat} liked={liked[flat.id]} toggle={toggle} />
  ));
}`;

const afterCode = `function Row({ flat, liked, toggle }) {
  "use memo";

  return (
    <Card
      liked={liked}
      onToggle={() => toggle(flat.id)}
    />
  );
}

function List() {
  "use memo";

  const toggle = (id) => {
    setLiked(current => ({ ...current, [id]: !current[id] }));
  };

  return flats.map(flat => (
    <Row key={flat.id} flat={flat} liked={liked[flat.id]} toggle={toggle} />
  ));
}`;

export default function CompilerPage() {
  return (
    <Compare
      title="React Compiler"
      purpose="Ручные useMemo и useCallback для этого не нужны. Расставляет автоматически  под капотом."
      lead="Компилятор включён в режиме annotation и мемоизирует только функции с «use memo». Слева этой директивы нет. Справа она стоит на списке и на строке. Нажми «В избранное» у одной карточки: слева вспыхнут все, справа только нажатая."
      before={<BeforeList />}
      after={<AfterList />}
    />
  );
}
