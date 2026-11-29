# PAYMENT SANDBOX AFRICA — Plan d’implémentation

## Objectif et périmètre

Construire un MVP exécutable d’une console SaaS de simulation de paiements Mobile Money pour le Bénin, sans collecte ni transfert d’argent réel. Les profils MTN MoMo Bénin, Moov Money Bénin et Celtiis Cash Bénin sont des profils de simulation configurables, sans prétendre décrire des règles officielles d’opérateurs. Le parcours couvre la console développeur, l’initialisation et le cycle d’une transaction simulée, l’inspection des événements et la documentation API exploitable.

## Contrainte d’hébergement et décisions explicites

Le projet est un projet Web géré Manus avec capacité serveur et base gérée activées. Cette base est compatible MySQL, et non PostgreSQL. Redis n’est pas activé. L’hébergement géré ne constitue pas le VPS demandé et ne permet pas de prétendre qu’un Docker Compose est déployé sur VPS.

La cible reste **Next.js + NestJS + TypeScript**, avec Prisma et des contrats d’API portables. Les fichiers VPS fournissent Docker Compose, PostgreSQL, Redis/BullMQ et reverse proxy HTTPS à titre de préparation. Les migrations MySQL → PostgreSQL exigeront export, conversion et validation. Aucun connecteur opérateur, traitement financier réel, chiffrement ou envoi d’e-mail non configuré ne sera présenté comme opérationnel.

## Architecture

Monolithe modulaire en dépôt unique, interface Next.js sur le port géré et API NestJS sous `/v1`. Les appels navigateur utilisent des chemins relatifs relayés vers l’API. Le Compose VPS préparé contient web, API, PostgreSQL, Redis et reverse proxy HTTPS; le worker BullMQ demeure à livrer.

- `apps/web` : Next.js, React, TypeScript et CSS global, dashboard, transactions, documentation, console et simulateur de téléphone/USSD.
- `apps/api` : NestJS, API REST `/v1`, modules d’authentification, fournisseurs, paiements et simulations.
- `packages/*` : contrats d’API partagés et SDK TypeScript initial.
- `deploy/vps` : Dockerfile, Compose, configuration proxy, exemples d’environnement et guide opératoire.

Les paiements sont exclusivement simulés. L’idempotence et les transitions sont contrôlées côté service; les événements sont historisés en mémoire. Les URL webhook, SSRF et secrets restent des travaux avant production.

## Design et direction artistique

Direction : **Dashboard Soft UI v2 avec trois thèmes commutables**. A · Warm Sage conserve l’aspect crème/sauge/corail choisi précédemment; B · Fintech Skeuo réintroduit le relief tactile forêt/jade; C · Vertix apporte les surfaces blanches, graphite et corail à bordures nettes. Le changement affecte le shell et les pages, est mémorisé localement, et ne modifie ni routes, ni API, ni authentification, ni scénarios.

- **A · Warm Sage :** fond crème `#EDE3D6`, surfaces `#F4EDE3`, sauge `#93A894`, texte forêt `#2F3B33`, corail `#E2704D`, Fraunces/DM Sans; rayons généreux, ombres souples, navigation sauge.
- **B · Fintech Skeuo :** fond lin `#E6E0D5`, surfaces ivoire `#F2EDE3`, rail forêt profond, jade `#2E9E7A`; doubles ombres et reflets retenus, contrôles tactiles plus compacts et hiérarchie Fraunces/DM Sans.
- **C · Vertix :** fond gris clair `#F2F3F5`, cartes blanches, graphite `#18181B`, corail `#E8553A`; Inter, rayons plus serrés, bordures fines et ombres minimales.
- **Principes communs :** lisibilité et contraste, navigation persistante, états de paiement sémantiques, preuves visuelles de simulation uniquement; aucun thème ne laisse entendre que des fonds réels circulent.
- **Mise en page :** shell Next.js partagé, sidebar avec sélecteur de thème, sidebar réductible et tiroir mobile; tab bar mobile et vues responsives restent fonctionnels dans les trois palettes.
- **Interaction :** boutons de thème accessibles (`aria-pressed`) et choix conservé en localStorage; transitions respectent `prefers-reduced-motion`, focus visible et cibles tactiles.
- **Essence :** « Le terrain où les intégrateurs éprouvent des paiements numériques africains sans argent réel. » Traits : fiable, pédagogique, précis.

## Limites et mise en production

Le MVP ne traite aucun paiement réel. Les opérateurs sont simulés, les PIN fictifs, les transactions en mémoire. L’isolation organisation/projet, les clés API, l’outbox durable, BullMQ, les webhooks, SSRF et migrations SQL ne sont pas livrés. Aucun déploiement VPS ni publication Manus n’est effectué sans autorisation explicite.
