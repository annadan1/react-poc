'use client';

import { Activity, useState } from 'react';
import { Compare } from '../compare';

const NAMES = ['План 1', 'План 2'];

function TabPanel({ name }: { name: string }) {
  const [text, setText] = useState('');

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

  return (
    <>
      <p className="hint">В дереве только активная вкладка. Уход уничтожает текст.</p>
      <div className="tabs">
        {NAMES.map((name, index) => (
          <button key={name} type="button" data-on={index === active} onClick={() => setActive(index)}>
            {name}
          </button>
        ))}
      </div>
      <TabPanel key={active} name={NAMES[active]} />
      <pre>{beforeCode}</pre>
    </>
  );
}

function AfterTabs() {
  const [active, setActive] = useState(0);

  return (
    <>
      <p className="hint">Обе вкладки в дереве. Скрытая хранит текст.</p>
      <div className="tabs">
        {NAMES.map((name, index) => (
          <button key={name} type="button" data-on={index === active} onClick={() => setActive(index)}>
            {name}
          </button>
        ))}
      </div>
      {NAMES.map((name, index) => (
        <Activity key={name} mode={index === active ? 'visible' : 'hidden'}>
          <TabPanel name={name} />
        </Activity>
      ))}
      <pre>{afterCode}</pre>
    </>
  );
}

const beforeCode = `const [active, setActive] = useState(0);

{/* В дереве только активная вкладка */}
<TabPanel key={active} name={names[active]} />`;

const afterCode = `{names.map((name, index) => (
  <Activity
    key={name}
    mode={index === active ? 'visible' : 'hidden'}
  >
    <TabPanel name={name} />
  </Activity>
))}`;

export default function ActivityPage() {
  return (
    <Compare
      title="Activity"
      purpose="Прячет блок, но не уничтожает его. Текст и состояние остаются."
      lead="Напиши текст и открой вторую вкладку, потом вернись. Слева поле пустое. Справа текст на месте."
      before={<BeforeTabs />}
      after={<AfterTabs />}
    />
  );
}
