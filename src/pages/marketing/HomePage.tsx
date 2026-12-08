import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Anchor,
  ArrowRight,
  BarChart3,
  Briefcase,
  Calculator,
  CalendarCheck,
  Check,
  FileText,
  Package,
  Truck,
  Users,
} from 'lucide-react';
import { HeroComposition } from '../../components/marketing/HeroComposition';
import { ProductShowcase } from '../../components/marketing/ProductShowcase';
import { PhilippinesRouteMap } from '../../components/marketing/PhilippinesRouteMap';

const WORKFLOW_STAGES = [
  {
    id: 'booking',
    step: '01',
    label: 'Booking',
    summary: 'Capture pickup & delivery details with mode-specific fields and live rate calculation.',
    sampleRef: 'APL-BK-2026-1041',
    sampleDetail: 'Pacific Retail Distribution Corp. • Makati → Cebu • 4 Parcels (12.5 kg) • ₱1,041.00',
  },
  {
    id: 'shipment',
    step: '02',
    label: 'Shipment',
    summary: 'Confirming a booking automatically creates a linked shipment with enforced lifecycle rules.',
    sampleRef: 'APL-TRK-8841201',
    sampleDetail: 'Linked to Booking APL-BK-2026-1041 • Validated status progression enabled',
  },
  {
    id: 'dispatch',
    step: '03',
    label: 'Dispatch',
    summary: 'Assign an available driver or carrier based on hub location and current active workload.',
    sampleRef: 'Joel Santos • NAA-9104',
    sampleDetail: 'L300 Van • Manila Dispatch Hub • Assignment recorded in shipment history',
  },
  {
    id: 'tracking',
    step: '04',
    label: 'Tracking',
    summary: 'Log hub scans, milestone updates, and delay or failed-delivery exceptions.',
    sampleRef: 'NAIA Cargo Terminal (Sample)',
    sampleDetail: 'Departed Manila Air Hub bound for Mactan-Cebu • Sample tracking timeline',
  },
  {
    id: 'delivery',
    step: '05',
    label: 'Delivery Confirmation',
    summary: 'Confirm final delivery with recipient name, timestamp, and sample Proof of Delivery.',
    sampleRef: 'POD Confirmed (Sample)',
    sampleDetail: 'Delivered to consignee • Driver availability updated automatically',
  },
  {
    id: 'billing',
    step: '06',
    label: 'Billing',
    summary: 'Issue waybills, invoices, partial/full payments, and consolidated monthly statements.',
    sampleRef: 'WB-2026-5001 / INV-2026-9001',
    sampleDetail: 'Linked to Customer & Shipment • Updates Dashboard & Statement balances',
  },
];

const BENEFITS = [
  'Centralized shipment information across operations and finance',
  'Better dispatch coordination with driver workload visibility',
  'Improved customer visibility via structured tracking milestones',
  'More organized billing with linked waybills, invoices, and statements',
  'Reduced manual follow-up across bookings and exceptions',
  'Better operational reporting with filtered CSV exports',
];

const ONBOARDING_STAGES = [
  { num: '01', title: 'Consultation', detail: 'Review your current courier, brokerage, or forwarding workflow.' },
  { num: '02', title: 'Requirements', detail: 'Map hubs, service tiers, rate rules, and billing cycles.' },
  { num: '03', title: 'Configuration', detail: 'Set up company profile, zones, user roles, and rate tables.' },
  { num: '04', title: 'Onboarding', detail: 'Walk dispatchers, operations managers, and finance through the platform.' },
  { num: '05', title: 'Operational rollout', detail: 'Transition daily bookings, tracking, and billing onto one system.' },
];

export const HomePage: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const currentStage = WORKFLOW_STAGES[activeStageIdx] ?? WORKFLOW_STAGES[0];

  return (
    <div className="bg-[#F7F9FC] text-slate-900 overflow-x-hidden">
      {/* Section A — Hero */}
      <section className="relative flex min-h-[600px] items-center overflow-hidden bg-navy-950 text-white lg:min-h-[calc(100vh-4rem)]">
        <img
          src="/images/hero-port.jpg"
          alt="Container port and freight terminal at twilight"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-950/75"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-[1400px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 border-l-2 border-cobalt-600 pl-3 text-xs font-semibold uppercase tracking-widest text-cobalt-400">
                Apollos Digital Logistics
              </div>

              <h1 className="font-[var(--font-display)] text-4xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.06]">
                One platform. Every shipment. Complete control.
              </h1>

              <p className="text-base leading-relaxed text-slate-300">
                Unify bookings, dispatch, shipment tracking, waybills, and billing in one
                connected platform built for Philippine couriers, freight brokers, and freight
                forwarders.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-md bg-cobalt-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
                >
                  Book a Consultation
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
                >
                  Explore the Platform
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroComposition />
            </div>
          </div>
        </div>
      </section>

      {/* Section B — Platform Capabilities (Asymmetric Bento Composition) */}
      <section id="platform" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
              Platform Capabilities
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built for end-to-end logistics execution
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Primary Feature Block 1: Bookings & Shipments */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F7F9FC] p-6 sm:p-8 flex flex-col justify-between">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2.5">
                  <CalendarCheck className="h-5 w-5 text-cobalt-600" />
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-slate-900">
                    Booking Management
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Guided pickup and delivery requests for Courier, Freight Broker, and Forwarder
                    models with live rate calculation and rescheduling.
                  </p>
                </div>
                <div className="space-y-2.5">
                  <Package className="h-5 w-5 text-cobalt-600" />
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-slate-900">
                    Shipment Management
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Enforced status lifecycle from Booking Created to Delivered, including delay
                    and failed-delivery exception handling.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xs">
                <span className="text-slate-500">Confirming a booking creates a linked shipment</span>
                <Link to="/bookings" className="font-semibold text-cobalt-600 hover:underline">
                  View Bookings →
                </Link>
              </div>
            </div>

            {/* Primary Feature Block 2: Dispatch & Tracking (Midnight Navy Contrast) */}
            <div className="lg:col-span-5 rounded-xl bg-navy-950 p-6 sm:p-8 text-white flex flex-col justify-between">
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-cobalt-400">
                    <Truck className="h-4 w-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Dispatch & Tracking
                    </span>
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                    Driver assignment & milestone tracking
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Match unassigned shipments to available drivers by hub and workload, then track
                    every milestone through delivery confirmation.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-4 border-t border-white/10 pt-4 text-xs">
                <Link to="/dispatch" className="font-semibold text-cobalt-400 hover:text-white">
                  Dispatch Board →
                </Link>
                <Link to="/tracking" className="font-semibold text-slate-300 hover:text-white">
                  Tracking Lookup →
                </Link>
              </div>
            </div>

            {/* Secondary Row: 4 Focused Operational Pillars */}
            <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 space-y-2">
              <Users className="h-4 w-4 text-cobalt-600" />
              <h3 className="text-sm font-semibold text-slate-900">Customer Management</h3>
              <p className="text-xs text-slate-600">
                Business & individual profiles with contract discounts and shipment history.
              </p>
            </div>

            <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 space-y-2">
              <Calculator className="h-4 w-4 text-cobalt-600" />
              <h3 className="text-sm font-semibold text-slate-900">Rates & Billing</h3>
              <p className="text-xs text-slate-600">
                Zone/weight rate tables, calculator, partial payments, and monthly statements.
              </p>
            </div>

            <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 space-y-2">
              <FileText className="h-4 w-4 text-cobalt-600" />
              <h3 className="text-sm font-semibold text-slate-900">Waybills & Invoices</h3>
              <p className="text-xs text-slate-600">
                Duplicate-safe waybill and invoice generation with A4 print-friendly layouts.
              </p>
            </div>

            <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 space-y-2">
              <BarChart3 className="h-4 w-4 text-cobalt-600" />
              <h3 className="text-sm font-semibold text-slate-900">Reports & Insights</h3>
              <p className="text-xs text-slate-600">
                Operational, financial, and customer reports with full filtered CSV exports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section C — One Connected Logistics Workflow */}
      <section className="border-y border-slate-200 bg-[#F7F9FC] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
              Connected Workflow
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              One connected process from booking to billing
            </h2>
          </div>

          {/* Interactive 6-Stage Selector */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const selected = idx === activeStageIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`rounded-lg border p-3.5 text-left transition-colors ${
                    selected
                      ? 'border-cobalt-600 bg-navy-950 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-semibold ${
                      selected ? 'text-cobalt-400' : 'text-slate-400'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="mt-1 block text-xs font-semibold">{stage.label}</span>
                </button>
              );
            })}
          </div>

          {/* Contextual Stage Preview */}
          <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-2">
              <span className="font-mono text-xs font-semibold text-cobalt-600">
                Stage {currentStage.step} — {currentStage.label}
              </span>
              <p className="text-base font-medium text-slate-900">{currentStage.summary}</p>
            </div>
            <div className="lg:col-span-6 rounded-lg border border-slate-200 bg-[#F7F9FC] p-4">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Sample Connected Record
              </span>
              <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                {currentStage.sampleRef}
              </p>
              <p className="mt-1 text-xs text-slate-600">{currentStage.sampleDetail}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section D — Product Experience (7 Tabs) */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
              Product Experience
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Inspect every module of the platform
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Switch across all seven operational workspaces below or open the interactive
              application directly.
            </p>
          </div>

          <ProductShowcase />
        </div>
      </section>

      {/* Section E — Solutions for Logistics Businesses */}
      <section className="border-t border-slate-200 bg-[#F7F9FC] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
              Solutions
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Designed for Philippine logistics operators
            </h2>
          </div>

          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-12">
            <div className="lg:col-span-6 aspect-video lg:aspect-auto">
              <img
                src="/images/logistics-warehouse.jpg"
                alt="High-bay logistics warehouse and courier loading bay"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center p-8 sm:p-10 space-y-4">
              <div className="flex items-center gap-2 text-cobalt-600">
                <Package className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-widest">
                  Courier & Delivery Companies
                </span>
              </div>
              <h3 className="font-[var(--font-display)] text-2xl font-bold text-slate-900">
                Parcel bookings, rider dispatch, and delivery confirmation
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Manage parcel quantities, weight/dimensions, COD amounts, rider assignments, and
                sample Proof of Delivery records.
              </p>
              <Link
                to="/solutions"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt-600 hover:underline"
              >
                Explore Courier Solution <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="aspect-video w-full overflow-hidden">
                <img
                  src="/images/cargo-fleet.jpg"
                  alt="Commercial freight trucks and cargo vans on coastal highway"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-8 space-y-3">
                <div className="flex items-center gap-2 text-cobalt-600">
                  <Briefcase className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase tracking-widest">
                    Freight Brokers
                  </span>
                </div>
                <h3 className="font-[var(--font-display)] text-xl font-bold text-slate-900">
                  Carrier coordination, quoted rates, and shipment visibility
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Track carrier assignments, customer quotes vs. carrier costs, and broker margins
                  alongside full shipment milestone history.
                </p>
                <Link
                  to="/solutions"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt-600 hover:underline"
                >
                  View Broker Workflow <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-navy-950 p-8 sm:p-10 text-white">
              <div className="space-y-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-cobalt-600 text-white">
                  <Anchor className="h-5 w-5" />
                </div>
                <span className="block text-xs font-semibold uppercase tracking-widest text-cobalt-400">
                  Freight Forwarders
                </span>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-white">
                  Cargo references, documentation, and monthly statements
                </h3>
                <p className="text-sm leading-relaxed text-slate-300">
                  Organize container, BL, or AWB references, port routing, waybills, and recurring
                  monthly customer billing in one workspace.
                </p>
              </div>
              <Link
                to="/dashboard"
                className="mt-8 inline-flex items-center gap-2 self-start rounded-md bg-white/10 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/15 transition-colors"
              >
                Open Forwarding Demo <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section F — Operational Visibility */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
              Operational Visibility
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Track progress, assignments, and milestones clearly
            </h2>
          </div>

          <PhilippinesRouteMap />
        </div>
      </section>

      {/* Section G — Business Value */}
      <section className="bg-navy-950 py-20 sm:py-24 text-white">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-400">
                Business Value
              </p>
              <h2 className="font-[var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
                Practical outcomes for growing operations
              </h2>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {BENEFITS.map((b) => (
                <div
                  key={b}
                  className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-4"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-400" />
                  <span className="text-sm text-slate-200">{b}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section H — How Implementation Works */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
              Implementation Journey
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              How onboarding works
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-5">
            {ONBOARDING_STAGES.map((st) => (
              <div key={st.num} className="border-t-2 border-slate-200 pt-5">
                <span className="font-mono text-xs font-semibold text-cobalt-600">{st.num}</span>
                <h3 className="mt-2 font-[var(--font-display)] text-base font-bold text-slate-900">
                  {st.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{st.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section I — Engagement Models */}
      <section className="border-t border-slate-200 bg-[#F7F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
                Engagement Models
              </p>
              <h2 className="font-[var(--font-display)] text-2xl font-bold text-slate-900">
                Discuss your requirements and deployment options
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Scope your implementation around your active hubs, service models, and team roles
                during a tailored consultation.
              </p>
            </div>
            <Link
              to="/pricing"
              className="inline-flex shrink-0 items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Engagement Options
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section J — Final Conversion Section */}
      <section className="bg-navy-800 py-20 sm:py-24 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-[var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to bring your logistics operations together?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
            Book a consultation to discuss your workflow or explore the interactive platform right
            now.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-md bg-cobalt-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
            >
              Book a Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center rounded-md border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
            >
              Explore the Platform
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
