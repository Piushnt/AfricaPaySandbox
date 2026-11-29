# PAYMENT SANDBOX AFRICA

Plateforme de développement pour créer et tester des intégrations de paiement Mobile Money en Afrique francophone, lancement initial au Bénin. Le MVP simule exclusivement des parcours de paiement : **aucun fonds réel n’est collecté ni transféré**. MTN Mobile Money Bénin, Moov Money Bénin et Celtiis Cash Bénin sont des profils de test, pas des règles officielles ni des intégrations opérateur.

## Cahier de bord des itérations

Les états qualifient le code, pas sa capacité à traiter des paiements réels : `dev` = implémenté, `simulé` = comportement de démonstration sans fonds, `prévu` = pas encore livré, `préparé` = fichiers présents sans déploiement opérationnel.

| Itération | Nom | Livré | État |
|---|---|---|---|
| 0 | Socle & console développeur | Monorepo Next.js/NestJS, dashboard, documentation, fournisseurs béninois, Swagger, contrats partagés, schémas Prisma Manus-MySQL/VPS-PostgreSQL et configuration Docker de départ. | dev — socle; paiements en mémoire |
| 1 | Cycle canonique de paiement | Création, consultation, annulation, remboursements initiaux, idempotence, transitions et événements en mémoire. | dev — simulation uniquement; aucune persistance métier |
| 2 | Scénarios déterministes | Catalogue de 11 scénarios et endpoints `GET /v1/simulations/scenarios`, `POST /v1/simulations/payments/:paymentId/run`. | dev / simulé — 11 résultats déterministes |
| 3 | Authentification JWT | Login, cookie JWT HTTP-only, guard sur paiements/simulations/événements, vérification de session, logout, limite d’essais et protection anti-CSRF pour les requêtes par cookie. | dev — mode démo local; secrets obligatoires en production |
| 4 | Laboratoire visuel des scénarios | Page `/simulator` : formulaire, profils fournisseurs, choix des 11 cas, téléphone/USSD fictif et affichage du statut/événements; page `/login`. | dev / simulé — transactions uniquement en mémoire |
| 5 | Persistance multi-tenant | Prisma connecté au moteur de paiement, comptes/organisations/projets, clés API et outbox durable. | prévu |
| 6 | Webhooks & worker asynchrone | HMAC-SHA256, historique et rejeu, BullMQ worker, protection SSRF. | prévu — Redis peut être provisionné, worker non livré |
| 7 | VPS & opérations | PostgreSQL opérationnel, migrations, sauvegardes/restauration, déploiement VPS et vérification TLS. | préparé — fichiers Docker/Compose/Nginx; non déployé |
| 8 · 2026-11-28 | Refonte fintech Warm Sage | Variante A appliquée seule : palette crème/sauge/corail, sidebar flottante réductible, navigation responsive, typographie Fraunces/DM Sans, états de chargement et graphiques animés; routes, API, scénarios et session conservés. | dev — interface seulement; paiements toujours simulés |
| 9 · 2026-11-29 | Sélecteur multi-thèmes | A · Warm Sage, B · Fintech Skeuo et C · Vertix; sélection depuis la sidebar, styles complets adaptés au shell et aux composants, préférence locale persistante. | dev — interface seulement; paiements toujours simulés |

Ajouter une ligne datée par lot futur en conservant le nom, les travaux vérifiés et l’état réel; ne pas qualifier une simulation ou un déploiement préparatoire de production.

## Authentification actuelle

Les endpoints paiements, événements et simulation nécessitent un JWT bearer ou le cookie HTTP-only `psa_access_token`. L’interface envoie `X-PSA-Request: dashboard` pour les appels par cookie. En mode non-production, identifiants locaux de démonstration : `demo@sandbox.local` / `Sandbox-Demo-Only!`. Ne jamais utiliser ce compte en production.

En production, `NODE_ENV=production` impose `JWT_SECRET`, `AUTH_USER_EMAIL` et `AUTH_PASSWORD_HASH` (bcryptjs, coût recommandé ≥ 12); aucun compte démo implicite n’est fourni. Le JWT expire après une heure. En développement sans `JWT_SECRET`, le secret est généré en mémoire et invalide les sessions au redémarrage. Pour HTTPS, conserver `COOKIE_SECURE=true`; sur HTTP local uniquement, `COOKIE_SECURE=false` choisit `SameSite=Lax`.

## Endpoints

Les routes sont préfixées par `/v1`; Swagger est disponible via `/api-docs`.

| Méthode | Route | Accès | Description |
|---|---|---|---|
| `POST` | `/v1/auth/login` | public | Authentification et cookie JWT. |
| `GET` | `/v1/auth/me` | session JWT | Vérification de la session. |
| `POST` | `/v1/auth/logout` | public | Fermeture de session. |
| `GET` | `/v1/providers` | public | Profils sandbox. |
| `GET` | `/v1/providers/:code/capabilities` | public | Capacités simulées. |
| `POST` | `/v1/payments` | JWT | Création simulée avec `Idempotency-Key`. |
| `GET` | `/v1/payments` | JWT | Liste des transactions en mémoire. |
| `GET` | `/v1/payments/:id` | JWT | Consultation. |
| `POST` | `/v1/payments/:id/cancel` | JWT | Annulation selon transition permise. |
| `POST` | `/v1/payments/:id/refunds` | JWT | Remboursement simulé. |
| `GET` | `/v1/events` | JWT | Événements en mémoire. |
| `GET` | `/v1/simulations/scenarios` | JWT | Onze scénarios déterministes. |
| `POST` | `/v1/simulations/payments/:paymentId/run` | JWT | Exécution sur paiement `PENDING` ou `PROCESSING`. |
| `GET` | `/health` | public | Readiness API. |

Scénarios : `accepted`, `declined`, `insufficient_funds`, `invalid_number`, `unknown_number`, `expired`, `abandoned`, `pending`, `timeout`, `technical_error`, `provider_unavailable`.

## Exécuter le projet

Prérequis : Node.js 22 et npm 10. `npm install`, puis `npm run dev`; Next.js écoute sur 3000 et NestJS sur 3001. Pages : `/`, `/login`, `/simulator`, `/transactions`, `/docs`.

Vérifications : `npm run typecheck`, `npm test`, `npm run build`. Docker Compose se trouve dans `deploy/vps/compose.yml`, le Dockerfile multi-cibles dans `deploy/vps/Dockerfile`; un moteur Docker est nécessaire pour les vérifier. Avant le lancement VPS, renseigner `deploy/vps/.env.example` et les certificats HTTPS.

## Limites de livraison

Les transactions et l’idempotence vivent en mémoire et disparaissent au redémarrage. L’isolation organisation/projet, les clés API, l’outbox durable, BullMQ, les webhooks, la protection SSRF et les migrations SQL ne sont pas implémentés. La base Manus est compatible MySQL; la cible VPS PostgreSQL nécessite une migration/conversion vérifiée. **Cette version n’est pas une plateforme de production de paiement.** Aucun VPS n’est déployé.
