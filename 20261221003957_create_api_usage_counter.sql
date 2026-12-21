/*
# Compteur quotidien d'appels API-Football (garantie quota 100/jour)

1. Contexte
Le forfait gratuit API-Football autorise 100 requêtes par jour. Pour garantir que le
site ne dépasse jamais cette limite, chaque appel réel au service est comptabilisé
par jour, de façon atomique. Passé un seuil de sécurité (95), la fonction serveur ne
fait plus d'appels réels : elle sert le cache même périmé, ou affiche un message
de dépassement de quota.

2. Nouvelle table
- `api_usage`
  - `day` (date, clé primaire) : journée concernée (fuseau UTC)
  - `count` (integer, not null) : nombre d'appels réels effectués ce jour
  - `updated_at` (timestamp) : dernière incrémentation

3. Nouvelle fonction
- `increment_api_usage(p_day date)` : SECURITY DEFINER ; incrémente atomiquement le
  compteur du jour (insertion ou mise à jour) et renvoie la nouvelle valeur.

4. Sécurité
- RLS activé, AUCUNE politique client : la table n'est lisible que par le serveur.
- GRANT SELECT/INSERT/UPDATE à service_role.
- EXECUTE de la fonction retiré à PUBLIC, accordé à service_role uniquement.
*/

CREATE TABLE IF NOT EXISTS api_usage (
  day date PRIMARY KEY,
  count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE api_usage ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON api_usage TO service_role;

CREATE OR REPLACE FUNCTION increment_api_usage(p_day date)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER SET search_path = public
AS $$
  INSERT INTO api_usage (day, count)
  VALUES (p_day, 1)
  ON CONFLICT (day) DO UPDATE
  SET count = api_usage.count + 1, updated_at = now()
  RETURNING count;
$$;

REVOKE EXECUTE ON FUNCTION increment_api_usage(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION increment_api_usage(date) TO service_role;
