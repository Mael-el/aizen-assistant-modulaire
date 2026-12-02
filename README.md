# AIZEN — Assistant intelligent modulaire

> **Projet 03 · IA & Automatisation**

AIZEN est un assistant IA conçu comme un véritable outil informatique. Il combine une interface web, une API REST, plusieurs modèles IA, un exécuteur de tâches automatisées, un analyseur de fichiers, un gestionnaire de permissions, et un journal d'audit chaîné par SHA-256 — le tout dans une architecture modulaire extensible via plugins.

## Fonctionnalités

| Domaine | Implémentation |
|---|---|
| **Interface** | Web UI Next.js 16 + API REST (15 endpoints) |
| **Multi-modèles IA** | Mock (hors-ligne, déterministe) + ZAI/GLM via `z-ai-web-dev-sdk` |
| **Tâches automatisées** | `summarize`, `extract_keywords`, `classify`, `translate`, `csv_stats`, `env_info`, `word_frequency`, `hash` |
| **Analyse de fichiers** | Détection auto : texte, CSV, JSON, code, binaire. Hash SHA-256 |
| **Permissions** | Politique `open/ask/strict`, whitelist persistée |
| **Audit** | Journal JSONL chaîné SHA-256, intégrité vérifiable en temps réel |
| **Plugins** | Registre dynamique, 3 plugins builtin |
| **Architecture** | 8 sections : Vue d'ensemble, Conversation, Tâches, Analyse, Permissions, Audit, Plugins, Architecture |

## Stack technique

- **Framework** : Next.js 16 (App Router, RSC, API routes)
- **Langage** : TypeScript 5 strict
- **Persistance** : Prisma ORM + SQLite
- **Style** : Tailwind CSS 4 + shadcn/ui (palette emerald)
- **IA** : `z-ai-web-dev-sdk` (backend uniquement)
- **Thème** : next-themes (clair/sombre)

## Démarrage

```bash
bun install
bun run db:push
bun run dev    # http://localhost:3000
bun run lint
```

Aucune clé API requise pour démarrer : AIZEN utilise le modèle `mock` par défaut.

## Routes API

| Méthode | Route | Description |
|---|---|---|
| GET | `/api` | Healthcheck |
| GET | `/api/models` | Liste des modèles IA |
| POST | `/api/chat` | Conversation `{ prompt, model? }` |
| GET | `/api/tasks` | Liste des tâches |
| POST | `/api/tasks/[name]` | Exécute une tâche `{ params }` |
| POST | `/api/analyze` | Analyse un contenu `{ content, filename? }` |
| GET | `/api/permissions` | Whitelist |
| POST | `/api/permissions` | Ajoute `{ action, policy }` |
| DELETE | `/api/permissions/[action]` | Supprime |
| GET | `/api/audit?limit=N` | Historique chaîné |
| GET | `/api/audit/stats` | Statistiques + intégrité |
| GET | `/api/history` | Historique des conversations |
| GET | `/api/plugins` | Liste des plugins |
| POST | `/api/plugins/toggle` | Active/désactive |
| GET | `/api/system` | Infos système |

## Audit chaîné SHA-256

Chaque entrée d'audit contient : `ts` (ISO 8601), `level`, `action`, `details`, `hash` (SHA-256 16 cars de `prevHash + contenu`), `prevHash`. Modifier une entrée casse toute la chaîne suivante.

## Variables d'environnement

```bash
DATABASE_URL=file:./db/custom.db
AIZEN_HOME=.aizen
AIZEN_DEFAULT_MODEL=mock       # mock | zai
AIZEN_PERMISSION_POLICY=open   # open | ask | strict
AIZEN_AUDIT_LEVEL=info         # info | debug | verbose
```

## Licence

MIT — Projet 03 · IA & Automatisation.
