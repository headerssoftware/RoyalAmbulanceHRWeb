import { useState, type ReactNode } from 'react';
import { ActionIcon, NumberInput, Tooltip } from '@mantine/core';
import { Icon } from '../../../../components/common';

type Values = Record<string, number>;
/** Shows one number of the formula, as text or as a field while editing */
type NumberSlot<V> = (key: keyof V & string, label: string) => ReactNode;

interface Props<V> {
  title: string;
  dot: string;
  values: V;
  /** The formula, with `n(key, label)` wherever an editable number goes */
  formula: (n: NumberSlot<V>) => ReactNode;
  note: (n: NumberSlot<V>) => ReactNode;
  /** Omit for a formula without editable numbers */
  onSave?: (values: V) => void;
}

/** A formula whose numbers turn into fields in place when the edit icon is clicked. */
export function FormulaRow<V extends { [K in keyof V]: number }>({ title, dot, values, formula, note, onSave }: Props<V>) {
  const [draft, setDraft] = useState<Record<string, number | string> | null>(null);
  const valid = !draft || Object.values(draft).every((v) => Number(v) > 0);

  const slot: NumberSlot<V> = (key, label) =>
    draft ? (
      <NumberInput
        key={key}
        className="mx-1 inline-block align-middle"
        size="xs"
        w={58}
        hideControls
        allowNegative={false}
        decimalScale={2}
        aria-label={`${title}: ${label}`}
        title={label}
        value={draft[key]}
        error={!(Number(draft[key]) > 0)}
        onChange={(v) => setDraft({ ...draft, [key]: v })}
        styles={{ input: { textAlign: 'center', fontWeight: 600 } }}
      />
    ) : (
      <b key={key} className="font-semibold text-slate-900">
        {values[key]}
      </b>
    );

  const save = () => {
    if (!draft || !valid) return;
    onSave?.(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, Number(v)])) as Values as V);
    setDraft(null);
  };

  return (
    <li className={`px-5 py-3 transition-colors ${draft ? 'bg-rose-50/40' : ''}`}>
      <form
        noValidate
        className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[9.5rem_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        onKeyDown={(e) => e.key === 'Escape' && setDraft(null)}
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-900">
          <span className={`size-2 shrink-0 rounded-full ${dot}`} />
          {title}
        </span>
        <div className="order-last col-span-full min-w-0 sm:order-none sm:col-span-1">
          <div className={`tabular text-sm text-slate-600 ${draft ? 'leading-9' : ''}`}>{formula(slot)}</div>
          <div className="mt-0.5 text-xs text-slate-500">{note(slot)}</div>
        </div>
        <div className="flex min-h-7 w-16 justify-end gap-1">
          {draft ? (
            <>
              <Tooltip key="save" label="Save">
                <ActionIcon type="submit" size={28} aria-label={`Save ${title}`} disabled={!valid}>
                  <Icon name="check" size={15} />
                </ActionIcon>
              </Tooltip>
              <Tooltip key="cancel" label="Cancel">
                <ActionIcon variant="default" size={28} aria-label={`Cancel ${title}`} onClick={() => setDraft(null)}>
                  <Icon name="x" size={15} />
                </ActionIcon>
              </Tooltip>
            </>
          ) : (
            onSave && (
              // The keys keep this button separate from Save: if React reused it, one click would open and submit the form
              <Tooltip key="edit" label="Edit numbers">
                <ActionIcon variant="subtle" color="gray" size={28} aria-label={`Edit ${title}`} onClick={() => setDraft({ ...values })}>
                  <Icon name="edit" size={15} />
                </ActionIcon>
              </Tooltip>
            )
          )}
        </div>
      </form>
    </li>
  );
}
