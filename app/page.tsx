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
    text: 'Напиши текст во вкладке и переключись. Слева текст пропадает. Справа остаётся, а таймер скрытой вкладки останавливается.',
  },
  {
    href: '/action-state',
    title: 'useActionState',
    text: 'Нажми медленную сортировку и сразу быструю. Слева на экране остаётся устаревший ответ. Справа побеждает последний клик.',
  },
  {
    href: '/optimistic',
    title: 'useOptimistic',
    text: 'Сними карточку. Слева она ждёт ответ сервера 1.2 с. Справа исчезает сразу.',
  },
  {
    href: '/compiler',
    title: 'React Compiler',
    text: 'Нажми «В избранное» у одной квартиры. Слева перерисуются все карточки. Справа только нажатая.',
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
