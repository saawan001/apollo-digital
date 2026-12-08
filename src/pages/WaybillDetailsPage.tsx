import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Printer, Save } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatDate, formatPHP, formatServiceLevel } from '../utils/formatters';

export const WaybillDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, updateWaybill } = useLogistics();

  const waybill = state.waybills.find((w) => w.id === id);
  const [notes, setNotes] = useState(waybill?.notes ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNotes(waybill?.notes ?? '');
  }, [waybill?.id, waybill?.notes]);

  if (!waybill) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Waybill not found</h2>
        <button
          type="button"
          onClick={() => navigate('/shipments')}
          className="mt-4 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white"
        >
          Back to Shipments
        </button>
      </div>
    );
  }

  const shipment = state.shipments.find((s) => s.id === waybill.shipmentId);
  const booking = state.bookings.find((b) => b.id === waybill.bookingId);
  const invoice = shipment ? state.invoices.find((i) => i.shipmentId === shipment.id) : undefined;

  const handleSaveNotes = () => {
    updateWaybill(waybill.id, notes);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title={waybill.waybillNo}
          description={`Issued ${formatDate(waybill.issuedAt)} • Linked to ${shipment?.trackingNumber ?? waybill.shipmentId}`}
          backTo={
            shipment
              ? { label: 'Back to Shipment', to: `/shipments/${shipment.id}` }
              : { label: 'Back to Shipments', to: '/shipments' }
          }
          badge={shipment ? <StatusBadge status={shipment.status} size="md" /> : undefined}
          actions={
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Waybill
            </button>
          }
        />
      </div>

      {/* Printable Waybill Sheet */}
      <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-base font-bold text-slate-900">Apollos Digital Logistics</p>
            <p className="mt-1 text-xs text-slate-500">Domestic Waybill & Dispatch Document</p>
          </div>
          <div className="sm:text-right">
            <p className="font-mono text-lg font-bold text-slate-900">{waybill.waybillNo}</p>
            <p className="text-xs text-slate-500">
              Tracking:{' '}
              <span className="font-mono font-semibold text-slate-800">
                {shipment?.trackingNumber}
              </span>
            </p>
            <p className="text-xs text-slate-500">
              Booking Ref:{' '}
              <span className="font-mono">{booking?.bookingRef}</span>
            </p>
          </div>
        </div>

        {/* Sender & Recipient */}
        {booking && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 text-xs">
            <div className="rounded-md border border-slate-200 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Shipper / Sender
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">{booking.sender.name}</p>
              {booking.sender.company && (
                <p className="font-medium text-slate-700">{booking.sender.company}</p>
              )}
              <p className="mt-1 text-slate-600">{booking.sender.address}</p>
              <p className="text-slate-600">
                {booking.sender.city}, {booking.sender.region}
              </p>
              <p className="mt-2 font-mono text-slate-500">{booking.sender.phone}</p>
            </div>

            <div className="rounded-md border border-slate-200 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Consignee / Recipient
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {booking.recipient.name}
              </p>
              {booking.recipient.company && (
                <p className="font-medium text-slate-700">{booking.recipient.company}</p>
              )}
              <p className="mt-1 text-slate-600">{booking.recipient.address}</p>
              <p className="text-slate-600">
                {booking.recipient.city}, {booking.recipient.region}
              </p>
              <p className="mt-2 font-mono text-slate-500">{booking.recipient.phone}</p>
            </div>
          </div>
        )}

        {/* Shipment Specs & Charges */}
        {booking && (
          <div className="rounded-md border border-slate-200 bg-slate-50/60 p-4">
            <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-slate-500">Service Level</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {formatServiceLevel(booking.serviceLevel)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Weight / Qty</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                  {booking.courierDetails
                    ? `${booking.courierDetails.weightKg} kg • ${booking.courierDetails.packageQty} pkg`
                    : booking.brokerDetails
                      ? `${booking.brokerDetails.weightKg} kg`
                      : booking.forwarderDetails
                        ? `${booking.forwarderDetails.weightKg} kg • ${booking.forwarderDetails.cbm} CBM`
                        : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Dimensions</dt>
                <dd className="mt-0.5 font-mono text-slate-900">
                  {booking.courierDetails
                    ? `${booking.courierDetails.dimensionsCm.length}×${booking.courierDetails.dimensionsCm.width}×${booking.courierDetails.dimensionsCm.height} cm`
                    : 'N/A'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Total Freight Charge</dt>
                <dd className="mt-0.5 font-mono font-bold text-slate-900 tabular-nums">
                  {formatPHP(booking.rateBreakdown.totalAmount)}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Linked Records */}
        <div className="no-print flex flex-wrap items-center gap-4 text-xs text-slate-600">
          {shipment && (
            <Link to={`/shipments/${shipment.id}`} className="text-blue-600 hover:underline">
              View Shipment ({shipment.trackingNumber}) →
            </Link>
          )}
          {invoice && (
            <Link to={`/billing/invoices/${invoice.id}`} className="text-blue-600 hover:underline">
              View Invoice ({invoice.invoiceNo}) →
            </Link>
          )}
        </div>

        {/* Handling Notes */}
        <div className="border-t border-slate-200 pt-4">
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Waybill Handling Notes
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add dispatch or customs handling remarks..."
              className="flex-1 rounded-md border border-slate-200 px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={handleSaveNotes}
              className="no-print inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Save className="h-3.5 w-3.5" />
              {savedNotice ? 'Saved' : 'Save Note'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

