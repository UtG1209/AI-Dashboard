import { NavLink } from 'react-router-dom';
import companies from '../data/companies.json';

const FEATURE_TABS = [
  { to: '/jobs',     label: 'Job Market' },
  { to: '/learning', label: 'Learning Hub' },
  { to: '/cv',       label: 'CV Manager' },
  { to: '/deploy',   label: 'Deployment Lab' },
];

const linkClass = ({ isActive }) =>
  [
    'px-3 py-2 text-sm transition-colors whitespace-nowrap',
    isActive
      ? 'font-bold border-b-2 border-slate-900 text-slate-900'
      : 'text-slate-600 hover:text-slate-900',
  ].join(' ');

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex items-center justify-between gap-6">
          <h1 className="text-lg font-semibold tracking-tight">AI Dashboard</h1>
          <nav className="flex flex-1 items-center gap-1 overflow-x-auto">
            <span className="px-2 text-xs uppercase tracking-wider text-slate-400">
              Companies
            </span>
            {companies.map((c) => (
              <NavLink key={c.slug} to={`/company/${c.slug}`} className={linkClass}>
                {c.name}
              </NavLink>
            ))}
            <span className="ml-4 px-2 text-xs uppercase tracking-wider text-slate-400">
              Features
            </span>
            {FEATURE_TABS.map((t) => (
              <NavLink key={t.to} to={t.to} className={linkClass}>
                {t.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
