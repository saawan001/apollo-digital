import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export const MarketingFooter: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-navy-950 text-slate-400">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-cobalt-600 text-xs font-bold text-white">
                AD
              </div>
              <div>
                <span className="block font-[var(--font-display)] text-sm font-semibold text-white">
                  Apollos Digital
                </span>
                <span className="block text-[10px] uppercase tracking-widest text-slate-500">
                  Logistics Technology
                </span>
              </div>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-slate-400">
              Connected operations software for Philippine couriers, freight brokers, and freight
              forwarders—unifying bookings, dispatch, tracking, and billing.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a href="/#platform" className="hover:text-white transition-colors">
                  Overview
                </a>
              </li>
              <li>
                <Link to="/features" className="hover:text-white transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white transition-colors">
                  Pricing Approach
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1 text-cobalt-400 hover:text-white transition-colors"
                >
                  Open Platform
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-white">
              Solutions
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/solutions" className="hover:text-white transition-colors">
                  Courier & Delivery Companies
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-white transition-colors">
                  Freight Brokers
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-white transition-colors">
                  Freight Forwarders
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-white">
              Connect & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Request a Demo / Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy (Placeholder)
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms of Service (Placeholder)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {CURRENT_YEAR} Apollos Digital. All rights reserved.</p>
          <p>Philippines Logistics SaaS Demonstration</p>
        </div>
      </div>
    </footer>
  );
};
