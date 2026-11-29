# TODO — PAYMENT SANDBOX AFRICA

État : socle Next.js/NestJS, JWT et fichiers de préparation VPS livrés; paiements uniquement simulés et limites indiquées explicitement.

## Itération courante — simulateur visuel, JWT et préparation VPS

- [x] Ajouter `/simulator` pour choisir MTN, Moov ou Celtiis, saisir montant/numéro fictifs, sélectionner les 11 scénarios et visualiser le résultat API, l’état, la timeline et le téléphone USSD fictif. Aucun PIN réel ni fonds réels ne sont utilisés.
- [x] Ajouter `/login` et l’authentification JWT NestJS par cookie HTTP-only, durée d’une heure, logout/vérification, limite d’essais et guard sur paiements, événements et scénarios; exiger `X-PSA-Request: dashboard` pour les requêtes protégées par cookie.
- [x] Préparer Dockerfile multi-cible, Compose API/web/PostgreSQL/Redis/Nginx TLS et guide VPS. Compose exige les secrets de production; Redis reste non consommé et aucun worker BullMQ n’est fourni.
- [ ] Valider Docker sur un moteur et déployer/tester sur VPS (Docker indisponible dans le sandbox et aucun VPS connecté).

## Itération UI — trois thèmes sélectionnables

- [x] Conserver la variante A « Warm Sage » comme thème initial : fond crème `#EDE3D6`, surfaces `#F4EDE3`, sauge `#93A894`, texte forêt `#2F3B33`, accent corail `#E2704D`.
- [x] Implémenter la variante B « Fintech Skeuo » avec fond lin, rail forêt profond, accents jade, surfaces tactiles et ombres en relief.
- [x] Implémenter la variante C « Vertix » avec surfaces blanches, fond gris clair, graphite, accent corail, bordures fines et ombres minimales.
- [x] Ajouter dans la navigation et la connexion un sélecteur global des thèmes A/B/C, accessible au clavier et aux lecteurs d’écran, montrant clairement le thème actif via libellés et `aria-pressed`.
- [x] Mémoriser le thème choisi dans le navigateur, le restaurer après actualisation, et retomber sur Warm Sage si la valeur stockée est inconnue ou inaccessible; synchroniser les onglets.
- [ ] Vérifier lisibilité, composants, navigation réductible/tiroir mobile, tab bar, `prefers-reduced-motion`, états et formulaires dans chaque thème.
- [x] Préserver sans changement les routes Next.js/NestJS, le cookie JWT, les appels API et les 11 scénarios; afficher constamment qu’aucun fonds réels ne circulent.
- [ ] Sidebar flottante avec logo/sous-titre, navigation, état actif, carte d’action et profil; tab bar mobile de cinq éléments maximum.
- [ ] Typographie A : Fraunces pour titres, DM Sans pour l’interface, DM Mono pour références/code; valeurs numériques `tabular-nums`.
- [ ] États skeleton, vides et erreurs réessayables; `prefers-reduced-motion`, focus visible et cibles tactiles d’au moins 44 px.
- [ ] Rendre l’accès de démo visible uniquement en non-production; ne corriger l’hydratation que si une cause est confirmée.

## Travaux fonctionnels non livrés

- [ ] Construire une console complète et responsive avec projets, clés API, fournisseurs, paiements, événements, webhooks, essais et documentation; ne marquer complet que ce qui existe réellement.
- [ ] Exposer l’API canonique documentée, contrats stricts, SDK TypeScript, remboursements, idempotence persistée, transitions et webhooks durables.
- [ ] Implémenter comptes/organisations/projets, isolation multi-tenant, gestion sûre des clés et fonctions de profil.
- [ ] Compléter les profils de simulation extensibles sans prétendre qu’ils sont des règles opérateur officielles ou des intégrations réelles.
- [ ] Livrer outbox/worker, gestion des webhooks, protection SSRF, reprises et inspection des événements.
- [ ] Compléter l’administration, l’audit, les quotas, le chiffrement, les sauvegardes et tests de sécurité pertinents.
- [ ] Finaliser les configurations MySQL Manus/PostgreSQL VPS, la migration vérifiée, les opérations Docker/VPS et TLS. Ne pas publier ni déployer sans autorisation explicite.
