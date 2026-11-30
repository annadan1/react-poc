'use client';

import { Activity, useEffect, useRef, useState } from 'react';
import { Compare } from '../compare';

function TabBody({ name }: { name: string }) {
  const [text, setText] = useState('');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="panel">
      <p className="hint">{name}</p>
      <input
        value={text}
        placeholder="напиши и уйди на другую вкладку"
        onChange={event => setText(event.target.value)}
      />
    </div>
  );
}

function BeforeTabs() {
  "use no memo";
  const [active, setActive] = useState(0);
  const names = ['План 1', 'План 2'];

  return (
    <>
      <p className="hint">В дереве только активная вкладка. Уход с неё уничтожает текст.</p>
      <div className="tabs">
        {names.map((name, index) => (
          <button key={name} type="button" data-on={index === active} onClick={() => setActive(index)}>
            {name}
          </button>
        ))}
      </div>
      <TabBody key={active} name={names[active]} />
    </>
  );
}

function AfterTabs() {
  const [active, setActive] = useState(0);
  const [alive, setAlive] = useState<[boolean, boolean]>([true, false]);
  const names = ['План 1', 'План 2'];
  const aliveRef = useRef(setAlive);
  aliveRef.current = setAlive;

  return (
    <>
      <p className="hint">
        Обе вкладки в дереве. Скрытая хранит текст
      </p>
      <div className="tabs">
        {names.map((name, index) => (
          <button key={name} type="button" data-on={index === active} onClick={() => setActive(index)}>
            {name}
          </button>
        ))}
      </div>
      {names.map((name, index) => (
        <Activity key={name} mode={index === active ? 'visible' : 'hidden'}>
          <TrackedTab
            name={name}
            onAlive={next => {
              aliveRef.current(current => {
                const copy: [boolean, boolean] = [current[0], current[1]];
                copy[index] = next;
                return copy;
              });
            }}
          />
        </Activity>
      ))}
    </>
  );
}

function TrackedTab({ name, onAlive }: { name: string; onAlive: (alive: boolean) => void }) {
  const onAliveRef = useRef(onAlive);
  onAliveRef.current = onAlive;
  const [text, setText] = useState('');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    onAliveRef.current(true);
    const id = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => {
      onAliveRef.current(false);
      window.clearInterval(id);
    };
  }, []);

  return (
    <div className="panel">
      <p className="hint">{name}</p>
      <input
        value={text}
        placeholder="напиши и уйди на другую вкладку"
        onChange={event => setText(event.target.value)}
      />
    </div>
  );
}

export default function ActivityPage() {
  return (
    <Compare
      title="Activity"
      purpose="Прячет блок, но не уничтожает его. Текст и состояние остаются"
      lead="Напиши что-нибудь, открой вторую вкладку, потом вернись. Слева поле пустое. Справа текст на месте"
      before={<BeforeTabs />}
      after={<AfterTabs />}
    />
  );
}
