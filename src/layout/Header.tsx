import { useState } from 'react';
import { Menu } from '@mantine/core';
import { useLocation, useNavigate } from 'react-router';
import { Icon, PasswordModal, StaffAvatar } from '../components/common';
import { toast, useAuth } from '../hooks';
import { paths } from '../routes/paths';
import { authService } from '../services';
import { getPageTitle } from './navConfig';

export function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [changingPassword, setChangingPassword] = useState(false);

  const changePassword = async (password: string, current: string) => {
    const changed = await authService.changePassword(user?.username ?? '', current, password);
    if (changed) toast.success('Password changed', 'Use the new password the next time you sign in.');
    return changed;
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-[var(--header-h)] items-center gap-2 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur md:px-7">
      <button
        type="button"
        aria-label="Open navigation"
        onClick={onOpenMenu}
        className="grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
      >
        <Icon name="menu" size={22} />
      </button>

      <h1 className="truncate text-lg font-semibold text-slate-900 md:text-xl">{getPageTitle(pathname)}</h1>

      <div className="ml-auto">
        <Menu position="bottom-end" width={230} shadow="md" radius="md">
          <Menu.Target>
            <button type="button" aria-label="Account menu" className="rounded-full transition-transform hover:scale-105">
              <StaffAvatar name={user?.name ?? 'HR Admin'} size={34} />
            </button>
          </Menu.Target>
          <Menu.Dropdown>
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.role === 'staff' ? `Staff ID ${user.username}` : user?.username}</p>
            </div>
            <Menu.Divider />
            <Menu.Item leftSection={<Icon name="lock" size={16} />} onClick={() => setChangingPassword(true)}>
              Change password
            </Menu.Item>
            <Menu.Item
              color="red"
              leftSection={<Icon name="logout" size={16} />}
              onClick={() => {
                logout();
                navigate(paths.login);
              }}
            >
              Sign out
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>

      <PasswordModal
        opened={changingPassword}
        onSubmit={changePassword}
        onClose={() => setChangingPassword(false)}
      />
    </header>
  );
}
