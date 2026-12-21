import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarDays, ChevronDown, RefreshCw, WifiOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { dayKey, formatDayLabel, formatTimeGMT, type ApiState, type FixturesResponse, type RealFixture } from '@/lib/fixtures';
import { Badge, Disclaimer } from '@/components/ui';

interface LeagueGroup {
  leagueKey: string;
  leagueName: string;
  country: string;
  fixtures: RealFixture[];
}

function groupByLeague(fixtures: RealFixture[]): LeagueGroup[] {
  const map = new Map<string, LeagueGroup>();
  for (const f of fixtures) {
    const key = `${f.country}-${f.leagueId}`;
    if (!map.has(key)) {
      map.set(key, { leagueKey: key, leagueName: f.leagueName, country: f.country, fixtures: [] });
    }
    map.get(key)!.fixtures.push(f);
  }
  return Array.from(map.values()).sort((a, b) => {
    const priority = ['England', 'Spain', 'Italy', 'Germany', 'France', "Côte d'Ivoire", 'Ivory Coast', 'Africa'];
    const ai = priority.indexOf(a.country);
    const bi = priority.indexOf(b.country);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.leagueName.localeCompare(b.leagueName);
  });
}

export default function RealMatchList({ onOpenSettings }: { onOpenSettings?: () => void }) {
  const [state, setState] = useState<ApiState>('loading');
  const [message, setMessage] = useState<string>('');
  const [fixtures, setFixtures] = useState<RealFixture[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [openLeague, setOpenLeague] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Priorité à demain : on demande aujourd'hui, demain et après-demain en un seul appel
  // (chaque date n'entraîne qu'une requête réelle, la suite venant du cache serveur).
  const fetchFixtures = useCallback(async () => {
    setRefreshing(true);
    try {
      const today = new Date();
      const toKey = (d: Date) => d.toISOString().slice(0, 10);
      const dates = [toKey(today), toKey(new Date(today.getTime() + 86400000)), toKey(new Date(today.getTime() + 172800000))];

      const { data, error } = await supabase.functions.invoke<FixturesResponse>('football-fixtures', {
        body: { dates },
      });
      if (error) throw error;
      if (!data) throw new Error('empty');

      if (data.available && Array.isArray(data.fixtures)) {
        setFixtures(data.fixtures);
        setState('ready');
        if (data.fixtures.length > 0) {
          const days = Array.from(new Set(data.fixtures.map((f) => dayKey(f.date)))).sort();
          const tomorrow = new Date();
          tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
          const tKey = tomorrow.toISOString().slice(0, 10);
          setSelectedDay(days.includes(tKey) ? tKey : days[0]);
        } else {
          setSelectedDay(null);
        }
      } else {
        setMessage(data.message ?? 'Les données réelles sont indisponibles.');
        setState('unavailable');
      }
    } catch {
      setMessage('Les données réelles sont indisponibles : impossible de contacter le service de données football.');
      setState('unavailable');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await fetchFixtures();
    })();
  }, [fetchFixtures]);

  const dayKeys = useMemo(() => Array.from(new Set(fixtures.map((f) => dayKey(f.date)))).sort(), [fixtures]);
  const dayFixtures = useMemo(() => fixtures.filter((f) => dayKey(f.date) === selectedDay), [fixtures, selectedDay]);
  const leagueGroups = useMemo(() => groupByLeague(dayFixtures), [dayFixtures]);

  if (state === 'loading') {
    return (
      <div className="space-y-4 pb-4">
        <h1 className="font-display text-2xl font-extrabold text-white">Matchs</h1>
        <div className="card flex flex-col items-center gap-3 p-8 text-center">
          <RefreshCw size={24} className="animate-spin text-pitch-400" />
          <p className="text-sm text-slate-400">Chargement des matchs réels…</p>
        </div>
      </div>
    );
  }

  if (state === 'unavailable') {
    const isQuota = message.toLowerCase().includes('limite d\'api');
    return (
      <div className="space-y-4 pb-4">
        <h1 className="font-display text-2xl font-extrabold text-white">Matchs</h1>
        <div className={`card p-6 text-center animate-fade-up ${isQuota ? 'border-amber-500/25' : 'border-red-500/25'}`}>
          <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${isQuota ? 'bg-amber-500/15 text-amber-400' : 'bg-red-500/15 text-red-400'}`}>
            <WifiOff size={22} />
          </span>
          <p className="mt-3 font-display text-base font-bold text-white">
            {isQuota ? 'Limite quotidienne atteinte' : 'Données réelles indisponibles'}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{message}</p>
          {!isQuota && (
            <div className="mt-4 rounded-xl bg-night-950/60 p-3 text-left">
              <p className="text-xs font-semibold text-amber-400">Comment activer les données réelles ?</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-left text-[12px] leading-relaxed text-slate-400">
                <li>Créez un compte sur api-football (api-sports.io) pour obtenir une clé d'accès.</li>
                <li>Ouvrez l'onglet « Réglages » en bas de l'écran et collez votre clé.</li>
                <li>Revenez ici et appuyez sur « Réessayer ».</li>
              </ul>
            </div>
          )}
          {!isQuota && onOpenSettings && (
            <button onClick={onOpenSettings} className="btn-ghost mt-3 w-full">
              Ouvrir les réglages
            </button>
          )}
          <button onClick={() => fetchFixtures()} className="btn-primary mt-2 w-full">
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} /> Réessayer
          </button>
        </div>
        <Disclaimer />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">Matchs</h1>
          <p className="text-sm text-slate-400">Rencontres réelles · heures GMT (Côte d'Ivoire)</p>
        </div>
        <button onClick={() => fetchFixtures()} className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 active:scale-95" aria-label="Actualiser">
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Sélecteur de jour */}
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {dayKeys.map((k) => {
          const label =
            k === new Date().toISOString().slice(0, 10)
              ? "Aujourd'hui"
              : k === new Date(Date.now() + 86400000).toISOString().slice(0, 10)
                ? 'Demain'
                : new Date(k + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
          return (
            <button
              key={k}
              onClick={() => setSelectedDay(k)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                selectedDay === k ? 'bg-pitch-500 text-night-950' : 'border border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <p className="flex items-center gap-1.5 text-xs capitalize text-slate-400">
          <CalendarDays size={13} className="text-pitch-400" /> {formatDayLabel(`${selectedDay}T12:00:00Z`)}
        </p>
      )}

      {leagueGroups.length === 0 && (
        <div className="card p-6 text-center">
          <AlertTriangle size={20} className="mx-auto text-amber-400" />
          <p className="mt-2 text-sm text-slate-400">Aucun match réel trouvé pour ce jour.</p>
        </div>
      )}

      {leagueGroups.map((g) => (
        <div key={g.leagueKey} className="card overflow-hidden animate-fade-up">
          <button onClick={() => setOpenLeague(openLeague === g.leagueKey ? null : g.leagueKey)} className="flex w-full items-center justify-between p-4 text-left">
            <div>
              <Badge>{g.country}</Badge>
              <p className="mt-1 text-sm font-semibold text-white">{g.leagueName}</p>
              <p className="text-[10px] text-slate-500">{g.fixtures.length} match(s)</p>
            </div>
            <ChevronDown size={18} className={`shrink-0 text-slate-500 transition-transform ${openLeague === g.leagueKey ? 'rotate-180' : ''}`} />
          </button>
          {openLeague === g.leagueKey && (
            <div className="space-y-2 px-4 pb-4">
              {g.fixtures.map((f) => (
                <div key={f.id} className="rounded-xl bg-white/5 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{f.home}</p>
                      <p className="truncate text-sm font-semibold text-white">{f.away}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-pitch-500/15 px-2.5 py-1 text-[11px] font-bold text-pitch-400">{formatTimeGMT(f.date)}</span>
                  </div>
                  {f.status !== 'NS' && f.goalsHome !== null && (
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      Score : <span className="font-semibold text-slate-200">{f.goalsHome} - {f.goalsAway}</span> ({f.status})
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      <Disclaimer />
    </div>
  );
}
