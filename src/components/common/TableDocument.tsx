import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { ExportColumn } from '../../utils/export';

const s = StyleSheet.create({
  page: { padding: 28, fontSize: 8, fontFamily: 'Helvetica', color: '#0f172a' },
  title: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginBottom: 10 },
  head: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 5, fontFamily: 'Helvetica-Bold' },
  row: { flexDirection: 'row', paddingVertical: 4, borderBottomWidth: 0.5, borderBottomColor: '#e2e8f0' },
  serial: { width: 30, paddingHorizontal: 4 },
  cell: { flex: 1, paddingHorizontal: 4 },
});

export function TableDocument<T>({ title, columns, rows }: { title: string; columns: ExportColumn<T>[]; rows: T[] }) {
  return (
    <Document title={title}>
      <Page size="A4" orientation="landscape" style={s.page}>
        <Text style={s.title}>Royal Ambulance - {title}</Text>
        <View style={s.head} fixed>
          <Text style={s.serial}>S.No</Text>
          {columns.map((c) => (
            <Text key={c.header} style={s.cell}>{c.header}</Text>
          ))}
        </View>
        {rows.map((row, i) => (
          <View key={i} style={s.row} wrap={false}>
            <Text style={s.serial}>{i + 1}</Text>
            {columns.map((c) => (
              <Text key={c.header} style={s.cell}>{String(c.value(row))}</Text>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}
