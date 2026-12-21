import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Save, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Disclaimer } from '@/components/ui';

type Status = 'checking' | 'configured' | 'missing' | 'error';

export default function Settings({ onKeyChanged }: { onKeyChanged: () => void }) {
  const [status, setStatus] = useState<Status>('checking');
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);

  const checkStatus = useCallback(async () => {
    setStatus('checking');
    try {
      const { data, error } = await supabase.functions.invoke<{ available: boolean; reason?: string }>('football-fixtures', {
        body: { dates: ['2026-01-01'] },
      });
      if (error) throw error;
      if (!data) throw new Error('empty');
      if (data.available) {
        setStatus('configured');
      } else if (data.reason === 'missing_key') {
        setStatus('missing');
      } else if (data.reason === 'auth_error') {
        setStatus('missing');
        setFeedback({ tone: 'bad', text: 'La clé actuellement enregistrée semble invalide ou expirée. Saisissez-en une nouvelle.' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    (async () => {
      await checkStatus();
    })();
  }, [checkStatus]);

  const handleSave = async () => {
    const trimmed = keyInput.trim();
    if (trimmed.length < 10) {
      setFeedback({ tone: 'bad', text: 'Cette clé semble trop courte : vérifiez ce que vous avez collé.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const { error } = await supabase.rpc('save_api_football_key', { p_key: trimmed });
      if (error) {
        setFeedback({ tone: 'bad', text: "La sauvegarde a échoué. Vérifiez la clé puis réessayez." });
      } else {
        setKeyInput('');
        setFeedback({ tone: 'ok', text: 'Clé enregistrée. Les données réelles vont se charger.' });
        setStatus('configured');
        onKeyChanged();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const { error } = await supabase.rpc('clear_api_football_key');
      if (error) {
        setFeedback({ tone: 'bad', text: 'La suppression a échoué. Réessayez dans un instant.' });
      } else {
        setFeedback({ tone: 'ok', text: 'Clé supprimée.' });
        setStatus('missing');
        onKeyChanged();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 pb-4">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-extrabold text-white">Réglages</h1>
        <p className="text-sm text-slate-400">Connectez le radar aux données football réelles.</p>
      </div>

      {/* État de la connexion */}
      <div className="card p-4 animate-fade-up">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pitch-500/15 text-pitch-400">
              <KeyRound size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">API-Football</p>
              <p className="text-[11px] text-slate-400">
                {status === 'checking' && 'Vérification en cours…'}
                {status === 'configured' && 'Connecté — données réelles actives'}
                {status === 'missing' && 'Aucune clé configurée'}
                {status === 'error' && 'Impossible de vérifier la connexion'}
              </p>
            </div>
          </div>
          {status === 'configured' ? (
            <CheckCircle2 size={20} className="shrink-0 text-pitch-400" />
          ) : status === 'checking' ? (
            <Loader2 size={20} className="shrink-0 animate-spin text-slate-500" />
          ) : (
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400" />
          )}
        </div>
      </div>

      {/* Saisie de la clé */}
      <div className="card p-4 animate-fade-up">
        <p className="text-sm font-semibold text-white">Saisir votre clé</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Créez un compte sur api-football (api-sports.io), copiez votre clé d'accès personnelle
          puis collez-la ici. Elle est enregistrée côté serveur et n'est jamais visible dans l'application.
        </p>
        <div className="relative mt-3">
          <input
            type={showKey ? 'text' : 'password'}
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Collez votre clé API-Football ici"
            autoComplete="off"
            className="w-full rounded-xl border border-white/10 bg-night-950/60 py-3 pl-4 pr-12 text-sm text-white placeholder:text-slate-500 focus:border-pitch-500/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-label={showKey ? 'Masquer la clé' : 'Afficher la clé'}
          >
            {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <button onClick={handleSave} disabled={saving || keyInput.trim().length === 0} className="btn-primary mt-3 w-full disabled:opacity-40">
          <Save size={16} /> {saving ? 'Enregistrement…' : 'Enregistrer la clé'}
        </button>
        {status === 'configured' && (
          <button onClick={handleClear} disabled={saving} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 py-2.5 text-xs font-semibold text-red-400 active:scale-[0.98]">
            <Trash2 size={14} /> Supprimer la clé enregistrée
          </button>
        )}
        {feedback && (
          <p className={`mt-3 rounded-xl p-3 text-xs leading-relaxed ${feedback.tone === 'ok' ? 'bg-pitch-500/10 text-pitch-400' : 'bg-red-500/10 text-red-400'}`}>
            {feedback.text}
          </p>
        )}
      </div>

      {/* Comment obtenir une clé */}
      <div className="card p-4 animate-fade-up">
        <p className="text-sm font-semibold text-white">Comment obtenir une clé ?</p>
        <ol className="mt-2 list-inside list-decimal space-y-1.5 text-[12px] leading-relaxed text-slate-400">
          <li>Rendez-vous sur api-football (site api-sports.io) et créez un compte gratuit.</li>
          <li>Dans votre tableau de bord, copiez la clé d'accès API.</li>
          <li>Revenez ici, collez-la et appuyez sur « Enregistrer la clé ».</li>
          <li>Matchs réels, analyses et générateur de tickets s'activent automatiquement.</li>
        </ol>
      </div>

      <Disclaimer />
    </div>
  );
}
