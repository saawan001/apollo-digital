import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileSpreadsheet, Filter, Plus, Search, X } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import type { Invoice, InvoiceStatus } from '../types/logistics';
import { formatDate, formatPHP } from '../utils/formatters';

const PAGE_SIZE = 7;

export const BillingListPage: React.FC = () => {
  const { state, generateInvoice } = useLogistics();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');
  const [issuedDateFilter, setIssuedDateFilter] = useState('');
  const [page, setPage] = useState(1);

  // Generate Invoice for Unbilled Shipment Modal
  const [genOpen, setGenOpen] = useState(false);
  const [selectedShipmentId, setSelectedShipmentId] = useState('');

  const unbilledShipments = useMemo(
    () =>
      state.shipments.filter(
        (s) =>
          s.status !== 'cancelled' &&
          !state.invoices.some((i) => i.shipmentId === s.id)
      ),
    [state.shipments, state.invoices]
  );

  const getCustomerName = (customerId: string) =>
    state.customers.find((c) => c.id === customerId)?.name ?? 'Unknown';

  const getTrackingNumber = (shipmentId: string) =>
    state.shipments.find((s) => s.id === shipmentId)?.trackingNumber ?? shipmentId;

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (issuedDateFilter && inv.issuedAt !== issuedDateFilter) return false;
      if (!q) return true;
      const cust = getCustomerName(inv.customerId).toLowerCase();
      const trk = getTrackingNumber(inv.shipmentId).toLowerCase();
      return (
        inv.invoiceNo.toLowerCase().includes(q) ||
        cust.includes(q) ||
        trk.includes(q)
      );
    });
  }, [state.invoices, state.customers, state.shipments, search, statusFilter, issuedDateFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredInvoices.slice(start, start + PAGE_SIZE);
  }, [filteredInvoices, page]);

  const handleCreateInvoice = () => {
    const shp = state.shipments.find((s) => s.id === selectedShipmentId);
    const bk = shp ? state.bookings.find((b) => b.id === shp.bookingId) : undefined;
    if (!shp || !bk) return;
    generateInvoice(shp.id, bk.id, shp.customerId, bk.rateBreakdown.totalAmount);
    setGenOpen(false);
    setSelectedShipmentId('');
  };

  const hasFilters = search !== '' || statusFilter !== 'all' || issuedDateFilter !== '';

  const columns: Column<Invoice>[] = [
    {
      key: 'invoiceNo',
      header: 'Invoice #',
      render: (inv) => (
        <span className="font-mono text-xs font-semibold text-slate-900">
          {inv.invoiceNo}
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (inv) => (
        <span className="block text-xs font-medium text-slate-900 truncate max-w-[190px]">
          {getCustomerName(inv.customerId)}
        </span>
      ),
    },
    {
      key: 'shipment',
      header: 'Shipment Ref',
      render: (inv) => (
        <span className="font-mono text-xs text-slate-600">
          {getTrackingNumber(inv.shipmentId)}
        </span>
      ),
    },
    {
      key: 'dates',
      header: 'Issued / Due',
      render: (inv) => (
        <div className="text-xs">
          <span className="block font-mono text-slate-700">{formatDate(inv.issuedAt)}</span>
          <span className="block font-mono text-[11px] text-slate-400">
            Due {formatDate(inv.dueDate)}
          </span>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Total / Balance',
      align: 'right',
      render: (inv) => {
        const balance = Math.max(0, inv.amount - inv.paidAmount);
        return (
          <div>
            <span className="block font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {formatPHP(inv.amount)}
            </span>
            {balance > 0 && balance < inv.amount && (
              <span className="block font-mono text-[11px] text-amber-700 tabular-nums">
                Bal: {formatPHP(balance)}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (inv) => <StatusBadge status={inv.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (inv) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/billing/invoices/${inv.id}`);
          }}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Billing & Invoices"
        description="Manage shipment invoices, record full or partial payments, and generate monthly customer statements."
        actions={
          <>
            <Link
              to="/billing/statements"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Monthly Statements
            </Link>
            <button
              type="button"
              disabled={unbilledShipments.length === 0}
              onClick={() => {
                setSelectedShipmentId(unbilledShipments[0]?.id ?? '');
                setGenOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              Generate Invoice
            </button>
          </>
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
            placeholder="Search invoice #, customer, or tracking #..."
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-400 mr-1" />
          <select
            aria-label="Filter by invoice status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as InvoiceStatus | 'all');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="partially_paid">Partially Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="overdue">Overdue</option>
          </select>

          <input
            type="date"
            aria-label="Filter by invoice date"
            value={issuedDateFilter}
            onChange={(e) => {
              setIssuedDateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          />

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setIssuedDateFilter('');
                setPage(1);
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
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
        keyExtractor={(inv) => inv.id}
        onRowClick={(inv) => navigate(`/billing/invoices/${inv.id}`)}
        page={page}
        pageSize={PAGE_SIZE}
        totalItems={filteredInvoices.length}
        onPageChange={setPage}
        emptyTitle="No invoices found"
        emptyDescription="No invoices match your current search or filter criteria."
      />

      {/* Generate Invoice Modal */}
      <Modal
        open={genOpen}
        onClose={() => setGenOpen(false)}
        title="Generate Shipment Invoice"
        description="Select a confirmed shipment without an existing invoice."
        footer={
          <>
            <button
              type="button"
              onClick={() => setGenOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedShipmentId}
              onClick={handleCreateInvoice}
              className="rounded-md bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-40"
            >
              Create Invoice
            </button>
          </>
        }
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Eligible Shipment
          </label>
          <select
            value={selectedShipmentId}
            onChange={(e) => setSelectedShipmentId(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs"
          >
            {unbilledShipments.map((s) => {
              const bk = state.bookings.find((b) => b.id === s.bookingId);
              return (
                <option key={s.id} value={s.id}>
                  {s.trackingNumber} — {getCustomerName(s.customerId)} (
                  {bk ? formatPHP(bk.rateBreakdown.totalAmount) : '₱0.00'})
                </option>
              );
            })}
          </select>
        </div>
      </Modal>
    </div>
  );
};

