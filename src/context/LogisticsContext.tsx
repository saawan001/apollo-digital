import React, { createContext, useContext, useReducer } from 'react';
import {
  INITIAL_ACTIVITY_LOG,
  INITIAL_BOOKINGS,
  INITIAL_COMPANY_SETTINGS,
  INITIAL_CUSTOMERS,
  INITIAL_DRIVERS,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_RATES,
  INITIAL_SERVICES,
  INITIAL_SHIPMENTS,
  INITIAL_STATEMENTS,
  INITIAL_USERS,
  INITIAL_WAYBILLS,
  INITIAL_ZONES,
} from '../data/mockLogisticsData';
import type {
  ActivityLogEntry,
  AppUser,
  Booking,
  CompanySettings,
  Customer,
  DeliveryServiceConfig,
  DeliveryZone,
  Driver,
  Invoice,
  MonthlyStatement,
  NotificationPreferences,
  PaymentRecord,
  ProofOfDelivery,
  Shipment,
  ShipmentStatus,
  ShippingRate,
  UserRole,
  Waybill,
} from '../types/logistics';
import {
  canTransitionShipmentStatus,
  isTerminalShipmentStatus,
  SHIPMENT_STATUS_LABELS,
} from '../utils/shipmentTransitions';

interface LogisticsState {
  activeRole: UserRole;
  bookings: Booking[];
  shipments: Shipment[];
  customers: Customer[];
  drivers: Driver[];
  waybills: Waybill[];
  invoices: Invoice[];
  rates: ShippingRate[];
  statements: MonthlyStatement[];
  companySettings: CompanySettings;
  services: DeliveryServiceConfig[];
  zones: DeliveryZone[];
  users: AppUser[];
  notificationPrefs: NotificationPreferences;
  activityLog: ActivityLogEntry[];
}

export interface CreateBookingPayload {
  booking: Omit<Booking, 'id' | 'bookingRef' | 'trackingNumber' | 'status' | 'history' | 'createdAt' | 'updatedAt' | 'shipmentId'>;
  confirmImmediately?: boolean;
}

type LogisticsAction =
  | { type: 'SET_ROLE'; role: UserRole }
  | { type: 'CREATE_BOOKING'; payload: CreateBookingPayload; createdId: string; bookingRef: string; trackingNumber: string; shipmentId?: string }
  | { type: 'CONFIRM_BOOKING'; bookingId: string; actor: string }
  | { type: 'RESCHEDULE_BOOKING'; bookingId: string; newPickupDate: string; note?: string; actor: string }
  | { type: 'CANCEL_BOOKING'; bookingId: string; reason: string; actor: string }
  | { type: 'GENERATE_WAYBILL'; shipmentId: string; bookingId: string }
  | { type: 'GENERATE_INVOICE'; shipmentId: string; bookingId: string; customerId: string; amount: number }
  | { type: 'ASSIGN_DRIVER'; shipmentId: string; driverId: string; actor: string; note?: string }
  | { type: 'REASSIGN_DRIVER'; shipmentId: string; driverId: string; actor: string; note?: string }
  | {
      type: 'UPDATE_SHIPMENT_STATUS';
      shipmentId: string;
      nextStatus: ShipmentStatus;
      location?: string;
      note?: string;
      actor: string;
    }
  | {
      type: 'ADD_SHIPMENT_HISTORY';
      shipmentId: string;
      location: string;
      note: string;
      actor: string;
    }
  | {
      type: 'RECORD_DELIVERY_CONFIRMATION';
      shipmentId: string;
      pod: Omit<ProofOfDelivery, 'confirmationStatus'>;
      actor: string;
    }
  | {
      type: 'RECORD_DELIVERY_EXCEPTION';
      shipmentId: string;
      exceptionStatus: 'delayed' | 'failed_delivery';
      reason: string;
      location?: string;
      actor: string;
    }
  | { type: 'CREATE_CUSTOMER'; customer: Omit<Customer, 'id'> }
  | { type: 'UPDATE_CUSTOMER'; customer: Customer }
  | { type: 'CREATE_RATE'; rate: Omit<ShippingRate, 'id'> }
  | { type: 'UPDATE_RATE'; rate: ShippingRate }
  | {
      type: 'RECORD_PAYMENT';
      invoiceId: string;
      amount: number;
      method: PaymentRecord['method'];
      referenceNo: string;
      note?: string;
      actor: string;
    }
  | {
      type: 'GENERATE_STATEMENT';
      statementId: string;
      customerId: string;
      periodLabel: string;
    }
  | {
      type: 'UPDATE_WAYBILL';
      waybillId: string;
      notes: string;
    }
  | { type: 'UPDATE_COMPANY_SETTINGS'; settings: CompanySettings }
  | { type: 'CREATE_SERVICE'; service: Omit<DeliveryServiceConfig, 'id'> }
  | { type: 'UPDATE_SERVICE'; service: DeliveryServiceConfig }
  | { type: 'CREATE_ZONE'; zone: Omit<DeliveryZone, 'id'> }
  | { type: 'UPDATE_ZONE'; zone: DeliveryZone }
  | { type: 'CREATE_USER'; user: Omit<AppUser, 'id'> }
  | { type: 'UPDATE_USER'; user: AppUser }
  | { type: 'UPDATE_NOTIFICATION_PREFS'; prefs: NotificationPreferences };

const initialState: LogisticsState = {
  activeRole: 'ops_manager',
  bookings: INITIAL_BOOKINGS,
  shipments: INITIAL_SHIPMENTS,
  customers: INITIAL_CUSTOMERS,
  drivers: INITIAL_DRIVERS,
  waybills: INITIAL_WAYBILLS,
  invoices: INITIAL_INVOICES,
  rates: INITIAL_RATES,
  statements: INITIAL_STATEMENTS,
  companySettings: INITIAL_COMPANY_SETTINGS,
  services: INITIAL_SERVICES,
  zones: INITIAL_ZONES,
  users: INITIAL_USERS,
  notificationPrefs: INITIAL_NOTIFICATION_PREFS,
  activityLog: INITIAL_ACTIVITY_LOG,
};

function nowTimestamp(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function addDaysISO(baseDate: string, days: number): string {
  const d = new Date(baseDate || Date.now());
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function createLinkedShipment(booking: Booking, shipmentId: string): Shipment {
  const etaDays = booking.serviceLevel === 'same_day' ? 0 : booking.serviceLevel === 'express' ? 1 : 3;
  return {
    id: shipmentId,
    trackingNumber: booking.trackingNumber,
    bookingId: booking.id,
    customerId: booking.customerId,
    bookingType: booking.bookingType,
    status: 'confirmed',
    originCity: booking.sender.city,
    destinationCity: booking.recipient.city,
    estimatedDeliveryDate: addDaysISO(booking.pickupDate, etaDays),
    sampleCurrentLocation: `${booking.sender.city} Dispatch Hub (Sample Hub)`,
    history: [
      {
        id: `sh-${Date.now()}`,
        status: 'confirmed',
        timestamp: nowTimestamp(),
        location: `${booking.sender.city} Hub`,
        note: `Shipment created from booking ${booking.bookingRef}`,
        actor: 'System',
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

function logisticsReducer(state: LogisticsState, action: LogisticsAction): LogisticsState {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, activeRole: action.role };

    case 'CREATE_BOOKING': {
      const ts = nowTimestamp();
      const iso = new Date().toISOString();
      const { booking: input, confirmImmediately } = action.payload;
      const newBooking: Booking = {
        ...input,
        id: action.createdId,
        bookingRef: action.bookingRef,
        trackingNumber: action.trackingNumber,
        status: confirmImmediately ? 'confirmed' : 'pending',
        shipmentId: confirmImmediately ? action.shipmentId : undefined,
        history: [
          {
            id: `bh-${Date.now()}`,
            action: confirmImmediately
              ? 'Booking Created & Confirmed'
              : 'Booking Created (Pending Confirmation)',
            timestamp: ts,
            actor: input.sender.name,
            note: confirmImmediately
              ? `Linked to shipment ${action.trackingNumber}`
              : undefined,
          },
        ],
        createdAt: iso,
        updatedAt: iso,
      };

      const nextShipments =
        confirmImmediately && action.shipmentId
          ? [createLinkedShipment(newBooking, action.shipmentId), ...state.shipments]
          : state.shipments;

      return {
        ...state,
        bookings: [newBooking, ...state.bookings],
        shipments: nextShipments,
      };
    }

    case 'CONFIRM_BOOKING': {
      const target = state.bookings.find((b) => b.id === action.bookingId);
      if (!target || target.status === 'cancelled') return state;

      const ts = nowTimestamp();
      const newShipmentId = target.shipmentId ?? `shp-${Date.now()}`;
      const hasShipment = state.shipments.some((s) => s.id === newShipmentId);

      const updatedBooking: Booking = {
        ...target,
        status: 'confirmed',
        shipmentId: newShipmentId,
        updatedAt: new Date().toISOString(),
        history: [
          {
            id: `bh-${Date.now()}`,
            action: 'Booking Confirmed & Linked to Shipment',
            timestamp: ts,
            actor: action.actor,
            note: `Tracking ${target.trackingNumber}`,
          },
          ...target.history,
        ],
      };

      return {
        ...state,
        bookings: state.bookings.map((b) => (b.id === action.bookingId ? updatedBooking : b)),
        shipments: hasShipment
          ? state.shipments
          : [createLinkedShipment(updatedBooking, newShipmentId), ...state.shipments],
      };
    }

    case 'RESCHEDULE_BOOKING': {
      const ts = nowTimestamp();
      return {
        ...state,
        bookings: state.bookings.map((b) => {
          if (b.id !== action.bookingId) return b;
          return {
            ...b,
            status: 'rescheduled',
            pickupDate: action.newPickupDate,
            updatedAt: new Date().toISOString(),
            history: [
              {
                id: `bh-${Date.now()}`,
                action: `Pickup Rescheduled to ${action.newPickupDate}`,
                timestamp: ts,
                actor: action.actor,
                note: action.note,
              },
              ...b.history,
            ],
          };
        }),
      };
    }

    case 'CANCEL_BOOKING': {
      const ts = nowTimestamp();
      return {
        ...state,
        bookings: state.bookings.map((b) => {
          if (b.id !== action.bookingId) return b;
          return {
            ...b,
            status: 'cancelled',
            updatedAt: new Date().toISOString(),
            history: [
              {
                id: `bh-${Date.now()}`,
                action: 'Booking Cancelled',
                timestamp: ts,
                actor: action.actor,
                note: action.reason,
              },
              ...b.history,
            ],
          };
        }),
        shipments: state.shipments.map((s) => {
          if (s.bookingId !== action.bookingId) return s;
          return {
            ...s,
            status: 'cancelled',
            updatedAt: new Date().toISOString(),
            history: [
              {
                id: `sh-${Date.now()}`,
                status: 'cancelled',
                timestamp: ts,
                location: s.sampleCurrentLocation,
                note: `Booking cancelled: ${action.reason}`,
                actor: action.actor,
              },
              ...s.history,
            ],
          };
        }),
      };
    }

    case 'GENERATE_WAYBILL': {
      const existing = state.waybills.find((w) => w.shipmentId === action.shipmentId);
      if (existing) return state;
      const newWb: Waybill = {
        id: `wb-${Date.now()}`,
        waybillNo: `WB-2026-${5000 + state.waybills.length + 1}`,
        shipmentId: action.shipmentId,
        bookingId: action.bookingId,
        issuedAt: new Date().toISOString().split('T')[0],
      };
      return {
        ...state,
        waybills: [newWb, ...state.waybills],
        shipments: state.shipments.map((s) =>
          s.id === action.shipmentId ? { ...s, waybillId: newWb.id } : s
        ),
      };
    }

    case 'GENERATE_INVOICE': {
      const existing = state.invoices.find((i) => i.shipmentId === action.shipmentId);
      if (existing) return state;
      const today = new Date().toISOString().split('T')[0];
      const booking = state.bookings.find((b) => b.id === action.bookingId);
      const customer = state.customers.find((c) => c.id === action.customerId);
      const lineItems = booking
        ? [
            { description: 'Base Service Rate', amount: booking.rateBreakdown.baseRate },
            ...(booking.rateBreakdown.weightCharge > 0
              ? [{ description: 'Weight Charge', amount: booking.rateBreakdown.weightCharge }]
              : []),
            ...(booking.rateBreakdown.zoneFee > 0
              ? [{ description: 'Zone / Hub Fee', amount: booking.rateBreakdown.zoneFee }]
              : []),
            ...(booking.rateBreakdown.additionalCharges > 0
              ? [{ description: 'Additional Charges', amount: booking.rateBreakdown.additionalCharges }]
              : []),
            ...(booking.rateBreakdown.discount > 0
              ? [{ description: 'Discount', amount: -booking.rateBreakdown.discount }]
              : []),
          ]
        : [{ description: 'Shipping Charges', amount: action.amount }];

      const taxPct = state.companySettings.configurableTaxPercent ?? 0;
      const feeAmount = taxPct > 0 ? Math.round((action.amount * taxPct) / 100) : 0;
      const totalWithFee = action.amount + feeAmount;
      const dueDays =
        customer && customer.creditTermsDays > 0
          ? customer.creditTermsDays
          : state.companySettings.defaultInvoiceTermsDays;

      const newInv: Invoice = {
        id: `inv-${Date.now()}`,
        invoiceNo: `INV-2026-${9000 + state.invoices.length + 1}`,
        customerId: action.customerId,
        shipmentId: action.shipmentId,
        bookingId: action.bookingId,
        amount: totalWithFee,
        paidAmount: 0,
        taxOrFeePercent: taxPct,
        lineItems,
        payments: [],
        status: 'unpaid',
        issuedAt: today,
        dueDate: addDaysISO(today, dueDays),
      };
      return {
        ...state,
        invoices: [newInv, ...state.invoices],
        shipments: state.shipments.map((s) =>
          s.id === action.shipmentId ? { ...s, invoiceId: newInv.id } : s
        ),
      };
    }

    case 'ASSIGN_DRIVER':
    case 'REASSIGN_DRIVER': {
      const shipment = state.shipments.find((s) => s.id === action.shipmentId);
      const driver = state.drivers.find((d) => d.id === action.driverId);
      if (!shipment || !driver || isTerminalShipmentStatus(shipment.status)) return state;
      if (shipment.assignedDriverId === action.driverId) return state;

      const ts = nowTimestamp();
      const prevDriverId = shipment.assignedDriverId;
      const isReassign = Boolean(prevDriverId);
      const shouldTransitionToAssigned =
        shipment.status === 'confirmed' || shipment.status === 'booking_created';
      const nextStatus: ShipmentStatus = shouldTransitionToAssigned ? 'assigned' : shipment.status;

      const updatedShipments = state.shipments.map((s) => {
        if (s.id !== action.shipmentId) return s;
        return {
          ...s,
          assignedDriverId: driver.id,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
          assignmentHistory: [
            {
              id: `ah-${Date.now()}`,
              driverId: driver.id,
              driverName: driver.name,
              assignedAt: ts,
              assignedBy: action.actor,
              action: isReassign ? ('reassigned' as const) : ('assigned' as const),
              note: action.note,
            },
            ...(s.assignmentHistory ?? []),
          ],
          history: [
            {
              id: `sh-${Date.now()}`,
              status: nextStatus,
              previousStatus: s.status,
              newStatus: nextStatus,
              timestamp: ts,
              location: `${driver.hubCity} Dispatch`,
              note: isReassign
                ? `Reassigned to ${driver.name} (${driver.vehicleType} • ${driver.plateNumber})${action.note ? ` — ${action.note}` : ''}`
                : `Assigned to ${driver.name} (${driver.vehicleType} • ${driver.plateNumber})${action.note ? ` — ${action.note}` : ''}`,
              actor: action.actor,
            },
            ...s.history,
          ],
        };
      });

      // Update driver availability based on active assignments
      const updatedDrivers = state.drivers.map((d) => {
        if (d.id === driver.id) {
          return { ...d, availability: 'on_route' as const };
        }
        if (prevDriverId && d.id === prevDriverId) {
          const stillHasActive = updatedShipments.some(
            (s) => s.assignedDriverId === prevDriverId && !isTerminalShipmentStatus(s.status)
          );
          return stillHasActive ? d : { ...d, availability: 'available' as const };
        }
        return d;
      });

      return {
        ...state,
        shipments: updatedShipments,
        drivers: updatedDrivers,
      };
    }

    case 'UPDATE_SHIPMENT_STATUS': {
      const shipment = state.shipments.find((s) => s.id === action.shipmentId);
      if (!shipment) return state;
      if (!canTransitionShipmentStatus(shipment.status, action.nextStatus)) return state;

      const ts = nowTimestamp();
      const nextLocation = action.location?.trim() || shipment.sampleCurrentLocation;

      const updatedShipments = state.shipments.map((s) => {
        if (s.id !== action.shipmentId) return s;
        return {
          ...s,
          status: action.nextStatus,
          sampleCurrentLocation: nextLocation,
          exceptionNote:
            action.nextStatus === 'delayed' || action.nextStatus === 'failed_delivery'
              ? action.note || s.exceptionNote
              : undefined,
          updatedAt: new Date().toISOString(),
          history: [
            {
              id: `sh-${Date.now()}`,
              status: action.nextStatus,
              previousStatus: s.status,
              newStatus: action.nextStatus,
              timestamp: ts,
              location: nextLocation,
              note:
                action.note?.trim() ||
                `Status updated from ${SHIPMENT_STATUS_LABELS[s.status]} to ${SHIPMENT_STATUS_LABELS[action.nextStatus]}`,
              actor: action.actor,
            },
            ...s.history,
          ],
        };
      });

      // If terminal status, free driver if they have no other active shipments
      const updatedDrivers =
        isTerminalShipmentStatus(action.nextStatus) && shipment.assignedDriverId
          ? state.drivers.map((d) => {
              if (d.id !== shipment.assignedDriverId) return d;
              const hasOtherActive = updatedShipments.some(
                (s) => s.assignedDriverId === d.id && !isTerminalShipmentStatus(s.status)
              );
              return hasOtherActive ? d : { ...d, availability: 'available' as const };
            })
          : state.drivers;

      return {
        ...state,
        shipments: updatedShipments,
        drivers: updatedDrivers,
      };
    }

    case 'ADD_SHIPMENT_HISTORY': {
      const ts = nowTimestamp();
      return {
        ...state,
        shipments: state.shipments.map((s) => {
          if (s.id !== action.shipmentId) return s;
          return {
            ...s,
            sampleCurrentLocation: action.location.trim() || s.sampleCurrentLocation,
            updatedAt: new Date().toISOString(),
            history: [
              {
                id: `sh-${Date.now()}`,
                status: s.status,
                previousStatus: s.status,
                newStatus: s.status,
                timestamp: ts,
                location: action.location.trim() || s.sampleCurrentLocation,
                note: action.note,
                actor: action.actor,
              },
              ...s.history,
            ],
          };
        }),
      };
    }

    case 'RECORD_DELIVERY_CONFIRMATION': {
      const shipment = state.shipments.find((s) => s.id === action.shipmentId);
      if (!shipment || !canTransitionShipmentStatus(shipment.status, 'delivered')) return state;

      const ts = nowTimestamp();
      const updatedShipments = state.shipments.map((s) => {
        if (s.id !== action.shipmentId) return s;
        return {
          ...s,
          status: 'delivered' as const,
          sampleCurrentLocation: `${s.destinationCity} (Delivered — Sample Record)`,
          exceptionNote: undefined,
          proofOfDelivery: {
            ...action.pod,
            confirmationStatus: 'confirmed_sample' as const,
          },
          updatedAt: new Date().toISOString(),
          history: [
            {
              id: `sh-${Date.now()}`,
              status: 'delivered' as const,
              previousStatus: s.status,
              newStatus: 'delivered' as const,
              timestamp: ts,
              location: s.destinationCity,
              note: `Delivered to ${action.pod.recipientName}${action.pod.notes ? ` — ${action.pod.notes}` : ''}`,
              actor: action.actor,
            },
            ...s.history,
          ],
        };
      });

      const updatedDrivers = shipment.assignedDriverId
        ? state.drivers.map((d) => {
            if (d.id !== shipment.assignedDriverId) return d;
            const hasOtherActive = updatedShipments.some(
              (s) => s.assignedDriverId === d.id && !isTerminalShipmentStatus(s.status)
            );
            return hasOtherActive ? d : { ...d, availability: 'available' as const };
          })
        : state.drivers;

      return {
        ...state,
        shipments: updatedShipments,
        drivers: updatedDrivers,
      };
    }

    case 'RECORD_DELIVERY_EXCEPTION': {
      const shipment = state.shipments.find((s) => s.id === action.shipmentId);
      if (!shipment || !canTransitionShipmentStatus(shipment.status, action.exceptionStatus)) {
        return state;
      }

      const ts = nowTimestamp();
      const loc = action.location?.trim() || shipment.sampleCurrentLocation;
      return {
        ...state,
        shipments: state.shipments.map((s) => {
          if (s.id !== action.shipmentId) return s;
          return {
            ...s,
            status: action.exceptionStatus,
            sampleCurrentLocation: loc,
            exceptionNote: action.reason,
            updatedAt: new Date().toISOString(),
            history: [
              {
                id: `sh-${Date.now()}`,
                status: action.exceptionStatus,
                previousStatus: s.status,
                newStatus: action.exceptionStatus,
                timestamp: ts,
                location: loc,
                note: action.reason,
                actor: action.actor,
              },
              ...s.history,
            ],
          };
        }),
      };
    }

    case 'CREATE_CUSTOMER': {
      const newCustomer: Customer = {
        ...action.customer,
        id: `cust-${Date.now()}`,
      };
      return {
        ...state,
        customers: [newCustomer, ...state.customers],
      };
    }

    case 'UPDATE_CUSTOMER': {
      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === action.customer.id ? action.customer : c
        ),
      };
    }

    case 'CREATE_RATE': {
      const newRate: ShippingRate = {
        ...action.rate,
        id: `rate-${Date.now()}`,
      };
      return {
        ...state,
        rates: [newRate, ...state.rates],
      };
    }

    case 'UPDATE_RATE': {
      return {
        ...state,
        rates: state.rates.map((r) => (r.id === action.rate.id ? action.rate : r)),
      };
    }

    case 'RECORD_PAYMENT': {
      const inv = state.invoices.find((i) => i.id === action.invoiceId);
      if (!inv || action.amount <= 0) return state;

      const remaining = Math.max(0, inv.amount - inv.paidAmount);
      if (remaining <= 0 || action.amount > remaining) return state;

      const appliedAmount = action.amount;
      const nextPaid = inv.paidAmount + appliedAmount;
      const nextStatus: Invoice['status'] =
        nextPaid >= inv.amount ? 'paid' : 'partially_paid';

      const newPayment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        invoiceId: inv.id,
        amount: appliedAmount,
        method: action.method,
        referenceNo: action.referenceNo,
        paidAt: new Date().toISOString().split('T')[0],
        recordedBy: action.actor,
        note: action.note,
      };

      return {
        ...state,
        invoices: state.invoices.map((i) =>
          i.id === inv.id
            ? {
                ...i,
                paidAmount: nextPaid,
                status: nextStatus,
                payments: [newPayment, ...i.payments],
              }
            : i
        ),
      };
    }

    case 'GENERATE_STATEMENT': {
      const periodStart = `${action.periodLabel}-01`;
      const allCustomerInvoices = state.invoices.filter(
        (i) => i.customerId === action.customerId
      );
      const periodInvoices = allCustomerInvoices.filter((i) =>
        i.issuedAt.startsWith(action.periodLabel)
      );
      const priorInvoices = allCustomerInvoices.filter(
        (i) => i.issuedAt < periodStart
      );

      const priorBilled = priorInvoices.reduce((sum, i) => sum + i.amount, 0);
      const priorPayments = priorInvoices.reduce(
        (sum, i) =>
          sum +
          i.payments
            .filter((p) => p.paidAt < periodStart)
            .reduce((pSum, p) => pSum + p.amount, 0),
        0
      );
      const openingBalance = Math.max(0, priorBilled - priorPayments);

      const invoicesIssuedTotal = periodInvoices.reduce((sum, i) => sum + i.amount, 0);
      const paymentsReceivedTotal = allCustomerInvoices.reduce(
        (sum, i) =>
          sum +
          i.payments
            .filter((p) => p.paidAt.startsWith(action.periodLabel))
            .reduce((pSum, p) => pSum + p.amount, 0),
        0
      );
      const closingBalance = Math.max(
        0,
        openingBalance + invoicesIssuedTotal - paymentsReceivedTotal
      );

      const stmt: MonthlyStatement = {
        id: action.statementId,
        statementNo: `STMT-${action.periodLabel}-${String(state.statements.length + 1).padStart(3, '0')}`,
        customerId: action.customerId,
        periodLabel: action.periodLabel,
        openingBalance,
        invoicesIssuedTotal,
        paymentsReceivedTotal,
        closingBalance,
        invoiceIds: periodInvoices.map((i) => i.id),
        generatedAt: new Date().toISOString().split('T')[0],
        status: closingBalance === 0 ? 'settled' : 'open',
      };

      return {
        ...state,
        statements: [stmt, ...state.statements],
      };
    }

    case 'UPDATE_WAYBILL': {
      return {
        ...state,
        waybills: state.waybills.map((w) =>
          w.id === action.waybillId
            ? { ...w, notes: action.notes, updatedAt: new Date().toISOString().split('T')[0] }
            : w
        ),
      };
    }

    case 'UPDATE_COMPANY_SETTINGS':
      return { ...state, companySettings: action.settings };

    case 'CREATE_SERVICE':
      return {
        ...state,
        services: [...state.services, { ...action.service, id: `srv-${Date.now()}` }],
      };

    case 'UPDATE_SERVICE':
      return {
        ...state,
        services: state.services.map((s) => (s.id === action.service.id ? action.service : s)),
      };

    case 'CREATE_ZONE':
      return {
        ...state,
        zones: [...state.zones, { ...action.zone, id: `zn-${Date.now()}` }],
      };

    case 'UPDATE_ZONE':
      return {
        ...state,
        zones: state.zones.map((z) => (z.id === action.zone.id ? action.zone : z)),
      };

    case 'CREATE_USER':
      return {
        ...state,
        users: [{ ...action.user, id: `usr-${Date.now()}` }, ...state.users],
      };

    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.user.id ? action.user : u)),
      };

    case 'UPDATE_NOTIFICATION_PREFS':
      return { ...state, notificationPrefs: action.prefs };

    default:
      return state;
  }
}

function buildActivityEntry(
  prevState: LogisticsState,
  nextState: LogisticsState,
  action: LogisticsAction
): ActivityLogEntry | null {
  if (prevState === nextState) return null;
  const ts = nowTimestamp();
  const actor = `User (${prevState.activeRole})`;

  switch (action.type) {
    case 'CREATE_BOOKING':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.payload.booking.sender.name,
        action: action.payload.confirmImmediately ? 'Booking Created & Confirmed' : 'Booking Created',
        relatedRecord: action.bookingRef,
        description: `${action.payload.booking.sender.city} → ${action.payload.booking.recipient.city}`,
      };
    case 'CONFIRM_BOOKING': {
      const bk = nextState.bookings.find((b) => b.id === action.bookingId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: 'Booking Confirmed',
        relatedRecord: bk?.bookingRef ?? action.bookingId,
        description: `Confirmed and linked to shipment ${bk?.trackingNumber ?? ''}`,
      };
    }
    case 'RESCHEDULE_BOOKING': {
      const bk = nextState.bookings.find((b) => b.id === action.bookingId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: 'Booking Rescheduled',
        relatedRecord: bk?.bookingRef ?? action.bookingId,
        description: `Pickup rescheduled to ${action.newPickupDate}`,
      };
    }
    case 'CANCEL_BOOKING': {
      const bk = nextState.bookings.find((b) => b.id === action.bookingId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: 'Booking Cancelled',
        relatedRecord: bk?.bookingRef ?? action.bookingId,
        description: action.reason,
      };
    }
    case 'ASSIGN_DRIVER':
    case 'REASSIGN_DRIVER': {
      const shp = nextState.shipments.find((s) => s.id === action.shipmentId);
      const drv = nextState.drivers.find((d) => d.id === action.driverId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: action.type === 'REASSIGN_DRIVER' ? 'Driver Reassigned' : 'Driver Assigned',
        relatedRecord: shp?.trackingNumber ?? action.shipmentId,
        description: `Assigned to ${drv?.name ?? action.driverId}`,
      };
    }
    case 'UPDATE_SHIPMENT_STATUS': {
      const shp = nextState.shipments.find((s) => s.id === action.shipmentId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: 'Shipment Status Updated',
        relatedRecord: shp?.trackingNumber ?? action.shipmentId,
        description: `Updated status to ${SHIPMENT_STATUS_LABELS[action.nextStatus]}`,
      };
    }
    case 'RECORD_DELIVERY_CONFIRMATION': {
      const shp = nextState.shipments.find((s) => s.id === action.shipmentId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: 'Delivery Confirmed',
        relatedRecord: shp?.trackingNumber ?? action.shipmentId,
        description: `Delivered to ${action.pod.recipientName}`,
      };
    }
    case 'RECORD_DELIVERY_EXCEPTION': {
      const shp = nextState.shipments.find((s) => s.id === action.shipmentId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: 'Delivery Exception',
        relatedRecord: shp?.trackingNumber ?? action.shipmentId,
        description: action.reason,
      };
    }
    case 'GENERATE_WAYBILL': {
      const wb = nextState.waybills[0];
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: 'Waybill Generated',
        relatedRecord: wb?.waybillNo ?? action.shipmentId,
        description: `Issued waybill for shipment ${action.shipmentId}`,
      };
    }
    case 'UPDATE_WAYBILL': {
      const wb = nextState.waybills.find((w) => w.id === action.waybillId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: 'Waybill Updated',
        relatedRecord: wb?.waybillNo ?? action.waybillId,
        description: 'Updated waybill handling notes',
      };
    }
    case 'GENERATE_INVOICE': {
      const inv = nextState.invoices[0];
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: 'Invoice Generated',
        relatedRecord: inv?.invoiceNo ?? action.shipmentId,
        description: `Issued invoice for ₱${action.amount.toLocaleString('en-PH')}`,
      };
    }
    case 'RECORD_PAYMENT': {
      const inv = nextState.invoices.find((i) => i.id === action.invoiceId);
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor: action.actor,
        action: 'Payment Recorded',
        relatedRecord: inv?.invoiceNo ?? action.invoiceId,
        description: `Recorded ₱${action.amount.toLocaleString('en-PH')} via ${action.method}`,
      };
    }
    case 'CREATE_CUSTOMER':
    case 'UPDATE_CUSTOMER':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: action.type === 'CREATE_CUSTOMER' ? 'Customer Created' : 'Customer Updated',
        relatedRecord: action.customer.name,
        description: `${action.customer.accountType} account (${action.customer.city})`,
      };
    case 'CREATE_RATE':
    case 'UPDATE_RATE':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: action.type === 'CREATE_RATE' ? 'Rate Rule Created' : 'Rate Rule Updated',
        relatedRecord: action.rate.name,
        description: `${action.rate.originZone} → ${action.rate.destinationZone}`,
      };
    case 'UPDATE_COMPANY_SETTINGS':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: 'Company Settings Updated',
        relatedRecord: action.settings.companyName,
        description: `Updated billing terms (${action.settings.defaultInvoiceTermsDays}d) & profile`,
      };
    case 'CREATE_SERVICE':
    case 'UPDATE_SERVICE':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: action.type === 'CREATE_SERVICE' ? 'Service Created' : 'Service Updated',
        relatedRecord: action.service.name,
        description: action.service.active ? 'Service active' : 'Service deactivated',
      };
    case 'CREATE_ZONE':
    case 'UPDATE_ZONE':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: action.type === 'CREATE_ZONE' ? 'Zone Created' : 'Zone Updated',
        relatedRecord: action.zone.name,
        description: `${action.zone.zoneGroup} (${action.zone.active ? 'Active' : 'Inactive'})`,
      };
    case 'CREATE_USER':
    case 'UPDATE_USER':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: action.type === 'CREATE_USER' ? 'User Created' : 'User Updated',
        relatedRecord: action.user.name,
        description: `Role: ${action.user.role} (${action.user.status})`,
      };
    case 'UPDATE_NOTIFICATION_PREFS':
      return {
        id: `log-${Date.now()}`,
        timestamp: ts,
        actor,
        action: 'Notification Preferences Updated',
        relatedRecord: 'System Alerts',
        description: 'Updated simulated notification triggers',
      };
    default:
      return null;
  }
}

function rootLogisticsReducer(state: LogisticsState, action: LogisticsAction): LogisticsState {
  const nextState = logisticsReducer(state, action);
  const entry = buildActivityEntry(state, nextState, action);
  if (!entry) return nextState;
  return {
    ...nextState,
    activityLog: [entry, ...nextState.activityLog].slice(0, 100),
  };
}

interface LogisticsContextValue {
  state: LogisticsState;
  setRole: (role: UserRole) => void;
  createBooking: (payload: CreateBookingPayload) => { bookingId: string; bookingRef: string; trackingNumber: string };
  confirmBooking: (bookingId: string) => void;
  rescheduleBooking: (bookingId: string, newPickupDate: string, note?: string) => void;
  cancelBooking: (bookingId: string, reason: string) => void;
  generateWaybill: (shipmentId: string, bookingId: string) => void;
  generateInvoice: (shipmentId: string, bookingId: string, customerId: string, amount: number) => void;
  assignDriver: (shipmentId: string, driverId: string, note?: string) => void;
  reassignDriver: (shipmentId: string, driverId: string, note?: string) => void;
  updateShipmentStatus: (shipmentId: string, nextStatus: ShipmentStatus, location?: string, note?: string) => void;
  addShipmentHistory: (shipmentId: string, location: string, note: string) => void;
  recordDeliveryConfirmation: (shipmentId: string, pod: Omit<ProofOfDelivery, 'confirmationStatus'>) => void;
  recordDeliveryException: (shipmentId: string, exceptionStatus: 'delayed' | 'failed_delivery', reason: string, location?: string) => void;
  createCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (customer: Customer) => void;
  createRate: (rate: Omit<ShippingRate, 'id'>) => void;
  updateRate: (rate: ShippingRate) => void;
  recordPayment: (invoiceId: string, amount: number, method: PaymentRecord['method'], referenceNo: string, note?: string) => void;
  generateStatement: (customerId: string, periodLabel: string) => string;
  updateWaybill: (waybillId: string, notes: string) => void;
  updateCompanySettings: (settings: CompanySettings) => void;
  createService: (service: Omit<DeliveryServiceConfig, 'id'>) => void;
  updateService: (service: DeliveryServiceConfig) => void;
  createZone: (zone: Omit<DeliveryZone, 'id'>) => void;
  updateZone: (zone: DeliveryZone) => void;
  createUser: (user: Omit<AppUser, 'id'>) => void;
  updateUser: (user: AppUser) => void;
  updateNotificationPrefs: (prefs: NotificationPreferences) => void;
}

const LogisticsContext = createContext<LogisticsContextValue | null>(null);

export const LogisticsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(rootLogisticsReducer, initialState);

  const createBooking = (payload: CreateBookingPayload) => {
    const seq = 1041 + state.bookings.length;
    const createdId = `bk-${Date.now()}`;
    const bookingRef = `APL-BK-2026-${seq}`;
    const trackingNumber = `APL-TRK-${8841200 + state.bookings.length + 1}`;
    const shipmentId = payload.confirmImmediately ? `shp-${Date.now()}` : undefined;

    dispatch({
      type: 'CREATE_BOOKING',
      payload,
      createdId,
      bookingRef,
      trackingNumber,
      shipmentId,
    });

    return { bookingId: createdId, bookingRef, trackingNumber };
  };

  const value: LogisticsContextValue = {
    state,
    setRole: (role) => dispatch({ type: 'SET_ROLE', role }),
    createBooking,
    confirmBooking: (bookingId) =>
      dispatch({ type: 'CONFIRM_BOOKING', bookingId, actor: `User (${state.activeRole})` }),
    rescheduleBooking: (bookingId, newPickupDate, note) =>
      dispatch({
        type: 'RESCHEDULE_BOOKING',
        bookingId,
        newPickupDate,
        note,
        actor: `User (${state.activeRole})`,
      }),
    cancelBooking: (bookingId, reason) =>
      dispatch({ type: 'CANCEL_BOOKING', bookingId, reason, actor: `User (${state.activeRole})` }),
    generateWaybill: (shipmentId, bookingId) =>
      dispatch({ type: 'GENERATE_WAYBILL', shipmentId, bookingId }),
    generateInvoice: (shipmentId, bookingId, customerId, amount) =>
      dispatch({ type: 'GENERATE_INVOICE', shipmentId, bookingId, customerId, amount }),
    assignDriver: (shipmentId, driverId, note) =>
      dispatch({ type: 'ASSIGN_DRIVER', shipmentId, driverId, note, actor: `User (${state.activeRole})` }),
    reassignDriver: (shipmentId, driverId, note) =>
      dispatch({ type: 'REASSIGN_DRIVER', shipmentId, driverId, note, actor: `User (${state.activeRole})` }),
    updateShipmentStatus: (shipmentId, nextStatus, location, note) =>
      dispatch({
        type: 'UPDATE_SHIPMENT_STATUS',
        shipmentId,
        nextStatus,
        location,
        note,
        actor: `User (${state.activeRole})`,
      }),
    addShipmentHistory: (shipmentId, location, note) =>
      dispatch({
        type: 'ADD_SHIPMENT_HISTORY',
        shipmentId,
        location,
        note,
        actor: `User (${state.activeRole})`,
      }),
    recordDeliveryConfirmation: (shipmentId, pod) =>
      dispatch({
        type: 'RECORD_DELIVERY_CONFIRMATION',
        shipmentId,
        pod,
        actor: `User (${state.activeRole})`,
      }),
    recordDeliveryException: (shipmentId, exceptionStatus, reason, location) =>
      dispatch({
        type: 'RECORD_DELIVERY_EXCEPTION',
        shipmentId,
        exceptionStatus,
        reason,
        location,
        actor: `User (${state.activeRole})`,
      }),
    createCustomer: (customer) => dispatch({ type: 'CREATE_CUSTOMER', customer }),
    updateCustomer: (customer) => dispatch({ type: 'UPDATE_CUSTOMER', customer }),
    createRate: (rate) => dispatch({ type: 'CREATE_RATE', rate }),
    updateRate: (rate) => dispatch({ type: 'UPDATE_RATE', rate }),
    recordPayment: (invoiceId, amount, method, referenceNo, note) =>
      dispatch({
        type: 'RECORD_PAYMENT',
        invoiceId,
        amount,
        method,
        referenceNo,
        note,
        actor: `User (${state.activeRole})`,
      }),
    generateStatement: (customerId, periodLabel) => {
      const statementId = `stmt-${Date.now()}`;
      dispatch({ type: 'GENERATE_STATEMENT', statementId, customerId, periodLabel });
      return statementId;
    },
    updateWaybill: (waybillId, notes) =>
      dispatch({ type: 'UPDATE_WAYBILL', waybillId, notes }),
    updateCompanySettings: (settings) =>
      dispatch({ type: 'UPDATE_COMPANY_SETTINGS', settings }),
    createService: (service) => dispatch({ type: 'CREATE_SERVICE', service }),
    updateService: (service) => dispatch({ type: 'UPDATE_SERVICE', service }),
    createZone: (zone) => dispatch({ type: 'CREATE_ZONE', zone }),
    updateZone: (zone) => dispatch({ type: 'UPDATE_ZONE', zone }),
    createUser: (user) => dispatch({ type: 'CREATE_USER', user }),
    updateUser: (user) => dispatch({ type: 'UPDATE_USER', user }),
    updateNotificationPrefs: (prefs) =>
      dispatch({ type: 'UPDATE_NOTIFICATION_PREFS', prefs }),
  };

  return <LogisticsContext.Provider value={value}>{children}</LogisticsContext.Provider>;
};

export function useLogistics(): LogisticsContextValue {
  const ctx = useContext(LogisticsContext);
  if (!ctx) throw new Error('useLogistics must be used within LogisticsProvider');
  return ctx;
}

