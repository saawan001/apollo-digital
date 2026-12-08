export type UserRole =
  | 'super_admin'
  | 'company_admin'
  | 'ops_manager'
  | 'dispatcher'
  | 'driver'
  | 'accountant'
  | 'customer';

export type BookingType = 'courier' | 'freight_broker' | 'freight_forwarder';

export type BookingStatus = 'pending' | 'confirmed' | 'rescheduled' | 'cancelled';

export type ServiceLevel = 'same_day' | 'express' | 'standard' | 'economy';

export type ShipmentStatus =
  | 'booking_created'
  | 'confirmed'
  | 'assigned'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'delayed'
  | 'failed_delivery'
  | 'cancelled'
  | 'returned_to_sender';

export type InvoiceStatus = 'paid' | 'partially_paid' | 'unpaid' | 'overdue';

export interface PartyDetails {
  name: string;
  company?: string;
  phone: string;
  address: string;
  city: string;
  region: string;
}

export interface CourierDetails {
  shipmentType: 'parcel' | 'document' | 'fragile' | 'bulky';
  packageQty: number;
  weightKg: number;
  dimensionsCm: {
    length: number;
    width: number;
    height: number;
  };
  codAmount?: number;
  specialInstructions?: string;
}

export interface BrokerDetails {
  cargoDescription: string;
  weightKg: number;
  preferredCarrier: string;
  quotedRate: number;
  carrierCost: number;
  commissionAmount: number;
}

export interface ForwarderDetails {
  cargoMode: 'sea_fcl' | 'sea_lcl' | 'air_freight';
  containerOrAwbNo: string;
  vesselOrFlight: string;
  weightKg: number;
  cbm: number;
  portOfOrigin: string;
  portOfDestination: string;
}

export interface RateBreakdown {
  baseRate: number;
  weightCharge: number;
  zoneFee: number;
  additionalCharges: number;
  discount: number;
  totalAmount: number;
}

export interface BookingHistoryEvent {
  id: string;
  action: string;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface Booking {
  id: string;
  bookingRef: string;
  trackingNumber: string;
  bookingType: BookingType;
  status: BookingStatus;
  customerId: string;
  shipmentId?: string;
  sender: PartyDetails;
  recipient: PartyDetails;
  pickupDate: string;
  serviceLevel: ServiceLevel;
  courierDetails?: CourierDetails;
  brokerDetails?: BrokerDetails;
  forwarderDetails?: ForwarderDetails;
  rateBreakdown: RateBreakdown;
  history: BookingHistoryEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface ShipmentHistoryEvent {
  id: string;
  status: ShipmentStatus;
  previousStatus?: ShipmentStatus;
  newStatus?: ShipmentStatus;
  timestamp: string;
  location: string;
  note: string;
  actor: string;
}

export interface ShipmentAssignmentEvent {
  id: string;
  driverId: string;
  driverName: string;
  assignedAt: string;
  assignedBy: string;
  action: 'assigned' | 'reassigned';
  note?: string;
}

export interface ProofOfDelivery {
  recipientName: string;
  deliveredAt: string;
  confirmationStatus: 'confirmed_sample';
  notes?: string;
  sampleAttachmentLabel?: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  bookingId: string;
  customerId: string;
  bookingType: BookingType;
  status: ShipmentStatus;
  originCity: string;
  destinationCity: string;
  assignedDriverId?: string;
  estimatedDeliveryDate: string;
  sampleCurrentLocation: string;
  exceptionNote?: string;
  waybillId?: string;
  invoiceId?: string;
  proofOfDelivery?: ProofOfDelivery;
  assignmentHistory?: ShipmentAssignmentEvent[];
  history: ShipmentHistoryEvent[];
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  accountType: 'business' | 'individual';
  status: 'active' | 'inactive';
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  billingCycle: 'per_shipment' | 'monthly';
  creditTermsDays: number;
  defaultDiscountPercent?: number;
  customerRateNote?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicleType: 'Motorcycle' | 'L300 Van' | '6-Wheeler Closed Van' | 'Wing Van';
  plateNumber: string;
  hubCity: string;
  availability: 'available' | 'on_route' | 'off_duty';
}

export interface ShippingRate {
  id: string;
  name: string;
  bookingType: BookingType;
  serviceLevel: ServiceLevel;
  originZone: 'NCR' | 'Luzon' | 'Visayas' | 'Mindanao' | 'Any';
  destinationZone: 'NCR' | 'Luzon' | 'Visayas' | 'Mindanao' | 'Any';
  minWeightKg: number;
  maxWeightKg: number;
  basePrice: number;
  perKgRate: number;
  additionalCharges: number;
  discountPercent: number;
  customerId?: string;
  effectiveDate: string;
  active: boolean;
}

export interface Waybill {
  id: string;
  waybillNo: string;
  shipmentId: string;
  bookingId: string;
  issuedAt: string;
  notes?: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number;
  method: 'Bank Transfer' | 'GCash / QRPh' | 'Check' | 'Cash';
  referenceNo: string;
  paidAt: string;
  recordedBy: string;
  note?: string;
}

export interface InvoiceLineItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  customerId: string;
  shipmentId: string;
  bookingId: string;
  amount: number;
  paidAmount: number;
  taxOrFeePercent?: number;
  lineItems?: InvoiceLineItem[];
  payments: PaymentRecord[];
  status: InvoiceStatus;
  issuedAt: string;
  dueDate: string;
}

export interface MonthlyStatement {
  id: string;
  statementNo: string;
  customerId: string;
  periodLabel: string;
  openingBalance: number;
  invoicesIssuedTotal: number;
  paymentsReceivedTotal: number;
  closingBalance: number;
  invoiceIds: string[];
  generatedAt: string;
  status: 'open' | 'settled';
}

export interface CompanySettings {
  companyName: string;
  logoLabel: string;
  email: string;
  phone: string;
  address: string;
  defaultCurrency: 'PHP';
  defaultInvoiceTermsDays: number;
  configurableTaxPercent: number;
}

export interface DeliveryServiceConfig {
  id: string;
  code: ServiceLevel;
  name: string;
  description: string;
  estimatedRange: string;
  active: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  zoneGroup: 'NCR' | 'Luzon' | 'Visayas' | 'Mindanao';
  hubCities: string[];
  active: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'inactive';
  hubCity: string;
}

export interface NotificationPreferences {
  bookingConfirmed: boolean;
  shipmentStatusUpdated: boolean;
  deliveryConfirmed: boolean;
  failedDelivery: boolean;
  invoiceCreated: boolean;
  paymentReminders: boolean;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  relatedRecord: string;
  description: string;
}

