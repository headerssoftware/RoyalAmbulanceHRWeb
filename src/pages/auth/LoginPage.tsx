import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button, PasswordInput, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Icon } from '../../components/common';
import logo from '../../assets/company_logo.webp';
import { SamplePayslip } from './components/SamplePayslip';
import { useAuth } from '../../hooks';
import { paths } from '../../routes/paths';

const year = new Date().getFullYear();

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    initialValues: { email: 'hr@royalambulance.sg', password: '' },
    validate: {
      email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? null : 'Enter a valid email address'),
      password: (v) => (v.length >= 4 ? null : 'Password must be at least 4 characters'),
    },
  });

  if (user) return <Navigate to={paths.dashboard} replace />;

  const submit = form.onSubmit(async ({ email, password }) => {
    setSubmitting(true);
    setError(null);
    const ok = await login(email, password);
    setSubmitting(false);
    if (ok) navigate(paths.dashboard, { replace: true });
    else setError('Invalid credentials. Please try again.');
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
              label="Email"
              type="email"
              autoComplete="username"
              leftSection={<Icon name="mail" size={16} />}
              {...form.getInputProps('email')}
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
          <p className="mt-6 text-center text-xs text-slate-400">Demo mode: any email and a 4+ character password.</p>
        </div>
        <p className="text-center text-xs text-slate-400">© {year} Royal Ambulance</p>
      </section>

      <section className="hidden items-center justify-center border-l border-slate-200 bg-[#f6f4f2] p-10 lg:flex">
        <div className="page-enter w-full max-w-md">
          <h2 className="text-3xl leading-tight tracking-tight text-slate-900 xl:text-4xl">
            Monthly payroll, <span className="text-slate-400">worked out from every shift.</span>
          </h2>
          <SamplePayslip />
        </div>
      </section>
    </div>
  );
}
