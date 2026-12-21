export interface RealFixture {
  id: number;
  date: string; // ISO UTC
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

export interface FixturesResponse {
  available: boolean;
  reason?: string;
  message?: string;
  count?: number;
  fixtures?: RealFixture[];
}

export type ApiState = 'loading' | 'ready' | 'unavailable';

// Formats : dates et heures affichées en heure de Côte d'Ivoire (GMT, UTC+0)
export function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setUTCDate(today.getUTCDate() + 1);

  const sameDay = (a: Date, b: Date) => a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10);

  const label = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  if (sameDay(d, today)) return `Aujourd'hui · ${label}`;
  if (sameDay(d, tomorrow)) return `Demain · ${label}`;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatTimeGMT(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' GMT';
}

export function dayKey(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}
