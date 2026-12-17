import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Compass, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { prefetchRoute } from '../../utils/prefetch';
import { DashboardSkeleton } from '../common/Loader';
import NotificationBell from '../common/NotificationBell';

export default function DashboardShell({ title, roleLabel, navItems = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/login', { replace: true });
  };

  const renderNavLinks = (onSelect) => (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onSelect}
            onMouseEnter={() => prefetchRoute(item.to)}
            onFocus={() => prefetchRoute(item.to)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-forest-700 text-gold-300 shadow-sm'
                  : 'text-sand-200 hover:bg-forest-700/60 hover:text-white'
              }`
            }
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" />}
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory text-forest-800">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col justify-between bg-forest-900 p-5 text-white lg:flex lg:w-64">
        <div>
          <Link to="/" className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-700 text-gold-300">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight">Ceylon Escape</span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-gold-300">
                {roleLabel}
              </span>
            </div>
          </Link>

          <div className="mt-7">{renderNavLinks()}</div>
        </div>

        <div className="space-y-2 border-t border-forest-800 pt-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-sand-300 hover:bg-forest-800 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-forest-800"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-forest-900/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col justify-between bg-forest-900 p-5 text-white">
            <div className="overflow-y-auto">
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold">Ceylon Escape</span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1 text-sand-200 hover:bg-forest-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6">{renderNavLinks(() => setSidebarOpen(false))}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-amber-300 hover:bg-forest-800"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sand-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-sand-300 p-2 text-forest-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-extrabold text-forest-800">{title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="text-right">
              <p className="text-xs font-bold text-forest-800">{user?.fullName}</p>
              <p className="text-[11px] capitalize text-teal-700">{user?.role}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-700 text-xs font-bold text-gold-300">
              {user?.fullName?.slice(0, 2).toUpperCase() || 'CE'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<DashboardSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
