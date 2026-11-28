'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type RouteItem = { href: string; label: string; icon: 'overview' | 'simulator' | 'activity' | 'docs' };

const links: RouteItem[] = [
  { href: '/', label: 'Vue d’ensemble', icon: 'overview' },
  { href: '/simulator', label: 'Simulateur', icon: 'simulator' },
  { href: '/transactions', label: 'Transactions', icon: 'activity' },
  { href: '/docs', label: 'API & documentation', icon: 'docs' },
];

function LineIcon({ name }: { name: RouteItem['icon'] }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (name === 'overview') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>;
  if (name === 'simulator') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><rect x="6.5" y="2.8" width="11" height="18.4" rx="3"/><path d="M9.5 6h5M10 17.5h4"/><circle cx="12" cy="11.5" r="2.1"/></svg>;
  if (name === 'activity') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M4 7h15l-3-3M20 17H5l3 3"/><path d="M17 4l3 3-3 3M7 14l-3 3 3 3"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M14 3.5v4h4M8.5 12h7M8.5 15.5h7"/></svg>;
}

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar" aria-label="Navigation rapide">
      <Link className="rail-brand" href="/" aria-label="Payment Sandbox Africa — accueil">
        <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M7 11h7l4 5h7M22 11l3 5-3 5M10 21h5"/></svg></span>
      </Link>
      <span className="rail-separator" />
      <nav className="rail-nav" aria-label="Accès aux pages">
        {links.map(({ href, label, icon }) => (
          <Link className={`rail-link ${isActive(pathname, href) ? 'active' : ''}`} href={href} key={href} title={label} aria-label={label} aria-current={isActive(pathname, href) ? 'page' : undefined}>
            <LineIcon name={icon} />
            <span className="rail-tooltip">{label}</span>
          </Link>
        ))}
      </nav>
      <div className="rail-bottom">
        <span className="rail-test" title="Environnement de simulation">TEST</span>
        <Link className="rail-avatar" href="/login" title="Session sandbox" aria-label="Session sandbox">PH</Link>
      </div>
    </aside>
  );
}

export function BottomDock() {
  const pathname = usePathname();
  return (
    <nav className="bottom-dock" aria-label="Navigation principale">
      {[
        { href: '/', label: 'Accueil', icon: 'overview' as const },
        { href: '/transactions', label: 'Activité', icon: 'activity' as const },
        { href: '/simulator', label: 'Simuler', icon: 'simulator' as const },
        { href: '/docs', label: 'API', icon: 'docs' as const },
      ].map(({ href, label, icon }) => (
        <Link className={`dock-link ${isActive(pathname, href) ? 'active' : ''}`} href={href} key={href} aria-label={label} aria-current={isActive(pathname, href) ? 'page' : undefined}>
          <LineIcon name={icon} /><span>{label}</span>
        </Link>
      ))}
      <Link className="dock-add" href="/simulator" aria-label="Nouvelle simulation" title="Nouvelle simulation">＋</Link>
    </nav>
  );
}
