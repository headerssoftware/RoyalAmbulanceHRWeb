import { Avatar } from '@mantine/core';
import { getInitials } from '../../utils/format';

const palette = ['red', 'blue', 'teal', 'violet', 'orange', 'cyan', 'pink', 'indigo'];

const colorFor = (seed: string) => {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return palette[hash % palette.length];
};

export function StaffAvatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <Avatar size={size} radius="xl" color={colorFor(name)} variant="light" fw={650}>
      {getInitials(name)}
    </Avatar>
  );
}

export function StaffCell({ name, staffId, sub }: { name: string; staffId?: string; sub?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <StaffAvatar name={name} />
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-slate-900">{name}</div>
        <div className="truncate text-xs text-slate-500">{[staffId, sub].filter(Boolean).join(' · ')}</div>
      </div>
    </div>
  );
}
