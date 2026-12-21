import { AlertTriangle } from 'lucide-react';
import { Disclaimer } from '@/components/ui';

export default function Predictions() {
  return (
    <div className="space-y-4 pb-4">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-extrabold text-white">Pronostics</h1>
        <p className="text-sm text-slate-400">Analyse des marchés sur matchs réels.</p>
      </div>

      <div className="card border-amber-500/25 p-6 text-center animate-fade-up">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
          <AlertTriangle size={22} />
        </span>
        <p className="mt-3 font-display text-base font-bold text-white">Données réelles indisponibles</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Les pronostics (victoire, double chance, buts, BTTS, corners, scores exacts) seront calculés
          uniquement à partir de vrais matchs. Tant que le service API-Football n'est pas activé avec une
          clé valide, aucun pronostic n'est affiché — nous ne créons pas de faux matchs ni de fausses cotes.
        </p>
        <div className="mt-4 rounded-xl bg-night-950/60 p-3 text-left">
          <p className="text-xs font-semibold text-amber-400">Comment activer les pronostics ?</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-left text-[12px] leading-relaxed text-slate-400">
            <li>Créez un compte sur api-football (api-sports.io) pour obtenir une clé d'accès.</li>
            <li>Ajoutez cette clé comme secret « API_FOOTBALL_KEY » du projet.</li>
            <li>Les pronostics s'afficheront automatiquement sur les matchs réels à venir.</li>
          </ul>
        </div>
      </div>

      <Disclaimer />
    </div>
  );
}
