import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Search } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { REPORTS_TABS } from './ReportsOverviewPage';
import type { BookingType, Shipment, ShipmentStatus } from '../../types/logistics';
import { exportToCsv } from '../../utils/csvExport';
import { formatDate } from '../../utils/formatters';
import { SHIPMENT_STATUS_LABELS } from '../../utils/shipmentTransitions';

const PAGE_SIZE = 7;

export const ShipmentReportPage: React.FC = () => {
  const { state } = useLogistics();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<BookingType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const getBookingDate = (s: Shipment) =>
    state.bookings.find((b) => b.id === s.bookingId)?.pickupDate ?? s.estimatedDeliveryDate;

  const getCustomerName = (id: string) =>
    state.customers.find((c) => c.id === id)?.name ?? 'Unknown';

  const getDriverName = (id?: string) =>
    id ? state.drivers.find((d) => d.id === id)?.name ?? 'Unassigned' : 'Unassigned';

  const getDeliveryDate = (s: Shipment) =>
    s.proofOfDelivery?.deliveredAt ?? (s.status === 'delivered' ? s.updatedAt.split('T')[0] : '—');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.shipments.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (typeFilter !== 'all' && s.bookingType !== typeFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.trackingNumber.toLowerCase().includes(q) ||
        getCustomerName(s.customerId).toLowerCase().includes(q) ||
        s.originCity.toLowerCase().includes(q) ||
        s.destinationCity.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const da = getBookingDate(a);
      const db = getBookingDate(b);
      return sortBy === 'newest' ? db.localeCompare(da) : da.localeCompare(db);
    });
  }, [state.shipments, state.bookings, state.customers, search, statusFilter, typeFilter, sortBy]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleExportCsv = () => {
    exportToCsv(
      'apollos-shipment-report.csv',
      [
        'Shipment ID',
        'Tracking Number',
        'Booking Date',
        'Customer',
        'Service Type',
        'Origin',
        'Destination',
        'Status',
        'Assigned Driver',
        'Delivery Date',
      ],
      filtered.map((s) => [
        s.id.toUpperCase(),
        s.trackingNumber,
        getBookingDate(s),
        getCustomerName(s.customerId),
        s.bookingType,
        s.originCity,
        s.destinationCity,
        SHIPMENT_STATUS_LABELS[s.status],
        getDriverName(s.assignedDriverId),
        getDeliveryDate(s),
      ])
    );
  };

  const columns: Column<Shipment>[] = [
    {
      key: 'id',
      header: 'Shipment / Tracking',
      render: (s) => (
        <div>
          <span className="font-mono text-xs font-semibold text-slate-900 block">
            {s.trackingNumber}
          </span>
          <span className="font-mono text-[11px] text-slate-400 uppercase">{s.id}</span>
        </div>
      ),
    },
    {
      key: 'bookingDate',
      header: 'Booking Date',
      render: (s) => (
        <span className="font-mono text-xs text-slate-600">{formatDate(getBookingDate(s))}</span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (s) => (
        <span className="text-xs font-medium text-slate-900 block truncate max-w-[170px]">
          {getCustomerName(s.customerId)}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Service Type',
      render: (s) => <StatusBadge status={s.bookingType} />,
    },
    {
      key: 'route',
      header: 'Origin → Destination',
      render: (s) => (
        <span className="text-xs text-slate-700">
          {s.originCity} → {s.destinationCity}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (s) => <span className="text-xs text-slate-700">{getDriverName(s.assignedDriverId)}</span>,
    },
    {
      key: 'deliveryDate',
      header: 'Delivery Date',
      render: (s) => (
        <span className="font-mono text-xs text-slate-600">{getDeliveryDate(s)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Shipment Report"
        description="Filter, sort, and export complete shipment records."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filtered.length})
          </button>
        }
      />
      <SectionTabs items={REPORTS_TABS} />

      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, tracking #, customer, city..."
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as ShipmentStatus | 'all');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
          >
            <option value="all">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="assigned">Assigned</option>
            <option value="picked_up">Picked Up</option>
            <option value="in_transit">In Transit</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="delayed">Delayed</option>
            <option value="failed_delivery">Failed Delivery</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as BookingType | 'all');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
          >
            <option value="all">All Modes</option>
            <option value="courier">Courier</option>
            <option value="freight_broker">Freight Broker</option>
            <option value="freight_forwarder">Freight Forwarder</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        keyExtractor={(s) => s.id}
        onRowClick={(s) => navigate(`/shipments/${s.id}`)}
        page={page}
        pageSize={PAGE_SIZE}
        totalItems={filtered.length}
        onPageChange={setPage}
      />
    </div>
  );
};

