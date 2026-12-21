import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const API_FOOTBALL_BASE = "https://v3.football.api-sports.io";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes : réutilise la même réponse sans re-consommer le quota
const DAILY_LIMIT = 95; // seuil de sécurité sous la limite réelle de 100 requêtes/jour

interface ApiFootballFixture {
  fixture: {
    id: number;
    date: string;
    status: { short: string };
  };
  league: { id: number; name: string; country: string; logo?: string };
  teams: {
    home: { id: number; name: string; logo?: string };
    away: { id: number; name: string; logo?: string };
  };
  goals?: { home: number | null; away: number | null };
}

interface NormalizedFixture {
  id: number;
  date: string;
  status: string;
  leagueId: number;
  leagueName: string;
  country: string;
  home: string;
  away: string;
  homeLogo?: string;
  awayLogo?: string;
  goalsHome: number | null;
  goalsAway: number | null;
}

interface FixturesResponse {
  available: boolean;
  reason?: string;
  message?: string;
  count?: number;
  fixtures?: NormalizedFixture[];
  cached?: boolean;
}

function errorResponse(reason: string, message: string) {
  return new Response(JSON.stringify({ available: false, reason, message }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function cachedResponse(payload: { fixtures: NormalizedFixture[] }) {
  return new Response(
    JSON.stringify({ available: true, count: payload.fixtures.length, fixtures: payload.fixtures, cached: true }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Clé : saisie par l'utilisateur depuis l'écran Réglages (app_config), sinon secret du projet.
    let apiKey: string | undefined = Deno.env.get("API_FOOTBALL_KEY");
    try {
      const { data } = await supabaseAdmin
        .from("app_config")
        .select("value")
        .eq("key", "api_football_key")
        .maybeSingle();
      if (data?.value) apiKey = data.value;
    } catch {
      // Pas de clé en base : on garde le secret du projet s'il existe.
    }

    if (!apiKey) {
      return errorResponse(
        "missing_key",
        "Les données réelles sont indisponibles : aucune clé API-Football n'est configurée. Ajoutez votre clé dans Réglages."
      );
    }

    const body = await req.json().catch(() => ({}));
    const dates: string[] = Array.isArray(body?.dates) ? body.dates.slice(0, 3) : [];

    if (dates.length === 0) {
      return errorResponse("bad_request", "Aucune date demandée : précisez au moins une date au format AAAA-MM-JJ.");
    }

    const allFixtures: NormalizedFixture[] = [];
    const seen = new Set<number>();
    let fromCache = true;

    for (const date of dates) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return errorResponse("bad_request", `Date invalide : ${date}. Format attendu AAAA-MM-JJ.`);
      }

      const cacheKey = `fixtures:${date}`;

      // 1. Cache : une date déjà récupérée il y a moins de 15 minutes ne coûte aucune requête.
      const { data: cached } = await supabaseAdmin
        .from("fixtures_cache")
        .select("payload, fetched_at")
        .eq("cache_key", cacheKey)
        .maybeSingle();

      const fresh =
        cached?.payload && Date.now() - new Date(cached.fetched_at).getTime() < CACHE_TTL_MS;

      if (fresh) {
        for (const f of (cached!.payload as { fixtures: NormalizedFixture[] }).fixtures) {
          if (!seen.has(f.id)) {
            seen.add(f.id);
            allFixtures.push(f);
          }
        }
        continue;
      }

      // 2. Garde-fou quota : incrémentation atomique du compteur du jour. Au-delà du
      // seuil, aucun appel réel : on sert le cache périmé s'il existe, sinon erreur.
      const { data: used, error: usageError } = await supabaseAdmin.rpc("increment_api_usage", {
        p_day: todayUtc(),
      });

      if (usageError) {
        return errorResponse("quota_check_failed", "Impossible de vérifier le quota quotidien du service.");
      }

      if (typeof used !== "number" || used > DAILY_LIMIT) {
        if (cached?.payload) {
          return cachedResponse(cached.payload as { fixtures: NormalizedFixture[] });
        }
        return errorResponse(
          "quota_exceeded",
          "Limite quotidienne d'API atteinte : votre abonnement gratuit autorise 100 requêtes par jour. Le site reste en mode économique jusqu'à demain."
        );
      }

      // 3. Appel réel à API-Football (côté serveur uniquement).
      const target = new URL(`${API_FOOTBALL_BASE}/fixtures`);
      target.searchParams.set("date", date);
      target.searchParams.set("timezone", "Africa/Abidjan");

      const upstream = await fetch(target.toString(), {
        headers: { "x-apisports-key": apiKey },
      });

      if (upstream.status === 401 || upstream.status === 403) {
        return errorResponse(
          "auth_error",
          "Les données réelles sont indisponibles : la clé API-Football est invalide ou expirée. Vérifiez-la dans Réglages."
        );
      }

      if (upstream.status === 429) {
        return errorResponse(
          "quota_exceeded",
          "Limite d'API atteinte : votre abonnement gratuit autorise 100 requêtes par jour. Réessayez demain — les matchs déjà chargés restent en cache."
        );
      }

      if (!upstream.ok) {
        return errorResponse(
          "upstream_error",
          `Les données réelles sont indisponibles : le service API-Football a répondu avec une erreur (${upstream.status}).`
        );
      }

      const upstreamBody = await upstream.json();

      if (!upstreamBody || !Array.isArray(upstreamBody.response)) {
        return errorResponse(
          "unexpected_response",
          "Les données réelles sont indisponibles : réponse inattendue du service API-Football."
        );
      }

      const dayFixtures: NormalizedFixture[] = (upstreamBody.response as ApiFootballFixture[]).map((f) => ({
        id: f.fixture.id,
        date: f.fixture.date,
        status: f.fixture.status?.short ?? "NS",
        leagueId: f.league.id,
        leagueName: f.league.name,
        country: f.league.country,
        home: f.teams.home.name,
        away: f.teams.away.name,
        homeLogo: f.teams.home.logo,
        awayLogo: f.teams.away.logo,
        goalsHome: f.goals?.home ?? null,
        goalsAway: f.goals?.away ?? null,
      }));

      for (const f of dayFixtures) {
        if (!seen.has(f.id)) {
          seen.add(f.id);
          allFixtures.push(f);
        }
      }

      // 4. Mise en cache de la réponse pour éviter de re-consommer le quota.
      await supabaseAdmin
        .from("fixtures_cache")
        .upsert({ cache_key: cacheKey, payload: { fixtures: dayFixtures }, fetched_at: new Date().toISOString() });

      fromCache = false;
    }

    return new Response(
      JSON.stringify({ available: true, count: allFixtures.length, fixtures: allFixtures, cached: fromCache }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (_err) {
    return errorResponse(
      "network_error",
      "Les données réelles sont indisponibles : impossible de joindre le service API-Football."
    );
  }
});
