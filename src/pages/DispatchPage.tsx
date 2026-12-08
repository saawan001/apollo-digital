import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Search, Truck, UserCheck } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import type { Driver, Shipment } from '../types/logistics';
import { formatDate } from '../utils/formatters';
import { isTerminalShipmentStatus } from '../utils/shipmentTransitions';

const AVAILABILITY_STYLES: Record<Driver['availability'], { label: string; classes: string }> = {
  available: {
    label: 'Available',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  on_route: {
    label: 'On Route',
    classes: 'bg-blue-50 text-blue-700 border-blue-200/80',
  },
  off_duty: {
    label: 'Off Duty',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export const DispatchPage: React.FC = () => {
  const { state, assignDriver, reassignDriver } = useLogistics();
  const navigate = useNavigate();

  const [driverSearch, setDriverSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<Driver['availability'] | 'all'>('all');

  // Interactive Assignment Modal State
  const [assignModalShipment, setAssignModalShipment] = useState<Shipment | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [assignNote, setAssignNote] = useState<string>('');

  const unassignedShipments = useMemo(
    () =>
      state.shipments.filter(
        (s) => !s.assignedDriverId && !isTerminalShipmentStatus(s.status)
      ),
    [state.shipments]
  );

  const activeAssignedShipments = useMemo(
    () =>
      state.shipments.filter(
        (s) => Boolean(s.assignedDriverId) && !isTerminalShipmentStatus(s.status)
      ),
    [state.shipments]
  );

  const getDriverActiveCount = (driverId: string) =>
    state.shipments.filter(
      (s) => s.assignedDriverId === driverId && !isTerminalShipmentStatus(s.status)
    ).length;

  const filteredDrivers = useMemo(() => {
    const q = driverSearch.trim().toLowerCase();
    return state.drivers.filter((d) => {
      if (availabilityFilter !== 'all' && d.availability !== availabilityFilter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.plateNumber.toLowerCase().includes(q) ||
        d.hubCity.toLowerCase().includes(q) ||
        d.vehicleType.toLowerCase().includes(q)
      );
    });
  }, [state.drivers, driverSearch, availabilityFilter]);

  const openAssignWorkflow = (shipment: Shipment) => {
    setAssignModalShipment(shipment);
    setSelectedDriverId(shipment.assignedDriverId ?? '');
    setAssignNote('');
  };

  const handleConfirmAssignment = () => {
    if (!assignModalShipment || !selectedDriverId) return;
    if (assignModalShipment.assignedDriverId) {
      reassignDriver(assignModalShipment.id, selectedDriverId, assignNote.trim() || undefined);
    } else {
      assignDriver(assignModalShipment.id, selectedDriverId, assignNote.trim() || undefined);
    }
    setAssignModalShipment(null);
    setSelectedDriverId('');
    setAssignNote('');
  };

  const getDriverName = (driverId?: string) =>
    driverId ? state.drivers.find((d) => d.id === driverId)?.name ?? 'Unassigned' : 'Unassigned';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispatch & Driver Management"
        description="Assign unassigned shipments, balance driver workloads, and monitor fleet availability."
      />

      {/* Shipment Assignment Queues */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Unassigned Shipments */}
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Unassigned Shipments</h2>
              <p className="text-xs text-slate-500">Confirmed shipments awaiting driver dispatch</p>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 tabular-nums">
              {unassignedShipments.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {unassignedShipments.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                All active shipments have been assigned to drivers.
              </div>
            ) : (
              unassignedShipments.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/shipments/${s.id}`)}
                        className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                      >
                        {s.trackingNumber}
                      </button>
                      <StatusBadge status={s.bookingType} />
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {s.originCity} → {s.destinationCity} • ETA {formatDate(s.estimatedDeliveryDate)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAssignWorkflow(s)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800 shrink-0"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Assign Driver
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Active Assigned Shipments (Reassignment) */}
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Active Assigned Shipments</h2>
              <p className="text-xs text-slate-500">Ongoing routes eligible for reassignment</p>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 tabular-nums">
              {activeAssignedShipments.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {activeAssignedShipments.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No active assigned shipments.
              </div>
            ) : (
              activeAssignedShipments.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/shipments/${s.id}`)}
                        className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                      >
                        {s.trackingNumber}
                      </button>
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {s.originCity} → {s.destinationCity} • Driver:{' '}
                      <strong className="text-slate-800">{getDriverName(s.assignedDriverId)}</strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAssignWorkflow(s)}
                    className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
                  >
                    Reassign
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Driver & Rider Directory */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-slate-500" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Driver & Rider Directory</h2>
              <p className="text-xs text-slate-500">
                Sample fleet roster, availability, and active shipment workload
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={driverSearch}
                onChange={(e) => setDriverSearch(e.target.value)}
                placeholder="Search driver, plate, hub..."
                className="w-48 rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
            <select
              aria-label="Filter by driver availability"
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(e.target.value as Driver['availability'] | 'all')
              }
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Availability</option>
              <option value="available">Available</option>
              <option value="on_route">On Route</option>
              <option value="off_duty">Off Duty</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5">Driver</th>
                <th className="px-4 py-2.5">Phone (Sample)</th>
                <th className="px-4 py-2.5">Vehicle & Plate</th>
                <th className="px-4 py-2.5">Hub</th>
                <th className="px-4 py-2.5">Availability</th>
                <th className="px-4 py-2.5 text-right">Assigned</th>
                <th className="px-4 py-2.5">Workload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDrivers.map((d) => {
                const activeCount = getDriverActiveCount(d.id);
                const avail = AVAILABILITY_STYLES[d.availability];
                const workloadLabel =
                  activeCount === 0 ? 'Idle' : activeCount === 1 ? 'Normal' : 'High';
                const workloadWidth = Math.min(100, activeCount * 33);

                return (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <span className="block text-xs font-semibold text-slate-900">{d.name}</span>
                      <span className="font-mono text-[11px] text-slate-400 uppercase">{d.id}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{d.phone}</td>
                    <td className="px-4 py-3">
                      <span className="block text-xs text-slate-800">{d.vehicleType}</span>
                      <span className="font-mono text-[11px] text-slate-500">{d.plateNumber}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{d.hubCity}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${avail.classes}`}
                      >
                        {avail.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {activeCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              activeCount >= 2 ? 'bg-amber-500' : 'bg-blue-600'
                            }`}
                            style={{ width: `${workloadWidth}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-500">{workloadLabel}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Assign / Reassign Shipment Modal */}
      <Modal
        open={Boolean(assignModalShipment)}
        onClose={() => setAssignModalShipment(null)}
        title={
          assignModalShipment?.assignedDriverId
            ? 'Reassign Shipment to Driver'
            : 'Assign Shipment to Driver'
        }
        description={
          assignModalShipment
            ? `${assignModalShipment.trackingNumber} • ${assignModalShipment.originCity} → ${assignModalShipment.destinationCity}`
            : undefined
        }
        maxWidthClass="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAssignModalShipment(null)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={
                !selectedDriverId ||
                selectedDriverId === assignModalShipment?.assignedDriverId
              }
              onClick={handleConfirmAssignment}
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-40"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Confirm Assignment
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-700">
              Select Eligible Driver (click to choose)
            </p>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {state.drivers.map((d) => {
                const activeCount = getDriverActiveCount(d.id);
                const isCurrent = assignModalShipment?.assignedDriverId === d.id;
                const isSelected = selectedDriverId === d.id;
                const avail = AVAILABILITY_STYLES[d.availability];

                return (
                  <button
                    key={d.id}
                    type="button"
                    disabled={isCurrent}
                    onClick={() => setSelectedDriverId(d.id)}
                    className={`flex w-full items-center justify-between rounded-md border p-3 text-left transition-colors ${
                      isCurrent
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                        : isSelected
                          ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-900">{d.name}</span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${avail.classes}`}
                        >
                          {avail.label}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-medium text-slate-500">
                            (Currently Assigned)
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {d.vehicleType} ({d.plateNumber}) • Hub: {d.hubCity}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {activeCount}
                      </span>
                      <span className="block text-[10px] text-slate-400">active</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Assignment Note (optional)
            </label>
            <input
              type="text"
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="e.g. Priority morning dispatch"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

