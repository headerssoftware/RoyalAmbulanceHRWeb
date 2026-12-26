import { useState } from 'react';
import { useElementSize } from '@mantine/hooks';
import type { PayrollSummary } from '../../../services';
import { formatCompactCurrency, formatCurrency, formatMonth } from '../../../utils/format';

const niceMax = (v: number) => {
  if (v <= 0) return 1000;
  const pow = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 2.5, 4, 5, 8, 10].map((m) => m * pow).find((c) => c >= v) ?? pow * 10);
};

export function PayrollTrendChart({ data }: { data: PayrollSummary[] }) {
  const [active, setActive] = useState<number | null>(null);
  // Drawn at the real width so bars and labels keep their size on any screen
  const { ref, width } = useElementSize();
  const W = Math.max(width, 280);
  const H = 260;
  const pad = { t: 16, r: 12, b: 32, l: 52 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const max = niceMax(Math.max(...data.map((d) => d.grossPay), 1));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const group = innerW / Math.max(data.length, 1);
  const barW = Math.min(34, group * 0.28);
  const y = (v: number) => pad.t + innerH - (v / max) * innerH;
  const current = active ?? data.length - 1;

  return (
    <div ref={ref}>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500">
        <span className="flex items-center gap-2"><i className="size-2.5 rounded-sm bg-[#c8102e]" />Gross pay</span>
        <span className="flex items-center gap-2"><i className="size-2.5 rounded-sm bg-slate-800" />Net pay</span>
        {data[current] && (
          <span className="ml-auto text-slate-700">
            <b>{formatMonth(data[current].month)}</b> · Gross {formatCurrency(data[current].grossPay)} · Net {formatCurrency(data[current].netPay)}
          </span>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} className="block" role="img" aria-label="Gross and net payroll by month">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e8ebf1" strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#94a3b8">
              {formatCompactCurrency(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = pad.l + group * i + group / 2;
          const isActive = i === current;
          return (
            <g
              key={d.month}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onClick={() => setActive(i)}
              style={{ cursor: 'pointer' }}
              opacity={isActive ? 1 : 0.55}
            >
              <rect x={cx - group / 2} y={pad.t} width={group} height={innerH} fill="transparent" />
              <rect x={cx - barW - 2} y={y(d.grossPay)} width={barW} height={Math.max(0, y(0) - y(d.grossPay))} rx={5} fill="#c8102e" />
              <rect x={cx + 2} y={y(d.netPay)} width={barW} height={Math.max(0, y(0) - y(d.netPay))} rx={5} fill="#1e293b" />
              <text x={cx} y={H - 10} textAnchor="middle" fontSize="11.5" fill={isActive ? '#0f172a' : '#64748b'} fontWeight={isActive ? 600 : 400}>
                {formatMonth(d.month, 'short').replace(/ 20(\d\d)/, group < 56 ? '' : " '$1")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
