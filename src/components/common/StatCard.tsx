import type { ReactNode } from 'react';
import { Skeleton } from '@mantine/core';
import { Icon, type IconName } from './Icon';

type Tone = 'brand' | 'blue' | 'green' | 'amber' | 'violet';

const tones: Record<Tone, string> = {
  brand: 'bg-rose-50 text-rose-700',
  blue: 'bg-blue-50 text-blue-700',
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  violet: 'bg-violet-50 text-violet-700',
};

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: IconName;
  tone?: Tone;
  /** Percentage change vs previous period */
  delta?: number | null;
  /** Whether an increase is good (green) or bad (red). Defaults to good. */
  upIsGood?: boolean;
  hint?: string;
  loading?: boolean;
}

export function StatCard({ label, value, icon, tone = 'brand', delta, upIsGood = true, hint, loading }: StatCardProps) {
  const hasDelta = typeof delta === 'number' && Number.isFinite(delta);
  const positive = hasDelta && (delta as number) >= 0 === upIsGood;

  return (
    <div className="surface flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
          <Icon name={icon} size={18} />
        </span>
      </div>
      {loading ? (
        <>
          <Skeleton height={30} width="60%" />
          <Skeleton height={14} width="40%" />
        </>
      ) : (
        <>
          <div className="tabular text-[1.65rem] font-semibold leading-none tracking-tight text-slate-900">{value}</div>
          <div className="flex min-h-5 items-center gap-2 text-xs">
            {hasDelta && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                  positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}
              >
                <Icon name={(delta as number) >= 0 ? 'trendUp' : 'trendDown'} size={12} />
                {Math.abs(delta as number).toFixed(1)}%
              </span>
            )}
            {hint && <span className="text-slate-500">{hint}</span>}
          </div>
        </>
      )}
    </div>
  );
}
