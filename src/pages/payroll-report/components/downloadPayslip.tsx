import type { PayrollRecord } from '../../../services';
import logo from '../../../assets/company_logo.webp';
import { downloadPdf, toPngDataUrl } from '../../../utils/pdf';

// The PDF documents (and @react-pdf/renderer) are imported lazily so they stay out of the page bundle.

export const downloadPayslip = async (record: PayrollRecord) => {
  const { PayslipDocument } = await import('./PayslipDocument');
  const png = await toPngDataUrl(logo).catch(() => undefined);
  return downloadPdf(
    <PayslipDocument record={record} logo={png} />,
    `Payslip_${record.staffName.replace(/\s+/g, '_')}_${record.month}.pdf`,
  );
};

export const downloadMonthlyReport = async (month: string, records: PayrollRecord[]) => {
  const { MonthlyReportDocument } = await import('./MonthlyReportDocument');
  return downloadPdf(<MonthlyReportDocument month={month} records={records} />, `Payroll_Report_${month}.pdf`);
};
