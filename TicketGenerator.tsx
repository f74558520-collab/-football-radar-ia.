import { AlertTriangle, Coins, Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { computeTotalOdds, profileDescriptions, profileLabels, type TicketProfile } from '@/lib/ticketEngine';
import { Disclaimer } from '@/components/ui';

const profiles: TicketProfile[] = ['prudent', 'equilibre', 'surprise'];

export default function TicketGenerator() {
  const [profile, setProfile] = useState<TicketProfile>('equilibre');
  const [stake, setStake] = useState(10);

  void computeTotalOdds;

  return (
    <div className="space-y-5 pb-4">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-extrabold text-white">Générateur de ticket</h1>
        <p className="text-sm text-slate-400">Choisissez un style, le radar compose le ticket.</p>
      </div>

      {/* Choix du profil */}
      <div className="grid grid-cols-3 gap-2 animate-fade-up">
        {profiles.map((p) => (
          <button
            key={p}
            onClick={() => setProfile(p)}
            className={`rounded-xl px-2 py-3 text-xs font-semibold transition ${
              profile === p ? 'bg-pitch-500 text-night-950' : 'border border-white/10 bg-white/5 text-slate-300'
            }`}
          >
            {profileLabels[p]}
          </button>
        ))}
      </div>
      <p className="-mt-3 text-xs leading-relaxed text-slate-400 animate-fade-up">{profileDescriptions[profile]}</p>

      {/* Mise */}
      <div className="card p-4 animate-fade-up">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold text-white">
            <Coins size={16} className="text-amber-400" /> Mise (unités)
          </span>
          <div className="flex items-center gap-3">
            <button onClick={() => setStake((s) => Math.max(1, s - 1))} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-300 active:scale-95">
              <Minus size={14} />
            </button>
            <span className="w-10 text-center font-display text-lg font-bold text-white">{stake}</span>
            <button onClick={() => setStake((s) => Math.min(100, s + 1))} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-300 active:scale-95">
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="card border-amber-500/25 p-6 text-center animate-fade-up">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
          <AlertTriangle size={22} />
        </span>
        <p className="mt-3 font-display text-base font-bold text-white">Génération en attente des données réelles</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Le générateur composera vos tickets uniquement à partir de vrais matchs et de vraies cotes.
          Tant que le service API-Football n'est pas activé, aucun ticket ne peut être créé — nous ne
          nous appuyons jamais sur des matchs ou des cotes inventés.
        </p>
        <div className="mt-4 rounded-xl bg-night-950/60 p-3 text-left">
          <p className="text-xs font-semibold text-amber-400">Comment activer la génération ?</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-left text-[12px] leading-relaxed text-slate-400">
            <li>Créez un compte sur api-football (api-sports.io) pour obtenir une clé d'accès.</li>
            <li>Ajoutez cette clé comme secret « API_FOOTBALL_KEY » du projet.</li>
            <li>Le générateur utilisera alors les matchs et cotes réels du jour et de demain.</li>
          </ul>
        </div>
      </div>

      <Disclaimer />
    </div>
  );
}
