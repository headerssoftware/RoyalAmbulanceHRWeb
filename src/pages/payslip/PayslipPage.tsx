import { useMemo, useState } from 'react';
import { Button, Stepper } from '@mantine/core';
import { Icon } from '../../components/common';
import { toast, useEmployees, useEntries, useSavedPayslip, useSavePayslip } from '../../hooks';
import { DEFAULT_PAYROLL_MONTH } from '../../utils/constants';
import { formatMonth } from '../../utils/format';
import { calculatePayroll, getPeriod } from '../../utils/payroll';
import { downloadPayslip } from '../payroll-report/components/downloadPayslip';
import { PayslipPreview } from '../payroll-report/components/PayslipPreview';
import { StepAdditional } from './components/StepAdditional';
import { StepPeriod } from './components/StepPeriod';
import { StepSummary } from './components/StepSummary';
import { newPaymentRow, paymentRowError, toPayments, toRows, type PaymentRow } from './components/paymentRows';

const STEPS = ['Employee & month', 'Miscellaneous & Others', 'Summary', 'Payslip'];

export default function PayslipPage() {
  const { data: employees = [] } = useEmployees();
  const [step, setStep] = useState(0);
  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [month, setMonth] = useState(DEFAULT_PAYROLL_MONTH);
  // null = not touched yet: use what was saved for this payslip, or the defaults
  const [editedDate, setEditedDate] = useState<string | null>(null);
  const [editedRows, setEditedRows] = useState<PaymentRow[] | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const employee = employees.find((e) => e.id === employeeId) ?? null;
  const saved = useSavedPayslip(employeeId, month);
  const entriesQuery = useEntries({ employeeId: employeeId ?? -1 });
  const savePayslip = useSavePayslip();

  const entries = useMemo(
    () => (entriesQuery.data ?? []).filter((e) => e.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date)),
    [entriesQuery.data, month],
  );
  const loading = employeeId !== null && (entriesQuery.isLoading || saved.isLoading);
  const paymentDate = editedDate ?? saved.data?.paymentDate ?? getPeriod(month).paymentDate;
  const savedRows = useMemo(() => toRows(saved.data?.additionalPayments), [saved.data]);
  const rows = editedRows ?? savedRows;
  const additionalPayments = useMemo(() => toPayments(rows), [rows]);

  const record = useMemo(
    () => (employee ? calculatePayroll(employee, entries, month, { paymentDate, additionalPayments }) : null),
    [employee, entries, month, paymentDate, additionalPayments],
  );

  const notJoined = !!employee?.dateJoined && employee.dateJoined > getPeriod(month).periodEnd;
  const periodReady = !!employee && !loading && !notJoined && !!paymentDate;

  const resetEntered = () => {
    setEditedDate(null);
    setEditedRows(null);
    setShowErrors(false);
    setGenerated(false);
  };

  const next = () => {
    if (step === 1 && rows.some(paymentRowError)) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setStep(step + 1);
  };

  const goBack = (to: number) => {
    setGenerated(false);
    setStep(to);
  };

  const generate = async () => {
    if (!record) return;
    setGenerating(true);
    try {
      await savePayslip.mutateAsync({ employeeId: record.employeeId, month, paymentDate, additionalPayments });
      await downloadPayslip(record);
      setGenerated(true);
      toast.success('Payslip generated', `${formatMonth(month)} payslip for ${record.staffName} downloaded.`);
    } catch {
      toast.error('Could not generate the payslip');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="surface">
      <div className="border-b border-slate-200 px-4 py-4 sm:px-6">
        <Stepper active={step} onStepClick={goBack} allowNextStepsSelect={false} size="xs" iconSize={30} classNames={{ stepBody: 'hidden! md:block!' }}>
          {STEPS.map((label) => (
            <Stepper.Step key={label} label={label} aria-label={label} />
          ))}
        </Stepper>
        <p className="mt-3 text-sm font-semibold text-slate-900 md:hidden">
          Step {step + 1} of {STEPS.length}: {STEPS[step]}
        </p>
      </div>

      <div key={step} className="page-enter p-4 sm:p-6">
        {step === 0 && (
          <StepPeriod
            employees={employees}
            employee={employee}
            month={month}
            paymentDate={paymentDate}
            entries={entries}
            loading={loading}
            error={notJoined ? `${employee?.name} had not joined by ${formatMonth(month)}` : undefined}
            onEmployee={(e) => {
              setEmployeeId(e?.id ?? null);
              resetEntered();
            }}
            onMonth={(m) => {
              setMonth(m);
              resetEntered();
            }}
            onPaymentDate={setEditedDate}
          />
        )}
        {step === 1 && <StepAdditional rows={rows} onChange={setEditedRows} showErrors={showErrors} onAdd={(name) => setEditedRows([...rows.filter((r) => r.name || r.amount !== ''), newPaymentRow(name)])} />}
        {step === 2 && record && <StepSummary record={record} />}
        {step === 3 && record && (
          <div className="mx-auto max-w-3xl">
            <PayslipPreview record={record} />
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 px-4 py-3 sm:px-6">
        <Button variant="default" onClick={() => goBack(step - 1)} disabled={step === 0 || generating}>
          Back
        </Button>
        <div className="flex gap-2">
          {generated && (
            <Button
              variant="default"
              onClick={() => {
                setEmployeeId(null);
                resetEntered();
                setStep(0);
              }}
            >
              New payslip
            </Button>
          )}
          {step < 3 ? (
            <Button onClick={next} disabled={!periodReady} leftSection={step === 2 && <Icon name="eye" size={16} />}>
              {step === 2 ? 'Payslip preview' : 'Continue'}
            </Button>
          ) : (
            <Button onClick={generate} loading={generating} leftSection={<Icon name="download" size={16} />}>
              {generated ? 'Download again' : 'Generate Payslip'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
