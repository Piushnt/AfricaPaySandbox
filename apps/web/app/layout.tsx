import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '../components/sidebar';
import { RouteTransition } from '../components/route-transition';
import { ThemeProvider } from '../components/theme-provider';

export const metadata: Metadata = {
  title: 'Payment Sandbox Africa',
  description: 'Console développeur de simulation des paiements Mobile Money — aucun transfert réel.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <ThemeProvider>
          <div className="shell">
            <Sidebar />
            <div className="workspace">
              <main className="main"><RouteTransition>{children}</RouteTransition></main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
