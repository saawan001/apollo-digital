import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Building2, FileText, Mail, MapPin, Phone, User } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatDate, formatPHP, formatServiceLevel } from '../utils/formatters';

type CustomerTab = 'overview' | 'bookings' | 'shipments' | 'invoices';

export const CustomerDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state } = useLogistics();
  const [activeTab, setActiveTab] = useState<CustomerTab>('overview');

  const customer = state.customers.find((c) => c.id === id);

  if (!customer) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Customer not found</h2>
        <button
          type="button"
          onClick={() => navigate('/customers')}
          className="mt-4 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white"
        >
          Back to Customers
        </button>
      </div>
    );
  }

  const bookings = state.bookings.filter((b) => b.customerId === customer.id);
  const shipments = state.shipments.filter((s) => s.customerId === customer.id);
  const invoices = state.invoices.filter((i) => i.customerId === customer.id);
  const customerRates = state.rates.filter((r) => r.customerId === customer.id);

  const totalBilled = invoices.reduce((sum, i) => sum + i.amount, 0);
  const totalPaid = invoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const outstandingBalance = Math.max(0, totalBilled - totalPaid);

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.name}
        description={`Customer ID: ${customer.id.toUpperCase()} • ${customer.accountType === 'business' ? 'Business Account' : 'Individual Account'}`}
        backTo={{ label: 'Back to Customers', to: '/customers' }}
        badge={<StatusBadge status={customer.status} size="md" />}
        actions={
          <Link
            to={`/billing/statements?customerId=${customer.id}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5" />
            Monthly Statement
          </Link>
        }
      />

      {/* Financial & Activity Summary Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Bookings</p>
          <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
            {bookings.length}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Shipments</p>
          <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
            {shipments.length}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Billed</p>
          <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
            {formatPHP(totalBilled)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Outstanding Balance</p>
          <p
            className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
              outstandingBalance > 0 ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {formatPHP(outstandingBalance)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex gap-6" aria-label="Customer profile tabs">
          {(
            [
              { key: 'overview', label: 'Overview & Rates' },
              { key: 'bookings', label: `Bookings (${bookings.length})` },
              { key: 'shipments', label: `Shipments (${shipments.length})` },
              { key: 'invoices', label: `Invoices (${invoices.length})` },
            ] as Array<{ key: CustomerTab; label: string }>
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`border-b-2 py-2.5 text-xs font-medium transition-colors ${
                activeTab === t.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Contact & Address</h2>
            <div className="space-y-2.5 text-xs text-slate-700">
              <p className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-slate-400" />
                <span>{customer.contactPerson}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span>{customer.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-mono">{customer.phone}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  {customer.address}, {customer.city}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  {customer.billingCycle === 'monthly'
                    ? `Monthly Statement (${customer.creditTermsDays}d terms)`
                    : 'Per-Shipment Billing'}
                </span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Customer-Specific Rate Information
              </h2>
              {customer.defaultDiscountPercent ? (
                <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-medium text-emerald-700">
                  {customer.defaultDiscountPercent}% Contract Discount
                </span>
              ) : (
                <span className="text-xs text-slate-400">Standard Public Tariff</span>
              )}
            </div>

            {customer.customerRateNote && (
              <p className="text-xs text-slate-600">{customer.customerRateNote}</p>
            )}

            {customerRates.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                      <th className="px-3 py-2">Rate Name</th>
                      <th className="px-3 py-2">Service</th>
                      <th className="px-3 py-2">Lane</th>
                      <th className="px-3 py-2 text-right">Base</th>
                      <th className="px-3 py-2 text-right">Discount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerRates.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 font-medium text-slate-900">{r.name}</td>
                        <td className="px-3 py-2 text-slate-600">
                          {formatServiceLevel(r.serviceLevel)}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {r.originZone} → {r.destinationZone}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {formatPHP(r.basePrice)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-emerald-700">
                          {r.discountPercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No custom lane overrides configured. Standard domestic rates apply.
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2.5">Booking Ref</th>
                <th className="px-4 py-2.5">Route</th>
                <th className="px-4 py-2.5">Pickup Date</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No bookings recorded for this customer.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => navigate(`/bookings/${b.id}`)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-blue-600">
                      {b.bookingRef}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {b.sender.city} → {b.recipient.city}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      {formatDate(b.pickupDate)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                      {formatPHP(b.rateBreakdown.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'shipments' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2.5">Tracking #</th>
                <th className="px-4 py-2.5">Route</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">ETA</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shipments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No shipments recorded for this customer.
                  </td>
                </tr>
              ) : (
                shipments.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/shipments/${s.id}`)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-blue-600">
                      {s.trackingNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {s.originCity} → {s.destinationCity}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.bookingType} />
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      {formatDate(s.estimatedDeliveryDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2.5">Invoice #</th>
                <th className="px-4 py-2.5">Issued</th>
                <th className="px-4 py-2.5">Due Date</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
                <th className="px-4 py-2.5 text-right">Balance</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No invoices issued for this customer.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => navigate(`/billing/invoices/${inv.id}`)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-blue-600">
                      {inv.invoiceNo}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      {formatDate(inv.issuedAt)}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      {formatDate(inv.dueDate)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                      {formatPHP(inv.amount)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-amber-700 tabular-nums">
                      {formatPHP(Math.max(0, inv.amount - inv.paidAmount))}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

