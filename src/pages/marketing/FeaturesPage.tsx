import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CalendarCheck,
  FileText,
  MapPin,
  Settings,
  Truck,
  Users,
} from 'lucide-react';

const FEATURE_MODULES = [
  {
    title: 'Booking Management',
    route: '/bookings',
    icon: CalendarCheck,
    description:
      'Guided booking type selector, Philippine hub addresses, live rate calculation, rescheduling, and cancellation history.',
  },
  {
    title: 'Shipment Lifecycle',
    route: '/shipments',
    icon: MapPin,
    description:
      'Enforced status transitions from Booking Created to Delivered, with delay/failed-delivery exceptions and POD recording.',
  },
  {
    title: 'Dispatch & Drivers',
    route: '/dispatch',
    icon: Truck,
    description:
      'Unassigned shipment queue, driver directory, vehicle registration, availability status, and reassignment history.',
  },
  {
    title: 'Customer Accounts',
    route: '/customers',
    icon: Users,
    description:
      'Business and individual customer profiles, contract discounts, and connected booking, shipment, and invoice histories.',
  },
  {
    title: 'Rates & Calculator',
    route: '/rates',
    icon: Calculator,
    description:
      'Zone and weight-based domestic rate rules, customer contract pricing, and an interactive rate estimator.',
  },
  {
    title: 'Billing, Waybills & Statements',
    route: '/billing',
    icon: FileText,
    description:
      'Duplicate-safe waybills, itemized invoices, partial and full payment recording, A4 print layouts, and monthly statements.',
  },
  {
    title: 'Reports & CSV Export',
    route: '/reports',
    icon: BarChart3,
    description:
      'Operational, financial, and customer reports derived from live records with full filtered CSV exports.',
  },
  {
    title: 'Administration & Activity Log',
    route: '/settings/company',
    icon: Settings,
    description:
      'Configurable company profile, active service tiers, domestic zones, simulated role matrix, and centralized activity log.',
  },
];

export const FeaturesPage: React.FC = () => {
  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Capabilities
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Connected modules across your entire operation
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Every capability listed below is implemented in the interactive prototype and ready to
            explore.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-navy-900">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="mt-4 text-sm font-semibold text-slate-900">{mod.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{mod.description}</p>
                </div>
                <Link
                  to={mod.route}
                  className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Open in Demo <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

