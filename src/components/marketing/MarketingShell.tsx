import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MarketingNavbar } from './MarketingNavbar';
import { MarketingFooter } from './MarketingFooter';

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Apollos Digital — One Platform. Every Shipment. Complete Control.',
    description:
      'Connected logistics software for Philippine couriers, freight brokers, and freight forwarders—unifying bookings, dispatch, tracking, and billing.',
  },
  '/solutions': {
    title: 'Logistics Solutions — Apollos Digital',
    description:
      'Tailored operational workflows for courier companies, freight brokers, and freight forwarders.',
  },
  '/features': {
    title: 'Platform Capabilities — Apollos Digital',
    description:
      'Explore booking management, shipment lifecycle control, dispatch, tracking, waybills, invoicing, and reporting.',
  },
  '/pricing': {
    title: 'Engagement & Scoping — Apollos Digital',
    description:
      'Discuss deployment options and operational scoping for your logistics business.',
  },
  '/contact': {
    title: 'Book a Consultation — Apollos Digital',
    description:
      'Request a platform consultation or explore the interactive Apollos Digital logistics prototype.',
  },
  '/privacy': {
    title: 'Privacy Policy (Placeholder) — Apollos Digital',
    description: 'Placeholder privacy policy notice for the Apollos Digital demonstration.',
  },
  '/terms': {
    title: 'Terms of Service (Placeholder) — Apollos Digital',
    description: 'Placeholder terms of service notice for the Apollos Digital demonstration.',
  },
};

export const MarketingShell: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] ?? ROUTE_META['/'];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', meta.description);
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <MarketingNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <MarketingFooter />
    </div>
  );
};
