import Link from 'next/link';
import './globals.css';

const links = [
  { href: '/effect-event', label: 'useEffectEvent' },
  { href: '/activity', label: 'Activity' },
  { href: '/action-state', label: 'useActionState' },
  { href: '/optimistic', label: 'useOptimistic' },
  { href: '/compiler', label: 'Compiler' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <header className="nav">
          <Link href="/" className="brand">React 19.2</Link>
          <nav>
            {links.map(link => (
              <Link key={link.href} href={link.href}>{link.label}</Link>
            ))}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
