import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

export interface TicketPick {
  matchId: string;
  matchLabel: string;
  market: string;
  selection: string;
  odds: number;
}

export interface TicketRow {
  id: string;
  match_ids: string[];
  picks: TicketPick[];
  profile: string;
  stake: number;
  total_odds: number;
  potential_return: number;
  status: string;
  created_at: string;
}

interface TicketsContextValue {
  tickets: TicketRow[];
  loading: boolean;
  error: string | null;
  saveTicket: (t: {
    picks: TicketPick[];
    profile: string;
    stake: number;
    totalOdds: number;
    matchIds: string[];
  }) => Promise<boolean>;
  updateStatus: (id: string, status: string) => Promise<void>;
  deleteTicket: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const TicketsContext = createContext<TicketsContextValue | null>(null);

export function TicketsProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    const { data, error: err } = await supabase.from('tickets').select('*').order('created_at', { ascending: false });
    if (err) {
      setError("Impossible de charger vos tickets. Vérifiez votre connexion puis réessayez.");
    } else {
      setTickets(data ?? []);
      setError(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    (async () => {
      await refresh();
    })();
  }, []);

  const saveTicket: TicketsContextValue['saveTicket'] = async (t) => {
    const { error: err } = await supabase.from('tickets').insert({
      match_ids: t.matchIds,
      picks: t.picks,
      profile: t.profile,
      stake: t.stake,
      total_odds: t.totalOdds,
      potential_return: Number((t.stake * t.totalOdds).toFixed(2)),
      status: 'en_cours',
    });
    if (err) {
      setError("L'enregistrement du ticket a échoué. Réessayez dans un instant.");
      return false;
    }
    await refresh();
    return true;
  };

  const updateStatus = async (id: string, status: string) => {
    const { error: err } = await supabase.from('tickets').update({ status }).eq('id', id);
    if (!err) await refresh();
  };

  const deleteTicket = async (id: string) => {
    const { error: err } = await supabase.from('tickets').delete().eq('id', id);
    if (!err) await refresh();
  };

  return (
    <TicketsContext.Provider value={{ tickets, loading, error, saveTicket, updateStatus, deleteTicket, refresh }}>
      {children}
    </TicketsContext.Provider>
  );
}

export function useTickets() {
  const ctx = useContext(TicketsContext);
  if (!ctx) throw new Error('useTickets must be used within TicketsProvider');
  return ctx;
}
