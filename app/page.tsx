import Link from 'next/link';

const demos = [
  {
    href: '/effect-event',
    title: 'useEffectEvent',
    text: 'Хук для обработчика внутри эффекта: подписка одна, а данные внутри всегда свежие.',
  },
  {
    href: '/activity',
    title: 'Activity',
    text: 'Компонент, который прячет блок без unmount: DOM и state остаются.',
  },
  {
    href: '/action-state',
    title: 'useActionState',
    text: 'Хук для хранения результата последнего действия и его состояния выполнения (pending). Стейт для асинхронных функций, удобно для валидации форм, ошибок сервера, успешного результата и сообщений пользователю',
  },
  {
    href: '/optimistic',
    title: 'useOptimistic',
    text: 'Хук для временной заглушки, пока ждём ответ сервера.',
  },
  {
    href: '/compiler',
    title: 'React Compiler',
    text: 'Сборка, которая сама мемоизирует код. Ручные useMemo и useCallback для этого не нужны.',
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
