import { Link } from 'react-router';
import { Button } from '@mantine/core';
import { paths } from '../routes/paths';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="m-0 text-6xl font-semibold tracking-tight text-[#c8102e]">404</p>
        <h1 className="m-0 mt-2 text-xl font-semibold text-slate-900">Page not found</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">The page you’re looking for doesn’t exist or was moved.</p>
        <Button component={Link} to={paths.dashboard}>Back to dashboard</Button>
      </div>
    </div>
  );
}
