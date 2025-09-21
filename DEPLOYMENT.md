# Guide de déploiement — Samastock V2

Ce guide couvre **toutes les phases** de la mise en place (0→10) avec plateformes & commandes.

## Phase 0 — Pré‑requis & comptes
- **Mac**: Node 20, Git, VS Code (extensions: ESLint, Prisma, Tailwind).
- **Plateformes**: GitHub (org `samalife`), Supabase (org `Samalife`), Vercel.

## Phase 1 — Cloner le dépôt
```bash
unzip Samastock_V2_Package.zip && cd samastock-v2
npm install
```

## Phase 2 — Base Supabase (SQL)
Dans Supabase → **SQL Editor**, exécuter successivement:
1. `sql/001_init.sql` (tables, types)
2. `sql/002_triggers_stock.sql` (CUMP & mouvements)
3. `sql/rls_policies.sql` (RLS de base)

## Phase 3 — Variables d’env
- Dans Supabase → Settings → API: récupérer `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- En local :
```bash
cp .env.example .env.local
# éditer .env.local et coller les clés
```

## Phase 4 — Lancement local
```bash
npm run dev
# http://localhost:3000 (Produits/Recettes/Stock)
```

## Phase 5 — Dépôt GitHub & CI
```bash
git init
git add .
git commit -m "samastock v2 init"
# créer repo privé sur GitHub puis :
git remote add origin <URL_DU_REPO>
git push -u origin main
```
La CI (.github/workflows/ci.yml) vérifie build + typecheck.

## Phase 6 — Staging Vercel
1. Sur **Vercel** → *New Project* → importer le repo.
2. *Settings → Environment Variables* : ajouter `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. *Deploy* → ouvrir `/products`.

## Phase 7 — Données de départ
- Via Supabase Table Editor → insérer 2–3 produits (ou `npm run db:seed` si `DATABASE_URL` est renseigné).

## Phase 8 — Production
1. Créer un **nouveau projet** Supabase (prod) et rejouer les SQL.
2. Copier les nouvelles clés dans Vercel (Environment=Production) et *Promote to production*.
3. (Option) Ajouter un domaine `samastock.samalife.net` → Vercel → *Domains* → CNAME.

## Phase 9 — Sécurité & RLS affinée
- Ajuster `sql/rls_policies.sql` pour chaque rôle (économat, cuisine, caisse, management).
- Activer l’Auth Supabase (Magic Link / Password) et attribuer les rôles via `auth.admin.updateUserById()` ou triggers.

## Phase 10 — Supervision
- Option Sentry: ajouter DSN et SDK Next.js.
- Sauvegardes Supabase: onglet *Database → Backups*.

## Phase 11 — Offline & reprise
- Le SW met en cache les pages; la file `IndexedDB` rejoue les insertions dès le retour en ligne (page Produits déjà configurée).
- Étendre le même pattern aux autres formulaires (réceptions, bons de sortie, etc.).

