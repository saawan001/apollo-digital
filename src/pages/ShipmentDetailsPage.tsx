import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  MapPin,
  Plus,
  Receipt,
  Truck,
  UserCheck,
} from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Timeline } from '../components/ui/Timeline';
import { Modal } from '../components/ui/Modal';
import { ProofOfDeliveryCard } from '../components/shipments/ProofOfDeliveryCard';
import type { ShipmentStatus } from '../types/logistics';
import { formatDate, formatPHP, formatServiceLevel } from '../utils/formatters';
import {
  CORE_LIFECYCLE_STEPS,
  getAllowedNextShipmentStatuses,
  isTerminalShipmentStatus,
  SHIPMENT_STATUS_LABELS,
} from '../utils/shipmentTransitions';

type TabKey = 'overview' | 'history' | 'pod';

export const ShipmentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    state,
    updateShipmentStatus,
    assignDriver,
    reassignDriver,
    addShipmentHistory,
    recordDeliveryConfirmation,
    recordDeliveryException,
    generateWaybill,
    generateInvoice,
  } = useLogistics();

  const shipment = state.shipments.find((s) => s.id === id);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  // Status Transition Modal
  const [transitionTarget, setTransitionTarget] = useState<ShipmentStatus | null>(null);
  const [transitionLocation, setTransitionLocation] = useState('');
  const [transitionNote, setTransitionNote] = useState('');

  // Exception Modal
  const [exceptionOpen, setExceptionOpen] = useState(false);
  const [exceptionStatus, setExceptionStatus] = useState<'delayed' | 'failed_delivery'>('delayed');
  const [exceptionLocation, setExceptionLocation] = useState('');
  const [exceptionReason, setExceptionReason] = useState('');

  // Driver Assignment Modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [assignNote, setAssignNote] = useState('');

  // POD Confirmation Modal
  const [podOpen, setPodOpen] = useState(false);
  const [podRecipient, setPodRecipient] = useState('');
  const [podNotes, setPodNotes] = useState('');

  // Add Milestone Modal
  const [milestoneOpen, setMilestoneOpen] = useState(false);
  const [milestoneLocation, setMilestoneLocation] = useState('');
  const [milestoneNote, setMilestoneNote] = useState('');

  if (!shipment) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Shipment not found</h2>
        <p className="mt-1 text-xs text-slate-500">
          The requested shipment ID does not exist or has been removed.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shipments')}
          className="mt-4 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
        >
          Back to Shipments
        </button>
      </div>
    );
  }

  const booking = state.bookings.find((b) => b.id === shipment.bookingId);
  const customer = state.customers.find((c) => c.id === shipment.customerId);
  const driver = shipment.assignedDriverId
    ? state.drivers.find((d) => d.id === shipment.assignedDriverId)
    : undefined;
  const waybill = state.waybills.find((w) => w.shipmentId === shipment.id);
  const invoice = state.invoices.find((i) => i.shipmentId === shipment.id);

  const allowedNext = getAllowedNextShipmentStatuses(shipment.status);
  const terminal = isTerminalShipmentStatus(shipment.status);
  const canDeliver = allowedNext.includes('delivered');
  const allowedExceptions = allowedNext.filter(
    (s): s is 'delayed' | 'failed_delivery' => s === 'delayed' || s === 'failed_delivery'
  );
  const standardNextSteps = allowedNext.filter(
    (s) => s !== 'delivered' && s !== 'delayed' && s !== 'failed_delivery'
  );

  const currentLifecycleIdx = CORE_LIFECYCLE_STEPS.indexOf(shipment.status);

  const handleOpenTransition = (next: ShipmentStatus) => {
    setTransitionTarget(next);
    setTransitionLocation(shipment.sampleCurrentLocation);
    setTransitionNote('');
  };

  const handleConfirmTransition = () => {
    if (!transitionTarget) return;
    updateShipmentStatus(
      shipment.id,
      transitionTarget,
      transitionLocation,
      transitionNote || undefined
    );
    setTransitionTarget(null);
  };

  const handleConfirmAssign = () => {
    if (!selectedDriverId) return;
    if (shipment.assignedDriverId) {
      reassignDriver(shipment.id, selectedDriverId, assignNote || undefined);
    } else {
      assignDriver(shipment.id, selectedDriverId, assignNote || undefined);
    }
    setAssignOpen(false);
    setAssignNote('');
  };

  const handleConfirmPod = () => {
    if (!podRecipient.trim()) return;
    const now = new Date();
    const formatted = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    recordDeliveryConfirmation(shipment.id, {
      recipientName: podRecipient.trim(),
      deliveredAt: formatted,
      notes: podNotes.trim() || undefined,
      sampleAttachmentLabel: 'Sample POD Record (No external file uploaded)',
    });
    setPodOpen(false);
    setPodRecipient('');
    setPodNotes('');
    setActiveTab('pod');
  };

  const handleConfirmException = () => {
    if (!exceptionReason.trim()) return;
    recordDeliveryException(
      shipment.id,
      exceptionStatus,
      exceptionReason.trim(),
      exceptionLocation || shipment.sampleCurrentLocation
    );
    setExceptionOpen(false);
    setExceptionReason('');
  };

  const handleAddMilestone = () => {
    if (!milestoneNote.trim()) return;
    addShipmentHistory(
      shipment.id,
      milestoneLocation || shipment.sampleCurrentLocation,
      milestoneNote.trim()
    );
    setMilestoneOpen(false);
    setMilestoneNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={shipment.trackingNumber}
        description={`Shipment ID: ${shipment.id.toUpperCase()} • ${shipment.originCity} → ${shipment.destinationCity}`}
        backTo={{ label: 'Back to Shipments', to: '/shipments' }}
        badge={
          <div className="flex items-center gap-2">
            <StatusBadge status={shipment.bookingType} size="md" />
            <StatusBadge status={shipment.status} size="md" />
          </div>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate(`/tracking?q=${encodeURIComponent(shipment.trackingNumber)}`)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <MapPin className="h-3.5 w-3.5" />
              Tracking View
            </button>

            {!terminal && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDriverId(shipment.assignedDriverId ?? '');
                    setAssignOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  setSavedNotice(true);
                  {shipment.assignedDriverId ? 'Reassign Driver' : 'Assign Driver'}
                </button>

                {allowedExceptions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setExceptionStatus(allowedExceptions[0]);
                      setExceptionLocation(shipment.sampleCurrentLocation);
                      setExceptionOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Report Exception
                  </button>
                )}

                {canDeliver && (
                  <button
                    type="button"
                    onClick={() => {
                      setPodRecipient(booking?.recipient.name ?? '');
                      setPodOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirm Delivery
                  </button>
                )}

                {standardNextSteps.map((nextStatus) => (
                  <button
                    key={nextStatus}
                    type="button"
                    onClick={() => handleOpenTransition(nextStatus)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium ${nextStatus === 'cancelled'
                        ? 'border border-rose-200 bg-white text-rose-600 hover:bg-rose-50'
                        : 'bg-navy-900 text-white hover:bg-navy-800'
                      }`}
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    Mark {SHIPMENT_STATUS_LABELS[nextStatus]}
                  </button>
                ))}
              </>
            )}
          </>
        }
      />

      {/* Exception Alert Banner */}
      {shipment.exceptionNote && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Active Exception ({SHIPMENT_STATUS_LABELS[shipment.status]})
            </p>
            <p className="mt-0.5 text-amber-800">{shipment.exceptionNote}</p>
          </div>
        </div>
      )}

      {/* Lifecycle Stepper */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Shipment Lifecycle
          </span>
          <span className="text-[11px] text-slate-500">
            Est. Delivery: <strong className="font-mono text-slate-800">{formatDate(shipment.estimatedDeliveryDate)}</strong>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {CORE_LIFECYCLE_STEPS.map((step, idx) => {
            const reached = currentLifecycleIdx >= idx;
            const isCurrent = shipment.status === step;
            return (
              <div
                key={step}
                className={`rounded-md border px-2.5 py-2 text-center transition-colors ${isCurrent
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                    : reached
                      ? 'border-emerald-200 bg-emerald-50/40 text-emerald-800'
                      : 'border-slate-200 bg-slate-50/60 text-slate-400'
                  }`}
              >
                <span className="block text-[10px] font-mono uppercase">Step {idx + 1}</span>
                <span className="mt-0.5 block text-xs font-medium truncate">
                  {SHIPMENT_STATUS_LABELS[step]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Structured Tabs */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex gap-6" aria-label="Shipment detail tabs">
          {(
            [
              { key: 'overview', label: 'Overview & Route' },
              { key: 'history', label: `History & Milestones (${shipment.history.length})` },
              { key: 'pod', label: 'Proof of Delivery' },
            ] as Array<{ key: TabKey; label: string }>
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 py-2.5 text-xs font-medium transition-colors ${activeTab === tab.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Addresses */}
            {booking && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Pickup Address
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
                    Delivery Address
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
            )}

            {/* Package / Cargo Summary */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900 mb-3">
                Package & Service Information
              </h2>
              <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-slate-500">Customer</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {customer?.name ?? 'Unknown'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Linked Booking</dt>
                  <dd className="mt-0.5">
                    {booking ? (
                      <Link
                        to={`/bookings/${booking.id}`}
                        className="font-mono font-semibold text-blue-600 hover:underline"
                      >
                        {booking.bookingRef}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Service Level</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {booking ? formatServiceLevel(booking.serviceLevel) : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Sample Location</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {shipment.sampleCurrentLocation}
                  </dd>
                </div>

                {booking?.courierDetails && (
                  <>
                    <div>
                      <dt className="text-slate-500">Parcel Type</dt>
                      <dd className="mt-0.5 capitalize font-medium text-slate-900">
                        {booking.courierDetails.shipmentType}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Quantity</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900">
                        {booking.courierDetails.packageQty} pkg(s)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Weight</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900">
                        {booking.courierDetails.weightKg} kg
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Dimensions</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900">
                        {booking.courierDetails.dimensionsCm.length}×
                        {booking.courierDetails.dimensionsCm.width}×
                        {booking.courierDetails.dimensionsCm.height} cm
                      </dd>
                    </div>
                  </>
                )}

                {booking?.brokerDetails && (
                  <>
                    <div className="col-span-2">
                      <dt className="text-slate-500">Cargo</dt>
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
                  </>
                )}

                {booking?.forwarderDetails && (
                  <>
                    <div>
                      <dt className="text-slate-500">Container / BL</dt>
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
                      <dt className="text-slate-500">Weight / CBM</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900">
                        {booking.forwarderDetails.weightKg} kg • {booking.forwarderDetails.cbm} CBM
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          </div>

          {/* Right Sidebar: Driver, Waybill & Invoice */}
          <div className="space-y-6">
            {/* Assigned Driver */}
            <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-slate-500" />
                  <h2 className="text-sm font-semibold text-slate-900">Assigned Driver</h2>
                </div>
                {!terminal && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDriverId(shipment.assignedDriverId ?? '');
                      setAssignOpen(true);
                    }}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    {driver ? 'Reassign' : 'Assign'}
                  </button>
                )}
              </div>

              {driver ? (
                <div className="rounded-md bg-slate-50 p-3 text-xs space-y-1.5">
                  <p className="font-semibold text-slate-900">{driver.name}</p>
                  <p className="text-slate-600">
                    {driver.vehicleType} • <span className="font-mono">{driver.plateNumber}</span>
                  </p>
                  <p className="font-mono text-slate-500">{driver.phone}</p>
                  <p className="text-[11px] text-slate-400">Hub: {driver.hubCity}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No driver assigned yet. Use Dispatch or Assign Driver to allocate a rider/vehicle.
                </p>
              )}
            </div>

            {/* Waybill & Invoice */}
            <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900">Documents & Billing</h2>

              {waybill ? (
                <Link
                  to={`/billing/waybills/${waybill.id}`}
                  className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50 transition-colors"
                >
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    Waybill
                  </span>
                  <span className="font-mono font-semibold text-blue-600">
                    {waybill.waybillNo} →
                  </span>
                </Link>
              ) : (
                booking && (
                  <button
                    type="button"
                    onClick={() => generateWaybill(shipment.id, booking.id)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Generate Waybill
                  </button>
                )
              )}

              {invoice ? (
                <Link
                  to={`/billing/invoices/${invoice.id}`}
                  className="block rounded border border-slate-200 px-3 py-2.5 text-xs space-y-1.5 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-medium text-blue-600">
                      <Receipt className="h-3.5 w-3.5 text-slate-400" />
                      {invoice.invoiceNo}
                    </span>
                    <StatusBadge status={invoice.status} />
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Amount</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatPHP(invoice.amount)}
                    </span>
                  </div>
                </Link>
              ) : (
                booking && (
                  <button
                    type="button"
                    onClick={() =>
                      generateInvoice(
                        shipment.id,
                        booking.id,
                        shipment.customerId,
                        booking.rateBreakdown.totalAmount
                      )
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    Generate Invoice
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-900">Shipment Status History</h2>
              {!terminal && (
                <button
                  type="button"
                  onClick={() => {
                    setMilestoneLocation(shipment.sampleCurrentLocation);
                    setMilestoneOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Milestone
                </button>
              )}
            </div>

            <Timeline
              items={shipment.history.map((h) => ({
                id: h.id,
                title:
                  h.previousStatus && h.newStatus && h.previousStatus !== h.newStatus
                    ? `${SHIPMENT_STATUS_LABELS[h.previousStatus]} → ${SHIPMENT_STATUS_LABELS[h.newStatus]}`
                    : SHIPMENT_STATUS_LABELS[h.status],
                timestamp: h.timestamp,
                description: h.note,
                location: h.location,
                actor: h.actor,
              }))}
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Assignment History</h2>
            {shipment.assignmentHistory && shipment.assignmentHistory.length > 0 ? (
              <Timeline
                items={shipment.assignmentHistory.map((a) => ({
                  id: a.id,
                  title: `${a.action === 'reassigned' ? 'Reassigned' : 'Assigned'} to ${a.driverName}`,
                  timestamp: a.assignedAt,
                  description: a.note,
                  actor: a.assignedBy,
                }))}
              />
            ) : (
              <p className="text-xs text-slate-500">No driver assignment events recorded yet.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'pod' && (
        <div className="max-w-2xl">
          <ProofOfDeliveryCard
            pod={shipment.proofOfDelivery}
            canRecord={canDeliver}
            onRecordClick={() => {
              setPodRecipient(booking?.recipient.name ?? '');
              setPodOpen(true);
            }}
          />
        </div>
      )}

      {/* Status Transition Modal */}
      <Modal
        open={Boolean(transitionTarget)}
        onClose={() => setTransitionTarget(null)}
        title={
          transitionTarget
            ? `Update Status to ${SHIPMENT_STATUS_LABELS[transitionTarget]}`
            : 'Update Status'
        }
        description={`Transition ${shipment.trackingNumber} from ${SHIPMENT_STATUS_LABELS[shipment.status]}.`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setTransitionTarget(null)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmTransition}
              className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              Confirm Status Update
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Current Hub / Location (Sample Data)
            </label>
            <input
              type="text"
              value={transitionLocation}
              onChange={(e) => setTransitionLocation(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Event Note (optional)
            </label>
            <input
              type="text"
              value={transitionNote}
              onChange={(e) => setTransitionNote(e.target.value)}
              placeholder="e.g. Departed sorting facility"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>

      {/* Driver Assignment Modal */}
      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={shipment.assignedDriverId ? 'Reassign Driver' : 'Assign Driver'}
        description={`Select a driver for ${shipment.trackingNumber} (${shipment.originCity} → ${shipment.destinationCity}).`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setAssignOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedDriverId || selectedDriverId === shipment.assignedDriverId}
              onClick={handleConfirmAssign}
              className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-40"
            >
              Confirm Assignment
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Select Driver</label>
            <select
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Choose driver...</option>
              {state.drivers.map((d) => {
                const activeCount = state.shipments.filter(
                  (s) => s.assignedDriverId === d.id && !isTerminalShipmentStatus(s.status)
                ).length;
                return (
                  <option
                    key={d.id}
                    value={d.id}
                    disabled={d.id === shipment.assignedDriverId}
                  >
                    {d.name} — {d.vehicleType} ({d.hubCity}) • {activeCount} active
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Dispatch Note (optional)
            </label>
            <input
              type="text"
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="e.g. Priority morning dispatch"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>

      {/* Delivery Confirmation / POD Modal */}
      <Modal
        open={podOpen}
        onClose={() => setPodOpen(false)}
        title="Confirm Delivery & Record POD"
        description={`Mark ${shipment.trackingNumber} as delivered with sample Proof of Delivery.`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setPodOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!podRecipient.trim()}
              onClick={handleConfirmPod}
              className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
            >
              Confirm Delivered
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Received By (Name) *
            </label>
            <input
              type="text"
              value={podRecipient}
              onChange={(e) => setPodRecipient(e.target.value)}
              placeholder="Recipient full name"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Delivery Notes (optional)
            </label>
            <input
              type="text"
              value={podNotes}
              onChange={(e) => setPodNotes(e.target.value)}
              placeholder="e.g. Left with lobby reception; ID verified"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>

      {/* Exception Modal */}
      <Modal
        open={exceptionOpen}
        onClose={() => setExceptionOpen(false)}
        title="Report Delivery Exception"
        description={`Record a delay or failed delivery attempt for ${shipment.trackingNumber}.`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setExceptionOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!exceptionReason.trim()}
              onClick={handleConfirmException}
              className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-40"
            >
              Record Exception
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Exception Type
            </label>
            <select
              value={exceptionStatus}
              onChange={(e) =>
                setExceptionStatus(e.target.value as 'delayed' | 'failed_delivery')
              }
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {allowedExceptions.map((ex) => (
                <option key={ex} value={ex}>
                  {SHIPMENT_STATUS_LABELS[ex]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Location (Sample Data)
            </label>
            <input
              type="text"
              value={exceptionLocation}
              onChange={(e) => setExceptionLocation(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Exception Reason *
            </label>
            <input
              type="text"
              value={exceptionReason}
              onChange={(e) => setExceptionReason(e.target.value)}
              placeholder="e.g. Consignee unavailable at delivery address"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>

      {/* Add Milestone Modal */}
      <Modal
        open={milestoneOpen}
        onClose={() => setMilestoneOpen(false)}
        title="Add Shipment Milestone"
        description="Record a scan or operational update without changing status."
        footer={
          <>
            <button
              type="button"
              onClick={() => setMilestoneOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!milestoneNote.trim()}
              onClick={handleAddMilestone}
              className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-40"
            >
              Add Event
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Hub / Location (Sample Data)
            </label>
            <input
              type="text"
              value={milestoneLocation}
              onChange={(e) => setMilestoneLocation(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Milestone Note *
            </label>
            <input
              type="text"
              value={milestoneNote}
              onChange={(e) => setMilestoneNote(e.target.value)}
              placeholder="e.g. Cleared regional sorting hub"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

