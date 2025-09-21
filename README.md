# Samastock V2 — Next.js + Supabase (Offline-first)

**Ce dépôt** : Next.js 14 (App Router), TypeScript, React Query, Supabase, PWA hors-ligne, exemples Produits/Recettes/Stock.

## Démarrage local
1. `cp .env.example .env.local` puis renseigner `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. `npm install`
3. `npm run dev` → http://localhost:3000

## Base de données
Dans Supabase, ouvrir **SQL Editor** et exécuter `sql/001_init.sql` puis `sql/rls_policies.sql` (à compléter).

## Déploiement Vercel
1. Pousser le repo sur GitHub → Vercel → New Project.
2. Ajouter variables d'env (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
3. Déployer.

