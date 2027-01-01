import { useState } from 'react';
import { Button, Modal, PasswordInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { MIN_PASSWORD } from '../../services';

interface PasswordFormProps {
  /** Resolves to false when the current password is wrong */
  onSubmit: (password: string, current: string) => Promise<boolean>;
  onClose: () => void;
}

function PasswordForm({ onSubmit, onClose }: PasswordFormProps) {
  const [saving, setSaving] = useState(false);
  const form = useForm({
    initialValues: { current: '', password: '', confirm: '' },
    validate: {
      current: (v) => (v ? null : 'Enter your current password'),
      password: (v) => (v.length >= MIN_PASSWORD ? null : `Use at least ${MIN_PASSWORD} digits or characters`),
      confirm: (v, all) => (v === all.password ? null : 'Passwords do not match'),
    },
  });

  const submit = form.onSubmit(async ({ current, password }) => {
    setSaving(true);
    const accepted = await onSubmit(password, current);
    setSaving(false);
    if (accepted) onClose();
    else form.setFieldError('current', 'Current password is incorrect');
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <PasswordInput label="Current password" autoComplete="current-password" data-autofocus {...form.getInputProps('current')} />
      <PasswordInput
        label="New password"
        description={`At least ${MIN_PASSWORD} digits or characters`}
        autoComplete="new-password"
        {...form.getInputProps('password')}
      />
      <PasswordInput label="Confirm new password" autoComplete="new-password" {...form.getInputProps('confirm')} />
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="default" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button type="submit" loading={saving}>Change password</Button>
      </div>
    </form>
  );
}

/** Lets the signed-in user change their own password. */
export function PasswordModal({ opened, ...form }: PasswordFormProps & { opened: boolean }) {
  return (
    <Modal opened={opened} onClose={form.onClose} title={<span className="font-semibold">Change password</span>} size="sm">
      <PasswordForm {...form} />
    </Modal>
  );
}
