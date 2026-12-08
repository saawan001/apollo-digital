import React from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  MapPin,
  Package,
  Truck,
} from 'lucide-react';

export const HeroComposition: React.FC = () => {
  return (
    <div className="relative">
      {/* Main Enterprise Application Frame */}
      <div className="overflow-hidden rounded-xl border border-white/15 bg-white text-slate-900 shadow-2xl">
        {/* Top Browser / App Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="ml-2 font-mono text-[11px] text-slate-500">
              Operations Console • Philippines Domestic
            </span>
          </div>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500">
            Sample Data
          </span>
        </div>

        <div className="grid grid-cols-12">
          {/* Mini App Sidebar */}
          <div className="hidden sm:flex sm:col-span-3 flex-col justify-between bg-navy-950 p-3 text-slate-300">
            <div className="space-y-1">
              <div className="mb-3 flex items-center gap-2 px-1.5 py-1">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-cobalt-600 text-[10px] font-bold text-white">
                  AD
                </div>
                <span className="text-xs font-semibold text-white">Apollos</span>
              </div>
              {[
                { label: 'Dashboard', icon: LayoutDashboard, active: true },
                { label: 'Bookings', icon: CalendarCheck, active: false },
                { label: 'Shipments', icon: Package, active: false },
                { label: 'Dispatch', icon: Truck, active: false },
                { label: 'Tracking', icon: MapPin, active: false },
                { label: 'Billing', icon: FileText, active: false },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 rounded px-2 py-1.5 text-[11px] font-medium ${
                      item.active ? 'bg-cobalt-600/20 text-white' : 'text-slate-400'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${item.active ? 'text-cobalt-400' : ''}`} />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="rounded bg-white/5 px-2 py-1.5 text-[10px] text-slate-400">
              Ops Manager View
            </div>
          </div>

          {/* Console Main Workspace */}
          <div className="col-span-12 sm:col-span-9 p-4 space-y-3.5 bg-[#F7F9FC]">
            {/* 4 Compact Operational KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: 'Total Shipments', val: '5', sub: '7 bookings' },
                { label: 'In Transit', val: '2', sub: 'Linehaul' },
                { label: 'Delivered', val: '1', sub: 'POD logged' },
                { label: 'Pending', val: '2', sub: 'Awaiting confirm' },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-md border border-slate-200 bg-white p-2.5">
                  <span className="block text-[10px] text-slate-500">{kpi.label}</span>
                  <span className="mt-0.5 block font-mono text-base font-bold text-slate-900 tabular-nums">
                    {kpi.val}
                  </span>
                  <span className="block text-[10px] text-slate-400">{kpi.sub}</span>
                </div>
              ))}
            </div>

            {/* Active Shipments Table */}
            <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                <span className="text-[11px] font-semibold text-slate-900">
                  Active Shipments & Dispatch
                </span>
                <span className="font-mono text-[10px] text-slate-400">ETA & Driver</span>
              </div>
              <div className="divide-y divide-slate-100 text-[11px]">
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <span className="font-mono font-semibold text-slate-900">APL-TRK-8841201</span>
                    <span className="block text-[10px] text-slate-500">
                      Makati → Cebu • Joel Santos (NAA-9104)
                    </span>
                  </div>
                  <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                    In Transit
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <span className="font-mono font-semibold text-slate-900">APL-TRK-8841202</span>
                    <span className="block text-[10px] text-slate-500">
                      Quezon City → BGC • Ramon Dela Cruz
                    </span>
                  </div>
                  <span className="rounded border border-cyan-200 bg-cyan-50 px-2 py-0.5 text-[10px] font-medium text-cyan-700">
                    Out for Delivery
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <span className="font-mono font-semibold text-slate-900">APL-TRK-8841205</span>
                    <span className="block text-[10px] text-slate-500">
                      Davao → Manila • INV-2026-9003 Paid
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Delivered
                  </span>
                </div>
              </div>
            </div>

            {/* Embedded Route & Financial Strip */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                  <span className="font-semibold text-slate-700">Corridor Progress (Sample)</span>
                  <span className="font-mono">MNL → CEB</span>
                </div>
                <svg viewBox="0 0 220 28" className="w-full h-7">
                  <path
                    d="M 10 16 Q 75 4, 110 14 T 210 12"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="2"
                  />
                  <path
                    d="M 10 16 Q 75 4, 110 14 T 210 12"
                    fill="none"
                    stroke="#356DFF"
                    strokeWidth="2"
                    className="animate-route-dash"
                  />
                  <circle cx="10" cy="16" r="3.5" fill="#0B1424" />
                  <circle cx="110" cy="14" r="3.5" fill="#356DFF" />
                  <circle cx="210" cy="12" r="3.5" fill="#10B981" />
                </svg>
              </div>

              <div className="rounded-md border border-slate-200 bg-white p-3 flex flex-col justify-between">
                <span className="text-[10px] font-semibold text-slate-700">
                  Billing Snapshot (PHP)
                </span>
                <div className="mt-1 flex items-baseline justify-between text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-400">Collected</span>
                    <span className="font-mono font-semibold text-emerald-700">₱89,150</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400">Outstanding</span>
                    <span className="font-mono font-semibold text-amber-700">₱24,541</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
