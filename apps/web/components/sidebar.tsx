'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ThemeSwitcher } from './theme-switcher';

type RouteItem = { href: string; label: string; icon: 'overview' | 'simulator' | 'activity' | 'docs' };

const links: RouteItem[] = [
  { href: '/', label: 'Vue d’ensemble', icon: 'overview' },
  { href: '/simulator', label: 'Simulateur', icon: 'simulator' },
  { href: '/transactions', label: 'Transactions', icon: 'activity' },
  { href: '/docs', label: 'API & documentation', icon: 'docs' },
];

function Icon({ name }: { name: RouteItem['icon'] | 'menu' | 'collapse' }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (name === 'overview') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>;
  if (name === 'simulator') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><rect x="6.5" y="2.8" width="11" height="18.4" rx="3"/><path d="M9.5 6h5M10 17.5h4"/><circle cx="12" cy="11.5" r="2"/></svg>;
  if (name === 'activity') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M4 7h15l-3-3M20 17H5l3 3"/><path d="M17 4l3 3-3 3M7 14l-3 3 3 3"/></svg>;
  if (name === 'docs') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M14 3.5v4h4M8.5 12h7M8.5 15.5h7"/></svg>;
  if (name === 'menu') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M4 6h16M4 12h16M4 18h16"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="m14.5 5-7 7 7 7"/></svg>;
}

function active(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const open = () => setDrawerOpen(true);
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setDrawerOpen(false); };
    window.addEventListener('psa-open-nav', open);
    window.addEventListener('keydown', closeOnEscape);
    return () => { window.removeEventListener('psa-open-nav', open); window.removeEventListener('keydown', closeOnEscape); };
  }, []);
  useEffect(() => setDrawerOpen(false), [pathname]);

  return <>
    {drawerOpen && <button className="drawer-scrim" aria-label="Fermer le menu" onClick={() => setDrawerOpen(false)} />}
    <motion.aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${drawerOpen ? 'sidebar-open' : ''}`} initial={false} animate={{ width: collapsed ? 76 : 248 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} aria-label="Navigation principale">
      <div className="sidebar-brand-row">
        <Link className="sidebar-brand" href="/" aria-label="Payment Sandbox Africa — accueil">
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M7 11h7l4 5h7M22 11l3 5-3 5M10 21h5"/></svg></span>
          <span className="brand-copy"><strong>PAYMENT SANDBOX</strong><small>AFRICA · CONSOLE DE TEST</small></span>
        </Link>
        <button className="collapse-button" onClick={() => setCollapsed(v => !v)} aria-label={collapsed ? 'Développer la navigation' : 'Réduire la navigation'} aria-expanded={!collapsed}><Icon name="collapse"/></button>
      </div>
      <div className="sidebar-section-label">ESPACE DÉVELOPPEUR</div>
      <nav className="sidebar-nav" aria-label="Pages">
        {links.map(({ href, label, icon }) => {
          const selected = active(pathname, href);
          return <Link className={`sidebar-link ${selected ? 'is-active' : ''}`} href={href} key={href} title={collapsed ? label : undefined} aria-label={label} aria-current={selected ? 'page' : undefined}>
            {selected && <motion.span className="sidebar-active-bg" layoutId="warm-sage-active" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
            <Icon name={icon}/><span className="sidebar-link-label">{label}</span><span className="sidebar-chevron" aria-hidden="true">›</span>
          </Link>;
        })}
      </nav>
      <ThemeSwitcher />
      <div className="sidebar-spacer" />
      <Link className="sidebar-promo" href="/docs">
        <span className="promo-icon" aria-hidden="true">↗</span><span className="promo-copy"><strong>Prêt à intégrer ?</strong><small>Consulter les guides API</small></span><span className="promo-arrow" aria-hidden="true">→</span>
      </Link>
      <div className="sidebar-profile"><span className="profile-avatar">PH</span><span className="profile-copy"><strong>Session sandbox</strong><small>Accès développeur</small></span><span className="profile-status" aria-label="Environnement de test" title="Environnement de test" /></div>
    </motion.aside>
    <nav className="mobile-tabs" aria-label="Navigation rapide">
      {links.map(({ href, label, icon }) => { const selected = active(pathname, href); return <Link href={href} key={href} aria-label={label} aria-current={selected ? 'page' : undefined} className={`mobile-tab ${selected ? 'is-active' : ''}`}><Icon name={icon}/><span>{label}</span></Link>; })}
      <button className="mobile-tab mobile-menu-button" aria-label="Ouvrir le menu" onClick={() => window.dispatchEvent(new Event('psa-open-nav'))}><Icon name="menu"/><span>Menu</span></button>
    </nav>
  </>;
}
