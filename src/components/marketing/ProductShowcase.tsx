import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Check,
  FileText,
  LayoutDashboard,
  MapPin,
  Package,
  Truck,
} from 'lucide-react';

type ShowcaseTabKey =
  | 'dashboard'
  | 'bookings'
  | 'shipments'
  | 'dispatch'
  | 'tracking'
  | 'billing'
  | 'reports';

interface ShowcaseConfig {
  key: ShowcaseTabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  route: string;
  highlights: string[];
}

const TABS: ShowcaseConfig[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    title: 'Operational Command Overview',
    description:
      'Monitor total shipments, in-transit movements, delivered orders, pending bookings, and operational alerts in one unified console.',
    route: '/dashboard',
    highlights: [
      'Prioritized operational KPIs with secondary financial strip',
      'Pending booking confirmation & unassigned shipment queues',
      'Live synchronization when bookings, shipments, or payments update',
    ],
  },
  {
    key: 'bookings',
    label: 'Bookings',
    icon: CalendarCheck,
    title: 'Guided Multi-Mode Booking Workflow',
    description:
      'Select Courier, Freight Broker, or Freight Forwarder to reveal only relevant cargo fields, calculate rates, and confirm directly into shipments.',
    route: '/bookings',
    highlights: [
      'Conditional fields per logistics business model',
      'Shared domestic rate & contract discount calculation',
      'Rescheduling, cancellation, and audit timeline',
    ],
  },
  {
    key: 'shipments',
    label: 'Shipments',
    icon: Package,
    title: 'Validated Lifecycle & Exception Control',
    description:
      'Enforce valid status transitions from Booking Created to Delivered, with delay/failed-delivery exceptions and Proof of Delivery.',
    route: '/shipments',
    highlights: [
      'Centralized transition rules prevent invalid status jumps',
      'Structured tabs for Overview, History, and POD',
      'Direct links to Booking, Waybill, and Invoice records',
    ],
  },
  {
    key: 'dispatch',
    label: 'Dispatch',
    icon: Truck,
    title: 'Driver Roster & Assignment Board',
    description:
      'Review driver availability, vehicle types, and active workloads to assign or reassign shipments cleanly.',
    route: '/dispatch',
    highlights: [
      'Unassigned shipment queue and active route reassignment',
      'Live driver availability and active shipment counts',
      'Full assignment history recorded on every shipment',
    ],
  },
  {
    key: 'tracking',
    label: 'Tracking',
    icon: MapPin,
    title: 'Milestone Timeline & Sample Route View',
    description:
      'Look up any shipment by tracking number or shipment ID to inspect hub milestones, route progress, and delivery proof.',
    route: '/tracking',
    highlights: [
      'Instant tracking number & shipment ID search',
      'Clear milestone timeline with actor & location logs',
      'Clearly labeled illustrative sample route & POD records',
    ],
  },
  {
    key: 'billing',
    label: 'Billing',
    icon: FileText,
    title: 'Waybills, Invoices & Monthly Statements',
    description:
      'Generate duplicate-safe waybills and invoices, record partial or full payments, and issue consolidated monthly customer statements.',
    route: '/billing',
    highlights: [
      'Partial & full payment tracking with remaining balance updates',
      'A4 print-friendly layouts for invoices, waybills & statements',
      'Configurable Philippine billing terms and fee placeholders',
    ],
  },
  {
    key: 'reports',
    label: 'Reports',
    icon: BarChart3,
    title: 'Operational & Financial Reporting',
    description:
      'Analyze shipment volume, delivery success rates, and invoiced vs. collected payments—with full filtered CSV exports.',
    route: '/reports',
    highlights: [
      'Derived directly from live shipment and invoice records',
      'Date-range, customer, status, and service mode filters',
      'RFC-4180 CSV export of the complete filtered dataset',
    ],
  },
];

export const ProductShowcase: React.FC = () => {
  const [active, setActive] = useState<ShowcaseTabKey>('dashboard');
  const current = TABS.find((t) => t.key === active) ?? TABS[0];

  return (
    <div className="space-y-6">
      {/* Tab Strip */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product showcase modules">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = tab.key === active;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(tab.key)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${isSelected
                ? 'bg-navy-950 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-cobalt-400' : 'text-slate-400'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Showcase Stage */}
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
        {/* Left: Description */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-cobalt-600">
              {current.label}
            </span>
            <h3 className="mt-2 font-[var(--font-display)] text-xl font-bold text-slate-900">
              {current.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{current.description}</p>

            <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-700">
              {current.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt-600" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Link
              to={current.route}
              className="inline-flex items-center gap-2 rounded-md bg-navy-950 px-4 py-2.5 text-xs font-medium text-white hover:bg-navy-800 transition-colors"
            >
              Open {current.label} in Platform
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: Realistic Module Mockup */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          {/* App Window Top Chrome */}
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="ml-2 font-mono text-[11px] text-slate-500">
                app.apollosdigital{current.route}
              </span>
            </div>
            <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-500">
              Illustrative Sample UI
            </span>
          </div>

          {active === 'dashboard' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Total Shipments', val: '5' },
                  { label: 'In Transit', val: '2' },
                  { label: 'Delivered', val: '1' },
                  { label: 'Pending Bookings', val: '2' },
                ].map((k) => (
                  <div key={k.label} className="rounded-lg border border-slate-200 bg-white p-3">
                    <span className="text-[11px] text-slate-500">{k.label}</span>
                    <p className="mt-1 font-mono text-xl font-semibold text-slate-900">{k.val}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                  <p className="font-semibold text-slate-900 mb-2.5">Recent Shipments</p>
                  <div className="space-y-2">
                    <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="font-mono text-slate-800">APL-TRK-8841201 • Makati → Cebu</span>
                      <span className="text-amber-700 font-medium">In Transit</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="font-mono text-slate-800">APL-TRK-8841202 • QC → BGC</span>
                      <span className="text-cyan-700 font-medium">Out for Delivery</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-mono text-slate-800">APL-TRK-8841205 • Davao → Manila</span>
                      <span className="text-emerald-700 font-medium">Delivered</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs">
                  <p className="font-semibold text-amber-900">Operational Alerts</p>
                  <p className="mt-2 font-mono text-[11px] text-amber-800">APL-TRK-8841204</p>
                  <p className="mt-0.5 text-[11px] text-amber-700">
                    RORO ferry schedule delayed by 6h at Batangas Port.
                  </p>
                </div>
              </div>
            </div>
          )}

          {active === 'bookings' && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                {['Courier (Primary)', 'Freight Broker', 'Freight Forwarder'].map((m, i) => (
                  <div
                    key={m}
                    className={`rounded-md border p-2.5 font-medium ${i === 0
                      ? 'border-cobalt-600 bg-blue-50 text-cobalt-600'
                      : 'border-slate-200 bg-white text-slate-600'
                      }`}
                  >
                    {m}
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded bg-slate-50 p-2.5">
                    <span className="text-[10px] text-slate-400 uppercase">Sender</span>
                    <p className="font-semibold text-slate-900">Pacific Retail Distribution</p>
                    <p className="text-[11px] text-slate-500">Makati City, NCR</p>
                  </div>
                  <div className="rounded bg-slate-50 p-2.5">
                    <span className="text-[10px] text-slate-400 uppercase">Recipient</span>
                    <p className="font-semibold text-slate-900">Cebu City Flagship Store</p>
                    <p className="text-[11px] text-slate-500">Cebu City, Central Visayas</p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-slate-600">4 Parcels • 12.5 kg • Next-Day Express</span>
                  <span className="font-mono text-sm font-bold text-slate-900">₱1,041.00</span>
                </div>
              </div>
            </div>
          )}

          {active === 'shipments' && (
            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      APL-TRK-8841201
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Booking APL-BK-2026-1041 • Makati → Cebu
                    </p>
                  </div>
                  <span className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                    In Transit
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded bg-slate-50 p-2.5">
                    <span className="text-slate-400">Driver</span>
                    <p className="font-semibold text-slate-900">Joel Santos</p>
                  </div>
                  <div className="rounded bg-slate-50 p-2.5">
                    <span className="text-slate-400">Waybill</span>
                    <p className="font-mono font-semibold text-blue-600">WB-2026-5001</p>
                  </div>
                  <div className="rounded bg-slate-50 p-2.5">
                    <span className="text-slate-400">Invoice</span>
                    <p className="font-mono font-semibold text-blue-600">INV-2026-9001</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {active === 'dispatch' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5">
                <p className="font-semibold text-slate-900">Unassigned Queue (1)</p>
                <div className="rounded border border-amber-200 bg-amber-50/60 p-3">
                  <p className="font-mono font-semibold text-slate-900">APL-TRK-8841206</p>
                  <p className="text-[11px] text-slate-600">Makati → Iloilo • Courier</p>
                  <span className="mt-2 inline-block rounded bg-navy-950 px-2.5 py-1 text-[10px] font-medium text-white">
                    Assign Driver
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2">
                <p className="font-semibold text-slate-900">Driver Availability</p>
                {[
                  { name: 'Ramon Dela Cruz', hub: 'Makati', badge: 'On Route' },
                  { name: 'Mark Anthony Reyes', hub: 'Cebu', badge: 'Available' },
                  { name: 'Danilo Soriano', hub: 'Davao', badge: 'Available' },
                ].map((d) => (
                  <div key={d.name} className="flex justify-between border-b border-slate-100 pb-1.5 last:border-0">
                    <span className="font-medium text-slate-800">{d.name}</span>
                    <span className="text-[11px] text-slate-500">{d.hub} • {d.badge}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'tracking' && (
            <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <span className="font-mono text-sm font-bold text-slate-900">
                    APL-TRK-8841205
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Davao → Manila • Container APLU-4092817
                  </p>
                </div>
                <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                  Delivered
                </span>
              </div>
              <div className="space-y-2 border-l-2 border-blue-200 pl-3 ml-1">
                <div>
                  <p className="font-semibold text-slate-900">Delivered at Pier 12 North Harbor</p>
                  <p className="text-[11px] text-slate-500">
                    Received by Pacific Cold Chain Receiving Officer (Sample POD)
                  </p>
                </div>
                <div>
                  <p className="font-medium text-slate-700">Manifested at Davao Sasa Port</p>
                  <p className="text-[11px] text-slate-400">MV Cebu Navigator V.14</p>
                </div>
              </div>
            </div>
          )}

          {active === 'billing' && (
            <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <span className="font-mono text-sm font-bold text-slate-900">INV-2026-9002</span>
                  <p className="text-[11px] text-slate-500">Visayas Medical Supplies Inc.</p>
                </div>
                <span className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 font-medium text-rose-700">
                  Overdue
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <span className="text-slate-400">Invoice Total</span>
                  <p className="font-mono font-semibold text-slate-900">₱38,500.00</p>
                </div>
                <div>
                  <span className="text-slate-400">Partial Paid</span>
                  <p className="font-mono font-semibold text-emerald-700">₱15,000.00</p>
                </div>
                <div>
                  <span className="text-slate-400">Remaining</span>
                  <p className="font-mono font-semibold text-amber-700">₱23,500.00</p>
                </div>
              </div>
            </div>
          )}

          {active === 'reports' && (
            <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">Financial & Shipment Ledger</span>
                <span className="rounded bg-navy-950 px-2.5 py-1 text-[10px] font-medium text-white">
                  Export CSV
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-3">
                <div>
                  <span className="text-slate-400">Invoiced</span>
                  <p className="font-mono font-semibold text-slate-900">₱113,691.00</p>
                </div>
                <div>
                  <span className="text-slate-400">Collected</span>
                  <p className="font-mono font-semibold text-emerald-700">₱89,150.00</p>
                </div>
                <div>
                  <span className="text-slate-400">Outstanding</span>
                  <p className="font-mono font-semibold text-amber-700">₱24,541.00</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
