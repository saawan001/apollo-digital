import React from 'react';
import { Link } from 'react-router-dom';
import { Anchor, ArrowRight, Briefcase, Check, Package } from 'lucide-react';

const SOLUTIONS_DETAIL = [
  {
    title: 'Courier & Delivery Operators',
    icon: Package,
    summary:
      'Streamline parcel and document bookings, rider assignments, and delivery confirmation workflows.',
    capabilities: [
      'Guided courier booking with parcel quantity, weight, and dimensions',
      'Same-day, express, standard, and economy service tiers',
      'Rider directory with availability and active workload balancing',
      'Sample Proof of Delivery and failed-delivery exception logging',
    ],
  },
  {
    title: 'Freight Brokers',
    icon: Briefcase,
    summary:
      'Coordinate customer freight requests, carrier selection, quoted rates, and shipment milestones.',
    capabilities: [
      'Broker-specific booking fields for carrier selection and quoted vs. carrier cost',
      'Customer-specific contract discounts and rate calculator',
      'End-to-end shipment status lifecycle and history timeline',
      'Linked waybill, invoice, and monthly statement generation',
    ],
  },
  {
    title: 'Freight Forwarders',
    icon: Anchor,
    summary:
      'Organize cargo references, port-to-door routing, customer accounts, and recurring billing.',
    capabilities: [
      'Container, BL, or AWB reference fields and vessel/flight tracking notes',
      'Origin and destination Philippine hub/zone configuration',
      'Consolidated monthly customer statements with opening/closing balances',
      'Filtered shipment, financial, and customer CSV exports',
    ],
  },
];

export const SolutionsPage: React.FC = () => {
  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Solutions</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            One platform built for multiple logistics models
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Apollos Digital adapts its booking, dispatch, and billing workflows for couriers,
            freight brokers, and freight forwarders operating in the Philippines.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          {SOLUTIONS_DETAIL.map((sol) => {
            const Icon = sol.icon;
            return (
              <div
                key={sol.title}
                className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-slate-50/50 p-6 sm:p-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-5 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-navy-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900">{sol.title}</h2>
                  <p className="text-sm leading-relaxed text-slate-600">{sol.summary}</p>
                </div>
                <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {sol.capabilities.map((cap) => (
                    <div
                      key={cap}
                      className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-800"
          >
            Explore Interactive Demo
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Request a Walkthrough
          </Link>
        </div>
      </div>
    </div>
  );
};

