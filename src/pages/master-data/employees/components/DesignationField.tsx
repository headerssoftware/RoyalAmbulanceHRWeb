import { useState } from 'react';
import { Button, Select, TextInput } from '@mantine/core';
import { Icon } from '../../../../components/common';
import { useAddDesignation, useDesignations } from '../../../../hooks';

interface Props {
  value: string;
  error?: string;
  onChange: (value: string) => void;
  className?: string;
}

/** Designation dropdown with an inline "add new" action. */
export function DesignationField({ value, error, onChange, className = '' }: Props) {
  const { data = [] } = useDesignations();
  const add = useAddDesignation();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  const close = () => {
    setAdding(false);
    setName('');
  };
  const submit = () => {
    if (!name.trim()) return;
    add.mutate(name, {
      onSuccess: (created) => {
        onChange(created);
        close();
      },
    });
  };

  return (
    <div className={className}>
      <div className="flex items-start gap-2">
        <Select
          className="min-w-0 flex-1"
          label="Designation"
          withAsterisk
          searchable
          placeholder="Select designation"
          nothingFoundMessage="No match. Use Add designation."
          data={value && !data.includes(value) ? [...data, value] : data}
          value={value || null}
          onChange={(v) => onChange(v ?? '')}
          error={error}
        />
        <Button className="mt-[1.55rem] shrink-0" variant="light" leftSection={<Icon name="plus" size={15} />} onClick={() => setAdding(true)} disabled={adding}>
          Add designation
        </Button>
      </div>

      {adding && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
          <TextInput
            className="min-w-40 flex-1"
            aria-label="New designation name"
            placeholder="New designation name"
            autoFocus
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            onKeyDown={(e) => {
              // Enter must add the designation, not submit the employee form
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              }
            }}
          />
          <Button onClick={submit} loading={add.isPending} disabled={!name.trim()}>
            Save
          </Button>
          <Button variant="default" onClick={close}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
