/*
# Cache serveur pour les matchs API-Football (quota 100 requêtes/jour)

1. Contexte
L'abonnement gratuit API-Football est limité à 100 requêtes par jour. Chaque date
demandée par le site ne doit déclencher qu'un seul appel réel au service : les
réponses sont mises en cache en base et réutilisées pendant 15 minutes.

2. Nouvelle table
- `fixtures_cache`
  - `cache_key` (text, clé primaire) : clé de cache « fixtures:{date} »
  - `payload` (jsonb, not null) : réponse normalisée de la fonction (fixtures)
  - `fetched_at` (timestamp, not null) : heure du dernier appel réel

3. Sécurité
- RLS activé, AUCUNE politique client : le cache n'est accessible qu'au serveur.
- GRANT SELECT/INSERT/UPDATE à service_role (utilisé par la fonction football-fixtures).
*/

CREATE TABLE IF NOT EXISTS fixtures_cache (
  cache_key text PRIMARY KEY,
  payload jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE fixtures_cache ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON fixtures_cache TO service_role;
