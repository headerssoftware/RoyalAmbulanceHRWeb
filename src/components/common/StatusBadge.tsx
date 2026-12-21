import { Badge } from '@mantine/core';

type Variant = 'success' | 'neutral' | 'warning' | 'danger' | 'info' | 'violet';

const colors: Record<Variant, string> = {
  success: 'teal',
  neutral: 'gray',
  warning: 'orange',
  danger: 'red',
  info: 'blue',
  violet: 'violet',
};

export function StatusBadge({ label, variant = 'neutral', dot = false }: { label: string; variant?: Variant; dot?: boolean }) {
  return (
    <Badge
      variant="light"
      color={colors[variant]}
      radius="xl"
      size="sm"
      fw={600}
      tt="none"
      leftSection={dot ? <span className="size-1.5 rounded-full bg-current" /> : undefined}
    >
      {label}
    </Badge>
  );
}
