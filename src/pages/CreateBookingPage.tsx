import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Anchor,
  Briefcase,
  CheckCircle2,
  Package,
  Truck,
} from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PHILIPPINE_HUBS } from '../data/mockLogisticsData';
import { PageHeader } from '../components/ui/PageHeader';
import type { BookingType, ServiceLevel } from '../types/logistics';
import { calculateEstimatedRate } from '../utils/rateCalculator';
import { formatPHP } from '../utils/formatters';

const BOOKING_TYPES: Array<{
  id: BookingType;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}> = [
  {
    id: 'courier',
    label: 'Courier',
    subtitle: 'Parcels, documents & last-mile rider delivery',
    icon: Package,
    badge: 'Primary',
  },
  {
    id: 'freight_broker',
    label: 'Freight Broker',
    subtitle: 'Carrier allocation, quotes & broker margin',
    icon: Briefcase,
  },
  {
    id: 'freight_forwarder',
    label: 'Freight Forwarder',
    subtitle: 'Sea/Air cargo, containers & port milestones',
    icon: Anchor,
  },
];

export const CreateBookingPage: React.FC = () => {
  const { state, createBooking } = useLogistics();
  const navigate = useNavigate();

  const [bookingType, setBookingType] = useState<BookingType>('courier');
  const [customerId, setCustomerId] = useState<string>(state.customers[0]?.id ?? '');
  const [serviceLevel, setServiceLevel] = useState<ServiceLevel>('express');
  const [pickupDate, setPickupDate] = useState<string>(
    () => new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );

  // Sender & Recipient
  const defaultCustomer = state.customers[0];
  const [senderName, setSenderName] = useState(defaultCustomer?.contactPerson ?? '');
  const [senderCompany, setSenderCompany] = useState(defaultCustomer?.name ?? '');
  const [senderPhone, setSenderPhone] = useState(defaultCustomer?.phone ?? '');
  const [senderAddress, setSenderAddress] = useState(defaultCustomer?.address ?? '');
  const [senderCity, setSenderCity] = useState(defaultCustomer?.city ?? 'Makati');

  const [recipientName, setRecipientName] = useState('');
  const [recipientCompany, setRecipientCompany] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientCity, setRecipientCity] = useState('Cebu');

  // Courier-specific state
  const [courierShipmentType, setCourierShipmentType] = useState<
    'parcel' | 'document' | 'fragile' | 'bulky'
  >('parcel');
  const [packageQty, setPackageQty] = useState<number>(1);
  const [weightKg, setWeightKg] = useState<number>(2.5);
  const [lengthCm, setLengthCm] = useState<number>(30);
  const [widthCm, setWidthCm] = useState<number>(20);
  const [heightCm, setHeightCm] = useState<number>(15);
  const [codAmount, setCodAmount] = useState<number>(0);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Freight Broker-specific state
  const [cargoDescription, setCargoDescription] = useState('');
  const [preferredCarrier, setPreferredCarrier] = useState('2GO Freight Trucking');
  const [quotedRate, setQuotedRate] = useState<number>(28000);
  const [carrierCost, setCarrierCost] = useState<number>(23000);

  // Freight Forwarder-specific state
  const [cargoMode, setCargoMode] = useState<'sea_fcl' | 'sea_lcl' | 'air_freight'>('sea_fcl');
  const [containerOrAwbNo, setContainerOrAwbNo] = useState('');
  const [vesselOrFlight, setVesselOrFlight] = useState('');
  const [cbm, setCbm] = useState<number>(12);
  const [portOfOrigin, setPortOfOrigin] = useState('Manila North Harbor');
  const [portOfDestination, setPortOfDestination] = useState('Cebu International Port');

  const [discount, setDiscount] = useState<number>(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeServices = state.services.filter((s) => s.active);
  const activeZoneCities = new Set(
    state.zones.filter((z) => z.active).flatMap((z) => z.hubCities)
  );
  const availableHubs = PHILIPPINE_HUBS.filter(
    (h) => activeZoneCities.size === 0 || activeZoneCities.has(h.city)
  );

  const handleCustomerChange = (id: string) => {
    setCustomerId(id);
    const found = state.customers.find((c) => c.id === id);
    if (found) {
      setSenderName(found.contactPerson);
      setSenderCompany(found.accountType === 'business' ? found.name : '');
      setSenderPhone(found.phone);
      setSenderAddress(found.address);
      setSenderCity(found.city);
    }
  };

  const getRegionForCity = (city: string) =>
    PHILIPPINE_HUBS.find((h) => h.city === city)?.region ?? 'Philippines';

  const selectedCustomer = state.customers.find((c) => c.id === customerId);

  const rateBreakdown = useMemo(() => {
    return calculateEstimatedRate({
      bookingType,
      serviceLevel,
      originCity: senderCity,
      destinationCity: recipientCity,
      weightKg,
      packageQty,
      dimensionsCm: { length: lengthCm, width: widthCm, height: heightCm },
      isFragile: bookingType === 'courier' && courierShipmentType === 'fragile',
      codAmount: bookingType === 'courier' ? codAmount : 0,
      brokerQuotedRate: bookingType === 'freight_broker' ? quotedRate : undefined,
      forwarderCbm: bookingType === 'freight_forwarder' ? cbm : undefined,
      customerDiscountPercent: selectedCustomer?.defaultDiscountPercent,
      discount,
    });
  }, [
    bookingType,
    serviceLevel,
    senderCity,
    recipientCity,
    weightKg,
    packageQty,
    lengthCm,
    widthCm,
    heightCm,
    courierShipmentType,
    codAmount,
    quotedRate,
    cbm,
    selectedCustomer?.defaultDiscountPercent,
    discount,
  ]);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!senderName.trim()) nextErrors.senderName = 'Sender name is required.';
    if (!senderPhone.trim()) nextErrors.senderPhone = 'Sender phone is required.';
    if (!senderAddress.trim()) nextErrors.senderAddress = 'Pickup address is required.';
    if (!recipientName.trim()) nextErrors.recipientName = 'Recipient name is required.';
    if (!recipientPhone.trim()) nextErrors.recipientPhone = 'Recipient phone is required.';
    if (!recipientAddress.trim()) nextErrors.recipientAddress = 'Delivery address is required.';
    if (!pickupDate) nextErrors.pickupDate = 'Pickup date is required.';
    if (weightKg <= 0) nextErrors.weightKg = 'Weight must be greater than 0 kg.';

    if (bookingType === 'courier' && packageQty < 1) {
      nextErrors.packageQty = 'Package quantity must be at least 1.';
    }
    if (bookingType === 'freight_broker') {
      if (!cargoDescription.trim()) nextErrors.cargoDescription = 'Cargo description is required.';
      if (quotedRate <= 0) nextErrors.quotedRate = 'Quoted rate must be greater than 0.';
    }
    if (bookingType === 'freight_forwarder') {
      if (!containerOrAwbNo.trim()) {
        nextErrors.containerOrAwbNo = 'Container / BL / AWB number is required.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (confirmImmediately: boolean) => {
    if (!validate()) return;

    const result = createBooking({
      confirmImmediately,
      booking: {
        bookingType,
        customerId,
        pickupDate,
        serviceLevel,
        sender: {
          name: senderName.trim(),
          company: senderCompany.trim() || undefined,
          phone: senderPhone.trim(),
          address: senderAddress.trim(),
          city: senderCity,
          region: getRegionForCity(senderCity),
        },
        recipient: {
          name: recipientName.trim(),
          company: recipientCompany.trim() || undefined,
          phone: recipientPhone.trim(),
          address: recipientAddress.trim(),
          city: recipientCity,
          region: getRegionForCity(recipientCity),
        },
        courierDetails:
          bookingType === 'courier'
            ? {
                shipmentType: courierShipmentType,
                packageQty,
                weightKg,
                dimensionsCm: { length: lengthCm, width: widthCm, height: heightCm },
                codAmount: codAmount > 0 ? codAmount : undefined,
                specialInstructions: specialInstructions.trim() || undefined,
              }
            : undefined,
        brokerDetails:
          bookingType === 'freight_broker'
            ? {
                cargoDescription: cargoDescription.trim(),
                weightKg,
                preferredCarrier,
                quotedRate,
                carrierCost,
                commissionAmount: Math.max(0, quotedRate - carrierCost),
              }
            : undefined,
        forwarderDetails:
          bookingType === 'freight_forwarder'
            ? {
                cargoMode,
                containerOrAwbNo: containerOrAwbNo.trim(),
                vesselOrFlight: vesselOrFlight.trim() || 'TBD',
                weightKg,
                cbm,
                portOfOrigin,
                portOfDestination,
              }
            : undefined,
        rateBreakdown,
      },
    });

    navigate(`/bookings/${result.bookingId}`);
  };

  const inputClass = (err?: string) =>
    `w-full rounded-md border px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${
      err
        ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500'
        : 'border-slate-200 bg-white focus:border-blue-500 focus:ring-blue-500'
    }`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Booking"
        description="Select a booking type to configure pickup, cargo details, and estimated shipping rates."
        backTo={{ label: 'Back to Bookings', to: '/bookings' }}
      />

      {/* Step 1: Guided Booking Type Selector */}
      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          1. Select Booking Type
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {BOOKING_TYPES.map((type) => {
            const Icon = type.icon;
            const selected = bookingType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  setBookingType(type.id);
                  setErrors({});
                }}
                className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-all ${
                  selected
                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div
                  className={`rounded-md p-2 ${
                    selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{type.label}</span>
                    {type.badge && (
                      <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                        {type.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{type.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Guided Form + Sticky Rate Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Customer & Service */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">2. Account & Service Schedule</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Customer Account
                </label>
                <select
                  value={customerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  className={inputClass()}
                >
                  {state.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Delivery Service
                </label>
                <select
                  value={serviceLevel}
                  onChange={(e) => setServiceLevel(e.target.value as ServiceLevel)}
                  className={inputClass()}
                >
                  {activeServices.map((srv) => (
                    <option key={srv.id} value={srv.code}>
                      {srv.name} ({srv.estimatedRange})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className={inputClass(errors.pickupDate)}
                />
                {errors.pickupDate && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.pickupDate}</p>
                )}
              </div>
            </div>
          </section>

          {/* Sender & Recipient */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
            <h2 className="text-sm font-semibold text-slate-900">
              3. Sender & Recipient Details
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Sender */}
              <div className="space-y-3 rounded-md border border-slate-100 bg-slate-50/50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Pickup / Sender
                </p>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Marisol Villanueva"
                    className={inputClass(errors.senderName)}
                  />
                  {errors.senderName && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.senderName}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Phone *
                    </label>
                    <input
                      type="text"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="+63 917 555 0100"
                      className={inputClass(errors.senderPhone)}
                    />
                    {errors.senderPhone && (
                      <p className="mt-1 text-[11px] text-rose-600">{errors.senderPhone}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Origin Hub *
                    </label>
                    <select
                      value={senderCity}
                      onChange={(e) => setSenderCity(e.target.value)}
                      className={inputClass()}
                    >
                      {availableHubs.map((h) => (
                        <option key={h.city} value={h.city}>
                          {h.city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Pickup Street Address *
                  </label>
                  <input
                    type="text"
                    value={senderAddress}
                    onChange={(e) => setSenderAddress(e.target.value)}
                    placeholder="Building, street, barangay"
                    className={inputClass(errors.senderAddress)}
                  />
                  {errors.senderAddress && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.senderAddress}</p>
                  )}
                </div>
              </div>

              {/* Recipient */}
              <div className="space-y-3 rounded-md border border-slate-100 bg-slate-50/50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Delivery / Recipient
                </p>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Recipient Name *
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Katrina Lim"
                    className={inputClass(errors.recipientName)}
                  />
                  {errors.recipientName && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.recipientName}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Company (optional)
                  </label>
                  <input
                    type="text"
                    value={recipientCompany}
                    onChange={(e) => setRecipientCompany(e.target.value)}
                    placeholder="e.g. Cebu City Flagship Store"
                    className={inputClass()}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Phone *
                    </label>
                    <input
                      type="text"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="+63 917 555 0332"
                      className={inputClass(errors.recipientPhone)}
                    />
                    {errors.recipientPhone && (
                      <p className="mt-1 text-[11px] text-rose-600">{errors.recipientPhone}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Destination Hub *
                    </label>
                    <select
                      value={recipientCity}
                      onChange={(e) => setRecipientCity(e.target.value)}
                      className={inputClass()}
                    >
                      {availableHubs.map((h) => (
                        <option key={h.city} value={h.city}>
                          {h.city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Delivery Street Address *
                  </label>
                  <input
                    type="text"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    placeholder="Building, street, barangay"
                    className={inputClass(errors.recipientAddress)}
                  />
                  {errors.recipientAddress && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.recipientAddress}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Conditional Step 4: Mode-Specific Fields */}
          {bookingType === 'courier' && (
            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  4. Courier Package Specifications
                </h2>
                <span className="text-[11px] text-slate-500">
                  Volumetric weight auto-applied if higher than actual kg
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Shipment Type
                  </label>
                  <select
                    value={courierShipmentType}
                    onChange={(e) =>
                      setCourierShipmentType(
                        e.target.value as 'parcel' | 'document' | 'fragile' | 'bulky'
                      )
                    }
                    className={inputClass()}
                  >
                    <option value="parcel">Standard Parcel</option>
                    <option value="document">Document / Pouch</option>
                    <option value="fragile">Fragile (+₱150 handling)</option>
                    <option value="bulky">Bulky Box</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Package Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={packageQty}
                    onChange={(e) => setPackageQty(Number(e.target.value))}
                    className={inputClass(errors.packageQty)}
                  />
                  {errors.packageQty && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.packageQty}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Total Weight (kg) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={0.1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className={inputClass(errors.weightKg)}
                  />
                  {errors.weightKg && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.weightKg}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Length (cm)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={lengthCm}
                    onChange={(e) => setLengthCm(Number(e.target.value))}
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Width (cm)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={widthCm}
                    onChange={(e) => setWidthCm(Number(e.target.value))}
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    COD Amount (₱, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={codAmount}
                    onChange={(e) => setCodAmount(Number(e.target.value))}
                    className={inputClass()}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Rider Instructions (optional)
                </label>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="e.g. Call recipient 15 mins prior to arrival, gate pass required"
                  className={inputClass()}
                />
              </div>
            </section>
          )}

          {bookingType === 'freight_broker' && (
            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">
                4. Freight Broker Cargo & Carrier Quote
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Cargo Description *
                  </label>
                  <input
                    type="text"
                    value={cargoDescription}
                    onChange={(e) => setCargoDescription(e.target.value)}
                    placeholder="e.g. 6 pallets of packaged retail goods"
                    className={inputClass(errors.cargoDescription)}
                  />
                  {errors.cargoDescription && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.cargoDescription}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Preferred 3PL / Carrier
                  </label>
                  <input
                    type="text"
                    value={preferredCarrier}
                    onChange={(e) => setPreferredCarrier(e.target.value)}
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Cargo Weight (kg) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className={inputClass(errors.weightKg)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Customer Quoted Rate (₱) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quotedRate}
                    onChange={(e) => setQuotedRate(Number(e.target.value))}
                    className={inputClass(errors.quotedRate)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Carrier Cost (₱)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={carrierCost}
                    onChange={(e) => setCarrierCost(Number(e.target.value))}
                    className={inputClass()}
                  />
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                    Estimated Broker Margin: {formatPHP(Math.max(0, quotedRate - carrierCost))}
                  </p>
                </div>
              </div>
            </section>
          )}

          {bookingType === 'freight_forwarder' && (
            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">
                4. Freight Forwarding Container & Port Details
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Transport Mode
                  </label>
                  <select
                    value={cargoMode}
                    onChange={(e) =>
                      setCargoMode(e.target.value as 'sea_fcl' | 'sea_lcl' | 'air_freight')
                    }
                    className={inputClass()}
                  >
                    <option value="sea_fcl">Sea Freight (FCL)</option>
                    <option value="sea_lcl">Sea Freight (LCL)</option>
                    <option value="air_freight">Air Freight</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Container / BL / AWB # *
                  </label>
                  <input
                    type="text"
                    value={containerOrAwbNo}
                    onChange={(e) => setContainerOrAwbNo(e.target.value)}
                    placeholder="e.g. APLU-4092817"
                    className={inputClass(errors.containerOrAwbNo)}
                  />
                  {errors.containerOrAwbNo && (
                    <p className="mt-1 text-[11px] text-rose-600">{errors.containerOrAwbNo}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Vessel / Flight
                  </label>
                  <input
                    type="text"
                    value={vesselOrFlight}
                    onChange={(e) => setVesselOrFlight(e.target.value)}
                    placeholder="e.g. MV Cebu Navigator"
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Gross Weight (kg)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className={inputClass(errors.weightKg)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Volume (CBM)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step="0.5"
                    value={cbm}
                    onChange={(e) => setCbm(Number(e.target.value))}
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Origin → Dest Port
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={portOfOrigin}
                      onChange={(e) => setPortOfOrigin(e.target.value)}
                      className={inputClass()}
                    />
                    <input
                      type="text"
                      value={portOfDestination}
                      onChange={(e) => setPortOfDestination(e.target.value)}
                      className={inputClass()}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky Rate Summary Panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Rate Summary</h2>
                <p className="text-[11px] text-slate-500">
                  {senderCity} → {recipientCity}
                </p>
              </div>
              <Truck className="h-4 w-4 text-slate-400" />
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <dt>Base Service Rate</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(rateBreakdown.baseRate)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Weight Charge</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(rateBreakdown.weightCharge)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Inter-Hub / Zone Fee</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(rateBreakdown.zoneFee)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Additional Charges</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatPHP(rateBreakdown.additionalCharges)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-1 text-slate-600">
                <dt>Discount (₱)</dt>
                <dd>
                  <input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                    className="w-24 rounded border border-slate-200 px-2 py-1 text-right font-mono text-xs tabular-nums text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </dd>
              </div>
            </dl>

            <div className="border-t border-slate-200 pt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Estimated Total
                </span>
                <span className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {formatPHP(rateBreakdown.totalAmount)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Configurable billing rules apply upon invoice generation.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => handleSubmit(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-md bg-navy-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-navy-800 transition-colors"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Create & Confirm Booking
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                className="flex w-full items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Save as Pending
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
