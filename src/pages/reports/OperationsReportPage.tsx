import React from 'react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { REPORTS_TABS } from './ReportsOverviewPage';
import {
  isTerminalShipmentStatus,
  SHIPMENT_STATUS_LABELS,
} from '../../utils/shipmentTransitions';
import type { ShipmentStatus } from '../../types/logistics';

export const OperationsReportPage: React.FC = () => {
  const { state } = useLogistics();

  const delivered = state.shipments.filter((s) => s.status === 'delivered').length;
  const failed = state.shipments.filter((s) => s.status === 'failed_delivery').length;
  const delayed = state.shipments.filter((s) => s.status === 'delayed').length;
  const attempts = delivered + failed;
  const successRate = attempts > 0 ? Math.round((delivered / attempts) * 100) : 100;

  const statusCounts = Object.entries(SHIPMENT_STATUS_LABELS).map(([key, label]) => ({
    key: key as ShipmentStatus,
    label,
    count: state.shipments.filter((s) => s.status === key).length,
  }));
  const maxStatusCount = Math.max(1, ...statusCounts.map((s) => s.count));

  const driverWorkloads = state.drivers.map((d) => ({
    id: d.id,
    name: d.name,
    vehicle: d.vehicleType,
    hub: d.hubCity,
    active: state.shipments.filter(
      (s) => s.assignedDriverId === d.id && !isTerminalShipmentStatus(s.status)
    ).length,
    totalAssigned: state.shipments.filter((s) => s.assignedDriverId === d.id).length,
  }));
  const maxDriverLoad = Math.max(1, ...driverWorkloads.map((d) => d.totalAssigned));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Report"
        description="Status distribution, exception rates, and driver assignment workloads."
      />
      <SectionTabs items={REPORTS_TABS} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Delivery Success Rate</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {successRate}%
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {delivered} delivered / {attempts} completed attempts
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Delayed Shipments</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
            {delayed}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Failed Deliveries</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-rose-700 tabular-nums">
            {failed}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Shipments by Status */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Shipments by Status</h2>
          <div className="space-y-2.5">
            {statusCounts
              .filter((item) => item.count > 0)
              .map((item) => (
                <div key={item.key} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-navy-900"
                      style={{ width: `${(item.count / maxStatusCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Driver Assignment Workload */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Driver Assignment Workload</h2>
          <div className="space-y-3">
            {driverWorkloads.map((d) => (
              <div key={d.id} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-800">
                    {d.name}{' '}
                    <span className="text-[11px] font-normal text-slate-500">
                      ({d.vehicle} • {d.hub})
                    </span>
                  </span>
                  <span className="font-mono text-slate-700 tabular-nums">
                    {d.active} active / {d.totalAssigned} total
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${(d.totalAssigned / maxDriverLoad) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

