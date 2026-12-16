import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, CalendarDays, FileHeart, LayoutDashboard, LogOut, Menu, MessageCircle, PawPrint, Pill, Settings, Stethoscope, UserCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notifApi } from '../services/api';
import { initials } from '../utils/format';

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/pets', label: 'My Pets', icon: PawPrint },
  { to: '/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
  { to: '/history', label: 'Medical History', icon: FileHeart },
  { to: '/assistant', label: 'AI Assistant', icon: MessageCircle },
  { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (user?.role !== 'owner') return undefined;
    const load = () => notifApi.list({ unread: true, limit: 1, refresh: 'false' }).then((r) => setUnread(r.data.unreadCount)).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    window.addEventListener('notif:changed', load);
    return () => { clearInterval(t); window.removeEventListener('notif:changed', load); };
  }, [user]);

  const linkCls = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'}`;

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/dashboard" className="mb-8 flex items-center gap-2.5 px-2 text-xl font-bold text-brand-700">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white"><Stethoscope className="h-5 w-5" /></span>PawCare
      </Link>
      <nav className="flex-1 space-y-1">
        {NAV.map(({ to, label, icon: Icon, badge }) => (
          <NavLink key={to} to={to} className={linkCls}>
            <Icon className="h-5 w-5" /><span className="flex-1">{label}</span>
            {badge && unread > 0 && <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-semibold text-white">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      <button onClick={logout} className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600">
        <LogOut className="h-5 w-5" />Logout
      </button>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-100 bg-white p-5 lg:block">{sidebar}</aside>

      {open && <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white p-5 shadow-2xl transition-transform duration-300 lg:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <button className="absolute right-4 top-5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
        {sidebar}
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-100 bg-white/80 px-4 backdrop-blur sm:px-8">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-6 w-6" /></button>
          <div className="hidden text-sm text-slate-500 lg:block">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <div className="flex items-center gap-3">
            <Link to="/notifications" className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />}
            </Link>
            <Link to="/profile" className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-3 transition hover:bg-slate-100">
              {user.avatar?.url ? <img src={user.avatar.url} alt="" className="h-9 w-9 rounded-full object-cover" />
                : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">{initials(user.fullName)}</span>}
              <span className="hidden text-sm font-medium sm:block">{user.fullName}</span>
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
