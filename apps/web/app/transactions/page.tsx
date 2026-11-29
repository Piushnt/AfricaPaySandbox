'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Payment } from '@psa/contracts';

export default function TransactionsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try {
      const response = await fetch('/v1/payments', { headers: { 'X-PSA-Request': 'dashboard' } });
      if (response.status === 401) { window.location.assign('/login'); return; }
      if (!response.ok) throw new Error('Impossible de charger les transactions.');
      const payload = await response.json();
      setItems(payload.data ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Erreur de chargement.');
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const rows = useMemo(() => items.filter(payment => `${payment.id} ${payment.reference} ${payment.provider} ${payment.status} ${payment.scenario}`.toLowerCase().includes(filter.toLowerCase())), [filter, items]);

  return <>
    <header className="topbar"><div><span className="breadcrumb">Espace développeur <b>›</b> Transactions</span><h1>Transactions simulées</h1></div><span className="live-status"><i/> MODE TEST</span></header>
    <section className="panel">
      <div className="panel-heading"><div><span className="eyebrow">JOURNAL DU PROJET</span><h2>Historique des paiements</h2></div><input className="search" aria-label="Rechercher une transaction" placeholder="Rechercher ID, référence, statut…" value={filter} onChange={event => setFilter(event.target.value)}/></div>
      {error && <div className="toast toast-error" role="alert"><span aria-hidden="true">!</span>{error}<button className="retry-button" onClick={() => void load()}>Réessayer</button></div>}
      <div className="table-wrap"><table aria-busy={loading}><thead><tr><th>IDENTIFIANT</th><th>RÉFÉRENCE</th><th>FOURNISSEUR</th><th>MONTANT</th><th>STATUT</th><th>SCÉNARIO</th></tr></thead><tbody>
        {loading ? Array.from({ length: 5 }, (_, row) => <tr key={row} aria-hidden="true">{Array.from({ length: 6 }, (_, column) => <td key={column} data-label="Chargement"><span className="skeleton skeleton-cell"/></td>)}</tr>) : rows.map((payment,index) => <motion.tr key={payment.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, delay: Math.min(index * .03, .24) }}>
          <td className="mono" data-label="Identifiant">{payment.id}</td><td className="mono" data-label="Référence">{payment.reference}</td><td data-label="Fournisseur">{payment.provider}</td><td data-label="Montant">{payment.amount.toLocaleString('fr-FR')} XOF</td><td data-label="Statut"><span className={`status status-${payment.status.toLowerCase()}`}><i/>{payment.status}</span></td><td data-label="Scénario">{payment.scenario}</td>
        </motion.tr>)}
        {!loading && !error && !rows.length && <tr><td colSpan={6} className="empty" data-label="Résultat"><div className="empty-state"><span className="empty-state-icon" aria-hidden="true">⌁</span><strong>{items.length ? 'Aucun résultat pour cette recherche' : 'Aucune transaction de test'}</strong><p>{items.length ? 'Essayez un autre identifiant, statut ou scénario.' : 'Les paiements simulés apparaîtront ici après votre premier test.'}</p>{!items.length && <Link href="/simulator" className="button primary">Lancer une simulation</Link>}</div></td></tr>}
      </tbody></table></div>
    </section>
  </>;
}
