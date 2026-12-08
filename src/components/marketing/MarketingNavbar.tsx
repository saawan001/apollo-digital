import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Platform', to: '/#platform', isAnchor: true },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Features', to: '/features' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Contact', to: '/contact' },
];

export const MarketingNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const darkHeader = isHome && !scrolled;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        darkHeader
          ? 'border-white/10 bg-navy-950/90 text-white backdrop-blur-md'
          : 'border-slate-200/90 bg-white/95 text-slate-900 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold tracking-tight transition-colors ${
              darkHeader ? 'bg-cobalt-600 text-white' : 'bg-navy-950 text-white'
            }`}
          >
            AD
          </div>
          <div className="leading-tight">
            <span
              className={`block font-[var(--font-display)] text-sm font-semibold tracking-tight ${
                darkHeader ? 'text-white' : 'text-slate-900'
              }`}
            >
              Apollos Digital
            </span>
            <span
              className={`block text-[10px] font-medium uppercase tracking-widest ${
                darkHeader ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Logistics Platform
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary marketing navigation">
          {NAV_LINKS.map((item) =>
            item.isAnchor ? (
              <a
                key={item.to}
                href={item.to}
                className={`text-[13px] font-medium transition-colors ${
                  darkHeader
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-[13px] font-medium transition-colors ${
                    isActive
                      ? darkHeader
                        ? 'text-cobalt-400'
                        : 'text-cobalt-600'
                      : darkHeader
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/dashboard"
            className={`rounded-md px-3.5 py-2 text-[13px] font-medium transition-colors ${
              darkHeader
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Open Platform
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 rounded-md bg-cobalt-600 px-4 py-2 text-[13px] font-medium text-white hover:bg-blue-600 transition-colors"
          >
            Request a Demo
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className={`rounded-md p-2 md:hidden ${
            darkHeader ? 'text-slate-200 hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div
          className={`border-t px-4 py-4 md:hidden ${
            darkHeader
              ? 'border-white/10 bg-navy-950 text-white'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <nav className="flex flex-col space-y-1.5" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) =>
              item.isAnchor ? (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    darkHeader ? 'text-slate-200 hover:bg-white/10' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-medium ${
                      isActive
                        ? darkHeader
                          ? 'bg-white/10 text-cobalt-400'
                          : 'bg-blue-50 text-cobalt-600'
                        : darkHeader
                          ? 'text-slate-200 hover:bg-white/10'
                          : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
            <div className="pt-3 mt-2 border-t border-slate-200/20 flex flex-col gap-2">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium ${
                  darkHeader
                    ? 'border-white/20 text-white hover:bg-white/10'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Open Platform
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md bg-cobalt-600 px-4 py-2 text-sm font-medium text-white"
              >
                Request a Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
