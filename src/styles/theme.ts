import { createTheme, type MantineColorsTuple } from '@mantine/core';

const brand: MantineColorsTuple = [
  '#fff0f1',
  '#ffdde0',
  '#ffc0c6',
  '#ff98a2',
  '#f9626f',
  '#e63a4b',
  '#c8102e',
  '#a60d26',
  '#860b20',
  '#6b0a1c',
];

const navy: MantineColorsTuple = [
  '#f1f5f9',
  '#e2e8f0',
  '#cbd5e1',
  '#94a3b8',
  '#64748b',
  '#475569',
  '#334155',
  '#1e293b',
  '#0f172a',
  '#020617',
];

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: 6,
  colors: { brand, navy },
  fontFamily:
    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  headings: { fontFamily: "'Inter', -apple-system, 'Segoe UI', sans-serif", fontWeight: '650' },
  // Matches --text-xs / --text-sm in index.css
  fontSizes: { xs: '0.8rem', sm: '0.9rem' },
  defaultRadius: 'md',
  cursorType: 'pointer',
  components: {
    Button: { defaultProps: { fw: 550 } },
    TextInput: { defaultProps: { size: 'sm' } },
    NumberInput: { defaultProps: { size: 'sm' } },
    Select: { defaultProps: { size: 'sm' } },
    Paper: { defaultProps: { withBorder: false } },
    Modal: { defaultProps: { radius: 'lg', centered: true, overlayProps: { blur: 3, backgroundOpacity: 0.45 } } },
    Drawer: { defaultProps: { overlayProps: { blur: 3, backgroundOpacity: 0.45 } } },
  },
});
