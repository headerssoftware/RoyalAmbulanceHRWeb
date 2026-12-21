import { useToastStore } from '../../hooks/useToast';
import { Icon } from './Icon';

const tone = {
  success: { bar: 'bg-emerald-500', icon: 'check' as const, iconCls: 'bg-emerald-50 text-emerald-600' },
  error: { bar: 'bg-rose-500', icon: 'alert' as const, iconCls: 'bg-rose-50 text-rose-600' },
  info: { bar: 'bg-blue-500', icon: 'info' as const, iconCls: 'bg-blue-50 text-blue-600' },
};

export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[1000] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-0 sm:items-end"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="page-enter pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
        >
          <span className={`absolute inset-y-0 left-0 w-1 ${tone[t.tone].bar}`} />
          <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone[t.tone].iconCls}`}>
            <Icon name={tone[t.tone].icon} size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-sm font-semibold text-slate-900">{t.title}</p>
            {t.message && <p className="m-0 mt-0.5 text-sm text-slate-500">{t.message}</p>}
          </div>
          <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="text-slate-400 hover:text-slate-700">
            <Icon name="x" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
