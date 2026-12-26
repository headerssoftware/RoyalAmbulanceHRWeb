import { useState } from 'react';
import { Collapse, Menu, Tooltip } from '@mantine/core';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import logo from '../assets/company_logo.webp';
import { Icon } from '../components/common';
import { useAuth } from '../hooks';
import { homeFor } from '../routes/paths';
import { navFor, type NavItem } from './navConfig';

const linkBase = 'relative flex h-10 items-center gap-3 rounded-md px-3.5 text-sm font-medium transition-colors duration-150';
const idle = 'text-slate-500 hover:bg-slate-50 hover:text-slate-900';
const active =
  'bg-rose-50 text-[#c8102e] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-[#c8102e]';

interface NavProps {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}

/** Icon-only group: children open in a flyout menu. */
function CollapsedGroup({ item }: { item: NavItem }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const childActive = item.children?.some((c) => pathname === c.to) ?? false;

  return (
    <Menu position="right-start" offset={14} shadow="md" width={220} trigger="click-hover">
      <Menu.Target>
        <button type="button" aria-label={item.label} className={`${linkBase} w-full justify-center ${childActive ? active : idle}`}>
          <Icon name={item.icon} size={20} />
        </button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{item.label}</Menu.Label>
        {item.children?.map((child) => (
          <Menu.Item key={child.to} c={pathname === child.to ? 'brand' : undefined} onClick={() => navigate(child.to)}>
            {child.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

function Group({ item, onNavigate }: NavProps) {
  const { pathname } = useLocation();
  const childActive = item.children?.some((c) => pathname === c.to) ?? false;
  const [open, setOpen] = useState(childActive);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${linkBase} w-full ${childActive ? 'text-[#c8102e]' : idle}`}
      >
        <Icon name={item.icon} size={19} />
        <span className="flex-1 truncate text-left">{item.label}</span>
        <Icon name="chevronDown" size={15} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <Collapse expanded={open}>
        <div className="ml-[1.45rem] mt-1 flex flex-col gap-1 border-l border-slate-200 pl-3">
          {item.children?.map((child) => (
            <NavLink
              key={child.to}
              to={child.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-[0.8125rem] font-medium transition-colors ${isActive ? 'bg-rose-50 text-[#c8102e]' : idle}`
              }
            >
              {child.label}
            </NavLink>
          ))}
        </div>
      </Collapse>
    </div>
  );
}

function Item({ item, collapsed, onNavigate }: NavProps) {
  const { pathname } = useLocation();
  if (item.children) {
    return collapsed ? <CollapsedGroup item={item} /> : <Group item={item} collapsed={false} onNavigate={onNavigate} />;
  }
  // Plain Link with a string className: Tooltip would drop NavLink's className function.
  const current = pathname === item.to;
  return (
    <Tooltip label={item.label} position="right" offset={14} disabled={!collapsed}>
      <Link
        to={item.to as string}
        aria-label={item.label}
        aria-current={current ? 'page' : undefined}
        onClick={onNavigate}
        className={`${linkBase} ${collapsed ? 'justify-center' : ''} ${current ? active : idle}`}
      >
        <Icon name={item.icon} size={collapsed ? 20 : 19} />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    </Tooltip>
  );
}

interface SidebarProps {
  collapsed?: boolean;
  /** Omit to hide the collapse button (mobile drawer) */
  onToggle?: () => void;
  onNavigate?: () => void;
}

export function Sidebar({ collapsed = false, onToggle, onNavigate }: SidebarProps) {
  const role = useAuth((s) => s.user?.role ?? 'staff');

  return (
    <div className="relative flex h-full flex-col border-r border-slate-200 bg-white">
      <div className={`flex h-[var(--header-h)] shrink-0 items-center border-b border-slate-200 ${collapsed ? 'justify-center' : 'px-6'}`}>
        <Link to={homeFor(role)} onClick={onNavigate} aria-label="Royal Ambulance, go to home page">
          <img
            src={logo}
            alt=""
            // Collapsed: crop the artwork to just the emblem
            className={collapsed ? 'h-10 w-[2.2rem] max-w-none object-cover object-left' : 'h-11 w-auto'}
          />
        </Link>
      </div>

      {onToggle && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className={`absolute top-[calc(var(--header-h)/2-14px)] z-10 grid size-7 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#c8102e] hover:text-[#c8102e] ${
            collapsed ? '-right-3.5' : 'right-3'
          }`}
        >
          <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={15} />
        </button>
      )}

      <nav aria-label="Main" className={`thin-scroll flex flex-1 flex-col gap-1.5 overflow-y-auto py-5 ${collapsed ? 'px-3' : 'px-4'}`}>
        {navFor(role).map((item) => (
          <Item key={item.label} item={item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>
    </div>
  );
}
