import Link from 'next/link';

const demos = [
  {
    href: '/effect-event',
    title: 'useEffectEvent',
    text: 'useEffectEvent не создаёт новый эффект при каждом рендере',
  },
  {
    href: '/activity',
    title: 'Activity',
    text: 'Activity оставляет элемент в DOM. Слева текст в инпуте пропадает. Справа остаётся',
  },
  {
    href: '/action-state',
    title: 'useActionState',
    text: 'useActionState показывает самый последний ответ. Слева на экране может остаться устаревший ответ, так как приходит результат первого клика. Справа побеждает последний клик.',
  },
  {
    href: '/optimistic',
    title: 'useOptimistic',
    text: 'возвращает оптимистичное состояние, которое используется пока действие находится в режиме ожидания. Т.е. можно показывать заглушку, пока ждем ответ от сервера',
  },
  {
    href: '/compiler',
    title: 'React Compiler',
    text: 'Нажми «В избранное» у одной квартиры. Слева перерисуются все карточки. Справа только нажатая. compiler сам расставляет useMemo и useCallback, чтобы не перерисовывать все компоненты, а только те, которые действительно изменились',
  },
];

export default function HomePage() {
  return (
    <>
      <h1>Что изменилось в React 19.2</h1>
      <p className="lead">
        На каждой странице два живых примера.<br/>
        хуки Activity и useEffectEvent начиная с  19.2<br/>
        useActionState и useOptimistic появились в React 19.0<br/>
        React Compiler - React 19.2.
      </p>
      <div className="index-list">
        {demos.map(demo => (
          <Link key={demo.href} href={demo.href}>
            <strong>{demo.title}</strong>
            {demo.text}
          </Link>
        ))}
      </div>
    </>
  );
}
