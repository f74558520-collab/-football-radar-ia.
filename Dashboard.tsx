import { Activity, BarChart3, Calendar, Settings, Ticket, TrendingUp } from 'lucide-react';
import { Badge, Disclaimer, SectionTitle } from '@/components/ui';
import type { ReactNode } from 'react';

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-4 ${className}`}>{children}</div>;
}

export default function Dashboard({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const quickActions = [
    { id: 'matchs', label: 'Matchs réels du jour', icon: Calendar },
    { id: 'pronostics', label: 'Pronostics', icon: Activity },
    { id: 'generateur', label: 'Générer un ticket', icon: Ticket },
    { id: 'espace', label: 'Mes tickets', icon: BarChart3 },
  ];

  return (
    <div className="space-y-5 pb-4">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-extrabold text-white">Bonjour</h1>
        <p className="text-sm text-slate-400">Voici votre radar football du jour.</p>
      </div>

      {/* Statut des données */}
      <div className="card flex items-start gap-3 border-amber-500/25 p-4 animate-fade-up">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
          <Activity size={18} />
        </span>
        <div>
          <p className="text-sm font-semibold text-white">Données réelles bientôt disponibles</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            La connexion à API-Football est préparée. Collez votre clé d'accès dans les réglages pour
            activer les matchs réels — aucun faux match n'est affiché en attendant.
          </p>
          <button
            onClick={() => onNavigate('reglages')}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-pitch-500/15 px-3 py-2 text-xs font-semibold text-pitch-400 active:scale-[0.98]"
          >
            <Settings size={14} /> Configurer ma clé API
          </button>
        </div>
      </div>

      {/* Accès rapide */}
      <div className="animate-fade-up">
        <SectionTitle icon={<TrendingUp size={16} className="text-accent-500" />} title="Accès rapide" />
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((a) => (
            <button key={a.id} onClick={() => onNavigate(a.id)} className="card flex items-center gap-3 p-4 text-left transition active:scale-[0.98] hover:border-pitch-500/30">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pitch-500/15 text-pitch-400">
                <a.icon size={18} />
              </span>
              <span className="text-sm font-semibold text-white">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Fonctionnalités à venir */}
      <div className="animate-fade-up">
        <SectionTitle title="Bientôt sur le radar" />
        <Card>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <Badge tone="amber">À venir</Badge> Analyses statistiques sur matchs réels
            </li>
            <li className="flex items-center gap-2">
              <Badge tone="amber">À venir</Badge> Pronostics calculés sur données réelles
            </li>
            <li className="flex items-center gap-2">
              <Badge tone="amber">À venir</Badge> Résultats et performances en direct
            </li>
          </ul>
        </Card>
      </div>

      <Disclaimer />
    </div>
  );
}
