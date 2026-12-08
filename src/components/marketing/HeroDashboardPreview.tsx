import React from 'react';
import { CheckCircle2, FileText, MapPin, Package, Truck, Wallet } from 'lucide-react';

export type PreviewVariant = 'dashboard' | 'shipments' | 'dispatch' | 'billing' | 'reports';

interface HeroDashboardPreviewProps {
  variant?: PreviewVariant;
}

export const HeroDashboardPreview: React.FC<HeroDashboardPreviewProps> = ({
  variant = 'dashboard',
}) => {
  const headerTitles: Record<PreviewVariant, string> = {
    dashboard: 'Apollos Operations Console',
    shipments: 'Shipment Lifecycle & Milestones',
    dispatch: 'Dispatch & Driver Roster',
    billing: 'Waybills, Invoices & Statements',
    reports: 'Operational & Financial Reports',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 sm:p-5">
      {/* Window Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-navy-900 text-[10px] font-bold text-white">
            AD
          </div>
          <span className="text-xs font-semibold text-slate-900">{headerTitles[variant]}</span>
        </div>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
          Sample Preview
        </span>
      </div>

      {variant === 'dashboard' && (
        <>
          <div className="mt-3.5 grid grid-cols-3 gap-2.5">
            <div className="rounded-md border border-slate-100 bg-slate-50/70 p-2.5">
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>Active Shipments</span>
                <Package className="h-3 w-3 text-slate-400" />
              </div>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">5</p>
            </div>
            <div className="rounded-md border border-slate-100 bg-slate-50/70 p-2.5">
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>In Transit</span>
                <Truck className="h-3 w-3 text-blue-600" />
              </div>
              <p className="mt-1 font-mono text-base font-semibold text-blue-700 tabular-nums">2</p>
            </div>
            <div className="rounded-md border border-slate-100 bg-slate-50/70 p-2.5">
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>Collected</span>
                <Wallet className="h-3 w-3 text-emerald-600" />
              </div>
              <p className="mt-1 font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                ₱89,150
              </p>
            </div>
          </div>

          <div className="mt-3.5 rounded-md border border-slate-200 bg-slate-50/60 p-3">
            <div className="flex items-center justify-between text-[10px] text-slate-500 mb-2">
              <span className="font-semibold uppercase tracking-wider">Sample Route Tracking</span>
              <span className="font-mono text-slate-700">APL-TRK-8841201</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-navy-900 shrink-0" />
                <span className="font-semibold text-slate-900">Makati</span>
              </div>
              <div className="flex flex-1 items-center gap-1.5">
                <div className="h-0.5 flex-1 bg-blue-500" />
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 whitespace-nowrap">
                  Air Hub (Sample)
                </span>
                <div className="h-0.5 flex-1 border-t border-dashed border-slate-300" />
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-900">Cebu</span>
              </div>
            </div>
          </div>

          <div className="mt-3.5 divide-y divide-slate-100 rounded-md border border-slate-200 text-xs">
            <div className="flex items-center justify-between px-3 py-2">
              <div>
                <span className="font-mono font-semibold text-slate-900">APL-TRK-8841202</span>
                <span className="block text-[10px] text-slate-500">
                  Quezon City → BGC • Rider: Ramon Dela Cruz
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
        </>
      )}

      {variant === 'shipments' && (
        <div className="mt-3.5 space-y-3 text-xs">
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {['Confirmed', 'Assigned', 'In Transit', 'Delivered'].map((step, i) => (
              <div
                key={step}
                className={`rounded border px-2 py-1.5 text-[10px] font-medium ${
                  i === 2
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : i < 2
                      ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                {step}
              </div>
            ))}
          </div>
          <div className="divide-y divide-slate-100 rounded-md border border-slate-200">
            <div className="flex items-center justify-between px-3 py-2.5">
              <div>
                <span className="font-mono font-semibold text-slate-900">APL-TRK-8841201</span>
                <span className="block text-[10px] text-slate-500">Makati → Cebu • Courier</span>
              </div>
              <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                In Transit
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5">
              <div>
                <span className="font-mono font-semibold text-slate-900">APL-TRK-8841204</span>
                <span className="block text-[10px] text-slate-500">Mandaue → Clark • Freight Broker</span>
              </div>
              <span className="rounded border border-orange-200 bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-orange-700">
                Delayed
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5">
              <div>
                <span className="font-mono font-semibold text-slate-900">APL-TRK-8841206</span>
                <span className="block text-[10px] text-slate-500">Makati → Iloilo • Courier</span>
              </div>
              <span className="rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-700">
                Confirmed
              </span>
            </div>
          </div>
        </div>
      )}

      {variant === 'dispatch' && (
        <div className="mt-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50/70 px-3 py-2">
            <span className="font-medium text-amber-900">
              Unassigned: <span className="font-mono">APL-TRK-8841206</span> (Makati → Iloilo)
            </span>
            <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-medium text-white">
              Assign Driver
            </span>
          </div>
          <div className="divide-y divide-slate-100 rounded-md border border-slate-200">
            {[
              { name: 'Ramon Dela Cruz', vehicle: 'Motorcycle • NCR-4821', status: 'On Route', load: '1 active' },
              { name: 'Joel Santos', vehicle: 'L300 Van • NAA-9104', status: 'On Route', load: '1 active' },
              { name: 'Mark Anthony Reyes', vehicle: '6-Wheeler • CEB-7732', status: 'Available', load: '0 active' },
            ].map((drv) => (
              <div key={drv.name} className="flex items-center justify-between px-3 py-2">
                <div>
                  <span className="font-semibold text-slate-900">{drv.name}</span>
                  <span className="block text-[10px] text-slate-500">{drv.vehicle}</span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] font-medium text-slate-700">{drv.status}</span>
                  <span className="font-mono text-[10px] text-slate-400">{drv.load}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {variant === 'billing' && (
        <div className="mt-3.5 space-y-3 text-xs">
          <div className="divide-y divide-slate-100 rounded-md border border-slate-200">
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <div>
                  <span className="font-mono font-semibold text-slate-900">INV-2026-9001</span>
                  <span className="block text-[10px] text-slate-500">Pacific Retail • WB-2026-5001</span>
                </div>
              </div>
              <div className="text-right">
                <span className="block font-mono font-semibold text-slate-900">₱1,041.00</span>
                <span className="text-[10px] font-medium text-amber-700">Unpaid</span>
              </div>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <div>
                  <span className="font-mono font-semibold text-slate-900">INV-2026-9002</span>
                  <span className="block text-[10px] text-slate-500">Visayas Medical • ₱15,000 paid</span>
                </div>
              </div>
              <div className="text-right">
                <span className="block font-mono font-semibold text-slate-900">₱38,500.00</span>
                <span className="text-[10px] font-medium text-rose-700">Overdue</span>
              </div>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <div>
                  <span className="font-mono font-semibold text-slate-900">INV-2026-9003</span>
                  <span className="block text-[10px] text-slate-500">Mindanao Agri-Fresh • STMT-2026-12</span>
                </div>
              </div>
              <div className="text-right">
                <span className="block font-mono font-semibold text-slate-900">₱74,150.00</span>
                <span className="text-[10px] font-medium text-emerald-700">Paid</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {variant === 'reports' && (
        <div className="mt-3.5 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-md border border-slate-100 bg-slate-50 p-2.5">
              <span className="text-[10px] text-slate-500">Total Invoiced</span>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">₱113,691.00</p>
            </div>
            <div className="rounded-md border border-slate-100 bg-slate-50 p-2.5">
              <span className="text-[10px] text-slate-500">Collected Payments</span>
              <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-700">₱89,150.00</p>
            </div>
          </div>
          <div className="space-y-2 rounded-md border border-slate-200 p-3">
            <div className="flex justify-between text-[11px]">
              <span className="font-medium text-slate-700">Collection Progress</span>
              <span className="font-mono text-slate-900">78%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[78%] rounded-full bg-emerald-600" />
            </div>
            <p className="text-[10px] text-slate-400">
              Export filtered shipment, financial, and customer reports to CSV.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
