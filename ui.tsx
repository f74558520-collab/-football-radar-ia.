import type { ReactNode } from 'react';

export function StatBar({ label, value, max = 100, suffix = '' }: { label: string; value: number; max?: number; suffix?: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{label}</span>
        <span className="font-semibold text-slate-200">
          {value}
          {suffix}
        </span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-white/5">
        <div
          className="h-1.5 rounded-full bg-gradient-to-r from-pitch-500 to-accent-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function FormDots({ form }: { form: string[] }) {
  return (
    <div className="flex gap-1">
      {form.map((r, i) => (
        <span
          key={i}
          className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
            r === 'V' ? 'bg-pitch-500/20 text-pitch-400' : r === 'N' ? 'bg-slate-500/20 text-slate-300' : 'bg-red-500/20 text-red-400'
          }`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}

export function Badge({ children, tone = 'green' }: { children: ReactNode; tone?: 'green' | 'red' | 'neutral' | 'amber' }) {
  const tones = {
    green: 'bg-pitch-500/15 text-pitch-400',
    red: 'bg-red-500/15 text-red-400',
    amber: 'bg-amber-500/15 text-amber-400',
    neutral: 'bg-slate-500/15 text-slate-300',
  };
  return <span className={`badge ${tones[tone]}`}>{children}</span>;
}

export function SectionTitle({ icon, title, subtitle }: { icon?: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      {icon}
      <div>
        <h2 className="font-display text-base font-bold text-white">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[11px] leading-relaxed text-slate-500 ${className}`}>
      Aucun pronostic n'est une garantie de gain. Jouez de manière responsable.
    </p>
  );
}
