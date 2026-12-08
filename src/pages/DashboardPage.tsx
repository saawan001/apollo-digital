import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  Plus,
  Truck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatDate, formatPHP } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const { state, confirmBooking } = useLogistics();
  const navigate = useNavigate();

  // Primary operational metrics
  const totalShipments = state.shipments.length;
  const inTransitCount = state.shipments.filter(
    (s) => s.status === 'in_transit' || s.status === 'out_for_delivery' || s.status === 'picked_up'
  ).length;
  const deliveredCount = state.shipments.filter((s) => s.status === 'delivered').length;
  const pendingBookings = state.bookings.filter((b) => b.status === 'pending');
  const pendingCount = pendingBookings.length;

  // Operational alerts & queues
  const delayedOrFailedShipments = state.shipments.filter(
    (s) => s.status === 'delayed' || s.status === 'failed_delivery'
  );
  const unassignedShipments = state.shipments.filter(
    (s) => !s.assignedDriverId && s.status !== 'delivered' && s.status !== 'cancelled'
  );

  // Secondary financial metrics
  const totalRevenue = state.invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const outstandingPayments = state.invoices.reduce(
    (sum, inv) => sum + Math.max(0, inv.amount - inv.paidAmount),
    0
  );
  const overdueCount = state.invoices.filter((inv) => inv.status === 'overdue').length;

  const recentShipments = state.shipments.slice(0, 6);

  const getCustomerName = (customerId: string) =>
    state.customers.find((c) => c.id === customerId)?.name ?? 'Unknown Customer';

  const getDriverName = (driverId?: string) =>
    driverId ? state.drivers.find((d) => d.id === driverId)?.name ?? 'Unassigned' : 'Unassigned';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Dashboard"
        description="Real-time overview of bookings, active shipments, and dispatch exceptions across Philippine hubs."
        actions={
          <>
            <Link
              to="/bookings"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              View All Bookings
            </Link>
            <button
              type="button"
              onClick={() => navigate('/bookings/new')}
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Booking
            </button>
          </>
        }
      />

      {/* Primary Operational KPIs (4 cards) */}
      <section aria-label="Operational KPIs" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Shipments"
          value={totalShipments}
          sublabel={`${state.bookings.length} total bookings`}
          icon={Package}
          accent="navy"
        />
        <MetricCard
          label="In Transit"
          value={inTransitCount}
          sublabel="Active linehaul & last-mile"
          icon={Truck}
          accent="blue"
        />
        <MetricCard
          label="Delivered"
          value={deliveredCount}
          sublabel="Completed with POD"
          icon={CheckCircle2}
          accent="emerald"
        />
        <MetricCard
          label="Pending"
          value={pendingCount}
          sublabel="Bookings awaiting confirmation"
          icon={Clock}
          accent="amber"
        />
      </section>

      {/* Main Operational Workspace */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 cols: Recent Shipments */}
        <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recent Shipments</h2>
              <p className="text-xs text-slate-500">
                Latest confirmed movements linked to active bookings
              </p>
            </div>
            <Link
              to="/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Manage bookings
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Tracking #</th>
                  <th className="px-4 py-2.5">Customer & Route</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Driver</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentShipments.map((shp) => (
                  <tr
                    key={shp.id}
                    onClick={() => navigate(`/bookings/${shp.bookingId}`)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-medium text-slate-900">
                        {shp.trackingNumber}
                      </span>
                      <span className="block text-[11px] text-slate-400">
                        ETA {formatDate(shp.estimatedDeliveryDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="block text-xs font-medium text-slate-900 truncate max-w-[190px]">
                        {getCustomerName(shp.customerId)}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {shp.originCity} → {shp.destinationCity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={shp.bookingType} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {getDriverName(shp.assignedDriverId)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={shp.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right col: Operational Alerts & Pending Queues */}
        <div className="space-y-4">
          {/* Operational Alerts */}
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-slate-900">Operational Alerts</h2>
              </div>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 tabular-nums">
                {delayedOrFailedShipments.length + pendingBookings.length}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {delayedOrFailedShipments.map((shp) => (
                <div key={shp.id} className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      {shp.trackingNumber}
                    </span>
                    <StatusBadge status={shp.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {shp.exceptionNote ?? `${shp.originCity} → ${shp.destinationCity} requires attention.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/bookings/${shp.bookingId}`)}
                    className="mt-2 text-[11px] font-medium text-blue-600 hover:text-blue-700"
                  >
                    Inspect booking →
                  </button>
                </div>
              ))}

              {pendingBookings.map((bk) => (
                <div key={bk.id} className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      {bk.bookingRef}
                    </span>
                    <StatusBadge status="pending" />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {bk.sender.city} → {bk.recipient.city} • Pickup {formatDate(bk.pickupDate)}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => confirmBooking(bk.id)}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Confirm now
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/bookings/${bk.id}`)}
                      className="text-[11px] font-medium text-slate-500 hover:text-slate-700"
                    >
                      View details
                    </button>
                  </div>
                </div>
              ))}

              {delayedOrFailedShipments.length === 0 && pendingBookings.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500">
                  No active operational exceptions.
                </div>
              )}
            </div>
          </div>

          {/* Pending Driver Assignments */}
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-900">Pending Assignments</h2>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {unassignedShipments.length}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {unassignedShipments.length === 0 ? (
                <p className="p-4 text-xs text-slate-500">All active shipments have assigned drivers.</p>
              ) : (
                unassignedShipments.map((shp) => (
                  <div
                    key={shp.id}
                    onClick={() => navigate(`/bookings/${shp.bookingId}`)}
                    className="flex cursor-pointer items-center justify-between px-4 py-3 hover:bg-slate-50"
                  >
                    <div>
                      <p className="font-mono text-xs font-medium text-slate-900">
                        {shp.trackingNumber}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {shp.originCity} → {shp.destinationCity}
                      </p>
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      Needs Driver
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Financial Strip */}
      <section aria-label="Financial Summary" className="rounded-lg border border-slate-200 bg-white px-5 py-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-md bg-slate-100 p-2 text-slate-600">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Financial Snapshot (Secondary)
              </h2>
              <p className="text-xs text-slate-500">
                Linked to confirmed shipments and customer invoices
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <div>
              <p className="text-[11px] font-medium text-slate-500">Collected Revenue</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                {formatPHP(totalRevenue)}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200 hidden sm:block" />
            <div>
              <p className="text-[11px] font-medium text-slate-500">Outstanding Payments</p>
              <p className="mt-0.5 text-base font-semibold text-amber-700 tabular-nums">
                {formatPHP(outstandingPayments)}
                {overdueCount > 0 && (
                  <span className="ml-2 text-[11px] font-medium text-rose-600">
                    ({overdueCount} overdue)
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

