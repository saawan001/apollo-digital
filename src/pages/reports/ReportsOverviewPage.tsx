import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Package,
  Truck,
  Wallet,
} from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { MetricCard } from '../../components/ui/MetricCard';
import type { BookingType } from '../../types/logistics';
import { formatPHP } from '../../utils/formatters';

export const REPORTS_TABS = [
  { label: 'Overview', to: '/reports', end: true },
  { label: 'Shipments', to: '/reports/shipments' },
  { label: 'Financial', to: '/reports/financial' },
  { label: 'Customers', to: '/reports/customers' },
  { label: 'Operations', to: '/reports/operations' },
];

export const ReportsOverviewPage: React.FC = () => {
  const { state } = useLogistics();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customerId, setCustomerId] = useState('all');
  const [serviceType, setServiceType] = useState<BookingType | 'all'>('all');

  const filteredShipments = useMemo(() => {
    return state.shipments.filter((s) => {
      if (customerId !== 'all' && s.customerId !== customerId) return false;
      if (serviceType !== 'all' && s.bookingType !== serviceType) return false;
      const bk = state.bookings.find((b) => b.id === s.bookingId);
      const refDate = bk?.pickupDate ?? s.estimatedDeliveryDate;
      if (fromDate && refDate < fromDate) return false;
      if (toDate && refDate > toDate) return false;
      return true;
    });
  }, [state.shipments, state.bookings, customerId, serviceType, fromDate, toDate]);

  const filteredInvoices = useMemo(() => {
    const shipmentIds = new Set(filteredShipments.map((s) => s.id));
    return state.invoices.filter((inv) => {
      if (customerId !== 'all' && inv.customerId !== customerId) return false;
      if (serviceType !== 'all' && !shipmentIds.has(inv.shipmentId)) return false;
      if (fromDate && inv.issuedAt < fromDate) return false;
      if (toDate && inv.issuedAt > toDate) return false;
      return true;
    });
  }, [state.invoices, filteredShipments, customerId, serviceType, fromDate, toDate]);

  const totalShipments = filteredShipments.length;
  const delivered = filteredShipments.filter((s) => s.status === 'delivered').length;
  const inTransit = filteredShipments.filter(
    (s) => s.status === 'in_transit' || s.status === 'out_for_delivery' || s.status === 'picked_up'
  ).length;
  const failed = filteredShipments.filter((s) => s.status === 'failed_delivery').length;
  const completedAttempts = delivered + failed;
  const successRate =
    completedAttempts > 0 ? Math.round((delivered / completedAttempts) * 100) : 100;

  const totalInvoiced = filteredInvoices.reduce((sum, i) => sum + i.amount, 0);
  const totalCollected = filteredInvoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const outstandingBalance = Math.max(0, totalInvoiced - totalCollected);

  const byTypeCounts = [
    {
      label: 'Courier',
      count: filteredShipments.filter((s) => s.bookingType === 'courier').length,
      color: 'bg-blue-600',
    },
    {
      label: 'Freight Broker',
      count: filteredShipments.filter((s) => s.bookingType === 'freight_broker').length,
      color: 'bg-violet-600',
    },
    {
      label: 'Freight Forwarder',
      count: filteredShipments.filter((s) => s.bookingType === 'freight_forwarder').length,
      color: 'bg-teal-600',
    },
  ];
  const maxTypeCount = Math.max(1, ...byTypeCounts.map((t) => t.count));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        description="Operational and financial analytics derived directly from live booking, shipment, and invoice records."
      />
      <SectionTabs items={REPORTS_TABS} />

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-md border border-slate-200 px-2.5 py-1.5"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-md border border-slate-200 px-2.5 py-1.5"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">Customer</label>
          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
          >
            <option value="all">All Customers</option>
            {state.customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">Service Mode</label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value as BookingType | 'all')}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
          >
            <option value="all">All Modes</option>
            <option value="courier">Courier</option>
            <option value="freight_broker">Freight Broker</option>
            <option value="freight_forwarder">Freight Forwarder</option>
          </select>
        </div>
        {(fromDate || toDate || customerId !== 'all' || serviceType !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setFromDate('');
              setToDate('');
              setCustomerId('all');
              setServiceType('all');
            }}
            className="rounded-md px-2.5 py-1.5 font-medium text-slate-500 hover:bg-slate-100"
          >
            Reset
          </button>
        )}
      </div>

      {/* Operational KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total Shipments" value={totalShipments} icon={Package} accent="navy" />
        <MetricCard
          label="Delivered"
          value={delivered}
          sublabel={`${successRate}% success rate`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <MetricCard label="In Transit" value={inTransit} icon={Truck} accent="blue" />
        <MetricCard label="Failed Deliveries" value={failed} icon={AlertTriangle} accent="rose" />
      </div>

      {/* Financial Summary + Lightweight Breakdown Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900">Financial Summary</h2>
            </div>
            <Link
              to="/reports/financial"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Full Financial Report <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 text-xs">
            <div>
              <dt className="text-slate-500">Total Invoiced</dt>
              <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                {formatPHP(totalInvoiced)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Collected Payments</dt>
              <dd className="mt-1 font-mono text-base font-semibold text-emerald-700 tabular-nums">
                {formatPHP(totalCollected)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Outstanding</dt>
              <dd className="mt-1 font-mono text-base font-semibold text-amber-700 tabular-nums">
                {formatPHP(outstandingBalance)}
              </dd>
            </div>
          </dl>

          {/* Collection Ratio Bar */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>Collection Progress</span>
              <span className="font-mono">
                {totalInvoiced > 0 ? Math.round((totalCollected / totalInvoiced) * 100) : 0}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{
                  width: `${totalInvoiced > 0 ? Math.min(100, (totalCollected / totalInvoiced) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Shipments by Service Mode</h2>
            <Link
              to="/reports/operations"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Operations Report <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3 pt-1">
            {byTypeCounts.map((item) => (
              <div key={item.label} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {item.count}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${(item.count / maxTypeCount) * 100}%` }}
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

