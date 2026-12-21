/*
# Table des tickets enregistrés (application sans compte)

1. Contexte
FOOTBALL RADAR IA est une application sans écran de connexion. L'utilisateur enregistre
ses tickets de pronostics et doit les retrouver ensuite sur son téléphone.

2. Nouvelle table
- `tickets`
  - `id` (uuid, clé primaire)
  - `match_ids` (jsonb) : liste des identifiants des matchs du ticket
  - `picks` (jsonb) : liste des sélections détaillées (match, marché, choix, cote)
  - `profile` (text) : profil du ticket — "prudent", "equilibre" ou "surprise"
  - `stake` (numeric) : mise en unités
  - `total_odds` (numeric) : cote totale calculée automatiquement
  - `potential_return` (numeric) : gain potentiel (mise x cote totale)
  - `status` (text) : "en_cours", "gagne" ou "perdu"
  - `created_at` (timestamp) : date de création

3. Sécurité
- RLS activé sur `tickets`.
- L'application est volontairement mono-utilisateur et sans authentification : les
  politiques `anon`/`authenticated` avec `USING (true)` / `WITH CHECK (true)` sont
  voulues, car toutes les données du site sont partagées et de démonstration.
- Grants SELECT/INSERT/UPDATE/DELETE accordés à `anon` et `authenticated`.
*/

CREATE TABLE IF NOT EXISTS tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  picks jsonb NOT NULL DEFAULT '[]'::jsonb,
  profile text NOT NULL DEFAULT 'equilibre',
  stake numeric NOT NULL DEFAULT 10,
  total_odds numeric NOT NULL DEFAULT 1,
  potential_return numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'en_cours',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON tickets TO anon, authenticated;

DROP POLICY IF EXISTS "tickets_select" ON tickets;
CREATE POLICY "tickets_select" ON tickets
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tickets_insert" ON tickets;
CREATE POLICY "tickets_insert" ON tickets
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "tickets_update" ON tickets;
CREATE POLICY "tickets_update" ON tickets
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "tickets_delete" ON tickets;
CREATE POLICY "tickets_delete" ON tickets
FOR DELETE TO anon, authenticated USING (true);
