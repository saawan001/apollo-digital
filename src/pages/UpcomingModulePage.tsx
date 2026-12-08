import React from 'react';
import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';

interface UpcomingModulePageProps {
  title: string;
  phase: string;
  description: string;
}

export const UpcomingModulePage: React.FC<UpcomingModulePageProps> = ({
  title,
  phase,
  description,
}) => {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-slate-500">
          <Layers className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-sm font-semibold text-slate-900">
          {title} — Scheduled for {phase}
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
          {description} Phase 1 focuses on the Operations Dashboard and the complete Booking workflow.
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Go to Dashboard
          </Link>
          <Link
            to="/bookings"
            className="rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            Open Bookings
          </Link>
        </div>
      </div>
    </div>
  );
};

