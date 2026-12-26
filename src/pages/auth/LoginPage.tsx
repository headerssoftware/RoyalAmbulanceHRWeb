import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button, PasswordInput, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Icon } from '../../components/common';
import logo from '../../assets/company_logo.webp';
import { LoginShowcase } from './components/LoginShowcase';
import { useAuth } from '../../hooks';
import { homeFor } from '../../routes/paths';

const year = new Date().getFullYear();

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    initialValues: { username: '', password: '' },
    validate: {
      username: (v) => (v.trim() ? null : 'Enter your username'),
      password: (v) => (v.length >= 4 ? null : 'Password must be at least 4 characters'),
    },
  });

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const submit = form.onSubmit(async ({ username, password }) => {
    setSubmitting(true);
    setError(null);
    const signedIn = await login(username, password);
    setSubmitting(false);
    if (signedIn) navigate(homeFor(signedIn.role), { replace: true });
    else setError('Incorrect username or password.');
  });

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1fr_1.1fr]">
      <section className="flex flex-col px-5 py-8 sm:px-10">
        <div className="page-enter m-auto w-full max-w-sm">
          <img src={logo} alt="Royal Ambulance" className="mx-auto h-20 w-auto" />
          <h1 className="mt-10 mb-6 text-center text-2xl font-semibold tracking-tight text-slate-900">Sign in</h1>

          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <TextInput
              size="md"
              label="Username"
              placeholder="Enter your username"
              autoCapitalize="none"
              spellCheck={false}
              autoComplete="username"
              leftSection={<Icon name="users" size={16} />}
              {...form.getInputProps('username')}
            />
            <PasswordInput
              size="md"
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              leftSection={<Icon name="lock" size={16} />}
              {...form.getInputProps('password')}
            />
            {error && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            )}
            <Button type="submit" size="md" loading={submitting} mt="xs" fullWidth>
              Sign in
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">Demo: “admin” or a staff ID, any 4+ character password.</p>
        </div>
        <p className="text-center text-xs text-slate-500">© {year} Royal Ambulance</p>
      </section>

      <LoginShowcase />
    </div>
  );
}
