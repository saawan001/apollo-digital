import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

const ENGAGEMENT_TIERS = [
  {
    name: 'Courier & Last-Mile Operations',
    audience: 'For parcel couriers and regional delivery fleets',
    points: [
      'Booking management & live rate calculation',
      'Rider directory, dispatch & assignment history',
      'Waybill generation & delivery confirmation',
      'Per-shipment invoicing & operational reports',
    ],
  },
  {
    name: 'Multi-Mode Logistics & Freight',
    audience: 'For freight brokers, forwarders & multi-hub operators',
    points: [
      'Courier, Freight Broker & Freight Forwarder workflows',
      'Customer-specific contract discounts & rate tables',
      'Partial payments & monthly customer statements',
      'Zone, service, and role configuration',
    ],
    featured: true,
  },
];

export const PricingPage: React.FC = () => {
  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Pricing Approach
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Flexible implementation tailored to your operations
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Commercial pricing is scoped based on your logistics business model, active hubs,
            shipment volume, and team onboarding requirements.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {ENGAGEMENT_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col justify-between rounded-xl border p-7 ${
                tier.featured
                  ? 'border-blue-600 bg-slate-50/60 ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{tier.name}</h2>
                <p className="mt-1 text-xs text-slate-500">{tier.audience}</p>
                <p className="mt-4 text-sm font-semibold text-slate-900">Custom Scope & Quote</p>

                <ul className="mt-5 space-y-2.5 border-t border-slate-200 pt-5 text-xs text-slate-700">
                  {tier.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  to="/contact"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-navy-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-navy-800"
                >
                  Contact Sales
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex flex-1 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Explore Demo
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

