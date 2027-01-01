import logo from '../../../assets/company_logo.webp';
import type { PayrollRecord } from '../../../services';
import { formatDate, formatMonth } from '../../../utils/format';
import { getPayslipRows, type PayslipRow } from '../../../utils/payslip';

const rowClass: Record<PayslipRow['kind'], string> = {
  band: 'bg-blue-100 font-semibold text-blue-900',
  line: 'border-b border-slate-100 text-slate-800',
  sub: 'border-b border-slate-100 text-slate-500',
  total: 'bg-slate-100 font-semibold text-slate-900',
  net: 'bg-[#c8102e] text-base font-semibold text-white',
};

/** On-screen payslip. The downloaded PDF has its own design (PayslipDocument) with the same figures. */
export function PayslipPreview({ record: r }: { record: PayrollRecord }) {
  const info = [
    ['Staff Name', r.staffName],
    ['Staff ID', r.staffId],
    ['Designation', r.designation],
    ['Payment Date', formatDate(r.paymentDate)],
    ['Period', `${formatDate(r.periodStart)} – ${formatDate(r.periodEnd)}`],
  ];

  return (
    <article aria-label="Payslip" className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
      <header className="flex items-end justify-between gap-4 border-b-2 border-[#c8102e] pb-3">
        <img src={logo} alt="Royal Ambulance" className="h-11 w-auto sm:h-14" />
        <div className="text-right">
          <p className="text-lg font-bold tracking-widest text-slate-900">PAYSLIP</p>
          <p className="text-sm text-slate-500">{formatMonth(r.month)}</p>
        </div>
      </header>

      <dl className="my-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        {info.map(([label, value]) => (
          <div key={label} className="flex gap-3">
            <dt className="w-24 shrink-0 text-slate-500">{label}</dt>
            <dd className="min-w-0 font-semibold text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>

      <table className="tabular w-full border border-slate-300 text-sm">
        <tbody>
          {getPayslipRows(r).map((row, i) => (
            <tr key={i} className={rowClass[row.kind]}>
              <td className={`py-1.5 pr-2 ${row.kind === 'sub' ? 'pl-7' : 'pl-3'}`}>
                {row.label}
                {row.note && <span className="ml-1.5 text-xs font-normal text-slate-500">{row.note}</span>}
              </td>
              <td className="px-2 py-1.5 text-right whitespace-nowrap">{row.amount}</td>
              <td className="px-2 py-1.5 text-right">{row.hours}</td>
              <td className={`hidden py-1.5 pr-3 pl-2 text-right text-xs font-normal sm:table-cell ${row.kind === 'net' ? 'text-rose-100' : 'text-slate-400'}`}>
                {row.code && `(${row.code})`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
