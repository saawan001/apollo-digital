import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, MapPin, Search, X } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { BookingType, Shipment, ShipmentStatus } from '../types/logistics';
import { formatDate } from '../utils/formatters';

const PAGE_SIZE = 7;

export const ShipmentsListPage: React.FC = () => {
  const { state } = useLogistics();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<BookingType | 'all'>('all');
  const [etaDateFilter, setEtaDateFilter] = useState('');
  const [page, setPage] = useState(1);

  const getCustomerName = (customerId: string) =>
    state.customers.find((c) => c.id === customerId)?.name ?? 'Unknown Customer';

  const getDriverName = (driverId?: string) =>
    driverId ? state.drivers.find((d) => d.id === driverId)?.name ?? 'Unassigned' : 'Unassigned';

  const filteredShipments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.shipments.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (typeFilter !== 'all' && s.bookingType !== typeFilter) return false;
      if (etaDateFilter && s.estimatedDeliveryDate !== etaDateFilter) return false;
      if (!q) return true;
      const customerName = getCustomerName(s.customerId).toLowerCase();
      return (
        s.id.toLowerCase().includes(q) ||
        s.trackingNumber.toLowerCase().includes(q) ||
        customerName.includes(q) ||
        s.originCity.toLowerCase().includes(q) ||
        s.destinationCity.toLowerCase().includes(q)
      );
    });
  }, [state.shipments, state.customers, search, statusFilter, typeFilter, etaDateFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredShipments.slice(start, start + PAGE_SIZE);
  }, [filteredShipments, page]);

  const hasFilters =
    search !== '' || statusFilter !== 'all' || typeFilter !== 'all' || etaDateFilter !== '';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setEtaDateFilter('');
    setPage(1);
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
      key: 'customer',
      header: 'Customer',
      render: (s) => (
        <span className="text-xs font-medium text-slate-900 block truncate max-w-[180px]">
          {getCustomerName(s.customerId)}
        </span>
      ),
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
      key: 'type',
      header: 'Type',
      render: (s) => <StatusBadge status={s.bookingType} />,
    },
    {
      key: 'driver',
      header: 'Assigned Driver',
      render: (s) => (
        <span
          className={`text-xs ${
            s.assignedDriverId ? 'text-slate-700 font-medium' : 'text-slate-400 italic'
          }`}
        >
          {getDriverName(s.assignedDriverId)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'eta',
      header: 'Est. Delivery',
      render: (s) => (
        <span className="font-mono text-xs text-slate-600 tabular-nums">
          {formatDate(s.estimatedDeliveryDate)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (s) => (
        <div
          className="flex items-center justify-end gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => navigate(`/tracking?q=${encodeURIComponent(s.trackingNumber)}`)}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
            title="Open tracking view"
          >
            <MapPin className="h-3 w-3" />
            Track
          </button>
          <button
            type="button"
            onClick={() => navigate(`/shipments/${s.id}`)}
            className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Details
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Shipments"
        description="Monitor active movements, enforce status transitions, and manage delivery exceptions."
        actions={
          <button
            type="button"
            onClick={() => navigate('/dispatch')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Open Dispatch Board
          </button>
        }
      />

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search shipment ID, tracking #, customer, or city..."
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mr-1">
            <Filter className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filters:</span>
          </div>

          <select
            aria-label="Filter by shipment status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as ShipmentStatus | 'all');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="booking_created">Booking Created</option>
            <option value="confirmed">Confirmed</option>
            <option value="assigned">Assigned</option>
            <option value="picked_up">Picked Up</option>
            <option value="in_transit">In Transit</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="delayed">Delayed</option>
            <option value="failed_delivery">Failed Delivery</option>
            <option value="returned_to_sender">Returned to Sender</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by shipment type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as BookingType | 'all');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="courier">Courier</option>
            <option value="freight_broker">Freight Broker</option>
            <option value="freight_forwarder">Freight Forwarder</option>
          </select>

          <input
            type="date"
            aria-label="Filter by estimated delivery date"
            value={etaDateFilter}
            onChange={(e) => {
              setEtaDateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
          />

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        keyExtractor={(s) => s.id}
        onRowClick={(s) => navigate(`/shipments/${s.id}`)}
        page={page}
        pageSize={PAGE_SIZE}
        totalItems={filteredShipments.length}
        onPageChange={setPage}
        emptyTitle="No matching shipments"
        emptyDescription="No shipments match your current search or filter criteria."
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear Filters
            </button>
          ) : undefined
        }
      />
    </div>
  );
};

