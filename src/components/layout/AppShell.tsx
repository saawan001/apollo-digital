import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  Calculator,
  FileText,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  Plug,
  Plus,
  Search,
  ShieldCheck,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import type { UserRole } from '../../types/logistics';
import {
  canAccessRoute,
  canCreateBooking,
  getDefaultRouteForRole,
  ROLE_LABELS,
} from '../../utils/rolePermissions';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: UserRole[];
  phaseReady?: boolean;
}

const MAIN_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, phaseReady: true },
  { label: 'Bookings', to: '/bookings', icon: CalendarCheck, phaseReady: true },
  { label: 'Shipments', to: '/shipments', icon: Package, phaseReady: true },
  { label: 'Dispatch', to: '/dispatch', icon: Truck, phaseReady: true },
  { label: 'Live Tracking', to: '/tracking', icon: MapPin, phaseReady: true },
  { label: 'Customers', to: '/customers', icon: Users, phaseReady: true },
  { label: 'Rates & Services', to: '/rates', icon: Calculator, phaseReady: true },
  { label: 'Billing & Statements', to: '/billing', icon: FileText, phaseReady: true },
  { label: 'Reports', to: '/reports', icon: BarChart3, phaseReady: true },
];

const ADMIN_NAV: NavItem[] = [
  {
    label: 'Users & Roles',
    to: '/settings/users',
    icon: ShieldCheck,
    phaseReady: true,
  },
  {
    label: 'Business Settings',
    to: '/settings/company',
    icon: Building2,
    phaseReady: true,
  },
  {
    label: 'Integrations',
    to: '/admin/integrations',
    icon: Plug,
  },
];

export const AppShell: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const { state, setRole } = useLogistics();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!canAccessRoute(state.activeRole, location.pathname)) {
      navigate(getDefaultRouteForRole(state.activeRole), { replace: true });
    }
  }, [state.activeRole, location.pathname, navigate]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = quickSearch.trim();
    if (!query) return;

    const matchedShipment = state.shipments.find(
      (s) =>
        s.trackingNumber.toLowerCase() === query.toLowerCase() ||
        s.id.toLowerCase() === query.toLowerCase()
    );
    if (matchedShipment) {
      navigate(`/tracking?q=${encodeURIComponent(matchedShipment.trackingNumber)}`);
      setQuickSearch('');
      return;
    }

    const matchedBooking = state.bookings.find(
      (b) =>
        b.bookingRef.toLowerCase() === query.toLowerCase() ||
        b.trackingNumber.toLowerCase() === query.toLowerCase()
    );
    if (matchedBooking) {
      navigate(`/bookings/${matchedBooking.id}`);
      setQuickSearch('');
      return;
    }

    if (query.toUpperCase().startsWith('APL-TRK-')) {
      navigate(`/tracking?q=${encodeURIComponent(query)}`);
      setQuickSearch('');
      return;
    }

    navigate(`/bookings?q=${encodeURIComponent(query)}`);
    setQuickSearch('');
  };

  const visibleMainNav = MAIN_NAV.filter((item) => canAccessRoute(state.activeRole, item.to));
  const visibleAdminNav = ADMIN_NAV.filter((item) => canAccessRoute(state.activeRole, item.to));

  const renderNavContent = () => (
    <div className="flex h-full flex-col bg-navy-900 text-slate-300">
      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 px-4">
        <Link to="/dashboard" className="flex items-center gap-2.5 rounded-md focus-visible:outline-none">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white font-semibold text-sm tracking-tight">
            {state.companySettings.logoLabel || 'AD'}
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-semibold text-white tracking-tight truncate max-w-[172px]">
              {state.companySettings.companyName}
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Logistics SaaS
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Main
          </p>
          <ul className="space-y-0.5">
            {visibleMainNav.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-600/15 text-white'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>
                        {!item.phaseReady && (
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-slate-400">
                            Next
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        {visibleAdminNav.length > 0 && (
          <div>
            <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Administration
            </p>
            <ul className="space-y-0.5">
              {visibleAdminNav.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'bg-blue-600/15 text-white'
                            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
                              }`}
                            />
                            <span>{item.label}</span>
                          </span>
                          {!item.phaseReady && (
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-slate-400">
                              Next
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      {/* Bottom Workspace Context */}
      <div className="border-t border-slate-800 p-3.5 space-y-2">
        <div className="rounded-md bg-slate-800/60 px-3 py-2">
          <p className="text-[11px] font-medium text-slate-400">Active Region</p>
          <p className="mt-0.5 text-xs font-semibold text-white">Philippines Domestic</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Sample Data Environment</p>
        </div>
        <Link
          to="/"
          className="block rounded-md px-3 py-1.5 text-[11px] font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white transition-colors"
        >
          ← Back to Public Website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar (256px fixed) */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:block">
        <div className="sticky top-0 h-screen">{renderNavContent()}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[80vw]">{renderNavContent()}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleQuickSearch} className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Lookup booking ref or tracking # (e.g. APL-BK-2026-1041)"
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 sm:flex">
              <span className="text-[11px] font-medium text-slate-500">Role:</span>
              <select
                aria-label="Active User Role"
                value={state.activeRole}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                {Object.entries(ROLE_LABELS).map(([roleKey, label]) => (
                  <option key={roleKey} value={roleKey}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {canCreateBooking(state.activeRole) && (
              <button
                type="button"
                onClick={() => navigate('/bookings/new')}
                className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Booking</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

