'use client';

import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { Compare } from '../compare';

const THRESHOLD = 48;
const ROWS = Array.from({ length: 30 }, (_, index) => index + 1);

function markSubs(
  subsRef: React.RefObject<number>,
  subsLabel: React.RefObject<HTMLSpanElement | null>,
) {
  subsRef.current += 1;
  if (subsLabel.current) subsLabel.current.textContent = String(subsRef.current);
}

function markMoved(
  movedLabel: React.RefObject<HTMLSpanElement | null>,
  delta: number,
) {
  if (movedLabel.current) movedLabel.current.textContent = String(Math.abs(Math.round(delta)));
}

function applyVisibility(current: number, delta: number, setVisible: (value: boolean) => void) {
  if (current <= 0) setVisible(true);
  else setVisible(delta < 0);
}

function LegacyScroll() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const subsRef = useRef(0);
  const subsLabel = useRef<HTMLSpanElement>(null);
  const movedLabel = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);

  const handleScroll = (current: number, last: number) => {
    const delta = current - last;
    markMoved(movedLabel, delta);
    if (Math.abs(delta) < THRESHOLD) return last;
    applyVisibility(current, delta, setVisible);
    return current;
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    markSubs(subsRef, subsLabel);
    markMoved(movedLabel, 0);

    let lastScrollY = el.scrollTop;
    const onScroll = () => {
      lastScrollY = handleScroll(el.scrollTop, lastScrollY);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [handleScroll]);

  return (
    <ColumnBody
      scrollerRef={scrollerRef}
      subsLabel={subsLabel}
      movedLabel={movedLabel}
      visible={visible}
      note="handleScroll создаётся на рендер и стоит в зависимостях. Шапка спряталась — слушатель новый, прошлая позиция обнулилась."
      code={beforeCode}
    />
  );
}

function FreshScroll() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const subsRef = useRef(0);
  const subsLabel = useRef<HTMLSpanElement>(null);
  const movedLabel = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);

  const onScrollDelta = useEffectEvent((current: number, last: number) => {
    const delta = current - last;
    markMoved(movedLabel, delta);
    if (Math.abs(delta) < THRESHOLD) return last;
    applyVisibility(current, delta, setVisible);
    return current;
  });

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    markSubs(subsRef, subsLabel);

    let lastScrollY = el.scrollTop;
    const onScroll = () => {
      lastScrollY = onScrollDelta(el.scrollTop, lastScrollY);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <ColumnBody
      scrollerRef={scrollerRef}
      subsLabel={subsLabel}
      movedLabel={movedLabel}
      visible={visible}
      note="useEffectEvent вызывает свежий обработчик. В зависимостях эффекта его нет — слушатель один, прошлая позиция не обнуляется."
      code={afterCode}
    />
  );
}

function ColumnBody({
  scrollerRef,
  subsLabel,
  movedLabel,
  visible,
  note,
  code,
}: {
  scrollerRef: React.RefObject<HTMLDivElement | null>;
  subsLabel: React.RefObject<HTMLSpanElement | null>;
  movedLabel: React.RefObject<HTMLSpanElement | null>;
  visible: boolean;
  note: string;
  code: string;
}) {
  return (
    <>
      <p className="hint">{note}</p>
      <div className="stats">
        <div className="stat">
          <b ref={subsLabel}>0</b>
          <span>раз создан слушатель</span>
        </div>
      </div>
      <div className="header-slot" data-open={visible ? 'true' : 'false'}>
        <div>
          <div className="site-header">Шапка сайта</div>
        </div>
      </div>
      <div className="scroller" ref={scrollerRef}>
        {ROWS.map(row => (
          <div className="row" key={row}>Блок {String(row).padStart(2, '0')}</div>
        ))}
      </div>
      <p className="meter">набрано с прошлой позиции: <span ref={movedLabel}>0</span> px, порог {THRESHOLD}</p>
      <pre>{code}</pre>
    </>
  );
}

const beforeCode = `const handleScroll = (current, last) => {
  const delta = current - last;
  if (Math.abs(delta) < THRESHOLD) return last;
  setVisible(delta < 0);
  return current;
};

useEffect(() => {
  let lastScrollY = el.scrollTop;

  const onScroll = () => {
    lastScrollY = handleScroll(el.scrollTop, lastScrollY);
  };

  el.addEventListener('scroll', onScroll);
  return () => el.removeEventListener('scroll', onScroll);
}, [handleScroll]);`;

const afterCode = `const onScrollDelta = useEffectEvent((current, last) => {
  const delta = current - last;
  if (Math.abs(delta) < THRESHOLD) return last;
  setVisible(delta < 0);
  return current;
});

useEffect(() => {
  let lastScrollY = el.scrollTop;

  const onScroll = () => {
    lastScrollY = onScrollDelta(el.scrollTop, lastScrollY);
  };

  el.addEventListener('scroll', onScroll);
  return () => el.removeEventListener('scroll', onScroll);
}, []);`;

const MAX_NEWS = 12;

type News = { id: number; title: string };

function twoMore(count: number): News[] {
  return [1, 2].map(step => {
    const n = count + step;
    return { id: n, title: `Новость ${String(n).padStart(2, '0')}` };
  });
}

function appendTwo(list: News[]) {
  if (list.length >= MAX_NEWS) return list;
  return [...list, ...twoMore(list.length)];
}

const FIRST_NEWS = twoMore(0);

function LoadBody({
  items,
  observersLabel,
  sentinelRef,
  note,
  code,
}: {
  items: News[];
  observersLabel: React.RefObject<HTMLSpanElement | null>;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
  note: string;
  code: string;
}) {
  return (
    <>
      <p className="hint">{note}</p>
      <div className="stats">
        <div className="stat">
          <b>{items.length}</b>
          <span>новостей в ленте</span>
        </div>
        <div className="stat">
          <b ref={observersLabel}>0</b>
          <span>раз создан наблюдатель</span>
        </div>
      </div>
      <div className="card-list feed">
        {items.map(item => (
          <div className="flat" key={item.id}>{item.title}</div>
        ))}
        <div className="banner wait" ref={sentinelRef}>Конец ленты</div>
      </div>
      <pre>{code}</pre>
    </>
  );
}

function LegacyLoad() {
  "use no memo";
  const [items, setItems] = useState(FIRST_NEWS);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observersRef = useRef(0);
  const observersLabel = useRef<HTMLSpanElement>(null);

  const onTrigger = useCallback(() => {
    setItems(appendTwo);
  }, [items.length]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    observersRef.current += 1;
    if (observersLabel.current) observersLabel.current.textContent = String(observersRef.current);

    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) onTrigger();
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [onTrigger]);

  return (
    <LoadBody
      items={items}
      observersLabel={observersLabel}
      sentinelRef={sentinelRef}
      note="onTrigger в зависимостях. Пока конец ленты виден, новый наблюдатель сразу добавляет ещё две новости."
      code={loadBeforeCode}
    />
  );
}

function FreshLoad() {
  const [items, setItems] = useState(FIRST_NEWS);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observersRef = useRef(0);
  const observersLabel = useRef<HTMLSpanElement>(null);

  const onTrigger = useEffectEvent(() => {
    setItems(appendTwo);
  });

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    observersRef.current += 1;
    if (observersLabel.current) observersLabel.current.textContent = String(observersRef.current);

    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) onTrigger();
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <LoadBody
      items={items}
      observersLabel={observersLabel}
      sentinelRef={sentinelRef}
      note="Наблюдатель один. Конец виден, но вторая порция не берётся: useEffectEvent вызывает свежую onTrigger без новой подписки."
      code={loadAfterCode}
    />
  );
}

const loadBeforeCode = `const onTrigger = () => {
  setItems(list => [...list, ...twoMore(list.length)]);
};

useEffect(() => {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) onTrigger();
  });
  observer.observe(sentinel);
  return () => observer.disconnect();
}, [onTrigger]);`;

const loadAfterCode = `const onTrigger = useEffectEvent(() => {
  setItems(list => [...list, ...twoMore(list.length)]);
});

useEffect(() => {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) onTrigger();
  });
  observer.observe(sentinel);
  return () => observer.disconnect();
}, []);`;

export default function EffectEventPage() {
  return (
    <>
      <Compare
        title="useEffectEvent"
        purpose="Подписка живёт одна, а данные внутри неё всегда свежие. Для длительных подписок, которые нельзя создавать заново на каждый рендер."
        lead="Прокрути блок. Слева handleScroll в зависимостях — шапка спряталась, слушатель новый. Справа useEffectEvent: слушатель один, прошлая позиция не обнуляется."
        before={<LegacyScroll />}
        after={<FreshScroll />}
      />
      <section className="form-block">
        <h2>Подгрузка</h2>
        <p className="lead">Конец ленты уже на экране, каждая подгрузка добавляет две новости. Слева наблюдатель создаётся заново и, пока конец виден, берёт ещё порцию. Справа он один и добавляет две новости один раз.</p>
        <div className="cols">
          <section className="col col-before">
            <h2>Было</h2>
            <LegacyLoad />
          </section>
          <section className="col col-after">
            <h2>Стало</h2>
            <FreshLoad />
          </section>
        </div>
      </section>
    </>
  );
}
