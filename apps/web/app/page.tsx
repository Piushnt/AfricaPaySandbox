'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import type { Payment, ProviderProfile } from '@psa/contracts';

type Notice = { kind: 'success' | 'error'; message: string };

function CountUp({ value, pad = 0 }: { value: number; pad?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!ref.current || !inView) return;
    if (reduceMotion) { ref.current.textContent = value.toLocaleString('fr-FR').padStart(pad, '0'); return; }
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: current => { if (ref.current) ref.current.textContent = Math.round(current).toLocaleString('fr-FR').padStart(pad, '0'); },
    });
    return () => controls.stop();
  }, [inView, pad, reduceMotion, value]);
  return <span ref={ref} className="tabular-nums" aria-label={value.toLocaleString('fr-FR')}>0</span>;
}

function SkeletonRow({ columns }: { columns: number }) {
  return <tr aria-hidden="true">{Array.from({ length: columns }, (_, index) => <td key={index} data-label="Chargement"><span className="skeleton skeleton-cell" /></td>)}</tr>;
}

function ActivityChart({ payments, loading }: { payments: Payment[]; loading: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduceMotion = useReducedMotion();
  const days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(today.getDate() - (6 - index));
      const next = new Date(date);
      next.setDate(date.getDate() + 1);
      const count = payments.filter(payment => {
        const created = new Date(payment.createdAt).getTime();
        return created >= date.getTime() && created < next.getTime();
      }).length;
      return { label: new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date).replace('.', ''), count };
    });
  }, [payments]);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const max = Math.max(1, ...days.map(day => day.count));

  return <section className="panel activity-panel">
    <div className="panel-heading"><div><span className="eyebrow">ACTIVITÉ RÉCENTE</span><h2>Simulations sur 7 jours</h2></div><span className="count-pill">{loading ? '…' : `${total} test${total === 1 ? '' : 's'}`}</span></div>
    {loading ? <div className="chart-skeleton-bars" aria-label="Chargement du graphique" role="status">{[43, 72, 54, 88, 62, 76, 48].map((height, index) => <span className="skeleton" key={index} style={{ height: `${height}%` }} />)}</div> : total === 0 ? <div className="chart-empty"><span className="chart-empty-icon" aria-hidden="true">⌁</span><p>Aucune simulation sur les 7 derniers jours.</p><Link href="/simulator" className="text-link">Lancer le premier test →</Link></div> : <svg ref={ref} className="activity-chart" viewBox="0 0 560 160" role="img" aria-label={`Graphique des simulations sur 7 jours : ${total} paiements de test.`}>
      {[30, 70, 110].map(y => <line key={y} className="chart-axis" x1="24" y1={y} x2="540" y2={y} />)}
      {days.map((day, index) => {
        const x = 42 + index * 72;
        const height = Math.max(5, (day.count / max) * 85);
        return <g key={`${day.label}-${index}`}>
          <motion.rect className="chart-bar" x={x} y={115 - height} width="34" height={height} rx="7" initial={{ scaleY: reduceMotion ? 1 : 0 }} animate={{ scaleY: inView ? 1 : 0 }} transition={{ duration: .8, delay: reduceMotion ? 0 : .2 + index * .05, ease: [.22, 1, .36, 1] }} />
          <text className="chart-label" x={x + 17} y="145" textAnchor="middle">{day.label}</text>
          <text className="chart-label" x={x + 17} y={Math.max(17, 108 - height)} textAnchor="middle">{day.count}</text>
        </g>;
      })}
    </svg>}
  </section>;
}

export default function Dashboard() {
  const [providers, setProviders] = useState<ProviderProfile[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const load = useCallback(async () => {
    try {
      const [providerResponse, paymentResponse] = await Promise.all([
        fetch('/v1/providers'),
        fetch('/v1/payments', { headers: { 'X-PSA-Request': 'dashboard' } }),
      ]);
      if (paymentResponse.status === 401) { window.location.assign('/login'); return; }
      if (!providerResponse.ok || !paymentResponse.ok) throw new Error('L’API sandbox ne répond pas.');
      const [providerPayload, paymentPayload] = await Promise.all([providerResponse.json(), paymentResponse.json()]);
      setProviders(providerPayload.data ?? []);
      setPayments(paymentPayload.data ?? []);
      setNotice(current => current?.kind === 'error' ? null : current);
    } catch {
      setNotice({ kind: 'error', message: 'API sandbox indisponible. Vérifiez que le serveur NestJS est démarré.' });
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function runDemo() {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch('/v1/payments', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-PSA-Request': 'dashboard', 'Idempotency-Key': `demo-${crypto.randomUUID()}` },
        body: JSON.stringify({ provider: 'mtn_benin', amount: 12500, phoneNumber: '0197000000', reference: `demo-${Date.now()}`, scenario: 'accepted' }),
      });
      if (response.status === 401) { window.location.assign('/login'); return; }
      if (!response.ok) { const payload = await response.json().catch(() => ({})); throw new Error(payload.message ?? 'La simulation a échoué.'); }
      setNotice({ kind: 'success', message: 'Paiement de test lancé. Aucun fonds réel ne circule.' });
      await load();
    } catch (cause) {
      setNotice({ kind: 'error', message: cause instanceof Error ? cause.message : 'Erreur de simulation.' });
    } finally { setBusy(false); }
  }

  const successes = payments.filter(payment => payment.status === 'SUCCESS').length;
  const pending = payments.filter(payment => ['PENDING', 'PROCESSING'].includes(payment.status)).length;
  const metricValues = [payments.length, successes, pending, providers.length];
  const metricLabels = ['TRANSACTIONS TEST', 'RÉUSSIES', 'EN ATTENTE', 'FOURNISSEURS ACTIFS'];
  const metricHelp = ['Total des simulations', 'Confirmées en simulation', 'En cours de simulation', 'Profils béninois sandbox'];

  return <>
    <header className="topbar"><div><span className="breadcrumb">Espace développeur <b>›</b> Vue d’ensemble</span><h1>Console de test</h1></div><div className="top-actions"><span className="live-status"><i/> API SIMULÉE</span><Link href="/docs" className="icon-btn" aria-label="Ouvrir la documentation API" title="Documentation API">?</Link><button className="button primary" onClick={runDemo} disabled={busy}>{busy && <span className="button-spinner" aria-hidden="true"/>}{busy ? 'Lancement…' : '+ Nouvelle simulation'}</button></div></header>
    <section className="notice-banner"><span className="notice-icon" aria-hidden="true">i</span><div><strong>Environnement de simulation</strong><p>Aucun fonds réel n’est collecté ou transféré. Les profils opérateurs sont des modèles de test.</p></div><span className="banner-chip">SANDBOX</span></section>
    {notice && <div className={`toast ${notice.kind === 'error' ? 'toast-error' : ''}`} role={notice.kind === 'error' ? 'alert' : 'status'}><span aria-hidden="true">{notice.kind === 'error' ? '!' : '✓'}</span>{notice.message}{notice.kind === 'error' && <button className="retry-button" onClick={() => void load()}>Réessayer</button>}</div>}
    <motion.section className="metrics" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: .06, delayChildren: .1 } } }} aria-busy={loading}>
      {metricValues.map((value, index) => <motion.article className="metric" key={metricLabels[index]} variants={{ hidden: { opacity: 0, y: 16, scale: .98 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: .5, ease: [.22, 1, .36, 1] } } }} whileHover={{ y: -5, transition: { type: 'spring', stiffness: 300, damping: 24 } }} whileTap={{ scale: .98 }}>
        <div className="metric-head">{metricLabels[index]} <span className={index === 1 ? 'green' : index === 2 ? 'amber' : ''}>{['↗','●','◷','⌁'][index]}</span></div>
        <strong>{loading ? <span className="skeleton skeleton-value" aria-label="Chargement"/> : <CountUp value={value} pad={index === 3 ? 2 : 0}/>}</strong>
        {loading ? <span className="skeleton skeleton-line" aria-hidden="true"/> : <small>{metricHelp[index]}</small>}
        {!loading && <div className={`metric-foot ${index === 1 ? 'green' : index === 2 ? 'amber' : ''}`}>{['Aucun flux financier réel','États terminaux contrôlés','Mise à jour automatique','XOF · Bénin'][index]}</div>}
      </motion.article>)}
    </motion.section>
    <ActivityChart payments={payments} loading={loading}/>
    <section className="content-grid">
      <article className="panel transactions-panel"><div className="panel-heading"><div><span className="eyebrow">OBSERVABILITÉ</span><h2>Transactions récentes</h2></div><Link href="/transactions" className="text-link">Toutes les transactions <span>→</span></Link></div>
        <div className="table-wrap"><table><thead><tr><th>RÉFÉRENCE</th><th>FOURNISSEUR</th><th>MONTANT</th><th>ÉTAT</th><th>CRÉÉE</th></tr></thead><tbody>
          {loading ? Array.from({ length: 4 }, (_, index) => <SkeletonRow columns={5} key={index}/>) : payments.length === 0 ? <tr><td colSpan={5} className="empty" data-label="État"><div className="empty-state"><span className="empty-state-icon" aria-hidden="true">⌁</span><strong>Aucune simulation pour l’instant</strong><p>Lancez un test pour voir son parcours ici.</p><Link href="/simulator" className="button primary">Lancer un test</Link></div></td></tr> : payments.slice(0, 6).map(payment => <motion.tr key={payment.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}>
            <td data-label="Référence"><span className="mono">{payment.reference}</span></td><td data-label="Fournisseur">{providerName(payment.provider)}</td><td data-label="Montant">{payment.amount.toLocaleString('fr-FR')} <small>XOF</small></td><td data-label="État"><span className={`status status-${payment.status.toLowerCase()}`}><i/>{payment.status}</span></td><td data-label="Créée">{new Date(payment.createdAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</td>
          </motion.tr>)}
        </tbody></table></div>
      </article>
      <article className="panel providers-panel"><div className="panel-heading"><div><span className="eyebrow">PROFILS DE TEST</span><h2>Fournisseurs</h2></div><span className="count-pill">BJ</span></div>
        <div className="provider-list">{loading ? [0,1,2].map(index => <div className="provider-row" key={index} aria-hidden="true"><span className="skeleton skeleton-logo"/><span className="provider-info"><span className="skeleton skeleton-line"/><br/><span className="skeleton skeleton-cell"/></span></div>) : providers.map((provider,index) => <motion.div className="provider-row" key={provider.code} initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, delay: index * .05 }}><div className="provider-logo">{provider.code.startsWith('mtn') ? 'M' : provider.code.startsWith('moov') ? 'M' : 'C'}</div><div className="provider-info"><strong>{provider.name.split(' (')[0]}</strong><small>{provider.code} · {provider.currency}</small></div><span className="provider-state"><i/>SIMULATION</span></motion.div>)}</div>
        <div className="provider-note">Ces profils sont configurables et ne représentent pas des intégrations opérateur réelles.</div><Link href="/docs" className="button secondary full">Explorer les capacités API</Link>
      </article>
    </section>
    <section className="bottom-grid"><div className="panel quickstart"><div><span className="eyebrow">PREMIERS PAS</span><h2>Une intégration. Plusieurs profils.</h2><p>Créez un paiement via l’API canonique, puis testez succès, refus et expiration sans toucher à de l’argent réel.</p><Link href="/docs" className="button secondary">Voir la documentation <span>→</span></Link></div><pre><code><span className="code-muted">// Créer un paiement de test</span>{'\n'}<span className="code-purple">fetch</span>(<span className="code-green">'/v1/payments'</span>, {'{'}{'\n'}  method: <span className="code-green">'POST'</span>,{'\n'}  headers: {'{'} <span className="code-green">'Idempotency-Key'</span>: <span className="code-orange">'order-123'</span> {'}'},{'\n'}  body: JSON.stringify({'{'}{'\n'}    provider: <span className="code-green">'mtn_benin'</span>, amount: <span className="code-orange">12500</span>,{'\n'}    scenario: <span className="code-green">'accepted'</span>{' }'}){'\n'}{'})'}</code></pre></div></section>
    <footer>PAYMENT SANDBOX AFRICA <span>Version MVP · Environnement simulation</span></footer>
  </>;
}

function providerName(code: string) {
  return ({ mtn_benin: 'MTN MoMo', moov_benin: 'Moov Money', celtiis_benin: 'Celtiis Cash' } as Record<string,string>)[code] ?? code;
}
