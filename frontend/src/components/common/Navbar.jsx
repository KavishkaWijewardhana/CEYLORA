import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Compass, Menu, X, UserCheck, LayoutDashboard, LogOut } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { ROLE_HOME_PATHS } from '../../context/AuthContext';
import { prefetchRoute } from '../../utils/prefetch';
import NotificationBell from './NotificationBell';

const NAV_LINKS = [
  { to: '/explore', label: 'Explore Sri Lanka' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/hotels', label: 'Hotels' },
  { to: '/guides', label: 'Tour Guides' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHomePage = pathname === '/';
  const isHeroHeader = isHomePage; // Transparent at top of homepage; deep forest green on scroll
  const isTransparent = isHomePage && !scrolled && !mobileOpen;
  const dashboardPath = ROLE_HOME_PATHS[user?.role] || '/';

  useEffect(() => {
    if (!isHomePage) {
      setScrolled(false);
      return undefined;
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    toast.success('Signed out successfully');
    navigate('/');
  };

  const headerClass = isHomePage
    ? isTransparent
      ? 'fixed top-0 left-0 right-0 z-40 border-b border-transparent bg-transparent transition-all duration-500'
      : 'fixed top-0 left-0 right-0 z-40 border-b border-[#C9B580]/20 bg-[#151F19]/92 backdrop-blur-md transition-all duration-500'
    : 'sticky top-0 z-40 border-b border-sand-200/80 bg-ivory-50/90 backdrop-blur-md transition-colors duration-300';

  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className={headerClass}
    >
      <div className="container-page flex items-center justify-between gap-4 py-4 lg:grid lg:grid-cols-[auto_1fr_auto] lg:py-5">
        {/* Left: Brand Logo & Tagline */}
        <Link
          to="/"
          onMouseEnter={() => prefetchRoute('/')}
          onFocus={() => prefetchRoute('/')}
          className="group flex items-center gap-3"
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition duration-300 ${
              isHeroHeader
                ? 'border-[#C9B580]/50 bg-[#20392C]/80 text-[#C9B580] backdrop-blur-sm group-hover:border-[#C9B580] group-hover:bg-[#20392C]'
                : 'border-forest-700/20 bg-forest-700 text-gold-300 group-hover:bg-forest-600'
            }`}
          >
            <Compass className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <span
              className={`block font-serif text-xl font-medium tracking-wide transition-colors ${
                isHeroHeader ? 'text-[#FFFFFF]' : 'text-forest-800'
              }`}
            >
              Ceylon Escape
            </span>
            <span
              className={`block font-nav text-[9px] font-medium uppercase tracking-[0.26em] transition-colors ${
                isHeroHeader ? 'text-[#C9B580]' : 'text-teal-700'
              }`}
            >
              Discover Sri Lanka
            </span>
          </div>
        </Link>

        {/* Center: Minimalist Uppercase Navigation Links with Champagne Gold Underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-3.5 lg:flex xl:gap-6"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onMouseEnter={() => prefetchRoute(link.to)}
              onFocus={() => prefetchRoute(link.to)}
              className={({ isActive }) =>
                `group relative whitespace-nowrap py-1.5 font-nav text-[11px] font-medium uppercase tracking-[0.12em] transition-colors duration-300 xl:text-[12.5px] xl:tracking-[0.14em] ${
                  isHeroHeader
                    ? isActive
                      ? 'text-[#FFFFFF]'
                      : 'text-[#F7F4EB]/90 hover:text-[#FFFFFF]'
                    : isActive
                    ? 'text-forest-800'
                    : 'text-forest-600 hover:text-forest-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{link.label}</span>
                  <span
                    className={`pointer-events-none absolute bottom-0 left-0 right-0 h-px origin-left transition-transform duration-300 ${
                      isHeroHeader ? 'bg-[#C9B580]' : 'bg-teal-700'
                    } ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Minimal Transparent Notification Bell & Forest-Green Pill Actions */}
        <div className="hidden items-center justify-end gap-2.5 lg:flex">
          {isAuthenticated ? (
            <>
              <NotificationBell variant={isHeroHeader ? 'transparent' : 'solid'} />
              <Link
                to={dashboardPath}
                onMouseEnter={() => prefetchRoute(dashboardPath)}
                onFocus={() => prefetchRoute(dashboardPath)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-nav text-[12px] font-medium uppercase tracking-[0.1em] transition duration-300 ${
                  isHeroHeader
                    ? 'border border-[#C9B580]/30 bg-[#20392C] text-[#F7F4EB] hover:bg-[#294939]'
                    : 'bg-forest-700 text-ivory-50 shadow-sm hover:bg-forest-600'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#C9B580]" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-nav text-[12px] font-medium uppercase tracking-[0.1em] transition duration-300 ${
                  isHeroHeader
                    ? 'border-[#F7F4EB]/40 bg-transparent text-[#F7F4EB] hover:border-[#C9B580]/75 hover:bg-white/10'
                    : 'border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`rounded-full border px-4 py-2 font-nav text-[12px] font-medium uppercase tracking-[0.1em] transition duration-300 ${
                  isHeroHeader
                    ? 'border-[#F7F4EB]/40 bg-transparent text-[#F7F4EB] hover:border-[#C9B580]/75 hover:bg-white/10'
                    : 'border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-nav text-[12px] font-medium uppercase tracking-[0.1em] transition duration-300 ${
                  isHeroHeader
                    ? 'border border-[#C9B580]/30 bg-[#20392C] text-[#F7F4EB] hover:bg-[#294939]'
                    : 'bg-forest-700 text-ivory-50 shadow-sm hover:bg-forest-600'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5 text-[#C9B580]" />
                Join Platform
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions & Hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          {isAuthenticated && (
            <NotificationBell variant={isHeroHeader ? 'transparent' : 'solid'} />
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition duration-300 ${
              isHeroHeader
                ? 'border-[#F7F4EB]/40 bg-[#151F19]/45 text-[#F7F4EB] backdrop-blur-sm hover:bg-[#20392C]/65'
                : 'border-sand-300 bg-white text-forest-800 hover:bg-sand-100'
            }`}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className={`overflow-hidden border-t lg:hidden ${
              isHeroHeader
                ? 'border-[#C9B580]/20 bg-[#151F19]/95 text-[#F7F4EB] backdrop-blur-md'
                : 'border-sand-200 bg-white text-forest-800'
            }`}
          >
            <div className="container-page py-5">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-4 py-2.5 font-nav text-xs font-medium uppercase tracking-[0.14em] transition ${
                        isHeroHeader
                          ? isActive
                            ? 'bg-[#20392C] text-[#FFFFFF]'
                            : 'text-[#F7F4EB]/85 hover:bg-white/10'
                          : isActive
                          ? 'bg-forest-50 text-forest-800'
                          : 'text-forest-700 hover:bg-sand-100'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <div
                className={`mt-4 grid grid-cols-2 gap-2.5 border-t pt-4 ${
                  isHeroHeader ? 'border-[#C9B580]/20' : 'border-sand-200'
                }`}
              >
                {isAuthenticated ? (
                  <>
                    <Link
                      to={dashboardPath}
                      onClick={() => setMobileOpen(false)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 font-nav text-xs font-medium uppercase tracking-[0.1em] ${
                        isHeroHeader
                          ? 'border border-[#C9B580]/30 bg-[#20392C] text-[#F7F4EB]'
                          : 'bg-forest-700 text-ivory-50'
                      }`}
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-[#C9B580]" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 font-nav text-xs font-medium uppercase tracking-[0.1em] ${
                        isHeroHeader
                          ? 'border-[#F7F4EB]/40 text-[#F7F4EB]'
                          : 'border-sand-300 text-forest-700'
                      }`}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className={`inline-flex items-center justify-center rounded-full border px-4 py-2.5 font-nav text-xs font-medium uppercase tracking-[0.1em] ${
                        isHeroHeader
                          ? 'border-[#F7F4EB]/40 text-[#F7F4EB]'
                          : 'border-sand-300 text-forest-700'
                      }`}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 font-nav text-xs font-medium uppercase tracking-[0.1em] ${
                        isHeroHeader
                          ? 'border border-[#C9B580]/30 bg-[#20392C] text-[#F7F4EB]'
                          : 'bg-forest-700 text-ivory-50'
                      }`}
                    >
                      <UserCheck className="h-3.5 w-3.5 text-[#C9B580]" />
                      Join Platform
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
