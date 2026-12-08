import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  FileText,
  Package,
  Receipt,
  XCircle,
} from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Timeline } from '../components/ui/Timeline';
import { Modal } from '../components/ui/Modal';
import { formatDate, formatPHP, formatServiceLevel } from '../utils/formatters';

export const BookingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    state,
    confirmBooking,
    rescheduleBooking,
    cancelBooking,
    generateWaybill,
    generateInvoice,
  } = useLogistics();

  const booking = state.bookings.find((b) => b.id === id);

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [newPickupDate, setNewPickupDate] = useState(booking?.pickupDate ?? '');
  const [rescheduleNote, setRescheduleNote] = useState('');

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  if (!booking) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Booking not found</h2>
        <p className="mt-1 text-xs text-slate-500">
          The requested booking reference does not exist or was removed.
        </p>
        <button
          type="button"
          onClick={() => navigate('/bookings')}
          className="mt-4 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
        >
          Return to Bookings
        </button>
      </div>
    );
  }

  const customer = state.customers.find((c) => c.id === booking.customerId);
  const linkedShipment = state.shipments.find(
    (s) => s.id === booking.shipmentId || s.bookingId === booking.id
  );
  const linkedWaybill = linkedShipment
    ? state.waybills.find((w) => w.shipmentId === linkedShipment.id)
    : undefined;
  const linkedInvoice = linkedShipment
    ? state.invoices.find((i) => i.shipmentId === linkedShipment.id)
    : undefined;
  const assignedDriver = linkedShipment?.assignedDriverId
    ? state.drivers.find((d) => d.id === linkedShipment.assignedDriverId)
    : undefined;

  const handleRescheduleSubmit = () => {
    if (!newPickupDate) return;
    rescheduleBooking(booking.id, newPickupDate, rescheduleNote.trim() || undefined);
    setRescheduleOpen(false);
    setRescheduleNote('');
  };

  const handleCancelSubmit = () => {
    cancelBooking(booking.id, cancelReason.trim() || 'Cancelled by operations');
    setCancelOpen(false);
    setCancelReason('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={booking.bookingRef}
        description={`Tracking # ${booking.trackingNumber} • ${formatServiceLevel(booking.serviceLevel)}`}
        backTo={{ label: 'Back to Bookings', to: '/bookings' }}
        badge={
          <div className="flex items-center gap-2">
            <StatusBadge status={booking.bookingType} size="md" />
            <StatusBadge status={booking.status} size="md" />
          </div>
        }
        actions={
          booking.status !== 'cancelled' && (
            <>
              {booking.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => confirmBooking(booking.id)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirm Booking
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setNewPickupDate(booking.pickupDate);
                  setRescheduleOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Calendar className="h-3.5 w-3.5" />
                Reschedule
              </button>
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                Cancel
              </button>
            </>
          )
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns */}
        <div className="space-y-6 lg:col-span-2">
          {/* Sender & Recipient */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Pickup / Sender
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {booking.sender.name}
              </p>
              {booking.sender.company && (
                <p className="text-xs font-medium text-slate-700">{booking.sender.company}</p>
              )}
              <p className="mt-1 text-xs text-slate-600">{booking.sender.address}</p>
              <p className="text-xs text-slate-600">
                {booking.sender.city}, {booking.sender.region}
              </p>
              <p className="mt-2 font-mono text-xs text-slate-500">{booking.sender.phone}</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Delivery / Recipient
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {booking.recipient.name}
              </p>
              {booking.recipient.company && (
                <p className="text-xs font-medium text-slate-700">{booking.recipient.company}</p>
              )}
              <p className="mt-1 text-xs text-slate-600">{booking.recipient.address}</p>
              <p className="text-xs text-slate-600">
                {booking.recipient.city}, {booking.recipient.region}
              </p>
              <p className="mt-2 font-mono text-xs text-slate-500">{booking.recipient.phone}</p>
            </div>
          </div>

          {/* Mode-Specific Cargo / Package Details */}
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Shipment & Cargo Specifications
            </h2>

            {booking.bookingType === 'courier' && booking.courierDetails && (
              <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-slate-500">Shipment Type</dt>
                  <dd className="mt-0.5 font-medium capitalize text-slate-900">
                    {booking.courierDetails.shipmentType}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Quantity</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                    {booking.courierDetails.packageQty} pkg(s)
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Weight</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                    {booking.courierDetails.weightKg} kg
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Dimensions (L×W×H)</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                    {booking.courierDetails.dimensionsCm.length}×
                    {booking.courierDetails.dimensionsCm.width}×
                    {booking.courierDetails.dimensionsCm.height} cm
                  </dd>
                </div>
                {booking.courierDetails.codAmount && (
                  <div>
                    <dt className="text-slate-500">COD Collection</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-amber-700 tabular-nums">
                      {formatPHP(booking.courierDetails.codAmount)}
                    </dd>
                  </div>
                )}
                {booking.courierDetails.specialInstructions && (
                  <div className="col-span-2 sm:col-span-3">
                    <dt className="text-slate-500">Special Instructions</dt>
                    <dd className="mt-0.5 text-slate-800">
                      {booking.courierDetails.specialInstructions}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {booking.bookingType === 'freight_broker' && booking.brokerDetails && (
              <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-slate-500">Cargo Description</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {booking.brokerDetails.cargoDescription}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Carrier</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {booking.brokerDetails.preferredCarrier}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Weight</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900">
                    {booking.brokerDetails.weightKg} kg
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Broker Margin</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-emerald-700">
                    {formatPHP(booking.brokerDetails.commissionAmount)}
                  </dd>
                </div>
              </dl>
            )}

            {booking.bookingType === 'freight_forwarder' && booking.forwarderDetails && (
              <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-slate-500">Container / BL / AWB</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                    {booking.forwarderDetails.containerOrAwbNo}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Vessel / Flight</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {booking.forwarderDetails.vesselOrFlight}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Weight / Volume</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900">
                    {booking.forwarderDetails.weightKg} kg • {booking.forwarderDetails.cbm} CBM
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500">Port Routing</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {booking.forwarderDetails.portOfOrigin} →{' '}
                    {booking.forwarderDetails.portOfDestination}
                  </dd>
                </div>
              </dl>
            )}
          </div>

          {/* Booking History Timeline */}
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Booking History</h2>
            <Timeline
              items={booking.history.map((h) => ({
                id: h.id,
                title: h.action,
                timestamp: h.timestamp,
                description: h.note,
                actor: h.actor,
              }))}
            />
          </div>
        </div>

        {/* Right Column: Linked Shipment, Billing & Rate Breakdown */}
        <div className="space-y-6">
          {/* Linked Shipment & Documents */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-900">Linked Shipment</h2>
              </div>
              {linkedShipment && <StatusBadge status={linkedShipment.status} />}
            </div>

            {linkedShipment ? (
              <div className="space-y-3 text-xs">
                <div className="rounded-md bg-slate-50 p-3 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tracking #</span>
                    <button
                      type="button"
                      onClick={() => navigate(`/shipments/${linkedShipment.id}`)}
                      className="font-mono font-semibold text-blue-600 hover:underline"
                    >
                      {linkedShipment.trackingNumber}
                    </button>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sample Location</span>
                    <span className="font-medium text-slate-800 text-right">
                      {linkedShipment.sampleCurrentLocation}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Estimated Delivery</span>
                    <span className="font-mono text-slate-800">
                      {formatDate(linkedShipment.estimatedDeliveryDate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Assigned Driver</span>
                    <span className="font-medium text-slate-800">
                      {assignedDriver ? `${assignedDriver.name} (${assignedDriver.plateNumber})` : 'Pending Dispatch'}
                    </span>
                  </div>
                </div>

                {/* Connected Waybill & Invoice Actions */}
                <div className="space-y-2 pt-1">
                  {linkedWaybill ? (
                    <div className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        Waybill
                      </span>
                      <span className="font-mono font-semibold text-slate-900">
                        {linkedWaybill.waybillNo}
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => generateWaybill(linkedShipment.id, booking.id)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Generate Waybill
                    </button>
                  )}

                  {linkedInvoice ? (
                    <div className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <Receipt className="h-3.5 w-3.5 text-slate-400" />
                        Invoice {linkedInvoice.invoiceNo}
                      </span>
                      <StatusBadge status={linkedInvoice.status} />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        generateInvoice(
                          linkedShipment.id,
                          booking.id,
                          booking.customerId,
                          booking.rateBreakdown.totalAmount
                        )
                      }
                      className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Generate Invoice
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-slate-200 p-4 text-center">
                <p className="text-xs text-slate-600">
                  {booking.status === 'cancelled'
                    ? 'Booking was cancelled before shipment creation.'
                    : 'Confirm this booking to automatically create and link a trackable shipment.'}
                </p>
              </div>
            )}
          </div>

          {/* Account & Rate Breakdown */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Billing & Rate Breakdown</h2>
              <p className="text-xs text-slate-500">
                Account: {customer?.name ?? 'Walk-in'} ({customer?.billingCycle === 'monthly' ? 'Monthly Statement' : 'Per Shipment'})
              </p>
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <dt>Base Rate</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(booking.rateBreakdown.baseRate)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Weight Charge</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(booking.rateBreakdown.weightCharge)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Zone / Hub Fee</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(booking.rateBreakdown.zoneFee)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Additional Charges</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(booking.rateBreakdown.additionalCharges)}
                </dd>
              </div>
              {booking.rateBreakdown.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount</dt>
                  <dd className="font-mono tabular-nums">
                    -{formatPHP(booking.rateBreakdown.discount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-semibold text-slate-900">
                <dt>Total Amount</dt>
                <dd className="font-mono tabular-nums">
                  {formatPHP(booking.rateBreakdown.totalAmount)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Reschedule Modal */}
      <Modal
        open={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        title="Reschedule Pickup"
        description={`Update pickup schedule for ${booking.bookingRef}`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setRescheduleOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRescheduleSubmit}
              className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              Save New Date
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              New Pickup Date
            </label>
            <input
              type="date"
              value={newPickupDate}
              onChange={(e) => setNewPickupDate(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Reason / Note (optional)
            </label>
            <input
              type="text"
              value={rescheduleNote}
              onChange={(e) => setRescheduleNote(e.target.value)}
              placeholder="e.g. Customer requested afternoon pickup window"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>

      {/* Cancel Modal */}
      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Booking"
        description={`Are you sure you want to cancel ${booking.bookingRef}? Any linked shipment will also be marked cancelled.`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setCancelOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Keep Booking
            </button>
            <button
              type="button"
              onClick={handleCancelSubmit}
              className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              Confirm Cancellation
            </button>
          </>
        }
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Cancellation Reason
          </label>
          <input
            type="text"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="e.g. Duplicate booking or sender postponed"
            className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
          />
        </div>
      </Modal>
    </div>
  );
};

