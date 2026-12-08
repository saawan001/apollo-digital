import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, Plus, Search, X } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { Booking, BookingStatus, BookingType, ServiceLevel } from '../types/logistics';
import { formatDate, formatPHP, formatServiceLevel } from '../utils/formatters';

const PAGE_SIZE = 6;

export const BookingsListPage: React.FC = () => {
  const { state, confirmBooking } = useLogistics();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<BookingType | 'all'>('all');
  const [serviceFilter, setServiceFilter] = useState<ServiceLevel | 'all'>('all');
  const [page, setPage] = useState(1);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (typeFilter !== 'all' && b.bookingType !== typeFilter) return false;
      if (serviceFilter !== 'all' && b.serviceLevel !== serviceFilter) return false;
      if (!q) return true;
      return (
        b.bookingRef.toLowerCase().includes(q) ||
        b.trackingNumber.toLowerCase().includes(q) ||
        b.sender.name.toLowerCase().includes(q) ||
        b.recipient.name.toLowerCase().includes(q) ||
        b.sender.city.toLowerCase().includes(q) ||
        b.recipient.city.toLowerCase().includes(q)
      );
    });
  }, [state.bookings, search, statusFilter, typeFilter, serviceFilter]);

  const paginatedBookings = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
  }, [filteredBookings, page]);

  const hasActiveFilters =
    search !== '' || statusFilter !== 'all' || typeFilter !== 'all' || serviceFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setServiceFilter('all');
    setPage(1);
    if (searchParams.has('q')) {
      setSearchParams({});
    }
  };

  const columns: Column<Booking>[] = [
    {
      key: 'ref',
      header: 'Booking / Tracking',
      render: (b) => (
        <div>
          <span className="font-mono text-xs font-semibold text-slate-900 block">
            {b.bookingRef}
          </span>
          <span className="font-mono text-[11px] text-slate-500">{b.trackingNumber}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (b) => <StatusBadge status={b.bookingType} />,
    },
    {
      key: 'route',
      header: 'Sender → Recipient',
      render: (b) => (
        <div>
          <p className="text-xs font-medium text-slate-900">
            {b.sender.city} → {b.recipient.city}
          </p>
          <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
            {b.sender.company || b.sender.name} to {b.recipient.company || b.recipient.name}
          </p>
        </div>
      ),
    },
    {
      key: 'service',
      header: 'Service & Pickup',
      render: (b) => (
        <div>
          <p className="text-xs font-medium text-slate-800">{formatServiceLevel(b.serviceLevel)}</p>
          <p className="text-[11px] text-slate-500">{formatDate(b.pickupDate)}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Total Rate',
      align: 'right',
      render: (b) => (
        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
          {formatPHP(b.rateBreakdown.totalAmount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => <StatusBadge status={b.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (b) => (
        <div
          className="flex items-center justify-end gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {b.status === 'pending' && (
            <button
              type="button"
              onClick={() => confirmBooking(b.id)}
              className="rounded border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
            >
              Confirm
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(`/bookings/${b.id}`)}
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
        title="Bookings"
        description="Manage pickup requests, confirm bookings into shipments, and review rate breakdowns."
        actions={
          <button
            type="button"
            onClick={() => navigate('/bookings/new')}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Booking
          </button>
        }
      />

      {/* Filter & Search Bar */}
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
            placeholder="Search booking ref, tracking #, sender, recipient, or city..."
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mr-1">
            <Filter className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filters:</span>
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as BookingStatus | 'all');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by booking type"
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

          <select
            aria-label="Filter by service level"
            value={serviceFilter}
            onChange={(e) => {
              setServiceFilter(e.target.value as ServiceLevel | 'all');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Services</option>
            <option value="same_day">Same-Day Express</option>
            <option value="express">Next-Day Express</option>
            <option value="standard">Standard Domestic</option>
            <option value="economy">Economy</option>
          </select>

          {hasActiveFilters && (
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

      {/* Bookings Table */}
      <DataTable
        columns={columns}
        data={paginatedBookings}
        keyExtractor={(b) => b.id}
        onRowClick={(b) => navigate(`/bookings/${b.id}`)}
        page={page}
        pageSize={PAGE_SIZE}
        totalItems={filteredBookings.length}
        onPageChange={setPage}
        emptyTitle="No matching bookings"
        emptyDescription="No bookings match your current search or filter selection."
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/bookings/new')}
              className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              Create First Booking
            </button>
          )
        }
      />
    </div>
  );
};

