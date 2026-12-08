import React, { useMemo, useState } from 'react';
import { Calculator, Edit2, Plus, Search } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PHILIPPINE_HUBS } from '../data/mockLogisticsData';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import type { BookingType, ServiceLevel, ShippingRate } from '../types/logistics';
import { calculateEstimatedRate } from '../utils/rateCalculator';
import { formatDate, formatPHP, formatServiceLevel } from '../utils/formatters';

export const RatesPage: React.FC = () => {
  const { state, createRate, updateRate } = useLogistics();

  // Rate Table Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<BookingType | 'all'>('all');

  // Rate Calculator State
  const [calcOrigin, setCalcOrigin] = useState('Makati');
  const [calcDest, setCalcDest] = useState('Cebu');
  const [calcType, setCalcType] = useState<BookingType>('courier');
  const [calcService, setCalcService] = useState<ServiceLevel>('express');
  const [calcWeight, setCalcWeight] = useState(5);
  const [calcLength, setCalcLength] = useState(30);
  const [calcWidth, setCalcWidth] = useState(25);
  const [calcHeight, setCalcHeight] = useState(20);
  const [calcCustomerId, setCalcCustomerId] = useState('');

  // Create / Edit Rate Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<ShippingRate | null>(null);
  const [rName, setRName] = useState('');
  const [rType, setRType] = useState<BookingType>('courier');
  const [rService, setRService] = useState<ServiceLevel>('standard');
  const [rOriginZone, setROriginZone] = useState<ShippingRate['originZone']>('NCR');
  const [rDestZone, setRDestZone] = useState<ShippingRate['destinationZone']>('Visayas');
  const [rMinW, setRMinW] = useState(0.5);
  const [rMaxW, setRMaxW] = useState(50);
  const [rBase, setRBase] = useState(120);
  const [rPerKg, setRPerKg] = useState(45);
  const [rAdd, setRAdd] = useState(180);
  const [rDisc, setRDisc] = useState(0);
  const [rCustomerId, setRCustomerId] = useState('');
  const [rEffective, setREffective] = useState('2026-12-01');
  const [rActive, setRActive] = useState(true);

  const activeServices = state.services.filter((s) => s.active);
  const activeZoneGroups = Array.from(
    new Set(state.zones.filter((z) => z.active).map((z) => z.zoneGroup))
  );
  const selectedCalcCustomer = state.customers.find((c) => c.id === calcCustomerId);

  const calcResult = useMemo(() => {
    return calculateEstimatedRate({
      bookingType: calcType,
      serviceLevel: calcService,
      originCity: calcOrigin,
      destinationCity: calcDest,
      weightKg: calcWeight,
      dimensionsCm:
        calcType === 'courier'
          ? { length: calcLength, width: calcWidth, height: calcHeight }
          : undefined,
      customerDiscountPercent: selectedCalcCustomer?.defaultDiscountPercent,
    });
  }, [
    calcType,
    calcService,
    calcOrigin,
    calcDest,
    calcWeight,
    calcLength,
    calcWidth,
    calcHeight,
    selectedCalcCustomer,
  ]);

  const filteredRates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.rates.filter((r) => {
      if (typeFilter !== 'all' && r.bookingType !== typeFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.originZone.toLowerCase().includes(q) ||
        r.destinationZone.toLowerCase().includes(q)
      );
    });
  }, [state.rates, search, typeFilter]);

  const openCreateModal = () => {
    setEditingRate(null);
    setRName('');
    setRType('courier');
    setRService('standard');
    setROriginZone('NCR');
    setRDestZone('Visayas');
    setRMinW(0.5);
    setRMaxW(50);
    setRBase(120);
    setRPerKg(45);
    setRAdd(180);
    setRDisc(0);
    setRCustomerId('');
    setREffective(new Date().toISOString().split('T')[0]);
    setRActive(true);
    setModalOpen(true);
  };

  const openEditModal = (r: ShippingRate) => {
    setEditingRate(r);
    setRName(r.name);
    setRType(r.bookingType);
    setRService(r.serviceLevel);
    setROriginZone(r.originZone);
    setRDestZone(r.destinationZone);
    setRMinW(r.minWeightKg);
    setRMaxW(r.maxWeightKg);
    setRBase(r.basePrice);
    setRPerKg(r.perKgRate);
    setRAdd(r.additionalCharges);
    setRDisc(r.discountPercent);
    setRCustomerId(r.customerId ?? '');
    setREffective(r.effectiveDate);
    setRActive(r.active);
    setModalOpen(true);
  };

  const handleSaveRate = () => {
    if (!rName.trim()) return;
    const payload: Omit<ShippingRate, 'id'> = {
      name: rName.trim(),
      bookingType: rType,
      serviceLevel: rService,
      originZone: rOriginZone,
      destinationZone: rDestZone,
      minWeightKg: rMinW,
      maxWeightKg: rMaxW,
      basePrice: rBase,
      perKgRate: rPerKg,
      additionalCharges: rAdd,
      discountPercent: rDisc,
      customerId: rCustomerId || undefined,
      effectiveDate: rEffective,
      active: rActive,
    };

    if (editingRate) {
      updateRate({ ...editingRate, ...payload });
    } else {
      createRate(payload);
    }
    setModalOpen(false);
  };

  const getCustomerName = (id?: string) =>
    id ? state.customers.find((c) => c.id === id)?.name ?? 'Custom' : 'Standard Tariff';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rates & Services"
        description="Configure domestic zone/weight rate matrices, contract discounts, and estimate shipping charges."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Rate Rule
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 cols: Rate Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rate name or zone..."
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter rates by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as BookingType | 'all')}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="all">All Service Modes</option>
              <option value="courier">Courier</option>
              <option value="freight_broker">Freight Broker</option>
              <option value="freight_forwarder">Freight Forwarder</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-2.5">Rate Rule</th>
                    <th className="px-4 py-2.5">Zones & Weight</th>
                    <th className="px-4 py-2.5 text-right">Base / Kg</th>
                    <th className="px-4 py-2.5">Effective</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRates.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <span className="block font-semibold text-slate-900">{r.name}</span>
                        <span className="text-[11px] text-slate-500">
                          {formatServiceLevel(r.serviceLevel)} • {getCustomerName(r.customerId)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="block font-medium text-slate-800">
                          {r.originZone} → {r.destinationZone}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {r.minWeightKg}–{r.maxWeightKg} kg
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        <span className="block font-semibold text-slate-900">
                          {formatPHP(r.basePrice)}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          +{formatPHP(r.perKgRate)}/kg
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">
                        {formatDate(r.effectiveDate)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.active ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(r)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Edit2 className="h-3 w-3" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right col: Interactive Rate Calculator */}
        <div className="lg:col-span-1">
          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">Rate Calculator</h2>
              </div>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase text-slate-500">
                Sample Rates
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Origin Hub</label>
                  <select
                    value={calcOrigin}
                    onChange={(e) => setCalcOrigin(e.target.value)}
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
                  >
                    {PHILIPPINE_HUBS.map((h) => (
                      <option key={h.city} value={h.city}>
                        {h.city}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Destination Hub</label>
                  <select
                    value={calcDest}
                    onChange={(e) => setCalcDest(e.target.value)}
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
                  >
                    {PHILIPPINE_HUBS.map((h) => (
                      <option key={h.city} value={h.city}>
                        {h.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Shipment Type</label>
                  <select
                    value={calcType}
                    onChange={(e) => setCalcType(e.target.value as BookingType)}
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
                  >
                    <option value="courier">Courier</option>
                    <option value="freight_broker">Freight Broker</option>
                    <option value="freight_forwarder">Freight Forwarder</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Service</label>
                  <select
                    value={calcService}
                    onChange={(e) => setCalcService(e.target.value as ServiceLevel)}
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
                  >
                    <option value="same_day">Same-Day</option>
                    <option value="express">Express</option>
                    <option value="standard">Standard</option>
                    <option value="economy">Economy</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Customer Account (optional)
                </label>
                <select
                  value={calcCustomerId}
                  onChange={(e) => setCalcCustomerId(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
                >
                  <option value="">Standard Public Rate</option>
                  {state.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.defaultDiscountPercent ? ` (${c.defaultDiscountPercent}% off)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">Weight (kg)</label>
                <input
                  type="number"
                  min={0.5}
                  step="0.5"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(Math.max(0.5, Number(e.target.value)))}
                  className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 font-mono"
                />
              </div>

              {calcType === 'courier' && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-600">L (cm)</label>
                    <input
                      type="number"
                      min={1}
                      value={calcLength}
                      onChange={(e) => setCalcLength(Number(e.target.value))}
                      className="w-full rounded-md border border-slate-200 px-2 py-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-600">W (cm)</label>
                    <input
                      type="number"
                      min={1}
                      value={calcWidth}
                      onChange={(e) => setCalcWidth(Number(e.target.value))}
                      className="w-full rounded-md border border-slate-200 px-2 py-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-600">H (cm)</label>
                    <input
                      type="number"
                      min={1}
                      value={calcHeight}
                      onChange={(e) => setCalcHeight(Number(e.target.value))}
                      className="w-full rounded-md border border-slate-200 px-2 py-1 font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Base Rate</span>
                <span className="font-mono tabular-nums">{formatPHP(calcResult.baseRate)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Weight & Zone Charges</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(calcResult.weightCharge + calcResult.zoneFee + calcResult.additionalCharges)}
                </span>
              </div>
              {calcResult.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Customer Discount</span>
                  <span className="font-mono tabular-nums">-{formatPHP(calcResult.discount)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-slate-200 pt-2.5">
                <span className="font-semibold text-slate-700">Estimated Total</span>
                <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {formatPHP(calcResult.totalAmount)}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Sample rate estimate computed via centralized domestic tariff logic.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Rate Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRate ? `Edit ${editingRate.name}` : 'Create Rate Rule'}
        maxWidthClass="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveRate}
              className="rounded-md bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              {editingRate ? 'Save Rate' : 'Create Rate'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-medium text-slate-700">Rule Name *</label>
            <input
              type="text"
              value={rName}
              onChange={(e) => setRName(e.target.value)}
              placeholder="e.g. NCR → Davao Express Air"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Service Mode</label>
            <select
              value={rType}
              onChange={(e) => setRType(e.target.value as BookingType)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              <option value="courier">Courier</option>
              <option value="freight_broker">Freight Broker</option>
              <option value="freight_forwarder">Freight Forwarder</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Service Level</label>
            <select
              value={rService}
              onChange={(e) => setRService(e.target.value as ServiceLevel)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              {activeServices.map((srv) => (
                <option key={srv.id} value={srv.code}>
                  {srv.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Origin Zone</label>
            <select
              value={rOriginZone}
              onChange={(e) => setROriginZone(e.target.value as ShippingRate['originZone'])}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              {activeZoneGroups.map((zg) => (
                <option key={zg} value={zg}>
                  {zg}
                </option>
              ))}
              <option value="Any">Any</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Destination Zone</label>
            <select
              value={rDestZone}
              onChange={(e) => setRDestZone(e.target.value as ShippingRate['destinationZone'])}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              {activeZoneGroups.map((zg) => (
                <option key={zg} value={zg}>
                  {zg}
                </option>
              ))}
              <option value="Any">Any</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Base Price (₱)</label>
            <input
              type="number"
              min={0}
              value={rBase}
              onChange={(e) => setRBase(Number(e.target.value))}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Per-Kg Rate (₱)</label>
            <input
              type="number"
              min={0}
              value={rPerKg}
              onChange={(e) => setRPerKg(Number(e.target.value))}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Effective Date</label>
            <input
              type="date"
              value={rEffective}
              onChange={(e) => setREffective(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Status</label>
            <select
              value={rActive ? 'active' : 'inactive'}
              onChange={(e) => setRActive(e.target.value === 'active')}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
};

