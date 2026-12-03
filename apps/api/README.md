# API Tâches — NestJS + Prisma + SQLite

API REST pour gérer des tâches organisées en trois colonnes (kanban), avec des
utilisateurs assignables, des filtres et une recherche par titre.

## Démarrage

```bash
# depuis apps/api
pnpm prisma generate      # génère le client dans src/generated/prisma
pnpm prisma db push       # crée/synchronise la base SQLite (dev.db)
pnpm prisma db seed       # insère quelques utilisateurs
pnpm dev                  # Nest en watch, écoute sur PORT (3001 par défaut)
```

Variables d'environnement (voir `.env.example`) : `PORT`, `WEB_ORIGIN`, `DATABASE_URL`.

## Modèle de données

| Modèle | Champs |
| --- | --- |
| `User` | `id`, `email` (unique), `name?`, `createdAt` |
| `Task` | `id`, `title`, `description?`, `status`, `priority`, `userId?`, `createdAt`, `updatedAt` |

- `TaskStatus` = `TODO` \| `IN_PROGRESS` \| `DONE` — les trois colonnes ; défaut `TODO`.
- `TaskPriority` = `LOW` \| `MEDIUM` \| `HIGH` ; défaut `MEDIUM`.
- `Task.userId` est **nullable** : une tâche peut être assignée à un utilisateur
  ou à personne (`user: null`). Supprimer ou désassigner ne supprime pas la tâche.

**Choix** : `status` et `priority` sont des enums (contrainte forte, valeurs
fermées) plutôt que des chaînes libres, pour éviter les statuts invalides côté
base. `userId` est optionnel pour couvrir le cas « non assignée » sans table de
jointure. `updatedAt` permet de suivre les déplacements de colonne.

## Architecture

Modules Nest classiques (pas d'hexagonal) : le projet est petit et la logique
tient dans des services injectables. Découpage :

- `PrismaModule` (global) — expose `PrismaService` (adaptateur `better-sqlite3`).
- `TasksModule` — contrôleur + `TasksService` + DTOs de validation.
- `UsersModule` — lecture des utilisateurs (pas de CRUD : hors périmètre).
- `HealthController` — route de santé.

## Routes REST

| Méthode | URL | Rôle | Codes |
| --- | --- | --- | --- |
| `GET` | `/health` | Sonde de santé | `200` |
| `GET` | `/users` | Liste les utilisateurs | `200` |
| `GET` | `/tasks` | Liste + filtres `?status=`, `?userId=`, `?search=` | `200`, `400` |
| `GET` | `/tasks/:id` | Détail d'une tâche | `200`, `404` |
| `POST` | `/tasks` | Créer une tâche | `201`, `400` |
| `PATCH` | `/tasks/:id` | Modifier une tâche (partiel) | `200`, `400`, `404` |
| `PATCH` | `/tasks/:id/status` | Déplacer vers une colonne (`{ "status": "DONE" }`) | `200`, `400`, `404` |
| `DELETE` | `/tasks/:id` | Supprimer une tâche | `204`, `404` |

- Filtres : `status` (enum), `userId` (assigné), `search` (sous-chaîne du titre,
  insensible à la casse en SQLite).
- `POST /tasks` accepte `title` (requis), `description?`, `status?`, `priority?`,
  `userId?`. Un `userId` inconnu renvoie `400`.

## Documentation Swagger

Une documentation OpenAPI est générée automatiquement (`@nestjs/swagger`,
`src/swagger.ts`) :

- **Swagger UI** : `http://localhost:3001/docs`
- **OpenAPI JSON** : `http://localhost:3001/docs-json`

Les DTOs sont annotés (`@ApiProperty` / `@ApiPropertyOptional`, enums
`TaskStatus` / `TaskPriority`) et les contrôleurs aussi (`@ApiTags`,
`@ApiOperation`, `@ApiResponse`), ce qui documente les corps de requête, les
filtres et les codes de retour. L'interface permet de tester les routes
directement.

## Santé

`GET /health` renvoie exactement :

```json
{ "status": "ok", "ref": "mangue-42" }
```

## Validation & erreurs

Validation DTO avec `class-validator`, branchée via un `ValidationPipe` global
(`APP_PIPE`) : `whitelist`, `forbidNonWhitelisted`, `transform`. Les erreurs
`400` listent les champs invalides. Les identifiants de route passent par
`ParseIntPipe` (`/tasks/abc` → `400`). Une ressource absente → `404`.

## CORS

Activé dans `src/main.ts` pour `WEB_ORIGIN` (défaut `http://localhost:3000`).

## Seeds

Alice, Bob et Carol sont insérés de deux façons, toutes deux idempotentes
(`upsert`) :

- **Au démarrage** : `UsersSeedService.onApplicationBootstrap()` garantit leur
  présence dès le lancement de l'application.
- **En CLI** : `pnpm prisma db seed` (`prisma/seed.ts`, déclaré dans
  `prisma7.config.ts`) pour (re)remplir la base manuellement.

## Tests

```bash
pnpm test          # tests unitaires (Vitest) — logique métier de TasksService
pnpm test:e2e      # test e2e (Supertest) — parcours complet de l'API
pnpm test:cov      # couverture
```

> Note : le monorepo est déjà standardisé sur **Vitest** (ESM natif, API
> compatible Jest : `describe`/`it`/`expect`/`vi`). Les tests utilisent
> **Supertest** comme demandé. Remplacer par Jest imposerait une config ESM
> expérimentale sans bénéfice fonctionnel ; Vitest couvre les mêmes besoins.

## Dépendances notables

`prisma` + `@prisma/client` (7), `@prisma/adapter-better-sqlite3` +
`better-sqlite3` (adaptateur SQLite requis par Prisma 7), `class-validator` +
`class-transformer`.
