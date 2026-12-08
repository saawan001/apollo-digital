import React, { useState } from 'react';
import { Check, Save } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';

export const SETTINGS_TABS = [
  { label: 'Company', to: '/settings/company' },
  { label: 'Users', to: '/settings/users' },
  { label: 'Roles & Matrix', to: '/settings/roles' },
  { label: 'Services', to: '/settings/services' },
  { label: 'Zones', to: '/settings/zones' },
  { label: 'Notifications', to: '/settings/notifications' },
  { label: 'Activity Log', to: '/settings/activity' },
];

export const CompanySettingsPage: React.FC = () => {
  const { state, updateCompanySettings } = useLogistics();
  const [form, setForm] = useState(state.companySettings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanySettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Business Settings"
        description="Configure company profile, default billing terms, and operational parameters."
      />
      <SectionTabs items={SETTINGS_TABS} />

      <form
        onSubmit={handleSave}
        className="max-w-3xl rounded-lg border border-slate-200 bg-white p-6 space-y-5"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-navy-900 text-base font-bold text-white">
            {form.logoLabel || 'AD'}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{form.companyName}</h2>
            <p className="text-xs text-slate-500">
              Updates reflect across sidebar branding, invoices, and statements.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Company Name</label>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Logo Monogram</label>
            <input
              type="text"
              maxLength={4}
              value={form.logoLabel}
              onChange={(e) => setForm({ ...form, logoLabel: e.target.value.toUpperCase() })}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono uppercase"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Billing Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Contact Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-medium text-slate-700">Business Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Default Currency</label>
            <input
              type="text"
              disabled
              value="PHP (₱) — Philippine Peso"
              className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-500"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Default Invoice Terms (Days)
            </label>
            <input
              type="number"
              min={0}
              value={form.defaultInvoiceTermsDays}
              onChange={(e) =>
                setForm({ ...form, defaultInvoiceTermsDays: Math.max(0, Number(e.target.value)) })
              }
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-medium text-slate-700">
              Configurable Tax / Fee Percentage (%)
            </label>
            <input
              type="number"
              min={0}
              max={30}
              step="0.5"
              value={form.configurableTaxPercent}
              onChange={(e) =>
                setForm({ ...form, configurableTaxPercent: Math.max(0, Number(e.target.value)) })
              }
              className="w-full max-w-xs rounded-md border border-slate-200 px-3 py-1.5 font-mono"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Configurable placeholder fee percentage. Does not represent BIR-certified tax compliance.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              Settings saved
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Save className="h-3.5 w-3.5" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};

