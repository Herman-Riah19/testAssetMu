# Gestionnaire de tâches Kanban

Ce dépôt contient une application web de gestion de tâches organisée en tableau
Kanban. Elle permet de créer, modifier, déplacer et supprimer des tâches, de les
prioriser et de les assigner à des utilisateurs. La recherche par titre et les
filtres par personne facilitent le suivi du travail.

Le projet est un monorepo pnpm/Turborepo :

- **`apps/web`** : interface Next.js, responsive, avec glisser-déposer.
- **`apps/api`** : API REST NestJS, avec Prisma et une base SQLite.
- **`packages/ui`** : composants partagés construits avec shadcn/ui.
- **`packages/typescript-config` et `packages/eslint-config`** : configurations
  partagées.

## Informations sur le projet

- **Choix techniques** : Next.js fournit l’interface web et NestJS l’API REST,
  ce qui sépare l’affichage de la logique métier. Prisma avec SQLite simplifie
  la persistance et le démarrage local. Zustand centralise l’état du tableau,
  et `@dnd-kit` gère le déplacement des tâches. pnpm et Turborepo organisent le
  monorepo et ses commandes.
- **Temps réellement passé** : 4 heures.
- **Outils d’IA** : 
   - **OpenCode**: pour écriture des codes répétitifs et complètes les composents Reactjs utiles (comme Avatar, Badge, taskCard, etc...)
   - **Copilot Fusion**: qui m'aide à la configuration, gestion des connexions entre les apps et la correction de bug
- **Avec plus de temps** : je fais manuellement l'installation et la configuration afin de mieux repartir le code et avoir une base bien solid, mais sur certain communication et le ESLint qui à un leger problème qui m'a ralenti un peu

## Prérequis

- Node.js **20 ou supérieur**
- pnpm **10.4.1**

Si pnpm n’est pas encore activé via Corepack :

```powershell
corepack enable
corepack prepare pnpm@10.4.1 --activate
```

## Installation et démarrage

Exécuter les commandes depuis la racine du dépôt.

1. Installer les dépendances :

   ```powershell
   pnpm install
   ```

2. Créer les fichiers d’environnement locaux à partir des exemples :

   ```powershell
   Copy-Item apps\web\.env.example apps\web\.env.local
   Copy-Item apps\api\.env.example apps\api\.env
   ```

   Ces fichiers locaux sont ignorés par Git. Les variables de référence sont
   présentées plus bas dans ce README.

3. Générer le client Prisma et préparer la base SQLite :

   ```powershell
   pnpm --filter api prisma generate
   pnpm --filter api prisma db push
   ```

   Le peuplement des utilisateurs peut être lancé manuellement :

   ```powershell
   pnpm --filter api prisma db seed
   ```

   L’API s’assure également de créer les utilisateurs par défaut au démarrage.

4. Lancer l’API et le front ensemble :

   ```powershell
   pnpm dev
   ```

   L’interface est disponible à [http://localhost:3000](http://localhost:3000),
   l’API à [http://localhost:3001](http://localhost:3001) et sa documentation
   Swagger à [http://localhost:3001/docs](http://localhost:3001/docs).

Pour démarrer les applications séparément, utiliser deux terminaux :

```powershell
pnpm --filter api dev
```

```powershell
pnpm --filter web dev
```

## Variables d’environnement

Les fichiers `.env.example` sont les modèles de configuration versionnés.
Copier ces fichiers avant de modifier les valeurs locales.

### Front — `apps/web/.env.example`

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3001
```

`NEXT_PUBLIC_API_URL` indique au navigateur l’adresse de l’API.

### API — `apps/api/.env.example`

```dotenv
PORT=3001
WEB_ORIGIN=http://localhost:3000
DATABASE_URL="file:./dev.db"
```

- `PORT` : port d’écoute de l’API.
- `WEB_ORIGIN` : origine du front autorisée par CORS.
- `DATABASE_URL` : emplacement de la base SQLite.

En local, ces valeurs correspondent aussi aux valeurs par défaut utilisées par
l’application. Prisma charge `DATABASE_URL` depuis le fichier `.env` de l’API
pour ses commandes.

L’intégration NestJS Observe est facultative en développement local. Elle peut
utiliser `OBSERVE_APP_KEY` et `OBSERVE_APP_SECRET` si ces variables sont
fournies par l’environnement.

## Architecture du dépôt

```text
.
├── apps/
│   ├── web/                         # Application Next.js
│   │   ├── app/                     # Routes et layout App Router
│   │   ├── components/
│   │   │   ├── board/               # Tableau, colonnes, cartes et dialogues
│   │   │   └── providers.tsx        # Providers React et thème
│   │   ├── lib/                     # Transport API et utilitaires de tâches
│   │   ├── services/                # Appels HTTP pour tâches et utilisateurs
│   │   ├── stores/                  # État client Zustand
│   │   ├── tests/                   # Tests Vitest et Testing Library
│   │   ├── types/                   # Types du front alignés sur l’API
│   │   └── .env.example
│   └── api/                         # API NestJS
│       ├── prisma/
│       │   ├── schema.prisma        # Modèles User et Task
│       │   └── seed.ts              # Peuplement des utilisateurs
│       ├── src/
│       │   ├── health/              # Vérification de santé
│       │   ├── prisma/              # Client et module Prisma
│       │   ├── tasks/               # Routes, service et DTOs de tâches
│       │   ├── users/               # Routes et initialisation des utilisateurs
│       │   ├── app.module.ts        # Composition des modules
│       │   ├── main.ts              # Démarrage, CORS et Swagger
│       │   └── swagger.ts           # Configuration OpenAPI
│       ├── test/                    # Tests de bout en bout
│       └── .env.example
├── packages/
│   ├── ui/                          # Composants React partagés
│   │   └── src/
│   │       ├── components/
│   │       ├── lib/
│   │       └── styles/
│   ├── eslint-config/               # Configurations ESLint partagées
│   └── typescript-config/           # Configurations TypeScript partagées
├── package.json                     # Scripts racine et gestionnaire pnpm
├── pnpm-workspace.yaml              # Déclaration du workspace
└── turbo.json                       # Tâches et orchestration Turborepo
```

### Flux de l’application

1. La page Next.js charge les tâches et les utilisateurs dans le store Zustand.
2. Les composants du tableau affichent les colonnes, les tâches, les filtres et
   les formulaires.
3. Les services web envoient les requêtes à l’API via `NEXT_PUBLIC_API_URL`.
4. NestJS valide les entrées, applique la logique métier et utilise Prisma pour
   lire et écrire dans SQLite.

L’API expose notamment `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id`,
`PATCH /tasks/:id/status`, `DELETE /tasks/:id` et `GET /users`. Sa documentation
interactive est disponible sur `/docs`.

## Vérifications

```powershell
pnpm --filter web typecheck
pnpm --filter web lint
pnpm --filter web test
pnpm --filter web exec playwright install chromium
pnpm --filter web test:e2e
pnpm --filter api lint
pnpm --filter api test
pnpm --filter api test:e2e
pnpm build
```

Les tests Playwright du front lancent Next.js automatiquement et simulent les
réponses HTTP de l’API ; ils n’ont donc pas besoin de modifier la base SQLite.
