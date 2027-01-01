import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { PayrollRecord } from '../../../services';
import { amountInWords } from '../../../utils/amountInWords';
import { formatCurrency, formatDate, formatMonth, formatNumber } from '../../../utils/format';
import { getRules } from '../../../utils/payrollRules';

const MAROON = '#8b0000';
const INK = '#111827';
const MUTED = '#6b7280';
const LINE = '#e5e7eb';
const SOFT = '#f9fafb';

const s = StyleSheet.create({
  page: { paddingTop: 34, paddingBottom: 56, paddingHorizontal: 36, fontSize: 9, fontFamily: 'Helvetica', color: INK },
  accent: { position: 'absolute', top: 0, left: 0, right: 0, height: 7, backgroundColor: MAROON },
  accentGold: { position: 'absolute', top: 7, left: 0, right: 0, height: 2, backgroundColor: '#d4a017' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  logo: { width: 138 },
  brandText: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: MAROON },
  docTitle: { fontSize: 20, fontFamily: 'Helvetica-Bold', textAlign: 'right', letterSpacing: 2 },
  docSub: { fontSize: 10, color: MUTED, textAlign: 'right', marginTop: 3 },

  info: { flexDirection: 'row', flexWrap: 'wrap', borderWidth: 1, borderColor: LINE, borderRadius: 6, marginBottom: 16, backgroundColor: SOFT },
  infoCell: { width: '33.33%', paddingVertical: 8, paddingHorizontal: 11 },
  label: { fontSize: 7.5, color: MUTED, marginBottom: 2.5, textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 9.5, fontFamily: 'Helvetica-Bold' },

  columns: { flexDirection: 'row', gap: 12 },
  table: { borderWidth: 1, borderColor: LINE, borderRadius: 6 },
  half: { flex: 1 },
  thead: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: MAROON, color: '#fff', paddingVertical: 6, paddingHorizontal: 10, fontFamily: 'Helvetica-Bold', fontSize: 8.5, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  tbody: { flexGrow: 1 },
  tr: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5.5, paddingHorizontal: 10, borderBottomWidth: 0.5, borderBottomColor: LINE },
  total: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, paddingHorizontal: 10, backgroundColor: '#f3f4f6', fontFamily: 'Helvetica-Bold', borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },

  section: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: MUTED, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 16, marginBottom: 6 },
  otHead: { flexDirection: 'row', backgroundColor: '#f3f4f6', paddingVertical: 5, paddingHorizontal: 10, fontFamily: 'Helvetica-Bold', fontSize: 8, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  otRow: { flexDirection: 'row', paddingVertical: 5, paddingHorizontal: 10, borderTopWidth: 0.5, borderTopColor: LINE },
  c1: { width: '40%' },
  c2: { width: '18%', textAlign: 'right' },
  c3: { width: '22%', textAlign: 'right' },
  c4: { width: '20%', textAlign: 'right' },
  note: { fontSize: 8, color: MUTED, marginTop: 6 },

  net: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: '#fdf2f2', borderWidth: 1, borderColor: MAROON, borderRadius: 6 },
  netLeft: { flex: 1, paddingRight: 12 },
  netLabel: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: MAROON, marginBottom: 4 },
  words: { fontSize: 8, color: MUTED },
  netAmount: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: MAROON },

  employer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingVertical: 7, paddingHorizontal: 10, borderWidth: 1, borderColor: LINE, borderRadius: 6 },

  signatures: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 46 },
  signature: { width: '40%', borderTopWidth: 0.8, borderTopColor: '#9ca3af', paddingTop: 5, textAlign: 'center', fontSize: 8, color: MUTED },

  footer: { position: 'absolute', bottom: 24, left: 36, right: 36, flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 0.5, borderTopColor: LINE, paddingTop: 8, fontSize: 7.5, color: '#9ca3af' },
});

type Line = [label: string, amount: number];

const Money = ({ title, lines, totalLabel, total }: { title: string; lines: Line[]; totalLabel: string; total: number }) => (
  <View style={[s.table, s.half]}>
    <View style={s.thead}>
      <Text>{title}</Text>
      <Text>AMOUNT</Text>
    </View>
    <View style={s.tbody}>
      {lines.map(([label, amount], i) => (
        <View key={i} style={s.tr}>
          <Text>{label}</Text>
          <Text>{amount < 0 ? `- ${formatCurrency(-amount)}` : formatCurrency(amount)}</Text>
        </View>
      ))}
    </View>
    <View style={s.total}>
      <Text>{totalLabel}</Text>
      <Text>{formatCurrency(total)}</Text>
    </View>
  </View>
);

interface Props {
  record: PayrollRecord;
  /** PNG data URL; falls back to a text wordmark */
  logo?: string;
}

export function PayslipDocument({ record: r, logo }: Props) {
  const a = r.allowances;
  const earnings: Line[] = [
    ['Basic pay', r.basicPay],
    ...(
      [
        ['Transport allowance', a.transport],
        ['EMT allowance', a.emt],
        ['Driving allowance', a.driving],
        ['Data allowance', a.data],
        ['Misc. allowance', a.misc],
      ] as Line[]
    ).filter(([, v]) => v > 0),
    ['Overtime pay', r.totalOtPay],
    ...r.additionalPayments.map((p): Line => [p.name, p.amount]),
    ...((r.lossOfPay > 0 ? [[`Unpaid leave (${formatNumber(r.unpaidLeaveDays)} day)`, -r.lossOfPay]] : []) as Line[]),
  ];
  const deductions: Line[] = [
    [`Employee CPF${r.employeeCpf > 0 ? ` (${getRules().employeeCpfPercent}%)` : ''}`, r.employeeCpf],
    ['MBMF', r.mbmf],
  ];

  const overtime = [
    { label: 'Normal day overtime', qty: `${formatNumber(r.normalOtHours)} hrs`, rate: `${formatCurrency(r.normalOtRate)} / hr`, pay: r.normalOtPay },
    { label: 'Rest day overtime', qty: `${formatNumber(r.restDayHours)} hrs`, rate: 'Day rate', pay: r.restDayPay },
    { label: 'Sunday overtime', qty: `${formatNumber(r.sundayHours)} hrs`, rate: 'Day rate', pay: r.sundayPay },
    { label: 'Public holiday', qty: `${r.phDays} day`, rate: 'Day rate', pay: r.phPay },
  ].filter((row) => row.pay > 0);

  return (
    <Document title={`Payslip - ${r.staffName} - ${formatMonth(r.month)}`} author="Royal Ambulance">
      <Page size="A4" style={s.page}>
        <View style={s.accent} fixed />
        <View style={s.accentGold} fixed />

        <View style={s.header}>
          {logo ? <Image src={logo} style={s.logo} /> : <Text style={s.brandText}>ROYAL AMBULANCE</Text>}
          <View>
            <Text style={s.docTitle}>PAYSLIP</Text>
            <Text style={s.docSub}>{formatMonth(r.month)}</Text>
          </View>
        </View>

        <View style={s.info}>
          {[
            ['Employee name', r.staffName],
            ['Staff ID', r.staffId],
            ['Designation', r.designation],
            ['Pay period', `${formatDate(r.periodStart)} - ${formatDate(r.periodEnd)}`],
            ['Date of payment', formatDate(r.paymentDate)],
            ['Basic pay', formatCurrency(r.basicPay)],
          ].map(([label, value]) => (
            <View key={label} style={s.infoCell}>
              <Text style={s.label}>{label}</Text>
              <Text style={s.value}>{value}</Text>
            </View>
          ))}
        </View>

        <View style={s.columns}>
          <Money title="EARNINGS" lines={earnings} totalLabel="Gross pay" total={r.grossPay} />
          <Money title="DEDUCTIONS" lines={deductions} totalLabel="Total deductions" total={r.totalDeductions} />
        </View>

        {overtime.length > 0 && (
          <View wrap={false}>
            <Text style={s.section}>Overtime details</Text>
            <View style={s.table}>
              <View style={s.otHead}>
                <Text style={s.c1}>Type</Text>
                <Text style={s.c2}>Quantity</Text>
                <Text style={s.c3}>Rate</Text>
                <Text style={s.c4}>Amount</Text>
              </View>
              {overtime.map((row) => (
                <View key={row.label} style={s.otRow}>
                  <Text style={s.c1}>{row.label}</Text>
                  <Text style={s.c2}>{row.qty}</Text>
                  <Text style={s.c3}>{row.rate}</Text>
                  <Text style={s.c4}>{formatCurrency(row.pay)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        {r.unpaidLeaveDates.length > 0 && (
          <Text style={s.note}>Unpaid leave taken on: {r.unpaidLeaveDates.map(formatDate).join(', ')}</Text>
        )}

        <View style={s.net} wrap={false}>
          <View style={s.netLeft}>
            <Text style={s.netLabel}>NET PAY</Text>
            <Text style={s.words}>{amountInWords(r.netPay)}</Text>
          </View>
          <Text style={s.netAmount}>{formatCurrency(r.netPay)}</Text>
        </View>

        <View style={s.employer} wrap={false}>
          <Text>Employer CPF contribution (not deducted from pay)</Text>
          <Text style={{ fontFamily: 'Helvetica-Bold' }}>{formatCurrency(r.employerCpf)}</Text>
        </View>

        <View style={s.signatures} wrap={false}>
          <Text style={s.signature}>Employer signature</Text>
          <Text style={s.signature}>Employee signature</Text>
        </View>

        <View style={s.footer} fixed>
          <Text>Royal Ambulance - Private and confidential</Text>
          <Text>Computer-generated payslip</Text>
        </View>
      </Page>
    </Document>
  );
}
