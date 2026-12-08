import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Info,
  MapPin,
  Navigation,
  Search,
  Truck,
} from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Timeline } from '../components/ui/Timeline';
import { ProofOfDeliveryCard } from '../components/shipments/ProofOfDeliveryCard';
import { formatDate } from '../utils/formatters';
import { SHIPMENT_STATUS_LABELS } from '../utils/shipmentTransitions';

export const LiveTrackingPage: React.FC = () => {
  const { state } = useLogistics();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? state.shipments[0]?.trackingNumber ?? '';
  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setInputQuery(q);
      setSubmittedQuery(q);
    }
  }, [searchParams]);

  const trimmed = submittedQuery.trim().toLowerCase();
  const shipment = trimmed
    ? state.shipments.find(
        (s) =>
          s.trackingNumber.toLowerCase() === trimmed ||
          s.id.toLowerCase() === trimmed
      )
    : undefined;

  const booking = shipment
    ? state.bookings.find((b) => b.id === shipment.bookingId)
    : undefined;
  const driver =
    shipment?.assignedDriverId
      ? state.drivers.find((d) => d.id === shipment.assignedDriverId)
      : undefined;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = inputQuery.trim();
    setSubmittedQuery(q);
    if (q) {
      setSearchParams({ q });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Tracking"
        description="Search by tracking number or shipment ID to inspect milestones, route status, and delivery proof."
      />

      {/* Tracking Search Box */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Enter tracking number (e.g. APL-TRK-8841201) or shipment ID (e.g. shp-1)"
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800 transition-colors"
          >
            Track Shipment
          </button>
        </form>

        {/* Quick Sample Tracking Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-slate-500">Sample tracking numbers:</span>
          {state.shipments.slice(0, 5).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setInputQuery(s.trackingNumber);
                setSubmittedQuery(s.trackingNumber);
                setSearchParams({ q: s.trackingNumber });
              }}
              className={`rounded border px-2 py-0.5 font-mono transition-colors ${
                shipment?.id === s.id
                  ? 'border-blue-300 bg-blue-50 text-blue-700 font-semibold'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s.trackingNumber}
            </button>
          ))}
        </div>
      </div>

      {/* Not Found / Invalid State */}
      {submittedQuery.trim() !== '' && !shipment && (
        <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
          <h2 className="mt-2.5 text-sm font-semibold text-slate-900">
            Tracking Number Not Found
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            No shipment matched <span className="font-mono font-semibold">{submittedQuery}</span>.
            Verify the tracking number or shipment ID and try again.
          </p>
        </div>
      )}

      {/* Tracking Result */}
      {shipment && (
        <div className="space-y-6">
          {/* Sample Data Notice */}
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-100/70 px-4 py-2.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <p>
              <strong className="text-slate-800">Sample Tracking Data:</strong> Route hubs, current
              location, and estimated delivery time are static sample data for demonstration. Live
              GPS and external telematics integrations are not connected.
            </p>
          </div>

          {/* Summary Header Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-mono text-lg font-semibold text-slate-900">
                    {shipment.trackingNumber}
                  </h2>
                  <StatusBadge status={shipment.status} size="md" />
                  <StatusBadge status={shipment.bookingType} size="md" />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Shipment ID: <span className="font-mono">{shipment.id.toUpperCase()}</span>
                  {booking && (
                    <>
                      {' '}
                      • Booking:{' '}
                      <Link
                        to={`/bookings/${booking.id}`}
                        className="font-mono text-blue-600 hover:underline"
                      >
                        {booking.bookingRef}
                      </Link>
                    </>
                  )}
                </p>
              </div>
              <Link
                to={`/shipments/${shipment.id}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 self-start"
              >
                Manage Shipment
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-slate-500">Origin</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{shipment.originCity}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Destination</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{shipment.destinationCity}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Sample Location</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {shipment.sampleCurrentLocation}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Sample Est. Delivery</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatDate(shipment.estimatedDeliveryDate)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left 2 cols: Static Route Visualization + Timeline */}
            <div className="space-y-6 lg:col-span-2">
              {/* Static Route Visualization */}
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Navigation className="h-4 w-4 text-blue-600" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Route Overview (Sample Data)
                    </h3>
                  </div>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Static Route Preview
                  </span>
                </div>

                <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-white">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Origin Hub
                        </p>
                        <p className="text-xs font-semibold text-slate-900">
                          {shipment.originCity}
                        </p>
                      </div>
                    </div>

                    <div className="hidden flex-1 items-center px-3 sm:flex">
                      <div className="h-0.5 flex-1 bg-blue-300" />
                      <div className="mx-2 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-800 whitespace-nowrap">
                        {shipment.sampleCurrentLocation}
                      </div>
                      <div className="h-0.5 flex-1 border-t-2 border-dashed border-slate-300" />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          shipment.status === 'delivered'
                            ? 'bg-emerald-600 text-white'
                            : 'border-2 border-slate-300 bg-white text-slate-500'
                        }`}
                      >
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Destination Hub
                        </p>
                        <p className="text-xs font-semibold text-slate-900">
                          {shipment.destinationCity}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Milestone Timeline */}
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-semibold text-slate-900 mb-4">
                  Shipment Milestones & Status Timeline
                </h3>
                <Timeline
                  items={shipment.history.map((h) => ({
                    id: h.id,
                    title: SHIPMENT_STATUS_LABELS[h.status],
                    timestamp: h.timestamp,
                    description: h.note,
                    location: h.location,
                    actor: h.actor,
                  }))}
                />
              </div>
            </div>

            {/* Right col: Driver & Proof of Delivery */}
            <div className="space-y-6">
              <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-slate-500" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    Assigned Driver / Rider
                  </h3>
                </div>
                {driver ? (
                  <div className="rounded-md bg-slate-50 p-3 text-xs space-y-1">
                    <p className="font-semibold text-slate-900">{driver.name}</p>
                    <p className="text-slate-600">
                      {driver.vehicleType} •{' '}
                      <span className="font-mono">{driver.plateNumber}</span>
                    </p>
                    <p className="font-mono text-slate-500">{driver.phone}</p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Driver assignment pending at origin hub.
                  </p>
                )}
              </div>

              <ProofOfDeliveryCard pod={shipment.proofOfDelivery} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

