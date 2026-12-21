export interface ExportColumn<T> {
  header: string;
  value: (row: T) => string | number;
}

const toMatrix = <T>(columns: ExportColumn<T>[], rows: T[]) => [
  ['S.No', ...columns.map((c) => c.header)],
  ...rows.map((row, i) => [String(i + 1), ...columns.map((c) => String(c.value(row)))]),
];

/** Quotes every cell and neutralises values a spreadsheet would run as a formula. */
const csvCell = (value: string) => {
  const safe = /^[=@+\-\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function downloadCsv<T>(fileName: string, columns: ExportColumn<T>[], rows: T[]) {
  const csv = toMatrix(columns, rows)
    .map((line) => line.map(csvCell).join(','))
    .join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] as string);

export function printTable<T>(title: string, columns: ExportColumn<T>[], rows: T[]) {
  const [head, ...body] = toMatrix(columns, rows);
  const cells = (line: string[], tag: 'th' | 'td') => line.map((c) => `<${tag}>${escapeHtml(c)}</${tag}>`).join('');
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>@page{size:landscape;margin:12mm}body{font:11px system-ui,sans-serif;color:#0f172a}h1{font-size:16px}
table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:5px 7px;text-align:left}th{background:#f1f5f9}</style>
<h1>${escapeHtml(title)}</h1><table><thead><tr>${cells(head, 'th')}</tr></thead><tbody>${body
    .map((line) => `<tr>${cells(line, 'td')}</tr>`)
    .join('')}</tbody></table>`;
  frame.onload = () => {
    const win = frame.contentWindow;
    if (!win) return;
    win.onafterprint = () => frame.remove();
    win.focus();
    win.print();
  };
  document.body.appendChild(frame);
}
