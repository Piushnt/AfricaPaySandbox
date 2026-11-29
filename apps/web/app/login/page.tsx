'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ThemeSwitcher } from '../../components/theme-switcher';

const DEMO_EMAIL = 'demo@sandbox.local';
const DEMO_PASSWORD = 'Sandbox-Demo-Only!';
const demoAvailable = process.env.NODE_ENV !== 'production';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/v1/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message ?? 'Connexion refusée. Vérifiez les identifiants.');
      }
      router.replace('/');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Erreur de connexion');
    } finally {
      setBusy(false);
    }
  }

  function useDemoCredentials() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError('');
  }

  return <main className="login-page"><div className="login-card">
    <div className="login-theme-slot"><ThemeSwitcher /></div>
    <a href="/" className="brand" aria-label="Payment Sandbox Africa — accueil"><span className="brand-mark" aria-hidden="true">↗</span><span>PAYMENT<br/>SANDBOX <i>AFRICA</i></span></a>
    <span className="eyebrow">ACCÈS DÉVELOPPEUR</span><h1>Connexion sandbox</h1><p>Connectez-vous pour lancer et consulter des simulations.</p>
    {demoAvailable && <aside className="demo-access" aria-label="Identifiants de démonstration"><div><strong>Accès local de démonstration</strong><small>{DEMO_EMAIL} · {DEMO_PASSWORD}</small></div><button type="button" className="button secondary" onClick={useDemoCredentials}>Remplir</button></aside>}
    <form onSubmit={submit}>
      <label>Adresse e-mail<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)}/></label>
      <label>Mot de passe<input type="password" autoComplete="current-password" minLength={10} required value={password} onChange={event => setPassword(event.target.value)}/></label>
      {error && <div className="toast toast-error" role="alert">{error}</div>}
      <button className="button primary full" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
    </form>
    <div className="login-note"><b>Sandbox exclusivement.</b> L’accès de démonstration est désactivé en production. Aucun fonds réel ne circule.</div>
  </div></main>;
}
