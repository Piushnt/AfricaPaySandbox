'use client';

import { useEffect, useState } from 'react';
import type { Payment, PaymentScenario, ProviderProfile } from '@psa/contracts';

const cases: { code: PaymentScenario; label: string; detail: string; icon: string }[] = [
  { code: 'accepted', label: 'Paiement accepté', detail: 'Confirmation réussie', icon: '✓' },
  { code: 'declined', label: 'Paiement refusé', detail: 'Refus simulé', icon: '×' },
  { code: 'insufficient_funds', label: 'Solde insuffisant', detail: 'Fonds disponibles insuffisants', icon: '₣' },
  { code: 'invalid_number', label: 'Numéro invalide', detail: 'Format de numéro incorrect', icon: '#'},
  { code: 'unknown_number', label: 'Numéro inconnu', detail: 'Compte de test non reconnu', icon: '?' },
  { code: 'expired', label: 'Demande expirée', detail: 'Expiration du délai de confirmation', icon: '◷' },
  { code: 'abandoned', label: 'Paiement abandonné', detail: 'Le client annule le parcours', icon: '↶' },
  { code: 'pending', label: 'Paiement en attente', detail: 'Garder la transaction ouverte', icon: '…' },
  { code: 'timeout', label: 'Timeout opérateur', detail: 'Aucune réponse dans le délai prévu', icon: '⌛' },
  { code: 'technical_error', label: 'Erreur technique', detail: 'Erreur réseau ou technique', icon: '⚠' },
  { code: 'provider_unavailable', label: 'Fournisseur indisponible', detail: 'Profil momentanément indisponible', icon: '⊘' },
];
const shortName: Record<string,string> = { mtn_benin: 'MTN MoMo', moov_benin: 'Moov Money', celtiis_benin: 'Celtiis Cash' };
const fallbackProfiles = [
  { code: 'mtn_benin', name: 'MTN Mobile Money', currency: 'XOF' },
  { code: 'moov_benin', name: 'Moov Money', currency: 'XOF' },
  { code: 'celtiis_benin', name: 'Celtiis Cash', currency: 'XOF' },
] as ProviderProfile[];

export default function SimulatorPage() {
  const [scenario, setScenario] = useState<PaymentScenario>('accepted');
  const [provider, setProvider] = useState('mtn_benin');
  const [amount, setAmount] = useState('12500');
  const [phone, setPhone] = useState('0197000000');
  const [profiles, setProfiles] = useState<ProviderProfile[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(true);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [state, setState] = useState<'idle'|'created'|'running'|'done'>('idle');

  async function loadProfiles() {
    setProfilesLoading(true);
    try {
      const response = await fetch('/v1/providers');
      if (!response.ok) throw new Error('Profils indisponibles');
      const payload = await response.json();
      setProfiles(payload.data ?? []);
    } catch { setProfiles([]); }
    finally { setProfilesLoading(false); }
  }
  useEffect(() => { void loadProfiles(); }, []);

  async function start() {
    setError(''); setBusy(true); setPayment(null); setState('running');
    try {
      const created = await fetch('/v1/payments', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-PSA-Request': 'dashboard', 'Idempotency-Key': `ui-${crypto.randomUUID()}` },
        body: JSON.stringify({ provider, amount: Number(amount), phoneNumber: phone, scenario: 'pending' }),
      });
      if (created.status === 401) { window.location.assign('/login'); return; }
      if (!created.ok) { const payload = await created.json().catch(() => ({})); throw new Error(payload.message ?? 'Impossible de créer le paiement.'); }
      const paymentCreated = (await created.json()).data as Payment;
      setPayment(paymentCreated); setState('created');
      const resultResponse = await fetch(`/v1/simulations/payments/${paymentCreated.id}/run`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-PSA-Request': 'dashboard' },
        body: JSON.stringify({ scenario }),
      });
      if (resultResponse.status === 401) { window.location.assign('/login'); return; }
      if (!resultResponse.ok) { const payload = await resultResponse.json().catch(() => ({})); throw new Error(payload.message ?? 'Le scénario n’a pas pu être exécuté.'); }
      const result = (await resultResponse.json()).data as Payment;
      setPayment(result); setState('done');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Erreur de simulation.');
      if (!payment) setState('idle');
    } finally { setBusy(false); }
  }

  const selected = cases.find(item => item.code === scenario)!;
  const displayProfiles = profiles.length ? profiles : fallbackProfiles;
  const statusLabel = busy ? 'EN COURS' : payment?.status ?? 'PRÊT';

  return <>
    <header className="topbar"><div><span className="breadcrumb">Espace développeur <b>›</b> Simulateur</span><h1>Simulateur de paiements</h1></div><span className="live-status"><i/> MODE TEST</span></header>
    <section className="notice-banner"><span className="notice-icon" aria-hidden="true">i</span><div><strong>Zone de test — aucune opération réelle</strong><p>Le PIN est fictif et n’est jamais envoyé à un opérateur. Aucun fonds n’est collecté ou transféré.</p></div><span className="banner-chip">SIMULATION</span></section>
    {error && <div className="toast toast-error" role="alert"><span aria-hidden="true">!</span>{error}<button className="retry-button" onClick={() => void start()}>Réessayer</button></div>}
    <div className="sim-layout"><section className="panel sim-controls"><div className="panel-heading"><div><span className="eyebrow">CONFIGURER UN TEST</span><h2>Paramètres du paiement</h2></div><span className="count-pill">11 SCÉNARIOS</span></div>
      <div className="form-grid"><label>Fournisseur sandbox{profilesLoading ? <span className="skeleton skeleton-select" role="status" aria-label="Chargement des profils"/> : <select value={provider} onChange={event => setProvider(event.target.value)}>{displayProfiles.map(profile => <option key={profile.code} value={profile.code}>{profile.name.split(' (')[0]}</option>)}</select>}</label><label>Montant (XOF)<input inputMode="numeric" value={amount} onChange={event => setAmount(event.target.value.replace(/\D/g,''))}/></label><label className="wide">Numéro de test<input value={phone} onChange={event => setPhone(event.target.value)} maxLength={20}/><small>Numéro fictif uniquement; n’utilisez aucune donnée sensible.</small></label></div>
      <div className="scenario-title"><div><span className="eyebrow">CHOISIR UN RÉSULTAT</span><p>Le test sera lancé immédiatement sur le paiement créé.</p></div></div>
      <div className="scenario-grid">{cases.map(item => <button key={item.code} className={`scenario-card ${scenario === item.code ? 'chosen' : ''}`} onClick={() => setScenario(item.code)} type="button" aria-pressed={scenario === item.code}><span className="scenario-icon" aria-hidden="true">{item.icon}</span><span className="scenario-copy"><strong>{item.label}</strong><small>{item.detail}</small></span><span className="radio-dot" aria-hidden="true"/></button>)}</div>
      <button className="button primary run-button" onClick={start} disabled={busy || profilesLoading || !amount || Number(amount) <= 0 || !phone} aria-busy={busy}>{busy && <span className="button-spinner" aria-hidden="true"/>}{busy ? 'Exécution du scénario…' : '▶  Lancer la simulation'}</button>
    </section>
    <aside className="sim-aside"><div className="panel phone-panel"><div className="panel-heading"><div><span className="eyebrow">APERÇU INTERACTIF</span><h2>Téléphone virtuel</h2></div><span className="live-status"><i/>{state === 'done' ? 'TERMINÉ' : busy || state === 'created' ? 'EN COURS' : 'PRÊT'}</span></div><div className="phone-frame"><div className="phone-notch"/><div className="phone-screen"><div className="phone-status"><span>9:41</span><span>● ● ▮</span></div><div className="operator-brand"><span className="operator-icon">{provider === 'mtn_benin' ? 'M' : provider === 'moov_benin' ? 'M' : 'C'}</span><span>{shortName[provider] ?? 'Mobile Money'}<small>Confirmation de paiement</small></span></div><div className="ussd-message">{state === 'idle' ? <>Confirmez-vous le paiement de <b>{Number(amount || 0).toLocaleString('fr-FR')} XOF</b> à Payment Sandbox Africa ?</> : busy || state === 'created' || state === 'running' ? <>Demande envoyée au numéro <b>{phone}</b>.<br/>Simulation du scénario <b>{selected.label}</b>…</> : <><b>{selected.label}</b><br/>{payment?.status === 'SUCCESS' ? 'Paiement confirmé.' : payment?.status === 'FAILED' ? 'Paiement non abouti.' : payment?.status === 'EXPIRED' ? 'Demande expirée.' : payment?.status === 'CANCELLED' ? 'Parcours abandonné.' : 'Le paiement reste en attente.'}<br/><small>Référence : {payment?.reference}</small></>}</div><label className="pin-label">Code PIN fictif</label><div className="pin-box">••••</div><div className="phone-buttons"><span>Annuler</span><span>Confirmer</span></div><div className="phone-keypad">{['1','2','3','4','5','6','7','8','9','*','0','#'].map(key => <span key={key}>{key}</span>)}</div></div></div><p className="phone-caption">Simulation visuelle uniquement — le PIN n’est pas transmis.</p></div>
      <div className="panel sim-result" aria-busy={busy}><span className="eyebrow">RÉSULTAT DU TEST</span><div className="result-line"><div><small>ÉTAT COURANT</small><strong className={`status status-${(payment?.status ?? 'pending').toLowerCase()}`}><i/>{statusLabel}</strong></div><div><small>SCÉNARIO</small><strong>{selected.code}</strong></div></div>{payment && <div className="event-timeline">{payment.events.map(event => <div className="timeline-item" key={event.id}><span className="timeline-dot"/><div><strong>{event.type}</strong><small>{new Date(event.occurredAt).toLocaleTimeString('fr-FR')}</small></div></div>)}</div>}{busy && !payment && <div className="event-timeline" role="status" aria-label="Chargement du résultat"><span className="skeleton skeleton-line"/><br/><span className="skeleton skeleton-line"/></div>}{!payment && !busy && <p className="provider-note">Choisissez un scénario puis lancez le test pour voir les transitions d’état et les événements.</p>}</div>
    </aside></div>
  </>;
}
