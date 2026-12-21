import { useState } from 'react';
import { BarChart3, Calendar, Home, Radar, Settings as SettingsIcon, Ticket, User } from 'lucide-react';
import { TicketsProvider } from '@/context/TicketsContext';
import Dashboard from '@/pages/Dashboard';
import RealMatchList from '@/pages/RealMatchList';
import Predictions from '@/pages/Predictions';
import TicketGenerator from '@/pages/TicketGenerator';
import MyTickets from '@/pages/MyTickets';
import Settings from '@/pages/Settings';

type Tab = 'accueil' | 'matchs' | 'pronostics' | 'generateur' | 'espace' | 'reglages';

const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'accueil', label: 'Accueil', icon: Home },
  { id: 'matchs', label: 'Matchs', icon: Calendar },
  { id: 'pronostics', label: 'Pronos', icon: BarChart3 },
  { id: 'generateur', label: 'Tickets', icon: Ticket },
  { id: 'espace', label: 'Mon espace', icon: User },
  { id: 'reglages', label: 'Réglages', icon: SettingsIcon },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('accueil');
  const [fixturesKey, setFixturesKey] = useState(0);

  const navigate = (t: string) => setTab(t as Tab);

  const handleKeyChanged = () => setFixturesKey((k) => k + 1);

  return (
    <TicketsProvider>
      <div className="mx-auto flex min-h-screen max-w-lg flex-col">
        {/* En-tête */}
        <header className="sticky top-0 z-20 border-b border-white/5 bg-night-950/90 backdrop-blur-md">
          <div className="flex items-center gap-2.5 px-4 py-3.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pitch-500/15 text-pitch-400">
              <Radar size={20} />
            </span>
            <div>
              <p className="font-display text-sm font-extrabold tracking-wide text-white">
                FOOTBALL <span className="text-pitch-400">RADAR</span> IA
              </p>
              <p className="text-[10px] text-slate-500">Analyse & pronostics — données réelles</p>
            </div>
          </div>
        </header>

        {/* Contenu */}
        <main className="flex-1 px-4 pt-5 pb-24">
          {tab === 'accueil' && <Dashboard onNavigate={navigate} />}
          {tab === 'matchs' && <RealMatchList key={fixturesKey} onOpenSettings={() => setTab('reglages')} />}
          {tab === 'pronostics' && <Predictions />}
          {tab === 'generateur' && <TicketGenerator />}
          {tab === 'espace' && <MyTickets />}
          {tab === 'reglages' && <Settings onKeyChanged={handleKeyChanged} />}
        </main>

        {/* Navigation basse */}
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-white/5 bg-night-900/95 backdrop-blur-md" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="mx-auto flex max-w-lg">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className="flex flex-1 flex-col items-center gap-0.5 py-2.5 transition"
                >
                  <t.icon size={20} className={active ? 'text-pitch-400' : 'text-slate-500'} />
                  <span className={`text-[10px] font-semibold ${active ? 'text-pitch-400' : 'text-slate-500'}`}>{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </TicketsProvider>
  );
}
