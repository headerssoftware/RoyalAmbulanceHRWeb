import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { PayrollRecord } from '../../../services';
import { formatCurrency, formatMonth } from '../../../utils/format';
import { summarisePayroll } from '../../../utils/payroll';

const s = StyleSheet.create({
  page: { padding: 28, fontSize: 8, fontFamily: 'Helvetica', color: '#0f172a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 2, borderBottomColor: '#c8102e', paddingBottom: 8, marginBottom: 12 },
  brand: { fontSize: 15, fontFamily: 'Helvetica-Bold' },
  muted: { color: '#64748b' },
  kpis: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  kpi: { flex: 1, padding: 8, backgroundColor: '#f8fafc', borderRadius: 4 },
  kpiValue: { fontSize: 11, fontFamily: 'Helvetica-Bold', marginTop: 2 },
  thead: { flexDirection: 'row', backgroundColor: '#0f172a', color: '#fff', paddingVertical: 5, paddingHorizontal: 4, fontFamily: 'Helvetica-Bold' },
  tr: { flexDirection: 'row', paddingVertical: 4, paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: '#e2e8f0' },
  tfoot: { flexDirection: 'row', paddingVertical: 5, paddingHorizontal: 4, backgroundColor: '#f1f5f9', fontFamily: 'Helvetica-Bold' },
});

const cols: { key: string; label: string; w: number; right?: boolean; get: (r: PayrollRecord) => string }[] = [
  { key: 'name', label: 'Staff', w: 15, get: (r) => r.staffName },
  { key: 'id', label: 'Staff ID', w: 10, get: (r) => r.staffId },
  { key: 'basic', label: 'Basic', w: 8, right: true, get: (r) => formatCurrency(r.basicPay) },
  { key: 'allow', label: 'Allow.', w: 8, right: true, get: (r) => formatCurrency(r.totalAllowances) },
  { key: 'ot', label: 'OT', w: 8, right: true, get: (r) => formatCurrency(r.totalOtPay) },
  { key: 'add', label: 'Addl.', w: 7, right: true, get: (r) => formatCurrency(r.totalAdditional) },
  { key: 'lop', label: 'LOP', w: 8, right: true, get: (r) => formatCurrency(r.lossOfPay) },
  { key: 'gross', label: 'Gross', w: 9, right: true, get: (r) => formatCurrency(r.grossPay) },
  { key: 'cpf', label: 'Emp. CPF', w: 9, right: true, get: (r) => formatCurrency(r.employeeCpf) },
  { key: 'ded', label: 'Deduct.', w: 8, right: true, get: (r) => formatCurrency(r.totalDeductions) },
  { key: 'net', label: 'Net pay', w: 10, right: true, get: (r) => formatCurrency(r.netPay) },
];

export function MonthlyReportDocument({ month, records }: { month: string; records: PayrollRecord[] }) {
  const sum = summarisePayroll(month, records);
  const totals: Record<string, string> = {
    name: `Total (${records.length})`,
    basic: formatCurrency(records.reduce((a, r) => a + r.basicPay, 0)),
    allow: formatCurrency(records.reduce((a, r) => a + r.totalAllowances, 0)),
    ot: formatCurrency(sum.totalOtPay),
    add: formatCurrency(records.reduce((a, r) => a + r.totalAdditional, 0)),
    lop: formatCurrency(sum.lossOfPay),
    gross: formatCurrency(sum.grossPay),
    cpf: formatCurrency(sum.employeeCpf),
    ded: formatCurrency(records.reduce((a, r) => a + r.totalDeductions, 0)),
    net: formatCurrency(sum.netPay),
  };
  return (
    <Document title={`Payroll report ${month}`}>
      <Page size="A4" orientation="landscape" style={s.page}>
        <View style={s.header}>
          <View>
            <Text style={s.brand}>Royal Ambulance</Text>
            <Text style={s.muted}>Monthly payroll report</Text>
          </View>
          <Text style={{ fontSize: 12, fontFamily: 'Helvetica-Bold' }}>{formatMonth(month)}</Text>
        </View>
        <View style={s.kpis}>
          {[
            ['Headcount', String(sum.headcount)],
            ['Gross pay', formatCurrency(sum.grossPay)],
            ['Net pay', formatCurrency(sum.netPay)],
            ['Employer CPF', formatCurrency(sum.employerCpf)],
            ['Overtime hours', String(sum.totalOtHours)],
          ].map(([k, v]) => (
            <View key={k} style={s.kpi}>
              <Text style={s.muted}>{k}</Text>
              <Text style={s.kpiValue}>{v}</Text>
            </View>
          ))}
        </View>
        <View style={s.thead}>
          {cols.map((c) => (
            <Text key={c.key} style={{ width: `${c.w}%`, textAlign: c.right ? 'right' : 'left' }}>{c.label}</Text>
          ))}
        </View>
        {records.map((r) => (
          <View key={r.employeeId} style={s.tr} wrap={false}>
            {cols.map((c) => (
              <Text key={c.key} style={{ width: `${c.w}%`, textAlign: c.right ? 'right' : 'left' }}>{c.get(r)}</Text>
            ))}
          </View>
        ))}
        <View style={s.tfoot}>
          {cols.map((c) => (
            <Text key={c.key} style={{ width: `${c.w}%`, textAlign: c.right ? 'right' : 'left' }}>{totals[c.key] ?? ''}</Text>
          ))}
        </View>
      </Page>
    </Document>
  );
}
