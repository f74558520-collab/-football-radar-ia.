import { useMemo, useState } from 'react';
import { Trash2, User, TrendingUp, History } from 'lucide-react';
import { useTickets } from '@/context/TicketsContext';
import { Badge, Disclaimer } from '@/components/ui';

const statusLabels: Record<string, { label: string; tone: 'green' | 'red' | 'amber' }> = {
  en_cours: { label: 'En cours', tone: 'amber' },
  gagne: { label: 'Gagné', tone: 'green' },
  perdu: { label: 'Perdu', tone: 'red' },
};

const profileFr: Record<string, string> = { prudent: 'Prudent', equilibre: 'Équilibré', surprise: 'Surprise' };

export default function MyTickets() {
  const { tickets, loading, error, updateStatus, deleteTicket } = useTickets();
  const [tab, setTab] = useState<'tickets' | 'historique'>('tickets');

  const stats = useMemo(() => {
    const finished = tickets.filter((t) => t.status !== 'en_cours');
    const won = tickets.filter((t) => t.status === 'gagne');
    return {
      total: tickets.length,
      won: won.length,
      rate: finished.length ? Math.round((won.length / finished.length) * 100) : 0,
    };
  }, [tickets]);

  return (
    <div className="space-y-5 pb-4">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-extrabold text-white">Mon espace</h1>
        <p className="text-sm text-slate-400">Vos tickets enregistrés et vos performances.</p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-3 gap-3 animate-fade-up">
        <div className="card p-3 text-center">
          <p className="font-display text-lg font-bold text-white">{stats.total}</p>
          <p className="text-[10px] text-slate-400">Tickets</p>
        </div>
        <div className="card p-3 text-center">
          <p className="font-display text-lg font-bold text-pitch-400">{stats.won}</p>
          <p className="text-[10px] text-slate-400">Gagnés</p>
        </div>
        <div className="card p-3 text-center">
          <p className="font-display text-lg font-bold text-accent-500">{stats.rate}%</p>
          <p className="text-[10px] text-slate-400">Réussite</p>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 animate-fade-up">
        <button
          onClick={() => setTab('tickets')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${tab === 'tickets' ? 'bg-pitch-500 text-night-950' : 'border border-white/10 bg-white/5 text-slate-300'}`}
        >
          <User size={14} /> Mes tickets
        </button>
        <button
          onClick={() => setTab('historique')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${tab === 'historique' ? 'bg-pitch-500 text-night-950' : 'border border-white/10 bg-white/5 text-slate-300'}`}
        >
          <History size={14} /> Historique
        </button>
      </div>

      {tab === 'tickets' ? (
        <div className="space-y-3">
          {loading && <p className="py-8 text-center text-sm text-slate-500">Chargement de vos tickets…</p>}
          {error && (
            <div className="card border-red-500/30 p-4 text-center">
              <p className="text-sm text-red-400">{error}</p>
              <button onClick={() => window.location.reload()} className="btn-ghost mt-3 w-full">
                Réessayer
              </button>
            </div>
          )}
          {!loading && !error && tickets.length === 0 && (
            <div className="card p-6 text-center animate-fade-up">
              <p className="text-sm text-slate-400">Vous n'avez pas encore de ticket enregistré.</p>
              <p className="mt-1 text-xs text-slate-500">Générez votre premier ticket depuis l'onglet Générateur.</p>
            </div>
          )}
          {tickets.map((t) => {
            const st = statusLabels[t.status] ?? statusLabels.en_cours;
            return (
              <div key={t.id} className="card p-4 animate-fade-up">
                <div className="flex items-center justify-between">
                  <Badge tone={st.tone}>{st.label}</Badge>
                  <span className="text-[11px] text-slate-500">
                    {new Date(t.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-300">Ticket {profileFr[t.profile] ?? t.profile}</p>
                <div className="mt-2 space-y-1.5">
                  {t.picks.map((p, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-white">{p.matchLabel}</p>
                        <p className="truncate text-[10px] text-slate-400">{p.market} · {p.selection}</p>
                      </div>
                      <span className="ml-2 shrink-0 text-xs font-bold text-pitch-400">{p.odds.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-night-950/60 px-3 py-2">
                  <span className="text-[11px] text-slate-400">
                    Cote totale <span className="font-bold text-white">{Number(t.total_odds).toFixed(2)}</span> · Mise {Number(t.stake)} u.
                  </span>
                  <span className="text-[11px] font-semibold text-amber-400">{Number(t.potential_return).toFixed(2)} u.</span>
                </div>
                <div className="mt-3 flex gap-2">
                  {t.status === 'en_cours' && (
                    <>
                      <button onClick={() => updateStatus(t.id, 'gagne')} className="btn-primary flex-1 !py-2 text-xs">
                        Marquer gagné
                      </button>
                      <button onClick={() => updateStatus(t.id, 'perdu')} className="btn-ghost flex-1 !py-2 text-xs">
                        Marquer perdu
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deleteTicket(t.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 active:scale-95"
                    aria-label="Supprimer le ticket"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="card flex items-center gap-3 p-4 animate-fade-up">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pitch-500/15 text-pitch-400">
              <TrendingUp size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Vos performances</p>
              <p className="text-xs text-slate-400">{stats.rate} % de tickets gagnés parmi vos tickets terminés</p>
            </div>
          </div>
          {tickets.filter((t) => t.status !== 'en_cours').length === 0 ? (
            <div className="card p-6 text-center animate-fade-up">
              <p className="text-sm text-slate-400">Aucun ticket terminé pour le moment.</p>
              <p className="mt-1 text-xs text-slate-500">Marquez vos tickets comme gagnés ou perdus pour suivre vos performances ici.</p>
            </div>
          ) : (
            tickets
              .filter((t) => t.status !== 'en_cours')
              .map((t) => {
                const won = t.status === 'gagne';
                return (
                  <div key={t.id} className="card p-4 animate-fade-up">
                    <div className="flex items-center justify-between">
                      <Badge tone={won ? 'green' : 'red'}>{won ? 'Gagné' : 'Perdu'}</Badge>
                      <span className="text-[11px] text-slate-500">
                        {new Date(t.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · {profileFr[t.profile] ?? t.profile}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-white">Ticket {profileFr[t.profile] ?? t.profile}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Cote totale <span className="font-semibold text-slate-200">{Number(t.total_odds).toFixed(2)}</span> · Mise {Number(t.stake)} u.
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {won ? `Gain : ${Number(t.potential_return).toFixed(2)} u.` : 'Aucun gain'}
                    </p>
                  </div>
                );
              })
          )}
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
