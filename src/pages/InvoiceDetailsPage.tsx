import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, FileText, Printer } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import type { PaymentRecord } from '../types/logistics';
import { formatDate, formatPHP } from '../utils/formatters';

export const InvoiceDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, recordPayment } = useLogistics();

  const invoice = state.invoices.find((i) => i.id === id);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<PaymentRecord['method']>('Bank Transfer');
  const [payRef, setPayRef] = useState('');
  const [payNote, setPayNote] = useState('');

  if (!invoice) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Invoice not found</h2>
        <button
          type="button"
          onClick={() => navigate('/billing')}
          className="mt-4 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white"
        >
          Back to Billing
        </button>
      </div>
    );
  }

  const customer = state.customers.find((c) => c.id === invoice.customerId);
  const shipment = state.shipments.find((s) => s.id === invoice.shipmentId);
  const waybill = shipment ? state.waybills.find((w) => w.shipmentId === shipment.id) : undefined;
  const remainingBalance = Math.max(0, invoice.amount - invoice.paidAmount);
  const isPaid = invoice.status === 'paid' || remainingBalance === 0;

  const handleMarkAsPaid = () => {
    if (remainingBalance <= 0) return;
    recordPayment(
      invoice.id,
      remainingBalance,
      'Bank Transfer',
      `FULL-${Date.now().toString().slice(-6)}`,
      'Marked as paid in full'
    );
  };

  const handleRecordPartial = () => {
    if (payAmount <= 0 || payAmount > remainingBalance || !payRef.trim()) return;
    recordPayment(invoice.id, payAmount, payMethod, payRef.trim(), payNote.trim() || undefined);
    setPaymentModalOpen(false);
    setPayRef('');
    setPayNote('');
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title={invoice.invoiceNo}
          description={`Issued ${formatDate(invoice.issuedAt)} • Due ${formatDate(invoice.dueDate)}`}
          backTo={{ label: 'Back to Billing', to: '/billing' }}
          badge={<StatusBadge status={invoice.status} size="md" />}
          actions={
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>

              {!isPaid && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setPayAmount(Math.round(remainingBalance / 2));
                      setPayRef('');
                      setPaymentModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    Record Partial Payment
                  </button>
                  <button
                    type="button"
                    onClick={handleMarkAsPaid}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark as Paid
                  </button>
                </>
              )}
            </>
          }
        />
      </div>

      {/* Printable Invoice Document */}
      <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        {/* Document Header */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:justify-between">
          <div>
            <p className="text-base font-bold text-slate-900">
              {state.companySettings.companyName}
            </p>
            <p className="mt-1 text-xs text-slate-500">{state.companySettings.address}</p>
            <p className="text-xs text-slate-500">{state.companySettings.email}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Billing Invoice
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900">
              {invoice.invoiceNo}
            </p>
            <p className="text-xs text-slate-500">
              Issued: <span className="font-mono">{formatDate(invoice.issuedAt)}</span> • Due:{' '}
              <span className="font-mono">{formatDate(invoice.dueDate)}</span>
            </p>
          </div>
        </div>

        {/* Bill To & Linked References */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 text-xs">
          <div>
            <p className="font-semibold uppercase tracking-wider text-slate-400 text-[11px]">
              Bill To
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {customer?.name ?? 'Unknown Customer'}
            </p>
            <p className="text-slate-600">{customer?.contactPerson}</p>
            <p className="text-slate-600">
              {customer?.address}, {customer?.city}
            </p>
            <p className="mt-1 font-mono text-slate-500">{customer?.email}</p>
          </div>

          <div className="sm:text-right space-y-1.5">
            <p className="font-semibold uppercase tracking-wider text-slate-400 text-[11px]">
              Shipment & Document References
            </p>
            <p className="text-slate-700">
              Shipment:{' '}
              {shipment ? (
                <Link
                  to={`/shipments/${shipment.id}`}
                  className="font-mono font-semibold text-blue-600 hover:underline"
                >
                  {shipment.trackingNumber}
                </Link>
              ) : (
                invoice.shipmentId
              )}
            </p>
            <p className="text-slate-700">
              Waybill:{' '}
              {waybill ? (
                <Link
                  to={`/billing/waybills/${waybill.id}`}
                  className="font-mono font-semibold text-blue-600 hover:underline"
                >
                  <FileText className="mr-1 inline h-3 w-3" />
                  {waybill.waybillNo}
                </Link>
              ) : (
                'Not issued'
              )}
            </p>
            {shipment && (
              <p className="text-slate-500">
                Route: {shipment.originCity} → {shipment.destinationCity}
              </p>
            )}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-hidden rounded-md border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2.5">Description</th>
                <th className="px-4 py-2.5 text-right">Amount (PHP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(invoice.lineItems ?? [{ description: 'Freight & Shipping Charges', amount: invoice.amount }]).map(
                (item, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2.5 text-slate-800">{item.description}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-900">
                      {formatPHP(item.amount)}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex flex-col items-end space-y-1.5 text-xs">
          <div className="flex w-full max-w-xs justify-between text-slate-600">
            <span>Configurable Tax / Fee ({invoice.taxOrFeePercent ?? 0}%)</span>
            <span className="font-mono tabular-nums">
              {formatPHP(
                invoice.taxOrFeePercent
                  ? Math.round(
                      invoice.amount -
                        invoice.amount / (1 + invoice.taxOrFeePercent / 100)
                    )
                  : 0
              )}
            </span>
          </div>
          <div className="flex w-full max-w-xs justify-between text-sm font-semibold text-slate-900 border-t border-slate-200 pt-2">
            <span>Total Invoice Amount</span>
            <span className="font-mono tabular-nums">{formatPHP(invoice.amount)}</span>
          </div>
          <div className="flex w-full max-w-xs justify-between text-emerald-700">
            <span>Payments Received</span>
            <span className="font-mono tabular-nums">-{formatPHP(invoice.paidAmount)}</span>
          </div>
          <div className="flex w-full max-w-xs justify-between text-sm font-bold text-slate-900 border-t border-slate-200 pt-2">
            <span>Remaining Balance</span>
            <span className="font-mono tabular-nums">{formatPHP(remainingBalance)}</span>
          </div>
        </div>

        {/* Payment History */}
        <div className="border-t border-slate-200 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Payment History
          </h3>
          {invoice.payments.length === 0 ? (
            <p className="text-xs text-slate-500">No payments recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Method</th>
                    <th className="py-2 pr-4">Reference #</th>
                    <th className="py-2 pr-4">Note</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoice.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 pr-4 font-mono text-slate-600">{formatDate(p.paidAt)}</td>
                      <td className="py-2 pr-4 text-slate-800">{p.method}</td>
                      <td className="py-2 pr-4 font-mono text-slate-700">{p.referenceNo}</td>
                      <td className="py-2 pr-4 text-slate-500">{p.note ?? '—'}</td>
                      <td className="py-2 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                        {formatPHP(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Partial Payment Modal */}
      <Modal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Record Partial Payment"
        description={`Remaining balance on ${invoice.invoiceNo}: ${formatPHP(remainingBalance)}`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setPaymentModalOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={payAmount <= 0 || payAmount > remainingBalance || !payRef.trim()}
              onClick={handleRecordPartial}
              className="rounded-md bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-40"
            >
              Record Payment
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Payment Amount (₱) *</label>
            <input
              type="number"
              min={1}
              max={remainingBalance}
              value={payAmount}
              onChange={(e) => setPayAmount(Number(e.target.value))}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono"
            />
            {payAmount <= 0 && (
              <p className="mt-1 text-[11px] text-rose-600">
                Payment amount must be greater than ₱0.00.
              </p>
            )}
            {payAmount > remainingBalance && (
              <p className="mt-1 text-[11px] text-rose-600">
                Payment amount cannot exceed remaining balance of {formatPHP(remainingBalance)}.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Payment Method</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentRecord['method'])}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="GCash / QRPh">GCash / QRPh</option>
              <option value="Check">Check</option>
              <option value="Cash">Cash</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Reference Number *</label>
            <input
              type="text"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="e.g. BPI-992014"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Note (optional)</label>
            <input
              type="text"
              value={payNote}
              onChange={(e) => setPayNote(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

