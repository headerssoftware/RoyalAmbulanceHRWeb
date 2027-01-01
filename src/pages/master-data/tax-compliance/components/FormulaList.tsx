import { Card } from '../../../../components/common';
import { toast, useSavePayrollRules } from '../../../../hooks';
import { usePayrollRules, type FormulaKey, type PayFormula } from '../../../../utils/payrollRules';
import { FormulaRow } from './FormulaRow';

export function FormulaList() {
  const rules = usePayrollRules((s) => s.rules);
  const saveRules = useSavePayrollRules();
  const { formulas, halfDayMaxHours } = rules;

  const save = (title: string, key: FormulaKey, formula: PayFormula, rest?: { halfDayMaxHours: number }) => {
    saveRules({ formulas: { ...formulas, [key]: formula }, ...rest });
    toast.success(`${title} updated`, 'Payroll has been recalculated.');
  };

  const row = (key: FormulaKey, title: string, dot: string, note: string, per: 'Hours' | 'Days' = 'Days') => (
    <FormulaRow
      key={key}
      title={title}
      dot={dot}
      values={formulas[key]}
      onSave={(v) => save(title, key, v)}
      formula={(n) => (
        <>
          ({n('months', 'Months')} × basic) ÷ ({n('weeks', 'Weeks')} × {n('divisor', `${per} per week`)}) × {n('multiplier', 'Multiplier')}
        </>
      )}
      note={() => note}
    />
  );

  return (
    <Card title="Formulas" flush>
      <ul className="divide-y divide-slate-100">
        {row('normalOt', 'Normal Day OT', 'bg-blue-500', 'Per overtime hour', 'Hours')}
        {row('publicHoliday', 'Public Holiday', 'bg-violet-500', 'Per public holiday worked')}
        <FormulaRow
          title="Half Rest Day"
          dot="bg-rose-400"
          values={{ ...formulas.halfRestDay, halfDayMaxHours }}
          onSave={({ halfDayMaxHours: max, ...formula }) => save('Half Rest Day', 'halfRestDay', formula, { halfDayMaxHours: max })}
          formula={(n) => (
            <>
              ({n('months', 'Months')} × basic) ÷ ({n('weeks', 'Weeks')} × {n('divisor', 'Days per week')}) × {n('multiplier', 'Multiplier')}
            </>
          )}
          note={(n) => <>Rest day or Sunday work, up to {n('halfDayMaxHours', 'Half day limit in hours')} hrs</>}
        />
        {row('fullRestDay', 'Full Rest Day', 'bg-rose-600', `Rest day or Sunday work, above ${halfDayMaxHours} hrs`)}
        {row('offDay', 'OFF Day', 'bg-teal-500', 'Per OFF day worked')}
        <FormulaRow
          title="Unpaid Leave"
          dot="bg-amber-500"
          values={{}}
          formula={() => '(basic + allowances) ÷ working days in the month'}
          note={() => 'Per leave day, Sundays excluded'}
        />
      </ul>
    </Card>
  );
}
