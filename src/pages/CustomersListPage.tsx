import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Filter, Plus, Search, X } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PHILIPPINE_HUBS } from '../data/mockLogisticsData';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import type { Customer } from '../types/logistics';
import { formatPHP } from '../utils/formatters';

const PAGE_SIZE = 7;

export const CustomersListPage: React.FC = () => {
  const { state, createCustomer, updateCustomer } = useLogistics();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'business' | 'individual'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);

  // Create / Edit Customer Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<'business' | 'individual'>('business');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Makati');
  const [address, setAddress] = useState('');
  const [billingCycle, setBillingCycle] = useState<'per_shipment' | 'monthly'>('monthly');
  const [creditTermsDays, setCreditTermsDays] = useState(30);
  const [defaultDiscountPercent, setDefaultDiscountPercent] = useState(0);
  const [formError, setFormError] = useState('');

  const getShipmentCount = (customerId: string) =>
    state.shipments.filter((s) => s.customerId === customerId).length;

  const getOutstandingBalance = (customerId: string) =>
    state.invoices
      .filter((i) => i.customerId === customerId)
      .reduce((sum, i) => sum + Math.max(0, i.amount - i.paidAmount), 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.customers.filter((c) => {
      if (typeFilter !== 'all' && c.accountType !== typeFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.contactPerson.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [state.customers, search, typeFilter, statusFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const openCreateModal = () => {
    setEditingCustomer(null);
    setName('');
    setAccountType('business');
    setStatus('active');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setCity('Makati');
    setAddress('');
    setBillingCycle('monthly');
    setCreditTermsDays(30);
    setDefaultDiscountPercent(0);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setName(c.name);
    setAccountType(c.accountType);
    setStatus(c.status);
    setContactPerson(c.contactPerson);
    setEmail(c.email);
    setPhone(c.phone);
    setCity(c.city);
    setAddress(c.address);
    setBillingCycle(c.billingCycle);
    setCreditTermsDays(c.creditTermsDays);
    setDefaultDiscountPercent(c.defaultDiscountPercent ?? 0);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim() || !contactPerson.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please fill in all required customer fields.');
      return;
    }

    const payload = {
      name: name.trim(),
      accountType,
      status,
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city,
      address: address.trim(),
      billingCycle,
      creditTermsDays: billingCycle === 'monthly' ? creditTermsDays : 0,
      defaultDiscountPercent: defaultDiscountPercent > 0 ? defaultDiscountPercent : undefined,
    };

    if (editingCustomer) {
      updateCustomer({ ...editingCustomer, ...payload });
    } else {
      createCustomer(payload);
    }
    setModalOpen(false);
  };

  const hasFilters = search !== '' || typeFilter !== 'all' || statusFilter !== 'all';

  const columns: Column<Customer>[] = [
    {
      key: 'id',
      header: 'Customer',
      render: (c) => (
        <div>
          <span className="block text-xs font-semibold text-slate-900">{c.name}</span>
          <span className="font-mono text-[11px] text-slate-400 uppercase">{c.id}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (c) => (
        <span className="inline-flex rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
          {c.accountType}
        </span>
      ),
    },
    {
      key: 'contact',
      header: 'Contact & Email',
      render: (c) => (
        <div>
          <span className="block text-xs font-medium text-slate-800">{c.contactPerson}</span>
          <span className="block text-[11px] text-slate-500">{c.email}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (c) => <span className="font-mono text-xs text-slate-600">{c.phone}</span>,
    },
    {
      key: 'shipments',
      header: 'Shipments',
      align: 'right',
      render: (c) => (
        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
          {getShipmentCount(c.id)}
        </span>
      ),
    },
    {
      key: 'balance',
      header: 'Outstanding',
      align: 'right',
      render: (c) => {
        const bal = getOutstandingBalance(c.id);
        return (
          <span
            className={`font-mono text-xs font-semibold tabular-nums ${
              bal > 0 ? 'text-amber-700' : 'text-slate-600'
            }`}
          >
            {formatPHP(bal)}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (c) => (
        <div
          className="flex items-center justify-end gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => openEditModal(c)}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <Edit2 className="h-3 w-3" />
            Edit
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        description="Manage business and individual accounts, contract terms, and outstanding balances."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" />
            New Customer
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
            placeholder="Search customer ID, name, contact, email, or city..."
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mr-1">
            <Filter className="h-3.5 w-3.5" />
          </div>
          <select
            aria-label="Filter by customer type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'all' | 'business' | 'individual');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="all">All Types</option>
            <option value="business">Business</option>
            <option value="individual">Individual</option>
          </select>

          <select
            aria-label="Filter by customer status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
              setPage(1);
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setStatusFilter('all');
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
        keyExtractor={(c) => c.id}
        onRowClick={(c) => navigate(`/customers/${c.id}`)}
        page={page}
        pageSize={PAGE_SIZE}
        totalItems={filtered.length}
        onPageChange={setPage}
        emptyTitle="No customers found"
        emptyDescription="Try adjusting your search or filter criteria."
      />

      {/* Create / Edit Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? `Edit ${editingCustomer.name}` : 'Create Customer'}
        description="Maintain fictional Philippine customer account details and billing terms."
        maxWidthClass="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-md bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              {editingCustomer ? 'Save Changes' : 'Create Customer'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {formError && (
            <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Customer / Company Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Luzon Logistics Trading Inc."
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Account Type
              </label>
              <select
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as 'business' | 'individual')}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs"
              >
                <option value="business">Business</option>
                <option value="individual">Individual</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Contact Person *
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@company.example.ph"
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Phone *</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+63 917 555 0199"
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">City / Hub</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs"
              >
                {PHILIPPINE_HUBS.map((h) => (
                  <option key={h.city} value={h.city}>
                    {h.city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Billing Cycle
              </label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value as 'per_shipment' | 'monthly')}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs"
              >
                <option value="monthly">Monthly Statement</option>
                <option value="per_shipment">Per Shipment</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">Address *</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Credit Terms (Days)
              </label>
              <input
                type="number"
                min={0}
                value={creditTermsDays}
                onChange={(e) => setCreditTermsDays(Number(e.target.value))}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Contract Discount (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={defaultDiscountPercent}
                onChange={(e) => setDefaultDiscountPercent(Number(e.target.value))}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

