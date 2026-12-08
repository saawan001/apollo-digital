import type { ShipmentStatus } from '../types/logistics';

export const CORE_LIFECYCLE_STEPS: ShipmentStatus[] = [
  'booking_created',
  'confirmed',
  'assigned',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
];

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  booking_created: 'Booking Created',
  confirmed: 'Confirmed',
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  delayed: 'Delayed',
  failed_delivery: 'Failed Delivery',
  cancelled: 'Cancelled',
  returned_to_sender: 'Returned to Sender',
};

export const VALID_SHIPMENT_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  booking_created: ['confirmed', 'cancelled'],
  confirmed: ['assigned', 'cancelled'],
  assigned: ['picked_up', 'delayed', 'cancelled'],
  picked_up: ['in_transit', 'delayed', 'cancelled'],
  in_transit: ['out_for_delivery', 'delayed', 'failed_delivery'],
  out_for_delivery: ['delivered', 'delayed', 'failed_delivery'],
  delayed: ['in_transit', 'out_for_delivery', 'failed_delivery', 'cancelled'],
  failed_delivery: ['out_for_delivery', 'returned_to_sender', 'cancelled'],
  delivered: [],
  cancelled: [],
  returned_to_sender: [],
};

export function canTransitionShipmentStatus(
  from: ShipmentStatus,
  to: ShipmentStatus
): boolean {
  if (from === to) return false;
  return VALID_SHIPMENT_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getAllowedNextShipmentStatuses(current: ShipmentStatus): ShipmentStatus[] {
  return VALID_SHIPMENT_TRANSITIONS[current] ?? [];
}

export function isTerminalShipmentStatus(status: ShipmentStatus): boolean {
  return status === 'delivered' || status === 'cancelled' || status === 'returned_to_sender';
}

