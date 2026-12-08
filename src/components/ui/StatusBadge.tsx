import React from 'react';
import type { BookingStatus, BookingType, InvoiceStatus, ShipmentStatus } from '../../types/logistics';

type StatusValue = BookingStatus | ShipmentStatus | InvoiceStatus | BookingType | string;

interface StatusBadgeProps {
  status: StatusValue;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string; label?: string }> = {
  // Booking statuses
  pending: { bg: 'bg-amber-50 border-amber-200/80', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Pending' },
  confirmed: { bg: 'bg-sky-50 border-sky-200/80', text: 'text-sky-700', dot: 'bg-sky-500', label: 'Confirmed' },
  rescheduled: { bg: 'bg-indigo-50 border-indigo-200/80', text: 'text-indigo-700', dot: 'bg-indigo-500', label: 'Rescheduled' },

  // Shipment statuses
  booking_created: { bg: 'bg-slate-100 border-slate-200', text: 'text-slate-700', dot: 'bg-slate-400', label: 'Booking Created' },
  assigned: { bg: 'bg-blue-50 border-blue-200/80', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Assigned' },
  picked_up: { bg: 'bg-indigo-50 border-indigo-200/80', text: 'text-indigo-700', dot: 'bg-indigo-500', label: 'Picked Up' },
  in_transit: { bg: 'bg-amber-50 border-amber-200/80', text: 'text-amber-700', dot: 'bg-amber-500', label: 'In Transit' },
  out_for_delivery: { bg: 'bg-cyan-50 border-cyan-200/80', text: 'text-cyan-700', dot: 'bg-cyan-500', label: 'Out for Delivery' },
  delivered: { bg: 'bg-emerald-50 border-emerald-200/80', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Delivered' },
  delayed: { bg: 'bg-orange-50 border-orange-200/80', text: 'text-orange-700', dot: 'bg-orange-500', label: 'Delayed' },
  failed_delivery: { bg: 'bg-rose-50 border-rose-200/80', text: 'text-rose-700', dot: 'bg-rose-500', label: 'Failed Delivery' },
  cancelled: { bg: 'bg-slate-100 border-slate-200', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Cancelled' },
  returned_to_sender: { bg: 'bg-rose-50 border-rose-200/80', text: 'text-rose-700', dot: 'bg-rose-500', label: 'Returned to Sender' },

  // Invoice & Account statuses
  paid: { bg: 'bg-emerald-50 border-emerald-200/80', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Paid' },
  partially_paid: { bg: 'bg-sky-50 border-sky-200/80', text: 'text-sky-700', dot: 'bg-sky-500', label: 'Partially Paid' },
  unpaid: { bg: 'bg-amber-50 border-amber-200/80', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Unpaid' },
  overdue: { bg: 'bg-rose-50 border-rose-200/80', text: 'text-rose-700', dot: 'bg-rose-500', label: 'Overdue' },
  active: { bg: 'bg-emerald-50 border-emerald-200/80', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Active' },
  inactive: { bg: 'bg-slate-100 border-slate-200', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Inactive' },
  open: { bg: 'bg-amber-50 border-amber-200/80', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Open' },
  settled: { bg: 'bg-emerald-50 border-emerald-200/80', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Settled' },

  // Booking types
  courier: { bg: 'bg-slate-100 border-slate-200', text: 'text-slate-700', dot: 'bg-slate-500', label: 'Courier' },
  freight_broker: { bg: 'bg-violet-50 border-violet-200/80', text: 'text-violet-700', dot: 'bg-violet-500', label: 'Freight Broker' },
  freight_forwarder: { bg: 'bg-teal-50 border-teal-200/80', text: 'text-teal-700', dot: 'bg-teal-500', label: 'Freight Forwarder' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const config = STATUS_STYLES[status] ?? {
    bg: 'bg-slate-100 border-slate-200',
    text: 'text-slate-700',
    dot: 'bg-slate-400',
    label: status.replace(/_/g, ' '),
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap ${config.bg} ${config.text} ${sizeClasses}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${config.dot}`} />
      {config.label ?? status}
    </span>
  );
};

