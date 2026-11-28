import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { BottomDock, Sidebar } from '../components/sidebar';

export const metadata: Metadata = {
  title: 'Payment Sandbox Africa',
  description: 'Console développeur de simulation des paiements Mobile Money — aucun transfert réel.',
};

function CommandBar() {
  return (
    <header className="command-bar">
      <Link className="header-brand" href="/" aria-label="Payment Sandbox Africa — accueil">
        <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M7 11h7l4 5h7M22 11l3 5-3 5M10 21h5"/></svg></span>
        <span className="header-brand-copy"><strong>PAYMENT SANDBOX</strong><small>AFRICA · ESPACE DE TEST</small></span>
      </Link>
      <Link className="command-pill" href="/simulator">
        <span className="command-orb" aria-hidden="true">✦</span>
        <span className="command-copy"><strong>Accès rapide</strong><small>Lancer une simulation de paiement</small></span>
        <span className="command-key">↵</span>
      </Link>
      <div className="header-tools">
        <span className="header-status"><i /> MODE SANDBOX</span>
        <Link className="header-avatar" href="/login" aria-label="Session sandbox">PH</Link>
      </div>
    </header>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <div className="shell">
          <Sidebar />
          <div className="workspace">
            <CommandBar />
            <div className="main">{children}</div>
            <BottomDock />
          </div>
        </div>
      </body>
    </html>
  );
}
