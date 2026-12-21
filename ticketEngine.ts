export type TicketProfile = 'prudent' | 'equilibre' | 'surprise';

export interface Pick {
  matchId: string;
  matchLabel: string;
  market: string;
  selection: string;
  odds: number;
}

export interface GeneratedTicket {
  profile: TicketProfile;
  picks: Pick[];
  totalOdds: number;
}

export const profileLabels: Record<TicketProfile, string> = {
  prudent: 'Prudent',
  equilibre: 'Équilibré',
  surprise: 'Surprise',
};

export const profileDescriptions: Record<TicketProfile, string> = {
  prudent: '2 à 3 sélections à faible risque, cotes basses et équipes en forme.',
  equilibre: '3 à 4 sélections avec un mélange de sécurité et de valeur.',
  surprise: '4 à 5 sélections ambitieuses, cotes plus élevées et résultats incertains.',
};

export function computeTotalOdds(picks: Pick[]): number {
  return Number(picks.reduce((acc, p) => acc * p.odds, 1).toFixed(2));
}
