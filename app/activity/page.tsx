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

const cssHideCode = `<div style={{ display: isActive ? 'block' : 'none' }}>
  <Page />
</div>`;

function CssVsActivity() {
  return (
    <div className="diff-note">
      <p>
        Визуально почти то же можно получить обычным CSS.
        Но для React это не одно и то же.
      </p>
      <pre>{cssHideCode}</pre>
      <table className="diff-table">
        <thead>
          <tr>
            <th></th>
            <th><code>display: none</code></th>
            <th><code>{'<Activity mode="hidden">'}</code></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>DOM сохраняется</td>
            <td>да</td>
            <td>да</td>
          </tr>
          <tr>
            <td>React state сохраняется</td>
            <td>да</td>
            <td>да</td>
          </tr>
          <tr>
            <td>Элемент скрыт на экране</td>
            <td>да</td>
            <td>да</td>
          </tr>
          <tr>
            <td><code>useEffect</code> продолжает работать</td>
            <td>да</td>
            <td>нет, очищается</td>
          </tr>
          <tr>
            <td>Подписки продолжают работать</td>
            <td>да</td>
            <td>нет</td>
          </tr>
          <tr>
            <td>Таймеры продолжают работать</td>
            <td>да</td>
            <td>нет</td>
          </tr>
          <tr>
            <td>Обновления скрытого дерева</td>
            <td>обычный приоритет</td>
            <td>ниже приоритет</td>
          </tr>
          <tr>
            <td>React знает, что subtree скрыт</td>
            <td>нет</td>
            <td>да</td>
          </tr>
        </tbody>
      </table>
      <p>
        Activity — это между обычным unmount и скрытием через CSS:
        DOM и state остаются, а Effects очищаются, пока дерево скрыто.
      </p>
    </div>
  );
}

export default function ActivityPage() {
  return (
    <Compare
      title="Activity"
      purpose="Прячет блок, но не уничтожает его. Текст и состояние остаются."
      lead="Напиши текст и открой вторую вкладку, потом вернись. Слева поле пустое. Справа текст на месте."
      beforeCols={<CssVsActivity />}
      before={<BeforeTabs />}
      after={<AfterTabs />}
    />
  );
}
