import { Card } from '../../../../components/common';
import { toast, useSavePayrollRules } from '../../../../hooks';
import { usePayrollRules } from '../../../../utils/payrollRules';
import { FormulaRow } from './FormulaRow';

export function CpfCard() {
  const { employeeCpfPercent, employerCpfPercent } = usePayrollRules((s) => s.rules);
  const saveRules = useSavePayrollRules();
  const saved = () => toast.success('CPF updated', 'Payroll has been recalculated.');

  return (
    <Card title="CPF contribution" flush className="max-w-2xl">
      <ul className="divide-y divide-slate-100">
        <FormulaRow
          title="Employee CPF"
          dot="bg-emerald-500"
          values={{ percent: employeeCpfPercent }}
          onSave={({ percent }) => {
            saveRules({ employeeCpfPercent: percent });
            saved();
          }}
          formula={(n) => <>Gross pay × {n('percent', 'Percent')}%</>}
          note={() => 'Deducted from the employee’s pay'}
        />
        <FormulaRow
          title="Employer CPF"
          dot="bg-blue-500"
          values={{ percent: employerCpfPercent }}
          onSave={({ percent }) => {
            saveRules({ employerCpfPercent: percent });
            saved();
          }}
          formula={(n) => <>Gross pay × {n('percent', 'Percent')}%</>}
          note={() => 'Paid by the company, not deducted from pay'}
        />
      </ul>
      <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
        Applies to employees with “CPF applicable” switched on. Foreigners have no CPF.
      </p>
    </Card>
  );
}
