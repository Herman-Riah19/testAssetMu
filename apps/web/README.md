# Front-end — Tableau de tâches

Application Next.js 15 (App Router) qui consomme l'API NestJS de la partie 1.
Une seule page affiche trois colonnes (À faire, En cours, Terminé), des cartes de
tâche, les filtres et les formulaires de création/édition/suppression.

## Démarrage

L'API doit tourner sur `http://localhost:3001` :

```bash
pnpm --filter api prisma generate
pnpm --filter api prisma db push
pnpm --filter api prisma db seed
pnpm --filter api dev
```

Puis, à la racine :

```bash
pnpm --filter web dev
```

Le front est servi sur `http://localhost:3000`. L'URL de l'API est configurable via
`NEXT_PUBLIC_API_URL` (valeur par défaut : `http://localhost:3001`, voir
`apps/web/.env.example`).

## Organisation du code (et pourquoi)

```text
apps/web/
├─ app/
│  └─ page.tsx                 # route unique : déclenche le chargement initial
├─ components/board/
│  ├─ task-board.tsx           # composition du board + DndContext + état local de suppression
│  ├─ board-column.tsx         # colonne déposable (dnd-kit) + compteur + état vide
│  ├─ task-card.tsx            # carte présentationnelle + poignée de glisser-déposer
│  ├─ task-filters.tsx         # recherche par titre + filtre personne assignée
│  ├─ task-form-dialog.tsx     # modale création/édition + validation client
│  ├─ delete-task-dialog.tsx   # confirmation de suppression
│  ├─ board-states.tsx         # squelettes de chargement + alerte d'erreur
│  └─ user-avatar.tsx          # avatar à initiales
├─ stores/
│  └─ task-store.ts            # état Zustand + actions typées + sélecteurs
├─ services/
│  ├─ useTaskService.tsx       # appels HTTP des tâches (get/create/update/move/delete)
│  └─ useUserService.tsx       # appel HTTP des utilisateurs
├─ lib/
│  ├─ api.ts                   # API_URL, ApiError, request() et garde-fous de types
│  └─ task-utils.ts            # libellés, ordre des statuts, initiales
├─ types/
│  └─ task.ts                  # types alignés sur les DTO/énumérations de l'API
└─ tests/
   ├─ task-store.test.ts       # tests du store et des sélecteurs
   └─ task-card.test.tsx       # test de rendu/interactions de la carte
```

- **`app/` reste mince** : la page monte le board et lance `fetchTasks()` /
  `fetchUsers()` une seule fois. Le reste de l'UI vit dans `components/board`.
- **Les composants sont découpés par responsabilité** : le board orchestre, la
  colonne gère le dépôt, la carte reste présentationnelle (elle ne connaît ni le
  store ni le réseau), les modales isolent les formulaires.
- **`services/` est la seule couche qui connaît les routes HTTP.** Le store
  Zustand vit hors de React : il consomme `taskService` / `userService`, tandis
  que les composants peuvent utiliser `useTaskService()` / `useUserService()` de
  la même façon que `useApiService()`. Le transport (`fetch`, erreurs, validation
  des réponses) est centralisé dans `lib/api.ts` avec `request()` et `ApiError`.
- **`stores/` porte l'état client** : tâches, utilisateurs, recherche, filtre
  personne, état de la modale et identifiants en cours de mutation. Les actions
  typées sont `fetchTasks`, `fetchUsers`, `addTask`, `updateTask`, `moveTask`,
  `assignTask`, `deleteTask`.
- **Les tâches filtrées ne sont pas stockées** : `selectFilteredTasks` dérive la
  vue depuis `tasks`, `search` et `assigneeFilter`. `selectColumnCounts` fait de
  même pour les compteurs d'en-tête.
- **Les types sont alignés sur le back** : `TaskStatus` (`TODO`, `IN_PROGRESS`,
  `DONE`), `TaskPriority` (`LOW`, `MEDIUM`, `HIGH`), `User` et `Task` reprennent
  les réponses de l'API (`user` imbriqué, `userId` nullable, dates ISO).

## Fonctionnalités

- Trois colonnes avec le nombre de tâches filtrées dans chaque en-tête.
- Cartes : titre, badge de priorité, extrait de description, avatar à initiales et
  nom de la personne assignée.
- **Glisser-déposer** d'une carte entre les colonnes (`@dnd-kit/core`) via la
  poignée dédiée ou au clavier ; le changement de statut est **optimiste** et
  revient à l'état précédent si l'API échoue.
- Création/édition dans une modale avec validation client (titre obligatoire,
  longueurs maximales), choix de la priorité et de la personne assignée.
- Suppression avec confirmation (`AlertDialog`).
- Recherche insensible à la casse sur le titre et filtre par personne
  (« Toutes », « Non assignées » ou un utilisateur).
- États explicites : chargement (squelettes), erreur (alerte avec réessai),
  colonne vide et absence de résultat de filtre.
- Mise en page responsive : colonnes empilées sur mobile, glisser tactile
  supporté par `@dnd-kit`.

## Vérifications

```bash
pnpm --filter web typecheck
pnpm --filter web lint
pnpm --filter web test        # Vitest + Testing Library (7 tests)
pnpm --filter web build
```

Les tests couvrent le store (chargement, glissement optimiste + retour arrière,
sélecteurs de filtres) et la carte (rendu, poignée de glisser-déposer, édition,
suppression).

## Choix et limites assumées

- Le filtrage est fait côté client par sélecteurs (exigence de l'énoncé). L'API
  expose aussi `status`, `userId` et `search` pour un futur filtrage serveur.
- Pas de pagination ni de tri côté API : le volume attendu est celui d'un board.
- Pas de `DragOverlay` dnd-kit : la carte elle-même suit le curseur, ce qui suffit
  pour trois colonnes et évite un rendu dupliqué.
