import type { BookingType, RateBreakdown, ServiceLevel } from '../types/logistics';

export interface RateCalculationInput {
  bookingType: BookingType;
  serviceLevel: ServiceLevel;
  originCity: string;
  destinationCity: string;
  weightKg: number;
  packageQty?: number;
  dimensionsCm?: { length: number; width: number; height: number };
  isFragile?: boolean;
  codAmount?: number;
  brokerQuotedRate?: number;
  forwarderCbm?: number;
  customerDiscountPercent?: number;
  discount?: number;
}

const METRO_MANILA_CITIES = ['Manila', 'Makati', 'BGC / Taguig', 'Quezon City', 'Pasay', 'Parañaque'];

function getZoneCategory(city: string): 'ncr' | 'luzon' | 'visayas' | 'mindanao' {
  if (METRO_MANILA_CITIES.some((c) => city.toLowerCase().includes(c.toLowerCase().split(' ')[0]))) {
    return 'ncr';
  }
  if (['Clark', 'Subic', 'Laguna', 'Cavite', 'Batangas', 'Baguio'].some((c) => city.toLowerCase().includes(c.toLowerCase()))) {
    return 'luzon';
  }
  if (['Cebu', 'Mandaue', 'Iloilo', 'Bacolod'].some((c) => city.toLowerCase().includes(c.toLowerCase()))) {
    return 'visayas';
  }
  return 'mindanao';
}

export function calculateEstimatedRate(input: RateCalculationInput): RateBreakdown {
  const originZone = getZoneCategory(input.originCity || 'Manila');
  const destZone = getZoneCategory(input.destinationCity || 'Manila');

  // If Freight Broker has an explicit negotiated quote, use it as base
  if (input.bookingType === 'freight_broker' && input.brokerQuotedRate && input.brokerQuotedRate > 0) {
    const baseRate = input.brokerQuotedRate;
    const discount = input.discount ?? 0;
    return {
      baseRate,
      weightCharge: 0,
      zoneFee: 0,
      additionalCharges: 0,
      discount,
      totalAmount: Math.max(0, baseRate - discount),
    };
  }

  const serviceMultiplier: Record<ServiceLevel, number> = {
    same_day: 1.65,
    express: 1.35,
    standard: 1.0,
    economy: 0.85,
  };

  let baseRate = 120;
  if (input.bookingType === 'freight_broker') baseRate = 4500;
  if (input.bookingType === 'freight_forwarder') baseRate = 8200;

  let zoneFee = 0;
  if (originZone !== destZone) {
    if (destZone === 'visayas' || originZone === 'visayas') zoneFee = 180;
    if (destZone === 'mindanao' || originZone === 'mindanao') zoneFee = 260;
    if ((originZone === 'ncr' && destZone === 'luzon') || (originZone === 'luzon' && destZone === 'ncr')) {
      zoneFee = 95;
    }
    if (input.bookingType !== 'courier') {
      zoneFee *= 8;
    }
  }

  // Volumetric weight (L x W x H / 3500) for Courier
  let chargeableWeight = Math.max(0.5, input.weightKg || 1);
  if (input.bookingType === 'courier' && input.dimensionsCm) {
    const { length, width, height } = input.dimensionsCm;
    if (length > 0 && width > 0 && height > 0) {
      const volWeight = (length * width * height) / 3500;
      chargeableWeight = Math.max(chargeableWeight, volWeight);
    }
  }

  const perKgRate = input.bookingType === 'courier' ? 45 : input.bookingType === 'freight_broker' ? 18 : 22;
  const weightCharge = Math.round(
    Math.max(0, chargeableWeight - 1) * perKgRate * serviceMultiplier[input.serviceLevel]
  );

  let additionalCharges = 0;
  if (input.isFragile) additionalCharges += 150;
  if (input.codAmount && input.codAmount > 0) {
    additionalCharges += Math.max(50, Math.round(input.codAmount * 0.015));
  }
  if (input.bookingType === 'freight_forwarder' && input.forwarderCbm && input.forwarderCbm > 0) {
    additionalCharges += Math.round(input.forwarderCbm * 1450);
  }

  const adjustedBase = Math.round(baseRate * serviceMultiplier[input.serviceLevel]);
  const subtotal = adjustedBase + weightCharge + zoneFee + additionalCharges;
  const pctDiscount =
    input.customerDiscountPercent && input.customerDiscountPercent > 0
      ? Math.round((subtotal * input.customerDiscountPercent) / 100)
      : 0;
  const discount = (input.discount ?? 0) + pctDiscount;
  const totalAmount = Math.max(0, subtotal - discount);

  return {
    baseRate: adjustedBase,
    weightCharge,
    zoneFee,
    additionalCharges,
    discount,
    totalAmount,
  };
}

