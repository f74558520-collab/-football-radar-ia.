/*
# Configuration applicative : clé API-Football saisie depuis l'application

1. Contexte
FOOTBALL RADAR IA doit permettre à l'utilisateur de coller sa clé API-Football depuis
l'écran de réglages, sans accès au tableau de bord d'hébergement. La clé est stockée
côté serveur et n'est jamais renvoyée au navigateur.

2. Nouvelle table
- `app_config`
  - `key` (text, clé primaire) : nom du réglage (ex. "api_football_key")
  - `value` (text, not null) : valeur du réglage
  - `updated_at` (timestamp) : dernière modification

3. Nouvelles fonctions
- `save_api_football_key(p_key text)` : SECURITY DEFINER ; valide la clé (10 à 200
  caractères après nettoyage) puis l'enregistre.
- `clear_api_football_key()` : SECURITY DEFINER ; supprime la clé enregistrée.

4. Sécurité
- RLS activé sur `app_config` ; AUCUNE politique client : la table est illisible et
  non modifiable directement depuis le navigateur, même avec la clé publique.
  Seules les deux fonctions ci-dessus sont appelables (elles ne renvoient jamais la clé).
- EXECUTE retiré à PUBLIC puis accordé à anon + authenticated (application sans compte).
- La fonction serveur qui appelle API-Football lira la clé via service_role, qui
  contourne le RLS mais a besoin du GRANT SELECT explicite ci-dessous.
*/

CREATE TABLE IF NOT EXISTS app_config (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON app_config TO service_role;

CREATE OR REPLACE FUNCTION save_api_football_key(p_key text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF p_key IS NULL OR length(btrim(p_key)) < 10 OR length(btrim(p_key)) > 200 THEN
    RAISE EXCEPTION 'invalid_key';
  END IF;

  INSERT INTO app_config (key, value)
  VALUES ('api_football_key', btrim(p_key))
  ON CONFLICT (key) DO UPDATE
  SET value = EXCLUDED.value, updated_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION clear_api_football_key()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  DELETE FROM app_config WHERE key = 'api_football_key';
END;
$$;

REVOKE EXECUTE ON FUNCTION save_api_football_key(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION clear_api_football_key() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION save_api_football_key(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION clear_api_football_key() TO anon, authenticated;
