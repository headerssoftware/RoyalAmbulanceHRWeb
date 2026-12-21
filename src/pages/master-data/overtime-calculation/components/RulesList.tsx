import { useState } from 'react';
import { Button } from '@mantine/core';
import { Icon } from '../../../../components/common';
import { ordinal, usePayrollRules } from '../../../../utils/payrollRules';
import { RulesDrawer } from './RulesDrawer';

export function RulesList() {
  const r = usePayrollRules((s) => s.rules);
  const [editing, setEditing] = useState(false);
  const day = `(12 × basic) ÷ (${r.weeksPerYear} × ${r.daysPerWeek})`;

  const rules = [
    { title: 'Normal day OT', formula: `(12 × basic) ÷ (${r.weeksPerYear} × ${r.hoursPerWeek}) × ${r.normalOtMultiplier}`, note: 'Per overtime hour', dot: 'bg-blue-500' },
    { title: 'Rest day / Sunday', formula: day, note: `Up to ${r.halfDayMaxHours} hrs once, above that × ${r.fullDayMultiplier}`, dot: 'bg-rose-500' },
    { title: 'Public holiday', formula: r.publicHolidayMultiplier === 1 ? day : `${day} × ${r.publicHolidayMultiplier}`, note: 'Per holiday worked', dot: 'bg-violet-500' },
    { title: 'Unpaid leave', formula: '(basic + allowances) ÷ working days', note: 'Per leave day, Sundays excluded', dot: 'bg-amber-500' },
    { title: 'CPF', formula: `Gross × ${r.employeeCpfPercent}% / ${r.employerCpfPercent}%`, note: 'Employee / employer', dot: 'bg-emerald-500' },
    { title: 'Net pay', formula: 'Gross − (CPF + MBMF)', note: `Paid on the ${ordinal(r.paymentDay)} of next month`, dot: 'bg-slate-500' },
  ];

  return (
    <section className="surface">
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
        <h2 className="text-base font-semibold text-slate-900">Formulas</h2>
        <Button variant="default" size="xs" leftSection={<Icon name="edit" size={14} />} onClick={() => setEditing(true)}>
          Edit formulas
        </Button>
      </header>
      <ul className="divide-y divide-slate-100">
        {rules.map((rule) => (
          <li key={rule.title} className="grid gap-1.5 px-5 py-3 sm:grid-cols-[11rem_1fr] sm:items-center sm:gap-4">
            <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-900">
              <span className={`size-2 rounded-full ${rule.dot}`} />
              {rule.title}
            </span>
            <span className="min-w-0">
              <code className="block text-[0.8125rem] text-slate-800">{rule.formula}</code>
              <span className="block text-xs text-slate-500">{rule.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <RulesDrawer opened={editing} onClose={() => setEditing(false)} />
    </section>
  );
}
